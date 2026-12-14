import { aiFiltersSchema, type AiFilters, type SearchInterpreter } from '../ai/searchInterpreter.js';
import { AppError } from '../errors.js';
import type { Event } from '../repositories/eventRepository.js';
import { eventSearchSchema } from '../validation/eventSchemas.js';
import type { EventService } from './eventService.js';

/** Filters in the same string form as the normal search's query string, so the UI can show and reuse them. */
export type SearchFilterStrings = Partial<Record<'name' | 'venue' | 'category' | 'from' | 'to' | 'minPrice' | 'maxPrice', string>>;

export interface AiSearchResult {
  query: string;
  /** `ai` when the AI's filters were used; `keyword` when search fell back to matching event names. */
  source: 'ai' | 'keyword';
  filters: SearchFilterStrings;
  events: Event[];
  notice?: string;
}

export class RateLimitedError extends AppError {
  constructor(message: string) {
    super(429, 'RATE_LIMITED', message);
  }
}

/** A fixed one-minute window per user: enough to stop runaway AI costs, simple to reason about. */
export class PerMinuteLimiter {
  private readonly windows = new Map<number, { start: number; count: number }>();

  constructor(
    private readonly limit: number,
    private readonly now: () => Date,
  ) {}

  take(userId: number): boolean {
    const at = this.now().getTime();
    const window = this.windows.get(userId);
    if (!window || at - window.start >= 60_000) {
      this.windows.set(userId, { start: at, count: 1 });
      return true;
    }
    if (window.count >= this.limit) return false;
    window.count++;
    return true;
  }
}

function toFilterStrings(filters: AiFilters): SearchFilterStrings {
  const strings: SearchFilterStrings = {
    name: filters.keywords ?? undefined,
    venue: filters.venue ?? undefined,
    category: filters.category ?? undefined,
    from: filters.from ?? undefined,
    to: filters.to ?? undefined,
    minPrice: filters.minPrice?.toString(),
    maxPrice: filters.maxPrice?.toString(),
  };
  return Object.fromEntries(Object.entries(strings).filter(([, value]) => value)) as SearchFilterStrings;
}

/**
 * Plain-language search. The AI only proposes filters; they pass the same
 * validation as a hand-written search, and the normal search runs them.
 * Search never depends on the AI: any problem falls back to keyword search.
 */
export class AiSearchService {
  private readonly limiter: PerMinuteLimiter;

  constructor(
    private readonly events: EventService,
    private readonly interpreter: SearchInterpreter | null,
    private readonly now: () => Date,
    perMinute = 10,
  ) {
    this.limiter = new PerMinuteLimiter(perMinute, now);
  }

  async search(userId: number, query: string): Promise<AiSearchResult> {
    if (!this.limiter.take(userId)) {
      throw new RateLimitedError('Too many AI searches. Please wait a minute, or use the filters.');
    }
    if (!this.interpreter) return this.keywordSearch(query, 'AI search is not set up, so this is a keyword search.');

    let filters: SearchFilterStrings;
    try {
      filters = toFilterStrings(aiFiltersSchema.parse(await this.interpreter.interpret(query, this.now())));
    } catch (error) {
      // Logged for whoever runs the server (bad key, no credits, invalid output...); users just get keyword search.
      console.warn(`AI search failed: ${(error instanceof Error ? error.message : String(error)).slice(0, 500)}`);
      return this.keywordSearch(query, 'The AI could not read that request, so this is a keyword search.');
    }

    // The filters must also pass the normal search's own rules (dates, price range).
    const checked = eventSearchSchema.safeParse(filters);
    if (!checked.success) return this.keywordSearch(query, 'The AI’s filters did not make sense, so this is a keyword search.');
    return { query, source: 'ai', filters, events: this.events.search(checked.data) };
  }

  private keywordSearch(query: string, notice: string): AiSearchResult {
    const filters = { name: query.slice(0, 120) };
    return { query, source: 'keyword', filters, events: this.events.search(eventSearchSchema.parse(filters)), notice };
  }
}
