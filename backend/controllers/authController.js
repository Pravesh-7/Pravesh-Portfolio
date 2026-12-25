import { getCurrentAdmin, loginAdmin } from '../services/authService.js';
import { createCaptchaChallenge } from '../services/securityService.js';

export const getCaptcha = async (req, res) => {
  const challenge = createCaptchaChallenge({ ip: req.ip || '' });
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');

  res.status(200).json({
    success: true,
    data: challenge,
  });
};

export const login = async (req, res) => {
  const { email, password, captchaToken, captchaAnswer, website } = req.validated.body;
  const session = await loginAdmin({
    email,
    password,
    captchaToken,
    captchaAnswer,
    website,
    ip: req.ip || '',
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
