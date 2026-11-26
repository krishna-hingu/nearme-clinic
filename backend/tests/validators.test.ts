import { createBookingSchema } from '../src/validators/bookingValidators';
import { clinicSearchSchema } from '../src/validators/clinicValidators';
import { chatMessageSchema } from '../src/validators/aiValidators';

describe('Validators Unit Tests', () => {
  describe('createBookingSchema', () => {
    it('accepts a valid booking payload', () => {
      const validData = {
        clinicId: '507f1f77bcf86cd799439011',
        service: 'Dental Consultation',
        patientName: 'Jane Doe',
        phone: '+91 9876543210',
        appointmentDate: '2026-12-15',
        notes: 'First time visit',
      };
      const result = createBookingSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it('rejects an invalid clinicId length', () => {
      const invalidData = {
        clinicId: 'invalid-id-too-short',
        service: 'Dental',
        patientName: 'Jane',
        phone: '1234567890',
        appointmentDate: '2026-12-15',
      };
      const result = createBookingSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('rejects invalid appointment date format', () => {
      const invalidData = {
        clinicId: '507f1f77bcf86cd799439011',
        service: 'Dental',
        patientName: 'Jane',
        phone: '1234567890',
        appointmentDate: '15-12-2026', // wrong format, expects YYYY-MM-DD
      };
      const result = createBookingSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it('rejects too short patient name', () => {
      const invalidData = {
        clinicId: '507f1f77bcf86cd799439011',
        service: 'Dental',
        patientName: 'J',
        phone: '1234567890',
        appointmentDate: '2026-12-15',
      };
      const result = createBookingSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });
  });

  describe('clinicSearchSchema', () => {
    it('applies default pagination values', () => {
      const result = clinicSearchSchema.safeParse({});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(12);
      }
    });

    it('parses valid search query with location and service', () => {
      const result = clinicSearchSchema.safeParse({
        location: 'Pune',
        service: 'Dental',
        page: '2',
        limit: '10',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.location).toBe('Pune');
        expect(result.data.service).toBe('Dental');
        expect(result.data.page).toBe(2);
        expect(result.data.limit).toBe(10);
      }
    });

    it('rejects negative or zero page number', () => {
      const result = clinicSearchSchema.safeParse({ page: '0' });
      expect(result.success).toBe(false);
    });
  });

  describe('chatMessageSchema', () => {
    it('accepts valid non-empty chat message', () => {
      const result = chatMessageSchema.safeParse({
        message: 'Find a dental clinic in Pune',
      });
      expect(result.success).toBe(true);
    });

    it('rejects empty message', () => {
      const result = chatMessageSchema.safeParse({ message: '' });
      expect(result.success).toBe(false);
    });
  });
});
