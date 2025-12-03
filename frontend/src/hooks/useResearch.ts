import { useQuery, useMutation } from '@tanstack/react-query';
import { researchApi } from '../services/api';

export function useResearchReport(coinId: string | undefined) {
  return useQuery({
    queryKey: ['research', coinId],
    queryFn: () => researchApi.getReport(coinId!),
    enabled: !!coinId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useResearchQuick(coinId: string | undefined) {
  return useQuery({
    queryKey: ['research-quick', coinId],
    queryFn: () => researchApi.getQuick(coinId!),
    enabled: !!coinId,
    staleTime: 5 * 60 * 1000,
  });
}

export function useResearchCompare() {
  return useMutation({
    mutationFn: (coinIds: string[]) => researchApi.compare(coinIds),
  });
}
