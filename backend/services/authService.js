import { getSupabaseAuthClient, requireSupabaseClient } from '../config/supabaseClient.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  assertNotLockedOut,
  clearFailedLoginAttempts,
  recordFailedLoginAttempt,
  verifyAdditionChallenge,
} from './securityService.js';

export const loginAdmin = async ({ email, password, challengeToken, additionAnswer, website, ip }) => {
  if (website && String(website).trim().length > 0) {
    throw new AppError('Automated request rejected.', 400, 'BOT_DETECTED');
  }

  const normalizedEmail = email.trim().toLowerCase();
  assertNotLockedOut({ ip, email: normalizedEmail });
  verifyAdditionChallenge({ challengeToken, additionAnswer, ip });

  const authClient = getSupabaseAuthClient();
  const serviceClient = requireSupabaseClient();

  const { data, error } = await authClient.auth.signInWithPassword({
    email: normalizedEmail,
    password,
  });

  if (error || !data?.session || !data?.user) {
    recordFailedLoginAttempt({ ip, email: normalizedEmail });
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
    recordFailedLoginAttempt({ ip, email: normalizedEmail });
    throw new AppError(
      'Access denied. This account is not registered as an administrator.',
      403,
      'FORBIDDEN_ADMIN'
    );
  }

  clearFailedLoginAttempts({ ip, email: normalizedEmail });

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
