import { AI_FILTERS_JSON_SCHEMA, searchSystemPrompt, type SearchInterpreter } from './searchInterpreter.js';

interface ChatCompletion {
  choices?: Array<{
    finish_reason?: string | null;
    message?: { content?: string | null };
    error?: { code?: number; message?: string };
  }>;
}

interface Provider {
  /** Name used in error messages, so the server log says which service failed. */
  name: string;
  url: string;
  headers?: Record<string, string>;
  /** Provider-specific request fields (token limit, routing, reasoning). */
  extraBody: Record<string, unknown>;
}

/**
 * AI search through any OpenAI-compatible chat completions API, with
 * JSON-schema structured output. Any problem throws, and the caller falls
 * back to keyword search.
 */
export class ChatCompletionsSearchInterpreter implements SearchInterpreter {
  constructor(
    private readonly provider: Provider,
    private readonly apiKey: string,
    private readonly model: string,
    private readonly fetchImpl: typeof fetch = fetch,
    private readonly timeoutMs = 15_000,
  ) {}

  async interpret(query: string, today: Date): Promise<unknown> {
    const { name, url, headers, extraBody } = this.provider;
    const response = await this.fetchImpl(url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.apiKey}`, 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify({
        model: this.model,
        messages: [
          { role: 'system', content: searchSystemPrompt(today) },
          { role: 'user', content: query },
        ],
        response_format: { type: 'json_schema', json_schema: { name: 'search_filters', strict: true, schema: AI_FILTERS_JSON_SCHEMA } },
        ...extraBody,
      }),
      signal: AbortSignal.timeout(this.timeoutMs),
    });
    if (!response.ok) {
      const detail = await response.json().then((body: { error?: { message?: string } }) => body.error?.message, () => undefined);
      throw new Error(`${name} returned HTTP ${response.status}${detail ? `: ${detail}` : '.'}`);
    }

    const choice = ((await response.json()) as ChatCompletion).choices?.[0];
    if (choice?.error) throw new Error(`${name} provider error: ${choice.error.message ?? choice.error.code}`);
    if (choice?.finish_reason && choice.finish_reason !== 'stop') {
      throw new Error(`The model stopped early (${choice.finish_reason}).`);
    }
    const text = choice?.message?.content;
    if (!text) throw new Error('The model returned no text.');
    return JSON.parse(text) as unknown;
  }
}

export const DEFAULT_OPENROUTER_MODEL = 'anthropic/claude-opus-5.5';

/** OpenRouter: one key for many models (ids like anthropic/claude-haiku-5.5). */
export class OpenRouterSearchInterpreter extends ChatCompletionsSearchInterpreter {
  constructor(apiKey: string, model = DEFAULT_OPENROUTER_MODEL, fetchImpl: typeof fetch = fetch) {
    const provider: Provider = {
      name: 'OpenRouter',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      headers: { 'X-Title': 'TicketTide' },
      extraBody: {
        max_tokens: 1024,
        // Only route to providers that support structured output, so the schema is honoured.
        provider: { require_parameters: true },
      },
    };
    super(provider, apiKey, model, fetchImpl);
  }
}

export const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-20b';

/** Groq: fast hosted open models with a free tier; gpt-oss models support strict structured output. */
export class GroqSearchInterpreter extends ChatCompletionsSearchInterpreter {
  constructor(apiKey: string, model = DEFAULT_GROQ_MODEL, fetchImpl: typeof fetch = fetch) {
    const provider: Provider = {
      name: 'Groq',
      url: 'https://api.groq.com/openai/v1/chat/completions',
      extraBody: {
        max_completion_tokens: 1024,
        // A one-sentence extraction needs little thinking, and the reasoning text is not wanted.
        reasoning_effort: 'low',
        include_reasoning: false,
      },
    };
    super(provider, apiKey, model, fetchImpl);
  }
}
