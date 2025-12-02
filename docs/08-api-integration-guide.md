# 08. 외부 API 연동 가이드

## 1. 무료로 사용 가능한 API

### 1.1 DeFiLlama (완전 무료)

```typescript
// 에어드랍 정보
GET https://api.llama.fi/airdrops

// 프로토콜 TVL
GET https://api.llama.fi/protocols

// 체인별 TVL
GET https://api.llama.fi/chains

// 수익률 풀
GET https://yields.llama.fi/pools

// 펀딩 정보
GET https://api.llama.fi/raises

// 스테이블코인
GET https://stablecoins.llama.fi/stablecoins
```

### 1.2 CoinGecko (무료 티어)

```typescript
// 제한: 10-30 calls/minute

// 코인 목록
GET https://api.coingecko.com/api/v3/coins/markets

// 트렌딩
GET https://api.coingecko.com/api/v3/search/trending

// Fear & Greed Index (대안)
GET https://api.alternative.me/fng/
```

### 1.3 DEX Screener (무료)

```typescript
// 토큰 정보
GET https://api.dexscreener.com/latest/dex/tokens/{address}

// 페어 검색
GET https://api.dexscreener.com/latest/dex/search?q={query}

// 신규 페어 (체인별)
GET https://api.dexscreener.com/latest/dex/pairs/{chainId}
```

### 1.4 Etherscan / Block Explorers (무료 티어)

```typescript
// 가스 가격
GET https://api.etherscan.io/api?module=gastracker&action=gasoracle

// 컨트랙트 검증 여부
GET https://api.etherscan.io/api?module=contract&action=getsourcecode&address={addr}

// 토큰 홀더
GET https://api.etherscan.io/api?module=token&action=tokenholderlist&contractaddress={addr}
```

### 1.5 GoPlusLabs (토큰 보안 체크, 무료)

```typescript
// 토큰 보안 분석
GET https://api.gopluslabs.io/api/v1/token_security/{chainId}?contract_addresses={address}

// 반환값: 허니팟 여부, 세금, 민트 가능 여부 등
```

---

## 2. 유료 API (고급 기능용)

### 2.1 Alchemy (무료 티어 있음)
- 용도: RPC, NFT API, 웹훅
- 무료: 300M compute units/월
- 유료: $49/월~

### 2.2 Dune Analytics
- 용도: 온체인 분석, 스마트머니
- 유료: $350/월~
- 대안: 공개 대시보드 임베드 (무료)

### 2.3 Nansen
- 용도: 스마트머니, 레이블링
- 유료: $150/월~
- 대안: Arkham (일부 무료)

---

## 3. 구현 예시 코드

### 3.1 에어드랍 API 서비스

```typescript
// backend/src/services/airdrop-api.ts

import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 300 });

interface DefiLlamaAirdrop {
  name: string;
  symbol: string;
  chain: string;
  tvl: number;
  claimableAmount?: number;
  claimEnd?: string;
  page?: string;
}

// DeFiLlama 에어드랍 데이터
export async function fetchDeFiLlamaAirdrops(): Promise<any[]> {
  const cacheKey = 'defillama_airdrops';
  const cached = cache.get<any[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get('https://api.llama.fi/airdrops');
    const airdrops = response.data || [];
    cache.set(cacheKey, airdrops, 600);
    return airdrops;
  } catch (error) {
    console.error('Failed to fetch DeFiLlama airdrops:', error);
    return [];
  }
}

// 프로토콜 정보로 에어드랍 가능성 분석
export async function analyzeAirdropPotential(protocolName: string): Promise<any> {
  try {
    const [protocol, raises] = await Promise.all([
      axios.get(`https://api.llama.fi/protocol/${protocolName}`),
      axios.get('https://api.llama.fi/raises'),
    ]);

    const protocolData = protocol.data;
    const fundingData = raises.data.raises.find(
      (r: any) => r.name.toLowerCase() === protocolName.toLowerCase()
    );

    return {
      name: protocolData.name,
      tvl: protocolData.tvl,
      hasToken: !!protocolData.symbol,
      funding: fundingData ? {
        amount: fundingData.amount,
        round: fundingData.round,
        investors: fundingData.leadInvestors,
      } : null,
      airdropLikelihood: !protocolData.symbol && fundingData ? 'HIGH' : 'LOW',
    };
  } catch (error) {
    console.error('Failed to analyze protocol:', error);
    return null;
  }
}
```

### 3.2 토큰 스캐너 서비스

```typescript
// backend/src/services/token-scanner.ts

import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 60 });

interface TokenSecurity {
  isHoneypot: boolean;
  buyTax: number;
  sellTax: number;
  isMintable: boolean;
  isProxy: boolean;
  holderCount: number;
  lpLocked: boolean;
}

// DEX Screener에서 신규 토큰 조회
export async function getNewTokens(chain: string = 'ethereum'): Promise<any[]> {
  const cacheKey = `new_tokens_${chain}`;
  const cached = cache.get<any[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(
      `https://api.dexscreener.com/latest/dex/tokens/trending`
    );

    const tokens = response.data.pairs
      ?.filter((p: any) => p.chainId === chain)
      ?.slice(0, 50) || [];

    cache.set(cacheKey, tokens);
    return tokens;
  } catch (error) {
    console.error('Failed to fetch new tokens:', error);
    return [];
  }
}

// GoPlusLabs 토큰 보안 체크
export async function checkTokenSecurity(
  chainId: string,
  address: string
): Promise<TokenSecurity | null> {
  const cacheKey = `security_${chainId}_${address}`;
  const cached = cache.get<TokenSecurity>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(
      `https://api.gopluslabs.io/api/v1/token_security/${chainId}`,
      { params: { contract_addresses: address } }
    );

    const data = response.data.result?.[address.toLowerCase()];
    if (!data) return null;

    const security: TokenSecurity = {
      isHoneypot: data.is_honeypot === '1',
      buyTax: parseFloat(data.buy_tax || '0') * 100,
      sellTax: parseFloat(data.sell_tax || '0') * 100,
      isMintable: data.is_mintable === '1',
      isProxy: data.is_proxy === '1',
      holderCount: parseInt(data.holder_count || '0'),
      lpLocked: data.lp_holder_count > 0,
    };

    cache.set(cacheKey, security, 300);
    return security;
  } catch (error) {
    console.error('Failed to check token security:', error);
    return null;
  }
}

// 토큰 정보 + 보안 통합 조회
export async function getTokenWithSecurity(chain: string, address: string) {
  const chainIds: Record<string, string> = {
    ethereum: '1',
    bsc: '56',
    arbitrum: '42161',
    base: '8453',
  };

  const [dexData, security] = await Promise.all([
    axios.get(`https://api.dexscreener.com/latest/dex/tokens/${address}`),
    checkTokenSecurity(chainIds[chain] || '1', address),
  ]);

  const pair = dexData.data.pairs?.[0];

  return {
    token: pair ? {
      name: pair.baseToken.name,
      symbol: pair.baseToken.symbol,
      address: pair.baseToken.address,
      price: pair.priceUsd,
      priceChange24h: pair.priceChange.h24,
      volume24h: pair.volume.h24,
      liquidity: pair.liquidity.usd,
      fdv: pair.fdv,
      pairCreatedAt: pair.pairCreatedAt,
    } : null,
    security,
    riskLevel: calculateRiskLevel(security),
  };
}

function calculateRiskLevel(security: TokenSecurity | null): string {
  if (!security) return 'UNKNOWN';
  if (security.isHoneypot) return 'SCAM';
  if (security.sellTax > 10 || security.buyTax > 10) return 'HIGH';
  if (security.isMintable || !security.lpLocked) return 'MEDIUM';
  return 'LOW';
}
```

### 3.3 가스 트래커 서비스

```typescript
// backend/src/services/gas-tracker.ts

import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 15 }); // 15초 캐시

interface GasPrice {
  chain: string;
  fast: number;
  standard: number;
  slow: number;
  baseFee: number;
  lastUpdated: Date;
}

// 이더리움 가스
export async function getEthGasPrice(): Promise<GasPrice> {
  const cacheKey = 'eth_gas';
  const cached = cache.get<GasPrice>(cacheKey);
  if (cached) return cached;

  try {
    // Etherscan Gas Oracle (무료)
    const response = await axios.get(
      `https://api.etherscan.io/api?module=gastracker&action=gasoracle&apikey=${process.env.ETHERSCAN_API_KEY}`
    );

    const data = response.data.result;
    const gasPrice: GasPrice = {
      chain: 'ethereum',
      fast: parseInt(data.FastGasPrice),
      standard: parseInt(data.ProposeGasPrice),
      slow: parseInt(data.SafeGasPrice),
      baseFee: parseInt(data.suggestBaseFee),
      lastUpdated: new Date(),
    };

    cache.set(cacheKey, gasPrice);
    return gasPrice;
  } catch (error) {
    console.error('Failed to fetch ETH gas:', error);
    return {
      chain: 'ethereum',
      fast: 0,
      standard: 0,
      slow: 0,
      baseFee: 0,
      lastUpdated: new Date(),
    };
  }
}

// 멀티체인 가스 (Blocknative 대안 - 무료)
export async function getMultiChainGas(): Promise<GasPrice[]> {
  const chains = ['ethereum', 'polygon', 'arbitrum', 'optimism', 'base'];

  // 간단히 RPC로 가스 조회 (실제로는 각 체인 RPC 사용)
  const ethGas = await getEthGasPrice();

  // 다른 체인은 대략적인 비율로 계산 (실제로는 각각 API 호출)
  return [
    ethGas,
    { ...ethGas, chain: 'arbitrum', fast: 0.1, standard: 0.1, slow: 0.1 },
    { ...ethGas, chain: 'base', fast: 0.001, standard: 0.001, slow: 0.001 },
    { ...ethGas, chain: 'optimism', fast: 0.001, standard: 0.001, slow: 0.001 },
  ];
}
```

### 3.4 고래 트래커 서비스 (간단 버전)

```typescript
// backend/src/services/whale-tracker.ts

import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 60 });

interface WhaleTransaction {
  hash: string;
  from: string;
  to: string;
  value: string;
  token: string;
  usdValue: number;
  timestamp: number;
  type: 'buy' | 'sell' | 'transfer';
}

// Etherscan으로 대규모 거래 추적 (간단 버전)
export async function getWhaleTransactions(
  tokenAddress: string,
  minValue: number = 100000
): Promise<WhaleTransaction[]> {
  const cacheKey = `whale_${tokenAddress}`;
  const cached = cache.get<WhaleTransaction[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(
      `https://api.etherscan.io/api?module=account&action=tokentx&contractaddress=${tokenAddress}&sort=desc&apikey=${process.env.ETHERSCAN_API_KEY}`
    );

    const transactions = response.data.result
      ?.filter((tx: any) => {
        const value = parseFloat(tx.value) / Math.pow(10, parseInt(tx.tokenDecimal));
        return value * 1 > minValue; // 대략적인 USD 계산 필요
      })
      ?.slice(0, 20)
      ?.map((tx: any) => ({
        hash: tx.hash,
        from: tx.from,
        to: tx.to,
        value: tx.value,
        token: tx.tokenSymbol,
        timestamp: parseInt(tx.timeStamp),
        type: 'transfer' as const,
      })) || [];

    cache.set(cacheKey, transactions);
    return transactions;
  } catch (error) {
    console.error('Failed to fetch whale transactions:', error);
    return [];
  }
}

// 알려진 고래/펀드 지갑 레이블 (하드코딩 - 실제로는 DB 사용)
const KNOWN_WALLETS: Record<string, string> = {
  '0x28c6c06298d514db089934071355e5743bf21d60': 'Binance',
  '0x21a31ee1afc51d94c2efccaa2092ad1028285549': 'Binance',
  '0xf977814e90da44bfa03b6295a0616a897441acec': 'Binance',
  '0x8894e0a0c962cb723c1976a4421c95949be2d4e3': 'Binance 6',
  '0x6cc5f688a315f3dc28a7781717a9a798a59fda7b': 'OKX',
  // ... 더 추가
};

export function getWalletLabel(address: string): string | null {
  return KNOWN_WALLETS[address.toLowerCase()] || null;
}
```

---

## 4. API 라우트 추가

```typescript
// backend/src/routes/degen.ts

import { Router } from 'express';
import { fetchDeFiLlamaAirdrops, analyzeAirdropPotential } from '../services/airdrop-api';
import { getNewTokens, getTokenWithSecurity } from '../services/token-scanner';
import { getEthGasPrice, getMultiChainGas } from '../services/gas-tracker';
import { getWhaleTransactions } from '../services/whale-tracker';

const router = Router();

// 에어드랍 (DeFiLlama)
router.get('/airdrops/live', async (req, res) => {
  const airdrops = await fetchDeFiLlamaAirdrops();
  res.json(airdrops);
});

// 프로토콜 에어드랍 분석
router.get('/airdrops/analyze/:protocol', async (req, res) => {
  const analysis = await analyzeAirdropPotential(req.params.protocol);
  res.json(analysis);
});

// 신규 토큰
router.get('/tokens/new', async (req, res) => {
  const chain = req.query.chain as string || 'ethereum';
  const tokens = await getNewTokens(chain);
  res.json(tokens);
});

// 토큰 보안 체크
router.get('/tokens/security/:chain/:address', async (req, res) => {
  const { chain, address } = req.params;
  const result = await getTokenWithSecurity(chain, address);
  res.json(result);
});

// 가스 가격
router.get('/gas', async (req, res) => {
  const gas = await getMultiChainGas();
  res.json(gas);
});

// 고래 트랜잭션
router.get('/whales/:tokenAddress', async (req, res) => {
  const minValue = parseInt(req.query.minValue as string) || 100000;
  const transactions = await getWhaleTransactions(req.params.tokenAddress, minValue);
  res.json(transactions);
});

export default router;
```

---

## 5. 환경 변수 추가

```env
# .env

# 기존
PORT=3001

# 추가
ETHERSCAN_API_KEY=your_key
ARBISCAN_API_KEY=your_key
BASESCAN_API_KEY=your_key
ALCHEMY_API_KEY=your_key
```

---

## 6. 구현 체크리스트

### Phase 1 (무료 API만 사용)
- [ ] DeFiLlama 에어드랍 API 연동
- [ ] DEX Screener 토큰 스캐너 연동
- [ ] GoPlusLabs 보안 체크 연동
- [ ] Etherscan 가스 트래커 연동
- [ ] Fear & Greed Index 연동

### Phase 2 (무료 티어 활용)
- [ ] Alchemy RPC 연동
- [ ] 멀티체인 지원 확대
- [ ] 웹소켓 실시간 업데이트

### Phase 3 (유료 고려)
- [ ] Dune 대시보드 연동
- [ ] Nansen 스마트머니 연동
- [ ] 커스텀 알림 시스템
