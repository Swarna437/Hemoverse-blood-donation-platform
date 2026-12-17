import type { RowDataPacket } from 'mysql2';
import type { BloodGroup, DonationStatus } from '@/types';

export interface DonationRow extends RowDataPacket {
  id: number;
  donor_id: number;
  blood_request_id: number | null;

  date: string;
  blood_group: BloodGroup;
  hospital: string;
  city: string;
  status: DonationStatus;
  lives_helped: number;

  created_at: string;
  updated_at: string;
}

export function toPublicDonation(row: DonationRow) {
  return {
    id: row.id,
    donorId: row.donor_id,
    bloodRequestId: row.blood_request_id,
    date: row.date,
    bloodGroup: row.blood_group,
    hospital: row.hospital,
    city: row.city,
    status: row.status,
    livesHelped: row.lives_helped,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
