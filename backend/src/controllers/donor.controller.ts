import type { Request, Response } from 'express';
import { asyncHandler } from '@/utils/asyncHandler';
import { sendResponse } from '@/utils/ApiResponse';
import { donorService } from '@/services/donor.service';

export const searchDonors = asyncHandler(async (req: Request, res: Response) => {
  const { results, page, totalPages, total } = await donorService.search(req.query as Record<string, string>);
  sendResponse(res, 200, results, undefined, { page, totalPages, total });
});

export const getDonorById = asyncHandler(async (req: Request, res: Response) => {
  const donor = await donorService.getById(Number(req.params.id));
  sendResponse(res, 200, donor);
});

export const bloodGroupStats = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await donorService.bloodGroupStats();
  sendResponse(res, 200, stats);
});
