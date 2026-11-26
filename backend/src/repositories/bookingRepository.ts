import { Booking } from '../models/Booking';
import { CreateBookingBody } from '../validators/bookingValidators';

export interface CreatedBooking {
  bookingId: string;
  status: string;
  clinicName: string;
  service: string;
  appointmentDate: string;
  patientName: string;
}

export async function createBooking(
  data: CreateBookingBody & { clinicName: string }
): Promise<CreatedBooking> {
  const booking = await Booking.create({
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
    bookingId: booking._id.toString(),
    status: booking.status,
    clinicName: booking.clinicName,
    service: booking.service,
    appointmentDate: booking.appointmentDate,
    patientName: booking.patientName,
  };
}
