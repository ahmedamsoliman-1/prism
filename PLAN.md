# Prism — Build Plan

**See why it works.**

Prism is a small, beautiful, interactive platform that explains math by letting you *touch* it. Not a course library. Not a wiki. A set of hand-built "exhibits" — each one takes a piece of math you've used a hundred times without understanding, and lets you take it apart with your hands.

First two exhibits: **RSA** (the encryption that protects everything, understood as clock arithmetic and a one-way street) and **RGB** (the color codes in your CSS, understood as three bytes and a gamma curve).

---

## 1. What Prism is

| | |
|---|---|
| **One-liner** | Interactive exhibits that make hidden math visible. |
| **Audience** | Developers and technical people who use these things daily but never saw the machinery. You, two years ago. |
| **Promise** | Every exhibit answers *why it works*, not *what it is*. You leave able to re-derive it on a napkin. |
| **Format** | One page per concept. Long-scroll, no login, no video, no paywall. |
| **Tone** | Confident, plain, a little playful. Never condescending, never academic. |

### Non-goals (v1)

Naming these protects the project more than any feature list:

- **No accounts, no backend, no database.** Static site, all math runs in the browser.
- **No video, no "courses", no progress tracking.** An exhibit is something you finish in 10–15 minutes.
- **No AI chat tutor.** Tempting, and it would eat the whole budget.
- **No WebGL unless 2D genuinely can't do it.** 90% of good math visuals are canvas 2D plus taste.
- **No "learn math from scratch" curriculum.** Exhibits are standalone. No prerequisites between them.
- **No mobile compromise.** Mobile is a first-class layout, not a shrunken desktop.

---

## 2. Design principles

**Pedagogy**

1. **Show before tell.** Every exhibit opens with something moving or draggable, before a single equation appears.
2. **Every number is touchable.** If the page states a value, a control nearby can change it and the prose updates with it.
3. **The math is never hidden.** After the intuition, the actual equations appear — not as decoration, but as a summary of what you just did with your hands.
4. **No dead ends.** The last beat is never "thanks for reading" — it's a sandbox or an invitation to break something.
5. **Honesty about scale.** Toy numbers get a visible callout: *this is a 6-digit RSA key; real ones are 617 digits and this exact demo would be broken in milliseconds.*

**Visual**

6. **Dark, quiet canvas. Light is the subject.** Near-black background so that color, glow, and geometry *are* the content.
7. **Glow is earned.** Neon only on interactive, focusable elements. Body copy is high-contrast, zero glow.
8. **Motion means something.** Every animation encodes a change in state (a number becoming another number, a beam bending). Nothing decorative, nothing longer than 400ms except deliberate "watch it happen" playback.
9. **Numbers get a monospace face.** Digits align in columns; sliders feel like instruments.
10. **One accent per exhibit.** RSA is cyan-to-violet; RGB *is* the spectrum. Same skeleton, different light.

**Visual identity**

- Wordmark: a thin triangle refracting a single beam into three divergent beams. Works at 16px.
- Palette: `--bg #05060A`, `--panel rgba(255,255,255,0.03)`, `--line rgba(255,255,255,0.08)`, text `#E8EAF0` / muted `#8A90A2`. Accents per exhibit, never global.
- Type: Geist Sans for prose, Geist Mono for every numeral, every hex, every key.
- Surfaces: 1px hairline borders, `backdrop-blur`, a faint dot-grid background that fades at the edges.
- Texture: subtle film grain at 2–3% opacity — it's what separates "sleek" from "flat template".

---

## 3. The chapter anatomy

This is the unit of the whole product. Every exhibit follows the same eight beats. Same rhythm every time means the seventh exhibit costs a third of what the first one did.

| # | Beat | Job | Interactive? |
|---|---|---|---|
| 1 | **Cold open** | A hook with zero math. Provoke curiosity or mild alarm. | Sometimes — one draggable thing |
| 2 | **Intuition** | A toy model that behaves like the real thing. | Yes — the "aha" seed |
| 3 | **Mechanism** | Build it yourself, step by step, with real numbers you choose. | Yes — the centerpiece |
| 4 | **The math** | Equations that summarize beats 2–3, each term annotated. | Hover-to-highlight terms |
| 5 | **The reveal** | The thing that makes it click. Usually: *why it's hard to break*. | Yes — one dramatic visual |
| 6 | **How it fails** | Edge cases, real-world padding, historical breaks. Builds trust. | Optional |
| 7 | **Sandbox** | Free play. Nothing told, everything available. | Yes — fully open |
| 8 | **Exit** | Three one-line takeaways + link to the next exhibit. | No |

**Chapter contract** — a chapter isn't done unless it has:

- ≥ 4 interactive elements, ≥ 1 of which is genuinely open-ended
- every displayed value derived from a shared, unit-tested function (no magic numbers in prose)
- URL state for every control, so any configuration is a shareable link
- a "how this fails in the real world" section
- keyboard-operable everything, and a text fallback for every canvas

---

## 4. Information architecture

```
/                    Landing: one live hero visual, the two exhibits
/rsa                 Exhibit: The Lock
/rgb                 Exhibit: The Spectrum
/about               Who, why, how it's built (a page of its own; people share these)
/notes/:slug         Short side-notes linked from exhibits (e.g. /notes/totient)
```

Flat, semantic slugs (`/rsa`, not `/chapters/the-lock`) — they're the searchable words, and future exhibits (`/fourier`, `/floating-point`) slot in without a taxonomy.

**URL is the state store.** Every slider, toggle and step lives in the query string:

```
/rgb?r=255&g=119&b=0&mode=linear
/rsa?p=61&q=53&e=17&msg=1
```

Refresh restores the scene. Copy-paste sends someone the exact moment you're looking at. This is cheap to build and is the single most "product-y" feature on the list.

---

## 5. Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js 15 (App Router), React 19, TypeScript strict** | RSC for content, client islands for interactives. Static-first. |
| Styling | **Tailwind v4 + CSS variables** | Tokens drive theming; no runtime cost. |
| Primitives | **Radix UI** (via shadcn patterns), heavily restyled | Accessibility for sliders, tabs, dialogs is solved — don't hand-roll it. |
| Motion | **Motion** (framer-motion successor) | Springs for drags, layout animation for step transitions, `useReducedMotion` built in. |
| Math type | **KaTeX** | Fast, SSR-friendly, no font FOUT like MathJax. |
| Graphics | **Canvas 2D** wrapped in one `<Stage>` primitive | Full control, small bundle. `three` only if a concept truly needs 3D. |
| State | **Zustand** per exhibit + **URL sync** middleware | Local, disposable, no global store sprawl. |
| Fonts | Geist Sans / Geist Mono via `next/font` | Self-hosted, zero layout shift. |
| Tests | **Vitest** (math), **Playwright** (smoke + a11y) | The math must be provably right. |
| CI/CD | GitHub Actions → **Vercel** | Preview URL per PR. |
| Package manager | **pnpm**, Node 24 (LTS) | Fast, strict. |

**Content format decision: TSX, not MDX.** Prose lives in typed `<P>`, `<Lead>`, `<Note>` blocks inside the chapter component. MDX looks attractive until every third paragraph needs a live component wired to shared state — then you're fighting the format. A typed block DSL gives the same authoring feel with real type safety and zero build gymnastics. Recorded here so it isn't re-litigated.

---

## 6. The Prism Kit (shared primitives)

The exhibits are the product. The Kit is the *asset*. Build these once, well, and each new exhibit is mostly writing and choreography.

| Primitive | Behavior |
|---|---|
| `<Stage>` | Canvas host: DPR scaling, resize observer, single RAF loop, pauses off-screen, honors reduced motion. |
| `<StepThrough>` | Step player: prev/next, play/pause, scrub, keyboard arrows. The backbone of every "watch it happen". |
| `<Slider>` | Labeled numeric control, live unit formatting, URL-bound, big touch targets. |
| `<Equation>` | KaTeX render with named terms that can be highlighted from outside (hover a slider → its term glows). |
| `<EquationSteps>` | A stack of equations where changed terms animate between steps. This is the signature component. |
| `<Clock>` | Modular arithmetic wheel: shows `m^n mod N` as walking around a dial. The RSA intuition engine. |
| `<BitGrid>` | Row of 8/16 bit toggles ↔ integer ↔ hex ↔ binary, all three views live. |
| `<Swatch>` / `<ColorChip>` | Color display with hex, rgb(), and luminance readouts. |
| `<Wall>` | A scale visual for "how hard is this to break" — log axis, annotated. |
| `<Quiz>` | One question, immediate feedback, explanation. Never graded, never tracked. |
| `<Note>` | Callout variants: insight, warning, *never do this in production*. |
| `<Sandbox>` | Open-ended play area: full control surface, no prose, reset button. |

---

## 7. Exhibit 1 — The Lock (RSA)

**The arc:** encryption looks like magic → it's just clock arithmetic → the magic is a one-way street → the one-way street is multiplication that's easy forward and brutal backward → *that's* the whole trick.

| Beat | What happens | What you touch |
|---|---|---|
| **Cold open** | "Right now, three invisible numbers are keeping your bank session alive." A padlock that won't open. | Click the lock — nothing happens. That's the point. |
| **Intuition** | A clock with 12 marks. Multiply past 12 and you wrap around. | Drag the dial; watch `7 × 5 = 11` on a 12-hour clock. |
| **Mechanism** | Key generation, live. Pick `p` and `q` from a list → `n`, `φ(n)`, `e`, `d` appear and are all recomputed with your numbers. | Dropdowns for `p`, `q`; slider for `e`. |
| **Mechanism II** | Encrypt one character. Watch `m^e mod n` walk around the clock to ciphertext `c`, then `c^d mod n` walk back. | Step buttons. Then a toggle: *"use the wrong private key"* → the character comes out as garbage. |
| **The math** | The four equations: `n = pq`, `φ = (p−1)(q−1)`, `e·d ≡ 1 (mod φ)`, `c = m^e mod n`. Each term highlighted as you replay the beat above. | Hover any term to replay its moment. |
| **The reveal** | **The one-way street.** Multiply `p × q` — instant. Given only `n`, find `p` and `q` — that's the whole security model. | A `<Wall>` chart: factoring time vs. digit count, log scale. Drag `n`'s size and watch the wall rise. |
| **How it fails** | Real RSA needs OAEP padding; textbook RSA is deterministic and leaks; small keys fall to brute force in-browser (show it, in 200ms). | "Break my 6-digit key" button — runs real trial division, finishes before the animation does. |
| **Sandbox** | Free play: any `p`, `q`, message, key. Live encrypt/decrypt both directions. | Everything. |
| **Exit** | *Modular arithmetic is a clock. Multiplication is a one-way street on that clock. Security is the absence of a fast reverse.* | → next exhibit |

**Math checklist (must be correct, must be tested):** modular exponentiation by square-and-multiply, extended Euclid for `d`, `φ(n)` for semiprimes, and a deliberate guard: the app never generates keys large enough to be mistaken for secure.

---

## 8. Exhibit 2 — The Spectrum (RGB)

**The arc:** a color code looks like a magic hex string → it's three bytes → a byte is eight switches → mixing light is addition → and then the twist: your screen lies to you about brightness, and that's a curve, not a bug.

| Beat | What happens | What you touch |
|---|---|---|
| **Cold open** | `#FF7700` sitting there like a secret code. "This is a number. Three numbers, actually." | Hover it — it splits into `R 255  G 119  B 0`. |
| **Intuition** | One channel: eight switches → 0–255 → a brightness dial. Flip bits, watch the value and the glow. | `<BitGrid>`, one channel first. |
| **Mechanism** | Three channels stacked. Add them and light appears. 256³ = 16,777,216. | Three sliders → live swatch + hex readout, fully URL-shareable. |
| **The math** | `#RRGGBB` in base 16; `255 = 11111111`; `r·2¹⁶ + g·2⁸ + b`. | Step through: binary → hex → decimal for your current color. |
| **The reveal** | **Additive vs. subtractive.** Projected light adds to white; ink subtracts to black. Same three numbers, opposite behavior. Overlapping circles, draggable intensities. | Drag three discs on black, then on white paper. |
| **How it fails** | **The gamma curve.** Slide from black to white: the visual midpoint is *not* `#808080`. Naive blending in sRGB makes gradients muddy — this is why your CSS fades look dirty. Toggle linear vs sRGB blending on the same gradient. | One toggle, two gradients, instantly different. |
| **Perception** | `#00FF00` is much brighter than `#0000FF` at the same "value," because your eye weights channels `0.2126 / 0.7152 / 0.0722`. | Sort a palette by perceived brightness by hand, then watch the formula do it. |
| **Real use** | Contrast ratio calculator: `(Y₁+0.05)/(Y₂+0.05)` with WCAG AA/AAA pass-fail. Copy-ready CSS/`rgb()`/`hsl()` output. | Pick a pair, see the score, see it fail. |
| **Sandbox** | Free palette play. | Everything. |
| **Exit** | *A color is three numbers. Light adds. Your screen bends those numbers with a curve to match your eye.* | → next exhibit |

**Math checklist:** sRGB transfer function both directions, WCAG relative luminance, contrast ratio, hex ↔ RGB ↔ binary conversions — all in one tested module shared by every component.

---

## 9. Repository structure

```
prism/
├─ app/
│  ├─ layout.tsx            fonts, theme, grain, nav
│  ├─ page.tsx              landing
│  ├─ rsa/page.tsx          exhibit shell (server) + <RsaExhibit/> (client)
│  ├─ rgb/page.tsx
│  ├─ notes/[slug]/page.tsx
│  ├─ about/page.tsx
│  └─ opengraph-image.tsx   generated OG cards per route
├─ components/
│  ├─ kit/                  Stage, StepThrough, Slider, Equation, Clock, BitGrid…
│  ├─ exhibits/
│  │  ├─ rsa/               one file per beat + keys.ts, crypto.ts
│  │  └─ rgb/               one file per beat + color.ts
│  └─ layout/               Nav, Footer, ChapterHeader, BeatLabel
├─ lib/
│  ├─ math/                 rsa.ts, mod.ts, color.ts, luminance.ts  ← 100% unit tested
│  ├─ url-state.ts          query-string ⇄ store sync
│  └─ utils.ts
├─ styles/
│  └─ tokens.css            color, spacing, motion, type scale
├─ tests/
│  ├─ math.test.ts
│  └─ e2e/*.spec.ts
└─ PLAN.md
```

Rule: **`lib/math` knows nothing about React.** Every number on screen comes from there, and there is a test for it.

---

## 10. Definition of done (per exhibit)

- [ ] All eight beats present; ≥ 4 interactives
- [ ] Every value traceable to a tested function in `lib/math`
- [ ] Full keyboard pass (tab order, arrows on sliders, enter to advance steps)
- [ ] `prefers-reduced-motion` respected: no autoplay, motion becomes instant state change
- [ ] Every canvas has an accessible text/table equivalent (`aria-live` for computed values)
- [ ] Reads cleanly at 390px wide and 1440px wide
- [ ] URL state round-trips on refresh
- [ ] No layout shift on load; fonts self-hosted
- [ ] Lighthouse ≥ 95 for performance, accessibility, best practices
- [ ] OG image renders with the exhibit's own visual
- [ ] Prose read aloud by a human once, out loud, and edited

---

## 11. Roadmap

**M0 — Foundation** *(1 session)*
`create-next-app` (TS, Tailwind, App Router, pnpm) → tokens.css → layout, nav, grain → landing skeleton → deployed to Vercel on day one.
*Done when:* a URL exists that a friend can open on their phone.

**M1 — Kit v1 + The Spectrum, end to end** *(3–4 sessions)*
Build `Stage`, `Slider`, `StepThrough`, `BitGrid`, `Equation`. Ship `/rgb` complete, all eight beats.
*Done when:* `/rgb` passes the DoD and you'd send it to someone unprompted.

**M2 — The Lock** *(3–4 sessions)*
`Clock`, `Wall`, plus `lib/math/rsa.ts` with tests before any UI. Then the eight beats.
*Done when:* you can hand someone the link and they can explain RSA back to you.

**M3 — Polish & launch** *(1–2 sessions)*
OG images, sitemap, `/about`, the notes pages, real-device pass, a11y audit, README with screenshots.
*Done when:* it's on your CV and in your bio.

**M4+ — The slate** *(the full board is §14)*
Waves of two exhibits at a time, alternating cheap-and-useful with big-and-beautiful.
Start with **Bytes** — `/float` and `/utf8`: the highest daily reach, the least new
Kit, and proof that the platform is not only about canvas scenes.

Why this order: **RGB before RSA.** Color gives instant visual reward with little math, which is the fastest way to validate the Kit and the design language. RSA is the harder chapter and the better showcase — build it second, ship it as the headline.

---

## 12. Risks and decisions

| Risk | Mitigation |
|---|---|
| **Scope creep into "a platform"** | The chapter contract is the cap. No features that aren't a beat. |
| **Math errors in a teaching product** | `lib/math` is pure and tested; prose values are computed, never typed. |
| **"Futuristic" fights readability** | Glow only on interactive elements; body copy is plain high-contrast. Design review rule. |
| **Canvas accessibility** | Every visual ships with a numeric/table equivalent and `aria-live` readouts. Non-negotiable in DoD. |
| **Performance drift from heavy motion** | One RAF loop per page (in `<Stage>`), pause off-screen, no layout animation in long lists. |
| **Abandonment after chapter 1** | M1 ends with a deployed chapter, not a half-built framework. Always have something shippable. |

**Environment note:** this machine's `PATH` resolves `node` to an **x86_64 build under Rosetta** (`/usr/local/bin/node`), shadowing the arm64 nvm installs. All install/build commands should run with Node 24 from nvm (`~/.nvm/versions/node/v24.*/bin`) or the PATH fixed, otherwise native deps and build times suffer.

---

## 13. First three moves

1. **Scaffold and deploy.** `create-next-app` → tokens → landing shell → Vercel. A live URL in session one.
2. **Build `Stage` + `Slider` + `BitGrid`, then the `/rgb` cold open.** Prove the feel on one beat before committing to eight.
3. **Write `lib/math/color.ts` with tests** — hex, binary, luminance, contrast — before the color chapter leans on it.

The point of this order: taste gets validated before volume, and there's always a working link.

---

## 14. The exhibit slate

The first two exhibits proved the Kit, the anatomy, and the visual language. They
are the template, not the product. What follows is the board of concepts that fit
Prism, chosen so that each new exhibit adds **at most one** Kit primitive and one
new kind of touch.

### 14.1 What makes a Prism exhibit

Before a concept earns a chapter, it has to pass five tests:

1. **Daily reach.** You touched it today without seeing it — a float, a hash, a
   test result, a JPEG.
2. **A hidden mechanism with a reveal.** Not "what it is" but *why it works*:
   the one-way street, the curve, the base rate. If the aha fits in one sentence,
   it's a chapter.
3. **Touchable.** At least four controls, one of them genuinely open-ended. If
   the concept can only be watched, it is a video, and Prism does not make videos.
4. **Honest failure.** The real world breaks it in teachable ways: floats in
   money, unauth'd Diffie–Hellman, Gibbs ringing, base-rate neglect.
5. **Re-derivable.** The exit leaves you able to sketch the mechanism on a
   napkin. No prerequisites between chapters.

If a concept fails (2), it becomes a **note**, not an exhibit. If it fails (3),
it becomes a still figure in another exhibit.

### 14.2 The board

Effort is in sessions (1.5–3 each at the current Kit maturity). Payoff is
"how often a developer would send this link".

| # | Slug | Working title | The object you touch | The reveal | New Kit | Effort |
|---|---|---|---|---|---|---|
| 1 | `/float` | **The Gap** | `0.1 + 0.2` and a number line that snaps | Precision is relative — the gaps grow with the number; `0.1` has no exact binary form | `NumberLine` (BitGrid field mode) | M |
| 2 | `/utf8` | **One Emoji, Four Bytes** | type a character, see its bytes | UTF-8 is self-synchronizing: any byte tells you where a character starts | `ByteStream` (BitGrid reuse) | S–M |
| 3 | `/hash` | **The Avalanche** | flip one input bit, watch the digest | A hash is a fingerprint, not a secret; security is *collision resistance* | `AvalancheGrid` | M |
| 4 | `/bayes` | **The Test That Lies** | a 100×100 grid of people reshading | Base rates dominate: a 99% test on a rare condition mostly finds healthy people | `PopulationGrid` | M |
| 5 | `/exchange` | **Agreeing in Public** | two strangers shout numbers across a room | Diffie–Hellman is the same one-way street as RSA, pointed at agreement instead of secrecy | `ExchangeDiagram` (Clock reuse) | M |
| 6 | `/hamming` | **One Flipped Bit** | a smudged QR code and a 16-bit word | Check bits encode the *address* of the error, so you can fix it, not just notice it | `ParityGrid` (BitGrid reuse) | M |
| 7 | `/fourier` | **The Square Wave** | add harmonics to a wave | Every signal is a sum of sines; time and frequency are two views of the same thing | `Waveform` (time + spectrum) | L |
| 8 | `/entropy` | **The Shape of Compression** | a file shrinking | Compression is prediction; entropy is the floor | `Tree` | L |
| 9 | `/derivative` | **Zoom Until It's Straight** | a curve at 10×, 100×, 1000× | Functions are locally linear — that is the whole trick of calculus | `Plot` (zoom/pan) | M–L |
| 10 | `/matrix` | **A Matrix Is a Machine** | CSS `transform: matrix(...)` on a square | A linear map is just where the basis vectors land | `VectorPlane` | L |
| 11 | `/bell` | **The Bell From Nowhere** | dice sums piling into a histogram | Averages become normal regardless of the input — why the bell is everywhere | `Histogram` | M |
| 12 | `/twos-complement` | **All Ones Is Minus One** | an 8-bit adder wrapping past 255 | Subtraction is addition that wraps; overflow is not a bug, it is the format | `Adder` (BitGrid reuse) | S |
| — | `/jpeg` | **Your Photos Are Frequencies** | an 8×8 block, blocky at low quality | JPEG is Fourier on blocks; quality is how many frequencies you throw away | `Waveform` reuse | L |
| — | `/random` | **Random Is a Recipe** | a seeded PRNG's output lattice | Randomness is a process, not a property; a seed is a promise | `Lattice` | M |

Bench (good, but need a sharper reveal): Euler's formula as pure beauty,
consistent hashing for distributed systems, time zones and leap seconds as
"the calendar is an API", quaternions for rotations.

### 14.3 Waves

Sequencing alternates a cheap, high-reach pair with a big, beautiful bet. Every
wave ends with something shippable, and every wave leaves the Kit stronger.

| Wave | Exhibits | Why this order |
|---|---|---|
| **Bytes** | `/float`, `/utf8` (+ `/twos-complement` later) | Maximum daily reach, minimum new Kit. Proves the platform is not only pretty pictures. A natural "Numbers" series for developers. |
| **Evidence** | `/hash`, `/bayes` | Two new interaction grammars — bit avalanche and population grids — with completely different looks. Same skeleton, different light. |
| **Secrets, completed** | `/exchange`, `/hamming` | `/exchange` reuses Clock and finishes the crypto arc; `/hamming` is the reliability counterpart. The "Secrets" series becomes a set of three. |
| **Signals** | `/fourier` → `/jpeg` | The biggest visual bet. Fourier unlocks the waveform/spectrum primitives; JPEG is the payoff chapter that depends on it. |
| **Structure** | `/derivative`, `/matrix` | Foundations of the "why it works" genre: local linearity and linear maps. New Plot and VectorPlane primitives. |
| **Chance & compression** | `/bell`, `/entropy`, `/random` | The long tail: statistical intuition and information theory, with the Kit already mature. |

Series names (Bytes, Secrets, Evidence, Signals, Structure, Chance) are
**editorial only**. URLs stay flat and semantic; no taxonomy in the IA.

### 14.4 Per-exhibit contract additions

The eight-beat anatomy and §10 DoD still apply. The slate adds:

- **One new primitive, maximum.** If an exhibit wants two, one of them is a note
  or a still figure.
- **A scale-honesty callout.** Every toy model says what it is not: 6-digit keys,
  a 1-in-1000 disease, an 8×8 block. Same rule as RSA's toy numbers.
- **A failure beat that names the real-world fix** — OAEP, linear blending,
  authentication, error-correcting codes, base-rate-aware testing.
- **A `related` link** to one sibling in its series (not a strict linear path).

---

## 15. The platform at scale

Two exhibits fit in a nav. Twelve do not. These are the changes that keep the
platform a platform as the slate grows.

### 15.1 The registry becomes the only source of truth

Extend `lib/exhibits.ts` with:

- `series`: editorial grouping ("Bytes", "Secrets", …)
- `time`: "10–15 min"
- `difficulty`: "starter" | "deep"
- `related`: one or two slugs
- `motif`: which OG/landing artwork to use

Then derive, instead of hand-listing:

- the landing grid and "start here" path
- `sitemap.xml` (currently hardcodes routes)
- the Playwright route list (smoke, axe, overflow)
- "next exhibit" at the end of each chapter

### 15.2 Information architecture

- **Keep slugs flat.** `/float`, `/bayes`, `/fourier` — the searchable words.
- **Add `/exhibits`** once there are more than four: a filterable index (by
  series, time, depth), while the landing stays curated.
- **Nav** stops listing individual exhibits. It becomes `Exhibits · Notes · About`
  plus the wordmark. Exhibit shortcuts move into the index.
- **`/notes` index** — the derivations, filterable by exhibit. Notes are where
  proof lives so beats stay tight.

### 15.3 The Kit policy

- `<Stage>` remains the **only** canvas host: one RAF loop per page, pause
  off-screen, reduced motion respected.
- One new primitive per exhibit. If a second exhibit needs it, it moves into
  `components/kit/` and gets a test page in a future sandbox.
- **No SVG blur filters on hero-size art.** Learned the hard way: a
  `feGaussianBlur` glow cost 2.6 s of blocking time and dropped Lighthouse
  performance to 71. Wide faint strokes look the same and cost nothing.
- **KaTeX stays scoped.** Move `katex.min.css` out of the root layout into the
  exhibit layouts/beats that need it; the landing and `/about` should never pay
  for math typesetting.
- Each primitive ships with the same standards as a chapter: keyboard path,
  reduced-motion behaviour, text fallback.

### 15.4 Shareability and OG at scale

- One parameterised `ExhibitOG` component (eyebrow, title, subtitle, accent,
  motif) instead of a bespoke `opengraph-image.tsx` per route. Series motifs:
  prism beams (Prism), channel bars (Bytes/RGB), a dial (Secrets), an avalanche
  grid (Evidence), a waveform (Signals), a basis plane (Structure), a histogram
  (Chance).
- Keep generated cards, not screenshots: they never go stale and never need a
  browser in CI.

### 15.5 Quality gates per wave

- `lib/math` for the exhibit, tested **before** UI. No exceptions.
- Registry-driven e2e: every live exhibit gets smoke, URL round-trip, 390/1440
  overflow, and axe — automatically, because it is in the registry.
- Lighthouse 100 performance / 100 accessibility / 100 best practices on the
  landing and each exhibit; budget: ≤ 260 kB first load per chapter.
- Screenshots regenerated per wave; README keeps three: one landing, one bytes,
  one big-visual chapter.

### 15.6 What does not change

No accounts, no backend, no database. No video courses, no progress tracking.
No AI tutor. No WebGL where Canvas 2D will do. One long page per concept, finished
in a sitting, shareable by URL.
