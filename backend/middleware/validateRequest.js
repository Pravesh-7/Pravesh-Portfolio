import { AppError } from './errorHandler.js';

/**
 * Wraps async route handlers and forwards rejected promises to centralized error handling.
 */
export function asyncHandler(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

/**
 * Validates req.body, req.query, and req.params against provided Zod schemas.
 * Stores sanitized query params on req.validatedQuery (Express 5 makes req.query read-only).
 */
export function validateRequest(schemas = {}) {
  return (req, _res, next) => {
    const validationErrors = [];
    const targets = ['body', 'query', 'params'];

    req.validated = req.validated || {};

    for (const target of targets) {
      const schema = schemas[target];
      if (!schema) continue;

      const result = schema.safeParse(req[target]);
      if (!result.success) {
        for (const issue of result.error.issues) {
          validationErrors.push({
            location: target,
            field: issue.path.join('.') || target,
            message: issue.message,
          });
        }
      } else {
        req.validated[target] = result.data;
        if (target === 'query') {
          req.validatedQuery = result.data;
        } else {
          req[target] = result.data;
        }
      }
    }

    if (validationErrors.length > 0) {
      return next(
        new AppError(
          'Request validation failed.',
          400,
          'VALIDATION_ERROR',
          validationErrors
        )
      );
    }

    return next();
  };
}
