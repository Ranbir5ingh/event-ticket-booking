# Session 02 — Next.js web (TDD + UI) — Grok Bot

Tool: Grok Bot. Role: AI coding assistant under the candidate's direction.

## Intent / order of work
1. Scaffold Next.js 15 App Router + React 19 + Tailwind + Framer Motion in `apps/web`.
2. Award-level UI: animated hero, glassy fixed nav, staggered cards, spring booking modal, ticket stepper, toasts, skeletons, `prefers-reduced-motion`, responsive.
3. Component tests test-first (Vitest + Testing Library):
   - `validateTickets` + `TicketStepper` (red → green)
   - `BookingModal` validation / total / server rejection (red → green)
   - `EventCard` sold-out / started / signed-out / low-stock cue (red → green)
   - `getEventStatus` pure helper (red → green → EventCard refactor)
4. Align the client with the real NestJS API contract (discovered by running against the API):
   - events expose `ticketPrice` / `seatsAvailable` (no `totalSeats` / `description`)
   - search params: `name`, `venue`, `category`, `dateFrom`/`dateTo`, `priceMin`/`priceMax`
   - bookings embed the event and use `bookedAt`
   - home page gets a full filter bar; admin form matches `CreateEventDto`
5. Accessibility: login/register labels were not associated with inputs (found while capturing screenshots with Playwright). Red test → `htmlFor`/`id` fix → green.
6. Demo seed + Playwright Chromium screenshots into `docs/screenshots/`.
7. Security: Next 15.5.29, postcss pinned via root overrides; ESLint 9 (`next/core-web-vitals`); production audit clean.

## Key decisions
- Low-stock cue uses an absolute threshold (API exposes seats remaining, not capacity).
- Client validation mirrors the server rule; the server remains the source of truth.
- `vi.fn` rejection quirk under Vitest → plain function for the server-rejection case.

## Commits
AI-assisted commits carry `Co-authored-by: Grok Bot <grok-bot@users.noreply.github.com>`.
