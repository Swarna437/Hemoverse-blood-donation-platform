import type { Request, Response, NextFunction } from 'express';
import type { ZodSchema } from 'zod';
import { ApiError } from '@/utils/ApiError';

type ValidationTarget = 'body' | 'query' | 'params';

/** Validates req[target] against a Zod schema, replacing it with the parsed value. */
export const validate =
  (schema: ZodSchema, target: ValidationTarget = 'body') =>
  (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const details = result.error.flatten().fieldErrors;
      return next(ApiError.badRequest('Validation failed', details));
    }

    req[target] = result.data;
    next();
  };
