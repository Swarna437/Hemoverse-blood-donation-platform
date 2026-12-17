import type { Request, Response, NextFunction } from 'express';
import { ApiError } from '@/utils/ApiError';
import { env } from '@/config/env';
import { logger } from '@/config/logger';

interface MySqlError extends Error {
  code?: string;
  errno?: number;
  sqlMessage?: string;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: Error, req: Request, res: Response, _next: NextFunction): void {
  let statusCode = err instanceof ApiError ? err.statusCode : 500;
  let message = err.message || 'Internal Server Error';
  const details: unknown = err instanceof ApiError ? err.details : undefined;

  const sqlErr = err as MySqlError;

  // Duplicate key (e.g. email already registered) — MySQL unique constraint violation
  if (sqlErr.code === 'ER_DUP_ENTRY') {
    statusCode = 409;
    message = 'A record with these details already exists.';
  }

  // Foreign key constraint failures
  if (sqlErr.code === 'ER_NO_REFERENCED_ROW_2' || sqlErr.code === 'ER_NO_REFERENCED_ROW') {
    statusCode = 400;
    message = 'Referenced record does not exist.';
  }
  if (sqlErr.code === 'ER_ROW_IS_REFERENCED_2' || sqlErr.code === 'ER_ROW_IS_REFERENCED') {
    statusCode = 409;
    message = 'This record is referenced elsewhere and cannot be deleted.';
  }

  // Data too long / out of range / bad enum value, etc.
  if (sqlErr.code === 'ER_DATA_TOO_LONG' || sqlErr.code === 'WARN_DATA_TRUNCATED') {
    statusCode = 400;
    message = 'One or more fields contain invalid or oversized data.';
  }

  // Connection-level failures — surface as 503 rather than a generic 500
  if (sqlErr.code === 'ECONNREFUSED' || sqlErr.code === 'PROTOCOL_CONNECTION_LOST') {
    statusCode = 503;
    message = 'Database temporarily unavailable. Please try again shortly.';
  }

  if (statusCode >= 500) {
    logger.error(`${req.method} ${req.originalUrl} — ${message}`, {
      stack: err.stack,
      sqlCode: sqlErr.code,
    });
  } else {
    logger.warn(`${req.method} ${req.originalUrl} — ${message}`);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(details ? { details } : {}),
    ...(env.isProduction ? {} : { stack: err.stack }),
  });
}
