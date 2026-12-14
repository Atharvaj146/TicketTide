import { describe, expect, it } from 'vitest';
import { searchSystemPrompt } from '../src/ai/searchInterpreter.js';

/**
 * Small models miscount weekdays, so the code works out the common relative
 * dates (in India time) and puts them in the prompt instead.
 */
describe('searchSystemPrompt', () => {
  it('spells out this weekend, tomorrow and next month for a weekday', () => {
    const prompt = searchSystemPrompt(new Date('2030-01-02T08:00:00.000Z')); // Wednesday

    expect(prompt).toContain('Today: Wednesday 2030-01-02');
    expect(prompt).toContain('Tomorrow: 2030-01-03');
    expect(prompt).toContain('This weekend: 2030-01-05 to 2030-01-06');
    expect(prompt).toContain('Next weekend: 2030-01-12 to 2030-01-13');
    expect(prompt).toContain('This month: 2030-01-02 to 2030-01-31');
    expect(prompt).toContain('Next month: 2030-02-01 to 2030-02-28');
  });

  it('treats the rest of the current weekend as "this weekend" on Saturday and Sunday', () => {
    expect(searchSystemPrompt(new Date('2030-01-05T08:00:00.000Z'))).toContain('This weekend: 2030-01-05 to 2030-01-06');
    expect(searchSystemPrompt(new Date('2030-01-06T08:00:00.000Z'))).toContain('This weekend: 2030-01-06 to 2030-01-06');
  });

  it('uses the date in India, not UTC', () => {
    // 20:00 UTC on Wednesday is already Thursday in India.
    expect(searchSystemPrompt(new Date('2030-01-02T20:00:00.000Z'))).toContain('Today: Thursday 2030-01-03');
  });

  it('handles the year end', () => {
    const prompt = searchSystemPrompt(new Date('2030-12-30T08:00:00.000Z')); // Monday
    expect(prompt).toContain('Tomorrow: 2030-12-31');
    expect(prompt).toContain('This weekend: 2031-01-04 to 2031-01-05');
    expect(prompt).toContain('Next month: 2031-01-01 to 2031-01-31');
  });
});
