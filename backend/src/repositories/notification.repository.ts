import { pool } from '@/config/database';
import type { ResultSetHeader } from 'mysql2';
import type { NotificationRow, NotificationCategory, NotificationIcon } from '@/repositories/types/notification.types';

export interface CreateNotificationInput {
  userId: number;
  category: NotificationCategory;
  icon: NotificationIcon;
  title: string;
  message: string;
  relatedRequestId?: number | null;
}

export const notificationRepository = {
  async listByUser(userId: number): Promise<NotificationRow[]> {
    const [rows] = await pool.query<NotificationRow[]>(
      'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
      [userId]
    );
    return rows;
  },

  async findOwnedByUser(id: number, userId: number): Promise<NotificationRow | null> {
    const [rows] = await pool.query<NotificationRow[]>(
      'SELECT * FROM notifications WHERE id = ? AND user_id = ? LIMIT 1',
      [id, userId]
    );
    return rows[0] ?? null;
  },

  async create(input: CreateNotificationInput): Promise<void> {
    await pool.query<ResultSetHeader>(
      `INSERT INTO notifications (user_id, category, icon, title, message, related_request_id)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [input.userId, input.category, input.icon, input.title, input.message, input.relatedRequestId || null]
    );
  },

  async createMany(inputs: CreateNotificationInput[]): Promise<void> {
    if (!inputs.length) return;
    const values = inputs.map((i) => [i.userId, i.category, i.icon, i.title, i.message, i.relatedRequestId || null]);
    await pool.query(
      `INSERT INTO notifications (user_id, category, icon, title, message, related_request_id) VALUES ?`,
      [values]
    );
  },

  async markAsRead(id: number, userId: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return result.affectedRows > 0;
  },

  async markAllAsRead(userId: number): Promise<void> {
    await pool.query('UPDATE notifications SET is_read = 1 WHERE user_id = ? AND is_read = 0', [userId]);
  },

  async remove(id: number, userId: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>('DELETE FROM notifications WHERE id = ? AND user_id = ?', [
      id,
      userId,
    ]);
    return result.affectedRows > 0;
  },
};
