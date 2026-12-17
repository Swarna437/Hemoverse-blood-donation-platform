import type { Request, Response } from 'express';
import { asyncHandler } from '@/utils/asyncHandler';
import { sendResponse } from '@/utils/ApiResponse';
import { notificationService } from '@/services/notification.service';
import { ApiError } from '@/utils/ApiError';

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const notifications = await notificationService.listMine(req.user.id);
  sendResponse(res, 200, notifications);
});

export const markAsRead = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  const notification = await notificationService.markAsRead(Number(req.params.id), req.user.id);
  sendResponse(res, 200, notification);
});

export const markAllAsRead = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  await notificationService.markAllAsRead(req.user.id);
  sendResponse(res, 200, null, 'All notifications marked as read.');
});

export const deleteNotification = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw ApiError.unauthorized();
  await notificationService.remove(Number(req.params.id), req.user.id);
  sendResponse(res, 200, null, 'Notification deleted.');
});
