import { getCurrentAdmin, loginAdmin } from '../services/authService.js';

export const login = async (req, res) => {
  const { email, password } = req.validated.body;
  const session = await loginAdmin({ email, password });

  res.status(200).json({
    success: true,
    data: session,
  });
};

export const me = async (req, res) => {
  const admin = await getCurrentAdmin(req.admin.id);

  res.status(200).json({
    success: true,
    data: {
      admin,
    },
  });
};
