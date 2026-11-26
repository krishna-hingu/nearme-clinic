import mongoose, { Document, Schema } from 'mongoose';

export interface IClinic extends Document {
  name: string;
  category: string;
  address: string;
  locality: string;
  city: string;
  state: string;
  services: string[];
  consultationFee?: number;
  phone?: string;
  rating?: number;
  ratingCount?: number;
  isActive: boolean;
  location?: {
    type: 'Point';
    coordinates: [number, number]; // [longitude, latitude]
  };
  createdAt: Date;
  updatedAt: Date;
}

const ClinicSchema = new Schema<IClinic>(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    locality: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    services: [{ type: String, trim: true }],
    consultationFee: { type: Number },
    phone: { type: String },
    rating: { type: Number, min: 0, max: 5 },
    ratingCount: { type: Number },
    isActive: { type: Boolean, default: true },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: false,
      },
    },
  },
  { timestamps: true }
);

ClinicSchema.index({ city: 1, category: 1 });
ClinicSchema.index({ name: 'text', locality: 'text', services: 'text' });
ClinicSchema.index({ location: '2dsphere' }, { sparse: true });

export const Clinic = mongoose.model<IClinic>('Clinic', ClinicSchema);
