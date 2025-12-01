export interface CryptoPrice {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  price_change_percentage_24h: number;
  price_change_percentage_7d: number;
  price_change_percentage_30d: number;
  total_volume: number;
  circulating_supply: number;
  total_supply: number | null;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  sparkline_in_7d?: { price: number[] };
}

export interface CryptoDetail {
  id: string;
  symbol: string;
  name: string;
  image: { large: string; small: string; thumb: string };
  description: { en: string; ko?: string };
  links: {
    homepage: string[];
    blockchain_site: string[];
    official_forum_url: string[];
    chat_url: string[];
    twitter_screen_name: string;
    telegram_channel_identifier: string;
    subreddit_url: string;
  };
  market_data: {
    current_price: { usd: number; krw: number };
    market_cap: { usd: number; krw: number };
    total_volume: { usd: number; krw: number };
    price_change_percentage_24h: number;
    price_change_percentage_7d: number;
    price_change_percentage_30d: number;
    price_change_percentage_1y: number;
    ath: { usd: number };
    ath_change_percentage: { usd: number };
    circulating_supply: number;
    total_supply: number | null;
    max_supply: number | null;
  };
  categories: string[];
  sentiment_votes_up_percentage: number;
  sentiment_votes_down_percentage: number;
}

export interface DEXPool {
  pool: string;
  chain: string;
  project: string;
  symbol: string;
  tvlUsd: number;
  apyBase: number | null;
  apyReward: number | null;
  apy: number;
  rewardTokens: string[] | null;
  underlyingTokens: string[] | null;
  poolMeta: string | null;
  stablecoin: boolean;
  ilRisk: string;
  exposure: string;
  volumeUsd1d: number | null;
  volumeUsd7d: number | null;
}

export interface Airdrop {
  id: string;
  name: string;
  symbol: string;
  description: string;
  chain: string;
  status: 'upcoming' | 'active' | 'ended';
  startDate: string | null;
  endDate: string | null;
  requirements: string[];
  estimatedValue: string | null;
  website: string | null;
  twitter: string | null;
  telegram: string | null;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
}

export interface NewsItem {
  id: string;
  title: string;
  url: string;
  source: { title: string; domain: string };
  published_at: string;
  currencies?: { code: string; title: string }[];
  votes: { positive: number; negative: number; important: number };
}

export interface YieldPrediction {
  tokenId: string;
  currentPrice: number;
  predictions: {
    timeframe: '7d' | '30d' | '90d';
    predictedPrice: number;
    confidence: number;
    changePercent: number;
  }[];
  factors: {
    name: string;
    impact: 'positive' | 'negative' | 'neutral';
    weight: number;
  }[];
}

export interface MarketOverview {
  totalMarketCap: number;
  totalVolume24h: number;
  btcDominance: number;
  ethDominance: number;
  marketCapChange24h: number;
  activeCryptocurrencies: number;
  fearGreedIndex: number;
}

export interface TrendingCoin {
  item: {
    id: string;
    name: string;
    symbol: string;
    thumb: string;
    market_cap_rank: number;
    price_btc: number;
  };
}

export interface PriceHistory {
  prices: [number, number][];
  market_caps: [number, number][];
  total_volumes: [number, number][];
}
