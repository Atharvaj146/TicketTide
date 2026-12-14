import { AI_FILTERS_JSON_SCHEMA, searchSystemPrompt, type SearchInterpreter } from './searchInterpreter.js';

export const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
export const DEFAULT_OPENROUTER_MODEL = 'anthropic/claude-opus-5.5';

interface ChatCompletion {
  choices?: Array<{
    finish_reason?: string | null;
    message?: { content?: string | null };
    error?: { code?: number; message?: string };
  }>;
}

/**
 * Uses a model through OpenRouter (one key, many models) with JSON-schema
 * structured output. Any problem throws, and the caller falls back to
 * keyword search.
 */
export class OpenRouterSearchInterpreter implements SearchInterpreter {
  constructor(
    private readonly apiKey: string,
    private readonly model = DEFAULT_OPENROUTER_MODEL,
    private readonly fetchImpl: typeof fetch = fetch,
    private readonly timeoutMs = 15_000,
  ) {}

  async interpret(query: string, today: Date): Promise<unknown> {
    const response = await this.fetchImpl(OPENROUTER_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
        'X-Title': 'TicketTide',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 2048,
        messages: [
          { role: 'system', content: searchSystemPrompt(today) },
          { role: 'user', content: query },
        ],
        response_format: { type: 'json_schema', json_schema: { name: 'search_filters', strict: true, schema: AI_FILTERS_JSON_SCHEMA } },
        // Only route to providers that support structured output, so the schema is honoured.
        provider: { require_parameters: true },
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!response.ok) {
      const detail = await response.json().then((body: { error?: { message?: string } }) => body.error?.message, () => undefined);
      throw new Error(`OpenRouter returned HTTP ${response.status}${detail ? `: ${detail}` : '.'}`);
    }

    const choice = ((await response.json()) as ChatCompletion).choices?.[0];
    if (choice?.error) throw new Error(`OpenRouter provider error: ${choice.error.message ?? choice.error.code}`);
    if (choice?.finish_reason && choice.finish_reason !== 'stop') {
      throw new Error(`The model stopped early (${choice.finish_reason}).`);
    }
    const text = choice?.message?.content;
    if (!text) throw new Error('The model returned no text.');
    return JSON.parse(text) as unknown;
  }
}
