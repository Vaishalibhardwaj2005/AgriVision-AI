import Advisory from '../models/Advisory.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/responseHelper.js';
import { buildPageMeta, escapeRegex, getPagination } from '../utils/helpers.js';

export const listAdvisories = asyncHandler(async (req, res) => {
  const { page, limit, crop, disease, language } = req.validatedQuery;

  const filter = {};
  if (crop) filter.cropName = new RegExp(escapeRegex(crop), 'i');
  if (disease) filter.diseaseName = new RegExp(escapeRegex(disease), 'i');
  if (language) filter.language = language;

  const pagination = getPagination(page, limit);
  const [advisories, total] = await Promise.all([
    Advisory.find(filter).sort({ createdAt: -1 }).skip(pagination.skip).limit(pagination.limit),
    Advisory.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    data: { advisories },
    meta: buildPageMeta({ page: pagination.page, limit: pagination.limit, total }),
  });
});

export const getAdvisory = asyncHandler(async (req, res) => {
  const advisory = await Advisory.findById(req.params.id);
  if (!advisory) throw ApiError.notFound('Advisory not found');
  return sendSuccess(res, { data: { advisory } });
});

export const createAdvisory = asyncHandler(async (req, res) => {
  const advisory = await Advisory.create({ ...req.body, createdBy: req.user._id });
  return sendSuccess(res, { statusCode: 201, message: 'Advisory created', data: { advisory } });
});

export const updateAdvisory = asyncHandler(async (req, res) => {
  const advisory = await Advisory.findById(req.params.id);
  if (!advisory) throw ApiError.notFound('Advisory not found');
  advisory.set(req.body);
  await advisory.save();
  return sendSuccess(res, { message: 'Advisory updated', data: { advisory } });
});

export const deleteAdvisory = asyncHandler(async (req, res) => {
  const advisory = await Advisory.findById(req.params.id);
  if (!advisory) throw ApiError.notFound('Advisory not found');
  await advisory.deleteOne();
  return sendSuccess(res, { message: 'Advisory deleted' });
});
