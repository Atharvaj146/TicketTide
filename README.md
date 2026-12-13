# TicketTide — Event Ticket Booking System

A full-stack event ticket booking app built test-first for the Incubyte TDD kata.
Users register, browse and search upcoming events, book tickets and cancel bookings.
Admins create, edit and delete events and release extra seats.

| Layer | Tech |
|---|---|
| Backend | Node.js 24, TypeScript, Express 5, SQLite (`node:sqlite`, file-backed), JWT (`jsonwebtoken`), `bcryptjs`, `zod` |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS v4, React Router |
| Tests | Vitest, Supertest (API), Testing Library (UI) |

![Events dashboard](docs/screenshots/events.jpg)

---

## Features

**Users**
- Register and log in (JWT, 8-hour tokens). Expired tokens log the user out automatically.
- Dashboard of upcoming events, soonest first.
- Search by name, venue, category, date range and price range.
- A ticket picker (1 up to the seats left) and a **Book** button on every event. The button is disabled and says *Sold out* or *Event started* when booking is not possible.
- **My Bookings**: every booking with status, tickets and total price. **Cancel** appears only on bookings that can still be cancelled.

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

**Backend: 81 tests passing, 97.7 % statement / 99.3 % line coverage. Frontend: 18 tests passing.**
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

| Login | Events dashboard |
|---|---|
| ![Login](docs/screenshots/login.jpg) | ![Events](docs/screenshots/events.jpg) |

| My Bookings | Admin: manage events |
|---|---|
| ![My bookings](docs/screenshots/my-bookings.jpg) | ![Admin](docs/screenshots/admin.jpg) |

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
- **Verification:** Claude Code ran both test suites, typechecked, started both servers and clicked through the app in a browser (booking, My Bookings, admin page). That is also how the screenshots were taken.
- **Commits:** every commit where AI was used has a `Co-Authored-By: Claude …` trailer, as the assessment's AI policy requires. The full, unedited chat history is in [`prompts/`](prompts/).

### Reflection

> _TODO (author): write this part yourself: what you reviewed or changed, what you learned, and how AI affected your speed and quality._
