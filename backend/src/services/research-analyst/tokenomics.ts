import { TokenomicsScores } from '../../types/research';

/**
 * Tokenomics Scoring (30 points total)
 * - Market Cap: 8 points
 * - Circulating Ratio: 8 points
 * - FDV Ratio: 7 points
 * - Concentration: 7 points
 */

/**
 * Market Cap Score (8 points)
 * Log scale based on market cap size
 * $100B+ = 8, $10B = 6, $1B = 4, $100M = 2, $10M = 0
 */
export function calculateMarketCapScore(marketCap: number): number {
  if (marketCap <= 0) return 0;

  const logMc = Math.log10(marketCap);
  // $10M = 7, $100B = 11
  // Score = (logMc - 7) * 2
  const score = (logMc - 7) * 2;
  return Math.round(Math.max(0, Math.min(8, score)) * 10) / 10;
}

/**
 * Circulating Supply Ratio Score (8 points)
 * Higher circulating ratio = lower inflation risk
 */
export function calculateCirculatingRatioScore(
  circulatingSupply: number,
  totalSupply: number,
  maxSupply: number | null
): number {
  if (circulatingSupply <= 0) return 4;

  const effectiveMax = maxSupply || totalSupply || circulatingSupply;
  const ratio = circulatingSupply / effectiveMax;

  // Linear: 0% = 0, 100% = 8
  return Math.round(ratio * 8 * 10) / 10;
}

/**
 * FDV to Market Cap Ratio Score (7 points)
 * MC/FDV close to 1 = less dilution risk
 */
export function calculateFDVRatioScore(marketCap: number, fdv: number): number {
  if (fdv <= 0 || marketCap <= 0) return 3.5;

  const ratio = marketCap / fdv;

  // Ratio 1.0 = 7 points, 0.5 = 4 points, 0.1 = 1 point
  if (ratio >= 0.9) return 7;
  if (ratio >= 0.5) return 4 + (ratio - 0.5) * 7.5;
  if (ratio >= 0.2) return 2 + (ratio - 0.2) * 6.67;
  return Math.max(0, ratio * 10);
}

/**
 * Token Concentration Score (7 points)
 * Based on top holders percentage (if available)
 * Lower concentration = higher score
 */
export function calculateConcentrationScore(
  topHoldersPercent?: number
): number {
  // If no data, return middle value
  if (topHoldersPercent === undefined || topHoldersPercent === null) {
    return 4;
  }

  // 20% or less in top holders = 7 points
  // 80% or more = 0 points
  const score = 7 - (topHoldersPercent / 100) * 8.75;
  return Math.round(Math.max(0, Math.min(7, score)) * 10) / 10;
}

/**
 * Calculate all Tokenomics scores
 */
export function calculateTokenomicsScores(
  marketCap: number,
  circulatingSupply: number,
  totalSupply: number,
  maxSupply: number | null,
  fdv: number,
  topHoldersPercent?: number
): TokenomicsScores {
  const marketCapScore = calculateMarketCapScore(marketCap);
  const circulatingRatio = calculateCirculatingRatioScore(
    circulatingSupply,
    totalSupply,
    maxSupply
  );
  const fdvRatio = calculateFDVRatioScore(marketCap, fdv);
  const concentration = calculateConcentrationScore(topHoldersPercent);

  return {
    total: Math.round((marketCapScore + circulatingRatio + fdvRatio + concentration) * 10) / 10,
    marketCap: marketCapScore,
    circulatingRatio,
    fdvRatio,
    concentration,
  };
}
