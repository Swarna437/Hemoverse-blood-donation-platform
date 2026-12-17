import { bloodRequestRepository } from '@/repositories/bloodRequest.repository';
import { notificationRepository } from '@/repositories/notification.repository';
import { toPublicBloodRequest } from '@/repositories/types/bloodRequest.types';
import { ApiError } from '@/utils/ApiError';
import { parsePagination } from '@/types';
import type { UserRow } from '@/repositories/types/user.types';
import type { CreateBloodRequestInput } from '@/validators/bloodRequest.validator';

export interface ListBloodRequestsParams {
  urgency?: string;
  bloodGroup?: string;
  status?: string;
  city?: string;
  page?: string;
  limit?: string;
}

export const bloodRequestService = {
  async list(params: ListBloodRequestsParams) {
    const { page, limit, skip } = parsePagination(params);

    const { rows, total } = await bloodRequestRepository.list({
      urgency: params.urgency,
      bloodGroup: params.bloodGroup,
      status: params.status,
      city: params.city,
      limit,
      offset: skip,
    });

    return {
      results: rows.map(toPublicBloodRequest),
      page,
      totalPages: Math.ceil(total / limit) || 1,
      total,
    };
  },

  async getById(id: number) {
    const request = await bloodRequestRepository.findById(id);
    if (!request) throw ApiError.notFound('Blood request not found.');
    return toPublicBloodRequest(request);
  },

  async create(input: CreateBloodRequestInput, requester: UserRow) {
    const created = await bloodRequestRepository.create({
      requesterId: requester.id,
      requesterName: requester.name,
      patientName: input.patientName,
      bloodGroup: input.bloodGroup,
      units: input.units,
      urgency: input.urgency,
      hospitalName: input.hospitalName,
      hospitalAddress: input.hospitalAddress,
      city: input.city,
      requiredDate: input.requiredDate.toISOString().slice(0, 10),
      requiredTime: input.requiredTime,
      contactNumber: input.contactNumber,
      additionalInfo: input.additionalInfo,
    });

    if (created.urgency === 'Critical' || created.urgency === 'Urgent') {
      const donorIds = await bloodRequestRepository.findCompatibleDonorsForAlert(created.blood_group, requester.id);

      if (donorIds.length) {
        await notificationRepository.createMany(
          donorIds.map((donorId) => ({
            userId: donorId,
            category: 'Emergency',
            icon: 'urgent',
            title: `${created.urgency} Blood Request`,
            message: `Someone nearby needs ${created.blood_group} blood at ${created.hospital_name}.`,
            relatedRequestId: created.id,
          }))
        );
      }
    }

    return toPublicBloodRequest(created);
  },

  async respond(id: number, donor: UserRow) {
    const request = await bloodRequestRepository.findById(id);
    if (!request) throw ApiError.notFound('Blood request not found.');

    const alreadyResponded = await bloodRequestRepository.hasResponded(id, donor.id);
    if (alreadyResponded) {
      throw ApiError.conflict('You have already responded to this request.');
    }

    await bloodRequestRepository.addResponder(id, donor.id);

    if (request.status === 'Open') {
      await bloodRequestRepository.setStatus(id, 'Matched');
    }

    await notificationRepository.create({
      userId: request.requester_id,
      category: 'Requests',
      icon: 'accepted',
      title: 'Donation Accepted',
      message: `${donor.name} responded to your blood request.`,
      relatedRequestId: request.id,
    });

    const updated = await bloodRequestRepository.findById(id);
    return toPublicBloodRequest(updated!);
  },
};
