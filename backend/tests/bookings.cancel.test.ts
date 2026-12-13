import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, registerUser, setupWithUsers, TestClock, type EventBody, type TestApp } from './helpers.js';

describe('My bookings and cancellation', () => {
  let app: TestApp;
  let clock: TestClock;
  let adminToken: string;
  let userToken: string;
  let event: EventBody;

  const book = async (tickets: number, token = userToken, eventId = event.id) =>
    (await request(app).post(`/api/events/${eventId}/book`).set(bearer(token)).send({ tickets })).body as {
      id: number;
    };

  const cancel = (bookingId: number, token = userToken) =>
    request(app).post(`/api/bookings/${bookingId}/cancel`).set(bearer(token));

  const seatsLeft = async () =>
    (await request(app).get(`/api/events/${event.id}`).set(bearer(adminToken))).body.seatsAvailable as number;

  beforeEach(async () => {
    ({ app, clock, adminToken, userToken } = await setupWithUsers());
    event = await createEvent(app, adminToken, { seatsAvailable: 20, startsAt: '2030-03-15T19:30:00.000Z' });
  });

  describe('GET /api/bookings/me', () => {
    it('requires a token (401)', async () => {
      expect((await request(app).get('/api/bookings/me')).status).toBe(401);
    });

    it("lists only the current user's bookings, newest first, with event details", async () => {
      const other = await createEvent(app, adminToken, { code: 'JAZZ', name: 'Jazz Evening' });
      const first = await book(1);
      clock.set('2030-01-02T10:00:00.000Z');
      const second = await book(2, userToken, other.id);
      const stranger = (await registerUser(app, { email: 'ravi@example.com' })).token;
      await book(5, stranger);

      const res = await request(app).get('/api/bookings/me').set(bearer(userToken));

      expect(res.status).toBe(200);
      expect(res.body.map((b: { id: number }) => b.id)).toEqual([second.id, first.id]);
      expect(res.body[0].event).toMatchObject({ code: 'JAZZ', name: 'Jazz Evening' });
    });

    it('returns an empty list when the user has no bookings', async () => {
      const res = await request(app).get('/api/bookings/me').set(bearer(userToken));
      expect(res.body).toEqual([]);
    });
  });

  describe('POST /api/bookings/:id/cancel', () => {
    it('marks the booking cancelled and returns its tickets to the event', async () => {
      const booking = await book(4);
      clock.set('2030-01-05T12:00:00.000Z');

      const res = await cancel(booking.id);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({ id: booking.id, status: 'cancelled', cancelledAt: '2030-01-05T12:00:00.000Z' });
      expect(await seatsLeft()).toBe(20);
    });

    it('keeps the cancelled booking in the history', async () => {
      const booking = await book(1);
      await cancel(booking.id);

      const res = await request(app).get('/api/bookings/me').set(bearer(userToken));

      expect(res.body).toEqual([expect.objectContaining({ id: booking.id, status: 'cancelled' })]);
    });

    it('cannot cancel the same booking twice (409) or return seats twice', async () => {
      const booking = await book(4);
      await cancel(booking.id);

      const res = await cancel(booking.id);

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('ALREADY_CANCELLED');
      expect(await seatsLeft()).toBe(20);
    });

    it('only lets the user who made the booking cancel it — not other users or admins (403)', async () => {
      const booking = await book(4);
      const stranger = (await registerUser(app, { email: 'ravi@example.com' })).token;

      const byStranger = await cancel(booking.id, stranger);
      const byAdmin = await cancel(booking.id, adminToken);

      expect(byStranger.status).toBe(403);
      expect(byAdmin.status).toBe(403);
      expect(await seatsLeft()).toBe(16);
    });

    it('cannot cancel once the event has started', async () => {
      const booking = await book(4);
      clock.set('2030-03-15T19:30:00.000Z');

      const res = await cancel(booking.id);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('EVENT_STARTED');
      expect(await seatsLeft()).toBe(16);
    });

    it('returns 404 for an unknown booking', async () => {
      expect((await cancel(4242)).status).toBe(404);
    });
  });
});
