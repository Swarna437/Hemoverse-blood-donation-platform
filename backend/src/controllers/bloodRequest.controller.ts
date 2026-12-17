import type { Request, Response } from 'express';
import { asyncHandler } from '@/utils/asyncHandler';
import { sendResponse } from '@/utils/ApiResponse';
import { bloodRequestService } from '@/services/bloodRequest.service';
import { ApiError } from '@/utils/ApiError';

export const listBloodRequests = asyncHandler(async (req: Request, res: Response) => {
  const { results, page, totalPages, total } = await bloodRequestService.list(req.query as Record<string, string>);
  sendResponse(res, 200, results, undefined, { page, totalPages, total });
});

export const getBloodRequestById = asyncHandler(async (req: Request, res: Response) => {
  const request = await bloodRequestService.getById(Number(req.params.id));
  sendResponse(res, 200, request);
});

export const createBloodRequest = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const request = await bloodRequestService.create(req.body, req.user);
  sendResponse(res, 201, request, 'Blood request created successfully.');
});

export const respondToRequest = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const request = await bloodRequestService.respond(Number(req.params.id), req.user);
  sendResponse(res, 200, request, 'Response recorded.');
});
