import { describe, expect, it, vi } from 'vitest';
import { OpenRouterSearchInterpreter } from '../src/ai/chatCompletionsSearchInterpreter.js';

/** The adapter is tested against a fake fetch: no network, no API key, no cost. */
const filters = { keywords: null, venue: null, category: 'comedy', from: '2030-01-05', to: '2030-01-06', minPrice: null, maxPrice: 1000 };
const today = new Date('2030-01-02T08:00:00.000Z');

function fakeFetch(body: unknown, status = 200) {
  return vi.fn<typeof fetch>().mockResolvedValue(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));
}
const completion = (content: string | null, finish_reason = 'stop') => ({ choices: [{ finish_reason, message: { role: 'assistant', content } }] });
const interpreter = (fetchImpl: typeof fetch) => new OpenRouterSearchInterpreter('test-key', 'anthropic/claude-opus-5.5', fetchImpl);

describe('OpenRouterSearchInterpreter', () => {
  it('asks for JSON in the filter schema, with today’s date, and returns the parsed object', async () => {
    const fetchImpl = fakeFetch(completion(JSON.stringify(filters)));

    expect(await interpreter(fetchImpl).interpret('comedy this weekend under ₹1000', today)).toEqual(filters);

    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe('https://openrouter.ai/api/v1/chat/completions');
    expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer test-key');
    const body = JSON.parse(String(init?.body));
    expect(body.model).toBe('anthropic/claude-opus-5.5');
    expect(body.response_format.type).toBe('json_schema');
    expect(body.response_format.json_schema.strict).toBe(true);
    expect(body.response_format.json_schema.schema.required).toEqual(
      expect.arrayContaining(['keywords', 'venue', 'category', 'from', 'to', 'minPrice', 'maxPrice']),
    );
    // Only route to providers that honour the schema.
    expect(body.provider).toEqual({ require_parameters: true });
    expect(body.messages[0]).toMatchObject({ role: 'system', content: expect.stringContaining('2030-01-02') });
    expect(body.messages[1]).toEqual({ role: 'user', content: 'comedy this weekend under ₹1000' });
  });

  it('throws on an HTTP error (for example a bad key), so the caller falls back to keyword search', async () => {
    // OpenRouter's own message is kept, so the server log says why (bad key, no credits, ...).
    await expect(interpreter(fakeFetch({ error: { message: 'Invalid API key' } }, 401)).interpret('x', today)).rejects.toThrow(/401.*Invalid API key/);
  });

  it('throws when the reply was cut off or filtered', async () => {
    await expect(interpreter(fakeFetch(completion('{"keywo', 'length'))).interpret('x', today)).rejects.toThrow(/length/);
    await expect(interpreter(fakeFetch(completion(null, 'content_filter'))).interpret('x', today)).rejects.toThrow(/content_filter/);
  });

  it('throws when the provider reports an error or sends no text', async () => {
    await expect(interpreter(fakeFetch({ choices: [{ error: { code: 502, message: 'upstream' } }] })).interpret('x', today)).rejects.toThrow(/upstream/);
    await expect(interpreter(fakeFetch(completion(null))).interpret('x', today)).rejects.toThrow();
    await expect(interpreter(fakeFetch(completion('not json'))).interpret('x', today)).rejects.toThrow();
  });
});
