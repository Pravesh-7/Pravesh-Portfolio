import {
  getSupabaseAuthClient,
  requireSupabaseClient,
} from '../config/supabaseClient.js';
import { AppError } from './errorHandler.js';

/**
 * Verifies the Bearer JWT against Supabase Auth and confirms membership in admin_users.
 */
export async function requireAdmin(req, _res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return next(
        new AppError('Authentication token is required.', 401, 'UNAUTHORIZED')
      );
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      return next(
        new AppError('Authentication token is empty.', 401, 'UNAUTHORIZED')
      );
    }

    const authClient = getSupabaseAuthClient();
    const {
      data: { user },
      error: authError,
    } = await authClient.auth.getUser(token);

    if (authError || !user) {
      return next(
        new AppError(
          'Invalid or expired authentication session.',
          401,
          'INVALID_TOKEN'
        )
      );
    }

    const adminClient = requireSupabaseClient();
    const { data: adminRecord, error: adminError } = await adminClient
      .from('admin_users')
      .select('id, email')
      .eq('id', user.id)
      .maybeSingle();

    if (adminError) {
      return next(
        new AppError(
          'Unable to verify administrator privileges.',
          500,
          'ADMIN_VERIFICATION_FAILED'
        )
      );
    }

    if (!adminRecord) {
      return next(
        new AppError(
          'Access denied: account is not an authorized administrator.',
          403,
          'FORBIDDEN'
        )
      );
    }

    req.admin = {
      id: adminRecord.id,
      email: adminRecord.email,
    };
    return next();
  } catch (err) {
    return next(err);
  }
}
