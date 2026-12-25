import { isCloudinaryConfigured } from '../config/cloudinary.js';
import { env } from '../config/env.js';
import { verifySupabaseConnection } from '../config/supabaseClient.js';

/**
 * Builds non-sensitive health status metadata for the backend service and Supabase connection.
 */
export async function getHealthStatus() {
  const dbCheck = await verifySupabaseConnection();

  return {
    status: 'ok',
    service: 'portfolio-backend',
    environment: env.nodeEnv,
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    database: {
      provider: 'supabase-postgresql',
      configured: dbCheck.configured,
      connected: dbCheck.connected,
      schemaReady: dbCheck.schemaReady,
      status: dbCheck.status,
      ...(dbCheck.message ? { message: dbCheck.message } : {}),
    },
    storage: {
      provider: 'cloudinary',
      configured: isCloudinaryConfigured(),
    },
  };
}
