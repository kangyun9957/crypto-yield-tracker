import axios from 'axios';
import NodeCache from 'node-cache';

const cache = new NodeCache({ stdTTL: 15 }); // 15초 캐시

export interface GasPrice {
  chain: string;
  chainId: number;
  fast: number;
  standard: number;
  slow: number;
  baseFee?: number;
  priorityFee?: number;
  lastUpdated: string;
  unit: string;
}

export interface GasCost {
  action: string;
  gasLimit: number;
  costUsd: {
    fast: number;
    standard: number;
    slow: number;
  };
}

// 일반적인 액션별 가스 사용량
const GAS_LIMITS: Record<string, number> = {
  transfer: 21000,
  erc20Transfer: 65000,
  swap: 150000,
  addLiquidity: 200000,
  removeLiquidity: 180000,
  stake: 100000,
  unstake: 120000,
  mint: 150000,
  approve: 46000,
  bridge: 250000,
};

// Etherscan 가스 오라클 (무료)
export async function getEthereumGas(): Promise<GasPrice> {
  const cacheKey = 'gas_ethereum';
  const cached = cache.get<GasPrice>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(
      'https://api.etherscan.io/api',
      {
        params: {
          module: 'gastracker',
          action: 'gasoracle',
          apikey: process.env.ETHERSCAN_API_KEY || '',
        },
        timeout: 5000,
      }
    );

    const data = response.data.result;

    const gasPrice: GasPrice = {
      chain: 'ethereum',
      chainId: 1,
      fast: parseInt(data.FastGasPrice) || 0,
      standard: parseInt(data.ProposeGasPrice) || 0,
      slow: parseInt(data.SafeGasPrice) || 0,
      baseFee: parseFloat(data.suggestBaseFee) || 0,
      lastUpdated: new Date().toISOString(),
      unit: 'gwei',
    };

    cache.set(cacheKey, gasPrice);
    return gasPrice;
  } catch (error) {
    console.error('Failed to fetch ETH gas:', error);
    return {
      chain: 'ethereum',
      chainId: 1,
      fast: 30,
      standard: 25,
      slow: 20,
      lastUpdated: new Date().toISOString(),
      unit: 'gwei',
    };
  }
}

// Polygon 가스 (Polygonscan)
export async function getPolygonGas(): Promise<GasPrice> {
  const cacheKey = 'gas_polygon';
  const cached = cache.get<GasPrice>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get(
      'https://api.polygonscan.com/api',
      {
        params: {
          module: 'gastracker',
          action: 'gasoracle',
          apikey: process.env.POLYGONSCAN_API_KEY || '',
        },
        timeout: 5000,
      }
    );

    const data = response.data.result;

    const gasPrice: GasPrice = {
      chain: 'polygon',
      chainId: 137,
      fast: parseInt(data.FastGasPrice) || 0,
      standard: parseInt(data.ProposeGasPrice) || 0,
      slow: parseInt(data.SafeGasPrice) || 0,
      lastUpdated: new Date().toISOString(),
      unit: 'gwei',
    };

    cache.set(cacheKey, gasPrice);
    return gasPrice;
  } catch (error) {
    console.error('Failed to fetch Polygon gas:', error);
    return {
      chain: 'polygon',
      chainId: 137,
      fast: 100,
      standard: 80,
      slow: 60,
      lastUpdated: new Date().toISOString(),
      unit: 'gwei',
    };
  }
}

// L2 체인 가스 (대략적인 값)
function getL2Gas(chain: string, chainId: number): GasPrice {
  // L2는 일반적으로 매우 저렴 (0.001 ~ 0.01 gwei 수준)
  const l2Defaults: Record<string, { fast: number; standard: number; slow: number }> = {
    arbitrum: { fast: 0.1, standard: 0.1, slow: 0.1 },
    optimism: { fast: 0.001, standard: 0.001, slow: 0.001 },
    base: { fast: 0.001, standard: 0.001, slow: 0.001 },
    zksync: { fast: 0.25, standard: 0.25, slow: 0.25 },
  };

  const defaults = l2Defaults[chain] || { fast: 0.1, standard: 0.1, slow: 0.1 };

  return {
    chain,
    chainId,
    ...defaults,
    lastUpdated: new Date().toISOString(),
    unit: 'gwei',
  };
}

// 모든 체인 가스 조회
export async function getAllGasPrices(): Promise<GasPrice[]> {
  const cacheKey = 'gas_all';
  const cached = cache.get<GasPrice[]>(cacheKey);
  if (cached) return cached;

  try {
    const [ethGas, polygonGas] = await Promise.all([
      getEthereumGas(),
      getPolygonGas(),
    ]);

    const gasPrices: GasPrice[] = [
      ethGas,
      polygonGas,
      getL2Gas('arbitrum', 42161),
      getL2Gas('optimism', 10),
      getL2Gas('base', 8453),
      getL2Gas('zksync', 324),
    ];

    cache.set(cacheKey, gasPrices);
    return gasPrices;
  } catch (error) {
    console.error('Failed to fetch all gas prices:', error);
    return [];
  }
}

// 가스 비용 계산 (USD)
export async function calculateGasCost(
  chain: string,
  action: string
): Promise<GasCost | null> {
  try {
    const gasPrices = await getAllGasPrices();
    const chainGas = gasPrices.find(g => g.chain === chain);

    if (!chainGas) return null;

    const gasLimit = GAS_LIMITS[action] || 100000;

    // 네이티브 토큰 가격 가져오기
    let nativeTokenPrice = 0;
    try {
      const tokenIds: Record<string, string> = {
        ethereum: 'ethereum',
        polygon: 'matic-network',
        arbitrum: 'ethereum',
        optimism: 'ethereum',
        base: 'ethereum',
      };

      const response = await axios.get(
        `https://api.coingecko.com/api/v3/simple/price?ids=${tokenIds[chain] || 'ethereum'}&vs_currencies=usd`
      );
      nativeTokenPrice = Object.values(response.data)[0] as any;
      nativeTokenPrice = (nativeTokenPrice as any)?.usd || 0;
    } catch {
      // 기본 가격 사용
      nativeTokenPrice = chain === 'polygon' ? 0.8 : 3500;
    }

    // 가스비 계산 (USD)
    const calculateCost = (gasPrice: number) => {
      const costInEth = (gasLimit * gasPrice) / 1e9;
      return costInEth * nativeTokenPrice;
    };

    return {
      action,
      gasLimit,
      costUsd: {
        fast: calculateCost(chainGas.fast),
        standard: calculateCost(chainGas.standard),
        slow: calculateCost(chainGas.slow),
      },
    };
  } catch (error) {
    console.error('Failed to calculate gas cost:', error);
    return null;
  }
}

// Fear & Greed Index
export async function getFearGreedIndex(): Promise<{ value: number; classification: string }> {
  const cacheKey = 'fear_greed';
  const cached = cache.get<{ value: number; classification: string }>(cacheKey);
  if (cached) return cached;

  try {
    const response = await axios.get('https://api.alternative.me/fng/', { timeout: 5000 });
    const data = response.data.data[0];

    const result = {
      value: parseInt(data.value),
      classification: data.value_classification,
    };

    cache.set(cacheKey, result, 300); // 5분 캐시
    return result;
  } catch (error) {
    console.error('Failed to fetch Fear & Greed Index:', error);
    return { value: 50, classification: 'Neutral' };
  }
}
