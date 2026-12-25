import { getHealthStatus } from '../services/healthService.js';

/**
 * GET /api/health controller returning service and Supabase connection status.
 */
export async function getHealth(_req, res) {
  const data = await getHealthStatus();

  res.status(200).json({
    success: true,
    data,
  });
}
