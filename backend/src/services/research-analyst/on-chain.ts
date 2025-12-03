import { OnChainScores } from '../../types/research';

/**
 * On-chain Scoring (20 points total)
 * - Active Addresses: 8 points
 * - TVL: 6 points
 * - Network Growth: 6 points
 */

/**
 * Active Addresses Score (8 points)
 * Based on 24h active addresses and trend
 * Most data not available from CoinGecko - returns estimate based on market cap
 */
export function calculateActiveAddressScore(
  activeAddresses24h?: number,
  trend7d?: number,
  marketCap?: number
): number {
  // If we have real data
  if (activeAddresses24h !== undefined && activeAddresses24h > 0) {
    // Count score (log scale): 100K+ = 4, 10K = 3, 1K = 2
    const countScore = Math.min(4, Math.max(0, Math.log10(activeAddresses24h) - 1));

    // Trend score: +50%+ = 4, 0% = 2, -50% = 0
    const trendScore = trend7d !== undefined
      ? Math.max(0, Math.min(4, 2 + (trend7d / 25)))
      : 2;

    return Math.round((countScore + trendScore) * 10) / 10;
  }

  // Estimate based on market cap (higher cap = more likely to have users)
  if (marketCap) {
    const logMc = Math.log10(marketCap);
    // Estimate: $100B = 6, $10B = 5, $1B = 4, $100M = 3
    return Math.round(Math.max(2, Math.min(6, (logMc - 7) * 1.5 + 3)) * 10) / 10;
  }

  return 4; // Default middle value
}

/**
 * TVL Score (6 points)
 * TVL/MarketCap ratio for DeFi protocols
 */
export function calculateTVLScore(
  tvl?: number,
  marketCap?: number
): number {
  // If not a DeFi protocol or no TVL data
  if (!tvl || tvl === 0) {
    return 3; // Neutral score for non-DeFi
  }

  if (!marketCap || marketCap === 0) {
    return 3;
  }

  const tvlMcRatio = tvl / marketCap;

  // TVL/MC ratio scoring:
  // 2.0+ = 6 (undervalued by TVL)
  // 1.0 = 4
  // 0.5 = 3
  // 0.1 = 1
  if (tvlMcRatio >= 2) return 6;
  if (tvlMcRatio >= 1) return 4 + (tvlMcRatio - 1) * 2;
  if (tvlMcRatio >= 0.5) return 3 + (tvlMcRatio - 0.5) * 2;
  if (tvlMcRatio >= 0.1) return 1 + (tvlMcRatio - 0.1) * 5;
  return Math.max(0, tvlMcRatio * 10);
}

/**
 * Network Growth Score (6 points)
 * Based on holder count and growth
 */
export function calculateNetworkGrowthScore(
  holderCount?: number,
  holderGrowth7d?: number,
  marketCap?: number
): number {
  // If we have real holder data
  if (holderCount !== undefined && holderCount > 0) {
    // Holder count (log scale): 1M+ = 3, 100K = 2.5, 10K = 2
    const countScore = Math.min(3, Math.max(0, Math.log10(holderCount) - 3));

    // Growth score: +10%+ = 3, 0% = 1.5, -10% = 0
    const growthScore = holderGrowth7d !== undefined
      ? Math.max(0, Math.min(3, 1.5 + holderGrowth7d * 15))
      : 1.5;

    return Math.round((countScore + growthScore) * 10) / 10;
  }

  // Estimate based on market cap
  if (marketCap) {
    const logMc = Math.log10(marketCap);
    return Math.round(Math.max(1, Math.min(5, (logMc - 7) + 3)) * 10) / 10;
  }

  return 3; // Default
}

/**
 * Calculate all On-chain scores
 */
export function calculateOnChainScores(
  marketCap: number,
  activeAddresses24h?: number,
  addressTrend7d?: number,
  tvl?: number,
  holderCount?: number,
  holderGrowth7d?: number
): OnChainScores {
  const activeAddresses = calculateActiveAddressScore(
    activeAddresses24h,
    addressTrend7d,
    marketCap
  );
  const tvlScore = calculateTVLScore(tvl, marketCap);
  const networkGrowth = calculateNetworkGrowthScore(
    holderCount,
    holderGrowth7d,
    marketCap
  );

  return {
    total: Math.round((activeAddresses + tvlScore + networkGrowth) * 10) / 10,
    activeAddresses,
    tvl: Math.round(tvlScore * 10) / 10,
    networkGrowth,
  };
}
