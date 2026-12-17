import type { UserRow } from '@/repositories/types/user.types';

declare global {
  namespace Express {
    interface Request {
      user?: UserRow;
    }
  }
}

export {};
