import { Router } from 'express';
import authRoutes from '@/routes/auth.routes';
import userRoutes from '@/routes/user.routes';
import donorRoutes from '@/routes/donor.routes';
import bloodRequestRoutes from '@/routes/bloodRequest.routes';
import donationRoutes from '@/routes/donation.routes';
import notificationRoutes from '@/routes/notification.routes';
import adminRoutes from '@/routes/admin.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/donors', donorRoutes);
router.use('/blood-requests', bloodRequestRoutes);
router.use('/donations', donationRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);

export default router;
