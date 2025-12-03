import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 300 });

export interface LiveAirdrop {
  name: string;
  symbol: string;
  chain: string;
  tvl: number;
  claimableAmount?: number;
  claimEnd?: string;
  page?: string;
  status: 'claimable' | 'upcoming' | 'ended';
}

export interface ProtocolAnalysis {
  name: string;
  tvl: number;
  hasToken: boolean;
  funding: {
    amount: number;
    round: string;
    investors: string[];
  } | null;
  airdropLikelihood: 'HIGH' | 'MEDIUM' | 'LOW';
  chains: string[];
  category: string;
}

// DeFiLlama 에어드랍 데이터
export async function fetchLiveAirdrops(): Promise<LiveAirdrop[]> {
  const cacheKey = 'live_airdrops';
  const cached = cache.get<LiveAirdrop[]>(cacheKey);
  if (cached) return cached;

  try {
    // DeFiLlama는 공식 에어드랍 API가 없으므로 프로토콜 데이터 활용
    const [protocolsRes, raisesRes] = await Promise.all([
      axios.get('https://api.llama.fi/protocols'),
      axios.get('https://api.llama.fi/raises'),
    ]);

    const protocols = protocolsRes.data || [];
    const raises = raisesRes.data.raises || [];

    // 토큰이 없고 높은 TVL을 가진 프로토콜 = 에어드랍 가능성이 높음
    const potentialAirdrops: LiveAirdrop[] = protocols
      .filter((p: any) => {
        // 토큰 심볼이 없거나 빈 문자열인 경우
        const hasNoToken = !p.symbol || p.symbol === '' || p.symbol === '-';
        // TVL이 100만 달러 이상
        const hasSignificantTvl = p.tvl && p.tvl > 1000000;
        return hasNoToken && hasSignificantTvl;
      })
      .map((p: any) => {
        const funding = raises.find(
          (r: any) => r.name && p.name &&
            r.name.toLowerCase().includes(p.name.toLowerCase().split(' ')[0])
        );
        return {
          name: p.name,
          symbol: '???',
          chain: p.chain || (p.chains && p.chains[0]) || 'Multi-chain',
          tvl: p.tvl,
          status: 'upcoming' as const,
          page: p.url,
          fundingAmount: funding?.amount,
          category: p.category,
          description: `TVL: $${(p.tvl / 1e6).toFixed(1)}M | ${p.category || 'DeFi'}`,
        };
      })
      .sort((a: any, b: any) => b.tvl - a.tvl)
      .slice(0, 30);

    cache.set(cacheKey, potentialAirdrops, 600);
    return potentialAirdrops;
  } catch (error) {
    console.error('Failed to fetch live airdrops:', error);
    return [];
  }
}

// 프로토콜 에어드랍 가능성 분석
export async function analyzeProtocol(protocolSlug: string): Promise<ProtocolAnalysis | null> {
  const cacheKey = `protocol_analysis_${protocolSlug}`;
  const cached = cache.get<ProtocolAnalysis>(cacheKey);
  if (cached) return cached;

  try {
    const [protocolRes, raisesRes] = await Promise.all([
      axios.get(`https://api.llama.fi/protocol/${protocolSlug}`),
      axios.get('https://api.llama.fi/raises'),
    ]);

    const protocol = protocolRes.data;
    const raises = raisesRes.data.raises || [];

    const funding = raises.find(
      (r: any) => r.name.toLowerCase().includes(protocolSlug.toLowerCase())
    );

    let likelihood: 'HIGH' | 'MEDIUM' | 'LOW' = 'LOW';
    if (!protocol.symbol && funding && funding.amount > 10000000) {
      likelihood = 'HIGH';
    } else if (!protocol.symbol && (funding || protocol.tvl > 100000000)) {
      likelihood = 'MEDIUM';
    }

    const analysis: ProtocolAnalysis = {
      name: protocol.name,
      tvl: protocol.tvl,
      hasToken: !!protocol.symbol,
      funding: funding ? {
        amount: funding.amount,
        round: funding.round,
        investors: [...(funding.leadInvestors || []), ...(funding.otherInvestors || [])].slice(0, 5),
      } : null,
      airdropLikelihood: likelihood,
      chains: protocol.chains || [],
      category: protocol.category || 'Unknown',
    };

    cache.set(cacheKey, analysis, 600);
    return analysis;
  } catch (error) {
    console.error(`Failed to analyze protocol ${protocolSlug}:`, error);
    return null;
  }
}

// 최신 펀딩 받은 프로젝트 (에어드랍 후보)
export async function getRecentFundedProjects(): Promise<any[]> {
  const cacheKey = 'recent_funded';
  const cached = cache.get<any[]>(cacheKey);
  if (cached) {
    console.log('[Funded] Returning cached data:', cached.length, 'items');
    return cached;
  }

  try {
    console.log('[Funded] Fetching from DeFiLlama...');
    const response = await axios.get('https://api.llama.fi/raises', {
      timeout: 30000,
    });
    console.log('[Funded] Response status:', response.status);

    const raises = response.data?.raises || [];
    console.log('[Funded] Total raises received:', raises.length);

    // DeFiLlama API returns amount in millions (e.g., 3.1 = $3.1M)
    const recentRaises = raises
      .filter((r: any) => {
        // 금액이 1백만 달러 이상 (API에서 백만 달러 단위로 반환)
        return r.amount && r.amount >= 1;
      })
      .sort((a: any, b: any) => (b.date || 0) - (a.date || 0))
      .slice(0, 50)
      .map((r: any) => ({
        name: r.name,
        amount: r.amount * 1000000, // Convert to actual USD
        round: r.round || 'Unknown',
        date: r.date ? new Date(r.date * 1000).toISOString() : null,
        category: r.category || r.categoryGroup || 'Unknown',
        chains: r.chains || [],
        leadInvestors: r.leadInvestors || [],
        otherInvestors: r.otherInvestors || [],
        source: r.source,
        // 50M+ = HIGH, 10M+ = MEDIUM, else LOW (amount is in millions)
        airdropPotential: r.amount >= 50 ? 'HIGH' : r.amount >= 10 ? 'MEDIUM' : 'LOW',
      }));

    console.log('[Funded] Filtered raises:', recentRaises.length, 'items');
    cache.set(cacheKey, recentRaises, 600);
    return recentRaises;
  } catch (error: any) {
    console.error('[Funded] Failed to fetch:', error.message);
    if (error.response) {
      console.error('[Funded] Response status:', error.response.status);
    }
    return [];
  }
}

// 토큰 없는 고TVL 프로토콜
export async function getNoTokenProtocols(): Promise<any[]> {
  const cacheKey = 'no_token_protocols';
  const cached = cache.get<any[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get('https://api.llama.fi/protocols');
    const protocols = response.data || [];

    // Filter protocols without a token (symbol is null, undefined, or "-")
    const noTokenProtocols = protocols
      .filter((p: any) => (!p.symbol || p.symbol === '-') && p.tvl > 10000000)
      .sort((a: any, b: any) => b.tvl - a.tvl)
      .slice(0, 50)
      .map((p: any) => ({
        name: p.name,
        slug: p.slug,
        tvl: p.tvl,
        chain: p.chain,
        chains: p.chains,
        category: p.category,
        url: p.url,
      }));

    cache.set(cacheKey, noTokenProtocols, 600);
    return noTokenProtocols;
  } catch (error) {
    console.error('Failed to fetch no-token protocols:', error);
    return [];
  }
}
