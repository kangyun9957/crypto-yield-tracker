import { Router, Request, Response } from 'express';
import {
  getYieldPools,
  getPoolsByToken,
  getPoolsByChain,
  getTopAPYPools,
  getStablecoinPools,
  getChains,
  getProtocolTVL,
} from '../services/defi';

const router = Router();

// 수익률 풀 목록
router.get('/pools', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const pools = await getYieldPools(Math.min(limit, 500));
    res.json(pools);
  } catch (error) {
    console.error('Error fetching yield pools:', error);
    res.status(500).json({ error: 'Failed to fetch yield pools' });
  }
});

// 토큰별 풀
router.get('/pools/token/:symbol', async (req: Request, res: Response) => {
  try {
    const { symbol } = req.params;
    const pools = await getPoolsByToken(symbol);
    res.json(pools);
  } catch (error) {
    console.error(`Error fetching pools for token ${req.params.symbol}:`, error);
    res.status(500).json({ error: 'Failed to fetch pools for token' });
  }
});

// 체인별 풀
router.get('/pools/chain/:chain', async (req: Request, res: Response) => {
  try {
    const { chain } = req.params;
    const pools = await getPoolsByChain(chain);
    res.json(pools);
  } catch (error) {
    console.error(`Error fetching pools for chain ${req.params.chain}:`, error);
    res.status(500).json({ error: 'Failed to fetch pools for chain' });
  }
});

// 최고 APY 풀
router.get('/top-apy', async (req: Request, res: Response) => {
  try {
    const minTvl = parseInt(req.query.minTvl as string) || 100000;
    const limit = parseInt(req.query.limit as string) || 50;
    const pools = await getTopAPYPools(minTvl, limit);
    res.json(pools);
  } catch (error) {
    console.error('Error fetching top APY pools:', error);
    res.status(500).json({ error: 'Failed to fetch top APY pools' });
  }
});

// 스테이블코인 풀
router.get('/stablecoin-pools', async (req: Request, res: Response) => {
  try {
    const pools = await getStablecoinPools();
    res.json(pools);
  } catch (error) {
    console.error('Error fetching stablecoin pools:', error);
    res.status(500).json({ error: 'Failed to fetch stablecoin pools' });
  }
});

// 체인 목록
router.get('/chains', async (req: Request, res: Response) => {
  try {
    const chains = await getChains();
    res.json(chains);
  } catch (error) {
    console.error('Error fetching chains:', error);
    res.status(500).json({ error: 'Failed to fetch chains' });
  }
});

// 프로토콜 TVL
router.get('/protocol/:name', async (req: Request, res: Response) => {
  try {
    const { name } = req.params;
    const tvl = await getProtocolTVL(name);
    res.json(tvl);
  } catch (error) {
    console.error(`Error fetching TVL for ${req.params.name}:`, error);
    res.status(500).json({ error: 'Failed to fetch protocol TVL' });
  }
});

export default router;
