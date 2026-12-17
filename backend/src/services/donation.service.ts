import { donationRepository } from '@/repositories/donation.repository';
import { userRepository } from '@/repositories/user.repository';
import { toPublicDonation } from '@/repositories/types/donation.types';
import { ApiError } from '@/utils/ApiError';
import type { UserRow } from '@/repositories/types/user.types';
import type { DonationStatus } from '@/types';

interface CreateDonationInput {
  date: string;
  hospital: string;
  city: string;
  status?: DonationStatus;
}

export const donationService = {
  async listMine(donorId: number) {
    const rows = await donationRepository.listByDonor(donorId);
    return rows.map(toPublicDonation);
  },

  async create(input: CreateDonationInput, donor: UserRow) {
    const donation = await donationRepository.create({
      donorId: donor.id,
      date: input.date,
      hospital: input.hospital,
      city: input.city,
      bloodGroup: donor.blood_group,
      status: input.status || 'Scheduled',
    });

    if (donation.status === 'Completed') {
      await userRepository.incrementDonationCount(donor.id, donation.date);
    }

    return toPublicDonation(donation);
  },

  async complete(donationId: number, donor: UserRow) {
    const donation = await donationRepository.findOwnedByDonor(donationId, donor.id);
    if (!donation) throw ApiError.notFound('Donation not found.');

    const updated = await donationRepository.markCompleted(donationId);
    await userRepository.incrementDonationCount(donor.id, donation.date);

    return toPublicDonation(updated!);
  },
};
