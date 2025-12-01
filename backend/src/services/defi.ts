import axios from 'axios';
import NodeCache from 'node-cache';
import { DEXPool } from '../types';

const cache = new NodeCache({ stdTTL: 120 }); // 2분 캐시
const DEFILLAMA_BASE = 'https://yields.llama.fi';
const DEFILLAMA_API = 'https://api.llama.fi';

const api = axios.create({
  timeout: 15000,
});

export async function getYieldPools(limit: number = 100): Promise<DEXPool[]> {
  const cacheKey = `yield_pools_${limit}`;
  const cached = cache.get<DEXPool[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await api.get(`${DEFILLAMA_BASE}/pools`);
    const pools: DEXPool[] = response.data.data
      .filter((pool: any) => pool.apy !== null && pool.tvlUsd > 10000)
      .sort((a: any, b: any) => b.tvlUsd - a.tvlUsd)
      .slice(0, limit)
      .map((pool: any) => ({
        pool: pool.pool,
        chain: pool.chain,
        project: pool.project,
        symbol: pool.symbol,
        tvlUsd: pool.tvlUsd,
        apyBase: pool.apyBase,
        apyReward: pool.apyReward,
        apy: pool.apy,
        rewardTokens: pool.rewardTokens,
        underlyingTokens: pool.underlyingTokens,
        poolMeta: pool.poolMeta,
        stablecoin: pool.stablecoin,
        ilRisk: pool.ilRisk || 'unknown',
        exposure: pool.exposure || 'unknown',
        volumeUsd1d: pool.volumeUsd1d,
        volumeUsd7d: pool.volumeUsd7d,
      }));

    cache.set(cacheKey, pools);
    return pools;
  } catch (error) {
    console.error('Failed to fetch yield pools:', error);
    throw error;
  }
}

export async function getPoolsByToken(tokenSymbol: string): Promise<DEXPool[]> {
  const cacheKey = `pools_by_token_${tokenSymbol.toLowerCase()}`;
  const cached = cache.get<DEXPool[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await api.get(`${DEFILLAMA_BASE}/pools`);
    const pools: DEXPool[] = response.data.data
      .filter((pool: any) =>
        pool.symbol.toLowerCase().includes(tokenSymbol.toLowerCase()) &&
        pool.apy !== null &&
        pool.tvlUsd > 1000
      )
      .sort((a: any, b: any) => b.apy - a.apy)
      .map((pool: any) => ({
        pool: pool.pool,
        chain: pool.chain,
        project: pool.project,
        symbol: pool.symbol,
        tvlUsd: pool.tvlUsd,
        apyBase: pool.apyBase,
        apyReward: pool.apyReward,
        apy: pool.apy,
        rewardTokens: pool.rewardTokens,
        underlyingTokens: pool.underlyingTokens,
        poolMeta: pool.poolMeta,
        stablecoin: pool.stablecoin,
        ilRisk: pool.ilRisk || 'unknown',
        exposure: pool.exposure || 'unknown',
        volumeUsd1d: pool.volumeUsd1d,
        volumeUsd7d: pool.volumeUsd7d,
      }));

    cache.set(cacheKey, pools, 180);
    return pools;
  } catch (error) {
    console.error(`Failed to fetch pools for ${tokenSymbol}:`, error);
    throw error;
  }
}

export async function getPoolsByChain(chain: string): Promise<DEXPool[]> {
  const cacheKey = `pools_by_chain_${chain.toLowerCase()}`;
  const cached = cache.get<DEXPool[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await api.get(`${DEFILLAMA_BASE}/pools`);
    const pools: DEXPool[] = response.data.data
      .filter((pool: any) =>
        pool.chain.toLowerCase() === chain.toLowerCase() &&
        pool.apy !== null &&
        pool.tvlUsd > 1000
      )
      .sort((a: any, b: any) => b.tvlUsd - a.tvlUsd)
      .slice(0, 100)
      .map((pool: any) => ({
        pool: pool.pool,
        chain: pool.chain,
        project: pool.project,
        symbol: pool.symbol,
        tvlUsd: pool.tvlUsd,
        apyBase: pool.apyBase,
        apyReward: pool.apyReward,
        apy: pool.apy,
        rewardTokens: pool.rewardTokens,
        underlyingTokens: pool.underlyingTokens,
        poolMeta: pool.poolMeta,
        stablecoin: pool.stablecoin,
        ilRisk: pool.ilRisk || 'unknown',
        exposure: pool.exposure || 'unknown',
        volumeUsd1d: pool.volumeUsd1d,
        volumeUsd7d: pool.volumeUsd7d,
      }));

    cache.set(cacheKey, pools);
    return pools;
  } catch (error) {
    console.error(`Failed to fetch pools for chain ${chain}:`, error);
    throw error;
  }
}

export async function getTopAPYPools(minTvl: number = 100000, limit: number = 50): Promise<DEXPool[]> {
  const cacheKey = `top_apy_pools_${minTvl}_${limit}`;
  const cached = cache.get<DEXPool[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await api.get(`${DEFILLAMA_BASE}/pools`);
    const pools: DEXPool[] = response.data.data
      .filter((pool: any) =>
        pool.apy !== null &&
        pool.apy < 1000 && // 비현실적인 APY 제외
        pool.tvlUsd >= minTvl
      )
      .sort((a: any, b: any) => b.apy - a.apy)
      .slice(0, limit)
      .map((pool: any) => ({
        pool: pool.pool,
        chain: pool.chain,
        project: pool.project,
        symbol: pool.symbol,
        tvlUsd: pool.tvlUsd,
        apyBase: pool.apyBase,
        apyReward: pool.apyReward,
        apy: pool.apy,
        rewardTokens: pool.rewardTokens,
        underlyingTokens: pool.underlyingTokens,
        poolMeta: pool.poolMeta,
        stablecoin: pool.stablecoin,
        ilRisk: pool.ilRisk || 'unknown',
        exposure: pool.exposure || 'unknown',
        volumeUsd1d: pool.volumeUsd1d,
        volumeUsd7d: pool.volumeUsd7d,
      }));

    cache.set(cacheKey, pools);
    return pools;
  } catch (error) {
    console.error('Failed to fetch top APY pools:', error);
    throw error;
  }
}

export async function getProtocolTVL(protocol: string): Promise<any> {
  const cacheKey = `protocol_tvl_${protocol}`;
  const cached = cache.get<any>(cacheKey);
  if (cached) return cached;

  try {
    const response = await api.get(`${DEFILLAMA_API}/protocol/${protocol}`);
    cache.set(cacheKey, response.data, 300);
    return response.data;
  } catch (error) {
    console.error(`Failed to fetch TVL for ${protocol}:`, error);
    throw error;
  }
}

export async function getChains(): Promise<any[]> {
  const cacheKey = 'chains';
  const cached = cache.get<any[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await api.get(`${DEFILLAMA_API}/chains`);
    cache.set(cacheKey, response.data, 600);
    return response.data;
  } catch (error) {
    console.error('Failed to fetch chains:', error);
    throw error;
  }
}

export async function getStablecoinPools(): Promise<DEXPool[]> {
  const cacheKey = 'stablecoin_pools';
  const cached = cache.get<DEXPool[]>(cacheKey);
  if (cached) return cached;

  try {
    const response = await api.get(`${DEFILLAMA_BASE}/pools`);
    const pools: DEXPool[] = response.data.data
      .filter((pool: any) =>
        pool.stablecoin === true &&
        pool.apy !== null &&
        pool.tvlUsd > 50000
      )
      .sort((a: any, b: any) => b.apy - a.apy)
      .slice(0, 100)
      .map((pool: any) => ({
        pool: pool.pool,
        chain: pool.chain,
        project: pool.project,
        symbol: pool.symbol,
        tvlUsd: pool.tvlUsd,
        apyBase: pool.apyBase,
        apyReward: pool.apyReward,
        apy: pool.apy,
        rewardTokens: pool.rewardTokens,
        underlyingTokens: pool.underlyingTokens,
        poolMeta: pool.poolMeta,
        stablecoin: pool.stablecoin,
        ilRisk: pool.ilRisk || 'none',
        exposure: pool.exposure || 'single',
        volumeUsd1d: pool.volumeUsd1d,
        volumeUsd7d: pool.volumeUsd7d,
      }));

    cache.set(cacheKey, pools);
    return pools;
  } catch (error) {
    console.error('Failed to fetch stablecoin pools:', error);
    throw error;
  }
}
