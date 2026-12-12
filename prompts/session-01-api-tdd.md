# Session 01 — NestJS API (TDD) — Grok Bot

Tool: Grok Bot. Role: AI coding assistant under the candidate's direction.

## Intent / order of work
1. Read the Incubyte "TDD Kata: Event Ticket Booking System" PDF. Backend may be NestJS; database must be real (not in-memory); JWT auth; listed endpoints; business rules as specified.
2. Scaffold NestJS + Prisma (SQLite) + Jest in a monorepo `apps/api`.
3. Domain rules test-first: write failing specs for ticket validation, event timing, cancellation and pricing → implement → green → commit.
4. Prisma data layer, env-config validation (refuse to boot on bad config), global `DomainExceptionFilter` mapping to `{ error: { code, message } }`.
5. Auth: register/login with bcrypt + JWT, Passport strategy, `JwtAuthGuard`, `RolesGuard` + `@Roles`; e2e for duplicate email, weak password, bad credentials.
6. Bookings: transactional seat decrement via guarded `updateMany where seatsAvailable >= tickets`; cancel with ownership + seat return; e2e.
7. Events: admin CRUD, unique event code (409), search, add-seats, booking endpoint; e2e.
8. Wire Helmet, CORS allowlist, global ValidationPipe, Throttler, Swagger at `/docs`.
9. Security upgrades: NestJS 11 (platform-express 11 clears the body-parser advisory), ESLint 9 flat config; `npm audit --omit=dev` → 0.
10. Concurrent-booking e2e: 12 simultaneous bookings for 5 seats. Initially failed with Prisma P1008 (SQLite single-writer timeouts). Fixed with an in-process `SerialQueue` around seat-changing writes; the conditional update remains the correctness guard. Also embed the event in `GET /api/bookings/me`.

## Key decisions
- Concurrency-safe booking = guarded conditional update inside a transaction; SerialQueue only removes SQLite timeouts.
- Pure, framework-agnostic domain rules + mapping exception filter.
- Env validated at boot.

## Debugging
- Jest e2e suites raced on a shared test DB → `--runInBand`.
- NestJS 11 Jwt `expiresIn` typing → cast via `JwtSignOptions["expiresIn"]`.
- Concurrent interactive transactions on SQLite → SerialQueue.

## Commits
AI-assisted commits carry `Co-authored-by: Grok Bot <grok-bot@users.noreply.github.com>`.
