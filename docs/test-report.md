# Test Report

Generated on 2026-12-14 14:47 UTC by running the commands below on the `v2` branch.

| Suite | Command | Result |
|---|---|---|
| Backend (Vitest + Supertest, SQLite in-memory per test) | `cd backend && npm run test:coverage` | 116 passed (116) |
| Frontend (Vitest + Testing Library) | `cd frontend && npm test` | 31 passed (31) |

## Backend

```text
 RUN  v5.1.2 D:/Engg/AI/Incubyte/backend
      Coverage enabled with v8

 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > creates a regular user and returns a token without the password hash 1408ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > ignores any attempt to self-register as an admin 788ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects a duplicate email (case-insensitive) with 409 775ms
 ✓ tests/app.test.ts > API plumbing > reports health without authentication 3070ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events > returns upcoming events, soonest first 3116ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ email: 'asha@example.com', …(1) }, missing name) with 400 82ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ name: 'Asha', …(2) }, invalid email) with 400 82ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ name: 'Asha', …(2) }, password under 8 chars) with 400 50ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > requires a token (401) 3021ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > requires a token (401) 3122ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > requires a token (401) 3099ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > requires a token (401) 3079ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > requires a token (401) 3128ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > matches part of the name, ignoring case 3304ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > returns a token for valid credentials 1504ms
 ✓ tests/app.test.ts > API plumbing > returns a JSON 404 for unknown routes 2175ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events > leaves out events whose start time has passed 2255ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects a tampered token (401 INVALID_TOKEN) 2257ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > creates a confirmed booking with the total price and booking time 2268ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > reserves the seats for 10 minutes at the current price 2329ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > matches part of the venue 2351ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects a wrong password with 401 1457ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > queues the user when the event is sold out 3045ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > lists only the current user's bookings, newest first, with event details 3102ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects an unknown email with the same 401 (no account enumeration) 791ms
 ✓ tests/app.test.ts > API plumbing > returns 400 INVALID_JSON for a malformed body 2161ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > is admin only (403 for a regular user) 2181ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events/:id > returns one event, or 404 when it does not exist 2222ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > decreases the seats available by the number of tickets 2268ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > never lets a hold outlive the start of the event 2221ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by category 2227ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > returns an empty list when the user has no bookings 2071ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > also queues the user when fewer seats are left than they need 2654ms
 ✓ tests/app.test.ts > API plumbing > rejects a non-numeric id with 400 1809ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > stores every required field and returns the new event 1841ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > applies a partial update and keeps the other fields 1828ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > allows booking exactly the remaining seats, then reports the event as full 1925ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > rejects more tickets than seats available and leaves seats unchanged 1843ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by a date range (inclusive) 1968ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > marks the booking cancelled and returns its tickets to the event 2073ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > refuses when enough seats are available: just book them (400) 2159ms
 ✓ tests/app.test.ts > API plumbing > rejects an Authorization header that is not a Bearer token 2230ms
stderr | tests/app.test.ts > loadConfig > falls back to a random JWT secret when none is set
JWT_SECRET is not set; using a random secret (tokens will not survive a restart).
JWT_SECRET is not set; using a random secret (tokens will not survive a restart).

 ✓ tests/app.test.ts > loadConfig > reads values from the environment 8ms
 ✓ tests/app.test.ts > loadConfig > falls back to a random JWT secret when none is set 18ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > accepts the event keeping its own code 2194ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects a code that already exists, ignoring case (409) 2277ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 2254ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > rejects an event that has already started 2245ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > accepts plain dates and treats "to" as the end of that day 2198ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > keeps the cancelled booking in the history 2029ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > refuses a second place in the same queue (409) 2300ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > rejects taking another event's code (409) 1581ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects blank name with 400 1558ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > validates the ticket count 1532ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=0 with 400 and leaves seats unchanged 1547ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by a price range (inclusive) 1478ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > cannot cancel the same booking twice (409) or return seats twice 1474ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects negative price with 400 1548ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > validates the fields it receives (400) 1589ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > returns 404 for an unknown event 1585ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=-2 with 400 and leaves seats unchanged 1588ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > combines filters 1679ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > refuses an event that has started, an unknown event and a bad ticket count 2180ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > only lets the user who made the booking cancel it — not other users or admins (403) 2294ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects fractional seat count with 400 1669ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > is admin only (403) and reports unknown ids (404) 1692ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=1.5 with 400 and leaves seats unchanged 1703ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > replaces the same user’s earlier hold on the event instead of stacking them 1769ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > returns every upcoming event when no filter is given 1732ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > cannot cancel once the event has started 1708ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects negative seat count with 400 1662ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > DELETE /api/events/:id > removes the event (204) so it can no longer be fetched 1698ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > numbers people in the order they joined 2932ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets='2' with 400 and leaves seats unchanged 1753ms
 ✓ tests/holds.test.ts > Seat holds > expiry > puts the seats of an unconfirmed hold back on sale after 10 minutes 1773ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > leaves out events that have already started 1852ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects unsupported category with 400 1785ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 1842ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > DELETE /api/events/:id > is admin only (403) and reports unknown ids (404) 1930ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=null with 400 and leaves seats unchanged 1848ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { minPrice: 'cheap' } with 400 1828ms
 ✓ tests/holds.test.ts > Seat holds > expiry > lets another buyer take seats that were held but not paid for 2315ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > offers seats from a cancellation to the first person in line as a 30-minute hold 2428ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects unparseable date with 400 1491ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > increases the seats available by the given amount 1483ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=undefined with 400 and leaves seats unchanged 1520ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { from: 'not-a-date' } with 400 1523ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > turns the hold into a confirmed booking without taking the seats twice 1529ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects start time already passed with 400 1444ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=0 with 400 and leaves seats unchanged 1476ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > skips people who need more seats than are free, without losing their place 2452ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects booking an event that has already started 1426ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { minPrice: '500', maxPrice: '100' } with 400 1403ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > charges the price that was held, even if the admin changes it meanwhile 1378ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=-4 with 400 and leaves seats unchanged 1232ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > returns 404 for an unknown event 1221ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { from: '2030-05-01', to: '2030-04-01' } with 400 1253ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > offers seats from an expired hold 1632ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > rejects an expired hold (409) and returns its seats 1240ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=2.5 with 400 and leaves seats unchanged 1219ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > keeps the price paid even if the event price changes later 1235ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { category: 'karaoke' } with 400 1213ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > cannot confirm the same hold twice 1174ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > offers seats the admin adds 1493ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats='ten' with 400 and leaves seats unchanged 1044ms
 ✓ tests/holds.test.ts > Seat holds > DELETE /api/holds/:id > releases the seats straight away 964ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > is admin only (403) and reports unknown ids (404) 952ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > shows the entry as booked once the offer is confirmed 1328ms
 ✓ tests/holds.test.ts > Seat holds > DELETE /api/holds/:id > cannot release a hold that is no longer active 970ms
 ✓ tests/holds.test.ts > Seat holds > ownership > only the owner can view, confirm or release a hold (403) 1309ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > passes the seats to the next person when an offer is missed 1685ms
 ✓ tests/holds.test.ts > Seat holds > ownership > returns 404 for an unknown hold 990ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > removes the user from the queue so they are not offered seats 1340ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > lets the user join again after leaving 1225ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > only the owner can leave (403), only while waiting (409) 1258ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > returns 404 for an unknown entry 945ms

 Test Files  9 passed (9)
      Tests  116 passed (116)
   Start at  20:15:50
   Duration  43.10s (tests 79%, import 19%, transform 1%, worker 1%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.55 |     95.6 |     100 |   99.54 |                   
 src/db            |   93.75 |       75 |     100 |     100 |                   
  database.ts      |   85.71 |       50 |     100 |     100 | 78                
 src/middleware    |      90 |    85.71 |     100 |   92.59 |                   
  auth.ts          |   93.33 |       90 |     100 |     100 | 30                
  errorHandler.ts  |   81.81 |       75 |     100 |   81.81 | 18-19             
 src/services      |   98.43 |    96.22 |     100 |     100 |                   
  authService.ts   |   93.33 |    81.81 |     100 |     100 | 53-67             
  eventService.ts  |   96.42 |    96.66 |     100 |     100 | 35                
  holdService.ts   |     100 |    96.66 |     100 |     100 | 32                
 src/validation    |     100 |    88.88 |     100 |     100 |                   
  eventSchemas.ts  |     100 |    92.85 |     100 |     100 | 49                
  validate.ts      |     100 |       75 |     100 |     100 | 12                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 98.55% ( 476/483 )
Branches     : 95.6% ( 196/205 )
Functions    : 100% ( 144/144 )
Lines        : 99.54% ( 438/440 )
================================================================================
```

## Frontend

```text
 RUN  v5.1.2 D:/Engg/AI/Incubyte/frontend

 ✓ src/lib/hold.test.ts > holdCountdown > shows the time left as m:ss 37ms
 ✓ src/lib/hold.test.ts > holdCountdown > rounds partial seconds up so the timer never shows 0:00 while still active 2ms
 ✓ src/lib/hold.test.ts > holdCountdown > is urgent in the last minute 6ms
 ✓ src/lib/hold.test.ts > holdCountdown > is expired at and after the expiry time 7ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > allows booking an upcoming event with seats left 33ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks a sold-out event 10ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks an event that has started (start time inclusive) 4ms
 ✓ src/lib/eventRules.test.ts > canCancel > is true for a confirmed booking whose event has not started 5ms
 ✓ src/lib/eventRules.test.ts > canCancel > is false for a booking that is already cancelled 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > is false once the event has started 1ms
 ✓ src/lib/eventRules.test.ts > formatPrice > formats rupees with grouping and keeps paise 5ms
 ✓ src/lib/eventRules.test.ts > formatPrice > shows whole amounts without decimals 3ms
 ✓ src/lib/eventRules.test.ts > formatPrice > shows "Free" for zero 3ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > shows the event, ticket count, total and status 388ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > offers a Cancel button for a cancellable booking 728ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > hides Cancel for a booking that is already cancelled 66ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > hides Cancel once the event has started 52ms
 ✓ src/components/booking/WaitlistCard.test.tsx > WaitlistCard > shows the place in line and lets the user leave while waiting 1001ms
 ✓ src/components/booking/WaitlistCard.test.tsx > WaitlistCard > links an offer to checkout for its hold, with the time left 99ms
 ✓ src/components/booking/WaitlistCard.test.tsx > WaitlistCard > treats an offer whose time has run out as missed 51ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > shows the name, venue and price, and links to the event page 350ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > shows how many seats are left 21ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > flags events that are selling fast 15ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > marks sold-out events 12ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > marks events that have started 12ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > starts at one ticket and shows its price as the total 145ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > updates the total as tickets are added 304ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > keeps the count between 1 and the seats left 121ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > continues with the chosen number of tickets 175ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > is disabled and says so when the event is sold out 21ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > is disabled once the event has started 21ms

 Test Files  6 passed (6)
      Tests  31 passed (31)
   Start at  20:16:45
   Duration  24.53s (environment 73%, setup 12%, import 10%, tests 3%, transform 1%, worker 1%)
```
