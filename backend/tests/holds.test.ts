import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, registerUser, setupWithUsers, TestClock, type EventBody, type TestApp } from './helpers.js';

/**
 * Seat holds: checkout reserves seats for a short time so they cannot be sold
 * to someone else while the buyer is paying. Unconfirmed holds expire and
 * their seats go back on sale.
 */
describe('Seat holds', () => {
  let app: TestApp;
  let clock: TestClock;
  let adminToken: string;
  let userToken: string;
  let event: EventBody;

  const hold = (tickets: unknown, token = userToken, eventId = event.id) =>
    request(app).post(`/api/events/${eventId}/holds`).set(bearer(token)).send({ tickets });
  const getHold = (id: number, token = userToken) => request(app).get(`/api/holds/${id}`).set(bearer(token));
  const confirm = (id: number, token = userToken) => request(app).post(`/api/holds/${id}/confirm`).set(bearer(token));
  const release = (id: number, token = userToken) => request(app).delete(`/api/holds/${id}`).set(bearer(token));
  const seatsLeft = async () =>
    (await request(app).get(`/api/events/${event.id}`).set(bearer(adminToken))).body.seatsAvailable as number;
  const otherUserToken = async () => (await registerUser(app, { email: 'ravi@example.com' })).token;

  beforeEach(async () => {
    ({ app, clock, adminToken, userToken } = await setupWithUsers());
    event = await createEvent(app, adminToken, { price: 1499.5, seatsAvailable: 10, startsAt: '2030-03-15T19:30:00.000Z' });
  });

  describe('POST /api/events/:id/holds', () => {
    it('requires a token (401)', async () => {
      const res = await request(app).post(`/api/events/${event.id}/holds`).send({ tickets: 1 });
      expect(res.status).toBe(401);
    });

    it('reserves the seats for 10 minutes at the current price', async () => {
      const res = await hold(3);

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        tickets: 3,
        totalPrice: 4498.5,
        status: 'active',
        createdAt: '2030-01-01T10:00:00.000Z',
        expiresAt: '2030-01-01T10:10:00.000Z',
        bookingId: null,
        event: { id: event.id, code: event.code, name: 'Rock Night' },
      });
      expect(await seatsLeft()).toBe(7);
    });

    it('never lets a hold outlive the start of the event', async () => {
      const soon = await createEvent(app, adminToken, { code: 'SOON-1', startsAt: '2030-01-01T10:04:00.000Z' });

      const res = await hold(1, userToken, soon.id);

      expect(res.body.expiresAt).toBe('2030-01-01T10:04:00.000Z');
    });

    it('rejects more tickets than seats available and leaves seats unchanged', async () => {
      const res = await hold(11);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('NOT_ENOUGH_SEATS');
      expect(await seatsLeft()).toBe(10);
    });

    it('rejects an event that has already started', async () => {
      clock.set('2030-03-15T19:30:00.000Z');

      const res = await hold(1);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('EVENT_STARTED');
    });

    it('validates the ticket count', async () => {
      const res = await hold(0);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });

    it('returns 404 for an unknown event', async () => {
      expect((await hold(1, userToken, 9999)).status).toBe(404);
    });

    it('replaces the same user’s earlier hold on the event instead of stacking them', async () => {
      const first = (await hold(3)).body;

      await hold(2);

      expect(await seatsLeft()).toBe(8);
      expect((await getHold(first.id)).body.status).toBe('released');
    });
  });

  describe('expiry', () => {
    it('puts the seats of an unconfirmed hold back on sale after 10 minutes', async () => {
      const { id } = (await hold(4)).body;

      clock.set('2030-01-01T10:10:00.000Z');

      expect(await seatsLeft()).toBe(10);
      expect((await getHold(id)).body.status).toBe('expired');
    });

    it('lets another buyer take seats that were held but not paid for', async () => {
      await hold(10);
      const otherToken = await otherUserToken();
      expect((await hold(1, otherToken)).body.error.code).toBe('NOT_ENOUGH_SEATS');

      clock.set('2030-01-01T10:10:01.000Z');

      expect((await hold(1, otherToken)).status).toBe(201);
    });
  });

  describe('POST /api/holds/:id/confirm', () => {
    it('turns the hold into a confirmed booking without taking the seats twice', async () => {
      const { id } = (await hold(3)).body;
      clock.set('2030-01-01T10:09:59.000Z');

      const res = await confirm(id);

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        tickets: 3,
        totalPrice: 4498.5,
        status: 'confirmed',
        bookedAt: '2030-01-01T10:09:59.000Z',
        event: { id: event.id },
      });
      expect(await seatsLeft()).toBe(7);
      expect((await getHold(id)).body).toMatchObject({ status: 'confirmed', bookingId: res.body.id });
      const mine = await request(app).get('/api/bookings/me').set(bearer(userToken));
      expect(mine.body).toHaveLength(1);
    });

    it('charges the price that was held, even if the admin changes it meanwhile', async () => {
      const { id } = (await hold(2)).body;
      await request(app).put(`/api/events/${event.id}`).set(bearer(adminToken)).send({ price: 5000 });

      expect((await confirm(id)).body.totalPrice).toBe(2999);
    });

    it('rejects an expired hold (409) and returns its seats', async () => {
      const { id } = (await hold(3)).body;
      clock.set('2030-01-01T10:10:00.000Z');

      const res = await confirm(id);

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('HOLD_EXPIRED');
      expect(await seatsLeft()).toBe(10);
    });

    it('cannot confirm the same hold twice', async () => {
      const { id } = (await hold(1)).body;
      await confirm(id);

      const res = await confirm(id);

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('HOLD_NOT_ACTIVE');
    });
  });

  describe('DELETE /api/holds/:id', () => {
    it('releases the seats straight away', async () => {
      const { id } = (await hold(5)).body;

      const res = await release(id);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('released');
      expect(await seatsLeft()).toBe(10);
    });

    it('cannot release a hold that is no longer active', async () => {
      const { id } = (await hold(1)).body;
      await release(id);

      expect((await release(id)).body.error.code).toBe('HOLD_NOT_ACTIVE');
    });
  });

  describe('ownership', () => {
    it('only the owner can view, confirm or release a hold (403)', async () => {
      const { id } = (await hold(2)).body;
      const otherToken = await otherUserToken();

      expect((await getHold(id, otherToken)).status).toBe(403);
      expect((await confirm(id, otherToken)).status).toBe(403);
      expect((await release(id, otherToken)).status).toBe(403);
      expect(await seatsLeft()).toBe(8);
    });

    it('returns 404 for an unknown hold', async () => {
      expect((await getHold(9999)).status).toBe(404);
    });
  });
});
