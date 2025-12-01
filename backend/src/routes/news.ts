import { Router, Request, Response } from 'express';
import { getLatestNews, getNewsByCurrency } from '../services/news';

const router = Router();

// 최신 뉴스
router.get('/', async (req: Request, res: Response) => {
  try {
    const filter = (req.query.filter as 'all' | 'hot' | 'rising') || 'all';
    const news = await getLatestNews(filter);
    res.json(news);
  } catch (error) {
    console.error('Error fetching news:', error);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

// 코인별 뉴스
router.get('/currency/:code', async (req: Request, res: Response) => {
  try {
    const { code } = req.params;
    const news = await getNewsByCurrency(code);
    res.json(news);
  } catch (error) {
    console.error(`Error fetching news for ${req.params.code}:`, error);
    res.status(500).json({ error: 'Failed to fetch news for currency' });
  }
});

export default router;
