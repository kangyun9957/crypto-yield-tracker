import axios from 'axios';
import NodeCache from 'node-cache';
import {
  ResearchReport,
  CoinGeckoMarketData,
  AllScores,
  RawData,
  PriceMomentum,
} from '../../types/research';
import { calculateTAScores } from './technical-analysis';
import { calculateTokenomicsScores } from './tokenomics';
import { calculateOnChainScores } from './on-chain';
import { calculateFundamentalsScores } from './fundamentals';
import {
  generateInsights,
  generateRisks,
  generateOutlook,
  generateKeyPriceDrivers,
  getGrade,
} from './insights';
import { generatePeerComparison } from './peer-comparison';

const cache = new NodeCache({ stdTTL: 600 }); // 10 minute cache (increased)

// Rate limiting: track last request time
let lastCoinGeckoRequest = 0;
const MIN_REQUEST_INTERVAL = 1500; // 1.5 seconds between requests

async function rateLimitedDelay(): Promise<void> {
  const now = Date.now();
  const timeSinceLastRequest = now - lastCoinGeckoRequest;
  if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
    await new Promise(resolve => setTimeout(resolve, MIN_REQUEST_INTERVAL - timeSinceLastRequest));
  }
  lastCoinGeckoRequest = Date.now();
}

async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 2000
): Promise<T> {
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error: any) {
      const isRateLimit = error.response?.status === 429;
      const isLastAttempt = attempt === maxRetries - 1;

      if (isLastAttempt || !isRateLimit) {
        throw error;
      }

      const delay = baseDelay * Math.pow(2, attempt);
      console.log(`[Research] Rate limited, retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error('Max retries exceeded');
}

/**
 * Main function to generate research report
 */
export async function generateResearchReport(coinId: string): Promise<ResearchReport> {
  const cacheKey = `research_${coinId}`;
  const cached = cache.get<ResearchReport>(cacheKey);
  if (cached) return cached;

  // Fetch all required data
  const coinData = await fetchCoinData(coinId);
  const tvl = await fetchTVL(coinId);

  // Extract raw data
  const rawData = extractRawData(coinData);

  // Calculate scores
  const scores = calculateAllScores(coinData, tvl);

  // Calculate total
  const totalScore = Math.round(
    scores.technicalAnalysis.total +
    scores.tokenomics.total +
    scores.onChain.total +
    scores.fundamentals.total
  );

  // Generate analysis
  const insights = generateInsights(scores, rawData);
  const risks = generateRisks(scores, rawData);
  const outlook = generateOutlook(scores, rawData);
  const keyPriceDrivers = generateKeyPriceDrivers(scores, rawData);
  const peerComparison = generatePeerComparison(
    coinId,
    coinData.categories,
    rawData.marketCapRank,
    totalScore
  );

  const report: ResearchReport = {
    coinId,
    symbol: coinData.symbol.toUpperCase(),
    name: coinData.name,
    image: coinData.image.large,
    analyzedAt: new Date().toISOString(),
    totalScore,
    grade: getGrade(totalScore),
    scores,
    insights,
    risks,
    outlook,
    keyPriceDrivers,
    peerComparison,
    rawData,
  };

  cache.set(cacheKey, report);
  return report;
}

/**
 * Fetch coin data from CoinGecko with rate limiting and retry
 */
async function fetchCoinData(coinId: string): Promise<CoinGeckoMarketData> {
  const cacheKey = `coingecko_${coinId}`;
  const cached = cache.get<CoinGeckoMarketData>(cacheKey);
  if (cached) {
    console.log(`[Research] Cache hit for ${coinId}`);
    return cached;
  }

  return retryWithBackoff(async () => {
    await rateLimitedDelay();

    console.log(`[Research] Fetching CoinGecko data for ${coinId}...`);
    const response = await axios.get<CoinGeckoMarketData>(
      `https://api.coingecko.com/api/v3/coins/${coinId}`,
      {
        params: {
          localization: false,
          tickers: true,
          market_data: true,
          community_data: true,
          developer_data: true,
        },
        timeout: 15000,
      }
    );

    cache.set(cacheKey, response.data, 600); // 10 minute cache
    return response.data;
  });
}

/**
 * Fetch TVL from DeFiLlama (for DeFi protocols)
 */
async function fetchTVL(coinId: string): Promise<number | undefined> {
  try {
    // Try to find matching protocol on DeFiLlama
    const response = await axios.get('https://api.llama.fi/protocols', {
      timeout: 10000,
    });

    const protocols = response.data || [];
    const protocol = protocols.find(
      (p: any) =>
        p.slug?.toLowerCase() === coinId.toLowerCase() ||
        p.name?.toLowerCase() === coinId.toLowerCase() ||
        p.gecko_id?.toLowerCase() === coinId.toLowerCase()
    );

    return protocol?.tvl;
  } catch {
    return undefined;
  }
}

/**
 * Extract raw data from CoinGecko response
 */
function extractRawData(data: CoinGeckoMarketData): RawData {
  const md = data.market_data;

  return {
    price: md.current_price.usd,
    marketCap: md.market_cap.usd,
    volume24h: md.total_volume.usd,
    ath: md.ath.usd,
    athDate: md.ath_date.usd,
    atl: md.atl.usd,
    atlDate: md.atl_date.usd,
    circulatingSupply: md.circulating_supply,
    totalSupply: md.total_supply,
    maxSupply: md.max_supply,
    fdv: md.fully_diluted_valuation?.usd || md.market_cap.usd,
    priceChange24h: md.price_change_percentage_24h || 0,
    priceChange7d: md.price_change_percentage_7d || 0,
    priceChange30d: md.price_change_percentage_30d || 0,
    priceChange1y: md.price_change_percentage_1y,
    marketCapRank: md.market_cap_rank || 9999,
  };
}

/**
 * Calculate all category scores
 */
function calculateAllScores(data: CoinGeckoMarketData, tvl?: number): AllScores {
  const md = data.market_data;

  // Technical Analysis
  const momentum: PriceMomentum = {
    change24h: md.price_change_percentage_24h || 0,
    change7d: md.price_change_percentage_7d || 0,
    change30d: md.price_change_percentage_30d || 0,
    change90d: md.price_change_percentage_30d || 0, // Use 30d as proxy
  };

  const taScores = calculateTAScores(
    momentum,
    md.current_price.usd,
    md.ath.usd,
    md.total_volume.usd,
    md.market_cap.usd
  );

  // Tokenomics
  const tokenomicsScores = calculateTokenomicsScores(
    md.market_cap.usd,
    md.circulating_supply,
    md.total_supply,
    md.max_supply,
    md.fully_diluted_valuation?.usd || md.market_cap.usd
  );

  // On-chain
  const onChainScores = calculateOnChainScores(
    md.market_cap.usd,
    undefined, // Active addresses not available from CoinGecko
    undefined,
    tvl,
    undefined,
    undefined
  );

  // Fundamentals
  const exchanges = data.tickers?.map(t => ({ name: t.market.name })) || [];
  const fundamentalsScores = calculateFundamentalsScores(
    data.genesis_date,
    data.developer_data?.commit_count_4_weeks || 0,
    data.developer_data?.pull_request_contributors || 0,
    exchanges,
    data.community_data?.twitter_followers || 0,
    data.community_data?.reddit_subscribers || 0,
    data.community_data?.telegram_channel_user_count
  );

  return {
    technicalAnalysis: taScores,
    tokenomics: tokenomicsScores,
    onChain: onChainScores,
    fundamentals: fundamentalsScores,
  };
}

/**
 * Format report as JSON + narrative
 */
export function formatReportOutput(report: ResearchReport): {
  json: ResearchReport;
  narrative: string;
} {
  const narrative = `
# ${report.name} (${report.symbol}) 리서치 리포트

**분석 일시**: ${new Date(report.analyzedAt).toLocaleString('ko-KR')}
**총점**: ${report.totalScore}/100 (${report.grade})

---

## 1. 카테고리별 점수

| 카테고리 | 점수 | 세부 항목 |
|---------|------|----------|
| Technical Analysis | ${report.scores.technicalAnalysis.total}/30 | 모멘텀 ${report.scores.technicalAnalysis.momentum}/12, ATH ${report.scores.technicalAnalysis.athPosition}/8, 거래량 ${report.scores.technicalAnalysis.volumeTrend}/10 |
| Tokenomics | ${report.scores.tokenomics.total}/30 | 시총 ${report.scores.tokenomics.marketCap}/8, 유통 ${report.scores.tokenomics.circulatingRatio}/8, FDV ${report.scores.tokenomics.fdvRatio}/7, 집중도 ${report.scores.tokenomics.concentration}/7 |
| On-chain | ${report.scores.onChain.total}/20 | 활성주소 ${report.scores.onChain.activeAddresses}/8, TVL ${report.scores.onChain.tvl}/6, 성장 ${report.scores.onChain.networkGrowth}/6 |
| Fundamentals | ${report.scores.fundamentals.total}/20 | 연령 ${report.scores.fundamentals.projectAge}/5, 개발 ${report.scores.fundamentals.devActivity}/5, 상장 ${report.scores.fundamentals.exchangeListing}/5, 커뮤니티 ${report.scores.fundamentals.community}/5 |

---

## 2. 강점 (Insights)
${report.insights.map(i => `- ${i}`).join('\n')}

---

## 3. 리스크 (Risks)
${report.risks.map(r => `- ${r}`).join('\n')}

---

## 4. 전망

| 기간 | 관점 | 요약 |
|------|------|------|
| 단기 (1-4주) | ${report.outlook.shortTerm.bias === 'bullish' ? '🟢 강세' : report.outlook.shortTerm.bias === 'neutral' ? '🟡 중립' : '🔴 약세'} | ${report.outlook.shortTerm.summary} |
| 중기 (1-6개월) | ${report.outlook.midTerm.bias === 'bullish' ? '🟢 강세' : report.outlook.midTerm.bias === 'neutral' ? '🟡 중립' : '🔴 약세'} | ${report.outlook.midTerm.summary} |
| 장기 (6개월+) | ${report.outlook.longTerm.bias === 'bullish' ? '🟢 강세' : report.outlook.longTerm.bias === 'neutral' ? '🟡 중립' : '🔴 약세'} | ${report.outlook.longTerm.summary} |

---

## 5. 핵심 가격 변수
${report.keyPriceDrivers.map((d, i) => `${i + 1}. ${d}`).join('\n')}

---

## 6. 피어 비교
- **카테고리**: ${report.peerComparison.category}
- **비교 대상**: ${report.peerComparison.peers.join(', ')}
- **카테고리 내 순위**: ${report.peerComparison.ranking}/${report.peerComparison.totalInCategory}
- **상대 위치**: ${report.peerComparison.vsAverage}

---

## 7. 원시 데이터

| 지표 | 값 |
|------|-----|
| 현재가 | $${report.rawData.price.toLocaleString()} |
| 시가총액 | $${(report.rawData.marketCap / 1e9).toFixed(2)}B |
| 24h 거래량 | $${(report.rawData.volume24h / 1e9).toFixed(2)}B |
| ATH | $${report.rawData.ath.toLocaleString()} (${new Date(report.rawData.athDate).toLocaleDateString()}) |
| 유통량 | ${(report.rawData.circulatingSupply / 1e6).toFixed(2)}M |
| FDV | $${(report.rawData.fdv / 1e9).toFixed(2)}B |

---

*본 리포트는 자동 생성된 분석으로 투자 조언이 아닙니다.*
`.trim();

  return { json: report, narrative };
}

export * from './technical-analysis';
export * from './tokenomics';
export * from './on-chain';
export * from './fundamentals';
export * from './insights';
export * from './peer-comparison';
