import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    scan: { type: mongoose.Schema.Types.ObjectId, ref: 'Scan', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    isPredictionCorrect: { type: Boolean, required: true },
    comment: { type: String, trim: true, maxlength: 1000 },
  },
  { timestamps: true }
);

// One feedback entry per user per scan (resubmitting updates it).
feedbackSchema.index({ user: 1, scan: 1 }, { unique: true });

export default mongoose.model('Feedback', feedbackSchema);
