import axios from 'axios';
import NodeCache from 'node-cache';
import { CryptoPrice, CryptoDetail, MarketOverview } from '../types';

const cache = new NodeCache({ stdTTL: 60 }); // 60초 캐시
const BASE_URL = 'https://api.coingecko.com/api/v3';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

export async function getMarketOverview(): Promise<MarketOverview> {
  const cacheKey = 'market_overview';
  const cached = cache.get<MarketOverview>(cacheKey);
  if (cached) return cached;

  try {
    const response = await api.get('/global');
    const data = response.data.data;

    const overview: MarketOverview = {
      totalMarketCap: data.total_market_cap.usd,
      totalVolume24h: data.total_volume.usd,
      btcDominance: data.market_cap_percentage.btc,
      ethDominance: data.market_cap_percentage.eth,
      marketCapChange24h: data.market_cap_change_percentage_24h_usd,
      activeCryptocurrencies: data.active_cryptocurrencies,
      fearGreedIndex: 50, // 기본값, 별도 API 필요
    };

    cache.set(cacheKey, overview);
    return overview;
  } catch (error) {
    console.error('Failed to fetch market overview:', error);
    throw error;
  }
}

export async function getTopCryptos(limit: number = 100): Promise<CryptoPrice[]> {
  const cacheKey = `top_cryptos_${limit}`;
  const cached = cache.get<CryptoPrice[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await api.get('/coins/markets', {
      params: {
        vs_currency: 'usd',
        order: 'market_cap_desc',
        per_page: limit,
        page: 1,
        sparkline: true,
        price_change_percentage: '24h,7d,30d',
      },
    });

    const cryptos: CryptoPrice[] = response.data.map((coin: any) => ({
      id: coin.id,
      symbol: coin.symbol,
      name: coin.name,
      image: coin.image,
      current_price: coin.current_price,
      market_cap: coin.market_cap,
      market_cap_rank: coin.market_cap_rank,
      price_change_percentage_24h: coin.price_change_percentage_24h,
      price_change_percentage_7d: coin.price_change_percentage_7d_in_currency,
      price_change_percentage_30d: coin.price_change_percentage_30d_in_currency,
      total_volume: coin.total_volume,
      circulating_supply: coin.circulating_supply,
      total_supply: coin.total_supply,
      ath: coin.ath,
      ath_change_percentage: coin.ath_change_percentage,
      ath_date: coin.ath_date,
      sparkline_in_7d: coin.sparkline_in_7d,
    }));

    cache.set(cacheKey, cryptos);
    return cryptos;
  } catch (error) {
    console.error('Failed to fetch top cryptos:', error);
    throw error;
  }
}

export async function getCryptoDetail(id: string): Promise<CryptoDetail> {
  const cacheKey = `crypto_detail_${id}`;
  const cached = cache.get<CryptoDetail>(cacheKey);
  if (cached) return cached;

  try {
    const response = await api.get(`/coins/${id}`, {
      params: {
        localization: true,
        tickers: false,
        market_data: true,
        community_data: true,
        developer_data: false,
        sparkline: true,
      },
    });

    const coin = response.data;
    const detail: CryptoDetail = {
      id: coin.id,
      symbol: coin.symbol,
      name: coin.name,
      image: coin.image,
      description: coin.description,
      links: {
        homepage: coin.links.homepage,
        blockchain_site: coin.links.blockchain_site,
        official_forum_url: coin.links.official_forum_url,
        chat_url: coin.links.chat_url,
        twitter_screen_name: coin.links.twitter_screen_name,
        telegram_channel_identifier: coin.links.telegram_channel_identifier,
        subreddit_url: coin.links.subreddit_url,
      },
      market_data: {
        current_price: coin.market_data.current_price,
        market_cap: coin.market_data.market_cap,
        total_volume: coin.market_data.total_volume,
        price_change_percentage_24h: coin.market_data.price_change_percentage_24h,
        price_change_percentage_7d: coin.market_data.price_change_percentage_7d,
        price_change_percentage_30d: coin.market_data.price_change_percentage_30d,
        price_change_percentage_1y: coin.market_data.price_change_percentage_1y,
        ath: coin.market_data.ath,
        ath_change_percentage: coin.market_data.ath_change_percentage,
        circulating_supply: coin.market_data.circulating_supply,
        total_supply: coin.market_data.total_supply,
        max_supply: coin.market_data.max_supply,
      },
      categories: coin.categories,
      sentiment_votes_up_percentage: coin.sentiment_votes_up_percentage,
      sentiment_votes_down_percentage: coin.sentiment_votes_down_percentage,
    };

    cache.set(cacheKey, detail, 120); // 2분 캐시
    return detail;
  } catch (error) {
    console.error(`Failed to fetch crypto detail for ${id}:`, error);
    throw error;
  }
}

export async function getPriceHistory(
  id: string,
  days: number = 30
): Promise<{ prices: [number, number][]; market_caps: [number, number][]; total_volumes: [number, number][] }> {
  const cacheKey = `price_history_${id}_${days}`;
  const cached = cache.get<any>(cacheKey);
  if (cached) return cached;

  try {
    const response = await api.get(`/coins/${id}/market_chart`, {
      params: {
        vs_currency: 'usd',
        days: days,
      },
    });

    cache.set(cacheKey, response.data, 300); // 5분 캐시
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch price history for ${id}:`, error);
    throw error;
  }
}

export async function searchCryptos(query: string): Promise<any[]> {
  const cacheKey = `search_${query}`;
  const cached = cache.get<any[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await api.get('/search', {
      params: { query },
    });

    cache.set(cacheKey, response.data.coins, 300);
    return response.data.coins;
  } catch (error) {
    console.error(`Failed to search cryptos:`, error);
    throw error;
  }
}

export async function getTrendingCoins(): Promise<any[]> {
  const cacheKey = 'trending_coins';
  const cached = cache.get<any[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await api.get('/search/trending');
    cache.set(cacheKey, response.data.coins, 300);
    return response.data.coins;
  } catch (error) {
    console.error('Failed to fetch trending coins:', error);
    throw error;
  }
}
