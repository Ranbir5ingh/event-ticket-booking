# Session 01 — Build Log (NestJS + Next.js, TDD)

Workflow: test-first where practical — write the spec, see it fail (red), implement
to green, commit; add e2e coverage per module; commit in small honest slices with
real timestamps. No history was backdated or fabricated.

## Order of work / intents
1. Read the kata; choose NestJS (allowed) for the API because of auth, roles, admin
   CRUD and concurrency-safe booking; Prisma + SQLite for a real, zero-setup DB.
2. Scaffold NestJS + Prisma + Jest.
3. **Domain rules test-first:** write failing specs for ticket validation, event
   timing, cancellation and pricing; implement to green; commit.
4. Prisma data layer, env-config validation, global exception filter.
5. Auth module: register/login with bcrypt + JWT, Passport strategy, JwtAuthGuard,
   RolesGuard + @Roles; e2e tests (duplicate email, weak password, bad creds).
6. Bookings module: transactional, concurrency-safe seat decrement; cancel with seat
   return; e2e tests (over-booking, past-event, ownership, double-cancel).
7. Events module: admin CRUD, unique code, search, add-seats, booking endpoint; e2e.
8. Wire the app with Helmet, CORS all-list, global ValidationPipe, Throttler and
   Swagger docs at /docs.
9. Next.js (App Router) frontend with Tailwind + Framer Motion, porting the design.

## Key decisions
- Concurrency-safe booking via a guarded conditional `updateMany` inside a Prisma
  `$transaction` — an event cannot be oversold under concurrent requests.
- Pure, framework-agnostic domain rules + a mapping exception filter.
- Env validated at boot; app refuses to start on bad config.

## Debugging notes
- Jest e2e suites initially raced on a shared test DB (parallel workers) → run with
  `--runInBand`.
- supertest default import under esModuleInterop.

## AI tooling
An LLM-based coding assistant did the implementation under the candidate's direction.
