# Test Report

## apps/api (NestJS)
- **Unit (domain rules):** `src/common/domain/booking.rules.spec.ts` — **9 tests** ✅ (built test-first)
- **E2E (Supertest):** 3 suites — **21 tests** ✅
  - `test/auth.e2e-spec.ts` — register/login, duplicate email, weak password, bad creds (5)
  - `test/events.e2e-spec.ts` — auth required, admin-only CRUD, unique code, validation, upcoming filter, search, update/add-seats/delete, RBAC (9)
  - `test/bookings.e2e-spec.ts` — book + seat decrement, over-booking guard, past-event guard, my bookings, cancel + seat return, ownership, double-cancel (7)
- **Total: 30 tests, all green.**
- **Security audit:** `npm audit --omit=dev` → 0 vulnerabilities (production deps).

### Reproduce
```bash
cd apps/api
npm install
npx prisma generate && npx prisma db push
npm test            # unit
npm run test:e2e    # e2e (runs serially against a test SQLite DB)
```

### Latest run
```
Unit:  Test Suites: 1 passed | Tests: 9 passed
E2E:   Test Suites: 3 passed, 3 total | Tests: 21 passed, 21 total
```

## apps/web (Next.js)
See the final report for the web app's build/test status. A complete Vite/React
frontend with its own passing tests (5) is preserved in the store backup and targets
the same API contract.
