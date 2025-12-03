import { FundamentalsScores } from '../../types/research';

/**
 * Fundamentals Scoring (20 points total)
 * - Project Age: 5 points
 * - Dev Activity: 5 points
 * - Exchange Listing: 5 points
 * - Community: 5 points
 */

// Tier 1 exchanges list
const TIER1_EXCHANGES = [
  'binance',
  'coinbase',
  'kraken',
  'okx',
  'bybit',
  'kucoin',
  'gate.io',
  'bitstamp',
  'gemini',
  'crypto.com',
];

/**
 * Project Age Score (5 points)
 * Older projects have more track record
 */
export function calculateProjectAgeScore(genesisDate: string | null): number {
  if (!genesisDate) {
    return 2.5; // Unknown age, default middle
  }

  const genesis = new Date(genesisDate);
  const now = new Date();
  const ageYears = (now.getTime() - genesis.getTime()) / (1000 * 60 * 60 * 24 * 365);

  // 5+ years = 5, 3 years = 4, 2 years = 3, 1 year = 2, 6 months = 1
  if (ageYears >= 5) return 5;
  if (ageYears >= 3) return 4 + (ageYears - 3) * 0.5;
  if (ageYears >= 2) return 3 + (ageYears - 2);
  if (ageYears >= 1) return 2 + (ageYears - 1);
  if (ageYears >= 0.5) return 1 + (ageYears - 0.5) * 2;
  return Math.max(0, ageYears * 2);
}

/**
 * Developer Activity Score (5 points)
 * Based on GitHub commits and contributors
 */
export function calculateDevActivityScore(
  commits4weeks: number,
  contributors: number
): number {
  // Commits score: 100+ = 2.5, 50 = 2, 20 = 1, 0 = 0
  const commitScore = Math.min(2.5, commits4weeks / 40);

  // Contributors score: 50+ = 2.5, 20 = 2, 10 = 1.5
  const contributorScore = Math.min(2.5, contributors / 20);

  return Math.round((commitScore + contributorScore) * 10) / 10;
}

/**
 * Exchange Listing Score (5 points)
 * Based on number and quality of exchanges
 */
export function calculateExchangeListingScore(
  exchanges: Array<{ name: string }>
): number {
  if (!exchanges || exchanges.length === 0) {
    return 1;
  }

  // Unique exchanges
  const uniqueExchanges = new Set(
    exchanges.map(e => e.name.toLowerCase())
  );

  // Count tier 1 exchanges
  let tier1Count = 0;
  uniqueExchanges.forEach(exchange => {
    if (TIER1_EXCHANGES.some(t1 => exchange.includes(t1))) {
      tier1Count++;
    }
  });

  // Total exchanges score: 50+ = 2.5, 20 = 2, 10 = 1.5, 5 = 1
  const totalScore = Math.min(2.5, uniqueExchanges.size / 20);

  // Tier 1 score: 5+ = 2.5, 3 = 2, 1 = 1
  const tier1Score = Math.min(2.5, tier1Count * 0.5);

  return Math.round((totalScore + tier1Score) * 10) / 10;
}

/**
 * Community Score (5 points)
 * Based on social media following
 */
export function calculateCommunityScore(
  twitterFollowers: number,
  redditSubscribers: number,
  telegramUsers?: number
): number {
  // Twitter (log scale): 1M+ = 2, 100K = 1.5, 10K = 1
  const twitterScore = twitterFollowers > 0
    ? Math.min(2, Math.max(0, (Math.log10(twitterFollowers) - 4) * 0.5 + 0.5))
    : 0;

  // Reddit (log scale): 1M+ = 1.5, 100K = 1, 10K = 0.5
  const redditScore = redditSubscribers > 0
    ? Math.min(1.5, Math.max(0, (Math.log10(redditSubscribers) - 4) * 0.5))
    : 0;

  // Telegram: 100K+ = 1.5, 10K = 1
  const telegramScore = telegramUsers && telegramUsers > 0
    ? Math.min(1.5, Math.max(0, (Math.log10(telegramUsers) - 3) * 0.5))
    : 0;

  // If no telegram, redistribute to twitter/reddit
  const total = telegramUsers
    ? twitterScore + redditScore + telegramScore
    : (twitterScore + redditScore) * 1.4;

  return Math.round(Math.min(5, total) * 10) / 10;
}

/**
 * Calculate all Fundamentals scores
 */
export function calculateFundamentalsScores(
  genesisDate: string | null,
  commits4weeks: number,
  contributors: number,
  exchanges: Array<{ name: string }>,
  twitterFollowers: number,
  redditSubscribers: number,
  telegramUsers?: number
): FundamentalsScores {
  const projectAge = calculateProjectAgeScore(genesisDate);
  const devActivity = calculateDevActivityScore(commits4weeks, contributors);
  const exchangeListing = calculateExchangeListingScore(exchanges);
  const community = calculateCommunityScore(
    twitterFollowers,
    redditSubscribers,
    telegramUsers
  );

  return {
    total: Math.round((projectAge + devActivity + exchangeListing + community) * 10) / 10,
    projectAge: Math.round(projectAge * 10) / 10,
    devActivity,
    exchangeListing,
    community,
  };
}
