# TicketTide — Event Ticket Booking System

A full-stack event ticket booking app built test-first for the Incubyte TDD kata.
Users register, browse and search upcoming events, book tickets and cancel bookings.
Admins create, edit and delete events and release extra seats.

**Live demo:** https://tickettide.vercel.app (the free API sleeps when idle, so the first visit can take up to a minute) · **How it works, in plain words:** [docs/PROJECT_EXPLAINED.md](docs/PROJECT_EXPLAINED.md)

> **Branches.** The version submitted for the assessment is tagged [`assessment-submission`](https://github.com/Atharvaj146/TicketTide/tree/assessment-submission) and lives on `main`.
> The `v2` branch keeps building on it: see [v2 features](#v2-features).

| Layer | Tech |
|---|---|
| Backend | Node.js 24, TypeScript, Express 5, SQLite (`node:sqlite`, file-backed), JWT (`jsonwebtoken`), `bcryptjs`, `zod`, Anthropic SDK (`@anthropic-ai/sdk`) for AI search |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, shadcn/ui, Motion, GSAP, Lenis, Embla Carousel, Lucide, react-qr-code, qr-scanner, components from Magic UI, Aceternity UI and React Bits |
| Type | Clash Display (headlines), Satoshi (body), Geist Mono (dates, prices, ticket data) |
| Tests | Vitest, Supertest (API), Testing Library (UI) |

![Home](docs/screenshots/home.jpg)

---

## Features

**Users**
- Register and log in (JWT, 8-hour tokens). Expired tokens log the user out automatically.
- **Home:** cinematic hero with live stats, a category marquee, a featured "up next" event and a swipeable carousel of upcoming events.
- **Discover:** search as you type, category chips, venue, date-range and price-range filters, and sorting (soonest, price, most seats). Filters live in the URL, so a search can be shared or bookmarked.
- **Ask in your own words (AI search):** type *"comedy this weekend under ₹1000"* and Claude turns it into the normal filters, shown as chips (*Comedy · 19 Dec – 20 Dec · Up to ₹1,000*) and filled into the filter bar, where you can change them. If the AI is not set up or can't read the request, it runs a keyword search and says so.
- **Event page:** large photo, date, venue and seats left; *Selling fast* when 10 or fewer seats remain; **Add to calendar** (.ics), **Share** and **Open in Maps**.
- **Ticket selection:** an animated stepper from 1 up to the seats left, with the total updating live. The **Book** button (*Continue*) is disabled and says *Sold out* or *Event started* when booking is not possible.
- **Checkout:** your seats are **held for 10 minutes** as soon as checkout opens, with a live countdown (amber in the last minute). Confirm to get an animated e-ticket with a booking reference (e.g. `TT-000042`). Going back releases the seats; an unpaid hold expires and the seats go back on sale.
- **Waitlist:** when an event is sold out, or has fewer seats left than you need, join its waitlist from the event page. When seats free up (a cancellation, a released or expired hold, or the admin adding seats), the earliest person in line whose request fits gets them **held for 30 minutes**, with a *Complete booking* link and countdown in My Tickets.
- **QR tickets:** every confirmed booking has a signed QR code (*Ticket* button in My Tickets, and on the checkout confirmation). It can be scanned once; after that the booking shows **Checked in** and can no longer be cancelled.
- **My Tickets:** bookings shown as tickets in *Upcoming* and *Past & cancelled* tabs, with active spend. **Cancel** appears only on bookings that can still be cancelled, and asks for confirmation.
- Responsive from 375 px phones upwards. Respects *reduced motion* settings.

**Admins**
- Add, edit and delete events, and add seats to an event.
- **Door check-in** (`/admin/check-in`): scan tickets with the phone or laptop camera, or type the code. A big green *Admitted · Admit 2* or a red reason (*Already used* with the time, *Cancelled ticket*, *Invalid ticket*), plus the last five scans. The camera needs HTTPS or localhost.
- Admins cannot self-register: the admin account comes from `ADMIN_EMAIL` / `ADMIN_PASSWORD` and is created when the server starts.

### Business rules (all enforced in the backend and covered by tests)

| Rule | Behaviour |
|---|---|
| Unique event code | Case-insensitive. Creating or updating with an existing code → `409 DUPLICATE_EVENT_CODE`. An event may keep its own code. |
| Ticket count | Must be a whole number ≥ 1 (`400 VALIDATION_ERROR`) and ≤ seats available (`400 NOT_ENOUGH_SEATS`). Seats are unchanged on rejection. |
| No past events | Booking an event at or after its start time → `400 EVENT_STARTED`. New events must start in the future. |
| Booking record | Stores user, event, tickets, total price (price at booking time × tickets), booked-at time and status `confirmed` / `cancelled`. A later price change does not affect existing bookings. |
| Seat holds | A hold takes its seats off sale at once and keeps the price at that moment. It lasts 10 minutes and never past the event start. One active hold per user per event (a new one replaces the old). Confirming after expiry → `409 HOLD_EXPIRED`; confirming or releasing twice → `409 HOLD_NOT_ACTIVE`; only the owner can see or use it (`403`). |
| Waitlist | Join only when fewer seats are free than you need (`400 SEATS_AVAILABLE` otherwise) and before the event starts; one open place per user per event (`409 ALREADY_ON_WAITLIST`). Free seats go to the earliest entry that fits; someone needing more seats keeps their place. An offer is a 30-minute hold: confirmed → `booked`, not confirmed in time → `missed` and the seats pass to the next person. Leave only while waiting (`409 NOT_WAITING`). |
| Tickets and check-in | A ticket code is `TT1.<bookingId>.<signature>`: an HMAC-SHA256 signature, so codes cannot be forged or edited, and they carry no personal data. Only the owner can get a booking's code, and not for a cancelled booking (`409 BOOKING_CANCELLED`). Check-in is for admins only and admits a ticket once: a second scan → `409 ALREADY_CHECKED_IN` with the time it was used; forged, altered or unknown codes → `400 INVALID_TICKET`; cancelled → `409 TICKET_CANCELLED`. A single conditional update means two scanners can't both admit the same ticket. A checked-in booking can't be cancelled (`409 ALREADY_CHECKED_IN`). |
| AI search | The AI only proposes filters, as JSON in a fixed schema (structured output). They are checked with the same rules as a hand-written search (known category, `YYYY-MM-DD` dates, `from` ≤ `to`, `minPrice` ≤ `maxPrice`) before the normal search runs them, so the AI can never touch data directly. No key, a failed call, a refusal or invalid filters → keyword search with a `notice`. Questions are 1–200 characters; 10 AI searches per user per minute (`429 RATE_LIMITED`). The API key stays on the server. |
| Cancellation | Only the booking's owner (`403` for anyone else, including admins), only before the event starts (`400 EVENT_STARTED`), only once (`409 ALREADY_CANCELLED`). Returns the tickets to the event. |

Housekeeping runs lazily: before any request that reads or changes seats, timed-out holds give their seats back and free seats are offered to waitlists, in one transaction. So freed seats always reach the waitlist before anyone else can see or take them, no background job is needed, and tests control time with the injectable clock.

Booking and cancellation each run in a single SQLite transaction, so seat counts and booking rows cannot drift apart. Money is stored as integer paise to avoid floating-point errors.

---

## Running locally

**Prerequisites:** Node.js **22.5+** (24 recommended, for the built-in `node:sqlite` module) and npm.

### 1. Backend (http://localhost:4000)

```bash
cd backend
npm install
cp .env.example .env      # then set JWT_SECRET to a long random string
npm run seed              # optional: loads 7 demo events
npm run dev
```

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `4000` | API port |
| `DATABASE_PATH` | `./data/events.db` | SQLite file (created automatically) |
| `JWT_SECRET` | random per start | Token signing secret; ticket QR codes are signed with a key derived from it. Set this, or logins and QR codes stop working after a restart |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@example.com` / `Admin@12345` | Admin account created on start-up |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed browser origin |
| `GROQ_API_KEY` | not set | Turns on AI search through [Groq](https://groq.com) (free tier). Without any AI key, AI search falls back to keyword search and everything else works the same. If several keys are set, Groq is used first, then OpenRouter, then Anthropic |
| `OPENROUTER_API_KEY` | not set | AI search through [OpenRouter](https://openrouter.ai) |
| `ANTHROPIC_API_KEY` | not set | AI search through the Anthropic API directly |
| `AI_SEARCH_MODEL` | `openai/gpt-oss-20b` (Groq), `anthropic/claude-opus-5.5` (OpenRouter), `claude-opus-5-5` (Anthropic) | Model used for AI search, in the chosen provider's naming |
| `STATIC_DIR` | not set | Folder of the built frontend. When set, the API server also hosts the website (production) |
| `SEED_DEMO_DATA` | `false` | `true` loads the demo events on start |

### 2. Frontend (http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` to `http://localhost:4000`. For a separately hosted API, set `VITE_API_URL` when building.

Log in as the admin above, or register a new (regular) user.

### Running the tests

```bash
cd backend && npm test              # or: npm run test:coverage
cd frontend && npm test
```

---

## Test report

**Backend: 151 tests passing, 98.5 % statement / 99.6 % line coverage. Frontend: 42 tests passing.**
The full output, with every test name and the coverage table, is in [`docs/test-report.md`](docs/test-report.md).

API tests go through HTTP with Supertest against a real SQLite database (a fresh in-memory instance per test). An injectable clock lets tests move time forward to check the "event started" rules deterministically. AI search tests use a fake interpreter, a fake Anthropic client and a fake `fetch` for Groq and OpenRouter, so they never call the real API, need no key and cost nothing.

---

## API

All endpoints except auth and `/api/health` require `Authorization: Bearer <token>`.
Errors are always shaped as `{ "error": { "code": "...", "message": "...", "details"?: [...] } }`.

| Method | Path | Access | Notes |
|---|---|---|---|
| POST | `/api/auth/register` | Public | `{ name, email, password }` → `{ token, user }` |
| POST | `/api/auth/login` | Public | `{ email, password }` → `{ token, user }` |
| GET | `/api/events` | User | Upcoming events, soonest first |
| GET | `/api/events/search` | User | Query: `name`, `venue`, `category`, `from`, `to`, `minPrice`, `maxPrice` |
| GET | `/api/events/ai-search?q=` | User | Plain-language search → `{ query, source: "ai" \| "keyword", filters, events, notice? }` |
| GET | `/api/events/:id` | User | Single event |
| POST | `/api/events` | Admin | `{ code, name, venue, category, startsAt, price, seatsAvailable, description? }` |
| PUT | `/api/events/:id` | Admin | Partial update |
| DELETE | `/api/events/:id` | Admin | `204`. Also removes the event's bookings |
| POST | `/api/events/:id/add-seats` | Admin | `{ "seats": 50 }` |
| POST | `/api/events/:id/book` | User | `{ "tickets": 2 }` → booking |
| POST | `/api/events/:id/holds` | User | `{ "tickets": 2 }` → hold, seats reserved for 10 minutes |
| GET | `/api/holds/:id` | Owner | The hold and its status (`active`, `confirmed`, `released`, `expired`) |
| POST | `/api/holds/:id/confirm` | Owner | Turns the hold into a booking (`201`) |
| DELETE | `/api/holds/:id` | Owner | Releases the seats now |
| POST | `/api/events/:id/waitlist` | User | `{ "tickets": 2 }` → waitlist entry with `position` |
| GET | `/api/waitlist/me` | User | The caller's entries: `waiting`, `offered` (with `hold`), `booked`, `missed`, `left` |
| DELETE | `/api/waitlist/:id` | Owner | Leave the queue while waiting |
| GET | `/api/bookings/me` | User | The caller's bookings, newest first |
| POST | `/api/bookings/:id/cancel` | Owner | Cancels and returns seats |
| GET | `/api/bookings/:id/ticket` | Owner | `{ bookingId, code }`: the signed code shown as the QR |
| POST | `/api/check-in` | Admin | `{ "code": "TT1.42.…" }` → the booking, now with `checkedInAt` |

Categories: `concert`, `conference`, `sports`, `theatre`, `comedy`, `festival`, `workshop`, `other`.
Search dates accept ISO date-times or plain `YYYY-MM-DD`. A plain `to` date includes that whole day (UTC).

---

## Design notes

```
backend/src
├── app.ts               composition root: repositories → services → routes
├── db/                  schema (upgrades existing files in place) + transaction helper
├── repositories/        all SQL (User, Event, Booking, Hold, Waitlist)
├── services/            business rules (Auth, Event, Booking, Hold, Waitlist, Ticket); no HTTP knowledge
├── routes/              thin Express handlers: validate → call service → respond
├── tickets/             ticket-code signing and verification
├── ai/                  plain-language search: the interpreter interface, Groq/OpenRouter and Claude adapters
├── middleware/          JWT auth, admin guard, housekeeping (expire holds, offer seats), error → JSON
└── validation/          zod request schemas
```

- **Single responsibility:** routes deal with HTTP, services with rules, repositories with SQL.
- **Dependency injection:** `createApp({ db, jwtSecret, now, searchInterpreter, staticDir })` lets tests swap in an in-memory database, a controllable clock and a fake AI.
- **AI behind an interface:** services depend on `SearchInterpreter`, not on the Anthropic SDK. The AI's output is treated as untrusted input and validated like any request.
- **Typed domain errors** (`ConflictError`, `BusinessRuleError`, …) carry a status and a stable `code`, so the frontend can show clear messages.

---

## Deployment

The website runs on [Vercel](https://vercel.com) and the API with its SQLite database on a free [Render](https://render.com) web service. (Vercel's serverless functions have no lasting disk, so they can't keep a SQLite file.)

**1. API on Render** ([`render.yaml`](render.yaml))
1. Render dashboard → **New → Blueprint** → choose this repository and the `v2` branch.
2. Enter `ADMIN_PASSWORD` and one AI key (`GROQ_API_KEY` or `OPENROUTER_API_KEY`) when asked (they are never committed), then **Apply**.
3. Note the API's URL, e.g. `https://tickettide-api.onrender.com`.

**2. Website on Vercel** ([`frontend/vercel.json`](frontend/vercel.json) sends every page link to the React app)
1. Vercel → **Add New → Project** → import this repository, set **Root Directory** to `frontend`.
2. Add the environment variable `VITE_API_URL` = the Render URL (without `/api`), then **Deploy**.
3. In Settings → Git, set the production branch to `v2`.
4. If the site's address is not `https://tickettide.vercel.app`, set `CORS_ORIGIN` on Render to it.

Free-plan trade-offs: the API sleeps after about 15 minutes without visits (the next visit takes up to a minute), and there is no persistent disk, so the database starts fresh on each restart: the demo events are loaded again and everyone is signed out. For data that survives restarts, add a Render disk mounted at `backend/data` and set `JWT_SECRET`.

If you set an AI key on a public demo, also set a spending limit for that key with the provider: anyone can sign up, and the per-user rate limit alone does not cap the bill.

The API can also host the built website itself (`STATIC_DIR=../frontend/dist`), for a single-server setup.

---

## v2 features

Every v2 feature builds on the same idea, the seat hold, and is developed test-first like the rest.

| # | Feature | Problem it solves | Status |
|---|---|---|---|
| 1 | **Seat holds** (10-minute reservation during checkout) | Seats can't be taken by someone else while you pay; unpaid seats return automatically | ✅ Done |
| 2 | **Waitlist** | Sold-out events: when seats free up, the next person in line is offered them as a 30-minute hold | ✅ Done |
| 3 | **QR tickets + door check-in** | Signed QR codes; staff scan at the door, and copied or reused tickets are rejected | ✅ Done |
| 4 | **AI search** | "comedy this weekend under ₹1000" becomes checked filters for the normal search, with a keyword fallback | ✅ Done |

---

## Screenshots

| Home | Featured event |
|---|---|
| ![Home](docs/screenshots/home.jpg) | ![Featured event](docs/screenshots/featured.jpg) |

| Discover | Event page with ticket selection |
|---|---|
| ![Discover](docs/screenshots/events.jpg) | ![Event page](docs/screenshots/event-detail.jpg) |

| Booking confirmed (e-ticket) | My Tickets |
|---|---|
| ![E-ticket](docs/screenshots/checkout-ticket.jpg) | ![My tickets](docs/screenshots/my-bookings.jpg) |

| Admin: manage events | Login |
|---|---|
| ![Admin](docs/screenshots/admin.jpg) | ![Login](docs/screenshots/login.jpg) |

<img src="docs/screenshots/mobile.jpg" alt="Event page on a phone" width="260" />

*Event page on a 375 px phone.*

---

## My AI Usage

### Tools used
- **Claude Code** (Anthropic, model Claude Opus 5.5), in the Claude desktop app.

### How I used it
- **Requirements analysis:** I gave Claude Code the job description and the kata PDF and asked it to list every requirement, business rule and deliverable, so nothing would be missed.
- **Code and tests:** Claude Code wrote most of this repository, both backend and frontend, following a red → green → refactor loop. For each feature it wrote and committed the failing tests first, then the implementation, then refactored with the tests still passing. This is visible in the commit history.
- **Design decisions** it proposed and we went with:
  - SQLite through Node's built-in `node:sqlite` (no native build step)
  - prices stored as integer paise
  - an injectable clock for time-based rules
  - a transaction around each booking and cancellation
- **Frontend redesign:** I shared three reference designs and a brief (dark, cinematic, lime accent, specific fonts and libraries). Claude Code then rebuilt the UI on that design system. The new ticket selector and event card were written test-first.
- **Verification:** Claude Code ran both test suites, typechecked, started both servers and clicked through the app in a browser: login, filters, event page, checkout, booking, cancel and the admin page, on desktop and a 375 px phone. That is also how the screenshots were taken.
- **What didn't work:** an attempt to add Google sign-in (not required by the kata) was abandoned partway through, so the app uses email and password only.
- **Commits:** every commit where AI was used has a `Co-Authored-By: Claude …` trailer, as the assessment's AI policy requires. The full, unedited chat history is in [`prompts/`](prompts/).

### Reflection

- **Speed:** with Claude Code the whole kata — backend, two frontend iterations, tests and docs — fit into a few hours. Doing the same by hand would have taken several days.
- **AI wrote most of the code; my job was direction and judgement.** I decided the scope and the order of work, chose the visual direction from reference designs, asked for extra features beyond the kata (event page, checkout, e-ticket, calendar export), and checked each result in the browser before moving on.
- **TDD kept the AI honest.** Writing the failing test first meant every business rule (ticket limits, no booking after start, owner-only cancellation) was proven by a test, not just "looked right". When the frontend was redesigned, the existing tests caught the parts that had changed behaviour.
- **It wasn't all smooth.** An `npx` install failed because of an npm bug and needed a workaround. Some generated components had a broken import that had to be fixed by hand. The Google sign-in attempt was dropped. Two frontend commits ended up larger than I would have liked.
- **Transparency:** I first asked for the AI's role to be played down. The assessment's policy requires the opposite, so every AI-assisted commit has a co-author trailer, this section describes the AI's real role, and the full chat history is in `prompts/`.
- **What I take away:** AI is fastest when the requirements and tests are precise. My responsibility is to understand and stand behind every line, so I'm going through the services and tests until I can explain each design decision myself.
