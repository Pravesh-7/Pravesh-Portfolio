import { Router } from 'express';
import adminRoutes from './adminRoutes.js';
import authRoutes from './authRoutes.js';
import contactRoutes from './contactRoutes.js';
import healthRoutes from './healthRoutes.js';
import portfolioRoutes from './portfolioRoutes.js';

const router = Router();

const noStore = (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  next();
};

router.use('/health', healthRoutes);
router.use('/auth', noStore, authRoutes);
router.use('/contact', contactRoutes);
router.use('/admin', noStore, adminRoutes);
router.use('/', portfolioRoutes);

export default router;
