# Test Report

Generated on 2026-12-14 16:55 UTC by running the commands below on the `v2` branch.

| Suite | Command | Result |
|---|---|---|
| Backend (Vitest + Supertest, SQLite in-memory per test) | `cd backend && npm run test:coverage` | 169 passed |
| Frontend (Vitest + Testing Library) | `cd frontend && npm test` | 42 passed |

## Backend

```text

 RUN  v5.1.2 D:/Engg/AI/Incubyte/backend
      Coverage enabled with v8

 ✓ tests/searchPrompt.test.ts > searchSystemPrompt > spells out this weekend, tomorrow and next month for a weekday 5ms
 ✓ tests/searchPrompt.test.ts > searchSystemPrompt > treats the rest of the current weekend as "this weekend" on Saturday and Sunday 1ms
 ✓ tests/searchPrompt.test.ts > searchSystemPrompt > uses the date in India, not UTC 0ms
 ✓ tests/searchPrompt.test.ts > searchSystemPrompt > handles the year end 0ms
 ✓ tests/groqSearchInterpreter.test.ts > GroqSearchInterpreter > asks Groq for strict JSON in the filter schema, with low reasoning effort, and returns the parsed object 54ms
 ✓ tests/groqSearchInterpreter.test.ts > GroqSearchInterpreter > uses the configured model 1ms
 ✓ tests/groqSearchInterpreter.test.ts > GroqSearchInterpreter > throws with Groq’s message on an HTTP error, so the caller falls back to keyword search 4ms
 ✓ tests/openRouterSearchInterpreter.test.ts > OpenRouterSearchInterpreter > asks for JSON in the filter schema, with today’s date, and returns the parsed object 50ms
 ✓ tests/openRouterSearchInterpreter.test.ts > OpenRouterSearchInterpreter > throws on an HTTP error (for example a bad key), so the caller falls back to keyword search 6ms
 ✓ tests/openRouterSearchInterpreter.test.ts > OpenRouterSearchInterpreter > throws when the reply was cut off or filtered 4ms
 ✓ tests/openRouterSearchInterpreter.test.ts > OpenRouterSearchInterpreter > throws when the provider reports an error or sends no text 6ms
 ✓ tests/demoData.test.ts > seedDemoEvents > adds the demo events, all in the future 12ms
 ✓ tests/demoData.test.ts > seedDemoEvents > adds nothing twice, so it is safe to run on every start 3ms
 ✓ tests/ticketCode.test.ts > ticket codes > signs a booking id into a compact code that verifies back to the id 6ms
 ✓ tests/ticketCode.test.ts > ticket codes > is deterministic, so a ticket can be shown again 1ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a code whose booking id was changed 1ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a code signed with another secret 1ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "hello" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "TT1.42" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "TT1.abc.xxxxxxxxxxxxxxxxxxxxxx" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "TT2.42.xxxxxxxxxxxxxxxxxxxxxx" 0ms
 ✓ tests/ticketCode.test.ts > ticket codes > rejects a malformed code: "TT1.42.short" 0ms
 ✓ tests/staticSite.test.ts > serving the built frontend > serves the app at / 80ms
 ✓ tests/claudeSearchInterpreter.test.ts > ClaudeSearchInterpreter > asks for JSON matching the filter schema, with today’s date, and returns the parsed object 12ms
 ✓ tests/claudeSearchInterpreter.test.ts > ClaudeSearchInterpreter > throws when the model declines, so the caller falls back to keyword search 3ms
 ✓ tests/claudeSearchInterpreter.test.ts > ClaudeSearchInterpreter > throws when the reply is not JSON 2ms
 ✓ tests/database.test.ts > database schema > adds the check-in column to a bookings table created by an earlier version 7ms
 ✓ tests/staticSite.test.ts > serving the built frontend > serves built files 17ms
 ✓ tests/staticSite.test.ts > serving the built frontend > serves the app for page links such as /events/3, so reloads and shared links work 10ms
 ✓ tests/staticSite.test.ts > serving the built frontend > keeps unknown API routes as JSON 404s 11ms
 ✓ tests/staticSite.test.ts > serving the built frontend > serves no site when no folder is given (the API-only setup used in development) 17ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > creates a regular user and returns a token without the password hash 311ms
 ✓ tests/app.test.ts > API plumbing > reports health without authentication 601ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > ignores any attempt to self-register as an admin 155ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > GET /api/bookings/:id/ticket > gives the owner a signed code for the booking 621ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > requires a token (401) 627ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > matches part of the name, ignoring case 637ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > requires a token (401) 592ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > requires a token (401) 599ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events > returns upcoming events, soonest first 601ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > requires a token (401) 584ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > requires a token (401) 581ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects a duplicate email (case-insensitive) with 409 152ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ email: 'asha@example.com', …(1) }, missing name) with 400 10ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ name: 'Asha', …(2) }, invalid email) with 400 8ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/register > rejects invalid input ({ name: 'Asha', …(2) }, password under 8 chars) with 400 9ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > requires a token (401) 627ms
 ✓ tests/app.test.ts > API plumbing > returns a JSON 404 for unknown routes 461ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > returns a token for valid credentials 314ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > matches part of the venue 441ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > GET /api/bookings/:id/ticket > only the owner can get it (403), and it must exist (404) 612ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > reserves the seats for 10 minutes at the current price 467ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > queues the user when the event is sold out 614ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > creates a confirmed booking with the total price and booking time 470ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events > leaves out events whose start time has passed 455ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects a tampered token (401 INVALID_TOKEN) 464ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > requires a question of 1 to 200 characters (400) 477ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > lists only the current user's bookings, newest first, with event details 632ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects a wrong password with 401 310ms
 ✓ tests/app.test.ts > API plumbing > returns 400 INVALID_JSON for a malformed body 441ms
 ✓ tests/auth.test.ts > Auth API > POST /api/auth/login > rejects an unknown email with the same 401 (no account enumeration) 141ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by category 458ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > never lets a hold outlive the start of the event 462ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > GET /api/events/:id > returns one event, or 404 when it does not exist 445ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > decreases the seats available by the number of tickets 462ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > is admin only (403 for a regular user) 466ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > GET /api/bookings/:id/ticket > is not issued for a cancelled booking (409) 487ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > runs the normal search with the filters the AI read from the sentence 493ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > also queues the user when fewer seats are left than they need 606ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > GET /api/bookings/me > returns an empty list when the user has no bookings 464ms
 ✓ tests/app.test.ts > API plumbing > rejects a non-numeric id with 400 454ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by a date range (inclusive) 474ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > rejects more tickets than seats available and leaves seats unchanged 449ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > applies a partial update and keeps the other fields 452ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > stores every required field and returns the new event 426ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > allows booking exactly the remaining seats, then reports the event as full 474ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > admits a valid ticket once and records the time 461ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > gives the AI the question and today’s date, so "this weekend" can be worked out 452ms
 ✓ tests/app.test.ts > API plumbing > rejects an Authorization header that is not a Bearer token 418ms
stderr | tests/app.test.ts > loadConfig > falls back to a random JWT secret when none is set
JWT_SECRET is not set; using a random secret (tokens will not survive a restart).
JWT_SECRET is not set; using a random secret (tokens will not survive a restart).

 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > refuses when enough seats are available: just book them (400) 437ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > marks the booking cancelled and returns its tickets to the event 461ms
 ✓ tests/app.test.ts > loadConfig > reads values from the environment 1ms
 ✓ tests/app.test.ts > loadConfig > falls back to a random JWT secret when none is set 3ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > rejects an event that has already started 422ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > accepts plain dates and treats "to" as the end of that day 455ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > accepts the event keeping its own code 435ms
stderr | tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > falls back to a keyword search when the AI returns filters that are not valid
AI search failed: [
  {
    "code": "invalid_value",
    "values": [
      "concert",
      "conference",
      "sports",
      "theatre",
      "comedy",
      "festival",
      "workshop",
      "other"
    ],
    "path": [
      "category"
    ],
    "message": "Invalid option: expected one of \"concert\"|\"conference\"|\"sports\"|\"theatre\"|\"comedy\"|\"festival\"|\"workshop\"|\"other\""
  }
]

 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects more tickets than seats available and leaves seats unchanged 430ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects a code that already exists, ignoring case (409) 441ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > falls back to a keyword search when the AI returns filters that are not valid 426ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > rejects a second scan of the same ticket, saying when it was used (409) 431ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > keeps the cancelled booking in the history 414ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > refuses a second place in the same queue (409) 543ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > validates the ticket count 409ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > filters by a price range (inclusive) 419ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects blank name with 400 395ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=0 with 400 and leaves seats unchanged 399ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > rejects taking another event's code (409) 430ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > falls back when the filters break a search rule (min price above max price) 439ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > rejects forged, altered and malformed codes (400) 442ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > cannot cancel the same booking twice (409) or return seats twice 433ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > refuses an event that has started, an unknown event and a bad ticket count 500ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > returns 404 for an unknown event 421ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects negative price with 400 408ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=-2 with 400 and leaves seats unchanged 408ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > combines filters 434ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > validates the fields it receives (400) 412ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > falls back when the AI call fails, and logs why for the operator 395ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > rejects the ticket of a cancelled booking (409) 406ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > only lets the user who made the booking cancel it — not other users or admins (403) 496ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/events/:id/holds > replaces the same user’s earlier hold on the event instead of stacking them 429ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=1.5 with 400 and leaves seats unchanged 415ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > PUT /api/events/:id > is admin only (403) and reports unknown ids (404) 412ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > returns every upcoming event when no filter is given 431ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects fractional seat count with 400 445ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > treats a validly signed code for a booking that no longer exists as invalid 419ms
 ✓ tests/waitlist.test.ts > Waitlist > joining — POST /api/events/:id/waitlist > numbers people in the order they joined 660ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > cannot cancel once the event has started 385ms
 ✓ tests/holds.test.ts > Seat holds > expiry > puts the seats of an unconfirmed hold back on sale after 10 minutes 393ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects negative seat count with 400 378ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > DELETE /api/events/:id > removes the event (204) so it can no longer be fetched 410ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets='2' with 400 and leaves seats unchanged 432ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > leaves out events that have already started 430ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > is for door staff only: admins (403 for users, 401 without a token) 348ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > falls back when no AI is configured 808ms
 ✓ tests/bookings.cancel.test.ts > My bookings and cancellation > POST /api/bookings/:id/cancel > returns 404 for an unknown booking 415ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > offers seats from a cancellation to the first person in line as a 30-minute hold 559ms
 ✓ tests/holds.test.ts > Seat holds > expiry > lets another buyer take seats that were held but not paid for 526ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > DELETE /api/events/:id > is admin only (403) and reports unknown ids (404) 390ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects unsupported category with 400 410ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > POST /api/check-in > requires a code (400) 338ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=null with 400 and leaves seats unchanged 406ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { minPrice: 'cheap' } with 400 402ms
 ✓ tests/aiSearch.test.ts > AI search — GET /api/events/ai-search > limits each user to 10 AI searches a minute (429), then allows more 464ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > increases the seats available by the given amount 359ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > bookings and check-in > new bookings start not checked in 360ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects tickets=undefined with 400 and leaves seats unchanged 366ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects unparseable date with 400 400ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { from: 'not-a-date' } with 400 390ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > turns the hold into a confirmed booking without taking the seats twice 404ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > skips people who need more seats than are free, without losing their place 680ms
 ✓ tests/events.create.test.ts > Creating events — POST /api/events > rejects start time already passed with 400 386ms
 ✓ tests/checkIn.test.ts > Tickets and door check-in > bookings and check-in > a checked-in booking can no longer be cancelled (409) 420ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=0 with 400 and leaves seats unchanged 401ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > rejects booking an event that has already started 386ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { minPrice: '500', maxPrice: '100' } with 400 433ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > charges the price that was held, even if the admin changes it meanwhile 368ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > offers seats from an expired hold 471ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=-4 with 400 and leaves seats unchanged 369ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > returns 404 for an unknown event 359ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > rejects an expired hold (409) and returns its seats 367ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { from: '2030-05-01', to: '2030-04-01' } with 400 377ms
 ✓ tests/bookings.book.test.ts > Booking tickets — POST /api/events/:id/book > keeps the price paid even if the event price changes later 352ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats=2.5 with 400 and leaves seats unchanged 342ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > offers seats the admin adds 465ms
 ✓ tests/events.search.test.ts > Searching events — GET /api/events/search > rejects invalid filters { category: 'karaoke' } with 400 357ms
 ✓ tests/holds.test.ts > Seat holds > POST /api/holds/:id/confirm > cannot confirm the same hold twice 350ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > rejects seats='ten' with 400 and leaves seats unchanged 348ms
 ✓ tests/holds.test.ts > Seat holds > DELETE /api/holds/:id > releases the seats straight away 347ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > shows the entry as booked once the offer is confirmed 477ms
 ✓ tests/events.manage.test.ts > Listing, updating and deleting events > POST /api/events/:id/add-seats > is admin only (403) and reports unknown ids (404) 343ms
 ✓ tests/holds.test.ts > Seat holds > DELETE /api/holds/:id > cannot release a hold that is no longer active 346ms
 ✓ tests/waitlist.test.ts > Waitlist > offering freed seats > passes the seats to the next person when an offer is missed 586ms
 ✓ tests/holds.test.ts > Seat holds > ownership > only the owner can view, confirm or release a hold (403) 468ms
 ✓ tests/holds.test.ts > Seat holds > ownership > returns 404 for an unknown hold 339ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > removes the user from the queue so they are not offered seats 476ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > lets the user join again after leaving 547ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > only the owner can leave (403), only while waiting (409) 534ms
 ✓ tests/waitlist.test.ts > Waitlist > leaving — DELETE /api/waitlist/:id > returns 404 for an unknown entry 360ms

 Test Files  19 passed (19)
      Tests  169 passed (169)
   Start at  22:25:21
   Duration  11.18s (tests 76%, import 22%, worker 1%, transform 1%)

 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |    98.5 |    94.19 |   99.46 |   99.66 |                   
 src/ai            |   95.38 |    87.17 |   94.11 |     100 |                   
  ...nterpreter.ts |   96.29 |       90 |   83.33 |     100 | 52-56             
  ...nterpreter.ts |   84.61 |    77.77 |     100 |     100 | 31-33             
  ...nterpreter.ts |     100 |       90 |     100 |     100 | 67                
 src/db            |   95.65 |    83.33 |     100 |     100 |                   
  database.ts      |   92.85 |       75 |     100 |     100 | 91                
 src/middleware    |      90 |    85.71 |     100 |   92.59 |                   
  auth.ts          |   93.33 |       90 |     100 |     100 | 30                
  errorHandler.ts  |   81.81 |       75 |     100 |   81.81 | 18-19             
 src/services      |    98.8 |    94.55 |     100 |     100 |                   
  ...rchService.ts |     100 |       84 |     100 |     100 | 51-53,88          
  authService.ts   |   93.33 |    81.81 |     100 |     100 | 53-67             
  eventService.ts  |   96.42 |    96.66 |     100 |     100 | 35                
  holdService.ts   |     100 |    96.66 |     100 |     100 | 32                
 src/validation    |     100 |    88.88 |     100 |     100 |                   
  eventSchemas.ts  |     100 |    92.85 |     100 |     100 | 49                
  validate.ts      |     100 |       75 |     100 |     100 | 12                
-------------------|---------|----------|---------|---------|-------------------

=============================== Coverage summary ===============================
Statements   : 98.5% ( 661/671 )
Branches     : 94.19% ( 292/310 )
Functions    : 99.46% ( 187/188 )
Lines        : 99.66% ( 600/602 )
================================================================================
```

## Frontend

```text

 RUN  v5.1.2 D:/Engg/AI/Incubyte/frontend

 ✓ src/lib/hold.test.ts > holdCountdown > shows the time left as m:ss 5ms
 ✓ src/lib/hold.test.ts > holdCountdown > rounds partial seconds up so the timer never shows 0:00 while still active 1ms
 ✓ src/lib/hold.test.ts > holdCountdown > is urgent in the last minute 1ms
 ✓ src/lib/hold.test.ts > holdCountdown > is expired at and after the expiry time 1ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > allows booking an upcoming event with seats left 4ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks a sold-out event 0ms
 ✓ src/lib/eventRules.test.ts > bookingAvailability > blocks an event that has started (start time inclusive) 0ms
 ✓ src/lib/eventRules.test.ts > canCancel > is true for a confirmed booking whose event has not started 0ms
 ✓ src/lib/eventRules.test.ts > canCancel > is false for a booking that is already cancelled 0ms
 ✓ src/lib/eventRules.test.ts > canCancel > is false once the event has started 0ms
 ✓ src/lib/eventRules.test.ts > formatPrice > formats rupees with grouping and keeps paise 1ms
 ✓ src/lib/eventRules.test.ts > formatPrice > shows whole amounts without decimals 0ms
 ✓ src/lib/eventRules.test.ts > formatPrice > shows "Free" for zero 0ms
 ✓ src/lib/aiSearch.test.ts > describeFilters > describes what the AI understood, in reading order 4ms
 ✓ src/lib/aiSearch.test.ts > describeFilters > names keywords and venue 0ms
 ✓ src/lib/aiSearch.test.ts > describeFilters > handles open-ended and single-day ranges 0ms
 ✓ src/lib/aiSearch.test.ts > describeFilters > describes price ranges, including free 1ms
 ✓ src/lib/aiSearch.test.ts > describeFilters > returns nothing for no filters 0ms
 ✓ src/components/checkin/CheckInResult.test.tsx > CheckInResult > shows an admitted ticket with the event and how many people to let in 145ms
 ✓ src/components/checkin/CheckInResult.test.tsx > CheckInResult > tells staff when a ticket was already used 9ms
 ✓ src/components/checkin/CheckInResult.test.tsx > CheckInResult > shows the reason for any other rejection 6ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > shows the event, ticket count, total and status 70ms
 ✓ src/components/booking/WaitlistCard.test.tsx > WaitlistCard > shows the place in line and lets the user leave while waiting 214ms
 ✓ src/components/booking/WaitlistCard.test.tsx > WaitlistCard > links an offer to checkout for its hold, with the time left 20ms
 ✓ src/components/booking/WaitlistCard.test.tsx > WaitlistCard > treats an offer whose time has run out as missed 9ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > offers a Cancel button for a cancellable booking 161ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > hides Cancel for a booking that is already cancelled 10ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > hides Cancel once the event has started 6ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > opens the QR ticket of a confirmed booking 79ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > has no QR ticket for a cancelled booking 7ms
 ✓ src/components/booking/BookingCard.test.tsx > BookingCard > marks a ticket used at the door as checked in, with no Cancel 16ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > shows the name, venue and price, and links to the event page 177ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > shows how many seats are left 8ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > flags events that are selling fast 8ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > marks sold-out events 7ms
 ✓ src/components/events/EventCard.test.tsx > EventCard > marks events that have started 8ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > starts at one ticket and shows its price as the total 75ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > updates the total as tickets are added 171ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > keeps the count between 1 and the seats left 74ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > continues with the chosen number of tickets 147ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > is disabled and says so when the event is sold out 21ms
 ✓ src/components/booking/TicketSelector.test.tsx > TicketSelector > is disabled once the event has started 15ms

 Test Files  8 passed (8)
      Tests  42 passed (42)
   Start at  22:25:35
   Duration  5.40s (environment 71%, setup 13%, import 10%, tests 5%, transform 1%, worker 1%)

```
