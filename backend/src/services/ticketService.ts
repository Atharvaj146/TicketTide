import { BusinessRuleError, ConflictError, ForbiddenError, NotFoundError } from '../errors.js';
import type { Booking, BookingRepository } from '../repositories/bookingRepository.js';
import type { TicketSigner } from '../tickets/ticketCode.js';

const INVALID_TICKET = 'This is not a valid TicketTide ticket.';

/** Issues signed ticket codes to booking owners, and checks tickets in at the door. */
export class TicketService {
  constructor(
    private readonly bookings: BookingRepository,
    private readonly signer: TicketSigner,
    private readonly now: () => Date,
  ) {}

  issue(userId: number, bookingId: number): { bookingId: number; code: string } {
    const booking = this.bookings.findById(bookingId);
    if (!booking) throw new NotFoundError('Booking');
    if (booking.userId !== userId) throw new ForbiddenError('You can only view your own tickets.');
    if (booking.status === 'cancelled') {
      throw new ConflictError('BOOKING_CANCELLED', 'This booking was cancelled, so it has no ticket.');
    }
    return { bookingId, code: this.signer.sign(bookingId) };
  }

  /** Admits the holder of `code` once. Every rejection says why, for the person at the door. */
  checkIn(code: string): Booking {
    const bookingId = this.signer.verify(code.trim());
    const booking = bookingId === null ? undefined : this.bookings.findById(bookingId);
    // A forged code and a genuine code whose booking was deleted look the same at the door.
    if (!booking) throw new BusinessRuleError('INVALID_TICKET', INVALID_TICKET);
    if (booking.status === 'cancelled') throw new ConflictError('TICKET_CANCELLED', 'This booking was cancelled.');

    // The update only succeeds once, so two scanners reading the same ticket cannot both admit it.
    if (!this.bookings.markCheckedIn(booking.id, this.now())) {
      const used = this.bookings.findById(booking.id)!;
      throw new ConflictError('ALREADY_CHECKED_IN', 'This ticket has already been used.', { checkedInAt: used.checkedInAt });
    }
    return this.bookings.findById(booking.id)!;
  }
}
