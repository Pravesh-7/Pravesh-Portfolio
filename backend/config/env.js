import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const rawOrigins = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const allowedOrigins = rawOrigins
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const parsedPort = Number.parseInt(process.env.PORT || '5000', 10);

const configuredServiceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const fallbackEphemeralSecret = crypto.randomBytes(32).toString('hex');
const captchaSecret =
  (process.env.CAPTCHA_SECRET || '').trim() ||
  (configuredServiceKey
    ? crypto.createHmac('sha256', configuredServiceKey).update('portfolio-captcha-key').digest('hex')
    : fallbackEphemeralSecret);

export const env = {
  port: Number.isNaN(parsedPort) || parsedPort <= 0 ? 5000 : parsedPort,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  allowedOrigins,
  supabaseUrl: (process.env.SUPABASE_URL || '').trim(),
  supabaseAnonKey: (process.env.SUPABASE_ANON_KEY || '').trim(),
  supabaseServiceRoleKey: configuredServiceKey,
  cloudinaryCloudName: (process.env.CLOUDINARY_CLOUD_NAME || '').trim(),
  cloudinaryApiKey: (process.env.CLOUDINARY_API_KEY || '').trim(),
  cloudinaryApiSecret: (process.env.CLOUDINARY_API_SECRET || '').trim(),
  captchaSecret,
};
