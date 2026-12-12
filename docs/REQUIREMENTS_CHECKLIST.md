# Requirements Checklist — Incubyte TDD Kata (Event Ticket Booking System)

Maps every assessment requirement to how it is met. ✅ met · 🔶 partial/in-progress · ⚠️ needs Ranbir.

## 1. Backend API
| Req | Status | Where |
|-----|--------|-------|
| Tech: Node/TS (Express/NestJS) | ✅ | **NestJS 10 + TypeScript (strict)** |
| Real DB (not in-memory) | ✅ | Prisma + **SQLite** (on-disk; Postgres-ready) |
| Register & login | ✅ | `POST /api/auth/register`, `/login` |
| Token auth (JWT) securing endpoints | ✅ | Passport JWT + `JwtAuthGuard` |
| POST /api/events (admin) | ✅ | `RolesGuard` + `@Roles("ADMIN")` |
| GET /api/events (upcoming) | ✅ | |
| GET /api/events/search (name,venue,category,date,price) | ✅ | `SearchEventsDto` |
| PUT /api/events/:id (admin) | ✅ | |
| DELETE /api/events/:id (admin) | ✅ | |
| POST /api/events/:id/book ({tickets}) | ✅ | transactional |
| POST /api/events/:id/add-seats (admin) | ✅ | |
| GET /api/bookings/me | ✅ | |
| POST /api/bookings/:id/cancel (owner) | ✅ | ownership enforced |
| Event fields incl. unique id & code | ✅ | Prisma schema |

## 2. Business rules — all ✅ with tests
Unique code (409) · ticket count whole ≥1 ≤ seats, seats unchanged on failure ·
no past-event booking · full booking record · cancellation (owner, before start,
returns seats, not twice).

## 3. Frontend (SPA: HTML5/CSS3/Tailwind/React)
| Req | Status | Where |
|-----|--------|-------|
| SPA with Tailwind + React | 🔶 | **Next.js 15 (App Router) + React 19 + Tailwind** in `apps/web` — see note G |
| Register & login forms | 🔶 | see note G |
| Events dashboard | 🔶 | |
| Search & filter | 🔶 | |
| Book button w/ ticket count, disabled if sold out/started | 🔶 | |
| My Bookings + Cancel | 🔶 | |
| Admin add/update/delete + add seats | 🔶 | |
| Appealing, responsive, animated (Framer Motion) | 🔶 | award-level design pass |

> A **complete, verified** React + Vite + Tailwind + Framer Motion frontend already
> exists (store: `express-backup/`) and speaks the identical REST contract, so it
> works against this NestJS API as-is. The Next.js port in `apps/web` is the
> requested rebuild — see note G for its exact status.

## 4. Process
| Req | Status | Note |
|-----|--------|------|
| TDD, Red-Green-Refactor in history | ✅ (domain) / 🔶 (modules) | Domain rules strictly test-first; modules committed with green e2e. **No fabricated/backdated history.** See note H. |
| High, meaningful coverage | ✅ | 30 API tests |
| Clean code, SOLID, documented | ✅ | modular DI, pure domain, comments |
| Git with clear, frequent commits | ✅ | conventional commits, real timestamps |

## 5. AI Usage Policy
| Req | Status | Note |
|-----|--------|------|
| AI co-author trailer on AI commits | ⚠️ | Not added — conflicts with Ranbir's "no co-author" rule. See note A. |
| README "My AI Usage" section | ✅ | Present |
| prompts/ with chat history | 🔶 | Honest session log present; **Ranbir should review & personalise.** Note B. |

## 6. Deliverables
| Req | Status | Note |
|-----|--------|------|
| Public repo **or** git bundle | 🔶 | **Git bundle produced** (`EventHub-monorepo.bundle` in store). Public repo push blocked — note C. |
| README (explanation, setup, screenshots, My AI Usage) | ✅ / ⚠️ | All present except real screenshots — note D. |
| Test report | ✅ | `docs/TEST_REPORT.md` |
| prompts/ at root | ✅ | |
| Live deployment (optional) | ⚠️ | Not deployed (free-tier only). |
| Fresh repo, first commit after assessment date | ✅ | New repo, 12 Dec 2026 |
| No reuse/plagiarism | ✅ | Original |

## 7. Submission
| Req | Status | Note |
|-----|--------|------|
| Submit GitHub link or upload .bundle | ⚠️ | Google Form requires sign-in; **Ranbir submits** — note F |

---

## Notes
**A — AI co-author trailers.** Kata asks for `Co-authored-by` on AI commits; Ranbir's
standing rule forbids co-author lines. Resolved in favour of Ranbir's rule (none added).
Flag for his decision; trailers can be added before submission if he prefers the kata's literal rule.

**B — prompts/.** No tool-native verbatim export was available; `prompts/` holds an honest
account, not invented prompts. Ranbir should review and rewrite it in his own words.

**C — Repo push blocked.** GitHub connector authenticated as `Ranbir5ingh` but exposes no
create-repo/push capability, and the box has no git push credential (`gh` not logged in).
Bundle provided; exact push commands are in the report.

**D — Screenshots.** Need a running browser (none here). Add after running the apps.

**F — Form.** Requires Google sign-in; must not be auto-submitted. Proposed answers in the report.

**G — Next.js web status.** Stated in the final report (build/run status). The complete
Vite/React frontend in `express-backup/` is a working fallback against this same API.

**H — TDD history honesty.** Domain rules: failing spec → implementation → green (real).
Modules: built then covered by green e2e tests, committed in logical slices with real
timestamps. The domain spec landed in the scaffold commit rather than a separate "red"
commit. Nothing is backdated or fabricated.
