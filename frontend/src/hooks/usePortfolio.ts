import { useQuery } from '@tanstack/react-query';
import { portfolioApi } from '../services/api';

export function usePortfolio(address: string | null) {
  return useQuery({
    queryKey: ['portfolio', address],
    queryFn: () => portfolioApi.getPortfolio(address!),
    staleTime: 60 * 1000, // 1분
    enabled: !!address,
  });
}

export function usePortfolioAnalysis(address: string | null) {
  return useQuery({
    queryKey: ['portfolio', address, 'analysis'],
    queryFn: () => portfolioApi.getAnalysis(address!),
    staleTime: 5 * 60 * 1000, // 5분
    enabled: !!address,
  });
}

export function usePortfolioTokens(address: string | null) {
  return useQuery({
    queryKey: ['portfolio', address, 'tokens'],
    queryFn: () => portfolioApi.getTokens(address!),
    staleTime: 60 * 1000,
    enabled: !!address,
  });
}

export function usePortfolioTransactions(address: string | null) {
  return useQuery({
    queryKey: ['portfolio', address, 'transactions'],
    queryFn: () => portfolioApi.getTransactions(address!),
    staleTime: 30 * 1000,
    enabled: !!address,
  });
}

export function usePortfolioPnL(address: string | null) {
  return useQuery({
    queryKey: ['portfolio', address, 'pnl'],
    queryFn: () => portfolioApi.getPnL(address!),
    staleTime: 60 * 1000,
    enabled: !!address,
  });
}
