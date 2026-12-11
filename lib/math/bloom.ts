/**
 * Bloom filters. Pure, no React.
 *
 * A Bloom filter is a bit array plus k hash functions. Inserting an item sets
 * k bits; querying checks the same k bits. It never has a false negative for an
 * inserted item, and it sometimes has a false positive for one that was not.
 */

export interface Bloom {
  bits: readonly number[];
  size: number;
  hashes: number;
}

function fnv1a(text: string, seed: number): number {
  let hash = (0x811c9dc5 ^ seed) >>> 0;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** k independent-enough bit positions for one value. */
export function hashIndices(
  value: string,
  size: number,
  hashes: number,
): number[] {
  const m = Math.max(1, Math.trunc(size));
  const k = Math.max(1, Math.trunc(hashes));
  const h1 = fnv1a(value, 0);
  const h2 = fnv1a(value, 0x9e3779b9) | 1;

  return Array.from({ length: k }, (_, i) => {
    const mixed = (h1 + Math.imul(i, h2)) >>> 0;
    return mixed % m;
  });
}

export function emptyBloom(size = 64, hashes = 3): Bloom {
  const m = Math.max(1, Math.trunc(size));
  const k = Math.max(1, Math.trunc(hashes));
  return { bits: new Array<number>(m).fill(0), size: m, hashes: k };
}

export function fromItems(
  items: readonly string[],
  size = 64,
  hashes = 3,
): Bloom {
  return items.reduce<Bloom>(
    (filter, item) => add(filter, item),
    emptyBloom(size, hashes),
  );
}

/** Immutable insert: returns a new filter. */
export function add(filter: Bloom, value: string): Bloom {
  const indices = hashIndices(value, filter.size, filter.hashes);
  const bits = [...filter.bits];
  for (const index of indices) bits[index] = 1;
  return { ...filter, bits };
}

export function addMany(filter: Bloom, values: readonly string[]): Bloom {
  return values.reduce<Bloom>((next, value) => add(next, value), filter);
}

/** True means "possibly present"; false means "definitely absent". */
export function has(filter: Bloom, value: string): boolean {
  return hashIndices(value, filter.size, filter.hashes).every(
    (index) => filter.bits[index] === 1,
  );
}

export function setBits(filter: Bloom): number {
  return filter.bits.reduce((total, bit) => total + (bit ? 1 : 0), 0);
}

export function fillRatio(filter: Bloom): number {
  return filter.size === 0 ? 0 : setBits(filter) / filter.size;
}

/**
 * (1 − e^(−kn/m))^k — the standard approximation for a filter with n inserted
 * items, m bits and k hashes.
 */
export function falsePositiveRate(
  inserted: number,
  size: number,
  hashes: number,
): number {
  const m = Math.max(1, Math.trunc(size));
  const k = Math.max(1, Math.trunc(hashes));
  const n = Math.max(0, inserted);
  return (1 - Math.exp((-k * n) / m)) ** k;
}

/** Optimal k for a target fill, round to at least one. */
export function optimalHashes(size: number, inserted: number): number {
  const m = Math.max(1, Math.trunc(size));
  const n = Math.max(1, inserted);
  return Math.max(1, Math.round((m / n) * Math.LN2));
}

/** The number of bits you need for a target false-positive rate. */
export function bitsForRate(
  inserted: number,
  falsePositive: number,
): number {
  const n = Math.max(1, inserted);
  const p = Math.min(0.999999, Math.max(1e-9, falsePositive));
  return Math.ceil((-n * Math.log(p)) / Math.LN2 ** 2);
}

/** "3 of 64 bits set (4.7%)". */
export function fillLabel(filter: Bloom): string {
  return `${setBits(filter)} of ${filter.size} bits set (${(
    fillRatio(filter) * 100
  ).toFixed(1)}%)`;
}
