import type { Request, Response } from 'express';
import { z } from 'zod';

import { webhookService } from '../services/webhookService';

const webhookBodySchema = z.object({
  destination: z.string().optional(),
  events: z.array(z.any())
});

export const webhookController = {
  verify(_req: Request, res: Response): void {
    res.status(200).send('OK');
  },

  async handle(req: Request, res: Response): Promise<void> {
    const parsed = webhookBodySchema.parse(req.body);
    await webhookService.handleEvents(parsed.events);
    res.status(200).json({ success: true });
  }
};
