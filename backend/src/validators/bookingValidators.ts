import { z } from 'zod';

export const createBookingSchema = z.object({
  clinicId: z.string().length(24, 'Invalid clinic ID'),
  service: z.string().min(2).max(100),
  patientName: z.string().min(2).max(100),
  phone: z.string().min(7).max(20),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD format'),
  notes: z.string().max(500).optional(),
});

export type CreateBookingBody = z.infer<typeof createBookingSchema>;
