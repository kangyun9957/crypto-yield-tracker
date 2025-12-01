import NodeCache from 'node-cache';
import { YieldPrediction } from '../types';
import { getPriceHistory, getCryptoDetail } from './coingecko';

const cache = new NodeCache({ stdTTL: 600 }); // 10분 캐시

interface PriceData {
  prices: [number, number][];
}

// 간단한 이동평균 계산
function calculateSMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[prices.length - 1];
  const slice = prices.slice(-period);
  return slice.reduce((a, b) => a + b, 0) / period;
}

// RSI 계산
function calculateRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) return 50;

  let gains = 0;
  let losses = 0;

  for (let i = prices.length - period; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    if (change > 0) gains += change;
    else losses -= change;
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - (100 / (1 + rs));
}

// 변동성 계산
function calculateVolatility(prices: number[]): number {
  if (prices.length < 2) return 0;

  const returns = [];
  for (let i = 1; i < prices.length; i++) {
    returns.push((prices[i] - prices[i - 1]) / prices[i - 1]);
  }

  const mean = returns.reduce((a, b) => a + b, 0) / returns.length;
  const variance = returns.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / returns.length;

  return Math.sqrt(variance) * Math.sqrt(365) * 100; // 연간 변동성 %
}

// 추세 분석
function analyzeTrend(prices: number[]): { direction: 'up' | 'down' | 'sideways'; strength: number } {
  if (prices.length < 7) return { direction: 'sideways', strength: 0 };

  const sma7 = calculateSMA(prices, 7);
  const sma21 = calculateSMA(prices, Math.min(21, prices.length));
  const currentPrice = prices[prices.length - 1];

  const diff = ((sma7 - sma21) / sma21) * 100;

  if (diff > 3 && currentPrice > sma7) {
    return { direction: 'up', strength: Math.min(diff / 10, 1) };
  } else if (diff < -3 && currentPrice < sma7) {
    return { direction: 'down', strength: Math.min(Math.abs(diff) / 10, 1) };
  }

  return { direction: 'sideways', strength: 0.3 };
}

// 가격 예측 생성
export async function generatePrediction(tokenId: string): Promise<YieldPrediction> {
  const cacheKey = `prediction_${tokenId}`;
  const cached = cache.get<YieldPrediction>(cacheKey);
  if (cached) return cached;

  try {
    // 90일 가격 데이터 가져오기
    const [priceHistory, coinDetail] = await Promise.all([
      getPriceHistory(tokenId, 90),
      getCryptoDetail(tokenId),
    ]);

    const prices = priceHistory.prices.map((p: [number, number]) => p[1]);
    const currentPrice = prices[prices.length - 1];

    // 기술적 지표 계산
    const sma7 = calculateSMA(prices, 7);
    const sma30 = calculateSMA(prices, 30);
    const rsi = calculateRSI(prices);
    const volatility = calculateVolatility(prices);
    const trend = analyzeTrend(prices);

    // 예측 요소 분석
    const factors: YieldPrediction['factors'] = [];

    // RSI 분석
    if (rsi < 30) {
      factors.push({ name: 'RSI Oversold', impact: 'positive', weight: 0.3 });
    } else if (rsi > 70) {
      factors.push({ name: 'RSI Overbought', impact: 'negative', weight: 0.3 });
    } else {
      factors.push({ name: 'RSI Neutral', impact: 'neutral', weight: 0.1 });
    }

    // 이동평균 분석
    if (sma7 > sma30) {
      factors.push({ name: 'Golden Cross (SMA7 > SMA30)', impact: 'positive', weight: 0.25 });
    } else {
      factors.push({ name: 'Death Cross (SMA7 < SMA30)', impact: 'negative', weight: 0.25 });
    }

    // 변동성 분석
    if (volatility > 100) {
      factors.push({ name: 'High Volatility', impact: 'negative', weight: 0.15 });
    } else if (volatility < 50) {
      factors.push({ name: 'Low Volatility', impact: 'positive', weight: 0.1 });
    }

    // 추세 분석
    factors.push({
      name: `${trend.direction.charAt(0).toUpperCase() + trend.direction.slice(1)} Trend`,
      impact: trend.direction === 'up' ? 'positive' : trend.direction === 'down' ? 'negative' : 'neutral',
      weight: 0.2 * trend.strength,
    });

    // 시장 심리 분석
    if (coinDetail.sentiment_votes_up_percentage > 60) {
      factors.push({ name: 'Positive Market Sentiment', impact: 'positive', weight: 0.15 });
    } else if (coinDetail.sentiment_votes_up_percentage < 40) {
      factors.push({ name: 'Negative Market Sentiment', impact: 'negative', weight: 0.15 });
    }

    // 예측 계산
    const positiveWeight = factors
      .filter(f => f.impact === 'positive')
      .reduce((sum, f) => sum + f.weight, 0);
    const negativeWeight = factors
      .filter(f => f.impact === 'negative')
      .reduce((sum, f) => sum + f.weight, 0);

    const netSentiment = positiveWeight - negativeWeight;
    const baseVolatilityMultiplier = volatility / 100;

    // 시간대별 예측
    const predictions: YieldPrediction['predictions'] = [
      {
        timeframe: '7d',
        predictedPrice: currentPrice * (1 + netSentiment * 0.05 * baseVolatilityMultiplier),
        confidence: Math.max(0.3, 0.7 - volatility / 200),
        changePercent: netSentiment * 5 * baseVolatilityMultiplier,
      },
      {
        timeframe: '30d',
        predictedPrice: currentPrice * (1 + netSentiment * 0.15 * baseVolatilityMultiplier),
        confidence: Math.max(0.2, 0.6 - volatility / 200),
        changePercent: netSentiment * 15 * baseVolatilityMultiplier,
      },
      {
        timeframe: '90d',
        predictedPrice: currentPrice * (1 + netSentiment * 0.3 * baseVolatilityMultiplier),
        confidence: Math.max(0.15, 0.5 - volatility / 200),
        changePercent: netSentiment * 30 * baseVolatilityMultiplier,
      },
    ];

    const prediction: YieldPrediction = {
      tokenId,
      currentPrice,
      predictions,
      factors,
    };

    cache.set(cacheKey, prediction);
    return prediction;
  } catch (error) {
    console.error(`Failed to generate prediction for ${tokenId}:`, error);
    throw error;
  }
}

// 여러 토큰 예측
export async function generateBatchPredictions(tokenIds: string[]): Promise<YieldPrediction[]> {
  const predictions = await Promise.allSettled(
    tokenIds.map(id => generatePrediction(id))
  );

  return predictions
    .filter((p): p is PromiseFulfilledResult<YieldPrediction> => p.status === 'fulfilled')
    .map(p => p.value);
}
