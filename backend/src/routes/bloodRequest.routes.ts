import { Router } from 'express';
import {
  listBloodRequests,
  getBloodRequestById,
  createBloodRequest,
  respondToRequest,
} from '@/controllers/bloodRequest.controller';
import { protect } from '@/middleware/auth.middleware';
import { validate } from '@/middleware/validate.middleware';
import { createBloodRequestSchema } from '@/validators/bloodRequest.validator';

const router = Router();

/**
 * @openapi
 * /blood-requests:
 *   get:
 *     summary: List blood requests
 *     tags: [Blood Requests]
 *     parameters:
 *       - in: query
 *         name: urgency
 *         schema: { type: string, enum: [Normal, Urgent, Critical, All] }
 *       - in: query
 *         name: bloodGroup
 *         schema: { type: string }
 *       - in: query
 *         name: status
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: List of blood requests
 *   post:
 *     summary: Create a blood request
 *     tags: [Blood Requests]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *     responses:
 *       201:
 *         description: Request created
 */
router.get('/', listBloodRequests);
router.post('/', protect, validate(createBloodRequestSchema), createBloodRequest);

/**
 * @openapi
 * /blood-requests/{id}:
 *   get:
 *     summary: Get a single blood request
 *     tags: [Blood Requests]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Blood request
 */
router.get('/:id', getBloodRequestById);

/**
 * @openapi
 * /blood-requests/{id}/respond:
 *   post:
 *     summary: Respond to a blood request as a donor
 *     tags: [Blood Requests]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Response recorded
 */
router.post('/:id/respond', protect, respondToRequest);

export default router;
