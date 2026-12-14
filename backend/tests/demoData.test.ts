import { describe, expect, it } from 'vitest';
import { createDatabase } from '../src/db/database.js';
import { seedDemoEvents } from '../src/demoData.js';
import { EventRepository } from '../src/repositories/eventRepository.js';

/** The hosted demo starts with an empty database, so demo events are loaded on start. */
describe('seedDemoEvents', () => {
  const now = new Date('2030-01-01T10:00:00.000Z');

  it('adds the demo events, all in the future', () => {
    const db = createDatabase(':memory:');

    expect(seedDemoEvents(db, now)).toBe(7);

    const events = new EventRepository(db).search({ startingAfter: now });
    expect(events).toHaveLength(7);
    expect(events.every((event) => new Date(event.startsAt) > now)).toBe(true);
  });

  it('adds nothing twice, so it is safe to run on every start', () => {
    const db = createDatabase(':memory:');
    seedDemoEvents(db, now);

    expect(seedDemoEvents(db, now)).toBe(0);
  });
});
