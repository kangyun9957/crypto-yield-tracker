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
