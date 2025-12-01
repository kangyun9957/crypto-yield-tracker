import { Router, Request, Response } from 'express';
import { getMarketOverview, getTrendingCoins } from '../services/coingecko';

const router = Router();

// 시장 개요
router.get('/overview', async (req: Request, res: Response) => {
  try {
    const overview = await getMarketOverview();
    res.json(overview);
  } catch (error) {
    console.error('Error fetching market overview:', error);
    res.status(500).json({ error: 'Failed to fetch market overview' });
  }
});

// 트렌딩 코인
router.get('/trending', async (req: Request, res: Response) => {
  try {
    const trending = await getTrendingCoins();
    res.json(trending);
  } catch (error) {
    console.error('Error fetching trending coins:', error);
    res.status(500).json({ error: 'Failed to fetch trending coins' });
  }
});

export default router;
