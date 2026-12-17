import { Router } from 'express';
import {
  getStats,
  monthlyDonations,
  listUsers,
  verifyUser,
  setUserStatus,
  deleteUser,
  setRequestStatus,
} from '@/controllers/admin.controller';
import { protect, requireRole } from '@/middleware/auth.middleware';

const router = Router();

router.use(protect, requireRole('admin'));

/**
 * @openapi
 * /admin/stats:
 *   get:
 *     summary: Platform-wide summary statistics
 *     tags: [Admin]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Stats
 */
router.get('/stats', getStats);
router.get('/stats/monthly-donations', monthlyDonations);

router.get('/users', listUsers);
router.patch('/users/:id/verify', verifyUser);
router.patch('/users/:id/status', setUserStatus);
router.delete('/users/:id', deleteUser);

router.patch('/blood-requests/:id/status', setRequestStatus);

export default router;
