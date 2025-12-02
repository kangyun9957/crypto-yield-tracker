import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 300 }); // 5분 캐시

// ============ 통계 유틸리티 함수 ============

// 평균 계산
function mean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

// 표준편차 계산
function standardDeviation(values: number[]): number {
  if (values.length < 2) return 0;
  const avg = mean(values);
  const squareDiffs = values.map(v => Math.pow(v - avg, 2));
  return Math.sqrt(mean(squareDiffs));
}

// 하방 표준편차 (손실만 고려)
function downsideDeviation(values: number[], threshold = 0): number {
  const downsideValues = values.filter(v => v < threshold).map(v => Math.pow(v - threshold, 2));
  if (downsideValues.length === 0) return 0;
  return Math.sqrt(mean(downsideValues));
}

// 일별 수익률 계산
function calculateDailyReturns(prices: number[]): number[] {
  const returns: number[] = [];
  for (let i = 1; i < prices.length; i++) {
    const dailyReturn = (prices[i] - prices[i - 1]) / prices[i - 1];
    returns.push(dailyReturn);
  }
  return returns;
}

// ============ 리스크 메트릭 ============

export interface RiskMetrics {
  // 기본 통계
  volatility: number;           // 변동성 (연간화된 표준편차)
  volatility30d: number;        // 30일 변동성

  // 리스크 조정 수익률
  sharpeRatio: number;          // 샤프 비율
  sortinoRatio: number;         // 소르티노 비율
  calmarRatio: number;          // 칼마 비율

  // 손실 지표
  maxDrawdown: number;          // 최대 낙폭
  maxDrawdownDuration: number;  // 최대 낙폭 기간 (일)
  currentDrawdown: number;      // 현재 낙폭

  // VaR (Value at Risk)
  var95: number;                // 95% VaR
  var99: number;                // 99% VaR

  // 추가 지표
  winRate: number;              // 상승일 비율
  avgGain: number;              // 평균 상승률
  avgLoss: number;              // 평균 하락률
  gainLossRatio: number;        // 이익/손실 비율

  // 리스크 등급
  riskScore: number;            // 0-100 리스크 점수
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
}

// 샤프 비율 계산
// (수익률 - 무위험 수익률) / 표준편차
export function calculateSharpeRatio(
  returns: number[],
  riskFreeRate: number = 0.05  // 연간 5% 무위험 수익률 가정
): number {
  if (returns.length < 2) return 0;

  const avgReturn = mean(returns) * 365;  // 연간화
  const stdDev = standardDeviation(returns) * Math.sqrt(365);  // 연간화

  if (stdDev === 0) return 0;
  return (avgReturn - riskFreeRate) / stdDev;
}

// 소르티노 비율 계산
// (수익률 - 무위험 수익률) / 하방 표준편차
export function calculateSortinoRatio(
  returns: number[],
  riskFreeRate: number = 0.05
): number {
  if (returns.length < 2) return 0;

  const avgReturn = mean(returns) * 365;
  const downDev = downsideDeviation(returns) * Math.sqrt(365);

  if (downDev === 0) return avgReturn > riskFreeRate ? Infinity : 0;
  return (avgReturn - riskFreeRate) / downDev;
}

// 최대 낙폭 계산
export function calculateMaxDrawdown(prices: number[]): {
  maxDrawdown: number;
  maxDrawdownDuration: number;
  currentDrawdown: number;
} {
  if (prices.length < 2) {
    return { maxDrawdown: 0, maxDrawdownDuration: 0, currentDrawdown: 0 };
  }

  let maxDrawdown = 0;
  let maxDrawdownDuration = 0;
  let peak = prices[0];
  let peakIndex = 0;
  let currentDuration = 0;

  for (let i = 1; i < prices.length; i++) {
    if (prices[i] > peak) {
      peak = prices[i];
      peakIndex = i;
      currentDuration = 0;
    } else {
      const drawdown = (peak - prices[i]) / peak;
      currentDuration = i - peakIndex;

      if (drawdown > maxDrawdown) {
        maxDrawdown = drawdown;
        maxDrawdownDuration = currentDuration;
      }
    }
  }

  // 현재 낙폭
  const lastPrice = prices[prices.length - 1];
  const highestPrice = Math.max(...prices);
  const currentDrawdown = (highestPrice - lastPrice) / highestPrice;

  return { maxDrawdown, maxDrawdownDuration, currentDrawdown };
}

// 칼마 비율 계산 (연간 수익률 / 최대 낙폭)
export function calculateCalmarRatio(returns: number[], maxDrawdown: number): number {
  if (maxDrawdown === 0) return 0;
  const annualReturn = mean(returns) * 365;
  return annualReturn / maxDrawdown;
}

// VaR (Value at Risk) 계산 - 히스토리컬 방법
export function calculateVaR(returns: number[], confidenceLevel: number = 0.95): number {
  if (returns.length < 10) return 0;

  const sorted = [...returns].sort((a, b) => a - b);
  const index = Math.floor((1 - confidenceLevel) * sorted.length);

  return Math.abs(sorted[index] || 0);
}

// 변동성 계산
export function calculateVolatility(prices: number[], period: number = 30): number {
  const relevantPrices = prices.slice(-period);
  const returns = calculateDailyReturns(relevantPrices);
  return standardDeviation(returns) * Math.sqrt(365) * 100; // 연간화된 퍼센트
}

// 리스크 점수 계산 (0-100)
export function calculateRiskScore(metrics: Partial<RiskMetrics>): number {
  let score = 50; // 기본점수

  // 변동성 (높을수록 점수 증가)
  if (metrics.volatility) {
    if (metrics.volatility > 100) score += 20;
    else if (metrics.volatility > 50) score += 10;
    else if (metrics.volatility < 20) score -= 10;
  }

  // 최대 낙폭 (클수록 점수 증가)
  if (metrics.maxDrawdown) {
    if (metrics.maxDrawdown > 0.5) score += 20;
    else if (metrics.maxDrawdown > 0.3) score += 10;
    else if (metrics.maxDrawdown < 0.1) score -= 10;
  }

  // 샤프 비율 (높을수록 점수 감소)
  if (metrics.sharpeRatio) {
    if (metrics.sharpeRatio > 2) score -= 15;
    else if (metrics.sharpeRatio > 1) score -= 5;
    else if (metrics.sharpeRatio < 0) score += 10;
  }

  return Math.max(0, Math.min(100, score));
}

// 리스크 레벨 결정
export function getRiskLevel(riskScore: number): 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH' {
  if (riskScore < 30) return 'LOW';
  if (riskScore < 50) return 'MEDIUM';
  if (riskScore < 70) return 'HIGH';
  return 'VERY_HIGH';
}

// 전체 리스크 메트릭 계산
export function calculateAllRiskMetrics(prices: number[], riskFreeRate: number = 0.05): RiskMetrics {
  const returns = calculateDailyReturns(prices);

  // 기본 통계
  const volatility = calculateVolatility(prices, prices.length);
  const volatility30d = calculateVolatility(prices, 30);

  // 손실 지표
  const { maxDrawdown, maxDrawdownDuration, currentDrawdown } = calculateMaxDrawdown(prices);

  // 리스크 조정 수익률
  const sharpeRatio = calculateSharpeRatio(returns, riskFreeRate);
  const sortinoRatio = calculateSortinoRatio(returns, riskFreeRate);
  const calmarRatio = calculateCalmarRatio(returns, maxDrawdown);

  // VaR
  const var95 = calculateVaR(returns, 0.95);
  const var99 = calculateVaR(returns, 0.99);

  // 승률 및 손익비
  const gains = returns.filter(r => r > 0);
  const losses = returns.filter(r => r < 0);
  const winRate = returns.length > 0 ? gains.length / returns.length : 0;
  const avgGain = gains.length > 0 ? mean(gains) : 0;
  const avgLoss = losses.length > 0 ? Math.abs(mean(losses)) : 0;
  const gainLossRatio = avgLoss > 0 ? avgGain / avgLoss : avgGain > 0 ? Infinity : 0;

  // 리스크 점수
  const partialMetrics = { volatility, maxDrawdown, sharpeRatio };
  const riskScore = calculateRiskScore(partialMetrics);
  const riskLevel = getRiskLevel(riskScore);

  return {
    volatility,
    volatility30d,
    sharpeRatio,
    sortinoRatio,
    calmarRatio,
    maxDrawdown,
    maxDrawdownDuration,
    currentDrawdown,
    var95,
    var99,
    winRate,
    avgGain,
    avgLoss,
    gainLossRatio,
    riskScore,
    riskLevel,
  };
}

// ============ DeFi 풀 리스크 메트릭 ============

export interface PoolRiskMetrics {
  pool: string;
  chain: string;
  tvl: number;
  apy: number;
  apyBase: number;
  apyReward: number;

  // 리스크 조정 수익률
  sharpeRatio: number;
  volatilityAdjustedApy: number;

  // IL 리스크
  ilRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
  ilEstimate: number;  // 예상 비영구적 손실 (%)

  // 프로토콜 리스크
  protocolRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  protocolScore: number;

  // 종합 리스크
  riskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
  recommendation: string;
}

// DeFi 풀 리스크 분석
export async function analyzePoolRisk(pool: any): Promise<PoolRiskMetrics> {
  const cacheKey = `pool_risk_${pool.pool}`;
  const cached = cache.get<PoolRiskMetrics>(cacheKey);
  if (cached) return cached;

  // APY 히스토리에서 변동성 추정
  const apyVolatility = estimateApyVolatility(pool);

  // 샤프 비율 (APY - 무위험수익률) / APY변동성
  const riskFreeRate = 5; // 5% 기준
  const sharpeRatio = apyVolatility > 0
    ? (pool.apy - riskFreeRate) / apyVolatility
    : pool.apy > riskFreeRate ? 2 : 0;

  // 변동성 조정 APY
  const volatilityAdjustedApy = pool.apy / (1 + apyVolatility / 100);

  // IL 리스크 추정
  const { ilRisk, ilEstimate } = estimateImpermanentLoss(pool);

  // 프로토콜 리스크
  const { protocolRisk, protocolScore } = assessProtocolRisk(pool);

  // 종합 리스크 점수
  let riskScore = 50;

  // APY 높으면 리스크 증가
  if (pool.apy > 100) riskScore += 20;
  else if (pool.apy > 50) riskScore += 10;

  // TVL 낮으면 리스크 증가
  if (pool.tvlUsd < 1000000) riskScore += 20;
  else if (pool.tvlUsd < 10000000) riskScore += 10;
  else if (pool.tvlUsd > 100000000) riskScore -= 10;

  // IL 리스크
  if (ilRisk === 'VERY_HIGH') riskScore += 15;
  else if (ilRisk === 'HIGH') riskScore += 10;
  else if (ilRisk === 'LOW') riskScore -= 5;

  // 프로토콜 리스크
  if (protocolRisk === 'HIGH') riskScore += 15;
  else if (protocolRisk === 'LOW') riskScore -= 10;

  riskScore = Math.max(0, Math.min(100, riskScore));
  const riskLevel = getRiskLevel(riskScore);

  // 권장사항 생성
  const recommendation = generateRecommendation(riskLevel, pool, ilRisk);

  const result: PoolRiskMetrics = {
    pool: pool.pool,
    chain: pool.chain,
    tvl: pool.tvlUsd,
    apy: pool.apy,
    apyBase: pool.apyBase || 0,
    apyReward: pool.apyReward || 0,
    sharpeRatio,
    volatilityAdjustedApy,
    ilRisk,
    ilEstimate,
    protocolRisk,
    protocolScore,
    riskScore,
    riskLevel,
    recommendation,
  };

  cache.set(cacheKey, result);
  return result;
}

// APY 변동성 추정
function estimateApyVolatility(pool: any): number {
  // 실제로는 히스토리 데이터가 필요하지만, 여기서는 휴리스틱 사용
  const baseVolatility = 20;

  // 보상 APY가 높으면 변동성 증가
  const rewardRatio = (pool.apyReward || 0) / (pool.apy || 1);
  const rewardVolatility = rewardRatio * 30;

  // 높은 APY는 변동성이 높은 경향
  const apyVolatility = pool.apy > 100 ? 20 : pool.apy > 50 ? 10 : 0;

  return baseVolatility + rewardVolatility + apyVolatility;
}

// 비영구적 손실 추정
function estimateImpermanentLoss(pool: any): { ilRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH'; ilEstimate: number } {
  const symbol = pool.symbol?.toLowerCase() || '';

  // 스테이블코인 풀
  if (symbol.includes('usdc') && symbol.includes('usdt')) {
    return { ilRisk: 'LOW', ilEstimate: 0.1 };
  }
  if (symbol.includes('usd') || symbol.includes('dai')) {
    return { ilRisk: 'LOW', ilEstimate: 1 };
  }

  // 동일 자산 풀 (예: ETH-stETH)
  if (symbol.includes('steth') || symbol.includes('wsteth') || symbol.includes('reth')) {
    return { ilRisk: 'LOW', ilEstimate: 0.5 };
  }

  // 주요 자산 페어
  if (symbol.includes('eth') && symbol.includes('btc')) {
    return { ilRisk: 'MEDIUM', ilEstimate: 5 };
  }

  // 변동성 높은 토큰
  if (pool.apy > 100) {
    return { ilRisk: 'VERY_HIGH', ilEstimate: 20 };
  }

  // 기본
  return { ilRisk: 'MEDIUM', ilEstimate: 8 };
}

// 프로토콜 리스크 평가
function assessProtocolRisk(pool: any): { protocolRisk: 'LOW' | 'MEDIUM' | 'HIGH'; protocolScore: number } {
  const project = pool.project?.toLowerCase() || '';

  // 검증된 프로토콜
  const blueChips = ['aave', 'compound', 'curve', 'uniswap', 'maker', 'lido', 'convex', 'yearn'];
  if (blueChips.some(p => project.includes(p))) {
    return { protocolRisk: 'LOW', protocolScore: 90 };
  }

  // 중간 수준 프로토콜
  const midTier = ['sushiswap', 'balancer', 'pancakeswap', 'gmx', 'velodrome', 'camelot'];
  if (midTier.some(p => project.includes(p))) {
    return { protocolRisk: 'MEDIUM', protocolScore: 70 };
  }

  // TVL 기반 평가
  if (pool.tvlUsd > 100000000) {
    return { protocolRisk: 'MEDIUM', protocolScore: 60 };
  }

  return { protocolRisk: 'HIGH', protocolScore: 40 };
}

// 권장사항 생성
function generateRecommendation(
  riskLevel: string,
  pool: any,
  ilRisk: string
): string {
  const recommendations: string[] = [];

  switch (riskLevel) {
    case 'LOW':
      recommendations.push('안정적인 수익 기회');
      break;
    case 'MEDIUM':
      recommendations.push('적정 수준의 리스크');
      break;
    case 'HIGH':
      recommendations.push('주의 필요, 소액 투자 권장');
      break;
    case 'VERY_HIGH':
      recommendations.push('고위험, 신중한 판단 필요');
      break;
  }

  if (ilRisk === 'VERY_HIGH' || ilRisk === 'HIGH') {
    recommendations.push('높은 IL 리스크 주의');
  }

  if (pool.tvlUsd < 1000000) {
    recommendations.push('낮은 유동성 주의');
  }

  if (pool.apy > 100) {
    recommendations.push('높은 APY는 지속 어려울 수 있음');
  }

  return recommendations.join('. ');
}

// 코인 가격 히스토리로 리스크 메트릭 조회
export async function getCoinRiskMetrics(coinId: string, days: number = 90): Promise<RiskMetrics | null> {
  const cacheKey = `coin_risk_${coinId}_${days}`;
  const cached = cache.get<RiskMetrics>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(
      `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart`,
      {
        params: { vs_currency: 'usd', days },
        timeout: 10000,
      }
    );

    const prices = response.data.prices.map((p: [number, number]) => p[1]);

    if (prices.length < 10) return null;

    const metrics = calculateAllRiskMetrics(prices);
    cache.set(cacheKey, metrics);

    return metrics;
  } catch (error) {
    console.error(`Failed to get risk metrics for ${coinId}:`, error);
    return null;
  }
}
