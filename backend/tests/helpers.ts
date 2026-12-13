import request from 'supertest';
import { createApp } from '../src/app.js';
import { createDatabase } from '../src/db/database.js';

export const JWT_SECRET = 'test-secret';

/** A controllable clock: tests can move time forward to simulate events starting. */
export class TestClock {
  constructor(private current: Date = new Date('2030-01-01T10:00:00.000Z')) {}
  now = () => new Date(this.current);
  set(iso: string) {
    this.current = new Date(iso);
  }
}

export function buildTestApp() {
  const db = createDatabase(':memory:');
  const clock = new TestClock();
  const app = createApp({ db, jwtSecret: JWT_SECRET, now: clock.now });
  return { app, db, clock };
}

export type TestApp = ReturnType<typeof buildTestApp>['app'];

export async function registerUser(
  app: TestApp,
  overrides: Partial<{ name: string; email: string; password: string }> = {},
) {
  const body = { name: 'Asha Rao', email: 'asha@example.com', password: 'Secret123!', ...overrides };
  const res = await request(app).post('/api/auth/register').send(body);
  return res.body as { token: string; user: { id: number; email: string; role: string } };
}
