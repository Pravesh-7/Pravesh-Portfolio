import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

const CAPTCHA_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CAPTCHA_LENGTH = 6;
const CAPTCHA_TTL_MS = 5 * 60 * 1000;

const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_WINDOW_MS = 15 * 60 * 1000;

const usedNonces = new Map();
const loginFailures = new Map();

const cleanupExpiredState = () => {
  const now = Date.now();
  for (const [nonce, expiresAt] of usedNonces.entries()) {
    if (expiresAt <= now) {
      usedNonces.delete(nonce);
    }
  }
  for (const [key, entry] of loginFailures.entries()) {
    if (entry.lockUntil && entry.lockUntil <= now && now - entry.firstAttemptAt > LOCKOUT_WINDOW_MS) {
      loginFailures.delete(key);
    } else if (!entry.lockUntil && now - entry.firstAttemptAt > LOCKOUT_WINDOW_MS) {
      loginFailures.delete(key);
    }
  }
};

const sha256Hex = (value) => crypto.createHash('sha256').update(value).digest('hex');

const signPayload = (encodedPayload) =>
  crypto.createHmac('sha256', env.captchaSecret).update(encodedPayload).digest('base64url');

const safeTimingCompare = (a, b) => {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

const buildCaptchaSvg = (code) => {
  const width = 220;
  const height = 64;
  const noiseLines = [];

  for (let i = 0; i < 6; i += 1) {
    const x1 = crypto.randomInt(0, width);
    const y1 = crypto.randomInt(0, height);
    const x2 = crypto.randomInt(0, width);
    const y2 = crypto.randomInt(0, height);
    const opacity = (0.22 + crypto.randomInt(0, 20) / 100).toFixed(2);
    noiseLines.push(
      `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#A5C8D6" stroke-opacity="${opacity}" stroke-width="1.3" />`
    );
  }

  const noiseArcs = [];
  for (let i = 0; i < 3; i += 1) {
    const startY = crypto.randomInt(12, height - 12);
    const ctrlX = crypto.randomInt(50, width - 50);
    const ctrlY = crypto.randomInt(4, height - 4);
    const endY = crypto.randomInt(12, height - 12);
    noiseArcs.push(
      `<path d="M 8 ${startY} Q ${ctrlX} ${ctrlY} ${width - 8} ${endY}" fill="none" stroke="#3F4E4F" stroke-opacity="0.7" stroke-width="1.6" />`
    );
  }

  const dots = [];
  for (let i = 0; i < 24; i += 1) {
    const cx = crypto.randomInt(6, width - 6);
    const cy = crypto.randomInt(6, height - 6);
    dots.push(`<circle cx="${cx}" cy="${cy}" r="1.15" fill="#D9E4E0" fill-opacity="0.35" />`);
  }

  const chars = code.split('').map((char, index) => {
    const x = 24 + index * 31 + crypto.randomInt(-3, 4);
    const y = 41 + crypto.randomInt(-5, 6);
    const rotate = crypto.randomInt(-18, 19);
    const fill = index % 2 === 0 ? '#F0F4F8' : '#A5C8D6';
    return `<text x="${x}" y="${y}" fill="${fill}" font-family="ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" font-size="27" font-weight="700" transform="rotate(${rotate} ${x} ${y})">${char}</text>`;
  });

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Security challenge">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#141D26" />
        <stop offset="100%" stop-color="#1F2E3D" />
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" rx="8" fill="url(#bg)" />
    ${noiseLines.join('')}
    ${noiseArcs.join('')}
    ${dots.join('')}
    ${chars.join('')}
  </svg>`;

  return `data:image/svg+xml;base64,${Buffer.from(svg, 'utf8').toString('base64')}`;
};

export const createCaptchaChallenge = ({ ip = '' } = {}) => {
  cleanupExpiredState();

  let code = '';
  for (let i = 0; i < CAPTCHA_LENGTH; i += 1) {
    code += CAPTCHA_ALPHABET[crypto.randomInt(0, CAPTCHA_ALPHABET.length)];
  }

  const nonce = crypto.randomBytes(16).toString('hex');
  const expiresAt = Date.now() + CAPTCHA_TTL_MS;
  const payload = {
    n: nonce,
    exp: expiresAt,
    ip: sha256Hex(ip || 'unknown').slice(0, 16),
    h: sha256Hex(`${code}:${nonce}`),
  };

  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(encoded);

  return {
    captchaToken: `${encoded}.${sig}`,
    imageDataUri: buildCaptchaSvg(code),
    expiresInSeconds: Math.round(CAPTCHA_TTL_MS / 1000),
  };
};

export const verifyCaptchaChallenge = ({ captchaToken, captchaAnswer, ip = '' }) => {
  cleanupExpiredState();

  if (!captchaToken || !captchaAnswer) {
    throw new AppError('Please complete the security CAPTCHA verification.', 400, 'CAPTCHA_REQUIRED');
  }

  const parts = String(captchaToken).split('.');
  if (parts.length !== 2) {
    throw new AppError('Invalid CAPTCHA challenge token. Please refresh and try again.', 400, 'INVALID_CAPTCHA');
  }

  const [encoded, providedSig] = parts;
  const expectedSig = signPayload(encoded);
  if (!safeTimingCompare(providedSig, expectedSig)) {
    throw new AppError('CAPTCHA signature verification failed. Please refresh the challenge.', 400, 'INVALID_CAPTCHA');
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    throw new AppError('Malformed CAPTCHA token. Please refresh the challenge.', 400, 'INVALID_CAPTCHA');
  }

  if (!payload?.n || !payload?.exp || !payload?.h) {
    throw new AppError('Invalid CAPTCHA challenge payload.', 400, 'INVALID_CAPTCHA');
  }

  if (Date.now() > payload.exp) {
    throw new AppError('CAPTCHA challenge expired. Please refresh and solve the new code.', 400, 'CAPTCHA_EXPIRED');
  }

  if (usedNonces.has(payload.n)) {
    throw new AppError('This CAPTCHA has already been used. Please solve a fresh challenge.', 400, 'CAPTCHA_REUSED');
  }

  // Consume nonce immediately on attempt to prevent replay/brute-force reuse
  usedNonces.set(payload.n, payload.exp);

  const expectedIpSlice = sha256Hex(ip || 'unknown').slice(0, 16);
  if (!safeTimingCompare(payload.ip || '', expectedIpSlice)) {
    throw new AppError('CAPTCHA session mismatch. Please refresh and try again.', 400, 'CAPTCHA_IP_MISMATCH');
  }

  const normalizedAnswer = String(captchaAnswer).trim().toUpperCase().replace(/\s+/g, '');
  const candidateHash = sha256Hex(`${normalizedAnswer}:${payload.n}`);
  if (!safeTimingCompare(candidateHash, payload.h)) {
    throw new AppError('Incorrect CAPTCHA characters. Please try the new challenge.', 400, 'CAPTCHA_INCORRECT');
  }
};

const getAttemptKey = (ip, email) => `${sha256Hex(ip || 'unknown')}:${String(email || '').trim().toLowerCase()}`;

export const assertNotLockedOut = ({ ip = '', email = '' }) => {
  cleanupExpiredState();
  const key = getAttemptKey(ip, email);
  const record = loginFailures.get(key);
  if (record?.lockUntil && record.lockUntil > Date.now()) {
    const minutesLeft = Math.max(1, Math.ceil((record.lockUntil - Date.now()) / 60000));
    throw new AppError(
      `Too many failed login attempts. Account sign-in is locked for ${minutesLeft} more minute${minutesLeft === 1 ? '' : 's'}.`,
      429,
      'ACCOUNT_LOCKED'
    );
  }
};

export const recordFailedLoginAttempt = ({ ip = '', email = '' }) => {
  cleanupExpiredState();
  const key = getAttemptKey(ip, email);
  const now = Date.now();
  const existing = loginFailures.get(key);

  if (!existing || now - existing.firstAttemptAt > LOCKOUT_WINDOW_MS) {
    loginFailures.set(key, { count: 1, firstAttemptAt: now, lockUntil: 0 });
    return;
  }

  const nextCount = existing.count + 1;
  const lockUntil = nextCount >= MAX_FAILED_ATTEMPTS ? now + LOCKOUT_WINDOW_MS : 0;
  loginFailures.set(key, {
    count: nextCount,
    firstAttemptAt: existing.firstAttemptAt,
    lockUntil,
  });
};

export const clearFailedLoginAttempts = ({ ip = '', email = '' }) => {
  loginFailures.delete(getAttemptKey(ip, email));
};
