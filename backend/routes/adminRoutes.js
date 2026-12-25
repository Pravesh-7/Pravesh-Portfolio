import { Router } from 'express';
import { z } from 'zod';
import {
  addProject,
  editProject,
  getMessages,
  getPortfolioForAdmin,
  removeMessage,
  removeProject,
  saveSiteContent,
  uploadMediaAsset,
} from '../controllers/adminController.js';
import { requireAdmin } from '../middleware/authMiddleware.js';
import { handleSingleFileUpload } from '../middleware/uploadMiddleware.js';
import { asyncHandler, validateRequest } from '../middleware/validateRequest.js';

const router = Router();

const uuidParamSchema = z.object({
  id: z.string().uuid('Invalid resource ID format.'),
});

const optionalString = (max = 2000) => z.string().trim().max(max).optional().default('');

const siteContentSchema = z
  .object({
    personalInfo: z
      .object({
        name: z.string().trim().min(1).max(120),
        initials: optionalString(10),
        heroHeading: optionalString(200),
        roleTitle: z.string().trim().min(1).max(200),
        roleSubtitle: optionalString(300),
        focusBadge: optionalString(200),
        heroIntroduction: optionalString(1000),
        footerTagline: optionalString(200),
        footerDescription: optionalString(500),
        location: optionalString(120),
        emailPlaceholder: z.string().trim().email('Please provide a valid public contact email.'),
        emailIsPlaceholder: z.boolean().optional(),
        resumeUrl: optionalString(1000),
        resumeFileName: optionalString(200),
        profileImage: optionalString(1000),
        profileImageIsPlaceholder: z.boolean().optional(),
        socials: z
          .object({
            github: optionalString(500),
            linkedin: optionalString(500),
          })
          .optional(),
      })
      .optional(),
    about: z
      .object({
        heading: optionalString(120),
        eyebrow: optionalString(120),
        leadStatement: optionalString(500),
        paragraphs: z.array(z.string().trim().min(1).max(2000)).optional(),
        highlights: z
          .array(
            z.object({
              id: optionalString(80),
              label: z.string().trim().min(1).max(120),
              value: z.string().trim().min(1).max(300),
              icon: optionalString(60),
            })
          )
          .optional(),
      })
      .optional(),
    skills: z
      .array(
        z.object({
          id: optionalString(80),
          title: z.string().trim().min(1).max(120),
          description: optionalString(400),
          skills: z.array(z.string().trim().min(1).max(80)),
        })
      )
      .optional(),
    education: z
      .array(
        z.object({
          id: optionalString(80),
          institution: z.string().trim().min(1).max(200),
          degree: z.string().trim().min(1).max(200),
          branch: optionalString(200),
          cgpa: optionalString(40),
          status: optionalString(120),
          highlights: z.array(z.string().trim().max(500)).optional(),
        })
      )
      .optional(),
    achievements: z
      .array(
        z.object({
          id: optionalString(80),
          title: z.string().trim().min(1).max(200),
          result: z.string().trim().min(1).max(300),
          metric: optionalString(80),
          metricLabel: optionalString(120),
          context: optionalString(500),
        })
      )
      .optional(),
    contact: z
      .object({
        heading: optionalString(120),
        eyebrow: optionalString(120),
        invitation: optionalString(1000),
        futureIntegrationNote: optionalString(500),
      })
      .optional(),
  })
  .passthrough();

const createProjectSchema = z.object({
  title: z.string().trim().min(2, 'Project title is required.').max(200),
  category: optionalString(120),
  description: z.string().trim().min(10, 'Project description is required.').max(3000),
  technologies: z.array(z.string().trim().min(1).max(80)).default([]),
  githubUrl: optionalString(1000),
  liveDemoUrl: optionalString(1000),
  image: optionalString(1000),
  isPublished: z.boolean().optional().default(true),
  displayOrder: z.coerce.number().int().min(0).max(1000).optional().default(0),
});

const updateProjectSchema = createProjectSchema.partial();

const messagesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).optional().default(50),
});

router.use(requireAdmin);

router.get('/portfolio', asyncHandler(getPortfolioForAdmin));
router.put(
  '/portfolio',
  validateRequest({ body: siteContentSchema }),
  asyncHandler(saveSiteContent)
);

router.post(
  '/projects',
  validateRequest({ body: createProjectSchema }),
  asyncHandler(addProject)
);
router.put(
  '/projects/:id',
  validateRequest({ params: uuidParamSchema, body: updateProjectSchema }),
  asyncHandler(editProject)
);
router.delete(
  '/projects/:id',
  validateRequest({ params: uuidParamSchema }),
  asyncHandler(removeProject)
);

router.get(
  '/messages',
  validateRequest({ query: messagesQuerySchema }),
  asyncHandler(getMessages)
);
router.delete(
  '/messages/:id',
  validateRequest({ params: uuidParamSchema }),
  asyncHandler(removeMessage)
);

router.post('/upload', handleSingleFileUpload, asyncHandler(uploadMediaAsset));

export default router;
