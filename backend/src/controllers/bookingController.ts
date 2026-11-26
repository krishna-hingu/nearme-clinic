import { Request, Response, NextFunction } from 'express';
import { createBookingSchema } from '../validators/bookingValidators';
import { findClinicById } from '../repositories/clinicRepository';
import { createBooking, findBookingByReference } from '../repositories/bookingRepository';

export async function postBooking(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = createBookingSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ success: false, error: 'Validation failed', details: parsed.error.format() });
      return;
    }

    const { clinicId, service, appointmentDate } = parsed.data;

    const clinic = await findClinicById(clinicId);
    if (!clinic) {
      res.status(404).json({ success: false, error: 'Clinic not found' });
      return;
    }

    const serviceOffered = clinic.services.some(
      s => s.toLowerCase().trim() === service.toLowerCase().trim()
    );
    if (!serviceOffered) {
      res.status(400).json({ success: false, error: 'Service not offered by this clinic' });
      return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const apptDate = new Date(appointmentDate);
    if (apptDate < today) {
      res.status(400).json({ success: false, error: 'Appointment date cannot be in the past' });
      return;
    }

    const booking = await createBooking({ ...parsed.data, clinicName: clinic.name });

    res.status(201).json({
      success: true,
      data: booking,
      message: 'Booking request submitted. The clinic will confirm your appointment.',
    });
  } catch (error) {
    next(error);
  }
}

const REFERENCE_REGEX = /^NMC-[0-9A-F]{4}-[0-9A-F]{4}$/;

export async function getBookingByReference(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { reference } = req.params;

    if (!REFERENCE_REGEX.test(reference)) {
      res.status(400).json({ success: false, error: 'Invalid booking reference format. Expected NMC-XXXX-XXXX.' });
      return;
    }

    const booking = await findBookingByReference(reference);

    if (!booking) {
      res.status(404).json({ success: false, error: 'Booking not found. Please check your reference.' });
      return;
    }

    res.json({ success: true, data: booking });
  } catch (error) {
    next(error);
  }
}
