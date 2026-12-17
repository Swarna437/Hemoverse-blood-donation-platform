import type { Request, Response } from 'express';
import { asyncHandler } from '@/utils/asyncHandler';
import { sendResponse } from '@/utils/ApiResponse';
import { adminService } from '@/services/admin.service';

export const getStats = asyncHandler(async (_req: Request, res: Response) => {
  const stats = await adminService.getStats();
  sendResponse(res, 200, stats);
});

export const monthlyDonations = asyncHandler(async (_req: Request, res: Response) => {
  const data = await adminService.monthlyDonations();
  sendResponse(res, 200, data);
});

export const listUsers = asyncHandler(async (req: Request, res: Response) => {
  const { results, page, totalPages, total } = await adminService.listUsers(req.query as Record<string, string>);
  sendResponse(res, 200, results, undefined, { page, totalPages, total });
});

export const verifyUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await adminService.verifyUser(Number(req.params.id));
  sendResponse(res, 200, user, 'Donor verified.');
});

export const setUserStatus = asyncHandler(async (req: Request, res: Response) => {
  const user = await adminService.setUserStatus(Number(req.params.id), req.body.status);
  sendResponse(res, 200, user, 'User status updated.');
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  await adminService.deleteUser(Number(req.params.id));
  sendResponse(res, 200, null, 'User deleted.');
});

export const setRequestStatus = asyncHandler(async (req: Request, res: Response) => {
  const request = await adminService.setRequestStatus(Number(req.params.id), req.body.status);
  sendResponse(res, 200, request, 'Request status updated.');
});
