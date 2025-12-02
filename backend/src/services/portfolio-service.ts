import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 60 }); // 1분 캐시

// ============ 인터페이스 ============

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

export interface NftItem {
  name: string;
  collection: string;
  tokenId: string;
  imageUrl?: string;
  floorPrice?: number;
}

export interface DeFiPosition {
  protocol: string;
  type: 'LENDING' | 'LIQUIDITY' | 'STAKING' | 'FARMING';
  chain: string;
  assets: string[];
  valueUsd: number;
  apy?: number;
  rewards?: {
    token: string;
    amount: number;
    valueUsd: number;
  }[];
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

  // 자산 배분
  allocation: {
    category: string;
    valueUsd: number;
    percent: number;
  }[];

  // 토큰 잔액
  tokens: TokenBalance[];

  // NFT
  nfts: NftItem[];

  // DeFi 포지션
  defiPositions: DeFiPosition[];

  // 최근 트랜잭션
  recentTransactions: Transaction[];

  // PnL
  pnl: {
    realized: number;
    unrealized: number;
    total: number;
  };

  lastUpdated: string;
}

// ============ API 호출 함수들 ============

// ETH 잔액 조회
async function getEthBalance(address: string): Promise<number> {
  const apiKey = process.env.ETHERSCAN_API_KEY || '';

  try {
    const response = await axios.get('https://api.etherscan.io/api', {
      params: {
        module: 'account',
        action: 'balance',
        address,
        tag: 'latest',
        apikey: apiKey,
      },
      timeout: 10000,
    });

    if (response.data.status === '1') {
      return parseFloat(response.data.result) / 1e18;
    }
    return 0;
  } catch (error) {
    console.error('Failed to get ETH balance:', error);
    return 0;
  }
}

// ERC20 토큰 잔액 조회
async function getTokenBalances(address: string): Promise<TokenBalance[]> {
  const apiKey = process.env.ETHERSCAN_API_KEY || '';

  try {
    // 토큰 전송 내역에서 보유 토큰 추출
    const response = await axios.get('https://api.etherscan.io/api', {
      params: {
        module: 'account',
        action: 'tokentx',
        address,
        page: 1,
        offset: 100,
        sort: 'desc',
        apikey: apiKey,
      },
      timeout: 10000,
    });

    if (response.data.status !== '1') {
      return [];
    }

    // 토큰별 잔액 집계
    const tokenMap = new Map<string, {
      symbol: string;
      address: string;
      decimals: number;
      balance: number;
    }>();

    for (const tx of response.data.result) {
      const tokenAddress = tx.contractAddress.toLowerCase();
      const decimals = parseInt(tx.tokenDecimal) || 18;
      const value = parseFloat(tx.value) / Math.pow(10, decimals);

      if (!tokenMap.has(tokenAddress)) {
        tokenMap.set(tokenAddress, {
          symbol: tx.tokenSymbol,
          address: tx.contractAddress,
          decimals,
          balance: 0,
        });
      }

      const token = tokenMap.get(tokenAddress)!;

      // 받은 경우 +, 보낸 경우 -
      if (tx.to.toLowerCase() === address.toLowerCase()) {
        token.balance += value;
      } else {
        token.balance -= value;
      }
    }

    // 잔액이 있는 토큰만 필터링
    const tokens = Array.from(tokenMap.values()).filter(t => t.balance > 0.0001);

    // 가격 정보 추가
    const tokenBalances: TokenBalance[] = [];

    for (const token of tokens.slice(0, 20)) { // 상위 20개만
      try {
        const priceRes = await axios.get(
          `https://api.dexscreener.com/latest/dex/tokens/${token.address}`,
          { timeout: 5000 }
        );

        const pair = priceRes.data.pairs?.[0];
        const price = parseFloat(pair?.priceUsd) || 0;
        const priceChange24h = parseFloat(pair?.priceChange?.h24) || 0;

        tokenBalances.push({
          token: token.symbol,
          symbol: token.symbol,
          address: token.address,
          balance: token.balance,
          balanceUsd: token.balance * price,
          price,
          priceChange24h,
          logoUrl: pair?.info?.imageUrl,
        });
      } catch {
        tokenBalances.push({
          token: token.symbol,
          symbol: token.symbol,
          address: token.address,
          balance: token.balance,
          balanceUsd: 0,
          price: 0,
          priceChange24h: 0,
        });
      }
    }

    return tokenBalances.sort((a, b) => b.balanceUsd - a.balanceUsd);
  } catch (error) {
    console.error('Failed to get token balances:', error);
    return [];
  }
}

// 트랜잭션 히스토리 조회
async function getTransactionHistory(address: string): Promise<Transaction[]> {
  const apiKey = process.env.ETHERSCAN_API_KEY || '';

  try {
    const [txResponse, tokenTxResponse] = await Promise.all([
      axios.get('https://api.etherscan.io/api', {
        params: {
          module: 'account',
          action: 'txlist',
          address,
          page: 1,
          offset: 20,
          sort: 'desc',
          apikey: apiKey,
        },
      }),
      axios.get('https://api.etherscan.io/api', {
        params: {
          module: 'account',
          action: 'tokentx',
          address,
          page: 1,
          offset: 20,
          sort: 'desc',
          apikey: apiKey,
        },
      }),
    ]);

    const transactions: Transaction[] = [];

    // ETH 트랜잭션
    if (txResponse.data.status === '1') {
      for (const tx of txResponse.data.result) {
        const value = parseFloat(tx.value) / 1e18;
        const isReceive = tx.to.toLowerCase() === address.toLowerCase();

        transactions.push({
          hash: tx.hash,
          type: tx.input === '0x' ? (isReceive ? 'RECEIVE' : 'SEND') : 'CONTRACT',
          from: tx.from,
          to: tx.to,
          value,
          valueUsd: value * 3500, // 대략적인 가격
          token: 'ETH',
          timestamp: parseInt(tx.timeStamp),
          gasUsed: parseInt(tx.gasUsed),
          gasPrice: parseInt(tx.gasPrice),
          status: tx.isError === '0' ? 'SUCCESS' : 'FAILED',
        });
      }
    }

    // 토큰 트랜잭션
    if (tokenTxResponse.data.status === '1') {
      for (const tx of tokenTxResponse.data.result) {
        const decimals = parseInt(tx.tokenDecimal) || 18;
        const value = parseFloat(tx.value) / Math.pow(10, decimals);
        const isReceive = tx.to.toLowerCase() === address.toLowerCase();

        transactions.push({
          hash: tx.hash,
          type: isReceive ? 'RECEIVE' : 'SEND',
          from: tx.from,
          to: tx.to,
          value,
          valueUsd: 0, // 가격 정보 없음
          token: tx.tokenSymbol,
          timestamp: parseInt(tx.timeStamp),
          gasUsed: parseInt(tx.gasUsed) || 0,
          gasPrice: parseInt(tx.gasPrice) || 0,
          status: 'SUCCESS',
        });
      }
    }

    return transactions
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 30);
  } catch (error) {
    console.error('Failed to get transaction history:', error);
    return [];
  }
}

// DeFi 포지션 조회 (간단한 버전)
async function getDefiPositions(address: string): Promise<DeFiPosition[]> {
  // 실제로는 Zapper, DeBank 등의 API를 사용해야 함
  // 여기서는 간단한 예시로 빈 배열 반환
  return [];
}

// PnL 계산
function calculatePnL(
  tokens: TokenBalance[],
  transactions: Transaction[]
): { realized: number; unrealized: number; total: number } {
  // 간단한 PnL 계산 (실제로는 코스트 베이시스 추적 필요)
  let realized = 0;
  let unrealized = 0;

  // 현재 보유 자산의 미실현 손익 추정
  // (실제 구현 시에는 매수가 대비 현재가 비교 필요)
  for (const token of tokens) {
    // 24시간 변동분을 미실현 손익으로 간주
    const change = token.balanceUsd * (token.priceChange24h / 100);
    unrealized += change;
  }

  return {
    realized,
    unrealized,
    total: realized + unrealized,
  };
}

// ============ 메인 포트폴리오 조회 함수 ============

export async function getPortfolio(address: string): Promise<PortfolioSummary> {
  const cacheKey = `portfolio_${address.toLowerCase()}`;
  const cached = cache.get<PortfolioSummary>(cacheKey);
  if (cached) return cached;

  // 병렬로 데이터 조회
  const [ethBalance, tokens, transactions] = await Promise.all([
    getEthBalance(address),
    getTokenBalances(address),
    getTransactionHistory(address),
  ]);

  // ETH 가격 조회
  let ethPrice = 3500;
  try {
    const priceRes = await axios.get(
      'https://api.coingecko.com/api/v3/simple/price?ids=ethereum&vs_currencies=usd&include_24hr_change=true'
    );
    ethPrice = priceRes.data.ethereum?.usd || 3500;
  } catch {}

  // ETH를 토큰 목록에 추가
  const ethToken: TokenBalance = {
    token: 'Ethereum',
    symbol: 'ETH',
    address: '0x0000000000000000000000000000000000000000',
    balance: ethBalance,
    balanceUsd: ethBalance * ethPrice,
    price: ethPrice,
    priceChange24h: 0,
    logoUrl: 'https://assets.coingecko.com/coins/images/279/small/ethereum.png',
  };

  const allTokens = [ethToken, ...tokens];

  // 총 자산 계산
  const totalValueUsd = allTokens.reduce((sum, t) => sum + t.balanceUsd, 0);

  // 24시간 변동 계산
  let totalChange24h = 0;
  for (const token of allTokens) {
    totalChange24h += token.balanceUsd * (token.priceChange24h / 100);
  }
  const totalChange24hPercent = totalValueUsd > 0 ? (totalChange24h / totalValueUsd) * 100 : 0;

  // 자산 배분
  const allocation = [
    {
      category: 'ETH',
      valueUsd: ethToken.balanceUsd,
      percent: totalValueUsd > 0 ? (ethToken.balanceUsd / totalValueUsd) * 100 : 0,
    },
    {
      category: 'Tokens',
      valueUsd: tokens.reduce((sum, t) => sum + t.balanceUsd, 0),
      percent: totalValueUsd > 0 ? (tokens.reduce((sum, t) => sum + t.balanceUsd, 0) / totalValueUsd) * 100 : 0,
    },
  ];

  // PnL 계산
  const pnl = calculatePnL(allTokens, transactions);

  const portfolio: PortfolioSummary = {
    address,
    totalValueUsd,
    totalChange24h,
    totalChange24hPercent,
    allocation,
    tokens: allTokens,
    nfts: [], // NFT는 나중에 구현
    defiPositions: [], // DeFi 포지션도 나중에 구현
    recentTransactions: transactions,
    pnl,
    lastUpdated: new Date().toISOString(),
  };

  cache.set(cacheKey, portfolio);
  return portfolio;
}

// ============ 포트폴리오 분석 함수들 ============

// 포트폴리오 최적화 제안
export interface OptimizationSuggestion {
  type: 'DIVERSIFY' | 'REBALANCE' | 'REDUCE_RISK' | 'INCREASE_YIELD';
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
  title: string;
  description: string;
  actions: string[];
}

export function analyzePortfolio(portfolio: PortfolioSummary): OptimizationSuggestion[] {
  const suggestions: OptimizationSuggestion[] = [];

  // ETH 비중 분석
  const ethAllocation = portfolio.allocation.find(a => a.category === 'ETH');
  if (ethAllocation && ethAllocation.percent > 80) {
    suggestions.push({
      type: 'DIVERSIFY',
      priority: 'MEDIUM',
      title: 'ETH 비중이 높습니다',
      description: `포트폴리오의 ${ethAllocation.percent.toFixed(1)}%가 ETH입니다. 다양한 자산으로 분산 투자를 고려해보세요.`,
      actions: [
        'BTC 등 다른 대형 코인 추가',
        '스테이블코인으로 일부 전환',
        'DeFi 스테이킹 활용',
      ],
    });
  }

  // 스테이블코인 확인
  const stablecoins = portfolio.tokens.filter(t =>
    ['USDT', 'USDC', 'DAI', 'BUSD'].includes(t.symbol.toUpperCase())
  );
  const stablecoinValue = stablecoins.reduce((sum, t) => sum + t.balanceUsd, 0);
  const stablecoinPercent = portfolio.totalValueUsd > 0
    ? (stablecoinValue / portfolio.totalValueUsd) * 100
    : 0;

  if (stablecoinPercent < 10 && portfolio.totalValueUsd > 1000) {
    suggestions.push({
      type: 'REDUCE_RISK',
      priority: 'LOW',
      title: '스테이블코인 비중이 낮습니다',
      description: '시장 하락에 대비해 일부 자산을 스테이블코인으로 전환하는 것을 고려해보세요.',
      actions: [
        'USDC 또는 USDT로 10-20% 전환',
        '스테이블코인 DeFi 수익률 활용',
      ],
    });
  }

  // 수익률 기회
  if (stablecoinPercent > 30) {
    suggestions.push({
      type: 'INCREASE_YIELD',
      priority: 'MEDIUM',
      title: '유휴 스테이블코인 활용',
      description: `${stablecoinPercent.toFixed(1)}%의 스테이블코인이 있습니다. DeFi를 통해 수익을 창출할 수 있습니다.`,
      actions: [
        'Aave/Compound에서 lending',
        'Curve에서 유동성 공급',
        'Yearn vault 활용',
      ],
    });
  }

  // 소액 토큰 정리
  const dustTokens = portfolio.tokens.filter(t => t.balanceUsd < 10 && t.balanceUsd > 0);
  if (dustTokens.length > 5) {
    suggestions.push({
      type: 'REBALANCE',
      priority: 'LOW',
      title: '소액 토큰 정리',
      description: `$10 미만의 소액 토큰이 ${dustTokens.length}개 있습니다. 가스비를 고려해 정리를 검토하세요.`,
      actions: [
        '1inch 등 DEX aggregator로 스왑',
        '가스비 저렴할 때 정리',
      ],
    });
  }

  return suggestions;
}

// 상관관계 분석 (간단한 버전)
export interface CorrelationData {
  asset1: string;
  asset2: string;
  correlation: number;
}

export function calculateCorrelations(tokens: TokenBalance[]): CorrelationData[] {
  // 실제로는 히스토리컬 가격 데이터가 필요
  // 여기서는 알려진 상관관계 휴리스틱 사용
  const correlations: CorrelationData[] = [];

  const cryptoAssets = tokens.filter(t => !['USDT', 'USDC', 'DAI', 'BUSD'].includes(t.symbol.toUpperCase()));

  // BTC-ETH 상관관계 (일반적으로 높음)
  if (cryptoAssets.some(t => t.symbol === 'ETH')) {
    correlations.push({
      asset1: 'ETH',
      asset2: 'BTC',
      correlation: 0.85,
    });
  }

  // 알트코인들은 ETH와 높은 상관관계
  for (const token of cryptoAssets) {
    if (token.symbol !== 'ETH' && token.symbol !== 'BTC') {
      correlations.push({
        asset1: token.symbol,
        asset2: 'ETH',
        correlation: 0.7 + Math.random() * 0.2,
      });
    }
  }

  return correlations;
}
