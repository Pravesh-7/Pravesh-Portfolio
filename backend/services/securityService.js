import crypto from 'node:crypto';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';

const CHALLENGE_TTL_MS = 5 * 60 * 1000;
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

export const createAdditionChallenge = ({ ip = '' } = {}) => {
  cleanupExpiredState();

  const left = crypto.randomInt(11, 50);
  const right = crypto.randomInt(11, 50);
  const sum = String(left + right);

  const nonce = crypto.randomBytes(16).toString('hex');
  const expiresAt = Date.now() + CHALLENGE_TTL_MS;
  const payload = {
    n: nonce,
    exp: expiresAt,
    ip: sha256Hex(ip || 'unknown').slice(0, 16),
    h: sha256Hex(`${sum}:${nonce}`),
  };

  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(encoded);

  return {
    challengeToken: `${encoded}.${sig}`,
    question: `${left} + ${right} = ?`,
    expiresInSeconds: Math.round(CHALLENGE_TTL_MS / 1000),
  };
};

export const verifyAdditionChallenge = ({ challengeToken, additionAnswer, ip = '' }) => {
  cleanupExpiredState();

  if (!challengeToken || additionAnswer === undefined || String(additionAnswer).trim() === '') {
    throw new AppError(
      'Please solve the addition security check before signing in.',
      400,
      'CHALLENGE_REQUIRED'
    );
  }

  const parts = String(challengeToken).split('.');
  if (parts.length !== 2) {
    throw new AppError(
      'Invalid verification challenge token. Please generate a new sum.',
      400,
      'INVALID_CHALLENGE'
    );
  }

  const [encoded, providedSig] = parts;
  const expectedSig = signPayload(encoded);
  if (!safeTimingCompare(providedSig, expectedSig)) {
    throw new AppError(
      'Verification signature failed. Please refresh the addition check.',
      400,
      'INVALID_CHALLENGE'
    );
  }

  let payload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch {
    throw new AppError('Malformed verification token. Please refresh.', 400, 'INVALID_CHALLENGE');
  }

  if (!payload?.n || !payload?.exp || !payload?.h) {
    throw new AppError('Invalid verification challenge payload.', 400, 'INVALID_CHALLENGE');
  }

  if (Date.now() > payload.exp) {
    throw new AppError(
      'Addition challenge expired. Please solve the new problem.',
      400,
      'CHALLENGE_EXPIRED'
    );
  }

  if (usedNonces.has(payload.n)) {
    throw new AppError(
      'This verification problem was already used. Please solve the new problem.',
      400,
      'CHALLENGE_REUSED'
    );
  }

  // Consume single-use nonce immediately on attempt to block replay attacks
  usedNonces.set(payload.n, payload.exp);

  const expectedIpSlice = sha256Hex(ip || 'unknown').slice(0, 16);
  if (!safeTimingCompare(payload.ip || '', expectedIpSlice)) {
    throw new AppError(
      'Verification session mismatch. Please refresh and try again.',
      400,
      'CHALLENGE_IP_MISMATCH'
    );
  }

  const normalizedAnswer = String(additionAnswer).trim();
  const candidateHash = sha256Hex(`${normalizedAnswer}:${payload.n}`);
  if (!safeTimingCompare(candidateHash, payload.h)) {
    throw new AppError(
      'Incorrect addition answer. Please try the new problem.',
      400,
      'CHALLENGE_INCORRECT'
    );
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
