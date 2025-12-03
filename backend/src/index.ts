import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

import marketRoutes from './routes/market';
import cryptoRoutes from './routes/crypto';
import defiRoutes from './routes/defi';
import airdropRoutes from './routes/airdrops';
import predictionRoutes from './routes/prediction';
import newsRoutes from './routes/news';
import degenRoutes from './routes/degen';
import alertRoutes from './routes/alerts';
import portfolioRoutes from './routes/portfolio';
import researchRoutes from './routes/research';
import { startAlertChecker } from './services/alert-checker';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// 미들웨어
app.use(cors());
app.use(express.json());

// 요청 로깅
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// API 라우트
app.use('/api/market', marketRoutes);
app.use('/api/crypto', cryptoRoutes);
app.use('/api/defi', defiRoutes);
app.use('/api/airdrops', airdropRoutes);
app.use('/api/prediction', predictionRoutes);
app.use('/api/news', newsRoutes);
app.use('/api/degen', degenRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/portfolio', portfolioRoutes);
app.use('/api/research', researchRoutes);

// 헬스 체크
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 핸들러
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// 에러 핸들러
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);

  // 알림 체커 시작 (30초 간격)
  startAlertChecker(30000);
  console.log('Available endpoints:');
  console.log('  GET /api/health');
  console.log('  GET /api/market/overview');
  console.log('  GET /api/market/trending');
  console.log('  GET /api/crypto/list');
  console.log('  GET /api/crypto/:id');
  console.log('  GET /api/crypto/:id/history');
  console.log('  GET /api/crypto/search?q=');
  console.log('  GET /api/defi/pools');
  console.log('  GET /api/defi/top-apy');
  console.log('  GET /api/defi/stablecoin-pools');
  console.log('  GET /api/airdrops');
  console.log('  GET /api/airdrops/active');
  console.log('  GET /api/prediction/:tokenId');
  console.log('  GET /api/news');
  console.log('  --- Degen Features ---');
  console.log('  GET /api/degen/airdrops/live');
  console.log('  GET /api/degen/airdrops/funded');
  console.log('  GET /api/degen/airdrops/no-token');
  console.log('  GET /api/degen/tokens/trending');
  console.log('  GET /api/degen/tokens/new/:chain');
  console.log('  GET /api/degen/tokens/security/:chain/:address');
  console.log('  GET /api/degen/gas');
  console.log('  GET /api/degen/fear-greed');
  console.log('  GET /api/degen/whales/token/:address');
  console.log('  GET /api/degen/whales/eth');
  console.log('  GET /api/degen/wallet/:address');
  console.log('  --- Research Analyst ---');
  console.log('  GET /api/research/:coinId');
  console.log('  GET /api/research/quick/:coinId');
  console.log('  POST /api/research/compare');
});
