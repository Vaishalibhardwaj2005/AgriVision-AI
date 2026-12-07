import ApiError from '../utils/ApiError.js';

/** Use after `protect`. Allows only users with the admin role. */
export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(ApiError.forbidden('Admin access required'));
  }
  next();
};
