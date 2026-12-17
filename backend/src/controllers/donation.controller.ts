import type { Request, Response } from 'express';
import { asyncHandler } from '@/utils/asyncHandler';
import { sendResponse } from '@/utils/ApiResponse';
import { donationService } from '@/services/donation.service';
import { ApiError } from '@/utils/ApiError';

export const myDonations = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const donations = await donationService.listMine(req.user.id);
  sendResponse(res, 200, donations);
});

export const createDonation = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const donation = await donationService.create(req.body, req.user);
  sendResponse(res, 201, donation, 'Donation scheduled successfully.');
});

export const completeDonation = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const donation = await donationService.complete(Number(req.params.id), req.user);
  sendResponse(res, 200, donation, 'Donation marked as completed.');
});
