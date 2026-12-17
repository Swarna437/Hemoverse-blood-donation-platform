import { pool } from '@/config/database';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import type { DonationRow } from '@/repositories/types/donation.types';
import type { BloodGroup, DonationStatus } from '@/types';

interface CountRow extends RowDataPacket {
  total: number;
}

interface MonthlyRow extends RowDataPacket {
  month_num: number;
  total: number;
}

export interface CreateDonationInput {
  donorId: number;
  bloodRequestId?: number | null;
  date: string;
  bloodGroup: BloodGroup;
  hospital: string;
  city: string;
  status?: DonationStatus;
}

export const donationRepository = {
  async listByDonor(donorId: number): Promise<DonationRow[]> {
    const [rows] = await pool.query<DonationRow[]>('SELECT * FROM donations WHERE donor_id = ? ORDER BY date DESC', [
      donorId,
    ]);
    return rows;
  },

  async findById(id: number): Promise<DonationRow | null> {
    const [rows] = await pool.query<DonationRow[]>('SELECT * FROM donations WHERE id = ? LIMIT 1', [id]);
    return rows[0] ?? null;
  },

  async findOwnedByDonor(id: number, donorId: number): Promise<DonationRow | null> {
    const [rows] = await pool.query<DonationRow[]>('SELECT * FROM donations WHERE id = ? AND donor_id = ? LIMIT 1', [
      id,
      donorId,
    ]);
    return rows[0] ?? null;
  },

  async create(input: CreateDonationInput): Promise<DonationRow> {
    const status = input.status || 'Scheduled';
    const livesHelped = status === 'Completed' ? 3 : 0;

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO donations (donor_id, blood_request_id, date, blood_group, hospital, city, status, lives_helped)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [input.donorId, input.bloodRequestId || null, input.date, input.bloodGroup, input.hospital, input.city, status, livesHelped]
    );

    const created = await this.findById(result.insertId);
    if (!created) throw new Error('Failed to load newly created donation.');
    return created;
  },

  async markCompleted(id: number): Promise<DonationRow | null> {
    await pool.query('UPDATE donations SET status = ?, lives_helped = ? WHERE id = ?', ['Completed', 3, id]);
    return this.findById(id);
  },

  async countCompleted(): Promise<number> {
    const [rows] = await pool.query<CountRow[]>("SELECT COUNT(*) as total FROM donations WHERE status = 'Completed'");
    return rows[0]?.total ?? 0;
  },

  /** Completed donations grouped by month for the last N months (for the admin trend chart). */
  async monthlyCompletedCounts(months = 6): Promise<{ month: string; donations: number }[]> {
    const [rows] = await pool.query<MonthlyRow[]>(
      `SELECT MONTH(date) as month_num, COUNT(*) as total
       FROM donations
       WHERE status = 'Completed' AND date >= DATE_SUB(CURDATE(), INTERVAL ? MONTH)
       GROUP BY MONTH(date), YEAR(date)
       ORDER BY YEAR(date), MONTH(date)`,
      [months]
    );

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return rows.map((r) => ({ month: monthNames[r.month_num - 1], donations: Number(r.total) }));
  },
};
