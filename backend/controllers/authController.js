import { getCurrentAdmin, loginAdmin } from '../services/authService.js';
import { createAdditionChallenge } from '../services/securityService.js';

const resolveClientIp = (req) => {
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
};

export const getChallenge = async (req, res) => {
  const challenge = createAdditionChallenge({ ip: resolveClientIp(req) });
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  res.status(200).json({
    success: true,
    data: challenge,
  });
};

export const login = async (req, res) => {
  const { email, password, challengeToken, additionAnswer, website } = req.validated.body;
  const session = await loginAdmin({
    email,
    password,
    challengeToken,
    additionAnswer,
    website,
    ip: resolveClientIp(req),
  });

  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  res.status(200).json({
    success: true,
    data: session,
  });
};

export const me = async (req, res) => {
  const admin = await getCurrentAdmin(req.admin.id);
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  res.status(200).json({
    success: true,
    data: {
      admin,
    },
  });
};
