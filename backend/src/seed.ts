import { loadConfig } from './config.js';
import { createDatabase } from './db/database.js';
import { EventRepository } from './repositories/eventRepository.js';
import type { EventCategory } from './validation/eventSchemas.js';

/** Loads a handful of demo events (dated relative to today) into an empty database. */
try {
  process.loadEnvFile('.env');
} catch {
  // defaults
}

const db = createDatabase(loadConfig().databasePath);
const events = new EventRepository(db);
const daysFromNow = (days: number, hour: number) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(hour, 0, 0, 0);
  return date;
};

const demo: Array<[string, string, string, EventCategory, number, number, number, number, string]> = [
  ['ROCK-NIGHT', 'Indie Rock Night', 'NSCI Dome, Mumbai', 'concert', 5, 14, 1499, 120, 'Three indie bands, one loud night.'],
  ['DEVCON-26', 'DevCon India', 'Pune International Exhibition Centre', 'conference', 12, 4, 3999, 300, 'Talks on TDD, XP and modern tooling.'],
  ['T20-FINAL', 'City T20 Final', 'Narendra Modi Stadium, Ahmedabad', 'sports', 20, 13, 799, 2, 'The season decider. Almost sold out!'],
  ['HAMLET-PT', 'Hamlet', 'Prithvi Theatre, Mumbai', 'theatre', 8, 13, 600, 0, 'A modern staging of the classic. Sold out.'],
  ['STANDUP-01', 'Late Night Stand-up', 'The Habitat, Mumbai', 'comedy', 3, 16, 499, 80, 'Five comics, no filter.'],
  ['FOOD-FEST', 'Street Food Festival', 'Law Garden, Ahmedabad', 'festival', 30, 6, 199, 1000, 'Two days of food from across India.'],
  ['REACT-WS', 'Hands-on React Testing Workshop', 'Incubyte Office, Ahmedabad', 'workshop', 15, 5, 0, 25, 'Free workshop on testing React apps.'],
];

let added = 0;
for (const [code, name, venue, category, days, hour, price, seatsAvailable, description] of demo) {
  if (events.findByCode(code)) continue;
  events.create({ code, name, venue, category, startsAt: daysFromNow(days, hour), price, seatsAvailable, description });
  added++;
}
console.log(`Seeded ${added} demo event(s).`);
