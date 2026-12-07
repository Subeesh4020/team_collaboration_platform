import type { ErrorRequestHandler } from 'express';
import { ZodError } from 'zod';

import { AppError } from '@/shared/errors/AppError';
import { logger } from '@/shared/logger';

function isDuplicateKeyError(err: unknown): boolean {
  return (
    typeof err === 'object' &&
    err !== null &&
    'code' in err &&
    (err as { code: unknown }).code === 11000
  );
}

/**
 * The single place where errors become HTTP responses. Must be registered last.
 * Body shape is `{ code, message, details? }` to match the frontend's ApiErrorBody.
 */
export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
    if (err instanceof ZodError) {
        // Prints the exact field path, expected type, and message in your terminal
        console.error(
            "❌ Zod Validation Error:",
            JSON.stringify(err.issues, null, 2)
        );    
        res.status(400).json({
            code: "validation_error",
            message: "Invalid request",
            details: err.flatten(),
        });
        return;
    }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({ code: err.code, message: err.message, details: err.details });
    return;
  }

  if (isDuplicateKeyError(err)) {
    res.status(409).json({ code: 'conflict', message: 'Resource already exists' });
    return;
  }

  logger.error({ err, method: req.method, path: req.originalUrl }, 'Unhandled error');
  res.status(500).json({ code: 'internal_error', message: 'Something went wrong' });
};
