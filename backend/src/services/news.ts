import axios from 'axios';
import NodeCache from 'node-cache';
import { NewsItem } from '../types';

const cache = new NodeCache({ stdTTL: 180 }); // 3분 캐시

const CRYPTOPANIC_API = 'https://cryptopanic.com/api/v1';

// CryptoPanic API는 무료 플랜에서 제한이 있으므로, 대안으로 공개 뉴스도 활용
export async function getLatestNews(filter: 'all' | 'hot' | 'rising' = 'all'): Promise<NewsItem[]> {
  const cacheKey = `news_${filter}`;
  const cached = cache.get<NewsItem[]>(cacheKey);
  if (cached) return cached;

  try {
    // CryptoPanic 공개 API 사용 (API 키 없이 제한적 접근)
    const response = await axios.get(`${CRYPTOPANIC_API}/posts/`, {
      params: {
        auth_token: process.env.CRYPTOPANIC_API_KEY || 'free',
        public: true,
        filter: filter,
      },
      timeout: 10000,
    });

    if (response.data.results) {
      const news: NewsItem[] = response.data.results.map((item: any) => ({
        id: item.id.toString(),
        title: item.title,
        url: item.url,
        source: item.source,
        published_at: item.published_at,
        currencies: item.currencies,
        votes: item.votes,
      }));

      cache.set(cacheKey, news);
      return news;
    }

    return getMockNews();
  } catch (error) {
    console.error('Failed to fetch news, using mock data:', error);
    return getMockNews();
  }
}

export async function getNewsByCurrency(currencyCode: string): Promise<NewsItem[]> {
  const cacheKey = `news_currency_${currencyCode}`;
  const cached = cache.get<NewsItem[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(`${CRYPTOPANIC_API}/posts/`, {
      params: {
        auth_token: process.env.CRYPTOPANIC_API_KEY || 'free',
        public: true,
        currencies: currencyCode.toUpperCase(),
      },
      timeout: 10000,
    });

    if (response.data.results) {
      const news: NewsItem[] = response.data.results.map((item: any) => ({
        id: item.id.toString(),
        title: item.title,
        url: item.url,
        source: item.source,
        published_at: item.published_at,
        currencies: item.currencies,
        votes: item.votes,
      }));

      cache.set(cacheKey, news);
      return news;
    }

    return [];
  } catch (error) {
    console.error(`Failed to fetch news for ${currencyCode}:`, error);
    return [];
  }
}

// 뉴스 API가 실패할 경우 사용할 모의 데이터
function getMockNews(): NewsItem[] {
  const now = new Date();
  return [
    {
      id: '1',
      title: 'Bitcoin Continues to Show Strength Above Key Support Levels',
      url: '#',
      source: { title: 'CryptoNews', domain: 'cryptonews.com' },
      published_at: new Date(now.getTime() - 3600000).toISOString(),
      currencies: [{ code: 'BTC', title: 'Bitcoin' }],
      votes: { positive: 45, negative: 5, important: 20 },
    },
    {
      id: '2',
      title: 'Ethereum Layer 2 Solutions See Record TVL Growth',
      url: '#',
      source: { title: 'DeFi Pulse', domain: 'defipulse.com' },
      published_at: new Date(now.getTime() - 7200000).toISOString(),
      currencies: [{ code: 'ETH', title: 'Ethereum' }],
      votes: { positive: 38, negative: 3, important: 15 },
    },
    {
      id: '3',
      title: 'Major DEX Announces New Liquidity Mining Program',
      url: '#',
      source: { title: 'DeFi Daily', domain: 'defidaily.com' },
      published_at: new Date(now.getTime() - 10800000).toISOString(),
      currencies: [],
      votes: { positive: 25, negative: 2, important: 10 },
    },
    {
      id: '4',
      title: 'Institutional Interest in Crypto Reaches New Heights',
      url: '#',
      source: { title: 'Bloomberg Crypto', domain: 'bloomberg.com' },
      published_at: new Date(now.getTime() - 14400000).toISOString(),
      currencies: [{ code: 'BTC', title: 'Bitcoin' }, { code: 'ETH', title: 'Ethereum' }],
      votes: { positive: 52, negative: 8, important: 30 },
    },
    {
      id: '5',
      title: 'New Airdrop Opportunities Emerging in Layer 2 Ecosystem',
      url: '#',
      source: { title: 'Airdrop Alert', domain: 'airdropalert.com' },
      published_at: new Date(now.getTime() - 18000000).toISOString(),
      currencies: [],
      votes: { positive: 65, negative: 5, important: 25 },
    },
  ];
}
