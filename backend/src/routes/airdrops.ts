import { Router, Request, Response } from 'express';
import {
  getAllAirdrops,
  getActiveAirdrops,
  getUpcomingAirdrops,
  getAirdropById,
  getAirdropsByCategory,
  getAirdropsByDifficulty,
  getLatestRaises,
} from '../services/airdrops';

const router = Router();

// 전체 에어드랍 목록
router.get('/', async (req: Request, res: Response) => {
  try {
    const airdrops = await getAllAirdrops();
    res.json(airdrops);
  } catch (error) {
    console.error('Error fetching airdrops:', error);
    res.status(500).json({ error: 'Failed to fetch airdrops' });
  }
});

// 활성 에어드랍
router.get('/active', async (req: Request, res: Response) => {
  try {
    const airdrops = await getActiveAirdrops();
    res.json(airdrops);
  } catch (error) {
    console.error('Error fetching active airdrops:', error);
    res.status(500).json({ error: 'Failed to fetch active airdrops' });
  }
});

// 예정 에어드랍
router.get('/upcoming', async (req: Request, res: Response) => {
  try {
    const airdrops = await getUpcomingAirdrops();
    res.json(airdrops);
  } catch (error) {
    console.error('Error fetching upcoming airdrops:', error);
    res.status(500).json({ error: 'Failed to fetch upcoming airdrops' });
  }
});

// 카테고리별 에어드랍
router.get('/category/:category', async (req: Request, res: Response) => {
  try {
    const { category } = req.params;
    const airdrops = await getAirdropsByCategory(category);
    res.json(airdrops);
  } catch (error) {
    console.error(`Error fetching airdrops for category ${req.params.category}:`, error);
    res.status(500).json({ error: 'Failed to fetch airdrops by category' });
  }
});

// 난이도별 에어드랍
router.get('/difficulty/:difficulty', async (req: Request, res: Response) => {
  try {
    const difficulty = req.params.difficulty as 'easy' | 'medium' | 'hard';
    if (!['easy', 'medium', 'hard'].includes(difficulty)) {
      return res.status(400).json({ error: 'Invalid difficulty level' });
    }
    const airdrops = await getAirdropsByDifficulty(difficulty);
    res.json(airdrops);
  } catch (error) {
    console.error(`Error fetching airdrops for difficulty ${req.params.difficulty}:`, error);
    res.status(500).json({ error: 'Failed to fetch airdrops by difficulty' });
  }
});

// 에어드랍 상세
router.get('/:id', async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const airdrop = await getAirdropById(id);
    if (!airdrop) {
      return res.status(404).json({ error: 'Airdrop not found' });
    }
    res.json(airdrop);
  } catch (error) {
    console.error(`Error fetching airdrop ${req.params.id}:`, error);
    res.status(500).json({ error: 'Failed to fetch airdrop' });
  }
});

// 최신 펀딩 정보
router.get('/raises/latest', async (req: Request, res: Response) => {
  try {
    const raises = await getLatestRaises();
    res.json(raises);
  } catch (error) {
    console.error('Error fetching raises:', error);
    res.status(500).json({ error: 'Failed to fetch raises' });
  }
});

export default router;
