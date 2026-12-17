import type { RowDataPacket } from 'mysql2';

export type NotificationCategory = 'Requests' | 'Donations' | 'System' | 'Emergency';
export type NotificationIcon = 'urgent' | 'accepted' | 'completed' | 'system' | 'info';

export interface NotificationRow extends RowDataPacket {
  id: number;
  user_id: number;
  category: NotificationCategory;
  icon: NotificationIcon;
  title: string;
  message: string;
  is_read: number;
  related_request_id: number | null;
  created_at: string;
}

export function toPublicNotification(row: NotificationRow) {
  return {
    id: row.id,
    userId: row.user_id,
    category: row.category,
    icon: row.icon,
    title: row.title,
    message: row.message,
    read: !!row.is_read,
    relatedRequestId: row.related_request_id,
    createdAt: row.created_at,
  };
}
