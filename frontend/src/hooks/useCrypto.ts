import { useQuery } from '@tanstack/react-query';
import { cryptoApi, marketApi } from '../services/api';

export function useCryptoList(limit = 100) {
  return useQuery({
    queryKey: ['crypto', 'list', limit],
    queryFn: () => cryptoApi.getList(limit),
    staleTime: 60 * 1000, // 1분
  });
}

export function useCryptoDetail(id: string) {
  return useQuery({
    queryKey: ['crypto', 'detail', id],
    queryFn: () => cryptoApi.getDetail(id),
    staleTime: 2 * 60 * 1000, // 2분
    enabled: !!id,
  });
}

export function usePriceHistory(id: string, days = 30) {
  return useQuery({
    queryKey: ['crypto', 'history', id, days],
    queryFn: () => cryptoApi.getHistory(id, days),
    staleTime: 5 * 60 * 1000, // 5분
    enabled: !!id,
  });
}

export function useCryptoSearch(query: string) {
  return useQuery({
    queryKey: ['crypto', 'search', query],
    queryFn: () => cryptoApi.search(query),
    staleTime: 5 * 60 * 1000,
    enabled: query.length >= 2,
  });
}

export function useMarketOverview() {
  return useQuery({
    queryKey: ['market', 'overview'],
    queryFn: marketApi.getOverview,
    staleTime: 60 * 1000,
  });
}

export function useTrendingCoins() {
  return useQuery({
    queryKey: ['market', 'trending'],
    queryFn: marketApi.getTrending,
    staleTime: 5 * 60 * 1000,
  });
}
