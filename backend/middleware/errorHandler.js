import { env } from '../config/env.js';

/**
 * Operational application error with HTTP status code and optional validation details.
 */
export class AppError extends Error {
  constructor(
    message,
    statusCode = 500,
    code = 'INTERNAL_ERROR',
    details = null
  ) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Handles unmatched routes by forwarding a structured 404 AppError.
 */
export function notFoundHandler(req, _res, next) {
  next(
    new AppError(
      `Route not found: ${req.method} ${req.originalUrl}`,
      404,
      'ROUTE_NOT_FOUND'
    )
  );
}

/**
 * Centralized Express error-handling middleware.
 */
export function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'An unexpected server error occurred.';
  let details = err.details || null;

  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    statusCode = 400;
    code = 'INVALID_JSON';
    message = 'Request body contains malformed JSON.';
  }

  if (err.message === 'CORS origin not allowed') {
    statusCode = 403;
    code = 'CORS_FORBIDDEN';
  }

  if (statusCode >= 500 && env.isProduction) {
    message = 'Internal server error.';
    details = null;
  }

  const payload = {
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
      ...(!env.isProduction && err.stack ? { stack: err.stack } : {}),
    },
  };

  res.status(statusCode).json(payload);
}
