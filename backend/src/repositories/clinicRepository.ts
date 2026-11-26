import { Clinic, IClinic } from '../models/Clinic';
import { ClinicSearchQuery } from '../validators/clinicValidators';

export interface PublicClinic {
  _id: string;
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
}

function toPublic(clinic: IClinic | Record<string, unknown>): PublicClinic {
  const c = clinic as Record<string, unknown>;
  return {
    _id: String(c._id),
    name: c.name as string,
    category: c.category as string,
    address: c.address as string,
    locality: c.locality as string,
    city: c.city as string,
    state: c.state as string,
    services: c.services as string[],
    consultationFee: c.consultationFee as number | undefined,
    phone: c.phone as string | undefined,
    rating: c.rating as number | undefined,
    ratingCount: c.ratingCount as number | undefined,
  };
}

export async function searchClinics(query: ClinicSearchQuery): Promise<{ clinics: PublicClinic[]; total: number }> {
  const filter: Record<string, unknown> = { isActive: true };

  if (query.location) {
    const loc = query.location.trim();
    filter['$or'] = [
      { city: { $regex: loc, $options: 'i' } },
      { locality: { $regex: loc, $options: 'i' } },
      { state: { $regex: loc, $options: 'i' } },
      { address: { $regex: loc, $options: 'i' } },
    ];
  }

  if (query.category) {
    filter['category'] = { $regex: query.category.trim(), $options: 'i' };
  }

  if (query.service) {
    filter['services'] = { $elemMatch: { $regex: query.service.trim(), $options: 'i' } };
  }

  const skip = (query.page - 1) * query.limit;
  const [clinics, total] = await Promise.all([
    Clinic.find(filter).skip(skip).limit(query.limit).sort({ rating: -1, name: 1 }).lean(),
    Clinic.countDocuments(filter),
  ]);

  return { clinics: clinics.map(toPublic), total };
}

export async function findClinicById(clinicId: string): Promise<PublicClinic | null> {
  const clinic = await Clinic.findOne({ _id: clinicId, isActive: true }).lean();
  return clinic ? toPublic(clinic) : null;
}
