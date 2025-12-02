import { useQuery } from '@tanstack/react-query';
import { degenAirdropApi, tokenScannerApi, gasApi, whaleApi, riskApi, technicalsApi, exchangeFlowsApi, sentimentApi, smartMoneyApi, aiPatternApi } from '../services/api';

// 에어드랍 훅
export function useLiveAirdrops() {
  return useQuery({
    queryKey: ['degen', 'airdrops', 'live'],
    queryFn: degenAirdropApi.getLive,
    staleTime: 5 * 60 * 1000,
  });
}

export function useFundedProjects() {
  return useQuery({
    queryKey: ['degen', 'airdrops', 'funded'],
    queryFn: degenAirdropApi.getFunded,
    staleTime: 10 * 60 * 1000,
  });
}

export function useNoTokenProtocols() {
  return useQuery({
    queryKey: ['degen', 'airdrops', 'no-token'],
    queryFn: degenAirdropApi.getNoToken,
    staleTime: 10 * 60 * 1000,
  });
}

export function useProtocolAnalysis(protocol: string) {
  return useQuery({
    queryKey: ['degen', 'protocol', protocol],
    queryFn: () => degenAirdropApi.analyzeProtocol(protocol),
    staleTime: 10 * 60 * 1000,
    enabled: !!protocol,
  });
}

// 에어드랍 확률 스코어링 훅
export function useTopAirdropCandidates(limit = 20) {
  return useQuery({
    queryKey: ['degen', 'airdrops', 'scoring', 'top', limit],
    queryFn: () => degenAirdropApi.getTopCandidates(limit),
    staleTime: 10 * 60 * 1000,
  });
}

export function useProtocolProbability(protocol: string) {
  return useQuery({
    queryKey: ['degen', 'airdrops', 'scoring', protocol],
    queryFn: () => degenAirdropApi.getProtocolProbability(protocol),
    staleTime: 10 * 60 * 1000,
    enabled: !!protocol,
  });
}

// 토큰 스캐너 훅
export function useTrendingTokens(chain?: string) {
  return useQuery({
    queryKey: ['degen', 'tokens', 'trending', chain],
    queryFn: () => tokenScannerApi.getTrending(chain),
    staleTime: 60 * 1000,
  });
}

export function useNewPairs(chain: string) {
  return useQuery({
    queryKey: ['degen', 'tokens', 'new', chain],
    queryFn: () => tokenScannerApi.getNewPairs(chain),
    staleTime: 60 * 1000,
    enabled: !!chain,
  });
}

export function useTokenSearch(query: string) {
  return useQuery({
    queryKey: ['degen', 'tokens', 'search', query],
    queryFn: () => tokenScannerApi.search(query),
    staleTime: 2 * 60 * 1000,
    enabled: query.length >= 2,
  });
}

export function useTokenSecurity(chain: string, address: string) {
  return useQuery({
    queryKey: ['degen', 'tokens', 'security', chain, address],
    queryFn: () => tokenScannerApi.getSecurity(chain, address),
    staleTime: 5 * 60 * 1000,
    enabled: !!chain && !!address,
  });
}

// 가스 훅
export function useGasPrices() {
  return useQuery({
    queryKey: ['degen', 'gas'],
    queryFn: gasApi.getAll,
    staleTime: 15 * 1000, // 15초
    refetchInterval: 30 * 1000, // 30초마다 자동 갱신
  });
}

export function useFearGreedIndex() {
  return useQuery({
    queryKey: ['degen', 'fear-greed'],
    queryFn: gasApi.getFearGreed,
    staleTime: 5 * 60 * 1000,
  });
}

// 고래 훅
export function useTokenWhales(address: string, minValue = 100000) {
  return useQuery({
    queryKey: ['degen', 'whales', 'token', address, minValue],
    queryFn: () => whaleApi.getTokenWhales(address, minValue),
    staleTime: 60 * 1000,
    enabled: !!address,
  });
}

export function useEthWhales(minValue = 100) {
  return useQuery({
    queryKey: ['degen', 'whales', 'eth', minValue],
    queryFn: () => whaleApi.getEthWhales(minValue),
    staleTime: 60 * 1000,
  });
}

export function useWalletInfo(address: string) {
  return useQuery({
    queryKey: ['degen', 'wallet', address],
    queryFn: () => whaleApi.getWallet(address),
    staleTime: 2 * 60 * 1000,
    enabled: !!address,
  });
}

// 리스크 메트릭 훅
export function useCoinRiskMetrics(coinId: string, days = 90) {
  return useQuery({
    queryKey: ['degen', 'risk', 'coin', coinId, days],
    queryFn: () => riskApi.getCoinRisk(coinId, days),
    staleTime: 5 * 60 * 1000,
    enabled: !!coinId,
  });
}

export function usePoolRiskAnalysis(pool: any) {
  return useQuery({
    queryKey: ['degen', 'risk', 'pool', pool?.pool],
    queryFn: () => riskApi.analyzePoolRisk(pool),
    staleTime: 5 * 60 * 1000,
    enabled: !!pool?.pool,
  });
}

// 기술적 분석 훅
export function useTechnicalAnalysis(coinId: string, days = 90) {
  return useQuery({
    queryKey: ['degen', 'technicals', coinId, days],
    queryFn: () => technicalsApi.analyze(coinId, days),
    staleTime: 5 * 60 * 1000,
    enabled: !!coinId,
  });
}

// 거래소 유입/유출 훅
export function useEthExchangeFlows() {
  return useQuery({
    queryKey: ['degen', 'exchange-flows', 'eth'],
    queryFn: exchangeFlowsApi.getEthFlows,
    staleTime: 2 * 60 * 1000,
  });
}

export function useTokenExchangeFlows(address: string, symbol?: string) {
  return useQuery({
    queryKey: ['degen', 'exchange-flows', 'token', address],
    queryFn: () => exchangeFlowsApi.getTokenFlows(address, symbol),
    staleTime: 2 * 60 * 1000,
    enabled: !!address,
  });
}

// 소셜 센티먼트 훅
export function useCoinSentiment(coinId: string) {
  return useQuery({
    queryKey: ['degen', 'sentiment', coinId],
    queryFn: () => sentimentApi.getCoinSentiment(coinId),
    staleTime: 5 * 60 * 1000,
    enabled: !!coinId,
  });
}

export function useTrendingSocialCoins() {
  return useQuery({
    queryKey: ['degen', 'sentiment', 'trending'],
    queryFn: sentimentApi.getTrendingCoins,
    staleTime: 5 * 60 * 1000,
  });
}

export function useSocialFearGreed() {
  return useQuery({
    queryKey: ['degen', 'sentiment', 'fear-greed'],
    queryFn: sentimentApi.getSocialFearGreed,
    staleTime: 5 * 60 * 1000,
  });
}

// 스마트 머니 훅
export function useSmartMoneyWallet(address: string) {
  return useQuery({
    queryKey: ['degen', 'smart-money', 'wallet', address],
    queryFn: () => smartMoneyApi.getWallet(address),
    staleTime: 5 * 60 * 1000,
    enabled: !!address,
  });
}

export function useSmartMoneyTokenFlow(address: string, symbol?: string, timeframe?: '1h' | '24h' | '7d') {
  return useQuery({
    queryKey: ['degen', 'smart-money', 'flow', 'token', address, timeframe],
    queryFn: () => smartMoneyApi.getTokenFlow(address, symbol, timeframe),
    staleTime: 2 * 60 * 1000,
    enabled: !!address,
  });
}

export function useSmartMoneyEthFlow() {
  return useQuery({
    queryKey: ['degen', 'smart-money', 'flow', 'eth'],
    queryFn: smartMoneyApi.getEthFlow,
    staleTime: 2 * 60 * 1000,
  });
}

export function useSmartMoneyLeaderboard() {
  return useQuery({
    queryKey: ['degen', 'smart-money', 'leaderboard'],
    queryFn: smartMoneyApi.getLeaderboard,
    staleTime: 5 * 60 * 1000,
  });
}

// AI 패턴 인식 훅
export function useCoinPatterns(coinId: string) {
  return useQuery({
    queryKey: ['degen', 'ai', 'patterns', coinId],
    queryFn: () => aiPatternApi.getPatterns(coinId),
    staleTime: 10 * 60 * 1000,
    enabled: !!coinId,
  });
}

export function useMarketAnomalies() {
  return useQuery({
    queryKey: ['degen', 'ai', 'anomalies'],
    queryFn: aiPatternApi.getAnomalies,
    staleTime: 5 * 60 * 1000,
  });
}

export function useAIInsights() {
  return useQuery({
    queryKey: ['degen', 'ai', 'insights'],
    queryFn: aiPatternApi.getInsights,
    staleTime: 5 * 60 * 1000,
  });
}
