import mongoose from 'mongoose';

const advisorySchema = new mongoose.Schema(
  {
    cropName: { type: String, required: true, trim: true, maxlength: 60 },
    diseaseName: { type: String, required: true, trim: true, maxlength: 100 },
    language: { type: String, default: 'en', trim: true },
    content: { type: String, required: true, maxlength: 10000 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

advisorySchema.index({ cropName: 1, diseaseName: 1, language: 1 });

export default mongoose.model('Advisory', advisorySchema);
