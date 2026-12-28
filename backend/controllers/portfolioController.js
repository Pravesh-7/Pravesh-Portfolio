import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AppError } from '../middleware/errorHandler.js';
import { getPublicPortfolio, listPublicProjects } from '../services/portfolioService.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_FALLBACK_RESUME = path.resolve(__dirname, '../../public/resume.pdf');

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

export const downloadResume = async (req, res) => {
  const data = await getPublicPortfolio();
  const resumeUrl = data?.personalInfo?.resumeUrl || '/resume.pdf';
  const rawName = data?.personalInfo?.resumeFileName || 'Pravesh_Yadav_Resume.pdf';
  const safeFileName = `${rawName.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/(\.pdf)+$/i, '')}.pdf`;
  const inline = req.query?.inline === '1';

  let buffer;
  if (resumeUrl.startsWith('https://') || resumeUrl.startsWith('http://')) {
    const upstream = await fetch(resumeUrl);
    if (!upstream.ok) {
      throw new AppError('Unable to fetch stored resume file.', 502, 'RESUME_FETCH_FAILED');
    }
    buffer = Buffer.from(await upstream.arrayBuffer());
  } else {
    try {
      buffer = await fs.readFile(LOCAL_FALLBACK_RESUME);
    } catch {
      res.redirect(302, '/resume.pdf');
      return;
    }
  }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader(
    'Content-Disposition',
    `${inline ? 'inline' : 'attachment'}; filename="${safeFileName}"`
  );
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).send(buffer);
};
