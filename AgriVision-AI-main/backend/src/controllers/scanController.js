import Scan from '../models/Scan.js';
import Farm from '../models/Farm.js';
import Feedback from '../models/Feedback.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess, sendFailure } from '../utils/responseHelper.js';
import { assertOwnerOrAdmin, buildPageMeta, escapeRegex, getPagination } from '../utils/helpers.js';
import { analyzePlantImage } from '../services/geminiService.js';
import { deleteImage, uploadImage } from '../services/cloudinaryService.js';

const DAY_MS = 24 * 60 * 60 * 1000;

/** Fields returned in the history list (the full record is available from GET /:id). */
const LIST_FIELDS =
  'cropName plantImage isHealthy diseaseName confidenceScore severity feedbackStatus farm createdAt';

const toPublicScan = (scan) => ({
  scanId: scan._id,
  cropName: scan.cropName,
  detectedCropName: scan.detectedCropName,
  isHealthy: scan.isHealthy,
  diseaseName: scan.diseaseName,
  scientificName: scan.scientificName,
  confidenceScore: scan.confidenceScore,
  severity: scan.severity,
  symptoms: scan.symptoms,
  causes: scan.causes,
  alternativeDiagnoses: scan.alternativeDiagnoses,
  prevention: scan.prevention,
  treatment: scan.treatment,
  organicTreatment: scan.organicTreatment,
  chemicalTreatment: scan.chemicalTreatment,
  environmentalFactors: scan.environmentalFactors,
  modelExplanation: scan.modelExplanation,
  disclaimer: scan.disclaimer,
  plantImage: scan.plantImage,
  aiModel: scan.aiModel,
  language: scan.language,
  feedbackStatus: scan.feedbackStatus,
  farm: scan.farm,
  createdAt: scan.createdAt,
});

const loadAuthorizedScan = async (id, user) => {
  const scan = await Scan.findById(id).populate('farm', 'farmName state district');
  if (!scan) throw ApiError.notFound('Scan not found');
  assertOwnerOrAdmin(scan.user, user, 'scan');
  return scan;
};

/* POST /api/scans/predict */
export const predictScan = asyncHandler(async (req, res) => {
  const { farmId, cropName, language } = req.body;

  const farm = await Farm.findById(farmId);
  if (!farm) throw ApiError.notFound('Farm not found');
  assertOwnerOrAdmin(farm.owner, req.user, 'farm');

  // Daily cap per user protects the Gemini quota (the per-minute limiter is on the route).
  const dailyLimit = Number(process.env.MAX_SCANS_PER_DAY || 50);
  const scansToday = await Scan.countDocuments({ user: req.user._id, createdAt: { $gte: new Date(Date.now() - DAY_MS) } });
  if (scansToday >= dailyLimit) {
    throw ApiError.tooMany(`Daily scan limit reached (${dailyLimit}). Please try again tomorrow.`);
  }

  const lang = language || req.user.preferredLanguage || 'en';
  const analysis = await analyzePlantImage({
    buffer: req.file.buffer,
    mimeType: req.file.mimetype,
    cropName: cropName || null,
    language: lang,
  });

  // Not a plant: report it, but do not store a diagnosis or the image.
  if (!analysis.isPlant) {
    return sendFailure(res, {
      statusCode: 422,
      message: 'The image does not appear to contain a plant or leaf. Please upload a clear photo of a leaf.',
      data: { isPlant: false, modelExplanation: analysis.modelExplanation, disclaimer: analysis.disclaimer },
    });
  }

  const stored = await uploadImage(req.file.buffer, req.file.mimetype);

  let scan;
  try {
    scan = await Scan.create({
      user: req.user._id,
      farm: farm._id,
      cropName: cropName || analysis.cropName || 'Unknown',
      detectedCropName: analysis.cropName,
      plantImage: stored.url,
      imagePublicId: stored.publicId,
      isPlant: true,
      isHealthy: analysis.isHealthy,
      diseaseName: analysis.diseaseName,
      scientificName: analysis.scientificName,
      confidenceScore: analysis.confidenceScore,
      severity: analysis.severity,
      symptoms: analysis.symptoms,
      causes: analysis.causes,
      treatment: [...analysis.organicTreatment, ...analysis.chemicalTreatment],
      prevention: analysis.prevention,
      organicTreatment: analysis.organicTreatment,
      chemicalTreatment: analysis.chemicalTreatment,
      alternativeDiagnoses: analysis.alternativeDiagnoses,
      environmentalFactors: analysis.environmentalFactors,
      modelExplanation: analysis.modelExplanation,
      disclaimer: analysis.disclaimer,
      aiModel: analysis.aiModel,
      language: lang,
    });
  } catch (error) {
    await deleteImage(stored.publicId); // do not leave an orphaned image behind
    throw error;
  }

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Crop analysis completed',
    data: toPublicScan(scan),
  });
});

/* GET /api/scans/history */
export const getScanHistory = asyncHandler(async (req, res) => {
  const { page, limit, crop, disease, farmId, healthy, from, to, sort, userId, all } = req.validatedQuery;
  const isAdmin = req.user.role === 'admin';

  const filter = {};
  if (!isAdmin) filter.user = req.user._id;
  else if (userId) filter.user = userId;
  else if (all !== 'true') filter.user = req.user._id;

  if (crop) filter.cropName = new RegExp(escapeRegex(crop), 'i');
  if (disease) filter.diseaseName = new RegExp(escapeRegex(disease), 'i');
  if (farmId) filter.farm = farmId;
  if (healthy) filter.isHealthy = healthy === 'true';

  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) {
      const end = new Date(to);
      // A date-only value (YYYY-MM-DD) means "through the end of that day".
      if (/^\d{4}-\d{2}-\d{2}$/.test(to)) end.setUTCHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  const pagination = getPagination(page, limit);
  const [scans, total] = await Promise.all([
    Scan.find(filter)
      .select(LIST_FIELDS)
      .populate('farm', 'farmName')
      .sort({ createdAt: sort === 'oldest' ? 1 : -1 })
      .skip(pagination.skip)
      .limit(pagination.limit),
    Scan.countDocuments(filter),
  ]);

  return sendSuccess(res, {
    data: { scans },
    meta: buildPageMeta({ page: pagination.page, limit: pagination.limit, total }),
  });
});

/* GET /api/scans/:id */
export const getScanById = asyncHandler(async (req, res) => {
  const scan = await loadAuthorizedScan(req.params.id, req.user);
  return sendSuccess(res, { data: { scan: toPublicScan(scan) } });
});

/* DELETE /api/scans/:id */
export const deleteScan = asyncHandler(async (req, res) => {
  const scan = await loadAuthorizedScan(req.params.id, req.user);

  await Promise.all([scan.deleteOne(), Feedback.deleteMany({ scan: scan._id })]);
  await deleteImage(scan.imagePublicId);

  return sendSuccess(res, { message: 'Scan deleted' });
});

/* GET /api/scans/compare/:id1/:id2 */
const SEVERITY_RANK = { none: 0, unknown: 1, mild: 2, moderate: 3, severe: 4 };

export const compareScans = asyncHandler(async (req, res) => {
  const { id1, id2 } = req.params;
  if (id1 === id2) throw ApiError.badRequest('Choose two different scans to compare');

  const [first, second] = await Promise.all([
    loadAuthorizedScan(id1, req.user),
    loadAuthorizedScan(id2, req.user),
  ]);

  const firstSymptoms = new Set(first.symptoms.map((s) => s.toLowerCase()));
  const secondSymptoms = new Set(second.symptoms.map((s) => s.toLowerCase()));

  const trend = (() => {
    const diff = SEVERITY_RANK[second.severity] - SEVERITY_RANK[first.severity];
    if (first.isHealthy && !second.isHealthy) return 'worsened';
    if (!first.isHealthy && second.isHealthy) return 'improved';
    return diff > 0 ? 'worsened' : diff < 0 ? 'improved' : 'unchanged';
  })();

  const comparison = {
    sameCrop: first.cropName.toLowerCase() === second.cropName.toLowerCase(),
    sameFarm: String(first.farm?._id) === String(second.farm?._id),
    daysBetween: Math.round((second.createdAt - first.createdAt) / DAY_MS),
    healthStatus: { from: first.isHealthy ? 'healthy' : 'diseased', to: second.isHealthy ? 'healthy' : 'diseased' },
    diagnosis: { from: first.diseaseName, to: second.diseaseName, changed: first.diseaseName !== second.diseaseName },
    severity: { from: first.severity, to: second.severity },
    confidenceChange: second.confidenceScore - first.confidenceScore,
    trend, // describes first -> second (for example "worsened" means second looks worse)
    symptoms: {
      added: second.symptoms.filter((s) => !firstSymptoms.has(s.toLowerCase())),
      removed: first.symptoms.filter((s) => !secondSymptoms.has(s.toLowerCase())),
      common: second.symptoms.filter((s) => firstSymptoms.has(s.toLowerCase())),
    },
  };

  return sendSuccess(res, {
    data: { scans: [toPublicScan(first), toPublicScan(second)], comparison },
  });
});
