import mongoose from 'mongoose';
import Farm from '../models/Farm.js';
import Feedback from '../models/Feedback.js';
import Scan from '../models/Scan.js';
import User from '../models/User.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/responseHelper.js';

const MONTHS_BACK = 6;

/* ---------- reusable aggregation pieces ---------- */

const totalsStage = [
  {
    $group: {
      _id: null,
      total: { $sum: 1 },
      healthy: { $sum: { $cond: ['$isHealthy', 1, 0] } },
      diseased: { $sum: { $cond: ['$isHealthy', 0, 1] } },
    },
  },
];

const diseaseDistributionStages = [
  { $match: { isHealthy: false } },
  { $group: { _id: '$diseaseName', count: { $sum: 1 } } },
  { $sort: { count: -1 } },
  { $limit: 10 },
  { $project: { _id: 0, disease: '$_id', count: 1 } },
];

const cropStatsStages = [
  {
    $group: {
      _id: '$cropName',
      scans: { $sum: 1 },
      healthy: { $sum: { $cond: ['$isHealthy', 1, 0] } },
      diseased: { $sum: { $cond: ['$isHealthy', 0, 1] } },
    },
  },
  { $sort: { scans: -1 } },
  { $limit: 10 },
  { $project: { _id: 0, crop: '$_id', scans: 1, healthy: 1, diseased: 1 } },
];

const monthlyStages = (since) => [
  { $match: { createdAt: { $gte: since } } },
  {
    $group: {
      _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
      total: { $sum: 1 },
      healthy: { $sum: { $cond: ['$isHealthy', 1, 0] } },
      diseased: { $sum: { $cond: ['$isHealthy', 0, 1] } },
    },
  },
];

const monthStart = (monthsAgo) => {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsAgo, 1));
};

/** Fills months that had no scans with zeros so charts always get a continuous series. */
const fillMonths = (rows) => {
  const byKey = new Map(rows.map((r) => [`${r._id.year}-${r._id.month}`, r]));
  const series = [];
  for (let i = MONTHS_BACK - 1; i >= 0; i -= 1) {
    const date = monthStart(i);
    const key = `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}`;
    const row = byKey.get(key);
    series.push({
      month: `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`,
      label: date.toLocaleString('en-US', { month: 'short', timeZone: 'UTC' }),
      total: row?.total ?? 0,
      healthy: row?.healthy ?? 0,
      diseased: row?.diseased ?? 0,
    });
  }
  return series;
};

const unpackTotals = (rows) => rows[0] ?? { total: 0, healthy: 0, diseased: 0 };

/* ---------- GET /api/dashboard/user ---------- */
export const getUserDashboard = asyncHandler(async (req, res) => {
  const userId = new mongoose.Types.ObjectId(req.user.id);
  const mine = { $match: { user: userId } };

  const [totalFarms, totalsRows, cropRows, recentScans, distribution, monthlyRows] = await Promise.all([
    Farm.countDocuments({ owner: userId }),
    Scan.aggregate([mine, ...totalsStage]),
    Scan.aggregate([mine, ...cropStatsStages]),
    Scan.find({ user: userId })
      .select('cropName plantImage isHealthy diseaseName confidenceScore severity createdAt')
      .sort({ createdAt: -1 })
      .limit(5),
    Scan.aggregate([mine, ...diseaseDistributionStages]),
    Scan.aggregate([mine, ...monthlyStages(monthStart(MONTHS_BACK - 1))]),
  ]);

  const totals = unpackTotals(totalsRows);

  return sendSuccess(res, {
    data: {
      totalFarms,
      totalScans: totals.total,
      healthyScans: totals.healthy,
      diseaseDetections: totals.diseased,
      mostScannedCrop: cropRows[0]?.crop ?? null,
      cropStats: cropRows,
      recentScans,
      diseaseDistribution: distribution,
      monthlyTrends: fillMonths(monthlyRows),
    },
  });
});

/* ---------- GET /api/dashboard/admin ---------- */
export const getAdminDashboard = asyncHandler(async (req, res) => {
  const [totalUsers, totalFarms, totalsRows, recentUsers, distribution, monthlyRows, cropRows, feedbackRows] =
    await Promise.all([
      User.countDocuments(),
      Farm.countDocuments(),
      Scan.aggregate(totalsStage),
      User.find().select('name email role createdAt').sort({ createdAt: -1 }).limit(5),
      Scan.aggregate(diseaseDistributionStages),
      Scan.aggregate(monthlyStages(monthStart(MONTHS_BACK - 1))),
      Scan.aggregate(cropStatsStages),
      Feedback.aggregate([
        {
          $group: {
            _id: null,
            count: { $sum: 1 },
            averageRating: { $avg: '$rating' },
            correct: { $sum: { $cond: ['$isPredictionCorrect', 1, 0] } },
          },
        },
      ]),
    ]);

  const totals = unpackTotals(totalsRows);
  const feedback = feedbackRows[0];

  return sendSuccess(res, {
    data: {
      totalUsers,
      totalFarms,
      totalScans: totals.total,
      totalDiseaseDetections: totals.diseased,
      healthyScans: totals.healthy,
      recentUsers,
      diseaseDistribution: distribution,
      monthlyAnalytics: fillMonths(monthlyRows),
      cropStatistics: cropRows,
      feedbackSummary: {
        totalFeedback: feedback?.count ?? 0,
        averageRating: feedback ? Number(feedback.averageRating.toFixed(2)) : null,
        predictionAccuracyPercent: feedback ? Math.round((feedback.correct / feedback.count) * 100) : null,
      },
    },
  });
});
