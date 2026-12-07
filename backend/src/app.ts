import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';
import cookieParser from 'cookie-parser';

import { env } from '@/config/env';
import { logger } from '@/shared/logger';
import { errorHandler } from '@/shared/middleware/errorHandler';
import { notFound } from '@/shared/middleware/notFound';

import { buildApiRouter } from './routes';

/** Builds the Express app without starting it, so tests can import it. */
export function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.use(helmet());
  app.use(
    cors({ origin: process.env.CORS_ORIGIN!.split(","), credentials: true })
  );
  app.use(pinoHttp({ logger }));
    app.use(express.json({ limit: '1mb' }));
    app.use(cookieParser());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/v1', buildApiRouter());

  app.use(notFound);
  app.use(errorHandler); // always last

  return app;
}
