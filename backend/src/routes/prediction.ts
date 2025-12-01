import { Router, Request, Response } from 'express';
import { generatePrediction, generateBatchPredictions } from '../services/prediction';

const router = Router();

// 단일 토큰 예측
router.get('/:tokenId', async (req: Request, res: Response) => {
  try {
    const { tokenId } = req.params;
    const prediction = await generatePrediction(tokenId);
    res.json(prediction);
  } catch (error) {
    console.error(`Error generating prediction for ${req.params.tokenId}:`, error);
    res.status(500).json({ error: 'Failed to generate prediction' });
  }
});

// 여러 토큰 예측 (POST)
router.post('/batch', async (req: Request, res: Response) => {
  try {
    const { tokenIds } = req.body;
    if (!Array.isArray(tokenIds) || tokenIds.length === 0) {
      return res.status(400).json({ error: 'tokenIds array is required' });
    }
    if (tokenIds.length > 10) {
      return res.status(400).json({ error: 'Maximum 10 tokens per batch' });
    }
    const predictions = await generateBatchPredictions(tokenIds);
    res.json(predictions);
  } catch (error) {
    console.error('Error generating batch predictions:', error);
    res.status(500).json({ error: 'Failed to generate batch predictions' });
  }
});

export default router;
