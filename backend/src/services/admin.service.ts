import { userRepository } from '@/repositories/user.repository';
import { bloodRequestRepository } from '@/repositories/bloodRequest.repository';
import { donationRepository } from '@/repositories/donation.repository';
import { toPublicUser } from '@/repositories/types/user.types';
import { toPublicBloodRequest } from '@/repositories/types/bloodRequest.types';
import { ApiError } from '@/utils/ApiError';
import { parsePagination, RequestStatus, UserStatus } from '@/types';

interface ListUsersParams {
  query?: string;
  status?: string;
  role?: string;
  bloodGroup?: string;
  page?: string;
  limit?: string;
}

export const adminService = {
  async getStats() {
    const [totalUsers, totalDonors, activeRequests, emergencyRequests, completedDonations] = await Promise.all([
      userRepository.countAll(),
      userRepository.countDonors(),
      bloodRequestRepository.countActive(),
      bloodRequestRepository.countEmergency(),
      donationRepository.countCompleted(),
    ]);

    return { totalUsers, totalDonors, activeRequests, emergencyRequests, completedDonations };
  },

  async monthlyDonations() {
    return donationRepository.monthlyCompletedCounts(6);
  },

  async listUsers(params: ListUsersParams) {
    const { page, limit, skip } = parsePagination(params, 10);

    const { rows, total } = await userRepository.listUsers({
      query: params.query,
      status: params.status,
      role: params.role,
      bloodGroup: params.bloodGroup,
      limit,
      offset: skip,
    });

    return {
      results: rows.map(toPublicUser),
      page,
      totalPages: Math.ceil(total / limit) || 1,
      total,
    };
  },

  async verifyUser(id: number) {
    const user = await userRepository.setVerified(id, true);
    if (!user) throw ApiError.notFound('User not found.');
    return toPublicUser(user);
  },

  async setUserStatus(id: number, status: UserStatus) {
    const user = await userRepository.setStatus(id, status);
    if (!user) throw ApiError.notFound('User not found.');
    return toPublicUser(user);
  },

  async deleteUser(id: number) {
    const removed = await userRepository.remove(id);
    if (!removed) throw ApiError.notFound('User not found.');
  },

  async setRequestStatus(id: number, status: RequestStatus) {
    const request = await bloodRequestRepository.setStatus(id, status);
    if (!request) throw ApiError.notFound('Blood request not found.');
    return toPublicBloodRequest(request);
  },
};
