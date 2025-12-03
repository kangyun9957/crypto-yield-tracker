// Crypto Research Analyst Types

export interface PriceMomentum {
  change24h: number;
  change7d: number;
  change30d: number;
  change90d?: number;
}

export interface TAScores {
  total: number;        // 0-30
  momentum: number;     // 0-12
  athPosition: number;  // 0-8
  volumeTrend: number;  // 0-10
}

export interface TokenomicsScores {
  total: number;            // 0-30
  marketCap: number;        // 0-8
  circulatingRatio: number; // 0-8
  fdvRatio: number;         // 0-7
  concentration: number;    // 0-7
}

export interface OnChainScores {
  total: number;           // 0-20
  activeAddresses: number; // 0-8
  tvl: number;             // 0-6
  networkGrowth: number;   // 0-6
}

export interface FundamentalsScores {
  total: number;           // 0-20
  projectAge: number;      // 0-5
  devActivity: number;     // 0-5
  exchangeListing: number; // 0-5
  community: number;       // 0-5
}

export interface AllScores {
  technicalAnalysis: TAScores;
  tokenomics: TokenomicsScores;
  onChain: OnChainScores;
  fundamentals: FundamentalsScores;
}

export type Bias = 'bullish' | 'neutral' | 'bearish';

export interface OutlookPeriod {
  bias: Bias;
  summary: string;
}

export interface Outlook {
  shortTerm: OutlookPeriod;
  midTerm: OutlookPeriod;
  longTerm: OutlookPeriod;
}

export interface PeerComparison {
  category: string;
  peers: string[];
  ranking: number;
  totalInCategory: number;
  vsAverage: string;
}

export interface RawData {
  price: number;
  marketCap: number;
  volume24h: number;
  ath: number;
  athDate: string;
  atl: number;
  atlDate: string;
  circulatingSupply: number;
  totalSupply: number;
  maxSupply: number | null;
  fdv: number;
  priceChange24h: number;
  priceChange7d: number;
  priceChange30d: number;
  priceChange1y?: number;
  marketCapRank: number;
}

export type Grade = 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';

export interface ResearchReport {
  // Basic info
  coinId: string;
  symbol: string;
  name: string;
  image: string;
  analyzedAt: string;

  // 1) Total Score
  totalScore: number;
  grade: Grade;

  // 2) Category Scores
  scores: AllScores;

  // 3) Insights
  insights: string[];

  // 4) Risks
  risks: string[];

  // 5) Outlook
  outlook: Outlook;

  // 6) Key Price Drivers
  keyPriceDrivers: string[];

  // 7) Peer Comparison
  peerComparison: PeerComparison;

  // Raw data for transparency
  rawData: RawData;
}

// CoinGecko API Response Types
export interface CoinGeckoMarketData {
  id: string;
  symbol: string;
  name: string;
  image: {
    large: string;
    small: string;
    thumb: string;
  };
  market_data: {
    current_price: { usd: number };
    market_cap: { usd: number };
    total_volume: { usd: number };
    ath: { usd: number };
    ath_date: { usd: string };
    atl: { usd: number };
    atl_date: { usd: string };
    circulating_supply: number;
    total_supply: number;
    max_supply: number | null;
    fully_diluted_valuation: { usd: number };
    price_change_percentage_24h: number;
    price_change_percentage_7d: number;
    price_change_percentage_30d: number;
    price_change_percentage_1y?: number;
    market_cap_rank: number;
  };
  community_data: {
    twitter_followers: number;
    reddit_subscribers: number;
    telegram_channel_user_count?: number;
  };
  developer_data: {
    commit_count_4_weeks: number;
    code_additions_deletions_4_weeks: {
      additions: number;
      deletions: number;
    };
    pull_requests_merged: number;
    pull_request_contributors: number;
  };
  tickers: Array<{
    market: { name: string };
    volume: number;
  }>;
  genesis_date: string | null;
  categories: string[];
}
