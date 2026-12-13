import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { bearer, codesOf, createEvent, setupWithUsers, TestClock, type TestApp } from './helpers.js';

describe('Searching events — GET /api/events/search', () => {
  let app: TestApp;
  let clock: TestClock;
  let userToken: string;

  const search = (query: Record<string, string>) =>
    request(app).get('/api/events/search').query(query).set(bearer(userToken));

  beforeEach(async () => {
    const setup = await setupWithUsers();
    ({ app, clock, userToken } = setup);
    const admin = setup.adminToken;
    await createEvent(app, admin, {
      code: 'ROCK', name: 'Rock Night', venue: 'NSCI Dome, Mumbai', category: 'concert',
      startsAt: '2030-02-10T19:00:00.000Z', price: 1500,
    });
    await createEvent(app, admin, {
      code: 'DEVCONF', name: 'Dev Conference', venue: 'Pune Expo Centre', category: 'conference',
      startsAt: '2030-03-05T09:00:00.000Z', price: 4000,
    });
    await createEvent(app, admin, {
      code: 'CRICKET', name: 'T20 Final', venue: 'Wankhede Stadium, Mumbai', category: 'sports',
      startsAt: '2030-04-20T14:00:00.000Z', price: 800,
    });
    await createEvent(app, admin, {
      code: 'HAMLET', name: 'Hamlet', venue: 'Prithvi Theatre, Mumbai', category: 'theatre',
      startsAt: '2030-01-03T18:00:00.000Z', price: 600,
    });
  });

  it('matches part of the name, ignoring case', async () => {
    const res = await search({ name: 'rock' });
    expect(res.status).toBe(200);
    expect(codesOf(res.body)).toEqual(['ROCK']);
  });

  it('matches part of the venue', async () => {
    const res = await search({ venue: 'mumbai' });
    expect(codesOf(res.body)).toEqual(['HAMLET', 'ROCK', 'CRICKET']);
  });

  it('filters by category', async () => {
    const res = await search({ category: 'conference' });
    expect(codesOf(res.body)).toEqual(['DEVCONF']);
  });

  it('filters by a date range (inclusive)', async () => {
    const res = await search({ from: '2030-02-01T00:00:00.000Z', to: '2030-03-31T23:59:59.000Z' });
    expect(codesOf(res.body)).toEqual(['ROCK', 'DEVCONF']);
  });

  it('accepts plain dates and treats "to" as the end of that day', async () => {
    const res = await search({ from: '2030-03-05', to: '2030-03-05' });
    expect(codesOf(res.body)).toEqual(['DEVCONF']);
  });

  it('filters by a price range (inclusive)', async () => {
    const res = await search({ minPrice: '700', maxPrice: '1500' });
    expect(codesOf(res.body)).toEqual(['ROCK', 'CRICKET']);
  });

  it('combines filters', async () => {
    const res = await search({ venue: 'mumbai', maxPrice: '1000' });
    expect(codesOf(res.body)).toEqual(['HAMLET', 'CRICKET']);
  });

  it('returns every upcoming event when no filter is given', async () => {
    const res = await search({});
    expect(res.body).toHaveLength(4);
  });

  it('leaves out events that have already started', async () => {
    clock.set('2030-01-04T00:00:00.000Z');
    const res = await search({ venue: 'mumbai' });
    expect(codesOf(res.body)).toEqual(['ROCK', 'CRICKET']);
  });

  it.each([
    [{ minPrice: 'cheap' }],
    [{ from: 'not-a-date' }],
    [{ minPrice: '500', maxPrice: '100' }],
    [{ from: '2030-05-01', to: '2030-04-01' }],
    [{ category: 'karaoke' }],
  ])('rejects invalid filters %o with 400', async (query) => {
    const res = await search(query);
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
