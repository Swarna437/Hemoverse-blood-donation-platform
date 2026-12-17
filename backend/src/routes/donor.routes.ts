import { Router } from 'express';
import { searchDonors, getDonorById, bloodGroupStats } from '@/controllers/donor.controller';

const router = Router();

/**
 * @openapi
 * /donors:
 *   get:
 *     summary: Search donors
 *     tags: [Donors]
 *     parameters:
 *       - in: query
 *         name: bloodGroup
 *         schema: { type: string }
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: availableOnly
 *         schema: { type: boolean }
 *       - in: query
 *         name: query
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: List of matching donors
 */
router.get('/', searchDonors);

/**
 * @openapi
 * /donors/stats/blood-groups:
 *   get:
 *     summary: Available donors and open requests per blood group
 *     tags: [Donors]
 *     responses:
 *       200:
 *         description: Blood group stats
 */
router.get('/stats/blood-groups', bloodGroupStats);

/**
 * @openapi
 * /donors/{id}:
 *   get:
 *     summary: Get a donor's public profile
 *     tags: [Donors]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Donor profile
 *       404:
 *         description: Donor not found
 */
router.get('/:id', getDonorById);

export default router;
