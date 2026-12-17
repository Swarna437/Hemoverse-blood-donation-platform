import { pool } from '@/config/database';
import type { UserRow } from '@/repositories/types/user.types';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import type { BloodGroup, UserStatus } from '@/types';

interface CountRow extends RowDataPacket {
  total: number;
}

interface GroupCountRow extends RowDataPacket {
  blood_group: string;
  total: number;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string; // already hashed
  phone: string;
  dateOfBirth: string;
  gender: 'Male' | 'Female' | 'Other';
  bloodGroup: BloodGroup;
  role?: 'donor' | 'admin';
  address?: string;
  city: string;
  state?: string;
  postalCode?: string;
  isDonor?: boolean;
  available?: boolean;
}

export interface SearchDonorsFilter {
  bloodGroup?: string;
  city?: string;
  availableOnly?: boolean;
  query?: string;
  limit: number;
  offset: number;
}

export interface ListUsersFilter {
  query?: string;
  status?: string;
  role?: string;
  bloodGroup?: string;
  limit: number;
  offset: number;
}

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  gender?: 'Male' | 'Female' | 'Other';
  dateOfBirth?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  availableForDonation?: boolean;
  emergencyNotifications?: boolean;
  emailNotifications?: boolean;
  smsNotifications?: boolean;
}

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

export const userRepository = {
  async findByEmail(email: string): Promise<UserRow | null> {
    const [rows] = await pool.query<UserRow[]>('SELECT * FROM users WHERE email = ? LIMIT 1', [
      email.toLowerCase(),
    ]);
    return rows[0] ?? null;
  },

  async findById(id: number): Promise<UserRow | null> {
    const [rows] = await pool.query<UserRow[]>('SELECT * FROM users WHERE id = ? LIMIT 1', [id]);
    return rows[0] ?? null;
  },

  async create(input: CreateUserInput): Promise<UserRow> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO users
        (name, email, password, phone, date_of_birth, gender, blood_group, role,
         address, city, state, postal_code, is_donor, available)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.name,
        input.email.toLowerCase(),
        input.password,
        input.phone,
        input.dateOfBirth,
        input.gender,
        input.bloodGroup,
        input.role || 'donor',
        input.address || '',
        input.city,
        input.state || '',
        input.postalCode || '',
        input.isDonor !== false ? 1 : 0,
        input.available !== false ? 1 : 0,
      ]
    );
    const created = await this.findById(result.insertId);
    if (!created) throw new Error('Failed to load newly created user.');
    return created;
  },

  async searchDonors(filter: SearchDonorsFilter): Promise<{ rows: UserRow[]; total: number }> {
    const where: string[] = ['is_donor = 1'];
    const params: unknown[] = [];

    if (filter.bloodGroup && filter.bloodGroup !== 'All') {
      where.push('blood_group = ?');
      params.push(filter.bloodGroup);
    }
    if (filter.city) {
      where.push('city LIKE ?');
      params.push(`%${filter.city}%`);
    }
    if (filter.availableOnly) {
      where.push('available = 1');
    }
    if (filter.query) {
      where.push('(name LIKE ? OR city LIKE ?)');
      params.push(`%${filter.query}%`, `%${filter.query}%`);
    }

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [countRows] = await pool.query<CountRow[]>(`SELECT COUNT(*) as total FROM users ${whereClause}`, params);
    const total = countRows[0]?.total ?? 0;

    const [rows] = await pool.query<UserRow[]>(
      `SELECT * FROM users ${whereClause} ORDER BY available DESC, created_at DESC LIMIT ? OFFSET ?`,
      [...params, filter.limit, filter.offset]
    );

    return { rows, total };
  },

  async listUsers(filter: ListUsersFilter): Promise<{ rows: UserRow[]; total: number }> {
    const where: string[] = [];
    const params: unknown[] = [];

    if (filter.status) {
      where.push('status = ?');
      params.push(filter.status);
    }
    if (filter.role) {
      where.push('role = ?');
      params.push(filter.role);
    }
    if (filter.bloodGroup && filter.bloodGroup !== 'All') {
      where.push('blood_group = ?');
      params.push(filter.bloodGroup);
    }
    if (filter.query) {
      where.push('(name LIKE ? OR email LIKE ?)');
      params.push(`%${filter.query}%`, `%${filter.query}%`);
    }

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [countRows] = await pool.query<CountRow[]>(`SELECT COUNT(*) as total FROM users ${whereClause}`, params);
    const total = countRows[0]?.total ?? 0;

    const [rows] = await pool.query<UserRow[]>(
      `SELECT * FROM users ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, filter.limit, filter.offset]
    );

    return { rows, total };
  },

  async updateProfile(id: number, input: UpdateProfileInput): Promise<UserRow> {
    if (input.dateOfBirth !== undefined && !ISO_DATE_REGEX.test(input.dateOfBirth)) {
      throw new Error('dateOfBirth must be in YYYY-MM-DD format.');
    }

    const fieldMap: Record<string, unknown> = {};
    if (input.name !== undefined) fieldMap.name = input.name;
    if (input.phone !== undefined) fieldMap.phone = input.phone;
    if (input.gender !== undefined) fieldMap.gender = input.gender;
    if (input.dateOfBirth !== undefined) fieldMap.date_of_birth = input.dateOfBirth;
    if (input.address !== undefined) fieldMap.address = input.address;
    if (input.city !== undefined) fieldMap.city = input.city;
    if (input.state !== undefined) fieldMap.state = input.state;
    if (input.postalCode !== undefined) fieldMap.postal_code = input.postalCode;
    if (input.availableForDonation !== undefined) {
      fieldMap.pref_available_for_donation = input.availableForDonation ? 1 : 0;
      fieldMap.available = input.availableForDonation ? 1 : 0;
    }
    if (input.emergencyNotifications !== undefined) {
      fieldMap.pref_emergency_notifications = input.emergencyNotifications ? 1 : 0;
    }
    if (input.emailNotifications !== undefined) {
      fieldMap.pref_email_notifications = input.emailNotifications ? 1 : 0;
    }
    if (input.smsNotifications !== undefined) {
      fieldMap.pref_sms_notifications = input.smsNotifications ? 1 : 0;
    }

    const keys = Object.keys(fieldMap);
    if (keys.length > 0) {
      const setClause = keys.map((k) => `${k} = ?`).join(', ');
      await pool.query(`UPDATE users SET ${setClause} WHERE id = ?`, [...Object.values(fieldMap), id]);
    }

    const updated = await this.findById(id);
    if (!updated) throw new Error('User not found after update.');
    return updated;
  },

  async setVerified(id: number, verified: boolean): Promise<UserRow | null> {
    await pool.query('UPDATE users SET verified = ? WHERE id = ?', [verified ? 1 : 0, id]);
    return this.findById(id);
  },

  async setStatus(id: number, status: UserStatus): Promise<UserRow | null> {
    await pool.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
    return this.findById(id);
  },

  async remove(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>('DELETE FROM users WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  async bloodGroupDonorCounts(): Promise<Record<string, number>> {
    const [rows] = await pool.query<GroupCountRow[]>(
      `SELECT blood_group, COUNT(*) as total FROM users WHERE is_donor = 1 AND available = 1 GROUP BY blood_group`
    );
    return Object.fromEntries(rows.map((r) => [r.blood_group, Number(r.total)]));
  },

  async incrementDonationCount(id: number, lastDonationDate: string): Promise<void> {
    await pool.query('UPDATE users SET donation_count = donation_count + 1, last_donation = ? WHERE id = ?', [
      lastDonationDate,
      id,
    ]);
  },

  async countAll(): Promise<number> {
    const [rows] = await pool.query<CountRow[]>('SELECT COUNT(*) as total FROM users');
    return rows[0]?.total ?? 0;
  },

  async countDonors(): Promise<number> {
    const [rows] = await pool.query<CountRow[]>('SELECT COUNT(*) as total FROM users WHERE is_donor = 1');
    return rows[0]?.total ?? 0;
  },
};