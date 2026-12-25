import { getPublicPortfolio, listPublicProjects } from '../services/portfolioService.js';

export const getPortfolio = async (_req, res) => {
  const data = await getPublicPortfolio();

  res.status(200).json({
    success: true,
    data,
  });
};

export const getProjects = async (_req, res) => {
  const projects = await listPublicProjects();

  res.status(200).json({
    success: true,
    data: {
      projects,
    },
  });
};
