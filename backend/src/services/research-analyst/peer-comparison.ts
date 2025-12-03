import { PeerComparison } from '../../types/research';

// Category mapping based on common CoinGecko categories
const CATEGORY_PEERS: Record<string, string[]> = {
  'Layer 1': ['bitcoin', 'ethereum', 'solana', 'cardano', 'avalanche-2', 'polkadot', 'near', 'cosmos', 'tron', 'sui'],
  'Layer 2': ['matic-network', 'arbitrum', 'optimism', 'starknet', 'immutable-x', 'mantle', 'base'],
  'DeFi': ['uniswap', 'aave', 'maker', 'curve-dao-token', 'lido-dao', 'pancakeswap-token', 'compound-governance-token', 'sushi'],
  'DEX': ['uniswap', 'curve-dao-token', 'pancakeswap-token', 'sushi', 'jupiter-exchange-solana', '1inch'],
  'Lending': ['aave', 'maker', 'compound-governance-token', 'venus'],
  'GameFi': ['axie-infinity', 'the-sandbox', 'decentraland', 'immutable-x', 'gala', 'enjincoin', 'illuvium'],
  'AI': ['render-token', 'fetch-ai', 'singularitynet', 'ocean-protocol', 'arkham', 'bittensor'],
  'Meme': ['dogecoin', 'shiba-inu', 'pepe', 'floki', 'bonk', 'dogwifcoin'],
  'Storage': ['filecoin', 'arweave', 'storj', 'siacoin'],
  'Oracle': ['chainlink', 'band-protocol', 'api3', 'pyth-network'],
  'Privacy': ['monero', 'zcash', 'dash', 'secret'],
  'Exchange Token': ['binancecoin', 'okb', 'kucoin-shares', 'ftx-token', 'crypto-com-chain'],
};

// Map CoinGecko categories to our simplified categories
function mapToCategory(categories: string[]): string {
  const categoryMap: Record<string, string> = {
    'smart-contract-platform': 'Layer 1',
    'layer-1': 'Layer 1',
    'ethereum-ecosystem': 'Layer 1',
    'layer-2': 'Layer 2',
    'arbitrum-ecosystem': 'Layer 2',
    'optimism-ecosystem': 'Layer 2',
    'polygon-ecosystem': 'Layer 2',
    'decentralized-finance-defi': 'DeFi',
    'defi': 'DeFi',
    'decentralized-exchange': 'DEX',
    'dex': 'DEX',
    'lending-borrowing': 'Lending',
    'lending': 'Lending',
    'gaming': 'GameFi',
    'play-to-earn': 'GameFi',
    'metaverse': 'GameFi',
    'artificial-intelligence': 'AI',
    'ai-big-data': 'AI',
    'meme-token': 'Meme',
    'storage': 'Storage',
    'oracle': 'Oracle',
    'privacy-coins': 'Privacy',
    'centralized-exchange': 'Exchange Token',
    'exchange-based-tokens': 'Exchange Token',
  };

  for (const cat of categories) {
    const normalizedCat = cat.toLowerCase().replace(/\s+/g, '-');
    if (categoryMap[normalizedCat]) {
      return categoryMap[normalizedCat];
    }
  }

  // Default based on keywords
  const catString = categories.join(' ').toLowerCase();
  if (catString.includes('layer-1') || catString.includes('smart-contract')) return 'Layer 1';
  if (catString.includes('layer-2') || catString.includes('scaling')) return 'Layer 2';
  if (catString.includes('defi') || catString.includes('finance')) return 'DeFi';
  if (catString.includes('game') || catString.includes('metaverse')) return 'GameFi';
  if (catString.includes('meme') || catString.includes('dog')) return 'Meme';
  if (catString.includes('ai') || catString.includes('artificial')) return 'AI';

  return 'DeFi'; // Default
}

/**
 * Generate peer comparison based on category
 */
export function generatePeerComparison(
  coinId: string,
  categories: string[],
  marketCapRank: number,
  totalScore: number
): PeerComparison {
  const category = mapToCategory(categories);
  const peers = CATEGORY_PEERS[category] || CATEGORY_PEERS['DeFi'];

  // Filter out self from peers
  const filteredPeers = peers.filter(p => p !== coinId).slice(0, 5);

  // Estimate ranking within category based on market cap rank
  // This is simplified - in production, you'd compare actual market caps
  const categorySize = peers.length;
  let ranking: number;
  let vsAverage: string;

  if (marketCapRank <= 10) {
    ranking = 1;
    vsAverage = '최상위';
  } else if (marketCapRank <= 30) {
    ranking = Math.ceil(categorySize * 0.1);
    vsAverage = '상위 10%';
  } else if (marketCapRank <= 50) {
    ranking = Math.ceil(categorySize * 0.2);
    vsAverage = '상위 20%';
  } else if (marketCapRank <= 100) {
    ranking = Math.ceil(categorySize * 0.3);
    vsAverage = '상위 30%';
  } else if (marketCapRank <= 200) {
    ranking = Math.ceil(categorySize * 0.5);
    vsAverage = '평균';
  } else {
    ranking = Math.ceil(categorySize * 0.7);
    vsAverage = '평균 이하';
  }

  // Adjust based on score
  if (totalScore >= 70) {
    vsAverage = vsAverage === '평균 이하' ? '평균' : vsAverage;
  } else if (totalScore < 40) {
    vsAverage = vsAverage === '최상위' ? '상위 10%' : vsAverage;
  }

  return {
    category,
    peers: filteredPeers,
    ranking: Math.max(1, ranking),
    totalInCategory: categorySize,
    vsAverage,
  };
}

/**
 * Get peer coins for comparison API calls
 */
export function getPeerCoinIds(categories: string[]): string[] {
  const category = mapToCategory(categories);
  return CATEGORY_PEERS[category] || CATEGORY_PEERS['DeFi'];
}
