import type { RowDataPacket } from 'mysql2';
import type { BloodGroup, UserRole, UserStatus } from '@/types';

/** Raw shape of a row in the `users` table. */
export interface UserRow extends RowDataPacket {
  id: number;
  name: string;
  email: string;
  password: string;
  phone: string;
  date_of_birth: string;
  gender: 'Male' | 'Female' | 'Other';
  blood_group: BloodGroup;
  avatar_url: string | null;

  role: UserRole;
  verified: number; // MySQL TINYINT(1) — 0 or 1
  status: UserStatus;

  address: string;
  city: string;
  state: string;
  postal_code: string;

  is_donor: number;
  available: number;
  donation_count: number;
  last_donation: string | null;

  pref_available_for_donation: number;
  pref_emergency_notifications: number;
  pref_email_notifications: number;
  pref_sms_notifications: number;

  created_at: string;
  updated_at: string;
}

/**
 * Reshapes a flat SQL row into the nested { location, donorInfo, preferences }
 * structure the frontend's TypeScript types expect, with the password
 * stripped and booleans coerced from MySQL's 0/1.
 */
export function toPublicUser(row: UserRow) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    dateOfBirth: row.date_of_birth,
    gender: row.gender,
    bloodGroup: row.blood_group,
    avatarUrl: row.avatar_url ?? undefined,
    role: row.role,
    verified: !!row.verified,
    status: row.status,
    location: {
      address: row.address,
      city: row.city,
      state: row.state,
      postalCode: row.postal_code,
    },
    donorInfo: {
      isDonor: !!row.is_donor,
      available: !!row.available,
      donationCount: row.donation_count,
      lastDonation: row.last_donation,
    },
    preferences: {
      availableForDonation: !!row.pref_available_for_donation,
      emergencyNotifications: !!row.pref_emergency_notifications,
      emailNotifications: !!row.pref_email_notifications,
      smsNotifications: !!row.pref_sms_notifications,
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export type PublicUser = ReturnType<typeof toPublicUser>;

/** Lightweight shape used in donor search/profile responses. */
export function toPublicDonor(row: UserRow) {
  return {
    id: row.id,
    name: row.name,
    bloodGroup: row.blood_group,
    city: row.city,
    available: !!row.available,
    verified: !!row.verified,
    donationCount: row.donation_count,
    lastDonation: row.last_donation,
  };
}
