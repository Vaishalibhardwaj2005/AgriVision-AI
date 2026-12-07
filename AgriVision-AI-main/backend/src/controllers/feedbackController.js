import Feedback from '../models/Feedback.js';
import Scan from '../models/Scan.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/responseHelper.js';
import { buildPageMeta, getPagination } from '../utils/helpers.js';

/* POST /api/feedback  (creates, or updates the user's earlier feedback for the same scan) */
export const submitFeedback = asyncHandler(async (req, res) => {
  const { scanId, rating, isPredictionCorrect, comment } = req.body;

  const scan = await Scan.findById(scanId).select('user');
  if (!scan) throw ApiError.notFound('Scan not found');
  // Only the person who ran the scan can rate it (admins included, to keep feedback honest).
  if (String(scan.user) !== String(req.user._id)) {
    throw ApiError.forbidden('You can only submit feedback for your own scans');
  }

  let feedback = await Feedback.findOne({ user: req.user._id, scan: scan._id });
  const isNew = !feedback;

  if (isNew) {
    feedback = new Feedback({ user: req.user._id, scan: scan._id });
  }
  feedback.rating = rating;
  feedback.isPredictionCorrect = isPredictionCorrect;
  feedback.comment = comment;
  await feedback.save();

  await Scan.updateOne({ _id: scan._id }, { feedbackStatus: 'submitted' });

  return sendSuccess(res, {
    statusCode: isNew ? 201 : 200,
    message: isNew ? 'Feedback submitted' : 'Feedback updated',
    data: { feedback },
  });
});

/* GET /api/feedback/my */
export const getMyFeedback = asyncHandler(async (req, res) => {
  const { page, limit } = req.validatedQuery;
  const pagination = getPagination(page, limit);
  const filter = { user: req.user._id };

  const [feedback, total] = await Promise.all([
    Feedback.find(filter)
      .populate('scan', 'cropName diseaseName confidenceScore plantImage createdAt')
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Feedback.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    data: { feedback },
    meta: buildPageMeta({ page: pagination.page, limit: pagination.limit, total }),
  });
});

/* GET /api/feedback  (admin: all feedback) */
export const getAllFeedback = asyncHandler(async (req, res) => {
  const { page, limit } = req.validatedQuery;
  const pagination = getPagination(page, limit);

  const [feedback, total] = await Promise.all([
    Feedback.find()
      .populate('user', 'name email')
      .populate('scan', 'cropName diseaseName confidenceScore createdAt')
      .sort({ createdAt: -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Feedback.countDocuments(),
  ]);

  return sendSuccess(res, {
    data: { feedback },
    meta: buildPageMeta({ page: pagination.page, limit: pagination.limit, total }),
  });
});
