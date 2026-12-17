import { z } from 'zod';
import { BLOOD_GROUPS } from '@/types';

export const registerSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().min(7, 'Enter a valid phone number'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  bloodGroup: z.enum(BLOOD_GROUPS),
  dateOfBirth: z.coerce.date(),
  gender: z.enum(['Male', 'Female', 'Other']),
  address: z.string().optional().default(''),
  city: z.string().min(1, 'City is required'),
  state: z.string().optional().default(''),
  postalCode: z.string().optional().default(''),
  willingToDonate: z.boolean().optional().default(true),
});

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
