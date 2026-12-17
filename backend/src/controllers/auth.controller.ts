import type { Request, Response } from 'express';
import { asyncHandler } from '@/utils/asyncHandler';
import { sendResponse } from '@/utils/ApiResponse';
import { authService } from '@/services/auth.service';
import { toPublicUser } from '@/repositories/types/user.types';
import { ApiError } from '@/utils/ApiError';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.register(req.body);
  sendResponse(res, 201, result, 'Account created successfully.');
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authService.login(req.body);
  sendResponse(res, 200, result, 'Logged in successfully.');
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  sendResponse(res, 200, toPublicUser(req.user));
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  sendResponse(res, 200, null, 'Logged out successfully.');
});
