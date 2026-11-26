const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export async function fetchClinics(params: {
  location?: string;
  service?: string;
  category?: string;
  lat?: number;
  lng?: number;
  radius?: number;
  page?: number;
  limit?: number;
}) {
  const query = new URLSearchParams();
  if (params.location) query.set('location', params.location);
  if (params.service) query.set('service', params.service);
  if (params.category) query.set('category', params.category);
  if (params.lat !== undefined) query.set('lat', String(params.lat));
  if (params.lng !== undefined) query.set('lng', String(params.lng));
  if (params.radius !== undefined) query.set('radius', String(params.radius));
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));

  const res = await fetch(`${API_URL}/api/clinics?${query}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch clinics');
  return res.json();
}

export async function postBooking(payload: {
  clinicId: string;
  service: string;
  patientName: string;
  phone: string;
  appointmentDate: string;
  notes?: string;
}) {
  const res = await fetch(`${API_URL}/api/bookings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Booking failed');
  return data;
}

export async function fetchBookingByReference(reference: string) {
  const res = await fetch(`${API_URL}/api/bookings/${encodeURIComponent(reference)}`, {
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Booking not found');
  return data;
}

export async function sendChatMessage(message: string) {
  const res = await fetch(`${API_URL}/api/ai/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message }),
  });
  if (!res.ok) throw new Error('Chat request failed');
  return res.json();
}
