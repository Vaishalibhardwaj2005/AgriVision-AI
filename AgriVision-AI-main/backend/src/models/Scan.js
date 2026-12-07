import mongoose from 'mongoose';

const alternativeSchema = new mongoose.Schema(
  { name: { type: String, trim: true }, confidenceScore: { type: Number, min: 0, max: 100 } },
  { _id: false }
);

const scanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    farm: { type: mongoose.Schema.Types.ObjectId, ref: 'Farm', required: true },
    cropName: { type: String, trim: true, default: 'Unknown' }, // crop chosen by the user (or detected)
    detectedCropName: { type: String, trim: true }, // crop as identified by the AI
    plantImage: { type: String, required: true },
    imagePublicId: { type: String },
    isPlant: { type: Boolean, default: true },
    isHealthy: { type: Boolean, required: true },
    diseaseName: { type: String, trim: true }, // "Healthy" when no disease is visible
    scientificName: { type: String, trim: true },
    confidenceScore: { type: Number, min: 0, max: 100, default: 0 },
    severity: { type: String, enum: ['none', 'mild', 'moderate', 'severe', 'unknown'], default: 'unknown' },
    symptoms: { type: [String], default: [] },
    causes: { type: [String], default: [] },
    treatment: { type: [String], default: [] }, // organic + chemical combined
    prevention: { type: [String], default: [] },
    organicTreatment: { type: [String], default: [] },
    chemicalTreatment: { type: [String], default: [] },
    alternativeDiagnoses: { type: [alternativeSchema], default: [] },
    environmentalFactors: {
      humidityRisk: String,
      temperatureRisk: String,
      observations: String,
    },
    modelExplanation: { type: String },
    disclaimer: { type: String },
    aiModel: { type: String },
    language: { type: String, default: 'en' },
    feedbackStatus: { type: String, enum: ['none', 'submitted'], default: 'none' },
  },
  { timestamps: true }
);

scanSchema.index({ user: 1, createdAt: -1 });
scanSchema.index({ user: 1, cropName: 1 });
scanSchema.index({ user: 1, diseaseName: 1 });

export default mongoose.model('Scan', scanSchema);
