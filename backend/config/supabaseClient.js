import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';
import { AppError } from '../middleware/errorHandler.js';

let supabaseInstance = null;
let supabaseAuthInstance = null;

/**
 * Checks whether both Supabase URL and service-role key are configured with valid values.
 */
export function isSupabaseConfigured() {
  if (!env.supabaseUrl || !env.supabaseServiceRoleKey) {
    return false;
  }

  try {
    const parsedUrl = new URL(env.supabaseUrl);
    return parsedUrl.protocol === 'https:' || parsedUrl.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Returns a server-side Supabase client singleton, or null when credentials are not yet set.
 */
export function getSupabaseClient() {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (!supabaseInstance) {
    supabaseInstance = createClient(
      env.supabaseUrl,
      env.supabaseServiceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
        },
      }
    );
  }

  return supabaseInstance;
}

/**
 * Returns an isolated Supabase client for Auth sign-in / JWT checks using the publishable key when available.
 */
export function getSupabaseAuthClient() {
  if (!isSupabaseConfigured()) {
    throw new AppError(
      'Supabase database connection is not configured.',
      503,
      'DATABASE_NOT_CONFIGURED'
    );
  }

  const key = env.supabaseAnonKey || env.supabaseServiceRoleKey;

  if (!supabaseAuthInstance) {
    supabaseAuthInstance = createClient(env.supabaseUrl, key, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }

  return supabaseAuthInstance;
}

/**
 * Returns the initialized Supabase client or throws a 503 AppError when unconfigured.
 */
export function requireSupabaseClient() {
  const client = getSupabaseClient();
  if (!client) {
    throw new AppError(
      'Supabase database connection is not configured. Check SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.',
      503,
      'DATABASE_NOT_CONFIGURED'
    );
  }
  return client;
}

/**
 * Verifies live Supabase connectivity and checks whether schema tables are present.
 */
export async function verifySupabaseConnection() {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      connected: false,
      schemaReady: false,
      status: 'awaiting-credentials',
    };
  }

  const client = getSupabaseClient();

  try {
    const { error } = await client
      .from('projects')
      .select('id', { count: 'exact', head: true });

    if (!error) {
      return {
        configured: true,
        connected: true,
        schemaReady: true,
        status: 'connected',
      };
    }

    if (error.code === '42P01' || error.code === 'PGRST205') {
      return {
        configured: true,
        connected: true,
        schemaReady: false,
        status: 'connected-schema-pending',
      };
    }

    return {
      configured: true,
      connected: false,
      schemaReady: false,
      status: 'connection-error',
      message: error.message || 'Unable to verify Supabase connection.',
    };
  } catch (err) {
    return {
      configured: true,
      connected: false,
      schemaReady: false,
      status: 'connection-error',
      message: err.message || 'Unexpected error verifying Supabase connection.',
    };
  }
}
