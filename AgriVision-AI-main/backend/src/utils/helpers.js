import ApiError from './ApiError.js';

/** Escape user input before using it inside a RegExp (prevents regex injection / ReDoS). */
export const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Turn validated page/limit values into skip/limit and response metadata. */
export const getPagination = (page = 1, limit = 10, maxLimit = 50) => {
  const safeLimit = Math.min(Math.max(Number(limit) || 10, 1), maxLimit);
  const safePage = Math.max(Number(page) || 1, 1);
  return { page: safePage, limit: safeLimit, skip: (safePage - 1) * safeLimit };
};

export const buildPageMeta = ({ page, limit, total }) => ({
  page,
  limit,
  total,
  totalPages: Math.max(Math.ceil(total / limit), 1),
  hasNextPage: page * limit < total,
  hasPrevPage: page > 1,
});

/** Throws 403 unless the user owns the resource or is an admin. */
export const assertOwnerOrAdmin = (ownerId, user, label = 'resource') => {
  const isOwner = String(ownerId) === String(user._id);
  if (!isOwner && user.role !== 'admin') {
    throw ApiError.forbidden(`You do not have access to this ${label}`);
  }
};
