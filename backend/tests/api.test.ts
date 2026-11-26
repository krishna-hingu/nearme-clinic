import request from 'supertest';
import app from '../src/app';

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

  it('GET /api/bookings returns 404 (ADR-004: No public unrestricted booking list)', async () => {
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
