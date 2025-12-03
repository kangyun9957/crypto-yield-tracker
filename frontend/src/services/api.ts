import axios from 'axios';
import type {
  CryptoPrice,
  CryptoDetail,
  DEXPool,
  Airdrop,
  NewsItem,
  YieldPrediction,
  MarketOverview,
  TrendingCoin,
  PriceHistory,
} from '../types';

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
});

// 시장 API
export const marketApi = {
  getOverview: () => api.get<MarketOverview>('/market/overview').then(res => res.data),
  getTrending: () => api.get<TrendingCoin[]>('/market/trending').then(res => res.data),
};

// 암호화폐 API
export const cryptoApi = {
  getList: (limit = 100) =>
    api.get<CryptoPrice[]>('/crypto/list', { params: { limit } }).then(res => res.data),
  getDetail: (id: string) =>
    api.get<CryptoDetail>(`/crypto/${id}`).then(res => res.data),
  getHistory: (id: string, days = 30) =>
    api.get<PriceHistory>(`/crypto/${id}/history`, { params: { days } }).then(res => res.data),
  search: (query: string) =>
    api.get<any[]>('/crypto/search', { params: { q: query } }).then(res => res.data),
};

// DeFi API
export const defiApi = {
  getPools: (limit = 100) =>
    api.get<DEXPool[]>('/defi/pools', { params: { limit } }).then(res => res.data),
  getPoolsByToken: (symbol: string) =>
    api.get<DEXPool[]>(`/defi/pools/token/${symbol}`).then(res => res.data),
  getPoolsByChain: (chain: string) =>
    api.get<DEXPool[]>(`/defi/pools/chain/${chain}`).then(res => res.data),
  getTopAPY: (minTvl = 100000, limit = 50) =>
    api.get<DEXPool[]>('/defi/top-apy', { params: { minTvl, limit } }).then(res => res.data),
  getStablecoinPools: () =>
    api.get<DEXPool[]>('/defi/stablecoin-pools').then(res => res.data),
  getChains: () =>
    api.get<any[]>('/defi/chains').then(res => res.data),
};

// 에어드랍 API
export const airdropApi = {
  getAll: () => api.get<Airdrop[]>('/airdrops').then(res => res.data),
  getActive: () => api.get<Airdrop[]>('/airdrops/active').then(res => res.data),
  getUpcoming: () => api.get<Airdrop[]>('/airdrops/upcoming').then(res => res.data),
  getById: (id: string) => api.get<Airdrop>(`/airdrops/${id}`).then(res => res.data),
  getByCategory: (category: string) =>
    api.get<Airdrop[]>(`/airdrops/category/${category}`).then(res => res.data),
  getRaises: () => api.get<any[]>('/airdrops/raises/latest').then(res => res.data),
};

// 예측 API
export const predictionApi = {
  get: (tokenId: string) =>
    api.get<YieldPrediction>(`/prediction/${tokenId}`).then(res => res.data),
};

// 뉴스 API
export const newsApi = {
  getLatest: (filter: 'all' | 'hot' | 'rising' = 'all') =>
    api.get<NewsItem[]>('/news', { params: { filter } }).then(res => res.data),
  getByCurrency: (code: string) =>
    api.get<NewsItem[]>(`/news/currency/${code}`).then(res => res.data),
};

// ============ Degen API ============

// 에어드랍 확률 스코어링 인터페이스
export interface AirdropProbability {
  protocol: string;
  slug: string;
  category: string;
  chain: string;
  probabilityScore: number;
  probabilityLevel: 'VERY_HIGH' | 'HIGH' | 'MEDIUM' | 'LOW' | 'VERY_LOW';
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  factors: {
    fundingScore: number;
    tvlScore: number;
    userGrowthScore: number;
    competitorScore: number;
    teamScore: number;
    communityScore: number;
    tokenlessScore: number;
    activityScore: number;
  };
  details: {
    fundingAmount?: number;
    fundingRound?: string;
    investors?: string[];
    tvl?: number;
    tvlChange30d?: number;
    launchDate?: string;
    hasToken: boolean;
    competitors: string[];
  };
  estimatedValue: {
    min: number;
    max: number;
    median: number;
    basis: string;
  };
  optimalStrategy: {
    priority: 'HIGH' | 'MEDIUM' | 'LOW';
    actions: string[];
    estimatedCost: string;
    timeRequired: string;
  };
  risks: string[];
  estimatedTimeline: string;
  lastUpdated: string;
}

// Degen 에어드랍 API
export const degenAirdropApi = {
  getLive: () => api.get<any[]>('/degen/airdrops/live').then(res => res.data),
  getFunded: () => api.get<any[]>('/degen/airdrops/funded').then(res => res.data),
  getNoToken: () => api.get<any[]>('/degen/airdrops/no-token').then(res => res.data),
  analyzeProtocol: (protocol: string) =>
    api.get<any>(`/degen/airdrops/analyze/${protocol}`).then(res => res.data),
  // 에어드랍 확률 스코어링
  getTopCandidates: (limit = 20) =>
    api.get<AirdropProbability[]>('/degen/airdrops/scoring/top', { params: { limit } }).then(res => res.data),
  getProtocolProbability: (protocol: string) =>
    api.get<AirdropProbability>(`/degen/airdrops/scoring/${protocol}`).then(res => res.data),
};

// 토큰 스캐너 API
export const tokenScannerApi = {
  getTrending: (chain?: string) =>
    api.get<any[]>('/degen/tokens/trending', { params: { chain } }).then(res => res.data),
  getNewPairs: (chain: string) =>
    api.get<any[]>(`/degen/tokens/new/${chain}`).then(res => res.data),
  search: (query: string) =>
    api.get<any[]>('/degen/tokens/search', { params: { q: query } }).then(res => res.data),
  getSecurity: (chain: string, address: string) =>
    api.get<any>(`/degen/tokens/security/${chain}/${address}`).then(res => res.data),
};

// 가스 트래커 API
export const gasApi = {
  getAll: () => api.get<any[]>('/degen/gas').then(res => res.data),
  getEthereum: () => api.get<any>('/degen/gas/ethereum').then(res => res.data),
  getCost: (chain: string, action: string) =>
    api.get<any>(`/degen/gas/cost/${chain}/${action}`).then(res => res.data),
  getFearGreed: () => api.get<any>('/degen/fear-greed').then(res => res.data),
};

// 고래 트래커 API
export const whaleApi = {
  getTokenWhales: (address: string, minValue = 100000) =>
    api.get<any[]>(`/degen/whales/token/${address}`, { params: { minValue } }).then(res => res.data),
  getEthWhales: (minValue = 100) =>
    api.get<any[]>('/degen/whales/eth', { params: { minValue } }).then(res => res.data),
  getWallet: (address: string) =>
    api.get<any>(`/degen/wallet/${address}`).then(res => res.data),
  getWalletLabel: (address: string) =>
    api.get<any>(`/degen/wallet/${address}/label`).then(res => res.data),
};

// 리스크 메트릭 API
export interface RiskMetrics {
  volatility: number;
  volatility30d: number;
  sharpeRatio: number;
  sortinoRatio: number;
  calmarRatio: number;
  maxDrawdown: number;
  maxDrawdownDuration: number;
  currentDrawdown: number;
  var95: number;
  var99: number;
  winRate: number;
  avgGain: number;
  avgLoss: number;
  gainLossRatio: number;
  riskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
}

export interface PoolRiskMetrics {
  pool: string;
  chain: string;
  tvl: number;
  apy: number;
  apyBase: number;
  apyReward: number;
  sharpeRatio: number;
  volatilityAdjustedApy: number;
  ilRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
  ilEstimate: number;
  protocolRisk: 'LOW' | 'MEDIUM' | 'HIGH';
  protocolScore: number;
  riskScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'VERY_HIGH';
  recommendation: string;
}

export const riskApi = {
  getCoinRisk: (coinId: string, days = 90) =>
    api.get<RiskMetrics>(`/degen/risk/coin/${coinId}`, { params: { days } }).then(res => res.data),
  analyzePoolRisk: (pool: any) =>
    api.post<PoolRiskMetrics>('/degen/risk/pool', pool).then(res => res.data),
};

// 기술적 분석 API
export interface TechnicalAnalysis {
  macd: {
    macd: number[];
    signal: number[];
    histogram: number[];
    interpretation: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    crossover: 'GOLDEN_CROSS' | 'DEATH_CROSS' | 'NONE';
  };
  bollingerBands: {
    upper: number[];
    middle: number[];
    lower: number[];
    width: number[];
    percentB: number[];
    interpretation: 'OVERBOUGHT' | 'OVERSOLD' | 'NEUTRAL' | 'SQUEEZE';
  };
  rsi: {
    rsi: number[];
    interpretation: 'OVERBOUGHT' | 'OVERSOLD' | 'NEUTRAL';
    divergence: 'BULLISH_DIVERGENCE' | 'BEARISH_DIVERGENCE' | 'NONE';
  };
  sma20: number;
  sma50: number;
  sma200: number;
  ema12: number;
  ema26: number;
  priceVsSma20: 'ABOVE' | 'BELOW';
  priceVsSma50: 'ABOVE' | 'BELOW';
  priceVsSma200: 'ABOVE' | 'BELOW';
  overallSignal: 'STRONG_BUY' | 'BUY' | 'NEUTRAL' | 'SELL' | 'STRONG_SELL';
  bullishSignals: number;
  bearishSignals: number;
  summary: string;
}

export const technicalsApi = {
  analyze: (coinId: string, days = 90) =>
    api.get<TechnicalAnalysis>(`/degen/technicals/${coinId}`, { params: { days } }).then(res => res.data),
};

// 거래소 유입/유출 API
export interface ExchangeFlowData {
  token: string;
  tokenAddress: string;
  timeframe: string;
  inflow: number;
  outflow: number;
  netFlow: number;
  exchangeBreakdown: {
    exchange: string;
    inflow: number;
    outflow: number;
    netFlow: number;
  }[];
  interpretation: 'ACCUMULATION' | 'DISTRIBUTION' | 'NEUTRAL';
  pressure: 'BUY_PRESSURE' | 'SELL_PRESSURE' | 'BALANCED';
  signal: string;
  vs24hAvg: number;
  vs7dAvg: number;
  recentTransactions: {
    hash: string;
    type: 'INFLOW' | 'OUTFLOW';
    exchange: string;
    amount: number;
    valueUsd: number;
    timestamp: number;
  }[];
  lastUpdated: string;
}

export const exchangeFlowsApi = {
  getEthFlows: () =>
    api.get<ExchangeFlowData>('/degen/exchange-flows/eth').then(res => res.data),
  getTokenFlows: (address: string, symbol?: string) =>
    api.get<ExchangeFlowData>(`/degen/exchange-flows/token/${address}`, { params: { symbol } }).then(res => res.data),
};

// ============ 소셜 센티먼트 API ============

export interface SocialSentiment {
  coin: string;
  coinId: string;
  overallScore: number;
  sentimentLevel: 'VERY_BULLISH' | 'BULLISH' | 'NEUTRAL' | 'BEARISH' | 'VERY_BEARISH';
  twitter: {
    mentions24h: number;
    mentionChange24h: number;
    sentimentScore: number;
    topInfluencers: string[];
    trendingHashtags: string[];
    engagement: { likes: number; retweets: number; replies: number };
  };
  reddit: {
    posts24h: number;
    comments24h: number;
    postChange24h: number;
    sentimentScore: number;
    topSubreddits: string[];
    activeThreads: number;
  };
  news: {
    articles24h: number;
    articleChange24h: number;
    sentimentScore: number;
    topSources: string[];
    mainTopics: string[];
  };
  correlation: {
    sentimentPriceCorrelation: number;
    leadingIndicator: boolean;
    typicalLagHours: number;
  };
  alerts: {
    type: string;
    message: string;
    severity: 'HIGH' | 'MEDIUM' | 'LOW';
  }[];
  history: { timestamp: number; sentimentScore: number; mentions: number }[];
  lastUpdated: string;
}

export interface TrendingSocialCoin {
  coinId: string;
  name: string;
  symbol: string;
  rank: number;
  mentionCount24h: number;
  mentionChange24h: number;
  sentimentScore: number;
  priceChange24h: number;
  correlationSignal: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
}

export interface SocialFearGreed {
  value: number;
  classification: string;
  components: {
    socialSentiment: number;
    tradingVolume: number;
    priceVolatility: number;
    marketMomentum: number;
    dominance: number;
  };
  change24h: number;
  history: { timestamp: number; value: number }[];
}

export const sentimentApi = {
  getCoinSentiment: (coinId: string) =>
    api.get<SocialSentiment>(`/degen/sentiment/${coinId}`).then(res => res.data),
  getTrendingCoins: () =>
    api.get<TrendingSocialCoin[]>('/degen/sentiment/trending/coins').then(res => res.data),
  getSocialFearGreed: () =>
    api.get<SocialFearGreed>('/degen/sentiment/fear-greed/social').then(res => res.data),
};

// ============ 스마트 머니 API ============

export interface SmartMoneyWallet {
  address: string;
  label: string;
  category: 'WHALE' | 'FUND' | 'MARKET_MAKER' | 'DEX_TRADER' | 'EARLY_INVESTOR' | 'INFLUENCER';
  totalValueUsd: number;
  profitLoss30d: number;
  winRate: number;
  avgHoldingPeriod: string;
  recentActivity: 'VERY_ACTIVE' | 'ACTIVE' | 'MODERATE' | 'INACTIVE';
  followScore: number;
  topHoldings: {
    token: string;
    symbol: string;
    valueUsd: number;
    percentOfPortfolio: number;
    unrealizedPnL: number;
  }[];
  recentTrades: {
    type: 'BUY' | 'SELL';
    token: string;
    symbol: string;
    amount: number;
    valueUsd: number;
    timestamp: number;
    txHash: string;
  }[];
  tradingStyle: string;
  tags: string[];
}

export interface SmartMoneyFlow {
  token: string;
  tokenAddress: string;
  symbol: string;
  timeframe: '1h' | '24h' | '7d';
  smartMoneyInflow: number;
  smartMoneyOutflow: number;
  netSmartMoneyFlow: number;
  flowStrength: 'VERY_STRONG' | 'STRONG' | 'MODERATE' | 'WEAK';
  signal: 'STRONG_BUY' | 'BUY' | 'NEUTRAL' | 'SELL' | 'STRONG_SELL';
  uniqueSmartWallets: number;
  largestTransaction: {
    wallet: string;
    type: 'BUY' | 'SELL';
    amount: number;
    valueUsd: number;
    timestamp: number;
  };
  flowByCategory: {
    category: string;
    inflow: number;
    outflow: number;
    netFlow: number;
  }[];
  history: { timestamp: number; netFlow: number }[];
  lastUpdated: string;
}

export interface SmartMoneyLeaderboard {
  topPerformers: SmartMoneyWallet[];
  topAccumulators: {
    wallet: string;
    label: string;
    tokensAccumulated: number;
    totalValueUsd: number;
    avgBuyPrice: number;
  }[];
  recentBigMoves: {
    wallet: string;
    label: string;
    token: string;
    type: 'BUY' | 'SELL';
    valueUsd: number;
    timestamp: number;
    impact: string;
  }[];
}

export const smartMoneyApi = {
  getWallet: (address: string) =>
    api.get<SmartMoneyWallet>(`/degen/smart-money/wallet/${address}`).then(res => res.data),
  getTokenFlow: (address: string, symbol?: string, timeframe?: '1h' | '24h' | '7d') =>
    api.get<SmartMoneyFlow>(`/degen/smart-money/flow/token/${address}`, { params: { symbol, timeframe } }).then(res => res.data),
  getEthFlow: () =>
    api.get<SmartMoneyFlow>('/degen/smart-money/flow/eth').then(res => res.data),
  getLeaderboard: () =>
    api.get<SmartMoneyLeaderboard>('/degen/smart-money/leaderboard').then(res => res.data),
};

// ============ AI 패턴 인식 API ============

export interface PatternDetection {
  coinId: string;
  coinName: string;
  symbol: string;
  patterns: {
    name: string;
    type: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
    confidence: number;
    description: string;
    targetPrice?: number;
    stopLoss?: number;
    timeframe: string;
    detectedAt: number;
  }[];
  overallBias: 'BULLISH' | 'BEARISH' | 'NEUTRAL';
  overallConfidence: number;
  supportLevels: number[];
  resistanceLevels: number[];
  trend: {
    shortTerm: 'UP' | 'DOWN' | 'SIDEWAYS';
    mediumTerm: 'UP' | 'DOWN' | 'SIDEWAYS';
    longTerm: 'UP' | 'DOWN' | 'SIDEWAYS';
  };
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
  deviation: number;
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

export const aiPatternApi = {
  getPatterns: (coinId: string) =>
    api.get<PatternDetection>(`/degen/ai/patterns/${coinId}`).then(res => res.data),
  getAnomalies: () =>
    api.get<MarketAnomaly[]>('/degen/ai/anomalies').then(res => res.data),
  getInsights: () =>
    api.get<AIInsight[]>('/degen/ai/insights').then(res => res.data),
};

// ============ 포트폴리오 API ============

export interface TokenBalance {
  token: string;
  symbol: string;
  address: string;
  balance: number;
  balanceUsd: number;
  price: number;
  priceChange24h: number;
  logoUrl?: string;
}

export interface Transaction {
  hash: string;
  type: 'SEND' | 'RECEIVE' | 'SWAP' | 'APPROVE' | 'CONTRACT';
  from: string;
  to: string;
  value: number;
  valueUsd: number;
  token: string;
  timestamp: number;
  gasUsed: number;
  gasPrice: number;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
}

export interface PortfolioSummary {
  address: string;
  totalValueUsd: number;
  totalChange24h: number;
  totalChange24hPercent: number;
  allocation: {
    category: string;
    valueUsd: number;
    percent: number;
  }[];
  tokens: TokenBalance[];
  nfts: any[];
  defiPositions: any[];
  recentTransactions: Transaction[];
  pnl: {
    realized: number;
    unrealized: number;
    total: number;
  };
  lastUpdated: string;
}

export interface OptimizationSuggestion {
  type: 'DIVERSIFY' | 'REBALANCE' | 'REDUCE_RISK' | 'INCREASE_YIELD';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  description: string;
  actions: string[];
}

export interface PortfolioAnalysis {
  suggestions: OptimizationSuggestion[];
  correlations: {
    asset1: string;
    asset2: string;
    correlation: number;
  }[];
  summary: {
    totalValue: number;
    tokenCount: number;
    riskLevel: string;
  };
}

export const portfolioApi = {
  getPortfolio: (address: string) =>
    api.get<PortfolioSummary>(`/portfolio/${address}`).then(res => res.data),
  getAnalysis: (address: string) =>
    api.get<PortfolioAnalysis>(`/portfolio/${address}/analysis`).then(res => res.data),
  getTokens: (address: string) =>
    api.get<TokenBalance[]>(`/portfolio/${address}/tokens`).then(res => res.data),
  getTransactions: (address: string) =>
    api.get<Transaction[]>(`/portfolio/${address}/transactions`).then(res => res.data),
  getPnL: (address: string) =>
    api.get<{ pnl: PortfolioSummary['pnl']; change24h: number; change24hPercent: number }>(
      `/portfolio/${address}/pnl`
    ).then(res => res.data),
};

// ============ 알림 API ============

export interface AlertConfig {
  id: string;
  userId: string;
  type: 'PRICE' | 'VOLUME' | 'WHALE' | 'GAS' | 'AIRDROP' | 'DEFI_APY';
  name: string;
  target: string;
  condition: {
    operator: 'GT' | 'LT' | 'EQ' | 'CHANGE_PCT_UP' | 'CHANGE_PCT_DOWN';
    value: number;
    timeframe?: string;
  };
  enabled: boolean;
  cooldown: number;
  lastTriggered?: number;
  createdAt: number;
}

export interface TriggeredAlert {
  id: string;
  alertId: string;
  alertName: string;
  type: string;
  target: string;
  message: string;
  currentValue: number;
  targetValue: number;
  triggeredAt: number;
  read: boolean;
}

const getUserId = () => {
  let userId = localStorage.getItem('crypto_user_id');
  if (!userId) {
    userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    localStorage.setItem('crypto_user_id', userId);
  }
  return userId;
};

export const alertApi = {
  // 알림 설정
  getAlerts: () =>
    api.get<AlertConfig[]>('/alerts', { headers: { 'x-user-id': getUserId() } }).then(res => res.data),

  createAlert: (data: {
    type: string;
    name: string;
    target: string;
    condition: { operator: string; value: number; timeframe?: string };
    cooldown?: number;
  }) =>
    api.post<AlertConfig>('/alerts', data, { headers: { 'x-user-id': getUserId() } }).then(res => res.data),

  createFromTemplate: (template: string, params: Record<string, any>) =>
    api.post<AlertConfig>('/alerts/template', { template, params }, { headers: { 'x-user-id': getUserId() } }).then(res => res.data),

  updateAlert: (id: string, data: Partial<AlertConfig>) =>
    api.put<AlertConfig>(`/alerts/${id}`, data, { headers: { 'x-user-id': getUserId() } }).then(res => res.data),

  deleteAlert: (id: string) =>
    api.delete(`/alerts/${id}`, { headers: { 'x-user-id': getUserId() } }).then(res => res.data),

  toggleAlert: (id: string) =>
    api.post<AlertConfig>(`/alerts/${id}/toggle`, {}, { headers: { 'x-user-id': getUserId() } }).then(res => res.data),

  // 트리거된 알림
  getTriggered: (limit = 50) =>
    api.get<TriggeredAlert[]>('/alerts/triggered', {
      params: { limit },
      headers: { 'x-user-id': getUserId() },
    }).then(res => res.data),

  getUnreadCount: () =>
    api.get<{ count: number }>('/alerts/unread-count', { headers: { 'x-user-id': getUserId() } }).then(res => res.data.count),

  markAsRead: (id: string) =>
    api.post(`/alerts/triggered/${id}/read`, {}, { headers: { 'x-user-id': getUserId() } }).then(res => res.data),

  markAllAsRead: () =>
    api.post('/alerts/triggered/read-all', {}, { headers: { 'x-user-id': getUserId() } }).then(res => res.data),

  // SSE 스트림 URL
  getStreamUrl: () => `/api/alerts/stream?userId=${getUserId()}`,
};

// ============ 리서치 애널리스트 API ============

export interface ResearchScores {
  technicalAnalysis: {
    total: number;
    momentum: number;
    athPosition: number;
    volumeTrend: number;
  };
  tokenomics: {
    total: number;
    marketCap: number;
    circulatingRatio: number;
    fdvRatio: number;
    concentration: number;
  };
  onChain: {
    total: number;
    activeAddresses: number;
    tvl: number;
    networkGrowth: number;
  };
  fundamentals: {
    total: number;
    projectAge: number;
    devActivity: number;
    exchangeListing: number;
    community: number;
  };
}

export interface ResearchOutlook {
  shortTerm: { bias: 'bullish' | 'neutral' | 'bearish'; summary: string };
  midTerm: { bias: 'bullish' | 'neutral' | 'bearish'; summary: string };
  longTerm: { bias: 'bullish' | 'neutral' | 'bearish'; summary: string };
}

export interface ResearchPeerComparison {
  category: string;
  peers: string[];
  ranking: number;
  totalInCategory: number;
  vsAverage: string;
}

export interface ResearchRawData {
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

export interface ResearchReport {
  coinId: string;
  symbol: string;
  name: string;
  image: string;
  analyzedAt: string;
  totalScore: number;
  grade: 'A+' | 'A' | 'B+' | 'B' | 'C+' | 'C' | 'D' | 'F';
  scores: ResearchScores;
  insights: string[];
  risks: string[];
  outlook: ResearchOutlook;
  keyPriceDrivers: string[];
  peerComparison: ResearchPeerComparison;
  rawData: ResearchRawData;
}

export interface ResearchReportFull {
  json: ResearchReport;
  narrative: string;
}

export interface ResearchQuick {
  coinId: string;
  symbol: string;
  name: string;
  totalScore: number;
  grade: string;
  outlook: {
    shortTerm: string;
    midTerm: string;
    longTerm: string;
  };
}

export interface ResearchComparison {
  coins: ResearchReport[];
  comparison: {
    highest: { coinId: string; score: number };
    lowest: { coinId: string; score: number };
    averageScore: number;
    categoryLeaders: Record<string, string>;
  };
}

export const researchApi = {
  getReport: (coinId: string) =>
    api.get<ResearchReportFull>(`/research/${coinId}`).then(res => res.data),

  getReportJson: (coinId: string) =>
    api.get<ResearchReport>(`/research/${coinId}`, { params: { format: 'json' } }).then(res => res.data),

  getQuick: (coinId: string) =>
    api.get<ResearchQuick>(`/research/quick/${coinId}`).then(res => res.data),

  compare: (coinIds: string[]) =>
    api.post<ResearchComparison>('/research/compare', { coinIds }).then(res => res.data),
};
