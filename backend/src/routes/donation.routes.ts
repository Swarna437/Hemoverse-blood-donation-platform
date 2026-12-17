import { Router } from 'express';
import { myDonations, createDonation, completeDonation } from '@/controllers/donation.controller';
import { protect } from '@/middleware/auth.middleware';

const router = Router();

router.use(protect);

/**
 * @openapi
 * /donations/mine:
 *   get:
 *     summary: Get the current user's donation history
 *     tags: [Donations]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Donation history
 */
router.get('/mine', myDonations);

/**
 * @openapi
 * /donations:
 *   post:
 *     summary: Schedule or log a donation
 *     tags: [Donations]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       201:
 *         description: Donation created
 */
router.post('/', createDonation);

router.patch('/:id/complete', completeDonation);

export default router;
