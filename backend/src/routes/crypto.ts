import { Router, Request, Response } from 'express';
import { getTopCryptos, getCryptoDetail, getPriceHistory, searchCryptos } from '../services/coingecko';

const router = Router();

// 시가총액 상위 코인 목록
router.get('/list', async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const cryptos = await getTopCryptos(Math.min(limit, 250));
    res.json(cryptos);
  } catch (error) {
    console.error('Error fetching crypto list:', error);
    res.status(500).json({ error: 'Failed to fetch crypto list' });
  }
});

// 코인 검색
router.get('/search', async (req: Request, res: Response) => {
  try {
    const query = req.query.q as string;
    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }
    const results = await searchCryptos(query);
    res.json(results);
  } catch (error) {
    console.error('Error searching cryptos:', error);
    res.status(500).json({ error: 'Failed to search cryptos' });
  }
});

// 코인 상세 정보
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const detail = await getCryptoDetail(id);
    res.json(detail);
  } catch (error) {
    console.error(`Error fetching crypto detail for ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to fetch crypto detail' });
  }
});

// 가격 히스토리
router.get('/:id/history', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const days = parseInt(req.query.days as string) || 30;
    const history = await getPriceHistory(id, Math.min(days, 365));
    res.json(history);
  } catch (error) {
    console.error(`Error fetching price history for ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to fetch price history' });
  }
});

export default router;
