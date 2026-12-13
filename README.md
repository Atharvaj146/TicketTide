# TicketTide — Event Ticket Booking System

A full-stack event ticket booking app built test-first for the Incubyte TDD kata.
Users register, browse and search upcoming events, book tickets and cancel bookings.
Admins create, edit and delete events and release extra seats.

| Layer | Tech |
|---|---|
| Backend | Node.js 24, TypeScript, Express 5, SQLite (`node:sqlite`, file-backed), JWT (`jsonwebtoken`), `bcryptjs`, `zod` |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router, shadcn/ui, Motion, GSAP, Lenis, Embla Carousel, Lucide, components from Magic UI, Aceternity UI and React Bits |
| Type | Clash Display (headlines), Satoshi (body), Geist Mono (dates, prices, ticket data) |
| Tests | Vitest, Supertest (API), Testing Library (UI) |

![Home](docs/screenshots/home.jpg)

---

## Features

**Users**
- Register and log in (JWT, 8-hour tokens). Expired tokens log the user out automatically.
- **Home:** cinematic hero with live stats, a category marquee, a featured "up next" event and a swipeable carousel of upcoming events.
- **Discover:** search as you type, category chips, venue, date-range and price-range filters, and sorting (soonest, price, most seats). Filters live in the URL, so a search can be shared or bookmarked.
- **Event page:** large photo, date, venue and seats left; *Selling fast* when 10 or fewer seats remain; **Add to calendar** (.ics), **Share** and **Open in Maps**.
- **Ticket selection:** an animated stepper from 1 up to the seats left, with the total updating live. The **Book** button (*Continue*) is disabled and says *Sold out* or *Event started* when booking is not possible.
- **Checkout:** order summary, one-click confirmation, then an animated e-ticket with a booking reference (e.g. `TT-000042`).
- **My Tickets:** bookings shown as tickets in *Upcoming* and *Past & cancelled* tabs, with active spend. **Cancel** appears only on bookings that can still be cancelled, and asks for confirmation.
- Responsive from 375 px phones upwards. Respects *reduced motion* settings.

**Admins**
- Add, edit and delete events, and add seats to an event.
- Admins cannot self-register: the admin account comes from `ADMIN_EMAIL` / `ADMIN_PASSWORD` and is created when the server starts.

### Business rules (all enforced in the backend and covered by tests)

| Rule | Behaviour |
|---|---|
| Unique event code | Case-insensitive. Creating or updating with an existing code → `409 DUPLICATE_EVENT_CODE`. An event may keep its own code. |
| Ticket count | Must be a whole number ≥ 1 (`400 VALIDATION_ERROR`) and ≤ seats available (`400 NOT_ENOUGH_SEATS`). Seats are unchanged on rejection. |
| No past events | Booking an event at or after its start time → `400 EVENT_STARTED`. New events must start in the future. |
| Booking record | Stores user, event, tickets, total price (price at booking time × tickets), booked-at time and status `confirmed` / `cancelled`. A later price change does not affect existing bookings. |
| Cancellation | Only the booking's owner (`403` for anyone else, including admins), only before the event starts (`400 EVENT_STARTED`), only once (`409 ALREADY_CANCELLED`). Returns the tickets to the event. |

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
| `JWT_SECRET` | random per start | Token signing secret. Set this, or tokens stop working after a restart |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@example.com` / `Admin@12345` | Admin account created on start-up |
| `CORS_ORIGIN` | `http://localhost:5173` | Allowed browser origin |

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

**Backend: 81 tests passing, 97.7 % statement / 99.3 % line coverage. Frontend: 24 tests passing.**
The full output, with every test name and the coverage table, is in [`docs/test-report.md`](docs/test-report.md).

API tests go through HTTP with Supertest against a real SQLite database (a fresh in-memory instance per test). An injectable clock lets tests move time forward to check the "event started" rules deterministically.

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
| GET | `/api/events/:id` | User | Single event |
| POST | `/api/events` | Admin | `{ code, name, venue, category, startsAt, price, seatsAvailable, description? }` |
| PUT | `/api/events/:id` | Admin | Partial update |
| DELETE | `/api/events/:id` | Admin | `204`. Also removes the event's bookings |
| POST | `/api/events/:id/add-seats` | Admin | `{ "seats": 50 }` |
| POST | `/api/events/:id/book` | User | `{ "tickets": 2 }` → booking |
| GET | `/api/bookings/me` | User | The caller's bookings, newest first |
| POST | `/api/bookings/:id/cancel` | Owner | Cancels and returns seats |

Categories: `concert`, `conference`, `sports`, `theatre`, `comedy`, `festival`, `workshop`, `other`.
Search dates accept ISO date-times or plain `YYYY-MM-DD`. A plain `to` date includes that whole day (UTC).

---

## Design notes

```
backend/src
├── app.ts               composition root: repositories → services → routes
├── db/                  schema + transaction helper
├── repositories/        all SQL (User, Event, Booking)
├── services/            business rules (Auth, Event, Booking); no HTTP knowledge
├── routes/              thin Express handlers: validate → call service → respond
├── middleware/          JWT auth, admin guard, error → JSON mapping
└── validation/          zod request schemas
```

- **Single responsibility:** routes deal with HTTP, services with rules, repositories with SQL.
- **Dependency injection:** `createApp({ db, jwtSecret, now })` lets tests swap in an in-memory database and a controllable clock.
- **Typed domain errors** (`ConflictError`, `BusinessRuleError`, …) carry a status and a stable `code`, so the frontend can show clear messages.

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
