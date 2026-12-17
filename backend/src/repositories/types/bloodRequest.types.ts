import type { RowDataPacket } from 'mysql2';
import type { BloodGroup, Urgency, RequestStatus } from '@/types';

export interface BloodRequestRow extends RowDataPacket {
  id: number;
  requester_id: number;
  requester_name: string;

  patient_name: string;
  blood_group: BloodGroup;
  units: number;
  urgency: Urgency;

  hospital_name: string;
  hospital_address: string;
  city: string;

  required_date: string;
  required_time: string;
  contact_number: string;
  additional_info: string | null;

  status: RequestStatus;
  created_at: string;
  updated_at: string;

  // Present only when the query joins in an aggregated responder count.
  responder_count?: number;
}

export function toPublicBloodRequest(row: BloodRequestRow) {
  return {
    id: row.id,
    requesterId: row.requester_id,
    requesterName: row.requester_name,
    patientName: row.patient_name,
    bloodGroup: row.blood_group,
    units: row.units,
    urgency: row.urgency,
    hospitalName: row.hospital_name,
    hospitalAddress: row.hospital_address,
    city: row.city,
    requiredDate: row.required_date,
    requiredTime: row.required_time,
    contactNumber: row.contact_number,
    additionalInfo: row.additional_info ?? '',
    status: row.status,
    responders: row.responder_count ?? 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface ResponderRow extends RowDataPacket {
  id: number;
  blood_request_id: number;
  donor_id: number;
  status: 'Offered' | 'Accepted' | 'Declined';
  responded_at: string;
}
