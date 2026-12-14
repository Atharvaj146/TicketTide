# TicketTide, explained simply

**Live demo:** https://tickettide.vercel.app (the API sleeps when nobody uses it, so the first visit can take up to a minute)
**Code:** https://github.com/Atharvaj146/TicketTide (`v2` branch; `main` holds the original assessment submission)

This guide explains what TicketTide is, how it works inside, and why it was built this way, in plain words. It is meant for anyone reading the code, and for explaining the project in an interview.

---

## 1. What is it?

TicketTide is a website for booking event tickets: concerts, comedy shows, conferences, sports, workshops.

- **Visitors** sign up, browse events, search and filter them, book seats, and get a ticket with a QR code.
- **Admins** create and edit events, add seats, and check people in at the door by scanning their QR code.

It started as a coding assessment (a "TDD kata": build it test-first) and was then extended with features real ticketing sites need: seat holds, a waitlist, QR check-in and AI search.

---

## 2. The big picture

```
 Browser (React app)                     Server (Node.js + Express)                Database
 ────────────────────                    ──────────────────────────                ────────
 tickettide.vercel.app   ── HTTPS ──▶     tickettide-api.onrender.com   ──▶        SQLite file
 pages, buttons, forms     JSON API      checks rules, does the work               events, users,
                           requests                    │                           bookings, holds,
                                                       ▼                           waitlist
                                              AI provider (Groq) ─ only for "Ask in your own words"
```

- **Frontend (what you see):** React 19 with TypeScript, built with Vite, styled with Tailwind CSS. Hosted on **Vercel**.
- **Backend (the brain):** Node.js 24, Express 5, TypeScript. Hosted on **Render**.
- **Database:** SQLite, Node's built-in `node:sqlite`. One file, no separate database server.
- **AI:** an open model (`openai/gpt-oss-20b`) on **Groq**, used only to turn a sentence into search filters.

The frontend never touches the database. It asks the backend over HTTP, the backend checks the rules, and only the backend reads or writes data.

---

## 3. Inside the backend: three layers

Every request passes through three layers, each with one job:

```
 routes/        "Is this request well-formed? Who is asking?"   (HTTP only)
    │
 services/      "Is this allowed? Apply the business rules."     (no HTTP, no SQL)
    │
 repositories/  "Read or write the database."                    (SQL only)
```

Example: **booking 2 tickets**
1. **Route** (`POST /api/events/5/book`): checks the login token, and checks that `tickets` is a whole number ≥ 1 (using the `zod` library).
2. **Service** (`BookingService`): the event must exist, must not have started, and must have enough seats left.
3. **Repository**: inside a single database **transaction**, takes the seats off the event and saves the booking. If anything fails, nothing is saved, so seat counts can never drift.

Why split it this way? Each part is easy to test on its own, and changing one (say, swapping the database) doesn't ripple through the others.

Other building blocks:
- **Dependency injection:** `createApp({ db, jwtSecret, now, searchInterpreter })` receives everything it depends on. Tests pass in an in-memory database, a fake clock and a fake AI.
- **Injectable clock:** the code never calls `new Date()` directly for business rules. It asks a `now()` function. Tests can say "pretend it's 10:31" to check what happens when a hold expires, without waiting.
- **Typed errors:** problems are classes like `ConflictError` with a stable code (`HOLD_EXPIRED`, `NOT_ENOUGH_SEATS`), so the frontend can show a clear message.
- **Money in integers:** prices are stored as whole numbers to avoid floating-point rounding mistakes.

---

## 4. The features, and how each works

### Accounts and login
- Passwords are hashed with **bcrypt**; the plain password is never stored.
- Logging in returns a **JWT** (a signed token) valid for 8 hours. The browser sends it with every request (`Authorization: Bearer …`).
- Nobody can sign up as an admin. The admin account comes from server settings and is created when the server starts.

### Browsing and search
- Filter by name, category, venue, dates and price, and sort the results. Filters live in the URL, so a search can be shared or bookmarked.

### Seat holds (10 minutes)
**Problem:** two people could both reach checkout for the last seat, and one pays for nothing.
**Solution:** opening checkout **holds** your seats for 10 minutes, with a countdown. They are off sale for everyone else. Confirm → booking. Go back or run out of time → the seats return.
- One active hold per user per event; a new one replaces the old.
- The price is locked at hold time.
- **No background job:** expired holds are cleaned up "lazily", by a small step (middleware) that runs before each request touching seats. That is simpler, has nothing extra to run, and works with the fake clock in tests.

### Waitlist
**Problem:** a sold-out event loses buyers when seats free up later.
**Solution:** join the waitlist. When seats free up (a cancellation, an expired hold, or the admin adding seats), the **first person in line whose request fits** gets them **held for 30 minutes**, with a *Complete booking* link.
- Someone needing 4 seats keeps their place while a person needing 1 seat behind them gets a single free seat.
- If an offer isn't used in time, it's marked *missed* and the seats pass to the next person.

### QR tickets and door check-in
**Problem:** a screenshot of a ticket can be copied, edited or reused.
**Solution:** every booking gets a code like `TT1.42.<signature>`, shown as a QR code.
- The signature is an **HMAC-SHA256** made with a server secret, so nobody can forge a code or change the booking number in it. The code has no personal data in it.
- Admins open `/admin/check-in`, scan with the camera (or type the code), and see a big green **Admitted · Admit 2** or a red reason: *Already used*, *Cancelled*, *Invalid*.
- A ticket admits **once**. The database update only succeeds if the ticket isn't checked in yet, so two scanners can't both let the same ticket in.

### AI search: "Ask in your own words"
**Problem:** filters are fiddly; people think in sentences like *"comedy this weekend under ₹1000"*.
**Solution:**
1. The sentence goes to the backend (never straight from the browser to the AI, so the API key stays secret on the server).
2. The backend asks the AI to fill in the **same filters the normal search uses** (category, dates, price, venue, keywords), as JSON in a fixed format ("structured output"). Today's date is included so "this weekend" can be worked out.
3. The AI's answer is treated as **untrusted input** and checked with the same rules as a hand-written search (real category, valid dates, min ≤ max). The AI never touches the database.
4. The normal search runs. The page shows what was understood as chips (*Comedy · 19 Dec – 20 Dec · Up to ₹1,000*) and fills the filter bar, so the user can see and change it.
5. **If anything goes wrong** (no key, provider down, rate limit, nonsense answer), it falls back to a plain keyword search and says so. Search always works.
- Limited to 10 AI searches per user per minute, to protect the bill.
- Works with **Groq**, **OpenRouter** or **Anthropic** (Claude), chosen by which key is set. All three sit behind one small interface (`SearchInterpreter`), so the rest of the app doesn't care which one is used.

---

## 5. How it was built: test-first (TDD)

Every feature followed **red → green**:
1. **Red:** write tests that describe the behaviour; they fail because the code doesn't exist yet. Commit.
2. **Green:** write the simplest code that makes them pass. Commit.
3. Tidy up while keeping the tests green.

The git history shows these pairs (`test(...)` then `feat(...)`).

- **Backend: 165 tests** with Vitest + Supertest. They call the real HTTP API against a real SQLite database (a fresh in-memory one per test), so they test what users actually hit. Coverage is about 98%.
- **Frontend: 42 tests** with Vitest + Testing Library.
- AI tests use a fake AI and a fake network, so they never call a real AI, need no key and cost nothing.
- Features were also checked by hand in a real browser, which caught bugs tests missed: a stray seat hold when leaving checkout, and AI filters not showing in the filter bar.

---

## 6. How it's deployed

| Part | Where | Why |
|---|---|---|
| Website | **Vercel** | Fast global hosting for static sites; deploys automatically on every push to `v2` |
| API + database | **Render** (free web service) | Runs a normal Node server that can keep a SQLite file (Vercel's serverless functions have no lasting disk) |
| AI | **Groq** | Free tier, fast, and strict structured output, so answers always match the filter format |

Free-plan trade-offs, chosen on purpose for a demo:
- The API **sleeps** after about 15 idle minutes; the next visit wakes it in up to a minute.
- There's **no persistent disk**, so the database starts fresh on each restart. Demo events are loaded again automatically, and everyone is signed out (a new random signing secret is generated on each start, so old login tokens can't point at accounts that no longer exist).
- The fix, if needed: add a Render disk and set `JWT_SECRET` (a few dollars a month).

Secrets (admin password, AI key) are typed into the Render dashboard and never committed to Git.

---

## 7. Talking about it in an interview

**One-liner:** "A full-stack event booking platform I built test-first, with timed seat holds, a waitlist, signed QR tickets with one-time check-in, and AI search that turns a sentence into validated filters."

Good points to bring up:
- **Concurrency and consistency:** transactions for booking; a conditional update so a ticket can't be admitted twice; holds so two people can't buy the same last seat.
- **Design choices:** lazy expiry instead of a background job; an injectable clock for testable time rules; a layered architecture with dependency injection.
- **Security:** hashed passwords, JWT auth, admin-only routes, HMAC-signed tickets, the AI key kept on the server, rate limiting.
- **Using AI responsibly:** the model only proposes filters; its output is validated like any user input; there's a fallback so the feature never breaks the site; and it can switch provider without touching the rest of the code.
- **Testing:** TDD with red/green commits, about 98% backend coverage, tests that hit the real API and database, and fakes for time and AI.
- **Trade-offs:** SQLite (simple, one file) vs Postgres (scales across servers); free hosting vs a persistent disk.

Honest limits to know:
- SQLite fits one server; many servers would need Postgres.
- On the free plan, data resets on restart.
- There is no real payment step: confirming a hold creates the booking.

---

## 8. Where things are in the code

```
backend/src
├── app.ts            wires everything together (repositories → services → routes)
├── server.ts         starts the server; picks the AI provider from the settings
├── routes/           HTTP endpoints
├── services/         business rules: bookings, holds, waitlist, tickets, AI search
├── repositories/     SQL
├── ai/               the AI interface and the Groq/OpenRouter/Claude adapters
├── tickets/          QR code signing and checking
├── middleware/       login check, admin check, hold/waitlist housekeeping, errors
└── db/               table definitions and the transaction helper
backend/tests/        API tests, one file per feature

frontend/src
├── pages/            Home, Discover, Event, Checkout, My Tickets, Admin, Check-in
├── components/       cards, filter bar, AI search box, QR ticket, etc.
├── api/client.ts     every call to the backend
└── lib/              small tested helpers (countdowns, filter chips, rules)
```
