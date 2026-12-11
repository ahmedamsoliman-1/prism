/**
 * The exhibit registry: the single source of truth for what Prism contains.
 *
 * Pure data — no React, no DOM. The landing page, the index, the sitemap, the
 * OG endpoint and the e2e route list all derive from this list, so adding a
 * chapter is one entry, not six edits.
 *
 * Tests assert the invariants: unique slugs, no links to unshipped routes,
 * every `related` slug exists, and every live exhibit has a full contract.
 */

export type ExhibitAccent =
  | "rgb"
  | "rsa"
  | "bytes"
  | "evidence"
  | "signals"
  | "structure"
  | "chance";

export type ExhibitSeries =
  | "Bytes"
  | "Secrets"
  | "Evidence"
  | "Signals"
  | "Structure"
  | "Chance";

/** "starter" fits in a sitting; "deep" wants a second read. */
export type ExhibitDifficulty = "starter" | "deep";

/** Which generated artwork the card and OG image use. */
export type ExhibitMotif =
  | "channels"
  | "clock"
  | "byte"
  | "grid"
  | "wave"
  | "plane"
  | "histogram"
  | "line"
  | "curve"
  | "tree"
  | "lattice";

/** "in-build" chapters must never expose an href — no dead links. */
export type ExhibitStatus = "in-build" | "live";

export interface Exhibit {
  /** Flat, semantic slug: /rgb, /rsa — the searchable words. */
  slug: string;
  /** Display order on the landing page, zero-padded. */
  index: string;
  /** Short code for the subject, shown as a mono label. */
  kicker: string;
  title: string;
  summary: string;
  /** SEO description; a sentence longer than the card summary. */
  description: string;
  /** Chapter-header lead, one sentence. */
  lead: string;
  status: ExhibitStatus;
  /** Live route, or null while the chapter is in build. */
  href: string | null;
  accent: ExhibitAccent;
  /** Editorial grouping. Never a URL segment. */
  series: ExhibitSeries;
  /** Human reading time, e.g. "10–15 min". */
  time: string;
  difficulty: ExhibitDifficulty;
  /** One or two sibling slugs, for the exit's "keep going". */
  related: readonly string[];
  /** Which artwork to draw on cards and OG images. */
  motif: ExhibitMotif;
  /** One-line subject note, shown in the card footer. */
  meta: string;
  /** Ship order, shown honestly on the card. */
  ships: string;
  /** The three lines the exit beat leaves behind. */
  takeaways: readonly [string, string, string];
}

export const exhibits: readonly Exhibit[] = [
  {
    slug: "rgb",
    index: "01",
    kicker: "RGB",
    title: "The Spectrum",
    summary:
      "A colour is three bytes and a curve. Why #808080 isn't the middle of your screen, and why your CSS fades look muddy.",
    description:
      "RGB, taken apart: three bytes, additive light, and the gamma curve your screen hides from you.",
    lead: "A colour code looks like a magic string. It is three numbers and a curve — and both are worth seeing with your hands.",
    status: "live",
    href: "/rgb",
    accent: "rgb",
    series: "Bytes",
    time: "10–15 min",
    difficulty: "starter",
    related: ["float", "utf8"],
    motif: "channels",
    meta: "Bytes & light",
    ships: "Live now",
    takeaways: [
      "A colour is three numbers.",
      "Light adds; ink subtracts.",
      "Your screen bends those numbers with a curve to match your eye.",
    ],
  },
  {
    slug: "rsa",
    index: "02",
    kicker: "RSA",
    title: "The Lock",
    summary:
      "Three numbers keep your bank session alive. This one is about the clock they live on — and the one-way street that makes it hold.",
    description:
      "RSA, taken apart: clock arithmetic, a one-way street, and the absence of a fast reverse.",
    lead: "A padlock you have never opened is doing arithmetic for you. This chapter takes the lock apart until the trick is ordinary.",
    status: "live",
    href: "/rsa",
    accent: "rsa",
    series: "Secrets",
    time: "15–20 min",
    difficulty: "deep",
    related: ["exchange", "hamming"],
    motif: "clock",
    meta: "Clock arithmetic",
    ships: "Live now",
    takeaways: [
      "Modular arithmetic is a clock.",
      "Multiplication on that clock is a one-way street.",
      "Security is the absence of a fast reverse.",
    ],
  },
  {
    slug: "float",
    index: "03",
    kicker: "FLOAT",
    title: "The Gap",
    summary:
      "0.1 + 0.2 is not 0.3. The gap is not a bug — it is the price of packing infinite numbers into 64 bits.",
    description:
      "Floating point, taken apart: why 0.1 + 0.2 misses, and why precision is relative to the number you are holding.",
    lead: "The number line has gaps. They are tiny near zero and huge far away — and every decimal you type lands between them.",
    status: "live",
    href: "/float",
    accent: "bytes",
    series: "Bytes",
    time: "10–15 min",
    difficulty: "starter",
    related: ["utf8", "twos-complement"],
    motif: "line",
    meta: "Relative precision",
    ships: "Live now",
    takeaways: [
      "A double is a binary fraction, not a decimal one.",
      "The gap between numbers grows with the number.",
      "Money is counted in cents, never in floats.",
    ],
  },
  {
    slug: "utf8",
    index: "04",
    kicker: "UTF-8",
    title: "One Emoji, Four Bytes",
    summary:
      "An emoji costs four bytes and no two characters share a starting byte. Type one and watch the encoding explain itself.",
    description:
      "UTF-8, taken apart: variable-width encoding, continuation bytes, and a format you can re-synchronise after a dropped byte.",
    lead: "Text is bytes. UTF-8 is the rule that turns one into the other without a lookup table and without losing your place.",
    status: "live",
    href: "/utf8",
    accent: "bytes",
    series: "Bytes",
    time: "10–15 min",
    difficulty: "starter",
    related: ["float", "hamming"],
    motif: "byte",
    meta: "UTF-8",
    ships: "Live now",
    takeaways: [
      "Unicode assigns a number; UTF-8 decides its bytes.",
      "The first byte announces its length.",
      "Continuation bytes start with 10 — that is the sync signal.",
    ],
  },
  {
    slug: "twos-complement",
    index: "05",
    kicker: "INT8",
    title: "All Ones Is Minus One",
    summary:
      "All ones is minus one. Subtraction is addition that wraps, and overflow is not a bug — it is the format.",
    description:
      "Two's complement, taken apart: an 8-bit adder, signed wraparound, and why the CPU only needs one add instruction.",
    lead: "Eight bits can hold 256 things. Half of them are negative, and the arithmetic still just adds.",
    status: "live",
    href: "/twos-complement",
    accent: "bytes",
    series: "Bytes",
    time: "8–12 min",
    difficulty: "starter",
    related: ["float", "utf8"],
    motif: "byte",
    meta: "Two's complement",
    ships: "Live now",
    takeaways: [
      "Negation is invert and add one.",
      "Subtraction is addition with a wrapped negative.",
      "Signed overflow is the format doing exactly what it says.",
    ],
  },
  {
    slug: "hash",
    index: "06",
    kicker: "SHA-256",
    title: "The Avalanche",
    summary:
      "Flip one input bit and half the output changes. A hash is a fingerprint, not a secret.",
    description:
      "SHA-256, taken apart: avalanche, collision resistance, and why a digest is not encryption.",
    lead: "A hash squeezes any input into a fixed fingerprint. The trick is that changing one bit changes half the fingerprint.",
    status: "live",
    href: "/hash",
    accent: "evidence",
    series: "Evidence",
    time: "10–15 min",
    difficulty: "deep",
    related: ["bayes", "hamming"],
    motif: "grid",
    meta: "SHA-256",
    ships: "Live now",
    takeaways: [
      "A digest is a fixed-size fingerprint.",
      "Avalanche makes small edits unrecognisable.",
      "Hashing is not encryption; collision resistance is the security.",
    ],
  },
  {
    slug: "bayes",
    index: "07",
    kicker: "BAYES",
    title: "The Test That Lies",
    summary:
      "A 99% accurate test for a rare disease mostly finds healthy people. Base rates, not lies.",
    description:
      "Bayes' theorem, taken apart: base rates, false positives, and what a positive test really means.",
    lead: "A test result is evidence, not a verdict. How much it should move your belief depends on what you believed first.",
    status: "live",
    href: "/bayes",
    accent: "evidence",
    series: "Evidence",
    time: "10–15 min",
    difficulty: "starter",
    related: ["hash", "bell"],
    motif: "grid",
    meta: "Conditional probability",
    ships: "Live now",
    takeaways: [
      "Evidence updates a prior; it does not replace it.",
      "Rare conditions make false positives dominate.",
      "Natural frequencies beat percentages for intuition.",
    ],
  },
  {
    slug: "exchange",
    index: "08",
    kicker: "DH",
    title: "Agreeing in Public",
    summary:
      "Two strangers agree on a secret in public. The one-way street is the same one RSA stands on.",
    description:
      "Diffie–Hellman, taken apart: public numbers, private exponents, and a shared secret an eavesdropper cannot compute.",
    lead: "Two people who have never met can agree on a secret while shouting across a public room.",
    status: "live",
    href: "/exchange",
    accent: "rsa",
    series: "Secrets",
    time: "12–15 min",
    difficulty: "deep",
    related: ["rsa", "hamming"],
    motif: "clock",
    meta: "Diffie–Hellman",
    ships: "Live now",
    takeaways: [
      "Public numbers can build a private agreement.",
      "Each side keeps an exponent the room never sees.",
      "Without authentication, a stranger can stand in the middle.",
    ],
  },
  {
    slug: "hamming",
    index: "09",
    kicker: "HAMMING",
    title: "One Flipped Bit",
    summary:
      "Check bits encode the address of an error, so you can fix it instead of just noticing it.",
    description:
      "Hamming codes, taken apart: parity bits as a binary address, single-bit correction, and double-bit detection.",
    lead: "A message that can notice a flipped bit is useful. One that can point at it and repair it is magic.",
    status: "live",
    href: "/hamming",
    accent: "rsa",
    series: "Secrets",
    time: "12–15 min",
    difficulty: "deep",
    related: ["exchange", "hash"],
    motif: "grid",
    meta: "Error correction",
    ships: "Live now",
    takeaways: [
      "Parity bits are bits of the error's address.",
      "A syndrome names the position to flip back.",
      "One extra bit distinguishes one error from two.",
    ],
  },
  {
    slug: "fourier",
    index: "10",
    kicker: "FOURIER",
    title: "The Square Wave",
    summary:
      "Every signal is a sum of sines. Time and frequency are two views of one thing.",
    description:
      "Fourier series, taken apart: harmonics, the spectrum, and the ringing at every sharp edge.",
    lead: "A square wave looks nothing like a sine. Add enough sines and the difference disappears — almost.",
    status: "live",
    href: "/fourier",
    accent: "signals",
    series: "Signals",
    time: "15–20 min",
    difficulty: "deep",
    related: ["jpeg", "matrix"],
    motif: "wave",
    meta: "Fourier series",
    ships: "Live now",
    takeaways: [
      "Sharp edges need high frequencies.",
      "The spectrum is the recipe, not a different signal.",
      "Truncating the recipe always rings near a jump.",
    ],
  },
  {
    slug: "jpeg",
    index: "11",
    kicker: "JPEG",
    title: "Your Photos Are Frequencies",
    summary:
      "JPEG is Fourier on 8×8 blocks. Quality is how many frequencies you agree to throw away.",
    description:
      "JPEG, taken apart: the DCT on 8×8 blocks, quantization, and why low quality looks blocky.",
    lead: "A photo is a grid of numbers. JPEG turns each small block into frequencies, then throws most of them away.",
    status: "live",
    href: "/jpeg",
    accent: "signals",
    series: "Signals",
    time: "12–18 min",
    difficulty: "deep",
    related: ["fourier", "entropy"],
    motif: "wave",
    meta: "The DCT",
    ships: "Live now",
    takeaways: [
      "JPEG splits an image into 8×8 blocks.",
      "The DCT turns each block into frequencies.",
      "Quantization discards detail your eye is least likely to miss.",
    ],
  },
  {
    slug: "derivative",
    index: "12",
    kicker: "CALCULUS",
    title: "Zoom Until It's Straight",
    summary:
      "Zoom far enough and every smooth curve is straight. That is the whole trick of calculus.",
    description:
      "The derivative, taken apart: secants becoming tangents, local linearity, and why zooming is the definition.",
    lead: "Calculus is the art of pretending a curve is a line, locally — and being right.",
    status: "live",
    href: "/derivative",
    accent: "structure",
    series: "Structure",
    time: "12–15 min",
    difficulty: "starter",
    related: ["matrix", "bell"],
    motif: "curve",
    meta: "Local linearity",
    ships: "Live now",
    takeaways: [
      "A derivative is a slope you reach by shrinking a gap.",
      "Smooth functions look linear when zoomed enough.",
      "The tangent is the best line through one point.",
    ],
  },
  {
    slug: "matrix",
    index: "13",
    kicker: "MATRIX",
    title: "A Matrix Is a Machine",
    summary:
      "A matrix is just where the basis vectors land. CSS transforms are linear maps you already ship.",
    description:
      "Linear maps, taken apart: basis vectors, determinants, and the six numbers inside a CSS transform.",
    lead: "A matrix is a compact instruction for moving every point in the plane at once.",
    status: "live",
    href: "/matrix",
    accent: "structure",
    series: "Structure",
    time: "12–15 min",
    difficulty: "deep",
    related: ["derivative", "fourier"],
    motif: "plane",
    meta: "Linear maps",
    ships: "Live now",
    takeaways: [
      "A linear map is fixed by two basis vectors.",
      "The determinant is the area scale factor.",
      "A CSS matrix() is the same map in six numbers.",
    ],
  },
  {
    slug: "bell",
    index: "14",
    kicker: "CLT",
    title: "The Bell From Nowhere",
    summary:
      "Roll dice and the sums pile into a bell. Averages become normal whatever the input.",
    description:
      "The central limit theorem, taken apart: convolutions, histograms, and why averages forget their inputs.",
    lead: "The bell curve shows up everywhere because averages forget their inputs.",
    status: "live",
    href: "/bell",
    accent: "chance",
    series: "Chance",
    time: "10–15 min",
    difficulty: "starter",
    related: ["entropy", "bayes"],
    motif: "histogram",
    meta: "Central limit",
    ships: "Live now",
    takeaways: [
      "Sums of independent noise pile up around a mean.",
      "The shape converges to a bell, not the input.",
      "Spread shrinks with the square root of the count.",
    ],
  },
  {
    slug: "entropy",
    index: "15",
    kicker: "ENTROPY",
    title: "The Shape of Compression",
    summary:
      "Compression is prediction. Entropy is the floor no compressor can beat.",
    description:
      "Entropy and Huffman coding, taken apart: surprise, code lengths, and the theoretical floor of compression.",
    lead: "A file can shrink because it was predictable. The floor is set by how surprising it really was.",
    status: "live",
    href: "/entropy",
    accent: "chance",
    series: "Chance",
    time: "12–18 min",
    difficulty: "deep",
    related: ["random", "jpeg"],
    motif: "tree",
    meta: "Information theory",
    ships: "Live now",
    takeaways: [
      "Entropy measures average surprise in bits.",
      "Frequent symbols get short codes, rare ones long.",
      "No lossless compressor can beat the entropy floor.",
    ],
  },
  {
    slug: "random",
    index: "16",
    kicker: "PRNG",
    title: "Random Is a Recipe",
    summary:
      "Randomness is a process, not a property. A seed is a promise to repeat it.",
    description:
      "Pseudo-random generators, taken apart: seeds, determinism, lattice structure, and when a PRNG is not enough.",
    lead: "A seeded generator is a very long recipe. Given the seed, every number is already decided.",
    status: "live",
    href: "/random",
    accent: "chance",
    series: "Chance",
    time: "10–15 min",
    difficulty: "starter",
    related: ["entropy", "hash"],
    motif: "lattice",
    meta: "PRNGs",
    ships: "Live now",
    takeaways: [
      "A PRNG is deterministic by design.",
      "The seed is the whole state's promise.",
      "Statistical randomness is not cryptographic security.",
    ],
  },
  {
    slug: "bloom",
    index: "17",
    kicker: "BLOOM",
    title: "The False Positive",
    summary:
      "A Bloom filter answers “probably” with a handful of bits. It never says no when the answer is yes — and sometimes says yes when it should not.",
    description:
      "Bloom filters, taken apart: bit arrays, several hashes, and the false-positive rate you trade for memory.",
    lead: "A few bits can tell you that something is definitely absent — or probably present. The probability is the product you are buying.",
    status: "live",
    href: "/bloom",
    accent: "evidence",
    series: "Evidence",
    time: "10–15 min",
    difficulty: "deep",
    related: ["hash", "bayes"],
    motif: "grid",
    meta: "Probabilistic sets",
    ships: "Live now",
    takeaways: [
      "A Bloom filter has no false negatives.",
      "More bits and more hashes lower the false-positive rate.",
      "You cannot delete from a plain Bloom filter.",
    ],
  },
  {
    slug: "consistent-hashing",
    index: "18",
    kicker: "RING",
    title: "The Minimal Move",
    summary:
      "Adding a server should move one server's worth of keys, not all of them. A hash ring makes that true.",
    description:
      "Consistent hashing, taken apart: the ring, virtual nodes, and the fraction of keys that move when the cluster changes.",
    lead: "In a distributed cache, a resize should be a small migration, not a stampede. The ring is the trick.",
    status: "live",
    href: "/consistent-hashing",
    accent: "structure",
    series: "Structure",
    time: "12–18 min",
    difficulty: "deep",
    related: ["matrix", "derivative"],
    motif: "lattice",
    meta: "Hash rings",
    ships: "Live now",
    takeaways: [
      "A ring maps keys and nodes to the same circle.",
      "Adding one node moves only that node's share.",
      "Virtual nodes even out the load.",
    ],
  },
  {
    slug: "time-zones",
    index: "19",
    kicker: "TIME",
    title: "The Calendar Is an API",
    summary:
      "An offset is not a fact about the sun; it is a rule someone can change. Time zones are political data with a version number.",
    description:
      "Time zones, taken apart: UTC offsets, the date line, DST, and why hard-coded offsets are a production bug.",
    lead: "The same instant has different clocks, and sometimes different dates. The rules are data, and the data changes.",
    status: "live",
    href: "/time-zones",
    accent: "structure",
    series: "Structure",
    time: "8–12 min",
    difficulty: "starter",
    related: ["matrix", "derivative"],
    motif: "clock",
    meta: "UTC offsets",
    ships: "Live now",
    takeaways: [
      "Store instants in UTC; format at the edge.",
      "Offsets are not all whole hours.",
      "Time-zone rules are versioned political data.",
    ],
  },
  {
    slug: "compression",
    index: "20",
    kicker: "LZW",
    title: "The Repeated String",
    summary:
      "Compression is a dictionary built while you read. Repeated strings pay for themselves, and random data does not.",
    description:
      "LZW compression, taken apart: a growing dictionary, codes, and why repetition is the thing being exploited.",
    lead: "A compressor is a bet that the next symbol is predictable. LZW wins that bet by remembering what it has already seen.",
    status: "live",
    href: "/compression",
    accent: "chance",
    series: "Chance",
    time: "10–15 min",
    difficulty: "starter",
    related: ["entropy", "random"],
    motif: "tree",
    meta: "LZW",
    ships: "Live now",
    takeaways: [
      "LZW learns a dictionary as it encodes.",
      "Long repeats become single codes.",
      "Incompressible data can grow.",
    ],
  },
] as const;

/** Only chapters with a real route. Used by sitemap, nav and e2e. */
export const liveExhibits: readonly Exhibit[] = exhibits.filter(
  (exhibit) => exhibit.status === "live" && exhibit.href !== null,
);

export function getExhibit(slug: string): Exhibit | undefined {
  return exhibits.find((exhibit) => exhibit.slug === slug);
}

/** The next live exhibit in registry order, wrapping at the end. */
export function nextExhibit(slug: string): Exhibit | undefined {
  const index = liveExhibits.findIndex((exhibit) => exhibit.slug === slug);
  if (index === -1 || liveExhibits.length < 2) return undefined;
  return liveExhibits[(index + 1) % liveExhibits.length];
}

/** Series in editorial order, with their live members. */
export const seriesOrder: readonly ExhibitSeries[] = [
  "Bytes",
  "Secrets",
  "Evidence",
  "Signals",
  "Structure",
  "Chance",
];

export function exhibitsBySeries(series: ExhibitSeries): readonly Exhibit[] {
  return liveExhibits.filter((exhibit) => exhibit.series === series);
}
