import type Anthropic from '@anthropic-ai/sdk';
import { AI_FILTERS_JSON_SCHEMA, searchSystemPrompt, type SearchInterpreter } from './searchInterpreter.js';

export const DEFAULT_AI_SEARCH_MODEL = 'claude-opus-5-5';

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
      system: searchSystemPrompt(today),
      messages: [{ role: 'user', content: query }],
    });

    if (response.stop_reason === 'refusal') throw new Error('The model declined to interpret this search.');
    if (response.stop_reason === 'max_tokens') throw new Error('The model reply was cut off.');
    const text = response.content.find((block) => block.type === 'text');
    if (!text || text.type !== 'text') throw new Error('The model returned no text.');
    return JSON.parse(text.text) as unknown;
  }
}
