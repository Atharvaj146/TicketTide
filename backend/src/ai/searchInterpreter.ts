import { z } from 'zod';
import { EVENT_CATEGORIES } from '../validation/eventSchemas.js';

/**
 * Turns a plain-language request ("comedy this weekend under ₹1000") into
 * search filters. The result is untrusted: callers validate it before use.
 */
export interface SearchInterpreter {
  interpret(query: string, today: Date): Promise<unknown>;
}

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Dates must be YYYY-MM-DD');

/** What an interpreter must return. Every field is present; null means "not mentioned". */
export const aiFiltersSchema = z
  .object({
    keywords: z.string().trim().max(120).nullable(),
    venue: z.string().trim().max(160).nullable(),
    category: z.enum(EVENT_CATEGORIES).nullable(),
    from: isoDate.nullable(),
    to: isoDate.nullable(),
    minPrice: z.number().nonnegative().nullable(),
    maxPrice: z.number().nonnegative().nullable(),
  })
  .strict();

export type AiFilters = z.infer<typeof aiFiltersSchema>;

const nullable = (schema: Record<string, unknown>, description: string) => ({
  anyOf: [schema, { type: 'null' }],
  description,
});

/** The same shape as a JSON schema, for the model's structured output. */
export const AI_FILTERS_JSON_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['keywords', 'venue', 'category', 'from', 'to', 'minPrice', 'maxPrice'],
  properties: {
    keywords: nullable({ type: 'string' }, 'Words to match in the event name: an artist, team or title. Null if none.'),
    venue: nullable({ type: 'string' }, 'A venue or city to match. Null if none.'),
    category: nullable({ type: 'string', enum: [...EVENT_CATEGORIES] }, 'The event category, if one is clearly meant.'),
    from: nullable({ type: 'string' }, 'First day of the date range, YYYY-MM-DD.'),
    to: nullable({ type: 'string' }, 'Last day of the date range, YYYY-MM-DD.'),
    minPrice: nullable({ type: 'number' }, 'Lowest ticket price in rupees.'),
    maxPrice: nullable({ type: 'number' }, 'Highest ticket price in rupees.'),
  },
} as const;

const ISO_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }); // en-CA formats as YYYY-MM-DD
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Calendar maths on plain YYYY-MM-DD days, done in UTC so no time zone can shift them. */
const toDay = (iso: string) => new Date(`${iso}T00:00:00Z`);
const fmt = (day: Date) => day.toISOString().slice(0, 10);
const addDays = (day: Date, days: number) => new Date(day.getTime() + days * 86_400_000);
const monthRange = (year: number, month: number) => `${fmt(new Date(Date.UTC(year, month, 1)))} to ${fmt(new Date(Date.UTC(year, month + 1, 0)))}`;

/**
 * Today's date and the common relative dates, worked out in India time.
 * Small models miscount weekdays, so the code does the calendar maths.
 */
function calendar(now: Date): string[] {
  const today = toDay(ISO_DAY.format(now));
  const weekday = today.getUTCDay();
  // On Saturday or Sunday, "this weekend" is what is left of the current one.
  const saturday = weekday === 6 ? today : addDays(today, (6 - weekday + 7) % 7 || 7);
  const thisWeekendStart = weekday === 0 ? today : saturday;
  const thisWeekendEnd = weekday === 0 ? today : addDays(saturday, 1);
  const nextSaturday = weekday === 0 ? addDays(today, 6) : addDays(saturday, 7);
  const [year, month] = [today.getUTCFullYear(), today.getUTCMonth()];
  return [
    `Today: ${WEEKDAYS[weekday]} ${fmt(today)}`,
    `Tomorrow: ${fmt(addDays(today, 1))}`,
    `This weekend: ${fmt(thisWeekendStart)} to ${fmt(thisWeekendEnd)}`,
    `Next weekend: ${fmt(nextSaturday)} to ${fmt(addDays(nextSaturday, 1))}`,
    `This month: ${fmt(today)} to ${fmt(new Date(Date.UTC(year, month + 1, 0)))}`,
    `Next month: ${monthRange(year, month + 1)}`,
  ];
}

/** The instructions every interpreter sends, with the dates needed to resolve "this weekend" and the like. */
export function searchSystemPrompt(today: Date): string {
  return [
    'You turn a ticket buyer’s request into search filters for an event booking site in India.',
    'Dates (India time):',
    ...calendar(today).map((line) => `- ${line}`),
    `Categories: ${EVENT_CATEGORIES.join(', ')}.`,
    'Set a field only when the request asks for it; otherwise use null. Do not guess.',
    'Prices are in rupees. "Under 1000" means maxPrice 1000; "free" means maxPrice 0.',
    'For relative dates use the dates listed above exactly; "tonight" and "today" mean today. For other dates, count from today.',
    'Use keywords only for a specific artist, team or event name that the other fields cannot express.',
  ].join('\n');
}
