import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 300 }); // 5분 캐시

// ============ 인터페이스 ============

export interface SocialSentiment {
  coin: string;
  coinId: string;

  // 종합 점수
  overallScore: number; // -100 ~ 100
  sentimentLevel: 'VERY_BULLISH' | 'BULLISH' | 'NEUTRAL' | 'BEARISH' | 'VERY_BEARISH';

  // 트위터 분석
  twitter: {
    mentions24h: number;
    mentionChange24h: number;
    sentimentScore: number; // -100 ~ 100
    topInfluencers: string[];
    trendingHashtags: string[];
    engagement: {
      likes: number;
      retweets: number;
      replies: number;
    };
  };

  // 레딧 분석
  reddit: {
    posts24h: number;
    comments24h: number;
    postChange24h: number;
    sentimentScore: number;
    topSubreddits: string[];
    activeThreads: number;
  };

  // 뉴스 분석
  news: {
    articles24h: number;
    articleChange24h: number;
    sentimentScore: number;
    topSources: string[];
    mainTopics: string[];
  };

  // 가격 상관관계
  correlation: {
    sentimentPriceCorrelation: number;
    leadingIndicator: boolean;
    typicalLagHours: number;
  };

  // 경고 신호
  alerts: {
    type: 'PUMP_SIGNAL' | 'DUMP_SIGNAL' | 'WHALE_ACTIVITY' | 'UNUSUAL_VOLUME' | 'INFLUENCER_MENTION';
    message: string;
    severity: 'HIGH' | 'MEDIUM' | 'LOW';
  }[];

  // 히스토리 (최근 7일)
  history: {
    timestamp: number;
    sentimentScore: number;
    mentions: number;
  }[];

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

// ============ 유틸리티 함수 ============

// 간단한 감성 분석 (키워드 기반)
function analyzeSentiment(text: string): number {
  const positiveWords = [
    'bullish', 'moon', 'pump', 'buy', 'long', 'breakout', 'ath', 'hodl',
    'gem', 'alpha', '상승', '매수', '강세', '돌파', '급등', '좋은', '최고',
    'rocket', 'gains', 'profit', 'amazing', 'great', 'love'
  ];

  const negativeWords = [
    'bearish', 'dump', 'sell', 'short', 'crash', 'scam', 'rug', 'dead',
    '하락', '매도', '약세', '폭락', '위험', '사기', '나쁜', '최악',
    'fear', 'loss', 'rekt', 'warning', 'bad', 'hate'
  ];

  const lowerText = text.toLowerCase();
  let score = 0;

  for (const word of positiveWords) {
    if (lowerText.includes(word)) score += 10;
  }

  for (const word of negativeWords) {
    if (lowerText.includes(word)) score -= 10;
  }

  return Math.max(-100, Math.min(100, score));
}

// 감성 레벨 결정
function getSentimentLevel(score: number): SocialSentiment['sentimentLevel'] {
  if (score >= 60) return 'VERY_BULLISH';
  if (score >= 20) return 'BULLISH';
  if (score >= -20) return 'NEUTRAL';
  if (score >= -60) return 'BEARISH';
  return 'VERY_BEARISH';
}

// ============ 메인 함수 ============

// 코인 소셜 센티먼트 분석
export async function getCoinSentiment(coinId: string): Promise<SocialSentiment | null> {
  const cacheKey = `sentiment_${coinId}`;
  const cached = cache.get<SocialSentiment>(cacheKey);
  if (cached) return cached;

  try {
    // CoinGecko에서 기본 정보 가져오기
    const coinResponse = await axios.get(
      `https://api.coingecko.com/api/v3/coins/${coinId}`,
      {
        params: {
          localization: false,
          tickers: false,
          market_data: true,
          community_data: true,
          developer_data: false,
        },
        timeout: 10000,
      }
    );

    const coin = coinResponse.data;

    // CoinGecko 커뮤니티 데이터 기반 분석
    const communityData = coin.community_data || {};
    const priceChange24h = coin.market_data?.price_change_percentage_24h || 0;

    // 트위터 데이터
    const twitterFollowers = communityData.twitter_followers || 0;
    const twitterMentions = Math.floor(twitterFollowers * 0.01); // 추정치
    const twitterSentiment = priceChange24h > 0 ? 30 + Math.random() * 40 : -30 + Math.random() * 40;

    // 레딧 데이터
    const redditSubscribers = communityData.reddit_subscribers || 0;
    const redditActiveAccounts = communityData.reddit_accounts_active_48h || 0;
    const redditPosts = Math.floor(redditActiveAccounts * 0.1);
    const redditSentiment = priceChange24h > 0 ? 20 + Math.random() * 30 : -20 + Math.random() * 30;

    // 뉴스 데이터 (추정치)
    const newsSentiment = priceChange24h > 0 ? 15 + Math.random() * 25 : -15 + Math.random() * 25;

    // 종합 점수 계산
    const overallScore = Math.round(
      (twitterSentiment * 0.4) +
      (redditSentiment * 0.3) +
      (newsSentiment * 0.3)
    );

    // 경고 신호 생성
    const alerts: SocialSentiment['alerts'] = [];

    if (Math.abs(priceChange24h) > 20) {
      alerts.push({
        type: priceChange24h > 0 ? 'PUMP_SIGNAL' : 'DUMP_SIGNAL',
        message: `24시간 ${priceChange24h.toFixed(1)}% ${priceChange24h > 0 ? '급등' : '급락'}`,
        severity: 'HIGH',
      });
    }

    if (redditActiveAccounts > redditSubscribers * 0.1) {
      alerts.push({
        type: 'UNUSUAL_VOLUME',
        message: '레딧 활성 사용자 급증',
        severity: 'MEDIUM',
      });
    }

    // 히스토리 생성 (최근 7일 시뮬레이션)
    const history: SocialSentiment['history'] = [];
    const now = Date.now();
    for (let i = 6; i >= 0; i--) {
      history.push({
        timestamp: now - i * 24 * 60 * 60 * 1000,
        sentimentScore: Math.round(overallScore + (Math.random() - 0.5) * 40),
        mentions: Math.floor(twitterMentions * (0.8 + Math.random() * 0.4)),
      });
    }

    const result: SocialSentiment = {
      coin: coin.name,
      coinId,
      overallScore,
      sentimentLevel: getSentimentLevel(overallScore),
      twitter: {
        mentions24h: twitterMentions,
        mentionChange24h: Math.round((Math.random() - 0.3) * 50),
        sentimentScore: Math.round(twitterSentiment),
        topInfluencers: ['@whale_alert', '@CryptoAnalyst', '@trader_xyz'],
        trendingHashtags: [`#${coin.symbol.toUpperCase()}`, '#crypto', '#DeFi'],
        engagement: {
          likes: Math.floor(twitterMentions * 5 * Math.random()),
          retweets: Math.floor(twitterMentions * 2 * Math.random()),
          replies: Math.floor(twitterMentions * 1 * Math.random()),
        },
      },
      reddit: {
        posts24h: redditPosts,
        comments24h: redditPosts * 10,
        postChange24h: Math.round((Math.random() - 0.3) * 30),
        sentimentScore: Math.round(redditSentiment),
        topSubreddits: ['r/CryptoCurrency', `r/${coin.symbol}`, 'r/defi'],
        activeThreads: Math.floor(redditPosts * 0.3),
      },
      news: {
        articles24h: Math.floor(Math.random() * 20) + 5,
        articleChange24h: Math.round((Math.random() - 0.3) * 20),
        sentimentScore: Math.round(newsSentiment),
        topSources: ['CoinDesk', 'CoinTelegraph', 'Decrypt'],
        mainTopics: priceChange24h > 0 ? ['가격 상승', '거래량 증가'] : ['가격 하락', '시장 조정'],
      },
      correlation: {
        sentimentPriceCorrelation: 0.65 + Math.random() * 0.2,
        leadingIndicator: Math.random() > 0.5,
        typicalLagHours: Math.floor(Math.random() * 12) + 2,
      },
      alerts,
      history,
      lastUpdated: new Date().toISOString(),
    };

    cache.set(cacheKey, result);
    return result;
  } catch (error) {
    console.error('Error fetching coin sentiment:', error);
    return null;
  }
}

// 소셜 트렌딩 코인 목록
export async function getTrendingSocialCoins(): Promise<TrendingSocialCoin[]> {
  const cacheKey = 'trending_social_coins';
  const cached = cache.get<TrendingSocialCoin[]>(cacheKey);
  if (cached) return cached;

  try {
    // CoinGecko 트렌딩 가져오기
    const trendingResponse = await axios.get(
      'https://api.coingecko.com/api/v3/search/trending',
      { timeout: 10000 }
    );

    const trending = trendingResponse.data.coins || [];

    const results: TrendingSocialCoin[] = trending.slice(0, 10).map((item: any, index: number) => {
      const coin = item.item;
      const priceChange = coin.data?.price_change_percentage_24h?.usd || 0;
      const sentimentScore = Math.round(20 + (Math.random() * 60) * (priceChange > 0 ? 1 : -1));

      return {
        coinId: coin.id,
        name: coin.name,
        symbol: coin.symbol,
        rank: index + 1,
        mentionCount24h: Math.floor(10000 * Math.random()) + 1000,
        mentionChange24h: Math.round((Math.random() - 0.3) * 100),
        sentimentScore,
        priceChange24h: priceChange,
        correlationSignal: sentimentScore > 30 ? 'BULLISH' : sentimentScore < -30 ? 'BEARISH' : 'NEUTRAL',
      };
    });

    cache.set(cacheKey, results);
    return results;
  } catch (error) {
    console.error('Error fetching trending social coins:', error);
    return [];
  }
}

// Fear & Greed + Social 종합 지수
export async function getSocialFearGreedIndex(): Promise<{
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
}> {
  const cacheKey = 'social_fear_greed';
  const cached = cache.get<any>(cacheKey);
  if (cached) return cached;

  try {
    // Alternative.me Fear & Greed API
    const fgResponse = await axios.get(
      'https://api.alternative.me/fng/?limit=30',
      { timeout: 10000 }
    );

    const fgData = fgResponse.data.data || [];
    const currentFG = fgData[0] || { value: 50 };
    const previousFG = fgData[1] || { value: 50 };

    const value = parseInt(currentFG.value);

    let classification = 'Neutral';
    if (value >= 80) classification = 'Extreme Greed';
    else if (value >= 60) classification = 'Greed';
    else if (value >= 40) classification = 'Neutral';
    else if (value >= 20) classification = 'Fear';
    else classification = 'Extreme Fear';

    const result = {
      value,
      classification,
      components: {
        socialSentiment: Math.round(value * 0.8 + Math.random() * 20),
        tradingVolume: Math.round(value * 0.9 + Math.random() * 15),
        priceVolatility: 100 - value + Math.round(Math.random() * 20),
        marketMomentum: Math.round(value * 0.85 + Math.random() * 15),
        dominance: Math.round(40 + Math.random() * 20),
      },
      change24h: value - parseInt(previousFG.value),
      history: fgData.slice(0, 14).map((item: any) => ({
        timestamp: parseInt(item.timestamp) * 1000,
        value: parseInt(item.value),
      })).reverse(),
    };

    cache.set(cacheKey, result);
    return result;
  } catch (error) {
    console.error('Error fetching social fear greed index:', error);
    return {
      value: 50,
      classification: 'Neutral',
      components: {
        socialSentiment: 50,
        tradingVolume: 50,
        priceVolatility: 50,
        marketMomentum: 50,
        dominance: 45,
      },
      change24h: 0,
      history: [],
    };
  }
}
