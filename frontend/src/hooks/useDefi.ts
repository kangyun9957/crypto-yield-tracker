import { useQuery } from '@tanstack/react-query';
import { defiApi } from '../services/api';

export function useYieldPools(limit = 100) {
  return useQuery({
    queryKey: ['defi', 'pools', limit],
    queryFn: () => defiApi.getPools(limit),
    staleTime: 2 * 60 * 1000, // 2분
  });
}

export function usePoolsByToken(symbol: string) {
  return useQuery({
    queryKey: ['defi', 'pools', 'token', symbol],
    queryFn: () => defiApi.getPoolsByToken(symbol),
    staleTime: 3 * 60 * 1000,
    enabled: !!symbol,
  });
}

export function usePoolsByChain(chain: string) {
  return useQuery({
    queryKey: ['defi', 'pools', 'chain', chain],
    queryFn: () => defiApi.getPoolsByChain(chain),
    staleTime: 2 * 60 * 1000,
    enabled: !!chain,
  });
}

export function useTopAPYPools(minTvl = 100000, limit = 50) {
  return useQuery({
    queryKey: ['defi', 'top-apy', minTvl, limit],
    queryFn: () => defiApi.getTopAPY(minTvl, limit),
    staleTime: 2 * 60 * 1000,
  });
}

export function useStablecoinPools() {
  return useQuery({
    queryKey: ['defi', 'stablecoin-pools'],
    queryFn: defiApi.getStablecoinPools,
    staleTime: 2 * 60 * 1000,
  });
}

export function useChains() {
  return useQuery({
    queryKey: ['defi', 'chains'],
    queryFn: defiApi.getChains,
    staleTime: 10 * 60 * 1000,
  });
}
