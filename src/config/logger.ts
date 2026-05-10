import pino from 'pino';

import { env } from './env';

export const logger = pino({
  level: env.NODE_ENV === 'production' ? 'info' : 'debug',
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers["x-line-signature"]',
      'facebookToken',
      'lineAccessToken',
      'geminiApiKey'
    ],
    censor: '[REDACTED]'
  }
});
