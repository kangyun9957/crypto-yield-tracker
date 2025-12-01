import { useQuery } from '@tanstack/react-query';
import { airdropApi } from '../services/api';

export function useAirdrops() {
  return useQuery({
    queryKey: ['airdrops', 'all'],
    queryFn: airdropApi.getAll,
    staleTime: 5 * 60 * 1000,
  });
}

export function useActiveAirdrops() {
  return useQuery({
    queryKey: ['airdrops', 'active'],
    queryFn: airdropApi.getActive,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpcomingAirdrops() {
  return useQuery({
    queryKey: ['airdrops', 'upcoming'],
    queryFn: airdropApi.getUpcoming,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAirdropDetail(id: string) {
  return useQuery({
    queryKey: ['airdrops', 'detail', id],
    queryFn: () => airdropApi.getById(id),
    staleTime: 5 * 60 * 1000,
    enabled: !!id,
  });
}

export function useLatestRaises() {
  return useQuery({
    queryKey: ['raises', 'latest'],
    queryFn: airdropApi.getRaises,
    staleTime: 10 * 60 * 1000,
  });
}
