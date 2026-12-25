import { deleteContactMessage, listContactMessages } from '../services/contactService.js';
import {
  createProject,
  deleteProject,
  getAdminPortfolio,
  updateProject,
  updateSiteContent,
} from '../services/portfolioService.js';
import { uploadAsset } from '../services/uploadService.js';

export const getPortfolioForAdmin = async (_req, res) => {
  const data = await getAdminPortfolio();

  res.status(200).json({
    success: true,
    data,
  });
};

export const saveSiteContent = async (req, res) => {
  const updated = await updateSiteContent(req.validated.body);

  res.status(200).json({
    success: true,
    message: 'Portfolio content saved successfully.',
    data: updated,
  });
};

export const addProject = async (req, res) => {
  const project = await createProject(req.validated.body);

  res.status(201).json({
    success: true,
    message: 'Project created successfully.',
    data: { project },
  });
};

export const editProject = async (req, res) => {
  const project = await updateProject(req.validated.params.id, req.validated.body);

  res.status(200).json({
    success: true,
    message: 'Project updated successfully.',
    data: { project },
  });
};

export const removeProject = async (req, res) => {
  const result = await deleteProject(req.validated.params.id);

  res.status(200).json({
    success: true,
    message: 'Project deleted successfully.',
    data: result,
  });
};

export const getMessages = async (req, res) => {
  const limit = req.validatedQuery?.limit || 50;
  const messages = await listContactMessages({ limit });

  res.status(200).json({
    success: true,
    data: { messages },
  });
};

export const removeMessage = async (req, res) => {
  const result = await deleteContactMessage(req.validated.params.id);

  res.status(200).json({
    success: true,
    message: 'Message deleted successfully.',
    data: result,
  });
};

export const uploadMediaAsset = async (req, res) => {
  const kind = req.body?.kind || 'general';
  const uploaded = await uploadAsset({ file: req.file, kind });

  res.status(201).json({
    success: true,
    message: 'Asset uploaded to Cloudinary successfully.',
    data: uploaded,
  });
};
