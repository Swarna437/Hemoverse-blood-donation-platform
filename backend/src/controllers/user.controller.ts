import type { Request, Response } from 'express';
import { asyncHandler } from '@/utils/asyncHandler';
import { sendResponse } from '@/utils/ApiResponse';
import { userService } from '@/services/user.service';
import { toPublicUser } from '@/repositories/types/user.types';
import { ApiError } from '@/utils/ApiError';

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  sendResponse(res, 200, toPublicUser(req.user));
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const updated = await userService.updateProfile(req.user.id, req.body);
  sendResponse(res, 200, updated, 'Profile updated successfully.');
});
