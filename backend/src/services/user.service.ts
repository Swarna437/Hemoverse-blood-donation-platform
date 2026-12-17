import { userRepository, type UpdateProfileInput } from '@/repositories/user.repository';
import { toPublicUser } from '@/repositories/types/user.types';
import { ApiError } from '@/utils/ApiError';

export const userService = {
  async updateProfile(userId: number, input: UpdateProfileInput) {
    const updated = await userRepository.updateProfile(userId, input);
    if (!updated) throw ApiError.notFound('User not found.');
    return toPublicUser(updated);
  },
};
