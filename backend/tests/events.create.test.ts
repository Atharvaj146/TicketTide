import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, eventPayload, setupWithUsers, type TestApp } from './helpers.js';

describe('Creating events — POST /api/events', () => {
  let app: TestApp;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    ({ app, adminToken, userToken } = await setupWithUsers());
  });

  it('requires a token (401)', async () => {
    const res = await request(app).post('/api/events').send(eventPayload());
    expect(res.status).toBe(401);
  });

  it('rejects a tampered token (401 INVALID_TOKEN)', async () => {
    const res = await request(app).get('/api/events').set(bearer(`${userToken}tampered`));
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_TOKEN');
  });

  it('is admin only (403 for a regular user)', async () => {
    const res = await request(app).post('/api/events').set(bearer(userToken)).send(eventPayload());
    expect(res.status).toBe(403);
  });

  it('stores every required field and returns the new event', async () => {
    const res = await request(app).post('/api/events').set(bearer(adminToken)).send(eventPayload());

    expect(res.status).toBe(201);
    expect(res.body).toEqual({ id: expect.any(Number), ...eventPayload() });
  });

  it('rejects a code that already exists, ignoring case (409)', async () => {
    await createEvent(app, adminToken, { code: 'JAZZ-01' });

    const res = await request(app)
      .post('/api/events')
      .set(bearer(adminToken))
      .send(eventPayload({ code: 'jazz-01' }));

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('DUPLICATE_EVENT_CODE');
  });

  const invalidBodies: Array<[string, Record<string, unknown>]> = [
    ['blank name', { name: '  ' }],
    ['negative price', { price: -10 }],
    ['fractional seat count', { seatsAvailable: 1.5 }],
    ['negative seat count', { seatsAvailable: -1 }],
    ['unsupported category', { category: 'karaoke' }],
    ['unparseable date', { startsAt: 'someday' }],
    ['start time already passed', { startsAt: '2029-06-01T00:00:00.000Z' }],
  ];

  it.each(invalidBodies)('rejects %s with 400', async (_label, override) => {
    const res = await request(app).post('/api/events').set(bearer(adminToken)).send(eventPayload(override));

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
