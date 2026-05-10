import express from 'express';
import helmet from 'helmet';
import pinoHttp from 'pino-http';

import { logger } from './config/logger';
import { errorHandler } from './middleware/errorHandler';
import { webhookRouter } from './routes/webhookRoutes';

export const app = express();

app.use(
  express.json({
    verify: (req, _res, buf) => {
      (req as express.Request & { rawBody?: string }).rawBody = buf.toString();
    }
  })
);
app.use(helmet());
app.use(pinoHttp({ logger }));

app.get('/healthz', (_req, res) => res.status(200).json({ ok: true }));
app.use('/webhook/line', webhookRouter);

app.use(errorHandler);
