import { userRepository } from '@/repositories/user.repository';
import { bloodRequestRepository } from '@/repositories/bloodRequest.repository';
import { toPublicDonor } from '@/repositories/types/user.types';
import { ApiError } from '@/utils/ApiError';
import { BLOOD_GROUPS, parsePagination } from '@/types';

export interface DonorSearchParams {
  bloodGroup?: string;
  city?: string;
  availableOnly?: string;
  query?: string;
  page?: string;
  limit?: string;
}

export const donorService = {
  async search(params: DonorSearchParams) {
    const { page, limit, skip } = parsePagination(params);

    const { rows, total } = await userRepository.searchDonors({
      bloodGroup: params.bloodGroup,
      city: params.city,
      availableOnly: params.availableOnly === 'true',
      query: params.query,
      limit,
      offset: skip,
    });

    return {
      results: rows.map(toPublicDonor),
      page,
      totalPages: Math.ceil(total / limit) || 1,
      total,
    };
  },

  async getById(id: number) {
    const donor = await userRepository.findById(id);
    if (!donor) throw ApiError.notFound('Donor not found.');
    return toPublicDonor(donor);
  },

  async bloodGroupStats() {
    const [donorCounts, requestCounts] = await Promise.all([
      userRepository.bloodGroupDonorCounts(),
      bloodRequestRepository.openRequestCountsByBloodGroup(),
    ]);

    return BLOOD_GROUPS.map((group) => ({
      group,
      availableDonors: donorCounts[group] || 0,
      activeRequests: requestCounts[group] || 0,
    }));
  },
};
