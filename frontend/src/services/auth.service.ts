import type { User } from '../types';
import api, { mockDelay } from './api';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  bloodGroup: string;
  dateOfBirth: string;
  gender: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  willingToDonate: boolean;
}

interface UpdateProfilePayload {
  name?: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: string;
  bloodGroup?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
}

interface ApiEnvelope<T> {
  success: boolean;
  data: T;
}

/**
 * Mock auth service. Replace the bodies of these functions with real calls,
 * e.g. `return api.post('/auth/login', payload).then(res => res.data)`
 * once a Node.js backend is available.
 */
export const authService = {
  async login(payload: LoginPayload): Promise<{ data: any; user: User; token: string }> {
    if (!payload.email || !payload.password) {
      throw new Error('Email and password are required.');
    }
    return api.post('/auth/login', payload).then(res => res.data.data)
  },

  async register(_payload: RegisterPayload): Promise<{ data: any; user: User; token: string }> {
    return api.post('/auth/register', _payload).then(res => res.data)
  },

  async logout(): Promise<void> {
    localStorage.removeItem('lifedrop_token');
    return mockDelay(undefined, 200);
  },

  async me(): Promise<User> {
    const res = await api.get<ApiEnvelope<User>>('/auth/me');
    return res.data.data;
  },

  async update(payload: UpdateProfilePayload): Promise<User> {
  return api.put('/users/me', payload).then(res => res.data.data);
},
};
