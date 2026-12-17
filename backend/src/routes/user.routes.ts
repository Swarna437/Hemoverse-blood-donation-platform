import { Router } from 'express';
import { getProfile, updateProfile } from '@/controllers/user.controller';
import { protect } from '@/middleware/auth.middleware';

const router = Router();

router.use(protect);

/**
 * @openapi
 * /users/me:
 *   get:
 *     summary: Get the current user's full profile
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Profile
 *   put:
 *     summary: Update the current user's profile
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Updated profile
 */
router.get('/me', getProfile);
router.put('/me', updateProfile);

export default router;
