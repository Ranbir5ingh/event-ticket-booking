# EventHub design system (extracted)

Sources (studied in code + live Playwright screenshots, Dec 12 2026 IST):
- Portfolio: `Ranbir5ingh/Portfolio-2027` → https://ranbirsingh.dev
- RTO Shield: `Ranbir5ingh/rto-shield` (`DESIGN.md`, `apps/web`) → https://rtoshield.tech

## Shared language: paper tear / scrapbook neo-brutalism
| Token | Value | From |
|-------|-------|------|
| paper | `#FAF6EE` | RTO + portfolio cream |
| ink | `#1B1712` | RTO (portfolio `#171512`) |
| inksoft | `#6B6257` | RTO |
| card | `#FFFFFF` | sticker cards |
| lime | `#A3E635` | RTO primary CTA |
| hl / yellow | `#FFD02F` | highlighter + portfolio yellow |
| hotpink | `#FF4D8D` | RTO accent |
| sky | `#38BDF8` | RTO |
| grape | `#8B5CF6` | RTO |
| risk | `#FF3B30` | destructive |
| border | 2px solid ink | both |
| shadow | hard offset `5px 5px 0 ink` | sticker / hard |
| display font | Inter Tight / Archivo 900 | portfolio / RTO |
| mono | JetBrains Mono, uppercase tracking | both |
| hand | Caveat | annotations |
| easing | `cubic-bezier(0.16, 1, 0.3, 1)` | portfolio |
| motion | GSAP+Lenis on those sites; EventHub uses Framer Motion with the same hover/press shadow choreography | |
| surface | paper + faint dot grid / grain | both |
| nav | floating pill / sticker bar, mono labels | both |

## Product rules (Ranbir quality bar)
Master-detail, cards over tables, fixed top nav, smooth motion, confirm before cancel/delete.
No sticky action bars, no cheap checkbox UIs, no vague copy, no gimmicks.

## Top bar (one bar, everywhere)
- A single floating sticker bar: **logo left · navigation · account right**. Nothing else floats at the top.
- Branding appears **once** (the bar). Auth pages and the hero do not repeat the logo.
- Every item is functional and has an `aria-current` active state. Signed-out visitors get no link strip (the logo is home); signed-in users get Events / My Bookings / Admin (admins only).
- On phones the links collapse into one menu sheet under the bar (≥44px tap targets, Escape/outside-tap closes).
- On `/login` the bar offers *Create account* instead of repeating *Sign in*.

## Logo
Source: `apps/web/brand/eventhub-mark.svg` — a ticket stub with perforation notches: lime body with an ink "E" (seat rows), highlighter stub with a hot-pink spark, 3px ink outline, hard offset shadow.
`node scripts/build-brand.mjs` renders `public/brand/logo-{512,192,32}.png`, `app-icon-512.png`, `src/app/{icon.svg,icon.png,apple-icon.png,opengraph-image.png}`.

## Loading
Skeletons first; if the free API is asleep the page shows a "waking" note and retries with back-off for ~65s. "Empty" is shown only after the API truly answered with zero items; a failure shows a retry card, never an empty state.

Reference screenshots: `docs/design-refs/`.
