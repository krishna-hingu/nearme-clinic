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
  distanceKm?: number;
  coordinates?: [number, number]; // [lng, lat]
}

function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Earth's mean radius in km
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function toPublic(clinic: IClinic | Record<string, unknown>, userCoords?: { lat: number; lng: number }): PublicClinic {
  const c = clinic as Record<string, unknown>;
  const loc = c.location as { type?: string; coordinates?: [number, number] } | undefined;
  const coords = loc?.coordinates;

  let distanceKm: number | undefined;
  if (userCoords && coords && coords.length === 2) {
    distanceKm = calculateDistanceKm(userCoords.lat, userCoords.lng, coords[1], coords[0]);
  }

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
    coordinates: coords,
    distanceKm,
  };
}

export async function searchClinics(query: ClinicSearchQuery): Promise<{ clinics: PublicClinic[]; total: number }> {
  const filter: Record<string, unknown> = { isActive: true };

  // Category filter
  if (query.category) {
    filter['category'] = { $regex: query.category.trim(), $options: 'i' };
  }

  // Service filter
  if (query.service) {
    filter['services'] = { $elemMatch: { $regex: query.service.trim(), $options: 'i' } };
  }

  const isGeoSearch = query.lat !== undefined && query.lng !== undefined;

  if (isGeoSearch) {
    // MongoDB GeoJSON spatial search using 2dsphere index
    const maxMeters = (query.radius ?? 50) * 1000;
    filter['location'] = {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: [query.lng, query.lat],
        },
        $maxDistance: maxMeters,
      },
    };
  } else if (query.location) {
    // Fallback: Text/regex search across city, locality, state, address
    const loc = query.location.trim();
    filter['$or'] = [
      { city: { $regex: loc, $options: 'i' } },
      { locality: { $regex: loc, $options: 'i' } },
      { state: { $regex: loc, $options: 'i' } },
      { address: { $regex: loc, $options: 'i' } },
    ];
  }

  const skip = (query.page - 1) * query.limit;

  let clinics: Record<string, unknown>[];
  let total: number;

  if (isGeoSearch) {
    // When using $near, MongoDB automatically sorts nearest first.
    clinics = await Clinic.find(filter).skip(skip).limit(query.limit).lean();
    total = clinics.length;
  } else {
    const [foundClinics, count] = await Promise.all([
      Clinic.find(filter).skip(skip).limit(query.limit).sort({ rating: -1, name: 1 }).lean(),
      Clinic.countDocuments(filter),
    ]);
    clinics = foundClinics;
    total = count;
  }

  const userCoords = isGeoSearch ? { lat: query.lat as number, lng: query.lng as number } : undefined;

  return {
    clinics: clinics.map(c => toPublic(c, userCoords)),
    total,
  };
}

export async function findClinicById(clinicId: string): Promise<PublicClinic | null> {
  const clinic = await Clinic.findOne({ _id: clinicId, isActive: true }).lean();
  return clinic ? toPublic(clinic) : null;
}
