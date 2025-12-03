import { TAScores, PriceMomentum } from '../../types/research';

/**
 * Technical Analysis Scoring (30 points total)
 * - Momentum: 12 points
 * - ATH Position: 8 points
 * - Volume Trend: 10 points
 */

// Normalize percentage change to score
function normalizeChange(pct: number, maxScore: number): number {
  // -50% = 0, 0% = half, +100% = max
  const score = (maxScore / 2) + (pct / (100 / (maxScore / 2)));
  return Math.max(0, Math.min(maxScore, score));
}

/**
 * Price Momentum Score (12 points)
 * Weighted average of price changes across timeframes
 */
export function calculateMomentumScore(momentum: PriceMomentum): number {
  const weights = {
    h24: 0.1,   // 10%
    d7: 0.2,    // 20%
    d30: 0.35,  // 35%
    d90: 0.35,  // 35%
  };

  const h24Score = normalizeChange(momentum.change24h, 12);
  const d7Score = normalizeChange(momentum.change7d, 12);
  const d30Score = normalizeChange(momentum.change30d, 12);
  const d90Score = normalizeChange(momentum.change90d || momentum.change30d, 12);

  const weightedScore =
    h24Score * weights.h24 +
    d7Score * weights.d7 +
    d30Score * weights.d30 +
    d90Score * weights.d90;

  return Math.round(weightedScore * 10) / 10;
}

/**
 * ATH Position Score (8 points)
 * How close the current price is to ATH
 */
export function calculateATHPositionScore(currentPrice: number, ath: number): number {
  if (ath === 0) return 4; // Default if no ATH data

  const athRatio = currentPrice / ath;

  // Linear scale: 0% of ATH = 0 points, 100% of ATH = 8 points
  // But with slight curve to reward being closer to ATH
  if (athRatio >= 0.9) return 8;
  if (athRatio >= 0.7) return 6 + (athRatio - 0.7) * 10;
  if (athRatio >= 0.5) return 4 + (athRatio - 0.5) * 10;
  if (athRatio >= 0.3) return 2 + (athRatio - 0.3) * 10;
  return athRatio * 6.67;
}

/**
 * Volume Trend Score (10 points)
 * Based on turnover ratio and volume momentum
 */
export function calculateVolumeTrendScore(
  volume24h: number,
  marketCap: number
): number {
  if (marketCap === 0) return 5;

  // Turnover ratio (volume / market cap)
  const turnover = volume24h / marketCap;

  // Healthy turnover is 5-15%
  // < 1% = low liquidity, > 30% = extreme activity
  let turnoverScore: number;
  if (turnover >= 0.15) {
    turnoverScore = 10;
  } else if (turnover >= 0.05) {
    turnoverScore = 5 + (turnover - 0.05) * 50;
  } else if (turnover >= 0.01) {
    turnoverScore = 2 + (turnover - 0.01) * 75;
  } else {
    turnoverScore = turnover * 200;
  }

  return Math.round(Math.min(10, turnoverScore) * 10) / 10;
}

/**
 * Calculate all TA scores
 */
export function calculateTAScores(
  momentum: PriceMomentum,
  currentPrice: number,
  ath: number,
  volume24h: number,
  marketCap: number
): TAScores {
  const momentumScore = calculateMomentumScore(momentum);
  const athPosition = calculateATHPositionScore(currentPrice, ath);
  const volumeTrend = calculateVolumeTrendScore(volume24h, marketCap);

  return {
    total: Math.round((momentumScore + athPosition + volumeTrend) * 10) / 10,
    momentum: momentumScore,
    athPosition: Math.round(athPosition * 10) / 10,
    volumeTrend,
  };
}
