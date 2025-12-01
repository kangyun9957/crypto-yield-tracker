import { useQuery } from '@tanstack/react-query';
import { newsApi } from '../services/api';

export function useNews(filter: 'all' | 'hot' | 'rising' = 'all') {
  return useQuery({
    queryKey: ['news', filter],
    queryFn: () => newsApi.getLatest(filter),
    staleTime: 3 * 60 * 1000,
  });
}

export function useNewsByCurrency(code: string) {
  return useQuery({
    queryKey: ['news', 'currency', code],
    queryFn: () => newsApi.getByCurrency(code),
    staleTime: 3 * 60 * 1000,
    enabled: !!code,
  });
}
