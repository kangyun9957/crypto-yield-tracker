import { Router, Request, Response } from 'express';
import {
  fetchLiveAirdrops,
  analyzeProtocol,
  getRecentFundedProjects,
  getNoTokenProtocols,
} from '../services/airdrop-api';
import {
  calculateAirdropProbability,
  getTopAirdropCandidates,
} from '../services/airdrop-scoring';
import {
  getTrendingTokens,
  getNewPairs,
  searchToken,
  getTokenWithSecurity,
} from '../services/token-scanner';
import {
  getEthereumGas,
  getAllGasPrices,
  calculateGasCost,
  getFearGreedIndex,
} from '../services/gas-tracker';
import {
  getWhaleTransactions,
  getEthWhaleTransactions,
  getWalletActivity,
  getWalletLabel,
} from '../services/whale-tracker';
import {
  getCoinRiskMetrics,
  analyzePoolRisk,
} from '../services/risk-metrics';
import {
  analyzeTechnicals,
} from '../services/technical-indicators';
import {
  analyzeExchangeFlows,
  analyzeEthExchangeFlows,
} from '../services/exchange-flows';
import {
  getCoinSentiment,
  getTrendingSocialCoins,
  getSocialFearGreedIndex,
} from '../services/social-sentiment';
import {
  getSmartMoneyWallet,
  getSmartMoneyFlow,
  getSmartMoneyLeaderboard,
  getEthSmartMoneyFlow,
} from '../services/smart-money';
import {
  detectPatterns,
  detectMarketAnomalies,
  getAIInsights,
} from '../services/ai-pattern';

const router = Router();

// ============ 에어드랍 API ============

// 실시간 에어드랍 후보 (토큰 없는 고TVL 프로토콜)
router.get('/airdrops/live', async (req: Request, res: Response) => {
  try {
    const airdrops = await fetchLiveAirdrops();
    res.json(airdrops);
  } catch (error) {
    console.error('Error fetching live airdrops:', error);
    res.status(500).json({ error: 'Failed to fetch live airdrops' });
  }
});

// 프로토콜 에어드랍 분석
router.get('/airdrops/analyze/:protocol', async (req: Request, res: Response) => {
  try {
    const analysis = await analyzeProtocol(req.params.protocol);
    if (!analysis) {
      return res.status(404).json({ error: 'Protocol not found' });
    }
    res.json(analysis);
  } catch (error) {
    console.error('Error analyzing protocol:', error);
    res.status(500).json({ error: 'Failed to analyze protocol' });
  }
});

// 최근 펀딩 받은 프로젝트 (에어드랍 후보)
router.get('/airdrops/funded', async (req: Request, res: Response) => {
  try {
    const projects = await getRecentFundedProjects();
    res.json(projects);
  } catch (error) {
    console.error('Error fetching funded projects:', error);
    res.status(500).json({ error: 'Failed to fetch funded projects' });
  }
});

// 토큰 없는 프로토콜
router.get('/airdrops/no-token', async (req: Request, res: Response) => {
  try {
    const protocols = await getNoTokenProtocols();
    res.json(protocols);
  } catch (error) {
    console.error('Error fetching no-token protocols:', error);
    res.status(500).json({ error: 'Failed to fetch protocols' });
  }
});

// 에어드랍 확률 스코어링 - 상위 후보
router.get('/airdrops/scoring/top', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 20;
    const candidates = await getTopAirdropCandidates(limit);
    res.json(candidates);
  } catch (error) {
    console.error('Error fetching top airdrop candidates:', error);
    res.status(500).json({ error: 'Failed to fetch airdrop candidates' });
  }
});

// 개별 프로토콜 에어드랍 확률 분석
router.get('/airdrops/scoring/:protocol', async (req: Request, res: Response) => {
  try {
    const probability = await calculateAirdropProbability(req.params.protocol);
    res.json(probability);
  } catch (error) {
    console.error('Error calculating airdrop probability:', error);
    res.status(500).json({ error: 'Failed to calculate airdrop probability' });
  }
});

// ============ 토큰 스캐너 API ============

// 트렌딩 토큰
router.get('/tokens/trending', async (req: Request, res: Response) => {
  try {
    const chain = req.query.chain as string | undefined;
    const tokens = await getTrendingTokens(chain);
    res.json(tokens);
  } catch (error) {
    console.error('Error fetching trending tokens:', error);
    res.status(500).json({ error: 'Failed to fetch trending tokens' });
  }
});

// 신규 페어
router.get('/tokens/new/:chain', async (req: Request, res: Response) => {
  try {
    const tokens = await getNewPairs(req.params.chain);
    res.json(tokens);
  } catch (error) {
    console.error('Error fetching new pairs:', error);
    res.status(500).json({ error: 'Failed to fetch new pairs' });
  }
});

// 토큰 검색
router.get('/tokens/search', async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;
    if (!query) {
      return res.status(400).json({ error: 'Query parameter q is required' });
    }
    const tokens = await searchToken(query);
    res.json(tokens);
  } catch (error) {
    console.error('Error searching tokens:', error);
    res.status(500).json({ error: 'Failed to search tokens' });
  }
});

// 토큰 보안 체크
router.get('/tokens/security/:chain/:address', async (req: Request, res: Response) => {
  try {
    const { chain, address } = req.params;
    const result = await getTokenWithSecurity(chain, address);
    res.json(result);
  } catch (error) {
    console.error('Error checking token security:', error);
    res.status(500).json({ error: 'Failed to check token security' });
  }
});

// ============ 가스 트래커 API ============

// 이더리움 가스
router.get('/gas/ethereum', async (req: Request, res: Response) => {
  try {
    const gas = await getEthereumGas();
    res.json(gas);
  } catch (error) {
    console.error('Error fetching ETH gas:', error);
    res.status(500).json({ error: 'Failed to fetch gas price' });
  }
});

// 모든 체인 가스
router.get('/gas', async (req: Request, res: Response) => {
  try {
    const gasPrices = await getAllGasPrices();
    res.json(gasPrices);
  } catch (error) {
    console.error('Error fetching gas prices:', error);
    res.status(500).json({ error: 'Failed to fetch gas prices' });
  }
});

// 가스 비용 계산
router.get('/gas/cost/:chain/:action', async (req: Request, res: Response) => {
  try {
    const { chain, action } = req.params;
    const cost = await calculateGasCost(chain, action);
    if (!cost) {
      return res.status(404).json({ error: 'Chain or action not found' });
    }
    res.json(cost);
  } catch (error) {
    console.error('Error calculating gas cost:', error);
    res.status(500).json({ error: 'Failed to calculate gas cost' });
  }
});

// Fear & Greed Index
router.get('/fear-greed', async (req: Request, res: Response) => {
  try {
    const index = await getFearGreedIndex();
    res.json(index);
  } catch (error) {
    console.error('Error fetching Fear & Greed Index:', error);
    res.status(500).json({ error: 'Failed to fetch index' });
  }
});

// ============ 고래 트래커 API ============

// 토큰 고래 거래
router.get('/whales/token/:address', async (req: Request, res: Response) => {
  try {
    const minValue = parseInt(req.query.minValue as string) || 100000;
    const transactions = await getWhaleTransactions(req.params.address, minValue);
    res.json(transactions);
  } catch (error) {
    console.error('Error fetching whale transactions:', error);
    res.status(500).json({ error: 'Failed to fetch whale transactions' });
  }
});

// ETH 고래 거래
router.get('/whales/eth', async (req: Request, res: Response) => {
  try {
    const minValue = parseInt(req.query.minValue as string) || 100;
    const transactions = await getEthWhaleTransactions(minValue);
    res.json(transactions);
  } catch (error) {
    console.error('Error fetching ETH whale transactions:', error);
    res.status(500).json({ error: 'Failed to fetch ETH whale transactions' });
  }
});

// 지갑 정보
router.get('/wallet/:address', async (req: Request, res: Response) => {
  try {
    const activity = await getWalletActivity(req.params.address);
    if (!activity) {
      return res.status(404).json({ error: 'Wallet not found' });
    }
    res.json(activity);
  } catch (error) {
    console.error('Error fetching wallet activity:', error);
    res.status(500).json({ error: 'Failed to fetch wallet activity' });
  }
});

// 지갑 레이블 조회
router.get('/wallet/:address/label', async (req: Request, res: Response) => {
  try {
    const label = getWalletLabel(req.params.address);
    res.json(label);
  } catch (error) {
    console.error('Error fetching wallet label:', error);
    res.status(500).json({ error: 'Failed to fetch wallet label' });
  }
});

// ============ 리스크 메트릭 API ============

// 코인 리스크 메트릭 조회
router.get('/risk/coin/:coinId', async (req: Request, res: Response) => {
  try {
    const days = parseInt(req.query.days as string) || 90;
    const metrics = await getCoinRiskMetrics(req.params.coinId, days);

    if (!metrics) {
      return res.status(404).json({ error: 'Could not calculate risk metrics' });
    }

    res.json(metrics);
  } catch (error) {
    console.error('Error fetching coin risk metrics:', error);
    res.status(500).json({ error: 'Failed to fetch risk metrics' });
  }
});

// DeFi 풀 리스크 분석
router.post('/risk/pool', async (req: Request, res: Response) => {
  try {
    const pool = req.body;
    if (!pool || !pool.pool) {
      return res.status(400).json({ error: 'Pool data is required' });
    }

    const riskMetrics = await analyzePoolRisk(pool);
    res.json(riskMetrics);
  } catch (error) {
    console.error('Error analyzing pool risk:', error);
    res.status(500).json({ error: 'Failed to analyze pool risk' });
  }
});

// ============ 기술적 분석 API ============

// 코인 기술적 분석
router.get('/technicals/:coinId', async (req: Request, res: Response) => {
  try {
    const days = parseInt(req.query.days as string) || 90;
    const analysis = await analyzeTechnicals(req.params.coinId, days);

    if (!analysis) {
      return res.status(404).json({ error: 'Could not perform technical analysis' });
    }

    res.json(analysis);
  } catch (error) {
    console.error('Error performing technical analysis:', error);
    res.status(500).json({ error: 'Failed to perform technical analysis' });
  }
});

// ============ 거래소 유입/유출 API ============

// ETH 거래소 유입/유출
router.get('/exchange-flows/eth', async (req: Request, res: Response) => {
  try {
    const flows = await analyzeEthExchangeFlows();
    res.json(flows);
  } catch (error) {
    console.error('Error analyzing ETH exchange flows:', error);
    res.status(500).json({ error: 'Failed to analyze exchange flows' });
  }
});

// 토큰 거래소 유입/유출
router.get('/exchange-flows/token/:address', async (req: Request, res: Response) => {
  try {
    const symbol = req.query.symbol as string || 'TOKEN';
    const flows = await analyzeExchangeFlows(req.params.address, symbol);
    res.json(flows);
  } catch (error) {
    console.error('Error analyzing token exchange flows:', error);
    res.status(500).json({ error: 'Failed to analyze exchange flows' });
  }
});

// ============ 소셜 센티먼트 API ============

// 코인 소셜 센티먼트 분석
router.get('/sentiment/:coinId', async (req: Request, res: Response) => {
  try {
    const sentiment = await getCoinSentiment(req.params.coinId);
    if (!sentiment) {
      return res.status(404).json({ error: 'Sentiment data not found' });
    }
    res.json(sentiment);
  } catch (error) {
    console.error('Error fetching coin sentiment:', error);
    res.status(500).json({ error: 'Failed to fetch sentiment' });
  }
});

// 소셜 트렌딩 코인
router.get('/sentiment/trending/coins', async (req: Request, res: Response) => {
  try {
    const trending = await getTrendingSocialCoins();
    res.json(trending);
  } catch (error) {
    console.error('Error fetching trending social coins:', error);
    res.status(500).json({ error: 'Failed to fetch trending coins' });
  }
});

// 소셜 Fear & Greed 지수
router.get('/sentiment/fear-greed/social', async (req: Request, res: Response) => {
  try {
    const index = await getSocialFearGreedIndex();
    res.json(index);
  } catch (error) {
    console.error('Error fetching social fear greed index:', error);
    res.status(500).json({ error: 'Failed to fetch index' });
  }
});

// ============ 스마트 머니 API ============

// 스마트 머니 지갑 정보
router.get('/smart-money/wallet/:address', async (req: Request, res: Response) => {
  try {
    const wallet = await getSmartMoneyWallet(req.params.address);
    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }
    res.json(wallet);
  } catch (error) {
    console.error('Error fetching smart money wallet:', error);
    res.status(500).json({ error: 'Failed to fetch wallet' });
  }
});

// 토큰별 스마트 머니 플로우
router.get('/smart-money/flow/token/:address', async (req: Request, res: Response) => {
  try {
    const symbol = req.query.symbol as string || 'TOKEN';
    const timeframe = (req.query.timeframe as '1h' | '24h' | '7d') || '24h';
    const flow = await getSmartMoneyFlow(req.params.address, symbol, timeframe);
    res.json(flow);
  } catch (error) {
    console.error('Error fetching smart money flow:', error);
    res.status(500).json({ error: 'Failed to fetch flow' });
  }
});

// ETH 스마트 머니 플로우
router.get('/smart-money/flow/eth', async (req: Request, res: Response) => {
  try {
    const flow = await getEthSmartMoneyFlow();
    res.json(flow);
  } catch (error) {
    console.error('Error fetching ETH smart money flow:', error);
    res.status(500).json({ error: 'Failed to fetch ETH flow' });
  }
});

// 스마트 머니 리더보드
router.get('/smart-money/leaderboard', async (req: Request, res: Response) => {
  try {
    const leaderboard = await getSmartMoneyLeaderboard();
    res.json(leaderboard);
  } catch (error) {
    console.error('Error fetching smart money leaderboard:', error);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

// ============ AI 패턴 인식 API ============

// 코인 패턴 분석
router.get('/ai/patterns/:coinId', async (req: Request, res: Response) => {
  try {
    const patterns = await detectPatterns(req.params.coinId);
    if (!patterns) {
      return res.status(404).json({ error: 'Pattern detection failed' });
    }
    res.json(patterns);
  } catch (error) {
    console.error('Error detecting patterns:', error);
    res.status(500).json({ error: 'Failed to detect patterns' });
  }
});

// 시장 이상 감지
router.get('/ai/anomalies', async (req: Request, res: Response) => {
  try {
    const anomalies = await detectMarketAnomalies();
    res.json(anomalies);
  } catch (error) {
    console.error('Error detecting anomalies:', error);
    res.status(500).json({ error: 'Failed to detect anomalies' });
  }
});

// AI 인사이트
router.get('/ai/insights', async (req: Request, res: Response) => {
  try {
    const insights = await getAIInsights();
    res.json(insights);
  } catch (error) {
    console.error('Error generating AI insights:', error);
    res.status(500).json({ error: 'Failed to generate insights' });
  }
});

export default router;
