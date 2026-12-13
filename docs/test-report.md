# Test Report

Generated on 2026-12-13 14:17 UTC by running the commands below on the `main` branch.

| Suite | Command | Result |
|---|---|---|
| Backend (Vitest + Supertest, SQLite in-memory per test) | `cd backend && npm run test:coverage` | 81 passed (81) |
| Frontend (Vitest + Testing Library) | `cd frontend && npm test` | 18 passed (18) |

## Backend

```text

 RUN  v5.1.2 D:/Engg/AI/Incubyte/backend
      Coverage enabled with v8

 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > creates a regular user and returns a token without the password hash 582ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > ignores any attempt to self-register as an admin 269ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects a duplicate email (case-insensitive) with 409 301ms
 ✓ tests/app.test.ts > API plumbing > reports health without authentication 1116ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > requires a token (401) 1088ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > requires a token (401) 1120ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events > returns upcoming events, soonest first 1123ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ email: 'asha@example.com', …(1) }, missing name) with 400 27ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ name: 'Asha', …(2) }, invalid email) with 400 19ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ name: 'Asha', …(2) }, password under 8 chars) with 400 19ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > matches part of the name, ignoring case 1171ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > requires a token (401) 1098ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > returns a token for valid credentials 533ms
 ✓ tests/app.test.ts > API plumbing > returns a JSON 404 for unknown routes 834ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects a tampered token (401 INVALID_TOKEN) 824ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events > leaves out events whose start time has passed 842ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > matches part of the venue 861ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > creates a confirmed booking with the total price and booking time 837ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > lists only the current user's bookings, newest first, with event details 1169ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects a wrong password with 401 536ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects an unknown email with the same 401 (no account enumeration) 284ms
 ✓ tests/app.test.ts > API plumbing > returns 400 INVALID_JSON for a malformed body 793ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > is admin only (403 for a regular user) 814ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events/:id > returns one event, or 404 when it does not exist 806ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > decreases the seats available by the number of tickets 780ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by category 801ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > returns an empty list when the user has no bookings 757ms
 ✓ tests/app.test.ts > API plumbing > rejects a non-numeric id with 400 711ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > stores every required field and returns the new event 692ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > applies a partial update and keeps the other fields 710ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > allows booking exactly the remaining seats, then reports the event as full 714ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by a date range (inclusive) 724ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > marks the booking cancelled and returns its tickets to the event 720ms
 ✓ tests/app.test.ts > API plumbing > rejects an Authorization header that is not a Bearer token 696ms
stderr | tests/app.test.ts > loadConfig > falls back to a random JWT secret when none is set

 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects a code that already exists, ignoring case (409) 693ms
 ✓ tests/app.test.ts > loadConfig > reads values from the environment 2ms
 ✓ tests/app.test.ts > loadConfig > falls back to a random JWT secret when none is set 7ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > accepts the event keeping its own code 698ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 721ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > accepts plain dates and treats "to" as the end of that day 731ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > keeps the cancelled booking in the history 711ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects blank name with 400 641ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > rejects taking another event's code (409) 651ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=0 with 400 and leaves seats unchanged 624ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by a price range (inclusive) 653ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > cannot cancel the same booking twice (409) or return seats twice 646ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects negative price with 400 592ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > validates the fields it receives (400) 579ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=-2 with 400 and leaves seats unchanged 577ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > combines filters 591ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > only lets the user who made the booking cancel it — not other users or admins (403) 772ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects fractional seat count with 400 546ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > is admin only (403) and reports unknown ids (404) 574ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=1.5 with 400 and leaves seats unchanged 572ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > returns every upcoming event when no filter is given 587ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects negative seat count with 400 551ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > cannot cancel once the event has started 581ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > DELETE /api/events/:id > removes the event (204) so it can no longer be fetched 578ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets='2' with 400 and leaves seats unchanged 580ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > leaves out events that have already started 589ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 572ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects unsupported category with 400 563ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > DELETE /api/events/:id > is admin only (403) and reports unknown ids (404) 562ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=null with 400 and leaves seats unchanged 540ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { minPrice: 'cheap' } with 400 528ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects unparseable date with 400 480ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > increases the seats available by the given amount 460ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=undefined with 400 and leaves seats unchanged 463ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { from: 'not-a-date' } with 400 480ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects start time already passed with 400 446ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=0 with 400 and leaves seats unchanged 456ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects booking an event that has already started 461ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { minPrice: '500', maxPrice: '100' } with 400 465ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=-4 with 400 and leaves seats unchanged 448ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > returns 404 for an unknown event 440ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { from: '2030-05-01', to: '2030-04-01' } with 400 461ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=2.5 with 400 and leaves seats unchanged 443ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > keeps the price paid even if the event price changes later 450ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { category: 'karaoke' } with 400 464ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats='ten' with 400 and leaves seats unchanged 522ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > is admin only (403) and reports unknown ids (404) 660ms

 Test Files  7 passed (7)
      Tests  81 passed (81)
   Start at  19:47:22
   Duration  13.47s (tests 76%, import 22%, transform 1%, worker 1%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |    97.7 |    93.98 |     100 |   99.28 |                   
 src/db            |   92.85 |       50 |     100 |     100 |                   
  database.ts      |   85.71 |       50 |     100 |     100 | 50                
 src/middleware    |   88.46 |    85.71 |     100 |    91.3 |                   
  auth.ts          |   93.33 |       90 |     100 |     100 | 30                
  errorHandler.ts  |   81.81 |       75 |     100 |   81.81 | 18-19             
 src/services      |   96.62 |    94.54 |     100 |     100 |                   
  authService.ts   |   93.33 |    81.81 |     100 |     100 | 53-67             
  eventService.ts  |   96.42 |    96.66 |     100 |     100 | 35                
 src/validation    |     100 |    88.88 |     100 |     100 |                   
  eventSchemas.ts  |     100 |    92.85 |     100 |     100 | 49                
  validate.ts      |     100 |       75 |     100 |     100 | 12                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 97.7% ( 298/305 )
Branches     : 93.98% ( 125/133 )
Functions    : 100% ( 94/94 )
Lines        : 99.28% ( 277/279 )
================================================================================
```

## Frontend

```text

 RUN  v5.1.2 D:/Engg/AI/Incubyte/frontend

 ✓ src/lib/eventRules.test.ts > bookingAvailability > allows booking an upcoming event with seats left 5ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks a sold-out event 1ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks an event that has started (start time inclusive) 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > is true for a confirmed booking whose event has not started 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > is false for a booking that is already cancelled 0ms
 ✓ src/lib/eventRules.test.ts > canCancel > is false once the event has started 0ms
 ✓ src/lib/eventRules.test.ts > formatPrice > formats rupees with grouping and keeps paise 1ms
 ✓ src/lib/eventRules.test.ts > formatPrice > shows whole amounts without decimals 0ms
 ✓ src/lib/eventRules.test.ts > formatPrice > shows "Free" for zero 0ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > shows the event, ticket count, total and status 111ms
 ✓ src/components/EventCard.test.tsx > EventCard > shows the event details 328ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > offers a Cancel button for a cancellable booking 282ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel for a booking that is already cancelled 16ms
 ✓ src/components/BookingCard.test.tsx > BookingCard > hides Cancel once the event has started 11ms
 ✓ src/components/EventCard.test.tsx > EventCard > books the chosen number of tickets 248ms
 ✓ src/components/EventCard.test.tsx > EventCard > keeps the ticket count between 1 and the seats left 217ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking when the event is sold out 30ms
 ✓ src/components/EventCard.test.tsx > EventCard > disables booking once the event has started 20ms

 Test Files  3 passed (3)
      Tests  18 passed (18)
   Start at  19:47:41
   Duration  6.79s (environment 71%, setup 14%, tests 8%, import 6%, worker 1%, transform 1%)
```
