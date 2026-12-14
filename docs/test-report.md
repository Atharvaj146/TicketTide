# Test Report

Generated on 2026-12-14 14:27 UTC by running the commands below on the `v2` branch.

| Suite | Command | Result |
|---|---|---|
| Backend (Vitest + Supertest, SQLite in-memory per test) | `cd backend && npm run test:coverage` | 99 passed (99) |
| Frontend (Vitest + Testing Library) | `cd frontend && npm test` | 28 passed (28) |

## Backend

```text
 RUN  v5.1.2 D:/Engg/AI/Incubyte/backend
      Coverage enabled with v8

 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > creates a regular user and returns a token without the password hash 881ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > ignores any attempt to self-register as an admin 152ms
 ✓ tests/app.test.ts > API plumbing > reports health without authentication 1230ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > requires a token (401) 1130ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > requires a token (401) 1194ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > requires a token (401) 1201ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > requires a token (401) 1212ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events > returns upcoming events, soonest first 1197ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > matches part of the name, ignoring case 1075ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects a duplicate email (case-insensitive) with 409 160ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ email: 'asha@example.com', …(1) }, missing name) with 400 9ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ name: 'Asha', …(2) }, invalid email) with 400 8ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ name: 'Asha', …(2) }, password under 8 chars) with 400 7ms
 ✓ tests/app.test.ts > API plumbing > returns a JSON 404 for unknown routes 433ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > returns a token for valid credentials 305ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > creates a confirmed booking with the total price and booking time 453ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects a tampered token (401 INVALID_TOKEN) 472ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > reserves the seats for 10 minutes at the current price 466ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events > leaves out events whose start time has passed 460ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > matches part of the venue 449ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > lists only the current user's bookings, newest first, with event details 598ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects a wrong password with 401 294ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects an unknown email with the same 401 (no account enumeration) 306ms
 ✓ tests/app.test.ts > API plumbing > returns 400 INVALID_JSON for a malformed body 664ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > is admin only (403 for a regular user) 656ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > decreases the seats available by the number of tickets 683ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > never lets a hold outlive the start of the event 737ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events/:id > returns one event, or 404 when it does not exist 731ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by category 766ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > returns an empty list when the user has no bookings 894ms
 ✓ tests/app.test.ts > API plumbing > rejects a non-numeric id with 400 1438ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > stores every required field and returns the new event 1463ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > allows booking exactly the remaining seats, then reports the event as full 1575ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > rejects more tickets than seats available and leaves seats unchanged 1573ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > applies a partial update and keeps the other fields 1573ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by a date range (inclusive) 1662ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > marks the booking cancelled and returns its tickets to the event 1952ms
 ✓ tests/app.test.ts > API plumbing > rejects an Authorization header that is not a Bearer token 1926ms
stderr | tests/app.test.ts > loadConfig > falls back to a random JWT secret when none is set
JWT_SECRET is not set; using a random secret (tokens will not survive a restart).
JWT_SECRET is not set; using a random secret (tokens will not survive a restart).

 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects a code that already exists, ignoring case (409) 1888ms
 ✓ tests/app.test.ts > loadConfig > reads values from the environment 8ms
 ✓ tests/app.test.ts > loadConfig > falls back to a random JWT secret when none is set 17ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 1913ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > rejects an event that has already started 1894ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > accepts the event keeping its own code 1952ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > accepts plain dates and treats "to" as the end of that day 2018ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > keeps the cancelled booking in the history 1882ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects blank name with 400 1577ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=0 with 400 and leaves seats unchanged 1624ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > validates the ticket count 1588ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > rejects taking another event's code (409) 1575ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by a price range (inclusive) 1602ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > cannot cancel the same booking twice (409) or return seats twice 1547ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects negative price with 400 1475ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > returns 404 for an unknown event 1508ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=-2 with 400 and leaves seats unchanged 1505ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > validates the fields it receives (400) 1494ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > combines filters 1557ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > only lets the user who made the booking cancel it — not other users or admins (403) 2048ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects fractional seat count with 400 1453ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=1.5 with 400 and leaves seats unchanged 1594ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > is admin only (403) and reports unknown ids (404) 1549ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > replaces the same user’s earlier hold on the event instead of stacking them 1638ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > returns every upcoming event when no filter is given 1577ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects negative seat count with 400 1570ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > cannot cancel once the event has started 1634ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets='2' with 400 and leaves seats unchanged 1607ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > DELETE /api/events/:id > removes the event (204) so it can no longer be fetched 1613ms
 ✓ tests/holds.test.ts > Seat holds > expiry > puts the seats of an unconfirmed hold back on sale after 10 minutes 1637ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > leaves out events that have already started 1595ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects unsupported category with 400 1544ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 1595ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > DELETE /api/events/:id > is admin only (403) and reports unknown ids (404) 1603ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=null with 400 and leaves seats unchanged 1572ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { minPrice: 'cheap' } with 400 1521ms
 ✓ tests/holds.test.ts > Seat holds > expiry > lets another buyer take seats that were held but not paid for 1986ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects unparseable date with 400 1341ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=undefined with 400 and leaves seats unchanged 1284ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > increases the seats available by the given amount 1307ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { from: 'not-a-date' } with 400 1325ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > turns the hold into a confirmed booking without taking the seats twice 1391ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects start time already passed with 400 1290ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects booking an event that has already started 1232ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=0 with 400 and leaves seats unchanged 1224ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { minPrice: '500', maxPrice: '100' } with 400 1190ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > charges the price that was held, even if the admin changes it meanwhile 1121ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > returns 404 for an unknown event 990ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=-4 with 400 and leaves seats unchanged 1010ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { from: '2030-05-01', to: '2030-04-01' } with 400 1016ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > rejects an expired hold (409) and returns its seats 1042ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > keeps the price paid even if the event price changes later 1159ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=2.5 with 400 and leaves seats unchanged 1129ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { category: 'karaoke' } with 400 1094ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > cannot confirm the same hold twice 1028ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats='ten' with 400 and leaves seats unchanged 692ms
 ✓ tests/holds.test.ts > Seat holds > DELETE /api/holds/:id > releases the seats straight away 805ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > is admin only (403) and reports unknown ids (404) 926ms
 ✓ tests/holds.test.ts > Seat holds > DELETE /api/holds/:id > cannot release a hold that is no longer active 920ms
 ✓ tests/holds.test.ts > Seat holds > ownership > only the owner can view, confirm or release a hold (403) 874ms
 ✓ tests/holds.test.ts > Seat holds > ownership > returns 404 for an unknown hold 633ms

 Test Files  8 passed (8)
      Tests  99 passed (99)
   Start at  19:57:02
   Duration  30.45s (tests 71%, import 26%, transform 2%, worker 1%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.25 |    94.61 |     100 |   99.45 |                   
 src/db            |   92.85 |       50 |     100 |     100 |                   
  database.ts      |   85.71 |       50 |     100 |     100 | 65                
 src/middleware    |   88.46 |    85.71 |     100 |    91.3 |                   
  auth.ts          |   93.33 |       90 |     100 |     100 | 30                
  errorHandler.ts  |   81.81 |       75 |     100 |   81.81 | 18-19             
 src/services      |   97.98 |    95.23 |     100 |     100 |                   
  authService.ts   |   93.33 |    81.81 |     100 |     100 | 53-67             
  eventService.ts  |   96.42 |    96.66 |     100 |     100 | 35                
  holdService.ts   |     100 |    96.55 |     100 |     100 | 32                
 src/validation    |     100 |    88.88 |     100 |     100 |                   
  eventSchemas.ts  |     100 |    92.85 |     100 |     100 | 49                
  validate.ts      |     100 |       75 |     100 |     100 | 12                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 98.25% ( 395/402 )
Branches     : 94.61% ( 158/167 )
Functions    : 100% ( 121/121 )
Lines        : 99.45% ( 366/368 )
================================================================================
```

## Frontend

```text
 RUN  v5.1.2 D:/Engg/AI/Incubyte/frontend

 ✓ src/lib/hold.test.ts > holdCountdown > shows the time left as m:ss 17ms
 ✓ src/lib/hold.test.ts > holdCountdown > rounds partial seconds up so the timer never shows 0:00 while still active 1ms
 ✓ src/lib/hold.test.ts > holdCountdown > is urgent in the last minute 3ms
 ✓ src/lib/hold.test.ts > holdCountdown > is expired at and after the expiry time 1ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > allows booking an upcoming event with seats left 12ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks a sold-out event 1ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks an event that has started (start time inclusive) 2ms
 ✓ src/lib/eventRules.test.ts > canCancel > is true for a confirmed booking whose event has not started 2ms
 ✓ src/lib/eventRules.test.ts > canCancel > is false for a booking that is already cancelled 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > is false once the event has started 1ms
 ✓ src/lib/eventRules.test.ts > formatPrice > formats rupees with grouping and keeps paise 3ms
 ✓ src/lib/eventRules.test.ts > formatPrice > shows whole amounts without decimals 1ms
 ✓ src/lib/eventRules.test.ts > formatPrice > shows "Free" for zero 1ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > shows the event, ticket count, total and status 309ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > offers a Cancel button for a cancellable booking 530ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > hides Cancel for a booking that is already cancelled 17ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > hides Cancel once the event has started 12ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > shows the name, venue and price, and links to the event page 353ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > shows how many seats are left 15ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > flags events that are selling fast 13ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > marks sold-out events 12ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > marks events that have started 13ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > starts at one ticket and shows its price as the total 137ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > updates the total as tickets are added 296ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > keeps the count between 1 and the seats left 120ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > continues with the chosen number of tickets 177ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > is disabled and says so when the event is sold out 28ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > is disabled once the event has started 25ms

 Test Files  5 passed (5)
      Tests  28 passed (28)
   Start at  19:57:38
   Duration  16.98s (environment 69%, setup 16%, import 11%, tests 3%, transform 1%, worker 1%)
```
