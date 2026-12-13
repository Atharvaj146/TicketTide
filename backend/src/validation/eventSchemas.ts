import { z } from 'zod';

export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre', 'comedy', 'festival', 'workshop', 'other'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

const MAX_PRICE = 10_000_000;
const MAX_SEATS = 1_000_000;

const isoDateTime = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), 'Must be a valid date and time')
  .transform((value) => new Date(value));

/** Money must be non-negative with at most two decimal places (paise/cents). */
const price = z
  .number('Price must be a number')
  .nonnegative('Price cannot be negative')
  .max(MAX_PRICE)
  .refine((value) => Number.isInteger(Math.round(value * 100 * 1e6) / 1e6), 'Price can have at most 2 decimal places');

const seatCount = z.number('Seats must be a number').int('Seats must be a whole number');

export const eventCreateSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, 'Event code is required')
    .max(32)
    .regex(/^[A-Za-z0-9_-]+$/, 'Event code may only contain letters, digits, "-" and "_"'),
  name: z.string().trim().min(1, 'Name is required').max(120),
  venue: z.string().trim().min(1, 'Venue is required').max(160),
  category: z.enum(EVENT_CATEGORIES, `Category must be one of: ${EVENT_CATEGORIES.join(', ')}`),
  startsAt: isoDateTime,
  price,
  seatsAvailable: seatCount.min(0, 'Seats cannot be negative').max(MAX_SEATS),
  description: z.string().trim().max(2000).default(''),
});

export const eventUpdateSchema = eventCreateSchema.partial().extend({
  description: z.string().trim().max(2000).optional(),
});

export const addSeatsSchema = z.object({
  seats: seatCount.min(1, 'Seats to add must be at least 1').max(MAX_SEATS),
});

/** Query strings arrive as strings; blank values mean "no filter". */
const blankToUndefined = (value: unknown) => (typeof value === 'string' && value.trim() === '' ? undefined : value);
const optionalQuery = <T extends z.ZodType>(schema: T) => z.preprocess(blankToUndefined, schema.optional());

/** A plain `YYYY-MM-DD` date in `to` means "until the end of that day". */
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
const rangeEnd = isoDateTime.transform((date) => date);
const toEndOfDay = (raw: unknown) =>
  typeof raw === 'string' && DATE_ONLY.test(raw.trim()) ? `${raw.trim()}T23:59:59.999Z` : raw;

export const eventSearchSchema = z
  .object({
    name: optionalQuery(z.string().trim().max(120)),
    venue: optionalQuery(z.string().trim().max(160)),
    category: optionalQuery(z.enum(EVENT_CATEGORIES, `Category must be one of: ${EVENT_CATEGORIES.join(', ')}`)),
    from: optionalQuery(isoDateTime),
    to: z.preprocess((raw) => toEndOfDay(blankToUndefined(raw)), rangeEnd.optional()),
    minPrice: optionalQuery(z.coerce.number('minPrice must be a number').nonnegative()),
    maxPrice: optionalQuery(z.coerce.number('maxPrice must be a number').nonnegative()),
  })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'minPrice cannot be greater than maxPrice',
    path: ['minPrice'],
  })
  .refine((q) => !q.from || !q.to || q.from <= q.to, {
    message: '"from" must be on or before "to"',
    path: ['from'],
  });

export type EventCreateInput = z.infer<typeof eventCreateSchema>;
export type EventUpdateInput = z.infer<typeof eventUpdateSchema>;
export type EventSearchInput = z.infer<typeof eventSearchSchema>;
