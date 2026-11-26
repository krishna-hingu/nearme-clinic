import request from 'supertest';
import app from '../src/app';
import { connectDatabase, disconnectDatabase } from '../src/config/database';
import { Booking } from '../src/models/Booking';

describe('API Health and Safety Routes', () => {
  it('GET /api/health returns status ok and database indicator', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data).toHaveProperty('database');
    expect(res.body.data).toHaveProperty('timestamp');
  });

  it('GET /api/nonexistent returns controlled 404', async () => {
    const res = await request(app).get('/api/nonexistent');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('Route not found');
  });

  it('GET /api/bookings returns 404 (no unrestricted booking list)', async () => {
    const res = await request(app).get('/api/bookings');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('POST /api/ai/chat rejects medical diagnosis and redirects safely', async () => {
    const res = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'Can you diagnose my chest pain symptoms and prescribe medication?' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.aiAvailable).toBe(false);
    expect(res.body.data.message).toMatch(/cannot provide medical advice|diagnos|emergency/i);
  });
});

describe('Booking Reference and Tracking', () => {
  // These tests hit MongoDB Atlas over the network — increase timeout to 30 s
  jest.setTimeout(30000);

  beforeAll(async () => {
    await connectDatabase();
  }, 30000);

  afterAll(async () => {
    await disconnectDatabase();
  });

  const REFERENCE_PATTERN = /^NMC-[0-9A-F]{4}-[0-9A-F]{4}$/;

  it('GET /api/bookings/INVALID-REF returns 400', async () => {
    const res = await request(app).get('/api/bookings/INVALID-REF');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/invalid.*booking reference/i);
  });

  it('GET /api/bookings/NMC-0000-0000 returns 404 for unknown reference', async () => {
    const res = await request(app).get('/api/bookings/NMC-0000-0000');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toMatch(/booking not found/i);
  });

  it('POST /api/bookings returns bookingReference in NMC-XXXX-XXXX format', async () => {
    // First get a real clinic id from the DB
    const clinicsRes = await request(app).get('/api/clinics?limit=1');
    expect(clinicsRes.status).toBe(200);

    if (clinicsRes.body.data?.clinics?.length > 0) {
      const clinic = clinicsRes.body.data.clinics[0];
      const service = clinic.services[0];

      // Use a future date
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 7);
      const dateStr = futureDate.toISOString().split('T')[0];

      const res = await request(app)
        .post('/api/bookings')
        .send({
          clinicId: clinic._id,
          service,
          patientName: 'Test Patient',
          phone: '9876543210',
          appointmentDate: dateStr,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.bookingReference).toBeDefined();
      expect(REFERENCE_PATTERN.test(res.body.data.bookingReference)).toBe(true);
      expect(res.body.data.status).toBe('requested');

      // Verify the tracking endpoint works for the returned reference
      const ref = res.body.data.bookingReference;
      const trackRes = await request(app).get(`/api/bookings/${ref}`);
      expect(trackRes.status).toBe(200);
      expect(trackRes.body.success).toBe(true);
      expect(trackRes.body.data.bookingReference).toBe(ref);
      expect(trackRes.body.data.status).toBe('requested');

      // Verify phone and notes are NOT in the public tracking response
      expect(trackRes.body.data).not.toHaveProperty('phone');
      expect(trackRes.body.data).not.toHaveProperty('notes');
      expect(trackRes.body.data).not.toHaveProperty('patientName');

      // Clean up test booking
      await Booking.deleteOne({ bookingReference: ref });
    }
  });

  it('POST /api/ai/chat with valid clinic query returns success', async () => {
    const res = await request(app)
      .post('/api/ai/chat')
      .send({ message: 'Find a dental clinic in Mumbai' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty('message');
    expect(typeof res.body.data.aiAvailable).toBe('boolean');
  });
});
