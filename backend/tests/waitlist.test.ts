import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, registerUser, setupWithUsers, TestClock, type EventBody, type TestApp } from './helpers.js';

/**
 * Waitlist: when an event cannot sell the number of seats someone wants, they
 * can queue. Whenever seats free up (a cancellation, a released or expired
 * hold, more seats added) the earliest entry that fits is offered the seats as
 * a 30-minute hold.
 */
describe('Waitlist', () => {
  let app: TestApp;
  let clock: TestClock;
  let adminToken: string;
  let buyerToken: string;
  let event: EventBody;

  const join = (token: string, tickets: unknown, eventId = event.id) =>
    request(app).post(`/api/events/${eventId}/waitlist`).set(bearer(token)).send({ tickets });
  const mine = async (token: string) => (await request(app).get('/api/waitlist/me').set(bearer(token))).body;
  const leave = (token: string, id: number) => request(app).delete(`/api/waitlist/${id}`).set(bearer(token));
  const book = async (token: string, tickets: number) =>
    (await request(app).post(`/api/events/${event.id}/book`).set(bearer(token)).send({ tickets })).body;
  const cancel = (token: string, bookingId: number) =>
    request(app).post(`/api/bookings/${bookingId}/cancel`).set(bearer(token));
  const seatsLeft = async () =>
    (await request(app).get(`/api/events/${event.id}`).set(bearer(adminToken))).body.seatsAvailable as number;
  const newUser = async (name: string) => (await registerUser(app, { name, email: `${name}@example.com` })).token;

  beforeEach(async () => {
    ({ app, clock, adminToken, userToken: buyerToken } = await setupWithUsers());
    event = await createEvent(app, adminToken, { seatsAvailable: 10, startsAt: '2030-03-15T19:30:00.000Z' });
  });

  describe('joining — POST /api/events/:id/waitlist', () => {
    it('requires a token (401)', async () => {
      expect((await request(app).post(`/api/events/${event.id}/waitlist`).send({ tickets: 1 })).status).toBe(401);
    });

    it('queues the user when the event is sold out', async () => {
      await book(buyerToken, 10);
      const waiter = await newUser('waiter');

      const res = await join(waiter, 2);

      expect(res.status).toBe(201);
      expect(res.body).toMatchObject({
        id: expect.any(Number),
        tickets: 2,
        status: 'waiting',
        position: 1,
        joinedAt: '2030-01-01T10:00:00.000Z',
        hold: null,
        event: { id: event.id, name: 'Rock Night' },
      });
    });

    it('also queues the user when fewer seats are left than they need', async () => {
      await book(buyerToken, 9);

      expect((await join(await newUser('waiter'), 2)).status).toBe(201);
    });

    it('refuses when enough seats are available: just book them (400)', async () => {
      const res = await join(buyerToken, 2);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('SEATS_AVAILABLE');
    });

    it('refuses a second place in the same queue (409)', async () => {
      await book(buyerToken, 10);
      const waiter = await newUser('waiter');
      await join(waiter, 1);

      const res = await join(waiter, 3);

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('ALREADY_ON_WAITLIST');
    });

    it('refuses an event that has started, an unknown event and a bad ticket count', async () => {
      const waiter = await newUser('waiter');
      expect((await join(waiter, 0)).body.error.code).toBe('VALIDATION_ERROR');
      expect((await join(waiter, 1, 9999)).status).toBe(404);

      clock.set('2030-03-15T19:30:00.000Z');
      expect((await join(waiter, 1)).body.error.code).toBe('EVENT_STARTED');
    });

    it('numbers people in the order they joined', async () => {
      await book(buyerToken, 10);
      const first = await newUser('first');
      const second = await newUser('second');
      await join(first, 1);
      await join(second, 1);

      expect((await mine(second))[0].position).toBe(2);
      expect((await mine(first))[0].position).toBe(1);
    });
  });

  describe('offering freed seats', () => {
    it('offers seats from a cancellation to the first person in line as a 30-minute hold', async () => {
      const booking = await book(buyerToken, 10);
      const waiter = await newUser('waiter');
      await join(waiter, 2);

      await cancel(buyerToken, booking.id);

      const [entry] = await mine(waiter);
      expect(entry).toMatchObject({
        status: 'offered',
        position: null,
        hold: { id: expect.any(Number), expiresAt: '2030-01-01T10:30:00.000Z' },
      });
      expect(await seatsLeft()).toBe(8);
    });

    it('skips people who need more seats than are free, without losing their place', async () => {
      await book(buyerToken, 7);
      const small = await book(buyerToken, 3);
      const big = await newUser('big');
      const smallWaiter = await newUser('small');
      await join(big, 5);
      await join(smallWaiter, 2);

      await cancel(buyerToken, small.id);

      expect((await mine(big))[0]).toMatchObject({ status: 'waiting', position: 1 });
      expect((await mine(smallWaiter))[0].status).toBe('offered');
    });

    it('offers seats from an expired hold', async () => {
      await request(app).post(`/api/events/${event.id}/holds`).set(bearer(buyerToken)).send({ tickets: 10 });
      const waiter = await newUser('waiter');
      await join(waiter, 1);

      clock.set('2030-01-01T10:10:00.000Z');

      expect((await mine(waiter))[0].status).toBe('offered');
    });

    it('offers seats the admin adds', async () => {
      await book(buyerToken, 10);
      const waiter = await newUser('waiter');
      await join(waiter, 4);

      await request(app).post(`/api/events/${event.id}/add-seats`).set(bearer(adminToken)).send({ seats: 4 });

      expect((await mine(waiter))[0].status).toBe('offered');
    });

    it('shows the entry as booked once the offer is confirmed', async () => {
      const booking = await book(buyerToken, 10);
      const waiter = await newUser('waiter');
      await join(waiter, 2);
      await cancel(buyerToken, booking.id);
      const [offer] = await mine(waiter);

      const res = await request(app).post(`/api/holds/${offer.hold.id}/confirm`).set(bearer(waiter));

      expect(res.status).toBe(201);
      expect((await mine(waiter))[0].status).toBe('booked');
    });

    it('passes the seats to the next person when an offer is missed', async () => {
      const booking = await book(buyerToken, 10);
      const first = await newUser('first');
      const second = await newUser('second');
      await join(first, 10);
      await join(second, 10);
      await cancel(buyerToken, booking.id);
      expect((await mine(first))[0].status).toBe('offered');

      clock.set('2030-01-01T10:30:00.000Z');

      expect((await mine(first))[0].status).toBe('missed');
      expect((await mine(second))[0]).toMatchObject({
        status: 'offered',
        hold: { expiresAt: '2030-01-01T11:00:00.000Z' },
      });
    });
  });

  describe('leaving — DELETE /api/waitlist/:id', () => {
    it('removes the user from the queue so they are not offered seats', async () => {
      const booking = await book(buyerToken, 10);
      const waiter = await newUser('waiter');
      const { id } = (await join(waiter, 1)).body;

      const res = await leave(waiter, id);
      await cancel(buyerToken, booking.id);

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('left');
      expect((await mine(waiter))[0].status).toBe('left');
      expect(await seatsLeft()).toBe(10);
    });

    it('lets the user join again after leaving', async () => {
      await book(buyerToken, 10);
      const waiter = await newUser('waiter');
      await leave(waiter, (await join(waiter, 1)).body.id);

      expect((await join(waiter, 1)).status).toBe(201);
    });

    it('only the owner can leave (403), only while waiting (409)', async () => {
      const booking = await book(buyerToken, 10);
      const waiter = await newUser('waiter');
      const { id } = (await join(waiter, 1)).body;

      expect((await leave(buyerToken, id)).status).toBe(403);

      await cancel(buyerToken, booking.id);
      const res = await leave(waiter, id);
      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('NOT_WAITING');
    });

    it('returns 404 for an unknown entry', async () => {
      expect((await leave(buyerToken, 9999)).status).toBe(404);
    });
  });
});
