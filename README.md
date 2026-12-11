# Prism

**See why it works.** Interactive exhibits that make hidden math visible.

Prism is a small, hand-built set of "exhibits" — each one takes a piece of math
you use daily without understanding, and lets you take it apart with your
hands. First two: **The Lock** (RSA) and **The Spectrum** (RGB).

Status: **M0 — foundation.** Scaffold, design tokens, landing shell. The
exhibits land in M1 (RGB) and M2 (RSA). See `PLAN.md` for the full spec.

## Stack

- Next.js 15 (App Router) · React 19 · TypeScript strict
- Tailwind v4 + CSS custom-property tokens (`styles/tokens.css`)
- Vitest for `lib/math` (pure, 100% tested — added as the exhibits need it)
- pnpm, Node 24 (`.nvmrc`)

Planned and deliberately **not** installed yet: Radix, Motion, KaTeX, Zustand,
Canvas 2D — each arrives with the exhibit work that needs it.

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
app/            layout (fonts, theme, grain, nav), landing page, icon
components/
  layout/       Wordmark, Nav, Footer
  landing/      HeroVisual, ExhibitCard, ExhibitMark
lib/            exhibits.ts (registry — pure data, tested)
styles/         tokens.css (color, type, space, motion tokens)
tests/          unit tests (vitest)
```

## Conventions that matter

- **No dead links.** The exhibit registry (`lib/exhibits.ts`) only exposes an
  `href` once a chapter ships; the test enforces it.
- **Tokens only.** Colors, type and spacing come from `styles/tokens.css`.
  Accents are per-exhibit, applied locally, never globally.
- **Glow is earned.** Neon only on interactive elements; body copy is plain.
- **`lib/math` knows nothing about React.** Every number on screen comes from
  there, and there is a test for it.
