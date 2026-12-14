import { createHmac, timingSafeEqual } from 'node:crypto';

const PREFIX = 'TT1';
/** 22 base64url characters = 132 bits of signature: unguessable, yet short enough for a small QR code. */
const SIGNATURE_LENGTH = 22;
const CODE_PATTERN = /^TT1\.([1-9]\d{0,15})\.([A-Za-z0-9_-]{22})$/;

export interface TicketSigner {
  /** The code printed in a ticket's QR: `TT1.<bookingId>.<signature>`. */
  sign(bookingId: number): string;
  /** The booking id, or null if the code is malformed or was not signed with this secret. */
  verify(code: string): number | null;
}

/**
 * Signs booking ids with HMAC-SHA256, so a ticket cannot be forged or edited
 * without the server's secret. The code carries no personal data.
 */
export function createTicketSigner(secret: string): TicketSigner {
  // A key of its own, derived from the app secret, so ticket signatures never double as login tokens.
  const key = createHmac('sha256', secret).update('ticket-codes').digest();
  const signatureFor = (bookingId: number) =>
    createHmac('sha256', key).update(`${PREFIX}.${bookingId}`).digest('base64url').slice(0, SIGNATURE_LENGTH);

  return {
    sign: (bookingId) => `${PREFIX}.${bookingId}.${signatureFor(bookingId)}`,
    verify(code) {
      const match = CODE_PATTERN.exec(code);
      if (!match) return null;
      const bookingId = Number(match[1]);
      const expected = Buffer.from(signatureFor(bookingId));
      const given = Buffer.from(match[2]);
      return timingSafeEqual(expected, given) ? bookingId : null;
    },
  };
}
