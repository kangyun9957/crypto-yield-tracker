import { useQuery } from '@tanstack/react-query';
import { predictionApi } from '../services/api';

export function usePrediction(tokenId: string) {
  return useQuery({
    queryKey: ['prediction', tokenId],
    queryFn: () => predictionApi.get(tokenId),
    staleTime: 10 * 60 * 1000,
    enabled: !!tokenId,
  });
}
