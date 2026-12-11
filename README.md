# Prism

**See why it works.** Interactive exhibits that make hidden math visible.

Prism takes the things you use every day — the padlock in your browser bar, the
hex code in your CSS — and lets you take them apart with your hands. Not what
they are. *Why they work.*

**Live at [prism.aamsdn.space](https://prism.aamsdn.space).**

![Prism landing page](public/screenshots/landing-desktop.png)

## The exhibits

| | Exhibit | What it takes apart |
|---|---|---|
| `/rgb` | **The Spectrum** | A colour as three bytes, additive light, and the sRGB curve your screen hides |
| `/rsa` | **The Lock** | Clock arithmetic, key generation, and the one-way street that keeps the lock shut |

Each is one long page following the same eight-beat rhythm: cold open →
intuition → mechanism → the math → the reveal → how it fails → sandbox → exit.
Every control writes to the URL, so any scene is a shareable link.

![The Spectrum — light adds, ink subtracts](public/screenshots/rgb-reveal-desktop.png)

![The Lock — the encrypt/decrypt walk](public/screenshots/rsa-walk-desktop.png)

<p align="center">
  <img src="public/screenshots/rgb-mobile.png" alt="The Spectrum at 390px" width="320" />
</p>

Also: `/about`, and two side notes —
[φ(n) for a semiprime](https://prism.aamsdn.space/notes/totient) and
[the sRGB transfer function](https://prism.aamsdn.space/notes/gamma).

## Stack

- Next.js 15 (App Router) · React 19 · TypeScript strict
- Tailwind v4 + CSS custom-property tokens (`styles/tokens.css`)
- Zustand per exhibit + URL sync · Motion · KaTeX · Radix (Slider)
- Canvas 2D — no WebGL
- Vitest (93 unit tests) · Playwright + axe (smoke, URL, viewports, a11y)

Planned and deliberately absent: accounts, a backend, tracking, video,
progress dashboards.

## Getting started

Node 24 required (`.nvmrc`). On this machine `PATH` resolves `node` to an
x86_64 Rosetta build that shadows nvm — put nvm's v24 first:

```sh
export PATH="$HOME/.nvm/versions/node/v24.23.0/bin:$PATH"
pnpm install
pnpm dev
```

## Scripts

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server (turbopack) |
| `pnpm build` / `pnpm start` | Production build / serve |
| `pnpm test` | Vitest — `lib/math`, URL state, registry |
| `pnpm test:e2e` | Playwright — smoke, URL round-trips, 390/1440 layout, axe |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | `tsc --noEmit` |

The e2e suite uses the installed Google Chrome (`channel: "chrome"`); no
browser download needed. Run it against a production build:

```sh
pnpm build && pnpm start -p 3100 &
pnpm test:e2e
```

Regenerate the README screenshots with `pnpm test:e2e -g screenshots`.

## Structure

```
app/
  layout.tsx            fonts, theme, grain, nav, KaTeX styles
  page.tsx              landing
  rgb/ rsa/             exhibit shells (server) + client exhibits
  notes/[slug]/         side notes (SSG)
  about/                 about page
  opengraph-image.tsx   generated OG cards (root, rgb, rsa)
  sitemap.ts robots.ts  SEO plumbing
components/
  kit/                  Stage, Slider, BitGrid, StepThrough, Equation,
                        Clock, Wall, Segmented, Swatch
  layout/               Wordmark, Nav, Footer, ChapterHeader, BeatLabel
  landing/              HeroVisual, ExhibitCard, ExhibitMark
  exhibits/             blocks (P/Lead/Num/Note/Panel/Beat)
                        rgb/ and rsa/ — one file per beat + params + store
lib/
  math/                 color.ts, mod.ts, rsa.ts — pure, tested
  url-state.ts          query ⇄ state (pure)
  use-url-sync.ts       client writer (replaceState, debounced)
  notes.ts site.ts exhibits.ts utils.ts
styles/tokens.css       colour, type, space, motion tokens
tests/                  unit (vitest) + e2e/ (playwright)
```

## Conventions that matter

- **No dead links.** The exhibit registry only exposes an `href` once a
  chapter ships; a test enforces it.
- **Every number is computed.** Prose values come from `lib/math` functions
  that have tests. No magic numbers in copy.
- **The URL is the state.** Sliders, toggles, steps and sandbox all round-trip
  through the query string.
- **Glow is earned.** Neon only on interactive elements; body copy is plain.
- **Accessibility is in the definition of done.** Keyboard paths for every
  control, text equivalents for every canvas, `prefers-reduced-motion`
  respected, axe clean on every route.

## Deploy

Static-first Next.js on Vercel at **https://prism.aamsdn.space**. Set
`NEXT_PUBLIC_SITE_URL` in the Vercel project environment so canonical URLs,
sitemap and OG metadata point at the live domain. `main` deploys automatically;
after local changes, push and Vercel rebuilds.
