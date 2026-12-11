# Prism

**See why it works.** Interactive exhibits that make hidden math visible.

Prism takes the things you use every day — a float that will not add up, the
emoji in your message, the padlock in your browser bar, the hex code in your
CSS — and lets you take them apart with your hands. Not what they are.
*Why they work.*

**Live at [prism.aamsdn.space](https://prism.aamsdn.space).**

![Prism landing page](public/screenshots/landing-desktop.png)

## The exhibits

Twenty standalone chapters across six editorial series. Slugs stay flat and
semantic; series never appear in the URL.

| Series | Exhibits |
|---|---|
| **Bytes** | `/rgb` **The Spectrum** · `/float` **The Gap** · `/utf8` **One Emoji, Four Bytes** · `/twos-complement` **All Ones Is Minus One** |
| **Secrets** | `/rsa` **The Lock** · `/exchange` **Agreeing in Public** · `/hamming` **One Flipped Bit** |
| **Evidence** | `/hash` **The Avalanche** · `/bayes` **The Test That Lies** · `/bloom` **The False Positive** |
| **Signals** | `/fourier` **The Square Wave** · `/jpeg` **Your Photos Are Frequencies** |
| **Structure** | `/derivative` **Zoom Until It's Straight** · `/matrix` **A Matrix Is a Machine** · `/consistent-hashing` **The Minimal Move** · `/time-zones` **The Calendar Is an API** |
| **Chance** | `/bell` **The Bell From Nowhere** · `/entropy` **The Shape of Compression** · `/compression` **The Repeated String** · `/random` **Random Is a Recipe** |

Each is one long page following the same beat rhythm: cold open → intuition →
mechanism → the math → the reveal → how it fails → sandbox → exit. Every
control writes to the URL, so any scene is a shareable link. The index at
`/exhibits` filters by series, depth and reading time; `/search` searches every
chapter and note. Each exit has one self-check quiz. `?embed=1` strips the site
chrome, and **Print / napkin** produces a light print version.

![The Gap — floating point, with the number line's gaps visible](public/screenshots/float-desktop.png)

![The Avalanche — one input bit changes half the digest](public/screenshots/hash-desktop.png)

![The Square Wave — harmonics in time and frequency](public/screenshots/fourier-desktop.png)

![The Test That Lies — natural frequencies on a 100×100 population grid](public/screenshots/bayes-reveal-desktop.png)

<p align="center">
  <img src="public/screenshots/rgb-mobile.png" alt="The Spectrum at 390px" width="320" />
</p>

Also: `/about`, and two side notes —
[φ(n) for a semiprime](https://prism.aamsdn.space/notes/totient) and
[the sRGB transfer function](https://prism.aamsdn.space/notes/gamma).

## The platform

The registry (`lib/exhibits.ts`) is the only source of truth. It carries each
chapter's title, summary, SEO description, lead, accent, series, reading time,
difficulty, related slugs, motif and exit takeaways. The landing grid, the
`/exhibits` index, `sitemap.xml`, the next-exhibit links, the OG cards and the
Playwright route list all derive from it.

One parameterised OG endpoint (`/og?slug=…`) renders every exhibit card from
the registry; the generated artwork follows the motif, not a bespoke file per
route. KaTeX CSS is imported by the `Equation` component, so the landing and
`/about` never pay for math typesetting. Every live route gets one `Quiz`, a
`LearningResource` JSON-LD record, and a place in the registry-driven sitemap
and Playwright route list.

## Stack

- Next.js 15 (App Router) · React 19 · TypeScript strict
- Tailwind v4 + CSS custom-property tokens (`styles/tokens.css`)
- Zustand per exhibit + URL sync · Motion · KaTeX · Radix (Slider)
- Canvas 2D — no WebGL
- Vitest (**286 unit tests**, including fuzz/property checks) · Playwright + axe
  (**145 checks** passed, 27 skipped, 390/1440)

Planned and deliberately absent: accounts, a backend, tracking, video,
progress dashboards, an AI tutor.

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
| `pnpm test:e2e` | Playwright — smoke, beat counts, URL filters, embed, quiz, 390/1440 layout, axe |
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
  layout.tsx            fonts, theme, grain, nav
  page.tsx              curated landing
  exhibits/             filterable index (series, depth, time)
  search/               client-side search over exhibits + notes
  notes/                notes index + [slug] (SSG)
  <slug>/               one shell per exhibit (server) + client exhibit
  og/route.tsx          parameterised OG card endpoint
  opengraph-image.tsx   root card
  sitemap.ts robots.ts  SEO plumbing
components/
  kit/                  Stage, Slider, BitGrid, StepThrough, Equation,
                        Clock, Wall, Segmented, Swatch
  exhibits/             shared blocks, ExhibitShell, ExitBeat, ui
                        one directory per exhibit: params, store, Exhibit
  kit/                  Stage, Slider, BitGrid, StepThrough, Equation,
                        Clock, Wall, Segmented, Swatch, Quiz
  layout/               Wordmark, Nav, Footer, ChapterHeader, BeatLabel,
                        PrintButton, EmbedMode
  search/               SearchIndex
  seo/                  JsonLd
  landing/              HeroVisual, ExhibitCard, MotifMark
  og/                   ExhibitOG
lib/
  math/                 21 pure, tested modules:
                        color, mod, rsa, float, utf8, twos, hash, bayes,
                        exchange, hamming, fourier, dct, calculus, matrix,
                        bell, entropy, random, bloom, consistent, timezone, lzw
  scene-store.tsx       generic URL-bound Zustand store factory
  url-state.ts          query ⇄ state (pure)
  use-url-sync.ts       client writer (replaceState, debounced)
  metadata.ts           shared exhibit metadata + OG image URL
  exhibits.ts           the registry
  notes.ts site.ts utils.ts
styles/tokens.css       colour, type, space, motion, one accent pair per series
tests/                  unit (vitest) + e2e/ (playwright)
```

## Conventions that matter

- **No dead links.** The registry only exposes an `href` once a chapter ships;
  a test enforces it, and every live route is generated into the e2e suite.
- **Every number is computed.** Prose values come from `lib/math` functions
  that have tests. No magic numbers in copy.
- **The URL is the state.** Sliders, toggles, steps and sandbox all round-trip
  through the query string.
- **One new primitive per exhibit.** Reuse the Kit before adding to it; `<Stage>`
  is the only canvas host and one RAF loop per page.
- **No SVG blur filters on hero-size art.** A `feGaussianBlur` once cost 2.6 s
  of blocking time; wide faint strokes look the same and cost nothing.
- **Glow is earned.** Neon only on interactive elements; body copy is plain.
- **Accessibility is in the definition of done.** Keyboard paths for every
  control, text equivalents for every canvas, `prefers-reduced-motion` and
  `prefers-contrast` respected, axe clean on every route.
- **Scale honesty.** Toy numbers say what they are not: 6-digit keys, 1-in-1000
  disease, 8×8 block, 22-bit codeword.

## Verification

- `pnpm test` — 286 unit tests across 26 files, including fuzz/property checks
  for UTF-8, LZW, Hamming (all 65,536 words), DCT and Bloom.
- `pnpm typecheck`, `pnpm lint` — clean.
- `pnpm build` — 20 live exhibit routes; first load 241–254 kB per exhibit
  (budget ≤ 260 kB), landing 106 kB, search 117 kB.
- `pnpm test:e2e` — 145 passed, 27 skipped (axe runs once per route).
- Lighthouse (mobile, prod build) on landing, search, the index and sampled
  chapters across every series: 100 performance / 100 accessibility / 100 best
  practices.
- GitHub Actions runs unit, typecheck, lint, build, Playwright + axe, and a
  Lighthouse job against the production build.

## Deploy

CI lives in `.github/workflows/ci.yml`: unit, typecheck, lint, build, Chromium
Playwright + axe, screenshot artifacts, and Lighthouse.

Static-first Next.js on Vercel at **https://prism.aamsdn.space**. Set
`NEXT_PUBLIC_SITE_URL` in the Vercel project environment so canonical URLs,
sitemap and OG metadata point at the live domain. `main` deploys automatically;
after local changes, push and Vercel rebuilds.
