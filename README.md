# EventHub — Event Ticket Booking System (TDD Kata)

A full-stack, test-driven **Event Ticket Booking System** for the Incubyte
Software Craftsperson apprenticeship. A **NestJS** REST API enforces the domain
rules under test, and a **Next.js** single-page frontend delivers a polished,
animated booking experience.

Monorepo layout:

| App | Stack |
|-----|-------|
| `apps/api` | **NestJS 10** · TypeScript (strict) · **Prisma 6** + SQLite (Postgres-ready) · JWT + Passport · bcrypt · class-validator · Helmet · @nestjs/throttler · Swagger/OpenAPI |
| `apps/web` | **Next.js 15** (App Router) · **React 19** · TypeScript (strict) · Tailwind CSS · **Framer Motion** |

**Tests:** Jest (unit + e2e/Supertest) — **30 API tests green** (9 domain unit + 21 e2e).
Production dependency audit is clean (`npm audit --omit=dev` → 0).

> **Why a dedicated NestJS backend?** This app has real backend complexity —
> authentication, role-based authorization, admin CRUD, and concurrency-safe seat
> booking. NestJS (explicitly allowed by the kata) gives first-class modules,
> dependency injection, guards, pipes, interceptors and filters, which keep that
> complexity organised and testable, and it is a DevOps-friendly, production-shaped
> framework — a good fit for "the HOW matters as much as the WHAT".

---

## Architecture (apps/api)

```
HTTP (Controllers)
  -> ValidationPipe (class-validator DTOs)
     -> Guards (JwtAuthGuard, RolesGuard) + Throttler
        -> Services (AuthService, EventsService, BookingsService)
           -> Pure domain rules (common/domain) + Prisma (data access)
  -> DomainExceptionFilter maps errors to { error: { code, message } }
```

- **Pure domain rules** (`src/common/domain/booking.rules.ts`) — ticket validation,
  event timing, cancellation and pricing. No I/O → unit-tested in isolation
  (these were built strictly test-first: failing spec → implementation → green).
- **Modules** — `auth`, `events`, `bookings`, each with DTOs, a service, a controller
  and e2e tests.
- **Concurrency-safe booking** — seats are decremented with a guarded conditional
  update (`updateMany where seatsAvailable >= tickets`) inside a Prisma
  `$transaction`, so an event can never be oversold even under concurrent requests.
- **Security** — Helmet headers, CORS all-list, global rate limiting (throttler),
  validated & whitelisted request bodies, role-based access, bcrypt password hashing,
  and env-config validation that refuses to boot on bad configuration.
- **Docs** — Swagger UI served at `/docs`.

---

## Getting started

**Prerequisites:** Node.js 20+.

### API (`apps/api`)
```bash
cd apps/api
npm install
cp .env.example .env
npx prisma generate
npx prisma db push                 # creates the SQLite database
npm run start:dev                  # API on http://localhost:4000 (docs at /docs)

# tests
npm test                           # unit specs (domain rules)
npm run test:e2e                   # e2e (auth, events, bookings) via Supertest
```

| Env var | Purpose |
|---------|---------|
| `DATABASE_URL` | Prisma datasource (`file:./dev.db` for SQLite) |
| `JWT_SECRET` | JWT signing secret (min 8 chars) |
| `JWT_EXPIRES_IN` | Token lifetime (e.g. `1d`) |
| `PORT` | API port |
| `CORS_ORIGINS` | Comma-separated allowed web origins |

### Web (`apps/web`)
```bash
cd apps/web
npm install
# set NEXT_PUBLIC_API_URL (defaults to http://localhost:4000)
npm run dev                        # SPA on http://localhost:3000
```

---

## API reference

`/api/events` and `/api/bookings` require `Authorization: Bearer <token>`. 🔒 = admin.

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register (`{ email, password, role? }`) |
| POST | `/api/auth/login` | Log in → `{ token, user }` |
| GET | `/api/events` | List upcoming events |
| GET | `/api/events/search` | Search by name, venue, category, date & price range |
| POST | `/api/events` | 🔒 Create |
| PUT | `/api/events/:id` | 🔒 Update |
| DELETE | `/api/events/:id` | 🔒 Delete |
| POST | `/api/events/:id/add-seats` | 🔒 Add seats |
| POST | `/api/events/:id/book` | Book tickets (`{ tickets }`) |
| GET | `/api/bookings/me` | My bookings |
| POST | `/api/bookings/:id/cancel` | Cancel my booking |

---

## Business rules (all covered by tests)
- **Unique event code** — duplicates rejected (409).
- **Ticket count** — whole number ≥ 1 and ≤ seats; invalid rejected (400), seats unchanged.
- **No past events** — cannot book an event that has started.
- **Booking record** — stores user, event, tickets, total price (price × tickets at booking), timestamp, status.
- **Cancellation** — owner only, before start only, returns seats, cannot cancel twice.

---

## Testing & TDD
The domain rules were developed strictly test-first (red → green). Each module ships
with e2e tests (Supertest) that exercise the real HTTP surface, auth, roles and the
business rules, committed green. See [`docs/TEST_REPORT.md`](docs/TEST_REPORT.md) and the
line-by-line [`docs/REQUIREMENTS_CHECKLIST.md`](docs/REQUIREMENTS_CHECKLIST.md).

---

## My AI Usage
See [`prompts/`](prompts/). In short: an AI coding assistant built this under the
candidate's direction, within a test-first workflow — scaffolding, drafting tests
before implementation, discussing design (module boundaries, transactional seat
handling, security), and debugging. Engineering decisions (concurrency-safe booking,
pure testable domain, layered modules) are deliberate craft choices. **This log should
be reviewed and rewritten in the candidate's own words before submission.**

---

## Project structure
```
.
├── apps/
│   ├── api/   # NestJS + Prisma (TDD)
│   │   ├── src/{common/domain,config,prisma,auth,events,bookings}
│   │   └── test/ (e2e specs + helpers)
│   └── web/   # Next.js (App Router) + Tailwind + Framer Motion
├── docs/{TEST_REPORT.md,REQUIREMENTS_CHECKLIST.md}
└── prompts/   # AI session history (to be reviewed by the candidate)
```
