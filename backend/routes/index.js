import { Router } from 'express';
import adminRoutes from './adminRoutes.js';
import authRoutes from './authRoutes.js';
import contactRoutes from './contactRoutes.js';
import healthRoutes from './healthRoutes.js';
import portfolioRoutes from './portfolioRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/contact', contactRoutes);
router.use('/admin', adminRoutes);
router.use('/', portfolioRoutes);

export default router;
