import { getSupabaseAuthClient, requireSupabaseClient } from '../config/supabaseClient.js';
import { AppError } from '../middleware/errorHandler.js';

export const loginAdmin = async ({ email, password }) => {
  const authClient = getSupabaseAuthClient();
  const serviceClient = requireSupabaseClient();

  const { data, error } = await authClient.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  if (error || !data?.session || !data?.user) {
    throw new AppError(
      error?.message || 'Invalid email or password.',
      401,
      'INVALID_CREDENTIALS'
    );
  }

  const { data: adminRecord, error: adminError } = await serviceClient
    .from('admin_users')
    .select('id, email, created_at')
    .eq('id', data.user.id)
    .maybeSingle();

  if (adminError) {
    throw new AppError(
      'Unable to verify administrator privileges.',
      500,
      'ADMIN_CHECK_FAILED',
      adminError.message
    );
  }

  if (!adminRecord) {
    throw new AppError(
      'Access denied. This account is not registered as an administrator.',
      403,
      'FORBIDDEN_ADMIN'
    );
  }

  return {
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
    expiresAt: data.session.expires_at,
    admin: adminRecord,
  };
};

export const getCurrentAdmin = async (adminId) => {
  const serviceClient = requireSupabaseClient();

  const { data, error } = await serviceClient
    .from('admin_users')
    .select('id, email, created_at')
    .eq('id', adminId)
    .maybeSingle();

  if (error || !data) {
    throw new AppError('Administrator profile not found.', 404, 'ADMIN_NOT_FOUND');
  }

  return data;
};
