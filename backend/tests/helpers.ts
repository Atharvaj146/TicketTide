import request from 'supertest';
import { createApp, type AppDependencies } from '../src/app.js';
import { createDatabase } from '../src/db/database.js';
import { UserRepository } from '../src/repositories/userRepository.js';
import { AuthService } from '../src/services/authService.js';

export const JWT_SECRET = 'test-secret';

/** A controllable clock: tests can move time forward to simulate events starting. */
export class TestClock {
  constructor(private current: Date = new Date('2030-01-01T10:00:00.000Z')) {}
  now = () => new Date(this.current);
  set(iso: string) {
    this.current = new Date(iso);
  }
}

export function buildTestApp(options: Partial<Pick<AppDependencies, 'searchInterpreter'>> = {}) {
  const db = createDatabase(':memory:');
  const clock = new TestClock();
  const app = createApp({ db, jwtSecret: JWT_SECRET, now: clock.now, ...options });
  return { app, db, clock };
}

export type TestApp = ReturnType<typeof buildTestApp>['app'];

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

export async function registerUser(
  app: TestApp,
  overrides: Partial<{ name: string; email: string; password: string }> = {},
) {
  const body = { name: 'Asha Rao', email: 'asha@example.com', password: 'Secret123!', ...overrides };
  const res = await request(app).post('/api/auth/register').send(body);
  return res.body as { token: string; user: { id: number; email: string; role: string } };
}

/**
 * Builds an app with a seeded admin (admins cannot self-register) and one
 * regular user, and returns tokens for both.
 */
export async function setupWithUsers(options: Parameters<typeof buildTestApp>[0] = {}) {
  const built = buildTestApp(options);
  const admin = { email: 'admin@example.com', password: 'AdminPass123!' };
  await new AuthService(new UserRepository(built.db), JWT_SECRET, built.clock.now).ensureAdmin(
    admin.email,
    admin.password,
  );
  const adminToken = (await request(built.app).post('/api/auth/login').send(admin)).body.token as string;
  const userToken = (await registerUser(built.app)).token;
  return { ...built, adminToken, userToken };
}

/** A valid event body; tests override only the fields they care about. */
export function eventPayload(overrides: Record<string, unknown> = {}) {
  return {
    code: 'ROCK-2030',
    name: 'Rock Night',
    venue: 'Jio World Garden, Mumbai',
    category: 'concert',
    startsAt: '2030-03-15T19:30:00.000Z',
    price: 1499.5,
    seatsAvailable: 100,
    description: 'An evening of live rock.',
    ...overrides,
  };
}

export interface EventBody {
  id: number;
  code: string;
  name: string;
  seatsAvailable: number;
  price: number;
  startsAt: string;
}

export async function createEvent(app: TestApp, adminToken: string, overrides: Record<string, unknown> = {}) {
  const res = await request(app).post('/api/events').set(bearer(adminToken)).send(eventPayload(overrides));
  if (res.status !== 201) throw new Error(`createEvent failed: ${res.status} ${JSON.stringify(res.body)}`);
  return res.body as EventBody;
}

export const codesOf = (events: EventBody[]) => events.map((e) => e.code);
