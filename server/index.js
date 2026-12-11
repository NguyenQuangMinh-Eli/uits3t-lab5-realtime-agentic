import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { initFirebaseAdmin } from './config/firebaseAdmin.js';
import { startChangeStreams } from './changeStream.js';

const PORT = Number(process.env.PORT) || 5000;

async function bootstrap() {
  initFirebaseAdmin();
  await connectDatabase();

  const streams = await startChangeStreams();
  const app = createApp();

  const server = app.listen(PORT, () => {
    console.info(`[Express 5] UIT-S3T Lab 5 API running on http://localhost:${PORT}`);
  });

  const shutdown = async (signal) => {
    console.info(`[Server] Received ${signal}, shutting down cleanly...`);
    await streams.close();
    server.close(() => process.exit(0));
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('[Bootstrap Error]', err);
  process.exit(1);
});
