import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';

/** Verifies the Bearer JWT and attaches the user (without password) to req.user. */
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    throw ApiError.unauthorized('Authentication token is missing');
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    // Handled in one place so expired and tampered tokens give clear 401s.
    throw ApiError.unauthorized(
      error.name === 'TokenExpiredError' ? 'Token has expired, please log in again' : 'Invalid authentication token'
    );
  }

  const user = await User.findById(payload.id);
  if (!user) {
    throw ApiError.unauthorized('The account for this token no longer exists');
  }

  req.user = user;
  next();
});
