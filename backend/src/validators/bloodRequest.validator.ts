import { z } from 'zod';
import { BLOOD_GROUPS } from '@/types';

export const createBloodRequestSchema = z.object({
  patientName: z.string().min(2, 'Patient name is required'),
  bloodGroup: z.enum(BLOOD_GROUPS),
  units: z.coerce.number().int().min(1, 'At least 1 unit is required'),
  urgency: z.enum(['Normal', 'Urgent', 'Critical']).default('Normal'),
  hospitalName: z.string().min(2, 'Hospital name is required'),
  hospitalAddress: z.string().min(2, 'Hospital address is required'),
  city: z.string().min(1, 'City is required'),
  requiredDate: z.coerce.date(),
  requiredTime: z.string().min(1, 'Required time is required'),
  contactNumber: z.string().min(7, 'Enter a valid contact number'),
  additionalInfo: z.string().optional().default(''),
});

export const listBloodRequestsQuerySchema = z.object({
  urgency: z.enum(['Normal', 'Urgent', 'Critical', 'All']).optional(),
  bloodGroup: z.enum([...BLOOD_GROUPS, 'All']).optional(),
  status: z.enum(['Open', 'Matched', 'Fulfilled', 'Cancelled', 'Expired']).optional(),
  city: z.string().optional(),
  page: z.string().optional(),
  limit: z.string().optional(),
});

export type CreateBloodRequestInput = z.infer<typeof createBloodRequestSchema>;
