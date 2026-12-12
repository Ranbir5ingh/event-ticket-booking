# Requirements Checklist — Incubyte TDD Kata

Maps every assessment requirement to how it is met. ✅ met · ⚠️ needs Ranbir.

## 1. Backend API
| Req | Status | Where |
|-----|--------|-------|
| Tech: Node/TS (Express/**NestJS**) | ✅ | NestJS 11 + TypeScript (strict) |
| Real DB (not in-memory) | ✅ | Prisma 6 + SQLite (Postgres-ready) |
| Register & login | ✅ | `POST /api/auth/register`, `/login` |
| Token auth (JWT) | ✅ | Passport JWT + `JwtAuthGuard` |
| POST /api/events (admin) | ✅ | `RolesGuard` + `@Roles("ADMIN")` |
| GET /api/events (upcoming) | ✅ | |
| GET /api/events/search | ✅ | name, venue, category, dateFrom/dateTo, priceMin/priceMax |
| PUT / DELETE /api/events/:id (admin) | ✅ | |
| POST /api/events/:id/book | ✅ | transactional + SerialQueue |
| POST /api/events/:id/add-seats (admin) | ✅ | `{ seats }` |
| GET /api/bookings/me | ✅ | embeds event |
| POST /api/bookings/:id/cancel (owner) | ✅ | |
| Event fields (id, code, name, venue, category, dateTime, price, seats) | ✅ | |

## 2. Business rules — all ✅ with tests
Unique code (409) · ticket count · no past-event booking · full booking record ·
cancellation (owner, before start, returns seats, not twice) · **no overselling under concurrency**.

## 3. Frontend (SPA: HTML5 / CSS3 / Tailwind / React)
| Req | Status |
|-----|--------|
| SPA with Tailwind + React | ✅ Next.js 15 (App Router) + React 19 + Tailwind |
| Register & login forms | ✅ labelled, accessible |
| Events dashboard | ✅ |
| Search & filter | ✅ full filter bar (name, venue, category, price, dates) |
| Book + ticket count; disabled if sold out / started | ✅ TicketStepper + BookingModal |
| My Bookings + Cancel | ✅ |
| Admin CRUD + add seats | ✅ |
| Appealing, responsive, animated | ✅ Framer Motion (hero, cards, modal, toasts, skeletons); `prefers-reduced-motion` |

## 4. Process
| Req | Status |
|-----|--------|
| TDD Red-Green-Refactor in history | ✅ Domain rules, SerialQueue, TicketStepper, BookingModal, EventCard, getEventStatus, login labels — real red then green commits with real timestamps. **No fabricated/backdated history.** |
| High, meaningful coverage | ✅ 120 tests |
| Clean code, SOLID, documented | ✅ |
| Git with clear, frequent commits | ✅ conventional commits |

## 5. AI Usage Policy
| Req | Status |
|-----|--------|
| AI co-author trailer on AI commits | ✅ `Co-authored-by: Grok Bot <grok-bot@users.noreply.github.com>` (kata format; assignment overrides the candidate's usual no-co-author rule) |
| README "My AI Usage" section | ✅ |
| prompts/ with chat history | ✅ Honest session log. **A tool-native verbatim export was not available**; history is pasted as complete written accounts named for the tool. Credentials/paths redacted. **Ranbir should review before submission.** |

## 6. Deliverables
| Req | Status |
|-----|--------|
| Public repo **or** git bundle | ✅ https://github.com/Ranbir5ingh/event-ticket-booking + store bundle |
| README (explanation, setup, screenshots, My AI Usage) | ✅ |
| Test report | ✅ `docs/TEST_REPORT.md` |
| prompts/ at root | ✅ |
| Live deployment (optional) | ✅ Web on Vercel + API on Render (free); see README Live demo |
| Fresh repo, first commit after assessment date | ✅ new repo, 12 Dec 2026 |
| No reuse/plagiarism | ✅ original |

## 7. Submission
| Req | Status |
|-----|--------|
| Submit via Google Form | ⚠️ **Ranbir submits** (form requires his Google sign-in). |

---

## Notes
**A — AI co-author.** Kata wording (exact): *"For every commit where you used an AI tool … you must add the AI as a co-author."* Format shown in the PDF:

```
Co-authored-by: AI Tool Name <AI@users.noreply.github.com>
```

Applied as `Co-authored-by: Grok Bot <grok-bot@users.noreply.github.com>`. Author dates preserved; history rewritten before the first push.

**B — prompts/.** No tool-native export existed. Files are complete written copies of each session, named for the tool, with credentials/paths redacted — as the kata allows when a tool cannot export. Do not summarise further; Ranbir should review.

**F — Form.** `https://forms.gle/DJWQJkLJSkimkq5RA` — Ranbir only.
