import { describe, expect, it } from 'vitest';
import { createTicketSigner } from '../src/tickets/ticketCode.js';

describe('ticket codes', () => {
  const signer = createTicketSigner('secret-one');

  it('signs a booking id into a compact code that verifies back to the id', () => {
    const code = signer.sign(42);

    expect(code).toMatch(/^TT1\.42\.[A-Za-z0-9_-]{22}$/);
    expect(signer.verify(code)).toBe(42);
  });

  it('is deterministic, so a ticket can be shown again', () => {
    expect(signer.sign(7)).toBe(signer.sign(7));
  });

  it('rejects a code whose booking id was changed', () => {
    const [prefix, , signature] = signer.sign(42).split('.');
    expect(signer.verify(`${prefix}.43.${signature}`)).toBeNull();
  });

  it('rejects a code signed with another secret', () => {
    expect(signer.verify(createTicketSigner('secret-two').sign(42))).toBeNull();
  });

  it.each(['', 'hello', 'TT1.42', 'TT1.abc.xxxxxxxxxxxxxxxxxxxxxx', 'TT2.42.xxxxxxxxxxxxxxxxxxxxxx', `${'TT1.42.'}short`])(
    'rejects a malformed code: %j',
    (code) => {
      expect(signer.verify(code)).toBeNull();
    },
  );
});
