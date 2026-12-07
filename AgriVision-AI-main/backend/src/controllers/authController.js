import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import generateToken from '../utils/generateToken.js';
import { sendSuccess } from '../utils/responseHelper.js';

// Hash used to keep login timing similar when the email does not exist.
const DUMMY_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKcEeO5y1zZ1j2bqkYV5Wc3VQ8m2kZ0o3X8Yq';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone, preferredLanguage } = req.body;

  if (await User.exists({ email })) {
    throw ApiError.conflict('An account with this email already exists');
  }

  // role is never taken from the request: public sign-ups are always farmers.
  const user = await User.create({ name, email, password, phone, preferredLanguage, role: 'farmer' });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Registration successful',
    data: { user, token: generateToken(user._id) },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  let passwordOk = false;
  if (user) {
    passwordOk = await user.comparePassword(password);
  } else {
    await bcrypt.compare(password, DUMMY_HASH); // result ignored; only evens out response time
  }

  if (!user || !passwordOk) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  return sendSuccess(res, {
    message: 'Login successful',
    data: { user, token: generateToken(user._id) },
  });
});

export const getMe = asyncHandler(async (req, res) => sendSuccess(res, { data: { user: req.user } }));

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, preferredLanguage, currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');

  if (newPassword) {
    if (!(await user.comparePassword(currentPassword))) {
      throw ApiError.badRequest('Current password is incorrect');
    }
    user.password = newPassword; // hashed by the pre-save hook
  }
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (preferredLanguage !== undefined) user.preferredLanguage = preferredLanguage;

  await user.save();

  return sendSuccess(res, { message: 'Profile updated', data: { user } });
});
