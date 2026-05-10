import crypto from 'crypto';
import type { Request, Response, NextFunction } from 'express';

import { env } from '../config/env';

export const lineSignatureMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const signature = req.get('x-line-signature');
  const rawBody = (req as Request & { rawBody?: string }).rawBody;
  if (!signature || !rawBody) {
    res.status(400).json({ error: 'Missing signature or body' });
    return;
  }

  const hash = crypto.createHmac('SHA256', env.LINE_CHANNEL_SECRET).update(rawBody).digest('base64');
  if (hash !== signature) {
    res.status(401).json({ error: 'Invalid LINE signature' });
    return;
  }
  next();
};
