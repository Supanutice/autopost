import { Router } from 'express';

import { webhookController } from '../controllers/webhookController';
import { lineSignatureMiddleware } from '../middleware/lineSignature';
import { webhookRateLimiter } from '../middleware/rateLimiter';

export const webhookRouter = Router();

webhookRouter.get('/health', webhookController.verify);
webhookRouter.post('/', webhookRateLimiter, lineSignatureMiddleware, (req, res, next) => {
  webhookController.handle(req, res).catch(next);
});
