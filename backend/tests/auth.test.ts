import request from 'supertest';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildTestApp, registerUser, type TestApp } from './helpers.js';

describe('Auth API', () => {
  let app: TestApp;

  beforeEach(() => {
    ({ app } = buildTestApp());
  });

  describe('POST /api/auth/register', () => {
    it('creates a regular user and returns a token without the password hash', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Asha Rao', email: 'asha@example.com', password: 'Secret123!' });

      expect(res.status).toBe(201);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toEqual({ id: expect.any(Number), name: 'Asha Rao', email: 'asha@example.com', role: 'user' });
      expect(JSON.stringify(res.body)).not.toContain('password');
    });

    it('ignores any attempt to self-register as an admin', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Mallory', email: 'mallory@example.com', password: 'Secret123!', role: 'admin' });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('user');
    });

    it('rejects a duplicate email (case-insensitive) with 409', async () => {
      await registerUser(app, { email: 'asha@example.com' });
      const res = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Other', email: 'ASHA@example.com', password: 'Secret123!' });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EMAIL_TAKEN');
    });

    it.each([
      [{ email: 'asha@example.com', password: 'Secret123!' }, 'missing name'],
      [{ name: 'Asha', email: 'not-an-email', password: 'Secret123!' }, 'invalid email'],
      [{ name: 'Asha', email: 'asha@example.com', password: 'short' }, 'password under 8 chars'],
    ])('rejects invalid input (%o, %s) with 400', async (body, _reason) => {
      const res = await request(app).post('/api/auth/register').send(body);

      expect(res.status).toBe(400);
      expect(res.body.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await registerUser(app, { email: 'asha@example.com', password: 'Secret123!' });
    });

    it('returns a token for valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'asha@example.com', password: 'Secret123!' });

      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user.email).toBe('asha@example.com');
    });

    it('rejects a wrong password with 401', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'asha@example.com', password: 'WrongPass1!' });

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('rejects an unknown email with the same 401 (no account enumeration)', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: 'Secret123!' });

      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });
  });
});
