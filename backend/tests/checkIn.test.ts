import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, registerUser, setupWithUsers, TestClock, type EventBody, type TestApp } from './helpers.js';

/**
 * QR tickets: each confirmed booking has a signed code that the owner can
 * show; door staff (admins) scan it once to let the holder in.
 */
describe('Tickets and door check-in', () => {
  let app: TestApp;
  let clock: TestClock;
  let adminToken: string;
  let userToken: string;
  let event: EventBody;
  let bookingId: number;

  const ticket = (id = bookingId, token = userToken) =>
    request(app).get(`/api/bookings/${id}/ticket`).set(bearer(token));
  const checkIn = (code: unknown, token = adminToken) =>
    request(app).post('/api/check-in').set(bearer(token)).send({ code });
  const codeFor = async (id = bookingId) => (await ticket(id)).body.code as string;

  beforeEach(async () => {
    ({ app, clock, adminToken, userToken } = await setupWithUsers());
    event = await createEvent(app, adminToken, { seatsAvailable: 10, startsAt: '2030-03-15T19:30:00.000Z' });
    bookingId = (await request(app).post(`/api/events/${event.id}/book`).set(bearer(userToken)).send({ tickets: 2 })).body.id;
  });

  describe('GET /api/bookings/:id/ticket', () => {
    it('gives the owner a signed code for the booking', async () => {
      const res = await ticket();

      expect(res.status).toBe(200);
      expect(res.body).toEqual({ bookingId, code: expect.stringMatching(new RegExp(`^TT1\\.${bookingId}\\.[A-Za-z0-9_-]{22}$`)) });
    });

    it('only the owner can get it (403), and it must exist (404)', async () => {
      const other = (await registerUser(app, { email: 'ravi@example.com' })).token;
      expect((await ticket(bookingId, other)).status).toBe(403);
      expect((await ticket(9999)).status).toBe(404);
    });

    it('is not issued for a cancelled booking (409)', async () => {
      await request(app).post(`/api/bookings/${bookingId}/cancel`).set(bearer(userToken));

      const res = await ticket();

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('BOOKING_CANCELLED');
    });
  });

  describe('POST /api/check-in', () => {
    it('admits a valid ticket once and records the time', async () => {
      const code = await codeFor();
      clock.set('2030-03-15T19:05:00.000Z');

      const res = await checkIn(code);

      expect(res.status).toBe(200);
      expect(res.body).toMatchObject({
        id: bookingId,
        tickets: 2,
        status: 'confirmed',
        checkedInAt: '2030-03-15T19:05:00.000Z',
        event: { id: event.id, name: 'Rock Night' },
      });
      const mine = await request(app).get('/api/bookings/me').set(bearer(userToken));
      expect(mine.body[0].checkedInAt).toBe('2030-03-15T19:05:00.000Z');
    });

    it('rejects a second scan of the same ticket, saying when it was used (409)', async () => {
      const code = await codeFor();
      clock.set('2030-03-15T19:05:00.000Z');
      await checkIn(code);
      clock.set('2030-03-15T19:20:00.000Z');

      const res = await checkIn(code);

      expect(res.status).toBe(409);
      expect(res.body.error).toMatchObject({ code: 'ALREADY_CHECKED_IN', details: { checkedInAt: '2030-03-15T19:05:00.000Z' } });
    });

    it('rejects forged, altered and malformed codes (400)', async () => {
      const [prefix, id, signature] = (await codeFor()).split('.');

      for (const code of [`${prefix}.${Number(id) + 1}.${signature}`, `${prefix}.${id}.${'A'.repeat(22)}`, 'not-a-ticket']) {
        const res = await checkIn(code);
        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe('INVALID_TICKET');
      }
    });

    it('rejects the ticket of a cancelled booking (409)', async () => {
      const code = await codeFor();
      await request(app).post(`/api/bookings/${bookingId}/cancel`).set(bearer(userToken));

      const res = await checkIn(code);

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('TICKET_CANCELLED');
    });

    it('treats a validly signed code for a booking that no longer exists as invalid', async () => {
      const code = await codeFor();
      await request(app).delete(`/api/events/${event.id}`).set(bearer(adminToken));

      expect((await checkIn(code)).body.error.code).toBe('INVALID_TICKET');
    });

    it('is for door staff only: admins (403 for users, 401 without a token)', async () => {
      const code = await codeFor();
      expect((await checkIn(code, userToken)).status).toBe(403);
      expect((await request(app).post('/api/check-in').send({ code })).status).toBe(401);
    });

    it('requires a code (400)', async () => {
      expect((await checkIn(undefined)).body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('bookings and check-in', () => {
    it('new bookings start not checked in', async () => {
      const mine = await request(app).get('/api/bookings/me').set(bearer(userToken));
      expect(mine.body[0].checkedInAt).toBeNull();
    });

    it('a checked-in booking can no longer be cancelled (409)', async () => {
      await checkIn(await codeFor());

      const res = await request(app).post(`/api/bookings/${bookingId}/cancel`).set(bearer(userToken));

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('ALREADY_CHECKED_IN');
    });
  });
});
