import { Router } from 'express';
import { downloadResume, getPortfolio, getProjects } from '../controllers/portfolioController.js';
import { asyncHandler } from '../middleware/validateRequest.js';

const router = Router();

const publicCacheHeaders = (_req, res, next) => {
  res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  next();
};

router.get('/portfolio', publicCacheHeaders, asyncHandler(getPortfolio));
router.get('/portfolio/resume', asyncHandler(downloadResume));
router.get('/projects', publicCacheHeaders, asyncHandler(getProjects));

export default router;
