import { Router } from 'express';
import { getPortfolio, getProjects } from '../controllers/portfolioController.js';
import { asyncHandler } from '../middleware/validateRequest.js';

const router = Router();

router.get('/portfolio', asyncHandler(getPortfolio));
router.get('/projects', asyncHandler(getProjects));

export default router;
