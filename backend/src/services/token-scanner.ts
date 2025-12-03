import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 60 });

export interface TokenInfo {
  name: string;
  symbol: string;
  address: string;
  chain: string;
  price: number;
  priceChange24h: number;
  volume24h: number;
  liquidity: number;
  fdv: number;
  pairCreatedAt: number;
  dexId: string;
  pairAddress: string;
}

export interface TokenSecurity {
  isHoneypot: boolean;
  buyTax: number;
  sellTax: number;
  isMintable: boolean;
  isProxy: boolean;
  canTakeOwnership: boolean;
  ownerAddress: string;
  creatorAddress: string;
  holderCount: number;
  lpHolderCount: number;
  isOpenSource: boolean;
  isAntiWhale: boolean;
  tradingCooldown: boolean;
  transferPausable: boolean;
}

export interface TokenWithSecurity {
  token: TokenInfo | null;
  security: TokenSecurity | null;
  riskLevel: 'SAFE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'SCAM' | 'UNKNOWN';
  riskFactors: string[];
}

const CHAIN_IDS: Record<string, string> = {
  ethereum: '1',
  bsc: '56',
  polygon: '137',
  arbitrum: '42161',
  optimism: '10',
  base: '8453',
  avalanche: '43114',
  fantom: '250',
  solana: 'solana',
};

// DEX Screener에서 트렌딩 토큰 (부스트된 토큰)
export async function getTrendingTokens(chain?: string): Promise<TokenInfo[]> {
  const cacheKey = `trending_tokens_${chain || 'all'}`;
  const cached = cache.get<TokenInfo[]>(cacheKey);
  if (cached) return cached;

  try {
    // 1. 부스트된 토큰 목록 가져오기
    const boostResponse = await axios.get(
      'https://api.dexscreener.com/token-boosts/top/v1',
      { timeout: 10000 }
    );

    let boostedTokens = boostResponse.data || [];

    // 체인 필터링
    if (chain) {
      boostedTokens = boostedTokens.filter((t: any) => t.chainId === chain);
    }

    // 상위 20개만 처리 (API 호출 최소화)
    boostedTokens = boostedTokens.slice(0, 20);

    if (boostedTokens.length === 0) {
      // 부스트된 토큰이 없으면 해당 체인의 신규 페어 반환
      if (chain) {
        return getNewPairs(chain);
      }
      return [];
    }

    // 2. 각 토큰의 상세 정보 가져오기 (병렬 처리)
    const tokenAddresses: string[] = boostedTokens.map((t: any) => t.tokenAddress);
    const uniqueAddresses: string[] = [...new Set(tokenAddresses)].slice(0, 15);

    const tokenPromises = uniqueAddresses.map(async (address) => {
      try {
        const response = await axios.get(
          `https://api.dexscreener.com/latest/dex/tokens/${address}`,
          { timeout: 8000 }
        );
        return response.data.pairs?.[0] || null;
      } catch {
        return null;
      }
    });

    const pairs = (await Promise.all(tokenPromises)).filter(Boolean);

    const tokens: TokenInfo[] = pairs.map((p: any) => ({
      name: p.baseToken?.name || 'Unknown',
      symbol: p.baseToken?.symbol || '???',
      address: p.baseToken?.address || '',
      chain: p.chainId,
      price: parseFloat(p.priceUsd) || 0,
      priceChange24h: p.priceChange?.h24 || 0,
      volume24h: p.volume?.h24 || 0,
      liquidity: p.liquidity?.usd || 0,
      fdv: p.fdv || 0,
      pairCreatedAt: p.pairCreatedAt || 0,
      dexId: p.dexId,
      pairAddress: p.pairAddress,
    }));

    cache.set(cacheKey, tokens);
    return tokens;
  } catch (error) {
    console.error('Failed to fetch trending tokens:', error);
    return [];
  }
}

// DEX Screener에서 인기 페어 (체인별)
export async function getNewPairs(chain: string = 'ethereum'): Promise<TokenInfo[]> {
  const cacheKey = `new_pairs_${chain}`;
  const cached = cache.get<TokenInfo[]>(cacheKey);
  if (cached) return cached;

  try {
    // 체인별 인기 검색어로 토큰 검색
    const searchTerms: Record<string, string> = {
      ethereum: 'pepe',
      bsc: 'cake',
      arbitrum: 'arb',
      base: 'base',
      polygon: 'matic',
      optimism: 'op',
      solana: 'sol',
    };

    const searchTerm = searchTerms[chain] || chain;
    const response = await axios.get(
      `https://api.dexscreener.com/latest/dex/search?q=${searchTerm}`,
      { timeout: 10000 }
    );

    let pairs = response.data.pairs || [];

    // 해당 체인만 필터링
    pairs = pairs.filter((p: any) => p.chainId === chain);

    const tokens: TokenInfo[] = pairs
      .filter((p: any) => p.liquidity?.usd > 10000) // 최소 유동성 필터
      .slice(0, 30)
      .map((p: any) => ({
        name: p.baseToken?.name || 'Unknown',
        symbol: p.baseToken?.symbol || '???',
        address: p.baseToken?.address || '',
        chain: p.chainId,
        price: parseFloat(p.priceUsd) || 0,
        priceChange24h: p.priceChange?.h24 || 0,
        volume24h: p.volume?.h24 || 0,
        liquidity: p.liquidity?.usd || 0,
        fdv: p.fdv || 0,
        pairCreatedAt: p.pairCreatedAt || 0,
        dexId: p.dexId,
        pairAddress: p.pairAddress,
      }));

    cache.set(cacheKey, tokens);
    return tokens;
  } catch (error) {
    console.error(`Failed to fetch pairs for ${chain}:`, error);
    return [];
  }
}

// 토큰 검색
export async function searchToken(query: string): Promise<TokenInfo[]> {
  const cacheKey = `search_token_${query}`;
  const cached = cache.get<TokenInfo[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(
      `https://api.dexscreener.com/latest/dex/search?q=${encodeURIComponent(query)}`,
      { timeout: 10000 }
    );

    const pairs = response.data.pairs || [];

    const tokens: TokenInfo[] = pairs.slice(0, 20).map((p: any) => ({
      name: p.baseToken?.name || 'Unknown',
      symbol: p.baseToken?.symbol || '???',
      address: p.baseToken?.address || '',
      chain: p.chainId,
      price: parseFloat(p.priceUsd) || 0,
      priceChange24h: p.priceChange?.h24 || 0,
      volume24h: p.volume?.h24 || 0,
      liquidity: p.liquidity?.usd || 0,
      fdv: p.fdv || 0,
      pairCreatedAt: p.pairCreatedAt || 0,
      dexId: p.dexId,
      pairAddress: p.pairAddress,
    }));

    cache.set(cacheKey, tokens, 120);
    return tokens;
  } catch (error) {
    console.error(`Failed to search token ${query}:`, error);
    return [];
  }
}

// GoPlusLabs 토큰 보안 체크
export async function checkTokenSecurity(
  chain: string,
  address: string
): Promise<TokenSecurity | null> {
  const chainId = CHAIN_IDS[chain.toLowerCase()];
  if (!chainId || chainId === 'solana') return null;

  const cacheKey = `security_${chain}_${address}`;
  const cached = cache.get<TokenSecurity>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(
      `https://api.gopluslabs.io/api/v1/token_security/${chainId}`,
      {
        params: { contract_addresses: address },
        timeout: 10000,
      }
    );

    const data = response.data.result?.[address.toLowerCase()];
    if (!data) return null;

    const security: TokenSecurity = {
      isHoneypot: data.is_honeypot === '1',
      buyTax: parseFloat(data.buy_tax || '0') * 100,
      sellTax: parseFloat(data.sell_tax || '0') * 100,
      isMintable: data.is_mintable === '1',
      isProxy: data.is_proxy === '1',
      canTakeOwnership: data.can_take_back_ownership === '1',
      ownerAddress: data.owner_address || '',
      creatorAddress: data.creator_address || '',
      holderCount: parseInt(data.holder_count || '0'),
      lpHolderCount: parseInt(data.lp_holder_count || '0'),
      isOpenSource: data.is_open_source === '1',
      isAntiWhale: data.is_anti_whale === '1',
      tradingCooldown: data.trading_cooldown === '1',
      transferPausable: data.transfer_pausable === '1',
    };

    cache.set(cacheKey, security, 300);
    return security;
  } catch (error) {
    console.error(`Failed to check security for ${address}:`, error);
    return null;
  }
}

// 리스크 레벨 계산
function calculateRiskLevel(security: TokenSecurity | null): {
  level: TokenWithSecurity['riskLevel'];
  factors: string[];
} {
  if (!security) return { level: 'UNKNOWN', factors: ['보안 정보를 가져올 수 없음'] };

  const factors: string[] = [];

  if (security.isHoneypot) {
    return { level: 'SCAM', factors: ['허니팟 감지됨 - 판매 불가'] };
  }

  if (security.sellTax > 50) {
    factors.push(`매도 세금 ${security.sellTax.toFixed(1)}%`);
    return { level: 'SCAM', factors };
  }

  if (security.sellTax > 10) factors.push(`높은 매도 세금 ${security.sellTax.toFixed(1)}%`);
  if (security.buyTax > 10) factors.push(`높은 매수 세금 ${security.buyTax.toFixed(1)}%`);
  if (security.isMintable) factors.push('토큰 추가 발행 가능');
  if (security.canTakeOwnership) factors.push('소유권 탈취 가능');
  if (security.transferPausable) factors.push('전송 일시정지 가능');
  if (!security.isOpenSource) factors.push('컨트랙트 미검증');
  if (security.holderCount < 100) factors.push(`홀더 수 적음 (${security.holderCount})`);

  let level: TokenWithSecurity['riskLevel'] = 'SAFE';
  if (factors.length >= 3) level = 'HIGH';
  else if (factors.length >= 2) level = 'MEDIUM';
  else if (factors.length >= 1) level = 'LOW';

  if (factors.length === 0) factors.push('주요 위험 요소 없음');

  return { level, factors };
}

// 토큰 정보 + 보안 통합
export async function getTokenWithSecurity(
  chain: string,
  address: string
): Promise<TokenWithSecurity> {
  try {
    const [dexResponse, security] = await Promise.all([
      axios.get(`https://api.dexscreener.com/latest/dex/tokens/${address}`, { timeout: 10000 }),
      checkTokenSecurity(chain, address),
    ]);

    const pair = dexResponse.data.pairs?.find(
      (p: any) => p.chainId.toLowerCase() === chain.toLowerCase()
    ) || dexResponse.data.pairs?.[0];

    const token: TokenInfo | null = pair ? {
      name: pair.baseToken?.name || 'Unknown',
      symbol: pair.baseToken?.symbol || '???',
      address: pair.baseToken?.address || address,
      chain: pair.chainId,
      price: parseFloat(pair.priceUsd) || 0,
      priceChange24h: pair.priceChange?.h24 || 0,
      volume24h: pair.volume?.h24 || 0,
      liquidity: pair.liquidity?.usd || 0,
      fdv: pair.fdv || 0,
      pairCreatedAt: pair.pairCreatedAt || 0,
      dexId: pair.dexId,
      pairAddress: pair.pairAddress,
    } : null;

    const { level, factors } = calculateRiskLevel(security);

    return {
      token,
      security,
      riskLevel: level,
      riskFactors: factors,
    };
  } catch (error) {
    console.error(`Failed to get token with security for ${address}:`, error);
    return {
      token: null,
      security: null,
      riskLevel: 'UNKNOWN',
      riskFactors: ['데이터를 가져올 수 없음'],
    };
  }
}
