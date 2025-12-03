import express from 'express';
import { generateResearchReport, formatReportOutput } from '../services/research-analyst';

const router = express.Router();

/**
 * GET /api/research/:coinId
 * Generate research report for a specific coin
 *
 * Query params:
 * - format: 'json' | 'full' (default: 'full')
 *
 * Response (format=full):
 * {
 *   json: ResearchReport,
 *   narrative: string (markdown)
 * }
 *
 * Response (format=json):
 * ResearchReport
 */
router.get('/:coinId', async (req, res) => {
  try {
    const { coinId } = req.params;
    const format = req.query.format as string || 'full';

    if (!coinId) {
      return res.status(400).json({ error: 'coinId is required' });
    }

    console.log(`[Research] Generating report for ${coinId}...`);
    const report = await generateResearchReport(coinId.toLowerCase());

    if (format === 'json') {
      return res.json(report);
    }

    // Full format includes narrative
    const output = formatReportOutput(report);
    res.json(output);
  } catch (error: any) {
    console.error('[Research] Error:', error.message);

    if (error.message?.includes('Failed to fetch')) {
      return res.status(404).json({
        error: 'Coin not found',
        message: `Could not find data for the specified coin. Make sure to use the CoinGecko ID (e.g., "bitcoin", "ethereum").`,
      });
    }

    res.status(500).json({
      error: 'Failed to generate research report',
      message: error.message,
    });
  }
});

/**
 * POST /api/research/compare
 * Compare multiple coins
 *
 * Body:
 * {
 *   coinIds: string[]
 * }
 *
 * Response:
 * {
 *   coins: ResearchReport[],
 *   comparison: {
 *     highest: { coinId, score },
 *     lowest: { coinId, score },
 *     averageScore: number,
 *     categoryLeaders: { [category]: coinId }
 *   }
 * }
 */
router.post('/compare', async (req, res) => {
  try {
    const { coinIds } = req.body as { coinIds: string[] };

    if (!coinIds || !Array.isArray(coinIds) || coinIds.length < 2) {
      return res.status(400).json({
        error: 'At least 2 coinIds are required for comparison',
      });
    }

    if (coinIds.length > 5) {
      return res.status(400).json({
        error: 'Maximum 5 coins can be compared at once',
      });
    }

    console.log(`[Research] Comparing ${coinIds.length} coins...`);

    // Generate reports sequentially to avoid rate limiting
    const reports = [];
    for (const id of coinIds) {
      const report = await generateResearchReport(id.toLowerCase());
      reports.push(report);
    }

    // Calculate comparison metrics
    const scores = reports.map(r => ({ coinId: r.coinId, score: r.totalScore }));
    const sorted = [...scores].sort((a, b) => b.score - a.score);

    const categoryLeaders: Record<string, string> = {
      technicalAnalysis: '',
      tokenomics: '',
      onChain: '',
      fundamentals: '',
    };

    // Find category leaders
    for (const category of Object.keys(categoryLeaders)) {
      let maxScore = -1;
      for (const report of reports) {
        const catScore = report.scores[category as keyof typeof report.scores].total;
        if (catScore > maxScore) {
          maxScore = catScore;
          categoryLeaders[category] = report.coinId;
        }
      }
    }

    res.json({
      coins: reports,
      comparison: {
        highest: sorted[0],
        lowest: sorted[sorted.length - 1],
        averageScore: Math.round(
          scores.reduce((sum, s) => sum + s.score, 0) / scores.length
        ),
        categoryLeaders,
      },
    });
  } catch (error: any) {
    console.error('[Research] Compare error:', error.message);
    res.status(500).json({
      error: 'Failed to compare coins',
      message: error.message,
    });
  }
});

/**
 * GET /api/research/quick/:coinId
 * Quick summary (score + grade only)
 */
router.get('/quick/:coinId', async (req, res) => {
  try {
    const { coinId } = req.params;
    const report = await generateResearchReport(coinId.toLowerCase());

    res.json({
      coinId: report.coinId,
      symbol: report.symbol,
      name: report.name,
      totalScore: report.totalScore,
      grade: report.grade,
      outlook: {
        shortTerm: report.outlook.shortTerm.bias,
        midTerm: report.outlook.midTerm.bias,
        longTerm: report.outlook.longTerm.bias,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
