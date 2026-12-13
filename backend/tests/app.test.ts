import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { loadConfig } from '../src/config.js';
import { bearer, setupWithUsers } from './helpers.js';

describe('API plumbing', () => {
  it('reports health without authentication', async () => {
    const { app } = await setupWithUsers();
    expect((await request(app).get('/api/health')).body).toEqual({ status: 'ok' });
  });

  it('returns a JSON 404 for unknown routes', async () => {
    const { app } = await setupWithUsers();
    const res = await request(app).get('/api/nope');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('returns 400 INVALID_JSON for a malformed body', async () => {
    const { app } = await setupWithUsers();
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{"email":');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INVALID_JSON');
  });

  it('rejects a non-numeric id with 400', async () => {
    const { app, userToken } = await setupWithUsers();
    expect((await request(app).get('/api/events/abc').set(bearer(userToken))).status).toBe(400);
  });

  it('rejects an Authorization header that is not a Bearer token', async () => {
    const { app, userToken } = await setupWithUsers();
    const res = await request(app).get('/api/events').set('Authorization', `Basic ${userToken}`);
    expect(res.status).toBe(401);
  });
});

describe('loadConfig', () => {
  it('reads values from the environment', () => {
    const config = loadConfig({ PORT: '5000', JWT_SECRET: 's3cret', DATABASE_PATH: './x.db' });
    expect(config).toMatchObject({ port: 5000, jwtSecret: 's3cret', databasePath: './x.db' });
  });

  it('falls back to a random JWT secret when none is set', () => {
    const a = loadConfig({});
    const b = loadConfig({});
    expect(a.jwtSecret).toHaveLength(64);
    expect(a.jwtSecret).not.toBe(b.jwtSecret);
  });
});
