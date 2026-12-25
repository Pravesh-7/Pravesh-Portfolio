import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { submitContact } from '../controllers/contactController.js';
import { asyncHandler, validateRequest } from '../middleware/validateRequest.js';

const router = Router();

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'CONTACT_RATE_LIMIT',
      message: 'Too many messages sent from this IP. Please try again later.',
    },
  },
});

const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters.')
    .max(120, 'Full name cannot exceed 120 characters.'),
  email: z
    .string()
    .trim()
    .email('Please provide a valid email address.')
    .max(180, 'Email cannot exceed 180 characters.'),
  subject: z
    .string()
    .trim()
    .max(200, 'Subject cannot exceed 200 characters.')
    .optional()
    .default(''),
  message: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters.')
    .max(4000, 'Message cannot exceed 4000 characters.'),
});

router.post(
  '/',
  contactLimiter,
  validateRequest({ body: contactSchema }),
  asyncHandler(submitContact)
);

export default router;
