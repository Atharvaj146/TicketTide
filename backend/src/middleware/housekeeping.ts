import type { RequestHandler } from 'express';
import type { HoldService } from '../services/holdService.js';
import type { WaitlistService } from '../services/waitlistService.js';

/**
 * Runs before any request that reads or changes seats: timed-out holds give
 * their seats back, then free seats are offered to waitlists. Doing this
 * lazily keeps seat counts correct without a background job, and lets tests
 * drive expiry with the injectable clock. Both steps are cheap when there is
 * nothing to do.
 */
export function housekeeping(holds: HoldService, waitlist: WaitlistService): RequestHandler {
  return (_req, _res, next) => {
    holds.releaseExpired();
    waitlist.offerFreedSeats();
    next();
  };
}
