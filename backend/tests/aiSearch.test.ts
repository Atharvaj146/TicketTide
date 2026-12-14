import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { SearchInterpreter } from '../src/ai/searchInterpreter.js';
import { bearer, createEvent, setupWithUsers, TestClock, type TestApp } from './helpers.js';

/**
 * Plain-language search: an AI turns the sentence into the same filters the
 * normal search uses; the backend validates them and runs the normal search.
 * If the AI is missing, fails, or returns anything invalid, it falls back to
 * a keyword search, so search always works.
 */
describe('AI search — GET /api/events/ai-search', () => {
  afterEach(() => vi.restoreAllMocks());
  let app: TestApp;
  let clock: TestClock;
  let userToken: string;
  let interpret: ReturnType<typeof vi.fn<SearchInterpreter['interpret']>>;

  const comedyWeekendUnder1000 = {
    keywords: null,
    venue: null,
    category: 'comedy',
    from: '2030-01-05',
    to: '2030-01-06',
    minPrice: null,
    maxPrice: 1000,
  };

  const search = (q: unknown, token = userToken) =>
    request(app).get('/api/events/ai-search').query(q === undefined ? {} : { q }).set(bearer(token));

  async function setup(interpreter: SearchInterpreter | null) {
    const built = await setupWithUsers({ searchInterpreter: interpreter });
    ({ app, clock, userToken } = built);
    const { adminToken } = built;
    await createEvent(app, adminToken, { code: 'COMEDY-CHEAP', name: 'Open Mic Comedy', category: 'comedy', price: 799, startsAt: '2030-01-05T14:00:00.000Z' });
    await createEvent(app, adminToken, { code: 'COMEDY-DEAR', name: 'Big Comedy Gala', category: 'comedy', price: 1499, startsAt: '2030-01-05T14:00:00.000Z' });
    await createEvent(app, adminToken, { code: 'ROCK-SAT', name: 'Rock Night', category: 'concert', price: 500, startsAt: '2030-01-05T14:00:00.000Z' });
    await createEvent(app, adminToken, { code: 'COMEDY-LATER', name: 'Comedy Next Month', category: 'comedy', price: 499, startsAt: '2030-02-05T14:00:00.000Z' });
  }

  beforeEach(async () => {
    interpret = vi.fn<SearchInterpreter['interpret']>().mockResolvedValue(comedyWeekendUnder1000);
    await setup({ interpret });
  });

  it('requires a token (401)', async () => {
    expect((await request(app).get('/api/events/ai-search').query({ q: 'comedy' })).status).toBe(401);
  });

  it('requires a question of 1 to 200 characters (400)', async () => {
    expect((await search(undefined)).body.error.code).toBe('VALIDATION_ERROR');
    expect((await search('   ')).body.error.code).toBe('VALIDATION_ERROR');
    expect((await search('x'.repeat(201))).body.error.code).toBe('VALIDATION_ERROR');
  });

  it('runs the normal search with the filters the AI read from the sentence', async () => {
    const res = await search('comedy this weekend under ₹1000');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      query: 'comedy this weekend under ₹1000',
      source: 'ai',
      filters: { category: 'comedy', from: '2030-01-05', to: '2030-01-06', maxPrice: '1000' },
    });
    expect(res.body.filters).not.toHaveProperty('venue');
    expect(res.body.events.map((e: { code: string }) => e.code)).toEqual(['COMEDY-CHEAP']);
  });

  it('gives the AI the question and today’s date, so "this weekend" can be worked out', async () => {
    clock.set('2030-01-02T08:00:00.000Z');

    await search('comedy this weekend');

    expect(interpret).toHaveBeenCalledWith('comedy this weekend', new Date('2030-01-02T08:00:00.000Z'));
  });

  it('falls back to a keyword search when the AI returns filters that are not valid', async () => {
    interpret.mockResolvedValue({ ...comedyWeekendUnder1000, category: 'opera' });

    const res = await search('Rock');

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ source: 'keyword', filters: { name: 'Rock' }, notice: expect.any(String) });
    expect(res.body.events.map((e: { code: string }) => e.code)).toEqual(['ROCK-SAT']);
  });

  it('falls back when the filters break a search rule (min price above max price)', async () => {
    interpret.mockResolvedValue({ ...comedyWeekendUnder1000, minPrice: 2000, maxPrice: 1000 });

    expect((await search('Rock')).body.source).toBe('keyword');
  });

  it('falls back when the AI call fails, and logs why for the operator', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    interpret.mockRejectedValue(new Error('network down'));

    const res = await search('Rock');

    expect(res.status).toBe(200);
    expect(res.body.source).toBe('keyword');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('network down'));
    warn.mockRestore();
  });

  it('falls back when no AI is configured', async () => {
    await setup(null);

    const res = await search('Comedy');

    expect(res.body).toMatchObject({ source: 'keyword', filters: { name: 'Comedy' } });
    expect(res.body.events).toHaveLength(3);
  });

  it('limits each user to 10 AI searches a minute (429), then allows more', async () => {
    for (let i = 0; i < 10; i++) expect((await search('comedy')).status).toBe(200);

    const limited = await search('comedy');
    expect(limited.status).toBe(429);
    expect(limited.body.error.code).toBe('RATE_LIMITED');

    clock.set('2030-01-01T10:01:00.000Z');
    expect((await search('comedy')).status).toBe(200);
  });
});
