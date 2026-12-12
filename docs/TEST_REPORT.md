# Test Report

## Summary
| Suite | Count | Status |
|-------|------:|--------|
| API unit (Jest) | 19 | ✅ |
| API e2e (Jest + Supertest, `--runInBand`) | 30 | ✅ |
| Web (Vitest + Testing Library) | 71 | ✅ |
| **Total** | **120** | **✅** |

Production dependency audit: `npm audit --omit=dev` → **0**. High/critical: **0**.

## apps/api
### Unit (`npm test`) — 19
- `booking.rules.spec.ts` (9) — ticket count, past-event, cancellation, pricing (built test-first)
- `serial-queue.spec.ts` (2) — ordered execution; continues after a failure
- `seed/demo-data.spec.ts` (8) — showcase data: future-dated, re-dates with the clock, unique codes, all categories, never oversold, 1 sold out + several nearly sold out

### E2E (`npm run test:e2e`) — 30
- `auth.e2e-spec.ts` — register/login, duplicate email, weak password, bad creds
- `events.e2e-spec.ts` — auth, admin-only CRUD, unique code, validation, upcoming filter, search, add-seats, RBAC
- `bookings.e2e-spec.ts` — book + seat decrement, over-booking, past-event, my bookings, **embedded event**, cancel + seat return, ownership, double-cancel
- `seed.e2e-spec.ts` — seeding populates events/bookings/logins, is **idempotent** (second run adds nothing, seats unchanged), re-dates passed events
- `events.e2e-spec.ts` also covers the public read-only preview (`/api/public/events`) and that protected routes stay 401
- `concurrency.e2e-spec.ts` — **12 simultaneous bookings for 5 seats never oversell**; mixed ticket counts keep `sold + remaining = capacity`

### Reproduce
```bash
cd apps/api && npm install && npx prisma generate && npx prisma db push
npm test && npm run test:e2e
```

## apps/web
### Vitest (`npm test`) — 71 across 13 files
- `Navbar.test.tsx` — single banner/nav, no decorative pill, active state, admin-only link, mobile menu open/Escape/log out, `/login` does not repeat Sign in, real logo image
- `retry.test.ts`, `useLoader.test.tsx` — back-off, give-up, cancel; loading → waking → ready, empty only after the API answered
- `LiveBoard.test.tsx` — skeleton while loading/waking, "no upcoming events" only when ready and empty
- `api.test.ts` — public vs protected list, expired-token fallback, network/503 treated as transient
- `validation.test.ts` / `TicketStepper.test.tsx` — ticket rules + stepper (red→green)
- `BookingModal.test.tsx` — zero / over-capacity / empty / total / server rejection (red→green)
- `EventCard.test.tsx` — sold-out / started / signed-out / low-stock cue (red→green)
- `eventStatus.test.ts` — pure status helper (red→green)
- `api.test.ts` — `buildSearchQuery` + `ApiError` envelope
- `login/page.test.tsx` — labelled fields + submit (red→green; found by screenshot capture)

### Reproduce
```bash
cd apps/web && npm install && npm test
npx eslint src && npx tsc --noEmit && npm run build
```

## Screenshots
Captured headless with Playwright Chromium against a seeded stack:
`docs/screenshots/{00-home,01-login,02-events,03-events-filtered,04-booking-modal,05-booking-validation,06-my-bookings,07-admin}.png` (desktop) and the same names with `-mobile` (plus `08-menu-mobile.png`).
