import { notificationRepository } from '@/repositories/notification.repository';
import { toPublicNotification } from '@/repositories/types/notification.types';
import { ApiError } from '@/utils/ApiError';

export const notificationService = {
  async listMine(userId: number) {
    const rows = await notificationRepository.listByUser(userId);
    return rows.map(toPublicNotification);
  },

  async markAsRead(id: number, userId: number) {
    const updated = await notificationRepository.markAsRead(id, userId);
    if (!updated) throw ApiError.notFound('Notification not found.');
    const row = await notificationRepository.findOwnedByUser(id, userId);
    return toPublicNotification(row!);
  },

  async markAllAsRead(userId: number) {
    await notificationRepository.markAllAsRead(userId);
  },

  async remove(id: number, userId: number) {
    const removed = await notificationRepository.remove(id, userId);
    if (!removed) throw ApiError.notFound('Notification not found.');
  },
};
