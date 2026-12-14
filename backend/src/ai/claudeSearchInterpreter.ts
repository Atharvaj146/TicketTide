import type Anthropic from '@anthropic-ai/sdk';
import { EVENT_CATEGORIES } from '../validation/eventSchemas.js';
import { AI_FILTERS_JSON_SCHEMA, type SearchInterpreter } from './searchInterpreter.js';

export const DEFAULT_AI_SEARCH_MODEL = 'claude-opus-5-5';

const WEEKDAY = new Intl.DateTimeFormat('en-IN', { weekday: 'long', timeZone: 'Asia/Kolkata' });
const ISO_DAY = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }); // en-CA formats as YYYY-MM-DD

function systemPrompt(today: Date): string {
  return [
    'You turn a ticket buyer’s request into search filters for an event booking site in India.',
    `Today is ${WEEKDAY.format(today)}, ${ISO_DAY.format(today)} (India time).`,
    `Categories: ${EVENT_CATEGORIES.join(', ')}.`,
    'Set a field only when the request asks for it; otherwise use null. Do not guess.',
    'Prices are in rupees. "Under 1000" means maxPrice 1000; "free" means maxPrice 0.',
    'Resolve relative dates from today: "this weekend" is the coming Saturday to Sunday (today to Sunday if today is a weekend day), "tonight" is today, "next month" is the whole of next calendar month.',
    'Use keywords only for a specific artist, team or event name that the other fields cannot express.',
  ].join('\n');
}

/**
 * Uses Claude with structured output, so the reply is JSON in the filter
 * schema. Any problem (refusal, cut-off reply, invalid JSON) throws, and the
 * caller falls back to keyword search.
 */
export class ClaudeSearchInterpreter implements SearchInterpreter {
  constructor(
    private readonly client: Anthropic,
    private readonly model = DEFAULT_AI_SEARCH_MODEL,
  ) {}

  async interpret(query: string, today: Date): Promise<unknown> {
    const response = await this.client.beta.messages.create({
      model: this.model,
      max_tokens: 4096,
      // If a safety classifier declines, the API retries on its recommended fallback model.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      // A short extraction: low effort keeps it fast and cheap.
      output_config: { effort: 'low', format: { type: 'json_schema', schema: AI_FILTERS_JSON_SCHEMA } },
      system: systemPrompt(today),
      messages: [{ role: 'user', content: query }],
    });

    if (response.stop_reason === 'refusal') throw new Error('The model declined to interpret this search.');
    if (response.stop_reason === 'max_tokens') throw new Error('The model reply was cut off.');
    const text = response.content.find((block) => block.type === 'text');
    if (!text || text.type !== 'text') throw new Error('The model returned no text.');
    return JSON.parse(text.text) as unknown;
  }
}
