import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import reelsRouter from './routes/reels.js';
import { createChatRouter } from './routes/chat.js';
import { createAppealsRouter } from './routes/appeals.js';
import { errorHandler } from './middleware/errorHandler.js';
import { verifyFirebaseToken } from './middleware/verifyFirebaseToken.js';
import { checkReplicaSetSupport } from './config/db.js';
import { isPusherConfigured } from './config/pusher.js';

export function createApp({ authMiddleware = verifyFirebaseToken, enableRateLimit = true } = {}) {
  const app = express();

  const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(null, true);
      },
      credentials: true
    })
  );

  app.use(express.json({ limit: '64kb' }));

  // Enforce documented llms.txt autonomous read rate limit (100 req/min)
  if (enableRateLimit) {
    const apiLimiter = rateLimit({
      windowMs: 60 * 1000,
      max: 100,
      standardHeaders: true,
      legacyHeaders: false,
      message: { error: 'Rate limit exceeded (100 req/min policy per /llms.txt)' }
    });
    app.use('/api/v2', apiLimiter);
  }

  app.get('/api/v2/health', async (_req, res) => {
    const replica = await checkReplicaSetSupport();
    res.status(200).json({
      status: 'ok',
      service: 'uits3t-lab5-realtime-agentic',
      replicaSet: replica,
      pusherConfigured: isPusherConfigured(),
      timestamp: new Date().toISOString()
    });
  });

  app.use('/api/v2/reels', reelsRouter);
  app.use('/api/v2/chat', createChatRouter(authMiddleware));
  app.use('/api/v2/appeals', createAppealsRouter(authMiddleware));

  app.use((_req, res) => {
    res.status(404).json({ error: 'Endpoint not found' });
  });

  app.use(errorHandler);
  return app;
}
