import { Router, Request, Response } from 'express';
import {
  getPortfolio,
  analyzePortfolio,
  calculateCorrelations,
} from '../services/portfolio-service';

const router = Router();

// 포트폴리오 조회
router.get('/:address', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;

    // 주소 형식 검증
    if (!address.match(/^0x[a-fA-F0-9]{40}$/)) {
      return res.status(400).json({ error: 'Invalid Ethereum address' });
    }

    const portfolio = await getPortfolio(address);
    res.json(portfolio);
  } catch (error) {
    console.error('Error fetching portfolio:', error);
    res.status(500).json({ error: 'Failed to fetch portfolio' });
  }
});

// 포트폴리오 분석 및 최적화 제안
router.get('/:address/analysis', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;

    if (!address.match(/^0x[a-fA-F0-9]{40}$/)) {
      return res.status(400).json({ error: 'Invalid Ethereum address' });
    }

    const portfolio = await getPortfolio(address);
    const suggestions = analyzePortfolio(portfolio);
    const correlations = calculateCorrelations(portfolio.tokens);

    res.json({
      suggestions,
      correlations,
      summary: {
        totalValue: portfolio.totalValueUsd,
        tokenCount: portfolio.tokens.length,
        riskLevel: suggestions.some(s => s.priority === 'HIGH') ? 'HIGH' : 'MEDIUM',
      },
    });
  } catch (error) {
    console.error('Error analyzing portfolio:', error);
    res.status(500).json({ error: 'Failed to analyze portfolio' });
  }
});

// 토큰 잔액만 조회
router.get('/:address/tokens', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;

    if (!address.match(/^0x[a-fA-F0-9]{40}$/)) {
      return res.status(400).json({ error: 'Invalid Ethereum address' });
    }

    const portfolio = await getPortfolio(address);
    res.json(portfolio.tokens);
  } catch (error) {
    console.error('Error fetching tokens:', error);
    res.status(500).json({ error: 'Failed to fetch tokens' });
  }
});

// 트랜잭션 히스토리
router.get('/:address/transactions', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;

    if (!address.match(/^0x[a-fA-F0-9]{40}$/)) {
      return res.status(400).json({ error: 'Invalid Ethereum address' });
    }

    const portfolio = await getPortfolio(address);
    res.json(portfolio.recentTransactions);
  } catch (error) {
    console.error('Error fetching transactions:', error);
    res.status(500).json({ error: 'Failed to fetch transactions' });
  }
});

// PnL 조회
router.get('/:address/pnl', async (req: Request, res: Response) => {
  try {
    const { address } = req.params;

    if (!address.match(/^0x[a-fA-F0-9]{40}$/)) {
      return res.status(400).json({ error: 'Invalid Ethereum address' });
    }

    const portfolio = await getPortfolio(address);
    res.json({
      pnl: portfolio.pnl,
      change24h: portfolio.totalChange24h,
      change24hPercent: portfolio.totalChange24hPercent,
    });
  } catch (error) {
    console.error('Error fetching PnL:', error);
    res.status(500).json({ error: 'Failed to fetch PnL' });
  }
});

export default router;
