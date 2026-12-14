# Test Report

Generated on 2026-12-14 15:20 UTC by running the commands below on the `v2` branch.

| Suite | Command | Result |
|---|---|---|
| Backend (Vitest + Supertest, SQLite in-memory per test) | `cd backend && npm run test:coverage` | 151 passed |
| Frontend (Vitest + Testing Library) | `cd frontend && npm test` | 42 passed |

## Backend

```text

 RUN  v5.1.2 D:/Engg/AI/Incubyte/backend
      Coverage enabled with v8

 ✓ tests/ticketCode.test.ts > ticket codes > signs a booking id into a compact code that verifies back to the id 44ms
 ✓ tests/ticketCode.test.ts > ticket codes > is deterministic, so a ticket can be shown again 14ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a code whose booking id was changed 6ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a code signed with another secret 1ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "" 4ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "hello" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "TT1.42" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "TT1.abc.xxxxxxxxxxxxxxxxxxxxxx" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "TT2.42.xxxxxxxxxxxxxxxxxxxxxx" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "TT1.42.short" 3ms
 ✓ tests/database.test.ts > database schema > adds the check-in column to a bookings table created by an earlier version 68ms
 ✓ tests/claudeSearchInterpreter.test.ts > ClaudeSearchInterpreter > asks for JSON matching the filter schema, with today’s date, and returns the parsed object 122ms
 ✓ tests/claudeSearchInterpreter.test.ts > ClaudeSearchInterpreter > throws when the model declines, so the caller falls back to keyword search 50ms
 ✓ tests/claudeSearchInterpreter.test.ts > ClaudeSearchInterpreter > throws when the reply is not JSON 8ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > creates a regular user and returns a token without the password hash 1828ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > ignores any attempt to self-register as an admin 903ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > requires a token (401) 3501ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects a duplicate email (case-insensitive) with 409 936ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > requires a token (401) 3603ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ email: 'asha@example.com', …(1) }, missing name) with 400 108ms
 ✓ tests/app.test.ts > API plumbing > reports health without authentication 3591ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > GET /api/bookings/:id/ticket > gives the owner a signed code for the booking 3718ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ name: 'Asha', …(2) }, invalid email) with 400 75ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events > returns upcoming events, soonest first 3713ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > requires a token (401) 3691ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > requires a token (401) 3629ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > matches part of the name, ignoring case 3906ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ name: 'Asha', …(2) }, password under 8 chars) with 400 86ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > requires a token (401) 3847ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > requires a token (401) 3535ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > returns a token for valid credentials 1774ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects a tampered token (401 INVALID_TOKEN) 2663ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > reserves the seats for 10 minutes at the current price 2831ms
 ✓ tests/app.test.ts > API plumbing > returns a JSON 404 for unknown routes 2691ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events > leaves out events whose start time has passed 2702ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > requires a question of 1 to 200 characters (400) 2910ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > creates a confirmed booking with the total price and booking time 2701ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > matches part of the venue 2836ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > GET /api/bookings/:id/ticket > only the owner can get it (403), and it must exist (404) 3655ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects a wrong password with 401 1747ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > queues the user when the event is sold out 3654ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > lists only the current user's bookings, newest first, with event details 3786ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects an unknown email with the same 401 (no account enumeration) 1104ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > is admin only (403 for a regular user) 2853ms
 ✓ tests/app.test.ts > API plumbing > returns 400 INVALID_JSON for a malformed body 2847ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > never lets a hold outlive the start of the event 2909ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events/:id > returns one event, or 404 when it does not exist 2891ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > decreases the seats available by the number of tickets 2877ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > runs the normal search with the filters the AI read from the sentence 2870ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by category 2899ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > GET /api/bookings/:id/ticket > is not issued for a cancelled booking (409) 2795ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > returns an empty list when the user has no bookings 2658ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > also queues the user when fewer seats are left than they need 3642ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > stores every required field and returns the new event 2463ms
 ✓ tests/app.test.ts > API plumbing > rejects a non-numeric id with 400 2479ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > rejects more tickets than seats available and leaves seats unchanged 2481ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > applies a partial update and keeps the other fields 2461ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > allows booking exactly the remaining seats, then reports the event as full 2527ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by a date range (inclusive) 2592ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > gives the AI the question and today’s date, so "this weekend" can be worked out 2626ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > admits a valid ticket once and records the time 2546ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > marks the booking cancelled and returns its tickets to the event 2515ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > refuses when enough seats are available: just book them (400) 2441ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects a code that already exists, ignoring case (409) 2391ms
 ✓ tests/app.test.ts > API plumbing > rejects an Authorization header that is not a Bearer token 2402ms
stderr | tests/app.test.ts > loadConfig > falls back to a random JWT secret when none is set
JWT_SECRET is not set; using a random secret (tokens will not survive a restart).
JWT_SECRET is not set; using a random secret (tokens will not survive a restart).

 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > rejects an event that has already started 2435ms
 ✓ tests/app.test.ts > loadConfig > reads values from the environment 8ms
 ✓ tests/app.test.ts > loadConfig > falls back to a random JWT secret when none is set 27ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > accepts the event keeping its own code 2449ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 2451ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > falls back to a keyword search when the AI returns filters that are not valid 2559ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > accepts plain dates and treats "to" as the end of that day 2575ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > rejects a second scan of the same ticket, saying when it was used (409) 2505ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > keeps the cancelled booking in the history 2511ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects blank name with 400 2322ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > validates the ticket count 2354ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > refuses a second place in the same queue (409) 3161ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > rejects taking another event's code (409) 2335ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=0 with 400 and leaves seats unchanged 2289ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > falls back when the filters break a search rule (min price above max price) 2349ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by a price range (inclusive) 2417ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > rejects forged, altered and malformed codes (400) 2414ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > cannot cancel the same booking twice (409) or return seats twice 2363ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects negative price with 400 2433ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > returns 404 for an unknown event 2415ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > validates the fields it receives (400) 2338ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=-2 with 400 and leaves seats unchanged 2452ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > combines filters 2459ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > falls back when the AI call fails 2546ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > refuses an event that has started, an unknown event and a bad ticket count 3195ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > rejects the ticket of a cancelled booking (409) 2473ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > only lets the user who made the booking cancel it — not other users or admins (403) 3174ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects fractional seat count with 400 2197ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > replaces the same user’s earlier hold on the event instead of stacking them 2305ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > is admin only (403) and reports unknown ids (404) 2222ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=1.5 with 400 and leaves seats unchanged 2251ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > returns every upcoming event when no filter is given 2267ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > treats a validly signed code for a booking that no longer exists as invalid 2313ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects negative seat count with 400 2143ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > cannot cancel once the event has started 2263ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > numbers people in the order they joined 3651ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > DELETE /api/events/:id > removes the event (204) so it can no longer be fetched 2153ms
 ✓ tests/holds.test.ts > Seat holds > expiry > puts the seats of an unconfirmed hold back on sale after 10 minutes 2207ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets='2' with 400 and leaves seats unchanged 2164ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > falls back when no AI is configured 4460ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > leaves out events that have already started 2243ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > is for door staff only: admins (403 for users, 401 without a token) 2221ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects unsupported category with 400 2102ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 2174ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > DELETE /api/events/:id > is admin only (403) and reports unknown ids (404) 2142ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=null with 400 and leaves seats unchanged 2134ms
 ✓ tests/holds.test.ts > Seat holds > expiry > lets another buyer take seats that were held but not paid for 2824ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > offers seats from a cancellation to the first person in line as a 30-minute hold 2864ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { minPrice: 'cheap' } with 400 2116ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > limits each user to 10 AI searches a minute (429), then allows more 2416ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > requires a code (400) 2070ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects unparseable date with 400 1949ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > increases the seats available by the given amount 1817ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=undefined with 400 and leaves seats unchanged 1834ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > turns the hold into a confirmed booking without taking the seats twice 1869ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { from: 'not-a-date' } with 400 1806ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > bookings and check-in > new bookings start not checked in 1724ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects start time already passed with 400 1633ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=0 with 400 and leaves seats unchanged 1663ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > skips people who need more seats than are free, without losing their place 2862ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects booking an event that has already started 1609ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > charges the price that was held, even if the admin changes it meanwhile 1580ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { minPrice: '500', maxPrice: '100' } with 400 1587ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > bookings and check-in > a checked-in booking can no longer be cancelled (409) 1546ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=-4 with 400 and leaves seats unchanged 1323ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > returns 404 for an unknown event 1260ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > offers seats from an expired hold 1712ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > rejects an expired hold (409) and returns its seats 1222ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { from: '2030-05-01', to: '2030-04-01' } with 400 1227ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=2.5 with 400 and leaves seats unchanged 1220ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > keeps the price paid even if the event price changes later 1219ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > cannot confirm the same hold twice 1204ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { category: 'karaoke' } with 400 1202ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > offers seats the admin adds 1525ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats='ten' with 400 and leaves seats unchanged 1046ms
 ✓ tests/holds.test.ts > Seat holds > DELETE /api/holds/:id > releases the seats straight away 914ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > is admin only (403) and reports unknown ids (404) 794ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > shows the entry as booked once the offer is confirmed 1028ms
 ✓ tests/holds.test.ts > Seat holds > DELETE /api/holds/:id > cannot release a hold that is no longer active 704ms
 ✓ tests/holds.test.ts > Seat holds > ownership > only the owner can view, confirm or release a hold (403) 855ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > passes the seats to the next person when an offer is missed 1082ms
 ✓ tests/holds.test.ts > Seat holds > ownership > returns 404 for an unknown hold 634ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > removes the user from the queue so they are not offered seats 987ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > lets the user join again after leaving 1270ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > only the owner can leave (403), only while waiting (409) 982ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > returns 404 for an unknown entry 618ms

 Test Files  14 passed (14)
      Tests  151 passed (151)
   Start at  20:48:38
   Duration  50.09s (tests 75%, import 22%, worker 2%, transform 1%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   98.51 |    94.69 |     100 |   99.63 |                   
 src/ai            |   90.47 |    77.77 |     100 |     100 |                   
  ...nterpreter.ts |    87.5 |    77.77 |     100 |     100 | 47-49             
 src/db            |   95.65 |    83.33 |     100 |     100 |                   
  database.ts      |   92.85 |       75 |     100 |     100 | 91                
 src/middleware    |      90 |    85.71 |     100 |   92.59 |                   
  auth.ts          |   93.33 |       90 |     100 |     100 | 30                
  errorHandler.ts  |   81.81 |       75 |     100 |   81.81 | 18-19             
 src/services      |   98.79 |    95.17 |     100 |     100 |                   
  ...rchService.ts |     100 |    86.95 |     100 |     100 | 51-53             
  authService.ts   |   93.33 |    81.81 |     100 |     100 | 53-67             
  eventService.ts  |   96.42 |    96.66 |     100 |     100 | 35                
  holdService.ts   |     100 |    96.66 |     100 |     100 | 32                
 src/validation    |     100 |    88.88 |     100 |     100 |                   
  eventSchemas.ts  |     100 |    92.85 |     100 |     100 | 49                
  validate.ts      |     100 |       75 |     100 |     100 | 12                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 98.51% ( 596/605 )
Branches     : 94.69% ( 250/264 )
Functions    : 100% ( 173/173 )
Lines        : 99.63% ( 544/546 )
================================================================================
```

## Frontend

```text

 RUN  v5.1.2 D:/Engg/AI/Incubyte/frontend

 ✓ src/lib/hold.test.ts > holdCountdown > shows the time left as m:ss 50ms
 ✓ src/lib/hold.test.ts > holdCountdown > rounds partial seconds up so the timer never shows 0:00 while still active 2ms
 ✓ src/lib/hold.test.ts > holdCountdown > is urgent in the last minute 4ms
 ✓ src/lib/hold.test.ts > holdCountdown > is expired at and after the expiry time 4ms
 ✓ src/lib/aiSearch.test.ts > describeFilters > describes what the AI understood, in reading order 22ms
 ✓ src/lib/aiSearch.test.ts > describeFilters > names keywords and venue 1ms
 ✓ src/lib/aiSearch.test.ts > describeFilters > handles open-ended and single-day ranges 5ms
 ✓ src/lib/aiSearch.test.ts > describeFilters > describes price ranges, including free 4ms
 ✓ src/lib/aiSearch.test.ts > describeFilters > returns nothing for no filters 4ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > allows booking an upcoming event with seats left 21ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks a sold-out event 4ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks an event that has started (start time inclusive) 4ms
 ✓ src/lib/eventRules.test.ts > canCancel > is true for a confirmed booking whose event has not started 2ms
 ✓ src/lib/eventRules.test.ts > canCancel > is false for a booking that is already cancelled 1ms
 ✓ src/lib/eventRules.test.ts > canCancel > is false once the event has started 1ms
 ✓ src/lib/eventRules.test.ts > formatPrice > formats rupees with grouping and keeps paise 2ms
 ✓ src/lib/eventRules.test.ts > formatPrice > shows whole amounts without decimals 2ms
 ✓ src/lib/eventRules.test.ts > formatPrice > shows "Free" for zero 1ms
 ✓ src/components/checkin/CheckInResult.test.tsx > CheckInResult > shows an admitted ticket with the event and how many people to let in 960ms
 ✓ src/components/checkin/CheckInResult.test.tsx > CheckInResult > tells staff when a ticket was already used 69ms
 ✓ src/components/checkin/CheckInResult.test.tsx > CheckInResult > shows the reason for any other rejection 41ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > shows the event, ticket count, total and status 350ms
 ✓ src/components/booking/WaitlistCard.test.tsx > WaitlistCard > shows the place in line and lets the user leave while waiting 898ms
 ✓ src/components/booking/WaitlistCard.test.tsx > WaitlistCard > links an offer to checkout for its hold, with the time left 124ms
 ✓ src/components/booking/WaitlistCard.test.tsx > WaitlistCard > treats an offer whose time has run out as missed 56ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > offers a Cancel button for a cancellable booking 647ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > hides Cancel for a booking that is already cancelled 57ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > hides Cancel once the event has started 41ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > opens the QR ticket of a confirmed booking 166ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > has no QR ticket for a cancelled booking 45ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > marks a ticket used at the door as checked in, with no Cancel 93ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > shows the name, venue and price, and links to the event page 717ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > shows how many seats are left 39ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > flags events that are selling fast 42ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > marks sold-out events 31ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > marks events that have started 34ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > starts at one ticket and shows its price as the total 315ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > updates the total as tickets are added 611ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > keeps the count between 1 and the seats left 205ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > continues with the chosen number of tickets 317ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > is disabled and says so when the event is sold out 58ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > is disabled once the event has started 58ms

 Test Files  8 passed (8)
      Tests  42 passed (42)
   Start at  20:49:35
   Duration  29.64s (environment 72%, setup 13%, import 9%, tests 3%, transform 1%, worker 1%)

```
