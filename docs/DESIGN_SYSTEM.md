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

Reference screenshots: `docs/design-refs/`.
