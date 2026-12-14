import { describe, expect, it, vi } from 'vitest';
import { GroqSearchInterpreter } from '../src/ai/chatCompletionsSearchInterpreter.js';

/** The adapter is tested against a fake fetch: no network, no API key, no cost. */
const filters = { keywords: null, venue: null, category: 'comedy', from: '2030-01-05', to: '2030-01-06', minPrice: null, maxPrice: 1000 };
const today = new Date('2030-01-02T08:00:00.000Z');

function fakeFetch(body: unknown, status = 200) {
  return vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));
}
const completion = (content: string | null, finish_reason = 'stop') => ({ choices: [{ finish_reason, message: { role: 'assistant', content } }] });

describe('GroqSearchInterpreter', () => {
  it('asks Groq for strict JSON in the filter schema, with low reasoning effort, and returns the parsed object', async () => {
    const fetchImpl = fakeFetch(completion(JSON.stringify(filters)));

    expect(await new GroqSearchInterpreter('test-key', undefined, fetchImpl).interpret('comedy this weekend under ₹1000', today)).toEqual(filters);

    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('https://api.groq.com/openai/v1/chat/completions');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer test-key');
    const body = JSON.parse(String(init?.body));
    expect(body.model).toBe('openai/gpt-oss-20b'); // Groq's cheapest model with strict structured output
    expect(body.response_format).toMatchObject({ type: 'json_schema', json_schema: { strict: true } });
    expect(body.reasoning_effort).toBe('low');
    expect(body.include_reasoning).toBe(false);
    expect(body.max_completion_tokens).toBeGreaterThan(0);
    expect(body).not.toHaveProperty('provider'); // an OpenRouter-only field
    expect(body.messages[0].content).toContain('2030-01-02');
  });

  it('uses the configured model', async () => {
    const fetchImpl = fakeFetch(completion(JSON.stringify(filters)));

    await new GroqSearchInterpreter('test-key', 'openai/gpt-oss-120b', fetchImpl).interpret('x', today);

    expect(JSON.parse(String(fetchImpl.mock.calls[0][1]?.body)).model).toBe('openai/gpt-oss-120b');
  });

  it('throws with Groq’s message on an HTTP error, so the caller falls back to keyword search', async () => {
    const fetchImpl = fakeFetch({ error: { message: 'Rate limit reached', type: 'rate_limit_exceeded' } }, 429);

    await expect(new GroqSearchInterpreter('test-key', undefined, fetchImpl).interpret('x', today)).rejects.toThrow(/Groq.*429.*Rate limit reached/);
  });
});
