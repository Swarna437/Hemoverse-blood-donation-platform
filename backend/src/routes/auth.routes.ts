import { Router } from 'express';
import { register, login, me, logout } from '@/controllers/auth.controller';
import { protect } from '@/middleware/auth.middleware';
import { authLimiter } from '@/middleware/rateLimiter';
import { validate } from '@/middleware/validate.middleware';
import { registerSchema, loginSchema } from '@/validators/auth.validator';

const router = Router();

router.use(authLimiter);

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Register a new donor account
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *     responses:
 *       201:
 *         description: Account created
 */
router.post('/register', validate(registerSchema), register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Log in with email and password
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *     responses:
 *       200:
 *         description: Logged in, returns user + JWT token
 */
router.post('/login', validate(loginSchema), login);

/**
 * @openapi
 * /auth/me:
 *   get:
 *     summary: Get the currently authenticated user
 *     tags: [Auth]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Current user
 */
router.get('/me', protect, me);

router.post('/logout', protect, logout);

export default router;
