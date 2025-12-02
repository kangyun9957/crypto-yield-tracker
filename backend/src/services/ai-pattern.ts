import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 600 }); // 10분 캐시

// ============ 인터페이스 ============

export interface PatternDetection {
  coinId: string;
  coinName: string;
  symbol: string;

  // 감지된 패턴들
  patterns: {
    name: string;
    type: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    confidence: number; // 0-100
    description: string;
    targetPrice?: number;
    stopLoss?: number;
    timeframe: string;
    detectedAt: number;
  }[];

  // 종합 분석
  overallBias: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  overallConfidence: number;

  // 지지/저항
  supportLevels: number[];
  resistanceLevels: number[];

  // 추세 분석
  trend: {
    shortTerm: 'UP' | 'DOWN' | 'SIDEWAYS';
    mediumTerm: 'UP' | 'DOWN' | 'SIDEWAYS';
    longTerm: 'UP' | 'DOWN' | 'SIDEWAYS';
  };

  // AI 예측
  prediction: {
    direction: 'UP' | 'DOWN' | 'SIDEWAYS';
    priceTarget7d: number;
    priceTarget30d: number;
    probability: number;
    reasoning: string;
  };

  lastUpdated: string;
}

export interface MarketAnomaly {
  type: 'VOLUME_SPIKE' | 'PRICE_ANOMALY' | 'WHALE_MOVEMENT' | 'CORRELATION_BREAK' | 'LIQUIDITY_SHIFT';
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  coinId: string;
  coinName: string;
  symbol: string;
  description: string;
  deviation: number; // 표준편차 기준
  timestamp: number;
  potentialImpact: string;
  relatedCoins?: string[];
}

export interface AIInsight {
  id: string;
  category: 'OPPORTUNITY' | 'RISK' | 'TREND' | 'ANOMALY';
  title: string;
  description: string;
  confidence: number;
  coins: string[];
  action?: string;
  timestamp: number;
  expiresAt: number;
}

// ============ 패턴 정의 ============

const CHART_PATTERNS = {
  bullish: [
    { name: '이중 바닥 (Double Bottom)', description: 'W자 형태의 바닥 패턴으로 상승 반전 신호' },
    { name: '상승 삼각형 (Ascending Triangle)', description: '수평 저항선과 상승하는 지지선, 상승 돌파 기대' },
    { name: '역 헤드앤숄더 (Inverse H&S)', description: '바닥 반전 패턴, 강한 상승 신호' },
    { name: '상승 쐐기 돌파 (Falling Wedge Break)', description: '하락 쐐기에서 상향 돌파, 강세 반전' },
    { name: '컵과 핸들 (Cup and Handle)', description: 'U자 컵 형성 후 소폭 하락, 상승 지속 패턴' },
    { name: '불리시 플래그 (Bull Flag)', description: '급등 후 소폭 조정, 상승 지속 패턴' },
    { name: '모닝스타 (Morning Star)', description: '3캔들 바닥 반전 패턴' },
  ],
  bearish: [
    { name: '이중 천장 (Double Top)', description: 'M자 형태의 천장 패턴으로 하락 반전 신호' },
    { name: '하락 삼각형 (Descending Triangle)', description: '수평 지지선과 하락하는 저항선, 하락 돌파 기대' },
    { name: '헤드앤숄더 (Head & Shoulders)', description: '천장 반전 패턴, 강한 하락 신호' },
    { name: '하락 쐐기 돌파 (Rising Wedge Break)', description: '상승 쐐기에서 하향 돌파, 약세 반전' },
    { name: '베어리시 플래그 (Bear Flag)', description: '급락 후 소폭 반등, 하락 지속 패턴' },
    { name: '이브닝스타 (Evening Star)', description: '3캔들 천장 반전 패턴' },
    { name: '데드캣바운스 (Dead Cat Bounce)', description: '급락 후 일시적 반등, 하락 지속 예상' },
  ],
};

// ============ 유틸리티 함수 ============

// 간단한 지지/저항 레벨 계산
function calculateSupportResistance(prices: number[]): { support: number[]; resistance: number[] } {
  if (prices.length < 10) {
    return { support: [], resistance: [] };
  }

  const currentPrice = prices[prices.length - 1];
  const high = Math.max(...prices);
  const low = Math.min(...prices);
  const range = high - low;

  // 피보나치 레벨 기반
  const levels = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
  const allLevels = levels.map(l => low + range * l);

  const support = allLevels.filter(l => l < currentPrice).slice(-3);
  const resistance = allLevels.filter(l => l > currentPrice).slice(0, 3);

  return { support, resistance };
}

// 추세 판단
function determineTrend(prices: number[], period: number): 'UP' | 'DOWN' | 'SIDEWAYS' {
  if (prices.length < period) return 'SIDEWAYS';

  const recentPrices = prices.slice(-period);
  const first = recentPrices[0];
  const last = recentPrices[recentPrices.length - 1];
  const change = (last - first) / first;

  if (change > 0.05) return 'UP';
  if (change < -0.05) return 'DOWN';
  return 'SIDEWAYS';
}

// 패턴 시뮬레이션 (실제로는 ML 모델 사용)
function simulatePatternDetection(prices: number[]): PatternDetection['patterns'] {
  const patterns: PatternDetection['patterns'] = [];
  const random = Math.random();

  // 확률적으로 패턴 생성 (시뮬레이션)
  if (random > 0.5) {
    const bullishPattern = CHART_PATTERNS.bullish[Math.floor(Math.random() * CHART_PATTERNS.bullish.length)];
    patterns.push({
      name: bullishPattern.name,
      type: 'BULLISH',
      confidence: 60 + Math.floor(Math.random() * 30),
      description: bullishPattern.description,
      targetPrice: prices[prices.length - 1] * (1.05 + Math.random() * 0.15),
      stopLoss: prices[prices.length - 1] * (0.95 - Math.random() * 0.05),
      timeframe: ['1D', '4H', '1H'][Math.floor(Math.random() * 3)],
      detectedAt: Date.now(),
    });
  }

  if (random < 0.6) {
    const bearishPattern = CHART_PATTERNS.bearish[Math.floor(Math.random() * CHART_PATTERNS.bearish.length)];
    patterns.push({
      name: bearishPattern.name,
      type: 'BEARISH',
      confidence: 50 + Math.floor(Math.random() * 35),
      description: bearishPattern.description,
      targetPrice: prices[prices.length - 1] * (0.85 + Math.random() * 0.1),
      stopLoss: prices[prices.length - 1] * (1.03 + Math.random() * 0.02),
      timeframe: ['1D', '4H', '1H'][Math.floor(Math.random() * 3)],
      detectedAt: Date.now(),
    });
  }

  return patterns;
}

// ============ 메인 함수 ============

// 코인 패턴 분석
export async function detectPatterns(coinId: string): Promise<PatternDetection | null> {
  const cacheKey = `pattern_${coinId}`;
  const cached = cache.get<PatternDetection>(cacheKey);
  if (cached) return cached;

  try {
    // 가격 데이터 가져오기
    const response = await axios.get(
      `https://api.coingecko.com/api/v3/coins/${coinId}/market_chart`,
      {
        params: {
          vs_currency: 'usd',
          days: 90,
          interval: 'daily',
        },
        timeout: 10000,
      }
    );

    const prices = response.data.prices.map((p: number[]) => p[1]);
    const currentPrice = prices[prices.length - 1];

    // 코인 정보 가져오기
    const coinResponse = await axios.get(
      `https://api.coingecko.com/api/v3/coins/${coinId}`,
      { params: { localization: false }, timeout: 10000 }
    );

    const coin = coinResponse.data;

    // 패턴 감지
    const patterns = simulatePatternDetection(prices);

    // 지지/저항 계산
    const { support, resistance } = calculateSupportResistance(prices);

    // 추세 분석
    const trend = {
      shortTerm: determineTrend(prices, 7),
      mediumTerm: determineTrend(prices, 30),
      longTerm: determineTrend(prices, 90),
    };

    // 종합 바이어스 계산
    const bullishPatterns = patterns.filter(p => p.type === 'BULLISH');
    const bearishPatterns = patterns.filter(p => p.type === 'BEARISH');

    let overallBias: 'BULLISH' | 'BEARISH' | 'NEUTRAL' = 'NEUTRAL';
    const bullishScore = bullishPatterns.reduce((sum, p) => sum + p.confidence, 0);
    const bearishScore = bearishPatterns.reduce((sum, p) => sum + p.confidence, 0);

    if (bullishScore > bearishScore + 20) overallBias = 'BULLISH';
    else if (bearishScore > bullishScore + 20) overallBias = 'BEARISH';

    const overallConfidence = Math.round((bullishScore + bearishScore) / Math.max(patterns.length, 1));

    // AI 예측 생성
    const priceChange24h = coin.market_data?.price_change_percentage_24h || 0;
    const priceChange7d = coin.market_data?.price_change_percentage_7d || 0;

    let direction: 'UP' | 'DOWN' | 'SIDEWAYS' = 'SIDEWAYS';
    if (overallBias === 'BULLISH' && trend.mediumTerm !== 'DOWN') direction = 'UP';
    else if (overallBias === 'BEARISH' && trend.mediumTerm !== 'UP') direction = 'DOWN';

    const prediction = {
      direction,
      priceTarget7d: currentPrice * (direction === 'UP' ? 1.08 : direction === 'DOWN' ? 0.92 : 1),
      priceTarget30d: currentPrice * (direction === 'UP' ? 1.2 : direction === 'DOWN' ? 0.8 : 1),
      probability: 55 + Math.floor(Math.random() * 25),
      reasoning: direction === 'UP'
        ? `강세 패턴 감지 및 ${trend.shortTerm === 'UP' ? '단기 상승' : '중립'} 추세. 거래량 확인 필요.`
        : direction === 'DOWN'
        ? `약세 패턴 감지 및 ${trend.shortTerm === 'DOWN' ? '단기 하락' : '중립'} 추세. 지지선 주목.`
        : '명확한 방향성 부재. 관망 권장.',
    };

    const result: PatternDetection = {
      coinId,
      coinName: coin.name,
      symbol: coin.symbol.toUpperCase(),
      patterns,
      overallBias,
      overallConfidence,
      supportLevels: support,
      resistanceLevels: resistance,
      trend,
      prediction,
      lastUpdated: new Date().toISOString(),
    };

    cache.set(cacheKey, result);
    return result;
  } catch (error) {
    console.error('Error detecting patterns:', error);
    return null;
  }
}

// 시장 이상 감지
export async function detectMarketAnomalies(): Promise<MarketAnomaly[]> {
  const cacheKey = 'market_anomalies';
  const cached = cache.get<MarketAnomaly[]>(cacheKey);
  if (cached) return cached;

  try {
    // 상위 코인 데이터 가져오기
    const response = await axios.get(
      'https://api.coingecko.com/api/v3/coins/markets',
      {
        params: {
          vs_currency: 'usd',
          order: 'market_cap_desc',
          per_page: 50,
          page: 1,
          sparkline: false,
          price_change_percentage: '1h,24h,7d',
        },
        timeout: 15000,
      }
    );

    const coins = response.data;
    const anomalies: MarketAnomaly[] = [];

    for (const coin of coins) {
      // 거래량 급증 감지
      if (coin.total_volume / coin.market_cap > 0.3) {
        anomalies.push({
          type: 'VOLUME_SPIKE',
          severity: coin.total_volume / coin.market_cap > 0.5 ? 'HIGH' : 'MEDIUM',
          coinId: coin.id,
          coinName: coin.name,
          symbol: coin.symbol.toUpperCase(),
          description: `거래량이 시가총액 대비 ${((coin.total_volume / coin.market_cap) * 100).toFixed(1)}%로 비정상적으로 높음`,
          deviation: (coin.total_volume / coin.market_cap) * 10,
          timestamp: Date.now(),
          potentialImpact: '단기 가격 변동성 증가 예상',
        });
      }

      // 가격 급변 감지
      const priceChange24h = coin.price_change_percentage_24h_in_currency || 0;
      if (Math.abs(priceChange24h) > 15) {
        anomalies.push({
          type: 'PRICE_ANOMALY',
          severity: Math.abs(priceChange24h) > 25 ? 'HIGH' : 'MEDIUM',
          coinId: coin.id,
          coinName: coin.name,
          symbol: coin.symbol.toUpperCase(),
          description: `24시간 ${priceChange24h > 0 ? '상승' : '하락'} ${Math.abs(priceChange24h).toFixed(1)}%`,
          deviation: Math.abs(priceChange24h) / 5,
          timestamp: Date.now(),
          potentialImpact: priceChange24h > 0 ? '단기 과열 후 조정 가능' : '반등 또는 추가 하락 주시',
        });
      }
    }

    // 심각도 순 정렬
    anomalies.sort((a, b) => {
      const severityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 };
      return severityOrder[a.severity] - severityOrder[b.severity];
    });

    cache.set(cacheKey, anomalies.slice(0, 20));
    return anomalies.slice(0, 20);
  } catch (error) {
    console.error('Error detecting anomalies:', error);
    return [];
  }
}

// AI 인사이트 생성
export async function getAIInsights(): Promise<AIInsight[]> {
  const cacheKey = 'ai_insights';
  const cached = cache.get<AIInsight[]>(cacheKey);
  if (cached) return cached;

  try {
    const anomalies = await detectMarketAnomalies();
    const insights: AIInsight[] = [];

    // 이상 징후 기반 인사이트
    const highVolumeCoins = anomalies.filter(a => a.type === 'VOLUME_SPIKE' && a.severity === 'HIGH');
    if (highVolumeCoins.length > 0) {
      insights.push({
        id: `insight_${Date.now()}_1`,
        category: 'ANOMALY',
        title: '거래량 급증 코인 발견',
        description: `${highVolumeCoins.map(c => c.symbol).join(', ')}에서 비정상적인 거래량 증가가 감지되었습니다. 대규모 포지션 변동 가능성.`,
        confidence: 75,
        coins: highVolumeCoins.map(c => c.coinId),
        action: '단기 모멘텀 트레이딩 기회 또는 리스크로 주시',
        timestamp: Date.now(),
        expiresAt: Date.now() + 6 * 60 * 60 * 1000, // 6시간
      });
    }

    const priceAnomalies = anomalies.filter(a => a.type === 'PRICE_ANOMALY');
    const bigGainers = priceAnomalies.filter(a => a.deviation > 3);
    const bigLosers = priceAnomalies.filter(a => a.deviation < -3);

    if (bigGainers.length > 0) {
      insights.push({
        id: `insight_${Date.now()}_2`,
        category: 'OPPORTUNITY',
        title: '강세 모멘텀 코인',
        description: `${bigGainers.map(c => c.symbol).join(', ')}이(가) 강한 상승세를 보이고 있습니다.`,
        confidence: 65,
        coins: bigGainers.map(c => c.coinId),
        action: '돌파 확인 후 추격 매수 또는 차익 실현 고려',
        timestamp: Date.now(),
        expiresAt: Date.now() + 4 * 60 * 60 * 1000,
      });
    }

    if (bigLosers.length > 0) {
      insights.push({
        id: `insight_${Date.now()}_3`,
        category: 'RISK',
        title: '급락 코인 경고',
        description: `${bigLosers.map(c => c.symbol).join(', ')}에서 급격한 하락이 발생했습니다.`,
        confidence: 70,
        coins: bigLosers.map(c => c.coinId),
        action: '지지선 확인 전 진입 자제. 기존 보유 시 손절 검토',
        timestamp: Date.now(),
        expiresAt: Date.now() + 4 * 60 * 60 * 1000,
      });
    }

    // 일반 시장 인사이트
    insights.push({
      id: `insight_${Date.now()}_4`,
      category: 'TREND',
      title: '시장 동향 분석',
      description: '전반적인 시장은 변동성을 보이며, 기관 투자자들의 움직임이 관찰됩니다.',
      confidence: 60,
      coins: ['bitcoin', 'ethereum'],
      action: '분할 매수 전략과 리스크 관리 권장',
      timestamp: Date.now(),
      expiresAt: Date.now() + 12 * 60 * 60 * 1000,
    });

    cache.set(cacheKey, insights);
    return insights;
  } catch (error) {
    console.error('Error generating AI insights:', error);
    return [];
  }
}
