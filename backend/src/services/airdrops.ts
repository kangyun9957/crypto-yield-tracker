import axios from 'axios';
import NodeCache from 'node-cache';
import { Airdrop } from '../types';

const cache = new NodeCache({ stdTTL: 300 }); // 5분 캐시

// 에어드랍 데이터 (실제 서비스에서는 DB 또는 외부 API 사용)
// 현재 활성화된 주요 에어드랍 정보
const mockAirdrops: Airdrop[] = [
  {
    id: 'layerzero',
    name: 'LayerZero',
    symbol: 'ZRO',
    description: 'Cross-chain messaging protocol. Use bridges and dApps built on LayerZero.',
    chain: 'Multi-chain',
    status: 'active',
    startDate: null,
    endDate: null,
    requirements: [
      'Bridge assets using Stargate',
      'Use LayerZero-powered dApps',
      'Interact across multiple chains',
      'Maintain consistent activity over time'
    ],
    estimatedValue: '$500 - $5,000',
    website: 'https://layerzero.network',
    twitter: 'LayerZero_Labs',
    telegram: null,
    difficulty: 'medium',
    category: 'Infrastructure'
  },
  {
    id: 'zksync',
    name: 'zkSync Era',
    symbol: 'ZK',
    description: 'Layer 2 scaling solution using ZK-rollups. Bridge and use dApps on zkSync Era.',
    chain: 'zkSync Era',
    status: 'active',
    startDate: null,
    endDate: null,
    requirements: [
      'Bridge ETH to zkSync Era',
      'Use DEXes like SyncSwap, Mute',
      'Interact with lending protocols',
      'Deploy a smart contract (optional)',
      'Maintain active wallet over months'
    ],
    estimatedValue: '$1,000 - $10,000',
    website: 'https://zksync.io',
    twitter: 'zaborisa',
    telegram: 'zksync',
    difficulty: 'medium',
    category: 'Layer 2'
  },
  {
    id: 'scroll',
    name: 'Scroll',
    symbol: 'SCROLL',
    description: 'Native zkEVM Layer 2 solution. Bridge and interact with Scroll ecosystem.',
    chain: 'Scroll',
    status: 'active',
    startDate: null,
    endDate: null,
    requirements: [
      'Bridge to Scroll mainnet',
      'Use Scroll-native DEXes',
      'Provide liquidity',
      'Interact with various dApps'
    ],
    estimatedValue: '$500 - $3,000',
    website: 'https://scroll.io',
    twitter: 'Scroll_ZKP',
    telegram: null,
    difficulty: 'easy',
    category: 'Layer 2'
  },
  {
    id: 'linea',
    name: 'Linea',
    symbol: 'LINEA',
    description: 'ConsenSys zkEVM Layer 2. Backed by MetaMask team.',
    chain: 'Linea',
    status: 'active',
    startDate: null,
    endDate: null,
    requirements: [
      'Bridge via official Linea bridge',
      'Complete Linea Voyage quests',
      'Use ecosystem dApps',
      'Collect POAPs and NFTs'
    ],
    estimatedValue: '$300 - $2,000',
    website: 'https://linea.build',
    twitter: 'LineaBuild',
    telegram: null,
    difficulty: 'easy',
    category: 'Layer 2'
  },
  {
    id: 'base',
    name: 'Base',
    symbol: 'BASE',
    description: 'Coinbase L2 built on Optimism stack. No token confirmed yet.',
    chain: 'Base',
    status: 'active',
    startDate: null,
    endDate: null,
    requirements: [
      'Bridge to Base',
      'Use Friend.tech or other Base dApps',
      'Mint NFTs on Base',
      'Regular transaction activity'
    ],
    estimatedValue: 'Unknown',
    website: 'https://base.org',
    twitter: 'BuildOnBase',
    telegram: null,
    difficulty: 'easy',
    category: 'Layer 2'
  },
  {
    id: 'eigenlayer',
    name: 'EigenLayer',
    symbol: 'EIGEN',
    description: 'Restaking protocol on Ethereum. Stake LSTs to earn points.',
    chain: 'Ethereum',
    status: 'active',
    startDate: null,
    endDate: null,
    requirements: [
      'Stake LSTs (stETH, rETH, etc.)',
      'Accumulate EigenLayer points',
      'Participate in restaking',
      'Early participation bonus'
    ],
    estimatedValue: '$1,000 - $20,000',
    website: 'https://eigenlayer.xyz',
    twitter: 'eigenlayer',
    telegram: null,
    difficulty: 'hard',
    category: 'DeFi'
  },
  {
    id: 'blast',
    name: 'Blast',
    symbol: 'BLAST',
    description: 'L2 with native yield for ETH and stablecoins.',
    chain: 'Blast',
    status: 'active',
    startDate: null,
    endDate: null,
    requirements: [
      'Bridge ETH or USDB to Blast',
      'Earn Blast Points',
      'Invite others for bonus points',
      'Use Blast dApps'
    ],
    estimatedValue: '$500 - $5,000',
    website: 'https://blast.io',
    twitter: 'Blast_L2',
    telegram: null,
    difficulty: 'easy',
    category: 'Layer 2'
  },
  {
    id: 'monad',
    name: 'Monad',
    symbol: 'MONAD',
    description: 'High-performance EVM-compatible L1. Testnet coming soon.',
    chain: 'Monad',
    status: 'upcoming',
    startDate: null,
    endDate: null,
    requirements: [
      'Join Discord and engage',
      'Follow on Twitter',
      'Participate in testnet when live',
      'Complete community tasks'
    ],
    estimatedValue: 'Unknown (High potential)',
    website: 'https://monad.xyz',
    twitter: 'moaboradlabs',
    telegram: null,
    difficulty: 'easy',
    category: 'Layer 1'
  },
  {
    id: 'berachain',
    name: 'Berachain',
    symbol: 'BERA',
    description: 'EVM-compatible L1 with Proof of Liquidity consensus.',
    chain: 'Berachain',
    status: 'upcoming',
    startDate: null,
    endDate: null,
    requirements: [
      'Use Berachain testnet',
      'Provide liquidity on testnet',
      'Collect Berachain NFTs',
      'Engage with community'
    ],
    estimatedValue: 'Unknown (High potential)',
    website: 'https://berachain.com',
    twitter: 'beaborachain',
    telegram: null,
    difficulty: 'medium',
    category: 'Layer 1'
  },
  {
    id: 'hyperliquid',
    name: 'Hyperliquid',
    symbol: 'HYPE',
    description: 'Decentralized perpetual exchange with on-chain orderbook.',
    chain: 'Arbitrum',
    status: 'active',
    startDate: null,
    endDate: null,
    requirements: [
      'Trade perpetuals on Hyperliquid',
      'Maintain trading volume',
      'Provide liquidity to HLP vault',
      'Refer other traders'
    ],
    estimatedValue: '$500 - $10,000',
    website: 'https://hyperliquid.xyz',
    twitter: 'HyperliquidX',
    telegram: null,
    difficulty: 'hard',
    category: 'DeFi'
  }
];

export async function getActiveAirdrops(): Promise<Airdrop[]> {
  const cacheKey = 'active_airdrops';
  const cached = cache.get<Airdrop[]>(cacheKey);
  if (cached) return cached;

  // 실제 서비스에서는 외부 API나 DB에서 가져옴
  const activeAirdrops = mockAirdrops.filter(a => a.status === 'active');
  cache.set(cacheKey, activeAirdrops);
  return activeAirdrops;
}

export async function getUpcomingAirdrops(): Promise<Airdrop[]> {
  const cacheKey = 'upcoming_airdrops';
  const cached = cache.get<Airdrop[]>(cacheKey);
  if (cached) return cached;

  const upcomingAirdrops = mockAirdrops.filter(a => a.status === 'upcoming');
  cache.set(cacheKey, upcomingAirdrops);
  return upcomingAirdrops;
}

export async function getAllAirdrops(): Promise<Airdrop[]> {
  const cacheKey = 'all_airdrops';
  const cached = cache.get<Airdrop[]>(cacheKey);
  if (cached) return cached;

  cache.set(cacheKey, mockAirdrops);
  return mockAirdrops;
}

export async function getAirdropById(id: string): Promise<Airdrop | null> {
  const cacheKey = `airdrop_${id}`;
  const cached = cache.get<Airdrop>(cacheKey);
  if (cached) return cached;

  const airdrop = mockAirdrops.find(a => a.id === id);
  if (airdrop) {
    cache.set(cacheKey, airdrop);
  }
  return airdrop || null;
}

export async function getAirdropsByCategory(category: string): Promise<Airdrop[]> {
  const cacheKey = `airdrops_category_${category}`;
  const cached = cache.get<Airdrop[]>(cacheKey);
  if (cached) return cached;

  const airdrops = mockAirdrops.filter(
    a => a.category.toLowerCase() === category.toLowerCase()
  );
  cache.set(cacheKey, airdrops);
  return airdrops;
}

export async function getAirdropsByDifficulty(difficulty: 'easy' | 'medium' | 'hard'): Promise<Airdrop[]> {
  const cacheKey = `airdrops_difficulty_${difficulty}`;
  const cached = cache.get<Airdrop[]>(cacheKey);
  if (cached) return cached;

  const airdrops = mockAirdrops.filter(a => a.difficulty === difficulty);
  cache.set(cacheKey, airdrops);
  return airdrops;
}

// DeFiLlama Raises API로 최신 펀딩 정보 가져오기
export async function getLatestRaises(): Promise<any[]> {
  const cacheKey = 'latest_raises';
  const cached = cache.get<any[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get('https://api.llama.fi/raises');
    const raises = response.data.raises
      .slice(0, 50)
      .map((raise: any) => ({
        name: raise.name,
        amount: raise.amount,
        round: raise.round,
        date: raise.date,
        category: raise.category,
        leadInvestors: raise.leadInvestors,
        otherInvestors: raise.otherInvestors,
        chains: raise.chains,
      }));

    cache.set(cacheKey, raises, 600); // 10분 캐시
    return raises;
  } catch (error) {
    console.error('Failed to fetch raises:', error);
    return [];
  }
}
