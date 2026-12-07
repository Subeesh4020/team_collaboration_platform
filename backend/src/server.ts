import { env } from '@/config/env';
import { connectMongo, disconnectMongo } from '@/infrastructure/database/mongo';
import { logger } from '@/shared/logger';

import { createApp } from './app';

async function main(): Promise<void> {
  await connectMongo(process.env.MONGODB_URI!);

  const app = createApp();
  const server = app.listen(process.env.PORT!, () => {
    logger.info(`API listening on http://localhost:${env.PORT}`);
  });

  const shutdown = (signal: string) => {
    logger.info({ signal }, 'Shutting down');
    server.close(async () => {
      await disconnectMongo();
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((err) => {
  logger.fatal({ err }, 'Failed to start');
  process.exit(1);
});
