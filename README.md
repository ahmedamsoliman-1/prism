# Prism

**See why it works.** Interactive exhibits that make hidden math visible.

Prism is a small, hand-built set of "exhibits" — each one takes a piece of math
you use daily without understanding, and lets you take it apart with your
hands. First two: **The Lock** (RSA) and **The Spectrum** (RGB).

Status: **M2 — The Lock, complete.** Both exhibits are live: `/rgb` (The
Spectrum) and `/rsa` (The Lock), each with all beats, URL state, and tests
behind every displayed number. M3 (polish, OG images, /about) is next. See
`PLAN.md` for the full spec.

## Stack

- Next.js 15 (App Router) · React 19 · TypeScript strict
- Tailwind v4 + CSS custom-property tokens (`styles/tokens.css`)
- Zustand (per-exhibit store) + URL sync · Motion · KaTeX · Radix (Slider)
- Vitest — 93 tests, `lib/math` and URL state 100% covered
- pnpm, Node 24 (`.nvmrc`)

## Getting started

Node 24 required. On this machine `PATH` resolves `node` to an x86_64 Rosetta
build that shadows nvm — put nvm's v24 first:

```sh
export PATH="$HOME/.nvm/versions/node/v24.23.0/bin:$PATH"
pnpm install
pnpm dev
```

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server |
| `pnpm build` / `pnpm start` | Production build / serve |
| `pnpm lint` | ESLint (next/core-web-vitals + typescript) |
| `pnpm typecheck` | `tsc --noEmit` |
| `pnpm test` | Vitest (unit tests) |

## Structure

```
app/            layout (fonts, theme, grain, nav), landing, /rgb, 404, icon
components/
  kit/          Stage, Slider, BitGrid, StepThrough, Equation, Clock, Wall,
                Segmented, Swatch
  layout/       Wordmark, Nav, Footer, ChapterHeader, BeatLabel
  landing/      HeroVisual, ExhibitCard, ExhibitMark
  exhibits/     blocks.tsx (P/Lead/Num/Note/Panel/Beat)
                rgb/ and rsa/ — one file per beat + params + store
lib/
  math/         color.ts, mod.ts, rsa.ts — pure, every displayed number
                comes from here
  url-state.ts  query ⇄ state (pure) · use-url-sync.ts (client writer)
  utils.ts      formatInt, joinClasses
styles/         tokens.css (color, type, space, motion tokens)
tests/          color, mod, rsa, url-state, utils, exhibits (vitest)
```

## Conventions that matter

- **No dead links.** The exhibit registry (`lib/exhibits.ts`) only exposes an
  `href` once a chapter ships; the test enforces it.
- **Tokens only.** Colors, type and spacing come from `styles/tokens.css`.
  Accents are per-exhibit, applied locally, never globally.
- **Glow is earned.** Neon only on interactive elements; body copy is plain.
- **`lib/math` knows nothing about React.** Every number on screen comes from
  there, and there is a test for it.
