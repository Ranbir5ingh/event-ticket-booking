# EventHub — Event Ticket Booking System (TDD Kata)

A full-stack, test-driven **Event Ticket Booking System** for the Incubyte
Software Craftsperson apprenticeship. A **NestJS** REST API enforces the domain
rules under test, and a **Next.js** single-page frontend delivers a polished,
animated booking experience.

| App | Stack |
|-----|-------|
| `apps/api` | **NestJS 11** · TypeScript (strict) · **Prisma 6** + SQLite (Postgres-ready) · JWT + Passport · bcrypt · class-validator · Helmet · @nestjs/throttler · Swagger/OpenAPI · ESLint 9 |
| `apps/web` | **Next.js 15.5** (App Router) · **React 19** · TypeScript (strict) · Tailwind CSS · **Framer Motion** · Vitest + Testing Library · ESLint 9 |

**Tests:** **71 web** (Vitest) + **49 API** (19 unit + 30 e2e) = **120 green**.
`npm audit --omit=dev` → **0** vulnerabilities. High/critical: **0** (dev-tooling moderates from Jest/glob only).

> **Why a dedicated NestJS backend?** Auth, role-based authorization, admin CRUD and
> concurrency-safe seat booking need a real server. NestJS (explicitly allowed by the
> kata) gives modules, DI, guards, pipes and filters that keep that complexity organised
> and testable — a good fit for "the HOW matters as much as the WHAT".

---


## Live demo (free tiers)

| | URL |
|--|-----|
| **Web** | https://event-ticket-booking-gray.vercel.app |
| **API** | https://eventhub-api-live.onrender.com |
| **Swagger** | https://eventhub-api-live.onrender.com/docs |
| **Health** | https://eventhub-api-live.onrender.com/health |

### Demo logins
| Email | Password | Role |
|-------|----------|------|
| `admin@eventhub.dev` | `Password123` | ADMIN |
| `user@eventhub.dev` | `Password123` | USER |

The live app is pre-seeded with **16 upcoming events** (concerts, conferences, sports, theatre, workshops across Indian cities, ₹300–₹4,200, dated relative to today so the board never goes stale — including one sold-out and several nearly-sold-out events) and **30 sample bookings** across seven demo users, so *My Bookings* and the admin desk are populated from the first visit. The login page has one-tap **Demo → User / Admin** buttons.

> **Free-tier notes:** The Render free instance **sleeps after inactivity** (first request can take ~30–60s) — the web app shows skeletons and retries automatically while it wakes. SQLite lives on the ephemeral filesystem, so **the idempotent demo seed runs on every boot** (see [Demo data](#demo-data)). Nothing billable was used — a new Render web service and a new Vercel project only; existing projects were left untouched.

## Screenshots

Paper-tear / sticker UI (same language as [ranbirsingh.dev](https://ranbirsingh.dev) and [rtoshield.tech](https://rtoshield.tech)). Desktop + mobile captures in `docs/screenshots/`; design-reference captures of those sites in `docs/design-refs/`.

| | |
|---|---|
| ![Events](docs/screenshots/02-events.png) | ![Booking modal](docs/screenshots/04-booking-modal.png) |
| *Events + filter bar (desktop)* | *Booking modal + ticket stepper* |
| ![Validation](docs/screenshots/05-booking-validation.png) | ![My Bookings](docs/screenshots/06-my-bookings.png) |
| *Ticket validation* | *My Bookings + cancel confirm* |
| ![Admin](docs/screenshots/07-admin.png) | ![Login](docs/screenshots/01-login.png) |
| *Admin master-detail* | *Login* |
| ![Events mobile](docs/screenshots/02-events-mobile.png) | ![Bookings mobile](docs/screenshots/06-my-bookings-mobile.png) |
| *Events (mobile)* | *My Bookings (mobile)* |
| ![Mobile menu](docs/screenshots/08-menu-mobile.png) | ![Home](docs/screenshots/00-home-mobile.png) |
| *One floating bar → menu sheet (mobile)* | *Signed-out home with the live board (mobile)* |

---

## Architecture (apps/api)

```
HTTP (Controllers)
  -> ValidationPipe (class-validator DTOs)
     -> Guards (JwtAuthGuard, RolesGuard) + Throttler
        -> Services (Auth / Events / Bookings)
           -> Pure domain rules + Prisma
  -> DomainExceptionFilter -> { error: { code, message } }
```

- **Pure domain rules** (`src/common/domain/booking.rules.ts`) — ticket validation,
  event timing, cancellation, pricing. Built strictly test-first.
- **Concurrency-safe booking** — seats are decremented with a guarded conditional
  `updateMany` (`where seatsAvailable >= tickets`) inside a Prisma `$transaction`.
  Write transactions are also serialised in-process (`SerialQueue`) so SQLite's single
  writer never times out under concurrent load; the conditional update remains the
  correctness guard on multi-writer databases.
- **Security** — Helmet, CORS allowlist, rate limiting, validated bodies, RBAC, bcrypt,
  env-config validation that refuses to boot on bad configuration.
- **Docs** — Swagger UI at `/docs`.

---

## Getting started

**Prerequisites:** Node.js 20+.

```bash
# from the monorepo root
npm install

# --- API ---
cd apps/api
cp .env.example .env
npx prisma generate && npx prisma db push
npm run seed                   # demo data — idempotent, safe to re-run
npm run start:dev              # http://localhost:4000  (docs at /docs)
npm test                       # unit
npm run test:e2e               # e2e (Supertest, serial)

# --- Web ---
cd ../web
# NEXT_PUBLIC_API_URL defaults to http://localhost:4000
npm run dev                    # http://localhost:3000
npm test                       # Vitest + Testing Library
npm run lint && npx tsc --noEmit && npm run build
```

### Demo accounts (after `npm run seed`)
| Email | Password | Role |
|-------|----------|------|
| `admin@eventhub.dev` | `Password123` | ADMIN |
| `user@eventhub.dev` | `Password123` | USER |
| `aarav@` / `meera@` / `kabir@` / `ananya@` / `rohan@eventhub.dev` | `Password123` | USER (own bookings, for realistic admin/seat counts) |

### Demo data
`apps/api/src/seed/` — `demo-data.ts` (pure, clock-injected data builder), `seed-demo.ts` (seeder), `run.ts` (CLI).
- **Date-relative:** every event is placed N days after *now* at an Asia/Kolkata wall-clock time, so the board is always in the future.
- **Idempotent & additive:** runs on every boot (`CMD` in the Dockerfile → `node dist/seed/run.js`). It only creates what is missing — users by email, events by `eventCode`, one demo booking per user+event — and never overwrites visitor data. A seeded event that has already passed is moved back into the future.
- **Consistent seats:** confirmed demo bookings decrement seats, so counts are exactly what the booking rules would produce (1 sold out, 4 nearly sold out).
- Covered by `src/seed/demo-data.spec.ts` and `test/seed.e2e-spec.ts`.

| Env var | Purpose |
|---------|---------|
| `DATABASE_URL` | Prisma datasource (`file:./dev.db` for SQLite) |
| `JWT_SECRET` | JWT signing secret (min 8 chars) |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `1d`) |
| `PORT` | API port (default 4000) |
| `CORS_ORIGINS` | Comma-separated allowed web origins |
| `NEXT_PUBLIC_API_URL` | Web → API base URL |

---

## API reference

`/api/events` and `/api/bookings` require `Authorization: Bearer <token>` (as the assessment specifies). 🔒 = admin.

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register (`{ email, password, role? }`) |
| POST | `/api/auth/login` | Log in → `{ token, user }` |
| GET | `/api/events` | List upcoming events |
| GET | `/api/events/search` | Search by name, venue, category, date & price range |
| POST | `/api/events` | 🔒 Create |
| PUT | `/api/events/:id` | 🔒 Update |
| DELETE | `/api/events/:id` | 🔒 Delete |
| POST | `/api/events/:id/add-seats` | 🔒 Add seats (`{ seats }`) |
| POST | `/api/events/:id/book` | Book tickets (`{ tickets }`) |
| GET | `/api/bookings/me` | My bookings (each includes the event) |
| GET | `/api/public/events`, `/api/public/events/search` | *Extra, read-only, no auth* — the same upcoming-events data, so signed-out visitors see the live board before signing in. Nothing here can book or write; the protected routes above are unchanged. |
| POST | `/api/bookings/:id/cancel` | Cancel my booking |

---

## Business rules (all covered by tests)
- **Unique event code** — duplicates rejected (409).
- **Ticket count** — whole number ≥ 1 and ≤ seats; invalid rejected (400), seats unchanged.
- **No past events** — cannot book an event that has started.
- **Booking record** — user, event, tickets, total price (price × tickets at booking), timestamp, status.
- **Cancellation** — owner only, before start only, returns seats, cannot cancel twice.
- **No overselling** — concurrent bookings for the last seats never sell more than available.

---

## Testing & TDD
Domain rules, SerialQueue, client validation, TicketStepper, BookingModal, EventCard and
getEventStatus were developed **test-first** (red → green → refactor) with real timestamps —
no fabricated history. See [`docs/TEST_REPORT.md`](docs/TEST_REPORT.md) and the line-by-line
[`docs/REQUIREMENTS_CHECKLIST.md`](docs/REQUIREMENTS_CHECKLIST.md).

---

## My AI Usage

An AI coding assistant (**Grok Bot**) built this under the candidate's direction, within a
test-first workflow: scaffolding, drafting failing tests before implementation, discussing
design (module boundaries, transactional seat handling, SerialQueue under SQLite, security),
debugging, and writing the award-level Next.js UI.

**How it was used**
- Generate NestJS / Next.js / Prisma / Vitest boilerplate, then review and reshape.
- Write failing specs first; implement only enough to go green.
- Discuss concurrency (guarded `updateMany` + in-process serialisation for SQLite).
- Capture Playwright screenshots against a seeded stack.
- Debug accessibility (unassociated form labels) and API-shape mismatches found by tests.

**Reflection**
AI accelerated scaffolding and the red/green loop, but every engineering decision —
concurrency-safe booking, pure domain rules, SerialQueue, the API contract alignment, and
the UI design — was deliberate craft. Commits that used AI carry a
`Co-authored-by: Grok Bot <grok-bot@users.noreply.github.com>` trailer, per the kata.

> **Please review and personalise this section before the interview.** Be ready to walk
> through any module, any failing-then-green commit, and any AI-assisted change.

Session history: [`prompts/`](prompts/).

---

## Project structure
```
.
├── apps/
│   ├── api/          NestJS + Prisma (TDD)
│   │   ├── src/{common,config,prisma,auth,events,bookings}
│   │   ├── test/     e2e (auth, events, bookings, concurrency)
│   │   └── src/seed/     idempotent showcase data (+ spec)
│   └── web/          Next.js App Router + Tailwind + Framer Motion
│       └── src/{app,components,context,lib}  (+ Vitest specs)
├── docs/{TEST_REPORT,REQUIREMENTS_CHECKLIST,DESIGN_SYSTEM,screenshots/}
├── prompts/          AI session history
└── scripts/{screenshots,build-brand}.mjs
```
