import bcrypt from 'bcryptjs';
import { userRepository } from '@/repositories/user.repository';
import { toPublicUser } from '@/repositories/types/user.types';
import { ApiError } from '@/utils/ApiError';
import { generateToken } from '@/utils/generateToken';
import type { RegisterInput, LoginInput } from '@/validators/auth.validator';

export const authService = {
  async register(input: RegisterInput) {
    const existing = await userRepository.findByEmail(input.email);
    if (existing) {
      throw ApiError.conflict('An account with this email already exists.');
    }

    const hashedPassword = await bcrypt.hash(input.password, 10);

    const user = await userRepository.create({
      name: input.fullName,
      email: input.email,
      password: hashedPassword,
      phone: input.phone,
      dateOfBirth: input.dateOfBirth.toISOString().slice(0, 10),
      gender: input.gender,
      bloodGroup: input.bloodGroup,
      address: input.address,
      city: input.city,
      state: input.state,
      postalCode: input.postalCode,
      isDonor: input.willingToDonate,
      available: input.willingToDonate,
    });

    return {
      user: toPublicUser(user),
      token: generateToken({ id: String(user.id), role: user.role }),
    };
  },

  async login(input: LoginInput) {
    const user = await userRepository.findByEmail(input.email);
    if (!user || !(await bcrypt.compare(input.password, user.password))) {
      throw ApiError.unauthorized('Invalid email or password.');
    }
    if (user.status === 'Blocked') {
      throw ApiError.forbidden('This account has been blocked. Contact support.');
    }

    return {
      user: toPublicUser(user),
      token: generateToken({ id: String(user.id), role: user.role }),
    };
  },
};
