import { pool } from '@/config/database';
import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import type { BloodRequestRow, ResponderRow } from '@/repositories/types/bloodRequest.types';
import type { BloodGroup, Urgency, RequestStatus } from '@/types';

interface CountRow extends RowDataPacket {
  total: number;
}

interface GroupCountRow extends RowDataPacket {
  blood_group: string;
  total: number;
}

export interface CreateBloodRequestInput {
  requesterId: number;
  requesterName: string;
  patientName: string;
  bloodGroup: BloodGroup;
  units: number;
  urgency: Urgency;
  hospitalName: string;
  hospitalAddress: string;
  city: string;
  requiredDate: string;
  requiredTime: string;
  contactNumber: string;
  additionalInfo?: string;
}

export interface ListBloodRequestsFilter {
  urgency?: string;
  bloodGroup?: string;
  status?: string;
  city?: string;
  limit: number;
  offset: number;
}

// Fields the request list/detail endpoints select, with a subquery for the
// responder count so the frontend's `responders: number` field is populated
// without a separate round trip.
const SELECT_WITH_RESPONDER_COUNT = `
  SELECT br.*,
    (SELECT COUNT(*) FROM blood_request_responders r WHERE r.blood_request_id = br.id) AS responder_count
  FROM blood_requests br
`;

export const bloodRequestRepository = {
  async list(filter: ListBloodRequestsFilter): Promise<{ rows: BloodRequestRow[]; total: number }> {
    const where: string[] = [];
    const params: unknown[] = [];

    if (filter.urgency && filter.urgency !== 'All') {
      where.push('br.urgency = ?');
      params.push(filter.urgency);
    }
    if (filter.bloodGroup && filter.bloodGroup !== 'All') {
      where.push('br.blood_group = ?');
      params.push(filter.bloodGroup);
    }
    if (filter.status) {
      where.push('br.status = ?');
      params.push(filter.status);
    }
    if (filter.city) {
      where.push('br.city LIKE ?');
      params.push(`%${filter.city}%`);
    }

    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [countRows] = await pool.query<CountRow[]>(
      `SELECT COUNT(*) as total FROM blood_requests br ${whereClause}`,
      params
    );
    const total = countRows[0]?.total ?? 0;

    const [rows] = await pool.query<BloodRequestRow[]>(
      `${SELECT_WITH_RESPONDER_COUNT} ${whereClause}
       ORDER BY FIELD(br.urgency, 'Critical', 'Urgent', 'Normal'), br.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, filter.limit, filter.offset]
    );

    return { rows, total };
  },

  async findById(id: number): Promise<BloodRequestRow | null> {
    const [rows] = await pool.query<BloodRequestRow[]>(`${SELECT_WITH_RESPONDER_COUNT} WHERE br.id = ? LIMIT 1`, [
      id,
    ]);
    return rows[0] ?? null;
  },

  async create(input: CreateBloodRequestInput): Promise<BloodRequestRow> {
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO blood_requests
        (requester_id, requester_name, patient_name, blood_group, units, urgency,
         hospital_name, hospital_address, city, required_date, required_time,
         contact_number, additional_info)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.requesterId,
        input.requesterName,
        input.patientName,
        input.bloodGroup,
        input.units,
        input.urgency,
        input.hospitalName,
        input.hospitalAddress,
        input.city,
        input.requiredDate,
        input.requiredTime,
        input.contactNumber,
        input.additionalInfo || null,
      ]
    );

    const created = await this.findById(result.insertId);
    if (!created) throw new Error('Failed to load newly created blood request.');
    return created;
  },

  async setStatus(id: number, status: RequestStatus): Promise<BloodRequestRow | null> {
    await pool.query('UPDATE blood_requests SET status = ? WHERE id = ?', [status, id]);
    return this.findById(id);
  },

  async hasResponded(requestId: number, donorId: number): Promise<boolean> {
    const [rows] = await pool.query<ResponderRow[]>(
      'SELECT id FROM blood_request_responders WHERE blood_request_id = ? AND donor_id = ? LIMIT 1',
      [requestId, donorId]
    );
    return rows.length > 0;
  },

  async addResponder(requestId: number, donorId: number): Promise<void> {
    await pool.query(
      'INSERT INTO blood_request_responders (blood_request_id, donor_id, status) VALUES (?, ?, ?)',
      [requestId, donorId, 'Offered']
    );
  },

  /** Donors matching a blood group who are available and want emergency alerts, excluding one user. */
  async findCompatibleDonorsForAlert(bloodGroup: BloodGroup, excludeUserId: number): Promise<number[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id FROM users
       WHERE blood_group = ? AND is_donor = 1 AND available = 1
         AND pref_emergency_notifications = 1 AND id != ?`,
      [bloodGroup, excludeUserId]
    );
    return rows.map((r) => r.id as number);
  },

  async openRequestCountsByBloodGroup(): Promise<Record<string, number>> {
    const [rows] = await pool.query<GroupCountRow[]>(
      `SELECT blood_group, COUNT(*) as total FROM blood_requests WHERE status = 'Open' GROUP BY blood_group`
    );
    return Object.fromEntries(rows.map((r) => [r.blood_group, Number(r.total)]));
  },

  async countActive(): Promise<number> {
    const [rows] = await pool.query<CountRow[]>(
      `SELECT COUNT(*) as total FROM blood_requests WHERE status IN ('Open','Matched')`
    );
    return rows[0]?.total ?? 0;
  },

  async countEmergency(): Promise<number> {
    const [rows] = await pool.query<CountRow[]>(
      `SELECT COUNT(*) as total FROM blood_requests WHERE urgency = 'Critical' AND status IN ('Open','Matched')`
    );
    return rows[0]?.total ?? 0;
  },
};
