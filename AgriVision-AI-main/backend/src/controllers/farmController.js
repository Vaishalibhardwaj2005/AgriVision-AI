import Farm from '../models/Farm.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/responseHelper.js';
import { assertOwnerOrAdmin, buildPageMeta, escapeRegex, getPagination } from '../utils/helpers.js';

const findFarmOrThrow = async (id) => {
  const farm = await Farm.findById(id);
  if (!farm) throw ApiError.notFound('Farm not found');
  return farm;
};

export const createFarm = asyncHandler(async (req, res) => {
  const farm = await Farm.create({ ...req.body, owner: req.user._id });
  return sendSuccess(res, { statusCode: 201, message: 'Farm created', data: { farm } });
});

export const listFarms = asyncHandler(async (req, res) => {
  const { page, limit, search, ownerId } = req.validatedQuery;
  const isAdmin = req.user.role === 'admin';

  // Farmers only ever see their own farms. Admins see all (optionally filtered by owner).
  const filter = isAdmin ? (ownerId ? { owner: ownerId } : {}) : { owner: req.user._id };
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ farmName: pattern }, { state: pattern }, { district: pattern }, { village: pattern }];
  }

  const pagination = getPagination(page, limit);
  const query = Farm.find(filter).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit);
  if (isAdmin) query.populate('owner', 'name email');

  const [farms, total] = await Promise.all([query, Farm.countDocuments(filter)]);

  return sendSuccess(res, {
    data: { farms },
    meta: buildPageMeta({ page: pagination.page, limit: pagination.limit, total }),
  });
});

export const getFarm = asyncHandler(async (req, res) => {
  const farm = await findFarmOrThrow(req.params.id);
  assertOwnerOrAdmin(farm.owner, req.user, 'farm');
  return sendSuccess(res, { data: { farm } });
});

export const updateFarm = asyncHandler(async (req, res) => {
  const farm = await findFarmOrThrow(req.params.id);
  assertOwnerOrAdmin(farm.owner, req.user, 'farm');

  farm.set(req.body); // owner cannot be changed: the validator strips unknown fields
  await farm.save();

  return sendSuccess(res, { message: 'Farm updated', data: { farm } });
});

export const deleteFarm = asyncHandler(async (req, res) => {
  const farm = await findFarmOrThrow(req.params.id);
  assertOwnerOrAdmin(farm.owner, req.user, 'farm');

  // Existing scans are kept so the user's history is not lost.
  await farm.deleteOne();

  return sendSuccess(res, { message: 'Farm deleted' });
});
