import ApiError from '../utils/ApiError.js';

/**
 * Validates request parts with Zod schemas.
 * - body: parsed result replaces req.body (unknown fields are stripped)
 * - query: parsed result is placed on req.validatedQuery
 * ZodErrors are handled by the error middleware (400 with field details).
 */
export const validate = ({ body, query } = {}) => (req, res, next) => {
  try {
    if (body) req.body = body.parse(req.body ?? {});
    if (query) req.validatedQuery = query.parse(req.query ?? {});
    next();
  } catch (error) {
    next(error);
  }
};

const OBJECT_ID = /^[a-fA-F0-9]{24}$/;

/** Rejects malformed MongoDB ids in route params before they reach a query. */
export const validateObjectId = (...paramNames) => (req, res, next) => {
  for (const name of paramNames) {
    if (!OBJECT_ID.test(String(req.params[name] ?? ''))) {
      return next(ApiError.badRequest(`Invalid ${name}`));
    }
  }
  next();
};
