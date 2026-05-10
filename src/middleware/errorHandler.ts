import type { NextFunction, Request, Response } from 'express';

import { logger } from '../config/logger';
import { AppError } from '../utils/errors';

export const errorHandler = (
  error: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  if (error instanceof AppError) {
    res.status(error.statusCode).json({ code: error.code, message: error.message, details: error.details });
    return;
  }

  logger.error({ error }, 'Unhandled error');
  res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Internal server error' });
};
