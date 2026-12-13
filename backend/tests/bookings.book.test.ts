import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, setupWithUsers, TestClock, type EventBody, type TestApp } from './helpers.js';

describe('Booking tickets — POST /api/events/:id/book', () => {
  let app: TestApp;
  let clock: TestClock;
  let adminToken: string;
  let userToken: string;
  let event: EventBody;

  const book = (tickets: unknown, eventId = event.id, token = userToken) =>
    request(app).post(`/api/events/${eventId}/book`).set(bearer(token)).send({ tickets });

  const seatsLeft = async () =>
    (await request(app).get(`/api/events/${event.id}`).set(bearer(adminToken))).body.seatsAvailable as number;

  beforeEach(async () => {
    ({ app, clock, adminToken, userToken } = await setupWithUsers());
    event = await createEvent(app, adminToken, { price: 1499.5, seatsAvailable: 10, startsAt: '2030-03-15T19:30:00.000Z' });
  });

  it('requires a token (401)', async () => {
    const res = await request(app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });
    expect(res.status).toBe(401);
  });

  it('creates a confirmed booking with the total price and booking time', async () => {
    const res = await book(2);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      tickets: 2,
      totalPrice: 2999,
      status: 'confirmed',
      bookedAt: '2030-01-01T10:00:00.000Z',
      cancelledAt: null,
      event: { id: event.id, code: event.code, name: 'Rock Night' },
    });
  });

  it('decreases the seats available by the number of tickets', async () => {
    await book(3);
    expect(await seatsLeft()).toBe(7);
  });

  it('allows booking exactly the remaining seats, then reports the event as full', async () => {
    expect((await book(10)).status).toBe(201);

    const res = await book(1);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('NOT_ENOUGH_SEATS');
    expect(await seatsLeft()).toBe(0);
  });

  it('rejects more tickets than seats available and leaves seats unchanged', async () => {
    const res = await book(11);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('NOT_ENOUGH_SEATS');
    expect(res.body.error.message).toMatch(/10/);
    expect(await seatsLeft()).toBe(10);
  });

  it.each([[0], [-2], [1.5], ['2'], [null], [undefined]])(
    'rejects tickets=%o with 400 and leaves seats unchanged',
    async (tickets) => {
      const res = await book(tickets);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
      expect(await seatsLeft()).toBe(10);
    },
  );

  it('rejects booking an event that has already started', async () => {
    clock.set('2030-03-15T19:30:00.000Z');

    const res = await book(1);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('EVENT_STARTED');
    expect(await seatsLeft()).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await book(1, 4242);
    expect(res.status).toBe(404);
  });

  it('keeps the price paid even if the event price changes later', async () => {
    const booking = (await book(2)).body;
    await request(app).put(`/api/events/${event.id}`).set(bearer(adminToken)).send({ price: 5000 });

    const mine = await request(app).get('/api/bookings/me').set(bearer(userToken));

    expect(mine.body.find((b: { id: number }) => b.id === booking.id).totalPrice).toBe(2999);
  });
});
