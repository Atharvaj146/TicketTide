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
