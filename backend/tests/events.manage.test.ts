import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, codesOf, createEvent, setupWithUsers, TestClock, type TestApp } from './helpers.js';

describe('Listing, updating and deleting events', () => {
  let app: TestApp;
  let clock: TestClock;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    ({ app, clock, adminToken, userToken } = await setupWithUsers());
  });

  describe('GET /api/events', () => {
    it('returns upcoming events, soonest first', async () => {
      await createEvent(app, adminToken, { code: 'B', startsAt: '2030-07-01T10:00:00.000Z' });
      await createEvent(app, adminToken, { code: 'A', startsAt: '2030-02-01T10:00:00.000Z' });

      const res = await request(app).get('/api/events').set(bearer(userToken));

      expect(res.status).toBe(200);
      expect(codesOf(res.body)).toEqual(['A', 'B']);
    });

    it('leaves out events whose start time has passed', async () => {
      await createEvent(app, adminToken, { code: 'PAST', startsAt: '2030-01-05T10:00:00.000Z' });
      await createEvent(app, adminToken, { code: 'FUTURE', startsAt: '2030-04-01T10:00:00.000Z' });
      clock.set('2030-01-10T00:00:00.000Z');

      const res = await request(app).get('/api/events').set(bearer(userToken));

      expect(codesOf(res.body)).toEqual(['FUTURE']);
    });
  });

  describe('GET /api/events/:id', () => {
    it('returns one event, or 404 when it does not exist', async () => {
      const event = await createEvent(app, adminToken);

      const found = await request(app).get(`/api/events/${event.id}`).set(bearer(userToken));
      const missing = await request(app).get('/api/events/4242').set(bearer(userToken));

      expect(found.body.code).toBe(event.code);
      expect(missing.status).toBe(404);
    });
  });

  describe('PUT /api/events/:id', () => {
    it('applies a partial update and keeps the other fields', async () => {
      const event = await createEvent(app, adminToken);

      const res = await request(app)
        .put(`/api/events/${event.id}`)
        .set(bearer(adminToken))
        .send({ venue: 'NSCI Dome', price: 999 });

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ venue: 'NSCI Dome', price: 999, name: 'Rock Night', code: event.code });
    });

    it('accepts the event keeping its own code', async () => {
      const event = await createEvent(app, adminToken, { code: 'SAME' });
      const res = await request(app).put(`/api/events/${event.id}`).set(bearer(adminToken)).send({ code: 'same' });
      expect(res.status).toBe(200);
    });

    it("rejects taking another event's code (409)", async () => {
      await createEvent(app, adminToken, { code: 'FIRST' });
      const second = await createEvent(app, adminToken, { code: 'SECOND' });

      const res = await request(app).put(`/api/events/${second.id}`).set(bearer(adminToken)).send({ code: 'FIRST' });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('DUPLICATE_EVENT_CODE');
    });

    it('validates the fields it receives (400)', async () => {
      const event = await createEvent(app, adminToken);
      const res = await request(app).put(`/api/events/${event.id}`).set(bearer(adminToken)).send({ seatsAvailable: -5 });
      expect(res.status).toBe(400);
    });

    it('is admin only (403) and reports unknown ids (404)', async () => {
      const event = await createEvent(app, adminToken);

      const asUser = await request(app).put(`/api/events/${event.id}`).set(bearer(userToken)).send({ name: 'X' });
      const unknown = await request(app).put('/api/events/4242').set(bearer(adminToken)).send({ name: 'X' });

      expect(asUser.status).toBe(403);
      expect(unknown.status).toBe(404);
    });
  });

  describe('DELETE /api/events/:id', () => {
    it('removes the event (204) so it can no longer be fetched', async () => {
      const event = await createEvent(app, adminToken);

      const res = await request(app).delete(`/api/events/${event.id}`).set(bearer(adminToken));
      const after = await request(app).get(`/api/events/${event.id}`).set(bearer(adminToken));

      expect(res.status).toBe(204);
      expect(after.status).toBe(404);
    });

    it('is admin only (403) and reports unknown ids (404)', async () => {
      const event = await createEvent(app, adminToken);

      const asUser = await request(app).delete(`/api/events/${event.id}`).set(bearer(userToken));
      const unknown = await request(app).delete('/api/events/4242').set(bearer(adminToken));

      expect(asUser.status).toBe(403);
      expect(unknown.status).toBe(404);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('increases the seats available by the given amount', async () => {
      const event = await createEvent(app, adminToken, { seatsAvailable: 10 });

      const res = await request(app)
        .post(`/api/events/${event.id}/add-seats`)
        .set(bearer(adminToken))
        .send({ seats: 50 });

      expect(res.status).toBe(200);
      expect(res.body.seatsAvailable).toBe(60);
    });

    it.each([[0], [-4], [2.5], ['ten']])('rejects seats=%o with 400 and leaves seats unchanged', async (seats) => {
      const event = await createEvent(app, adminToken, { seatsAvailable: 10 });

      const res = await request(app).post(`/api/events/${event.id}/add-seats`).set(bearer(adminToken)).send({ seats });
      const after = await request(app).get(`/api/events/${event.id}`).set(bearer(adminToken));

      expect(res.status).toBe(400);
      expect(after.body.seatsAvailable).toBe(10);
    });

    it('is admin only (403) and reports unknown ids (404)', async () => {
      const event = await createEvent(app, adminToken);

      const asUser = await request(app).post(`/api/events/${event.id}/add-seats`).set(bearer(userToken)).send({ seats: 5 });
      const unknown = await request(app).post('/api/events/4242/add-seats').set(bearer(adminToken)).send({ seats: 5 });

      expect(asUser.status).toBe(403);
      expect(unknown.status).toBe(404);
    });
  });
});
