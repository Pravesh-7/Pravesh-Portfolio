import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { getChallenge, login, me } from '../controllers/authController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { asyncHandler, validateRequest } from '../middleware/validateRequest.js';

const router = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_LOGIN_ATTEMPTS',
      message: 'Too many authentication attempts. Please wait a few minutes and try again.',
    },
  },
});

const challengeLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_CHALLENGE_REQUESTS',
      message: 'Too many verification requests. Please wait a minute and retry.',
    },
  },
});

const loginSchema = z.object({
  email: z.string().trim().email('Please provide a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  challengeToken: z.string().min(10, 'Security verification token is required.'),
  additionAnswer: z.string().trim().min(1, 'Please enter the sum of the two numbers.'),
  website: z.string().optional().default(''),
});

router.get('/challenge', challengeLimiter, asyncHandler(getChallenge));

router.post(
  '/login',
  authLimiter,
  validateRequest({ body: loginSchema }),
  asyncHandler(login)
);

router.get('/me', requireAdmin, asyncHandler(me));

export default router;
