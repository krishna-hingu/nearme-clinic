export interface Clinic {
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
  coordinates?: [number, number];
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BookingPayload {
  clinicId: string;
  service: string;
  patientName: string;
  phone: string;
  appointmentDate: string;
  notes?: string;
}

export interface BookingResponse {
  success: boolean;
  data: {
    bookingReference: string;
    status: string;
    clinicName: string;
    service: string;
    appointmentDate: string;
    patientName: string;
  };
  message: string;
}

export interface PublicBookingTracking {
  bookingReference: string;
  clinicName: string;
  service: string;
  appointmentDate: string;
  status: string;
  createdAt: string;
}

export interface ChatResponse {
  success: boolean;
  data: {
    message: string;
    clinics?: Clinic[];
    aiAvailable: boolean;
  };
}
