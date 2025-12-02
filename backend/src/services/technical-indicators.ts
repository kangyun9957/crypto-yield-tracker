import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 300 }); // 5분 캐시

// ============ 기술적 지표 계산 함수들 ============

// SMA (Simple Moving Average) - 단순 이동평균
export function calculateSMA(prices: number[], period: number): number[] {
  const sma: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    if (i < period - 1) {
      sma.push(NaN);
    } else {
      const sum = prices.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0);
      sma.push(sum / period);
    }
  }
  return sma;
}

// EMA (Exponential Moving Average) - 지수 이동평균
export function calculateEMA(prices: number[], period: number): number[] {
  const ema: number[] = [];
  const multiplier = 2 / (period + 1);

  // 첫 번째 EMA는 SMA로 시작
  let sum = 0;
  for (let i = 0; i < period; i++) {
    sum += prices[i];
    if (i < period - 1) {
      ema.push(NaN);
    }
  }
  ema.push(sum / period);

  // 이후 EMA 계산
  for (let i = period; i < prices.length; i++) {
    const prevEma = ema[ema.length - 1];
    const newEma = (prices[i] - prevEma) * multiplier + prevEma;
    ema.push(newEma);
  }

  return ema;
}

// MACD (Moving Average Convergence Divergence)
export interface MACDResult {
  macd: number[];
  signal: number[];
  histogram: number[];
  interpretation: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  crossover: 'GOLDEN_CROSS' | 'DEATH_CROSS' | 'NONE';
}

export function calculateMACD(
  prices: number[],
  fastPeriod: number = 12,
  slowPeriod: number = 26,
  signalPeriod: number = 9
): MACDResult {
  const emaFast = calculateEMA(prices, fastPeriod);
  const emaSlow = calculateEMA(prices, slowPeriod);

  // MACD 라인 = 빠른 EMA - 느린 EMA
  const macd: number[] = [];
  for (let i = 0; i < prices.length; i++) {
    if (isNaN(emaFast[i]) || isNaN(emaSlow[i])) {
      macd.push(NaN);
    } else {
      macd.push(emaFast[i] - emaSlow[i]);
    }
  }

  // 시그널 라인 = MACD의 EMA
  const validMacd = macd.filter(v => !isNaN(v));
  const signalEma = calculateEMA(validMacd, signalPeriod);

  // 시그널 배열 재구성
  const signal: number[] = [];
  let signalIdx = 0;
  for (let i = 0; i < macd.length; i++) {
    if (isNaN(macd[i])) {
      signal.push(NaN);
    } else if (signalIdx < signalPeriod - 1) {
      signal.push(NaN);
      signalIdx++;
    } else {
      signal.push(signalEma[signalIdx] || NaN);
      signalIdx++;
    }
  }

  // 히스토그램 = MACD - 시그널
  const histogram: number[] = [];
  for (let i = 0; i < macd.length; i++) {
    if (isNaN(macd[i]) || isNaN(signal[i])) {
      histogram.push(NaN);
    } else {
      histogram.push(macd[i] - signal[i]);
    }
  }

  // 최근 값으로 해석
  const recentMacd = macd[macd.length - 1];
  const recentSignal = signal[signal.length - 1];
  const prevMacd = macd[macd.length - 2];
  const prevSignal = signal[signal.length - 2];

  // 해석
  let interpretation: 'BULLISH' | 'BEARISH' | 'NEUTRAL' = 'NEUTRAL';
  let crossover: 'GOLDEN_CROSS' | 'DEATH_CROSS' | 'NONE' = 'NONE';

  if (!isNaN(recentMacd) && !isNaN(recentSignal)) {
    if (recentMacd > recentSignal && recentMacd > 0) {
      interpretation = 'BULLISH';
    } else if (recentMacd < recentSignal && recentMacd < 0) {
      interpretation = 'BEARISH';
    }

    // 크로스오버 확인
    if (!isNaN(prevMacd) && !isNaN(prevSignal)) {
      if (prevMacd <= prevSignal && recentMacd > recentSignal) {
        crossover = 'GOLDEN_CROSS'; // 골든 크로스 (매수 신호)
      } else if (prevMacd >= prevSignal && recentMacd < recentSignal) {
        crossover = 'DEATH_CROSS'; // 데드 크로스 (매도 신호)
      }
    }
  }

  return { macd, signal, histogram, interpretation, crossover };
}

// Bollinger Bands
export interface BollingerBandsResult {
  upper: number[];
  middle: number[];
  lower: number[];
  width: number[];
  percentB: number[];
  interpretation: 'OVERBOUGHT' | 'OVERSOLD' | 'NEUTRAL' | 'SQUEEZE';
}

export function calculateBollingerBands(
  prices: number[],
  period: number = 20,
  stdDevMultiplier: number = 2
): BollingerBandsResult {
  const middle = calculateSMA(prices, period);
  const upper: number[] = [];
  const lower: number[] = [];
  const width: number[] = [];
  const percentB: number[] = [];

  for (let i = 0; i < prices.length; i++) {
    if (i < period - 1) {
      upper.push(NaN);
      lower.push(NaN);
      width.push(NaN);
      percentB.push(NaN);
    } else {
      // 표준편차 계산
      const slice = prices.slice(i - period + 1, i + 1);
      const avg = middle[i];
      const squaredDiffs = slice.map(p => Math.pow(p - avg, 2));
      const variance = squaredDiffs.reduce((a, b) => a + b, 0) / period;
      const stdDev = Math.sqrt(variance);

      const upperBand = avg + stdDevMultiplier * stdDev;
      const lowerBand = avg - stdDevMultiplier * stdDev;

      upper.push(upperBand);
      lower.push(lowerBand);
      width.push((upperBand - lowerBand) / avg * 100); // 밴드폭 (%)
      percentB.push((prices[i] - lowerBand) / (upperBand - lowerBand)); // %B
    }
  }

  // 최근 값으로 해석
  const recentPercentB = percentB[percentB.length - 1];
  const recentWidth = width[width.length - 1];
  const avgWidth = width.filter(w => !isNaN(w)).slice(-20).reduce((a, b) => a + b, 0) / 20;

  let interpretation: 'OVERBOUGHT' | 'OVERSOLD' | 'NEUTRAL' | 'SQUEEZE' = 'NEUTRAL';

  if (!isNaN(recentPercentB)) {
    if (recentWidth < avgWidth * 0.5) {
      interpretation = 'SQUEEZE'; // 밴드 수축 (변동성 확대 예상)
    } else if (recentPercentB > 1) {
      interpretation = 'OVERBOUGHT'; // 상단밴드 돌파 (과매수)
    } else if (recentPercentB < 0) {
      interpretation = 'OVERSOLD'; // 하단밴드 돌파 (과매도)
    }
  }

  return { upper, middle, lower, width, percentB, interpretation };
}

// RSI (Relative Strength Index)
export interface RSIResult {
  rsi: number[];
  interpretation: 'OVERBOUGHT' | 'OVERSOLD' | 'NEUTRAL';
  divergence: 'BULLISH_DIVERGENCE' | 'BEARISH_DIVERGENCE' | 'NONE';
}

export function calculateRSI(prices: number[], period: number = 14): RSIResult {
  const rsi: number[] = [];
  const gains: number[] = [];
  const losses: number[] = [];

  // 가격 변화 계산
  for (let i = 1; i < prices.length; i++) {
    const change = prices[i] - prices[i - 1];
    gains.push(change > 0 ? change : 0);
    losses.push(change < 0 ? Math.abs(change) : 0);
  }

  // RSI 계산
  rsi.push(NaN); // 첫 번째 값은 없음

  for (let i = 0; i < gains.length; i++) {
    if (i < period - 1) {
      rsi.push(NaN);
    } else if (i === period - 1) {
      const avgGain = gains.slice(0, period).reduce((a, b) => a + b, 0) / period;
      const avgLoss = losses.slice(0, period).reduce((a, b) => a + b, 0) / period;
      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
      rsi.push(100 - 100 / (1 + rs));
    } else {
      // Smoothed RSI
      const prevRsi = rsi[rsi.length - 1];
      if (isNaN(prevRsi)) {
        rsi.push(NaN);
        continue;
      }

      const avgGain = (gains.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0)) / period;
      const avgLoss = (losses.slice(i - period + 1, i + 1).reduce((a, b) => a + b, 0)) / period;
      const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
      rsi.push(100 - 100 / (1 + rs));
    }
  }

  // 해석
  const recentRsi = rsi[rsi.length - 1];
  let interpretation: 'OVERBOUGHT' | 'OVERSOLD' | 'NEUTRAL' = 'NEUTRAL';

  if (!isNaN(recentRsi)) {
    if (recentRsi > 70) {
      interpretation = 'OVERBOUGHT';
    } else if (recentRsi < 30) {
      interpretation = 'OVERSOLD';
    }
  }

  // 다이버전스 검출 (간단한 버전)
  let divergence: 'BULLISH_DIVERGENCE' | 'BEARISH_DIVERGENCE' | 'NONE' = 'NONE';
  const lookback = 10;

  if (rsi.length > lookback) {
    const recentPrices = prices.slice(-lookback);
    const recentRsis = rsi.slice(-lookback).filter(r => !isNaN(r));

    if (recentRsis.length >= 5) {
      const priceMin = Math.min(...recentPrices);
      const priceMax = Math.max(...recentPrices);
      const rsiMin = Math.min(...recentRsis);
      const rsiMax = Math.max(...recentRsis);

      // 가격은 새로운 저점, RSI는 높은 저점 = 강세 다이버전스
      if (prices[prices.length - 1] === priceMin && rsi[rsi.length - 1] > rsiMin) {
        divergence = 'BULLISH_DIVERGENCE';
      }
      // 가격은 새로운 고점, RSI는 낮은 고점 = 약세 다이버전스
      else if (prices[prices.length - 1] === priceMax && rsi[rsi.length - 1] < rsiMax) {
        divergence = 'BEARISH_DIVERGENCE';
      }
    }
  }

  return { rsi, interpretation, divergence };
}

// Stochastic Oscillator
export interface StochasticResult {
  k: number[];
  d: number[];
  interpretation: 'OVERBOUGHT' | 'OVERSOLD' | 'NEUTRAL';
}

export function calculateStochastic(
  highs: number[],
  lows: number[],
  closes: number[],
  kPeriod: number = 14,
  dPeriod: number = 3
): StochasticResult {
  const k: number[] = [];

  for (let i = 0; i < closes.length; i++) {
    if (i < kPeriod - 1) {
      k.push(NaN);
    } else {
      const highSlice = highs.slice(i - kPeriod + 1, i + 1);
      const lowSlice = lows.slice(i - kPeriod + 1, i + 1);
      const highestHigh = Math.max(...highSlice);
      const lowestLow = Math.min(...lowSlice);

      if (highestHigh === lowestLow) {
        k.push(50);
      } else {
        k.push(((closes[i] - lowestLow) / (highestHigh - lowestLow)) * 100);
      }
    }
  }

  // %D = %K의 SMA
  const d = calculateSMA(k.map(v => (isNaN(v) ? 0 : v)), dPeriod);

  // 해석
  const recentK = k[k.length - 1];
  let interpretation: 'OVERBOUGHT' | 'OVERSOLD' | 'NEUTRAL' = 'NEUTRAL';

  if (!isNaN(recentK)) {
    if (recentK > 80) {
      interpretation = 'OVERBOUGHT';
    } else if (recentK < 20) {
      interpretation = 'OVERSOLD';
    }
  }

  return { k, d, interpretation };
}

// OBV (On-Balance Volume)
export function calculateOBV(closes: number[], volumes: number[]): number[] {
  const obv: number[] = [volumes[0]];

  for (let i = 1; i < closes.length; i++) {
    if (closes[i] > closes[i - 1]) {
      obv.push(obv[i - 1] + volumes[i]);
    } else if (closes[i] < closes[i - 1]) {
      obv.push(obv[i - 1] - volumes[i]);
    } else {
      obv.push(obv[i - 1]);
    }
  }

  return obv;
}

// 종합 기술적 분석 결과
export interface TechnicalAnalysisResult {
  macd: MACDResult;
  bollingerBands: BollingerBandsResult;
  rsi: RSIResult;
  sma20: number;
  sma50: number;
  sma200: number;
  ema12: number;
  ema26: number;

  // 현재 가격 위치
  priceVsSma20: 'ABOVE' | 'BELOW';
  priceVsSma50: 'ABOVE' | 'BELOW';
  priceVsSma200: 'ABOVE' | 'BELOW';

  // 종합 신호
  overallSignal: 'STRONG_BUY' | 'BUY' | 'NEUTRAL' | 'SELL' | 'STRONG_SELL';
  bullishSignals: number;
  bearishSignals: number;
  summary: string;
}

// 종합 기술적 분석
export async function analyzeTechnicals(coinId: string, days: number = 90): Promise<TechnicalAnalysisResult | null> {
  const cacheKey = `technical_${coinId}_${days}`;
  const cached = cache.get<TechnicalAnalysisResult>(cacheKey);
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

    if (prices.length < 30) return null;

    // 지표 계산
    const macd = calculateMACD(prices);
    const bollingerBands = calculateBollingerBands(prices);
    const rsi = calculateRSI(prices);
    const sma20Arr = calculateSMA(prices, 20);
    const sma50Arr = calculateSMA(prices, 50);
    const sma200Arr = calculateSMA(prices, Math.min(200, prices.length));
    const ema12Arr = calculateEMA(prices, 12);
    const ema26Arr = calculateEMA(prices, 26);

    const currentPrice = prices[prices.length - 1];
    const sma20 = sma20Arr[sma20Arr.length - 1];
    const sma50 = sma50Arr[sma50Arr.length - 1];
    const sma200 = sma200Arr[sma200Arr.length - 1];
    const ema12 = ema12Arr[ema12Arr.length - 1];
    const ema26 = ema26Arr[ema26Arr.length - 1];

    // 가격 vs 이동평균
    const priceVsSma20 = currentPrice > sma20 ? 'ABOVE' : 'BELOW';
    const priceVsSma50 = currentPrice > sma50 ? 'ABOVE' : 'BELOW';
    const priceVsSma200 = !isNaN(sma200) && currentPrice > sma200 ? 'ABOVE' : 'BELOW';

    // 신호 카운트
    let bullishSignals = 0;
    let bearishSignals = 0;

    // MACD 신호
    if (macd.interpretation === 'BULLISH') bullishSignals++;
    else if (macd.interpretation === 'BEARISH') bearishSignals++;
    if (macd.crossover === 'GOLDEN_CROSS') bullishSignals++;
    else if (macd.crossover === 'DEATH_CROSS') bearishSignals++;

    // RSI 신호
    if (rsi.interpretation === 'OVERSOLD') bullishSignals++; // 과매도 = 반등 가능
    else if (rsi.interpretation === 'OVERBOUGHT') bearishSignals++;
    if (rsi.divergence === 'BULLISH_DIVERGENCE') bullishSignals++;
    else if (rsi.divergence === 'BEARISH_DIVERGENCE') bearishSignals++;

    // Bollinger Bands 신호
    if (bollingerBands.interpretation === 'OVERSOLD') bullishSignals++;
    else if (bollingerBands.interpretation === 'OVERBOUGHT') bearishSignals++;

    // 이동평균 신호
    if (priceVsSma20 === 'ABOVE') bullishSignals++;
    else bearishSignals++;
    if (priceVsSma50 === 'ABOVE') bullishSignals++;
    else bearishSignals++;
    if (priceVsSma200 === 'ABOVE') bullishSignals++;
    else bearishSignals++;

    // 종합 신호 결정
    const netSignal = bullishSignals - bearishSignals;
    let overallSignal: TechnicalAnalysisResult['overallSignal'];

    if (netSignal >= 5) overallSignal = 'STRONG_BUY';
    else if (netSignal >= 2) overallSignal = 'BUY';
    else if (netSignal <= -5) overallSignal = 'STRONG_SELL';
    else if (netSignal <= -2) overallSignal = 'SELL';
    else overallSignal = 'NEUTRAL';

    // 요약 생성
    const summaryParts: string[] = [];

    if (macd.crossover !== 'NONE') {
      summaryParts.push(macd.crossover === 'GOLDEN_CROSS' ? 'MACD 골든크로스 발생' : 'MACD 데드크로스 발생');
    }
    if (rsi.interpretation !== 'NEUTRAL') {
      summaryParts.push(rsi.interpretation === 'OVERBOUGHT' ? 'RSI 과매수 구간' : 'RSI 과매도 구간');
    }
    if (bollingerBands.interpretation === 'SQUEEZE') {
      summaryParts.push('볼린저밴드 수축 (변동성 확대 예상)');
    }

    const summary = summaryParts.length > 0
      ? summaryParts.join('. ')
      : '특별한 기술적 신호 없음';

    const result: TechnicalAnalysisResult = {
      macd,
      bollingerBands,
      rsi,
      sma20,
      sma50,
      sma200,
      ema12,
      ema26,
      priceVsSma20,
      priceVsSma50,
      priceVsSma200,
      overallSignal,
      bullishSignals,
      bearishSignals,
      summary,
    };

    cache.set(cacheKey, result);
    return result;
  } catch (error) {
    console.error(`Failed to analyze technicals for ${coinId}:`, error);
    return null;
  }
}
