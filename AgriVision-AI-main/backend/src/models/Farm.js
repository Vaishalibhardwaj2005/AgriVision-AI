import mongoose from 'mongoose';

const farmSchema = new mongoose.Schema(
  {
    farmName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    location: { type: String, trim: true, maxlength: 150 },
    state: { type: String, trim: true, maxlength: 60 },
    district: { type: String, trim: true, maxlength: 60 },
    village: { type: String, trim: true, maxlength: 60 },
    area: { type: Number, min: 0 },
    areaUnit: { type: String, enum: ['acre', 'hectare', 'bigha', 'sq_meter'], default: 'acre' },
    soilType: { type: String, trim: true, maxlength: 50 },
    irrigationType: { type: String, trim: true, maxlength: 50 },
    crops: { type: [String], default: [] },
  },
  { timestamps: true }
);

export default mongoose.model('Farm', farmSchema);
