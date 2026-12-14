import type Anthropic from '@anthropic-ai/sdk';
import { describe, expect, it, vi } from 'vitest';
import { ClaudeSearchInterpreter } from '../src/ai/claudeSearchInterpreter.js';

/** The adapter is tested against a fake client: no network, no API key, no cost. */
function fakeClient(response: Record<string, unknown>) {
  const create = vi.fn().mockResolvedValue(response);
  const client = { beta: { messages: { create } } } as unknown as Anthropic;
  return { client, create };
}

const reply = (text: string, stop_reason = 'end_turn') => ({ stop_reason, content: [{ type: 'text', text }] });
const today = new Date('2030-01-02T08:00:00.000Z');

describe('ClaudeSearchInterpreter', () => {
  it('asks for JSON matching the filter schema, with today’s date, and returns the parsed object', async () => {
    const filters = { keywords: null, venue: null, category: 'comedy', from: '2030-01-05', to: '2030-01-06', minPrice: null, maxPrice: 1000 };
    const { client, create } = fakeClient(reply(JSON.stringify(filters)));

    const result = await new ClaudeSearchInterpreter(client, 'claude-opus-5-5').interpret('comedy this weekend under ₹1000', today);

    expect(result).toEqual(filters);
    const request = create.mock.calls[0][0];
    expect(request.model).toBe('claude-opus-5-5');
    expect(request.output_config.format.type).toBe('json_schema');
    expect(request.output_config.format.schema.required).toEqual(
      expect.arrayContaining(['keywords', 'venue', 'category', 'from', 'to', 'minPrice', 'maxPrice']),
    );
    expect(request.system).toContain('2030-01-02');
    expect(request.messages).toEqual([{ role: 'user', content: 'comedy this weekend under ₹1000' }]);
  });

  it('throws when the model declines, so the caller falls back to keyword search', async () => {
    const { client } = fakeClient(reply('', 'refusal'));

    await expect(new ClaudeSearchInterpreter(client, 'claude-opus-5-5').interpret('x', today)).rejects.toThrow(/declined/);
  });

  it('throws when the reply is not JSON', async () => {
    const { client } = fakeClient(reply('not json'));

    await expect(new ClaudeSearchInterpreter(client, 'claude-opus-5-5').interpret('x', today)).rejects.toThrow();
  });
});
