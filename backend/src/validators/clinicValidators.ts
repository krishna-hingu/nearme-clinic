import { z } from 'zod';

export const clinicSearchSchema = z.object({
  location: z.string().max(100).optional(),
  service: z.string().max(100).optional(),
  category: z.string().max(100).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radius: z.coerce.number().min(1).max(500).default(50).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export type ClinicSearchQuery = z.infer<typeof clinicSearchSchema>;
