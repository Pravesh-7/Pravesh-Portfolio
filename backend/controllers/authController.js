import { getCurrentAdmin, loginAdmin } from '../services/authService.js';
import { createAdditionChallenge } from '../services/securityService.js';

export const getChallenge = async (req, res) => {
  const challenge = createAdditionChallenge({ ip: req.ip || '' });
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
