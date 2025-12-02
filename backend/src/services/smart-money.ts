import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 300 }); // 5분 캐시

// ============ 인터페이스 ============

export interface SmartMoneyWallet {
  address: string;
  label: string;
  category: 'WHALE' | 'FUND' | 'MARKET_MAKER' | 'DEX_TRADER' | 'EARLY_INVESTOR' | 'INFLUENCER';
  totalValueUsd: number;
  profitLoss30d: number;
  winRate: number;
  avgHoldingPeriod: string;
  recentActivity: 'VERY_ACTIVE' | 'ACTIVE' | 'MODERATE' | 'INACTIVE';
  followScore: number; // 0-100, 따라할 가치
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

  // 스마트 머니 유입/유출
  smartMoneyInflow: number;
  smartMoneyOutflow: number;
  netSmartMoneyFlow: number;

  // 분석
  flowStrength: 'VERY_STRONG' | 'STRONG' | 'MODERATE' | 'WEAK';
  signal: 'STRONG_BUY' | 'BUY' | 'NEUTRAL' | 'SELL' | 'STRONG_SELL';

  // 세부 정보
  uniqueSmartWallets: number;
  largestTransaction: {
    wallet: string;
    type: 'BUY' | 'SELL';
    amount: number;
    valueUsd: number;
    timestamp: number;
  };

  // 카테고리별 분류
  flowByCategory: {
    category: string;
    inflow: number;
    outflow: number;
    netFlow: number;
  }[];

  // 히스토리
  history: {
    timestamp: number;
    netFlow: number;
  }[];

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

// 알려진 스마트 머니 지갑들
const KNOWN_SMART_WALLETS: Record<string, { label: string; category: SmartMoneyWallet['category'] }> = {
  '0x28c6c06298d514db089934071355e5743bf21d60': { label: 'Binance Hot Wallet', category: 'MARKET_MAKER' },
  '0x21a31ee1afc51d94c2efccaa2092ad1028285549': { label: 'Binance 14', category: 'MARKET_MAKER' },
  '0xdfd5293d8e347dfe59e90efd55b2956a1343963d': { label: 'Binance 8', category: 'MARKET_MAKER' },
  '0x47ac0fb4f2d84898e4d9e7b4dab3c24507a6d503': { label: 'Binance: Exchange Wallet', category: 'MARKET_MAKER' },
  '0x564286362092d8e7936f0549571a803b203aaced': { label: 'Binance 3', category: 'MARKET_MAKER' },
  '0x73bceb1cd57c711feac4224d062b0f6ff338501e': { label: 'Tetranode', category: 'WHALE' },
  '0xd8da6bf26964af9d7eed9e03e53415d37aa96045': { label: 'vitalik.eth', category: 'INFLUENCER' },
  '0xab5801a7d398351b8be11c439e05c5b3259aec9b': { label: 'VB 2', category: 'INFLUENCER' },
  '0x1db3439a222c519ab44bb1144fc28167b4fa6ee6': { label: 'Paradigm', category: 'FUND' },
  '0x0716a17fbaee714f1e6ab0f9d59edbc5f09815c0': { label: 'Jump Trading', category: 'MARKET_MAKER' },
  '0x7f39c581f595b53c5cb19bd0b3f8da6c935e2ca0': { label: 'Lido: wstETH', category: 'WHALE' },
  '0x220866b1a2219f40e72f5c628b65d54268ca3a9d': { label: 'LayerZero Labs', category: 'FUND' },
  '0x9aa99c23f67c81701c772b106b4f83f6e858dd2e': { label: 'Celsius', category: 'FUND' },
  '0xde0b295669a9fd93d5f28d9ec85e40f4cb697bae': { label: 'Ethereum Foundation', category: 'FUND' },
  '0x7a16ff8270133f063aab6c9977183d9e72835428': { label: 'Wintermute', category: 'MARKET_MAKER' },
};

// ============ 유틸리티 함수 ============

function categorizeWallet(address: string): { label: string; category: SmartMoneyWallet['category'] } {
  const lowerAddress = address.toLowerCase();

  // 알려진 지갑 확인
  for (const [knownAddr, info] of Object.entries(KNOWN_SMART_WALLETS)) {
    if (lowerAddress === knownAddr.toLowerCase()) {
      return info;
    }
  }

  // 기본 분류
  return { label: `Wallet ${address.slice(0, 6)}...${address.slice(-4)}`, category: 'WHALE' };
}

function calculateFlowStrength(netFlow: number, avgFlow: number): SmartMoneyFlow['flowStrength'] {
  const ratio = Math.abs(netFlow) / Math.max(avgFlow, 1);
  if (ratio >= 3) return 'VERY_STRONG';
  if (ratio >= 2) return 'STRONG';
  if (ratio >= 1) return 'MODERATE';
  return 'WEAK';
}

function getSignalFromFlow(netFlow: number, avgFlow: number): SmartMoneyFlow['signal'] {
  const ratio = netFlow / Math.max(avgFlow, 1);
  if (ratio >= 2) return 'STRONG_BUY';
  if (ratio >= 0.5) return 'BUY';
  if (ratio <= -2) return 'STRONG_SELL';
  if (ratio <= -0.5) return 'SELL';
  return 'NEUTRAL';
}

// ============ 메인 함수 ============

// 스마트 머니 지갑 정보 조회
export async function getSmartMoneyWallet(address: string): Promise<SmartMoneyWallet | null> {
  const cacheKey = `smart_wallet_${address}`;
  const cached = cache.get<SmartMoneyWallet>(cacheKey);
  if (cached) return cached;

  try {
    // Etherscan API로 기본 정보 조회
    const etherscanKey = process.env.ETHERSCAN_API_KEY || '';
    const balanceResponse = await axios.get(
      `https://api.etherscan.io/api`,
      {
        params: {
          module: 'account',
          action: 'balance',
          address,
          tag: 'latest',
          apikey: etherscanKey,
        },
        timeout: 10000,
      }
    );

    const balance = parseInt(balanceResponse.data.result) / 1e18;
    const ethPrice = 3000; // 간단히 고정 가격 사용
    const totalValueUsd = balance * ethPrice;

    const { label, category } = categorizeWallet(address);

    // 모의 데이터 생성 (실제로는 더 상세한 분석 필요)
    const wallet: SmartMoneyWallet = {
      address,
      label,
      category,
      totalValueUsd,
      profitLoss30d: (Math.random() - 0.3) * 50, // -15% ~ +35%
      winRate: 50 + Math.random() * 40, // 50% ~ 90%
      avgHoldingPeriod: `${Math.floor(Math.random() * 30) + 1}일`,
      recentActivity: totalValueUsd > 10000000 ? 'VERY_ACTIVE' : totalValueUsd > 1000000 ? 'ACTIVE' : 'MODERATE',
      followScore: Math.floor(50 + Math.random() * 50),
      topHoldings: [
        {
          token: 'Ethereum',
          symbol: 'ETH',
          valueUsd: totalValueUsd * 0.6,
          percentOfPortfolio: 60,
          unrealizedPnL: (Math.random() - 0.3) * 30,
        },
        {
          token: 'USD Coin',
          symbol: 'USDC',
          valueUsd: totalValueUsd * 0.2,
          percentOfPortfolio: 20,
          unrealizedPnL: 0,
        },
        {
          token: 'Wrapped Bitcoin',
          symbol: 'WBTC',
          valueUsd: totalValueUsd * 0.15,
          percentOfPortfolio: 15,
          unrealizedPnL: (Math.random() - 0.3) * 25,
        },
      ],
      recentTrades: [],
      tradingStyle: totalValueUsd > 10000000 ? '대규모 포지션 트레이더' : '중장기 홀더',
      tags: [category, totalValueUsd > 1000000 ? '대형 지갑' : '중형 지갑'],
    };

    cache.set(cacheKey, wallet);
    return wallet;
  } catch (error) {
    console.error('Error fetching smart wallet:', error);
    return null;
  }
}

// 토큰별 스마트 머니 플로우 분석
export async function getSmartMoneyFlow(
  tokenAddress: string,
  symbol: string = 'TOKEN',
  timeframe: '1h' | '24h' | '7d' = '24h'
): Promise<SmartMoneyFlow> {
  const cacheKey = `smart_flow_${tokenAddress}_${timeframe}`;
  const cached = cache.get<SmartMoneyFlow>(cacheKey);
  if (cached) return cached;

  // 시뮬레이션된 데이터 생성
  const baseFlow = 1000000 * (Math.random() * 2); // 기준 플로우
  const inflow = baseFlow * (0.3 + Math.random() * 0.7);
  const outflow = baseFlow * (0.3 + Math.random() * 0.7);
  const netFlow = inflow - outflow;

  const avgFlow = baseFlow * 0.5;

  // 히스토리 생성
  const history: SmartMoneyFlow['history'] = [];
  const now = Date.now();
  const intervals = timeframe === '1h' ? 12 : timeframe === '24h' ? 24 : 7;
  const intervalMs = timeframe === '1h' ? 5 * 60 * 1000 : timeframe === '24h' ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;

  for (let i = intervals - 1; i >= 0; i--) {
    history.push({
      timestamp: now - i * intervalMs,
      netFlow: baseFlow * (Math.random() - 0.5) * 0.5,
    });
  }

  const result: SmartMoneyFlow = {
    token: symbol,
    tokenAddress,
    symbol,
    timeframe,
    smartMoneyInflow: inflow,
    smartMoneyOutflow: outflow,
    netSmartMoneyFlow: netFlow,
    flowStrength: calculateFlowStrength(netFlow, avgFlow),
    signal: getSignalFromFlow(netFlow, avgFlow),
    uniqueSmartWallets: Math.floor(10 + Math.random() * 50),
    largestTransaction: {
      wallet: '0x' + 'a'.repeat(40),
      type: netFlow > 0 ? 'BUY' : 'SELL',
      amount: Math.abs(netFlow) * 0.3,
      valueUsd: Math.abs(netFlow) * 0.3,
      timestamp: Date.now() - Math.floor(Math.random() * 3600000),
    },
    flowByCategory: [
      { category: 'WHALE', inflow: inflow * 0.4, outflow: outflow * 0.3, netFlow: inflow * 0.4 - outflow * 0.3 },
      { category: 'FUND', inflow: inflow * 0.3, outflow: outflow * 0.4, netFlow: inflow * 0.3 - outflow * 0.4 },
      { category: 'MARKET_MAKER', inflow: inflow * 0.2, outflow: outflow * 0.2, netFlow: 0 },
      { category: 'DEX_TRADER', inflow: inflow * 0.1, outflow: outflow * 0.1, netFlow: 0 },
    ],
    history,
    lastUpdated: new Date().toISOString(),
  };

  cache.set(cacheKey, result);
  return result;
}

// 스마트 머니 리더보드
export async function getSmartMoneyLeaderboard(): Promise<SmartMoneyLeaderboard> {
  const cacheKey = 'smart_money_leaderboard';
  const cached = cache.get<SmartMoneyLeaderboard>(cacheKey);
  if (cached) return cached;

  // 알려진 지갑들로 리더보드 생성
  const topPerformers: SmartMoneyWallet[] = [];

  for (const [address, info] of Object.entries(KNOWN_SMART_WALLETS).slice(0, 10)) {
    const wallet: SmartMoneyWallet = {
      address,
      label: info.label,
      category: info.category,
      totalValueUsd: 100000000 * (0.5 + Math.random()),
      profitLoss30d: (Math.random() - 0.2) * 60,
      winRate: 55 + Math.random() * 35,
      avgHoldingPeriod: `${Math.floor(Math.random() * 30) + 1}일`,
      recentActivity: 'ACTIVE',
      followScore: Math.floor(60 + Math.random() * 40),
      topHoldings: [],
      recentTrades: [],
      tradingStyle: info.category === 'MARKET_MAKER' ? '마켓 메이킹' : info.category === 'FUND' ? '펀드 운용' : '장기 투자',
      tags: [info.category],
    };
    topPerformers.push(wallet);
  }

  // 수익률 순 정렬
  topPerformers.sort((a, b) => b.profitLoss30d - a.profitLoss30d);

  const result: SmartMoneyLeaderboard = {
    topPerformers,
    topAccumulators: [
      { wallet: '0x73bc...c711', label: 'Tetranode', tokensAccumulated: 5, totalValueUsd: 25000000, avgBuyPrice: 2800 },
      { wallet: '0x1db3...4397', label: 'Paradigm', tokensAccumulated: 8, totalValueUsd: 180000000, avgBuyPrice: 2600 },
      { wallet: '0x7a16...5428', label: 'Wintermute', tokensAccumulated: 12, totalValueUsd: 95000000, avgBuyPrice: 2750 },
    ],
    recentBigMoves: [
      {
        wallet: '0x73bc...c711',
        label: 'Tetranode',
        token: 'ETH',
        type: 'BUY',
        valueUsd: 5000000,
        timestamp: Date.now() - 3600000,
        impact: '가격 0.5% 상승 영향',
      },
      {
        wallet: '0x1db3...4397',
        label: 'Paradigm',
        token: 'ARB',
        type: 'SELL',
        valueUsd: 15000000,
        timestamp: Date.now() - 7200000,
        impact: '가격 1.2% 하락 영향',
      },
      {
        wallet: '0x7a16...5428',
        label: 'Wintermute',
        token: 'SOL',
        type: 'BUY',
        valueUsd: 8000000,
        timestamp: Date.now() - 10800000,
        impact: '가격 0.8% 상승 영향',
      },
    ],
  };

  cache.set(cacheKey, result);
  return result;
}

// ETH 스마트 머니 플로우 (특별 케이스)
export async function getEthSmartMoneyFlow(): Promise<SmartMoneyFlow> {
  return getSmartMoneyFlow(
    '0x0000000000000000000000000000000000000000',
    'ETH',
    '24h'
  );
}
