# Test Report

Generated on 2026-12-14 15:07 UTC by running the commands below on the `v2` branch.

| Suite | Command | Result |
|---|---|---|
| Backend (Vitest + Supertest, SQLite in-memory per test) | `cd backend && npm run test:coverage` | 139 passed (139) |
| Frontend (Vitest + Testing Library) | `cd frontend && npm test` | 37 passed (37) |

## Backend

```text
 RUN  v5.1.2 D:/Engg/AI/Incubyte/backend
      Coverage enabled with v8

 ✓ tests/ticketCode.test.ts > ticket codes > signs a booking id into a compact code that verifies back to the id 5ms
 ✓ tests/ticketCode.test.ts > ticket codes > is deterministic, so a ticket can be shown again 1ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a code whose booking id was changed 1ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a code signed with another secret 1ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "hello" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "TT1.42" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "TT1.abc.xxxxxxxxxxxxxxxxxxxxxx" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "TT2.42.xxxxxxxxxxxxxxxxxxxxxx" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "TT1.42.short" 0ms
 ✓ tests/database.test.ts > database schema > adds the check-in column to a bookings table created by an earlier version 8ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > creates a regular user and returns a token without the password hash 254ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > ignores any attempt to self-register as an admin 141ms
 ✓ tests/app.test.ts > API plumbing > reports health without authentication 550ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > requires a token (401) 548ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > GET /api/bookings/:id/ticket > gives the owner a signed code for the booking 553ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > requires a token (401) 556ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > requires a token (401) 555ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > requires a token (401) 564ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > matches part of the name, ignoring case 574ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > requires a token (401) 578ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events > returns upcoming events, soonest first 583ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects a duplicate email (case-insensitive) with 409 157ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ email: 'asha@example.com', …(1) }, missing name) with 400 10ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ name: 'Asha', …(2) }, invalid email) with 400 7ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ name: 'Asha', …(2) }, password under 8 chars) with 400 7ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > returns a token for valid credentials 275ms
 ✓ tests/app.test.ts > API plumbing > returns a JSON 404 for unknown routes 437ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects a tampered token (401 INVALID_TOKEN) 419ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > reserves the seats for 10 minutes at the current price 453ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events > leaves out events whose start time has passed 433ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > creates a confirmed booking with the total price and booking time 461ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > matches part of the venue 456ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > queues the user when the event is sold out 578ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > GET /api/bookings/:id/ticket > only the owner can get it (403), and it must exist (404) 588ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > lists only the current user's bookings, newest first, with event details 571ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects a wrong password with 401 278ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects an unknown email with the same 401 (no account enumeration) 148ms
 ✓ tests/app.test.ts > API plumbing > returns 400 INVALID_JSON for a malformed body 420ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > is admin only (403 for a regular user) 429ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > never lets a hold outlive the start of the event 415ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events/:id > returns one event, or 404 when it does not exist 428ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > decreases the seats available by the number of tickets 426ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by category 428ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > GET /api/bookings/:id/ticket > is not issued for a cancelled booking (409) 432ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > returns an empty list when the user has no bookings 438ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > also queues the user when fewer seats are left than they need 575ms
 ✓ tests/app.test.ts > API plumbing > rejects a non-numeric id with 400 429ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > stores every required field and returns the new event 392ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > rejects more tickets than seats available and leaves seats unchanged 379ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > applies a partial update and keeps the other fields 398ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > allows booking exactly the remaining seats, then reports the event as full 416ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by a date range (inclusive) 427ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > admits a valid ticket once and records the time 421ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > marks the booking cancelled and returns its tickets to the event 458ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > refuses when enough seats are available: just book them (400) 416ms
 ✓ tests/app.test.ts > API plumbing > rejects an Authorization header that is not a Bearer token 417ms
stderr | tests/app.test.ts > loadConfig > falls back to a random JWT secret when none is set
JWT_SECRET is not set; using a random secret (tokens will not survive a restart).
JWT_SECRET is not set; using a random secret (tokens will not survive a restart).

 ✓ tests/app.test.ts > loadConfig > reads values from the environment 2ms
 ✓ tests/app.test.ts > loadConfig > falls back to a random JWT secret when none is set 3ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects a code that already exists, ignoring case (409) 407ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > rejects an event that has already started 409ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 399ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > accepts the event keeping its own code 427ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > accepts plain dates and treats "to" as the end of that day 446ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > rejects a second scan of the same ticket, saying when it was used (409) 447ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > keeps the cancelled booking in the history 410ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > refuses a second place in the same queue (409) 515ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects blank name with 400 419ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > validates the ticket count 431ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=0 with 400 and leaves seats unchanged 388ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > rejects taking another event's code (409) 406ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by a price range (inclusive) 385ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > cannot cancel the same booking twice (409) or return seats twice 411ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > rejects forged, altered and malformed codes (400) 428ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects negative price with 400 388ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > returns 404 for an unknown event 395ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=-2 with 400 and leaves seats unchanged 398ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > refuses an event that has started, an unknown event and a bad ticket count 532ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > validates the fields it receives (400) 401ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > combines filters 382ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > rejects the ticket of a cancelled booking (409) 388ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > only lets the user who made the booking cancel it — not other users or admins (403) 555ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects fractional seat count with 400 415ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > replaces the same user’s earlier hold on the event instead of stacking them 404ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=1.5 with 400 and leaves seats unchanged 409ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > returns every upcoming event when no filter is given 370ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > is admin only (403) and reports unknown ids (404) 409ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > treats a validly signed code for a booking that no longer exists as invalid 389ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > numbers people in the order they joined 683ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects negative seat count with 400 398ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > cannot cancel once the event has started 415ms
 ✓ tests/holds.test.ts > Seat holds > expiry > puts the seats of an unconfirmed hold back on sale after 10 minutes 396ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets='2' with 400 and leaves seats unchanged 398ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > leaves out events that have already started 411ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > DELETE /api/events/:id > removes the event (204) so it can no longer be fetched 407ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > is for door staff only: admins (403 for users, 401 without a token) 400ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 395ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects unsupported category with 400 386ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=null with 400 and leaves seats unchanged 380ms
 ✓ tests/holds.test.ts > Seat holds > expiry > lets another buyer take seats that were held but not paid for 526ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > offers seats from a cancellation to the first person in line as a 30-minute hold 510ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > DELETE /api/events/:id > is admin only (403) and reports unknown ids (404) 371ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { minPrice: 'cheap' } with 400 417ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > requires a code (400) 418ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects unparseable date with 400 394ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=undefined with 400 and leaves seats unchanged 379ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > increases the seats available by the given amount 380ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { from: 'not-a-date' } with 400 388ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > turns the hold into a confirmed booking without taking the seats twice 405ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > bookings and check-in > new bookings start not checked in 396ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects start time already passed with 400 387ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > skips people who need more seats than are free, without losing their place 681ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=0 with 400 and leaves seats unchanged 364ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects booking an event that has already started 401ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { minPrice: '500', maxPrice: '100' } with 400 380ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > charges the price that was held, even if the admin changes it meanwhile 374ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > bookings and check-in > a checked-in booking can no longer be cancelled (409) 374ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > returns 404 for an unknown event 364ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=-4 with 400 and leaves seats unchanged 379ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > offers seats from an expired hold 472ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { from: '2030-05-01', to: '2030-04-01' } with 400 389ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > rejects an expired hold (409) and returns its seats 383ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > keeps the price paid even if the event price changes later 368ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { category: 'karaoke' } with 400 351ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=2.5 with 400 and leaves seats unchanged 344ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > cannot confirm the same hold twice 353ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > offers seats the admin adds 472ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats='ten' with 400 and leaves seats unchanged 340ms
 ✓ tests/holds.test.ts > Seat holds > DELETE /api/holds/:id > releases the seats straight away 347ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > is admin only (403) and reports unknown ids (404) 340ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > shows the entry as booked once the offer is confirmed 466ms
 ✓ tests/holds.test.ts > Seat holds > DELETE /api/holds/:id > cannot release a hold that is no longer active 344ms
 ✓ tests/holds.test.ts > Seat holds > ownership > only the owner can view, confirm or release a hold (403) 467ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > passes the seats to the next person when an offer is missed 581ms
 ✓ tests/holds.test.ts > Seat holds > ownership > returns 404 for an unknown hold 342ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > removes the user from the queue so they are not offered seats 468ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > lets the user join again after leaving 531ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > only the owner can leave (403), only while waiting (409) 547ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > returns 404 for an unknown entry 415ms

 Test Files  12 passed (12)
      Tests  139 passed (139)
   Start at  20:36:45
   Duration  10.70s (tests 82%, import 16%, transform 1%, worker 1%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.71 |    96.03 |     100 |   99.59 |                   
 src/db            |   95.65 |    83.33 |     100 |     100 |                   
  database.ts      |   92.85 |       75 |     100 |     100 | 91                
 src/middleware    |      90 |    85.71 |     100 |   92.59 |                   
  auth.ts          |   93.33 |       90 |     100 |     100 | 30                
  errorHandler.ts  |   81.81 |       75 |     100 |   81.81 | 18-19             
 src/services      |   98.61 |    96.72 |     100 |     100 |                   
  authService.ts   |   93.33 |    81.81 |     100 |     100 | 53-67             
  eventService.ts  |   96.42 |    96.66 |     100 |     100 | 35                
  holdService.ts   |     100 |    96.66 |     100 |     100 | 32                
 src/validation    |     100 |    88.88 |     100 |     100 |                   
  eventSchemas.ts  |     100 |    92.85 |     100 |     100 | 49                
  validate.ts      |     100 |       75 |     100 |     100 | 12                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 98.71% ( 537/544 )
Branches     : 96.03% ( 218/227 )
Functions    : 100% ( 158/158 )
Lines        : 99.59% ( 492/494 )
================================================================================
```

## Frontend

```text
 RUN  v5.1.2 D:/Engg/AI/Incubyte/frontend

 ✓ src/lib/hold.test.ts > holdCountdown > shows the time left as m:ss 4ms
 ✓ src/lib/hold.test.ts > holdCountdown > rounds partial seconds up so the timer never shows 0:00 while still active 0ms
 ✓ src/lib/hold.test.ts > holdCountdown > is urgent in the last minute 0ms
 ✓ src/lib/hold.test.ts > holdCountdown > is expired at and after the expiry time 0ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > allows booking an upcoming event with seats left 3ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks a sold-out event 0ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks an event that has started (start time inclusive) 0ms
 ✓ src/lib/eventRules.test.ts > canCancel > is true for a confirmed booking whose event has not started 0ms
 ✓ src/lib/eventRules.test.ts > canCancel > is false for a booking that is already cancelled 0ms
 ✓ src/lib/eventRules.test.ts > canCancel > is false once the event has started 0ms
 ✓ src/lib/eventRules.test.ts > formatPrice > formats rupees with grouping and keeps paise 1ms
 ✓ src/lib/eventRules.test.ts > formatPrice > shows whole amounts without decimals 0ms
 ✓ src/lib/eventRules.test.ts > formatPrice > shows "Free" for zero 0ms
 ✓ src/components/checkin/CheckInResult.test.tsx > CheckInResult > shows an admitted ticket with the event and how many people to let in 150ms
 ✓ src/components/checkin/CheckInResult.test.tsx > CheckInResult > tells staff when a ticket was already used 13ms
 ✓ src/components/checkin/CheckInResult.test.tsx > CheckInResult > shows the reason for any other rejection 7ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > shows the event, ticket count, total and status 67ms
 ✓ src/components/booking/WaitlistCard.test.tsx > WaitlistCard > shows the place in line and lets the user leave while waiting 206ms
 ✓ src/components/booking/WaitlistCard.test.tsx > WaitlistCard > links an offer to checkout for its hold, with the time left 27ms
 ✓ src/components/booking/WaitlistCard.test.tsx > WaitlistCard > treats an offer whose time has run out as missed 13ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > offers a Cancel button for a cancellable booking 150ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > hides Cancel for a booking that is already cancelled 11ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > hides Cancel once the event has started 10ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > opens the QR ticket of a confirmed booking 73ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > has no QR ticket for a cancelled booking 8ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > marks a ticket used at the door as checked in, with no Cancel 18ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > shows the name, venue and price, and links to the event page 173ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > shows how many seats are left 8ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > flags events that are selling fast 8ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > marks sold-out events 6ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > marks events that have started 8ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > starts at one ticket and shows its price as the total 73ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > updates the total as tickets are added 168ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > keeps the count between 1 and the seats left 102ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > continues with the chosen number of tickets 149ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > is disabled and says so when the event is sold out 23ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > is disabled once the event has started 23ms

 Test Files  7 passed (7)
      Tests  37 passed (37)
   Start at  20:37:00
   Duration  5.19s (environment 69%, setup 13%, import 12%, tests 6%, transform 1%)
```
