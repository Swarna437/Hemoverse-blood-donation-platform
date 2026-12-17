export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;
export type BloodGroup = (typeof BLOOD_GROUPS)[number];

export type Urgency = 'Normal' | 'Urgent' | 'Critical';
export type RequestStatus = 'Open' | 'Matched' | 'Fulfilled' | 'Cancelled' | 'Expired';
export type DonationStatus = 'Completed' | 'Scheduled' | 'Cancelled';
export type UserRole = 'donor' | 'admin';
export type UserStatus = 'Active' | 'Blocked';

export interface PaginationQuery {
  page?: string;
  limit?: string;
}

export function parsePagination(query: PaginationQuery, defaultLimit = 20, maxLimit = 50) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(maxLimit, Math.max(1, Number(query.limit) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit };
}
