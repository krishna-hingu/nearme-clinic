import crypto from 'crypto';
import { Booking } from '../models/Booking';
import { CreateBookingBody } from '../validators/bookingValidators';

export interface CreatedBooking {
  bookingReference: string;
  status: string;
  clinicName: string;
  service: string;
  appointmentDate: string;
  patientName: string;
}

export interface PublicBookingTracking {
  bookingReference: string;
  clinicName: string;
  service: string;
  appointmentDate: string;
  status: string;
  createdAt: string;
}

function generateBookingReference(): string {
  const part1 = crypto.randomBytes(2).toString('hex').toUpperCase();
  const part2 = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `NMC-${part1}-${part2}`;
}

export async function createBooking(
  data: CreateBookingBody & { clinicName: string }
): Promise<CreatedBooking> {
  // Generate unique reference; retry once on collision (astronomically unlikely)
  let bookingReference = generateBookingReference();
  let attempts = 0;
  while (attempts < 3) {
    try {
      const booking = await Booking.create({
        bookingReference,
        clinicId: data.clinicId,
        clinicName: data.clinicName,
        patientName: data.patientName,
        phone: data.phone,
        service: data.service,
        appointmentDate: data.appointmentDate,
        notes: data.notes,
        status: 'requested',
      });

      return {
        bookingReference: booking.bookingReference,
        status: booking.status,
        clinicName: booking.clinicName,
        service: booking.service,
        appointmentDate: booking.appointmentDate,
        patientName: booking.patientName,
      };
    } catch (err: unknown) {
      const e = err as { code?: number };
      if (e.code === 11000 && attempts < 2) {
        // Unique index violation — regenerate reference
        bookingReference = generateBookingReference();
        attempts++;
      } else {
        throw err;
      }
    }
  }
  throw new Error('Failed to generate a unique booking reference after multiple attempts.');
}

export async function findBookingByReference(reference: string): Promise<PublicBookingTracking | null> {
  const booking = await Booking.findOne({ bookingReference: reference })
    .select('bookingReference clinicName service appointmentDate status createdAt')
    .lean();

  if (!booking) return null;

  return {
    bookingReference: booking.bookingReference,
    clinicName: booking.clinicName,
    service: booking.service,
    appointmentDate: booking.appointmentDate,
    status: booking.status,
    createdAt: (booking.createdAt as Date).toISOString(),
  };
}
