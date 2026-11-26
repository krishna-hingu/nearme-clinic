import mongoose, { Document, Schema } from 'mongoose';

export type BookingStatus = 'requested' | 'accepted' | 'rejected' | 'cancelled' | 'completed';

export interface IBooking extends Document {
  bookingReference: string;
  clinicId: mongoose.Types.ObjectId;
  clinicName: string;
  patientName: string;
  phone: string;
  service: string;
  appointmentDate: string;
  notes?: string;
  status: BookingStatus;
  createdAt: Date;
  updatedAt: Date;
}

const BookingSchema = new Schema<IBooking>(
  {
    bookingReference: { type: String, required: true, unique: true },
    clinicId: { type: Schema.Types.ObjectId, ref: 'Clinic', required: true },
    clinicName: { type: String, required: true },
    patientName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    service: { type: String, required: true, trim: true },
    appointmentDate: { type: String, required: true },
    notes: { type: String, maxlength: 500 },
    status: {
      type: String,
      enum: ['requested', 'accepted', 'rejected', 'cancelled', 'completed'],
      default: 'requested',
    },
  },
  { timestamps: true }
);

BookingSchema.index({ clinicId: 1, appointmentDate: 1 });

export const Booking = mongoose.model<IBooking>('Booking', BookingSchema);
