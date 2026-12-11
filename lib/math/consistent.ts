/**
 * Consistent hashing on a ring. Pure, no React.
 *
 * Nodes and keys are hashed onto the same circular space. A key belongs to the
 * first node at or after its position; virtual nodes give each physical node
 * many positions so the arcs are even.
 */

import { seedFromString } from "./random";

export interface RingPoint {
  /** 32-bit position on the ring. */
  position: number;
  node: string;
  /** Which virtual copy of the node this is. */
  replica: number;
}

/** FNV-1a, the same 32-bit hash used by the PRNG chapter. */
export function hashKey(value: string): number {
  return seedFromString(value);
}

export function buildRing(
  nodes: readonly string[],
  replicas = 40,
): RingPoint[] {
  const count = Math.max(1, Math.trunc(replicas));
  const points: RingPoint[] = [];

  for (const node of nodes) {
    for (let replica = 0; replica < count; replica += 1) {
      points.push({
        position: hashKey(`${node}#${replica}`),
        node,
        replica,
      });
    }
  }

  return points.sort(
    (a, b) => a.position - b.position || a.node.localeCompare(b.node),
  );
}

/** The node that owns a key: first point clockwise from the key's hash. */
export function ownerOf(
  ring: readonly RingPoint[],
  key: string,
): string | null {
  if (ring.length === 0) return null;
  const position = hashKey(key);
  let low = 0;
  let high = ring.length;

  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if ((ring[mid]?.position ?? 0) < position) low = mid + 1;
    else high = mid;
  }

  return ring[low % ring.length]?.node ?? null;
}

export function assignments(
  ring: readonly RingPoint[],
  keys: readonly string[],
): Record<string, string> {
  const result: Record<string, string> = {};
  for (const key of keys) {
    const owner = ownerOf(ring, key);
    if (owner !== null) result[key] = owner;
  }
  return result;
}

/** Keys whose owner changed between two maps. */
export function remappedKeys(
  before: Readonly<Record<string, string>>,
  after: Readonly<Record<string, string>>,
): string[] {
  return Object.keys(before).filter((key) => before[key] !== after[key]);
}

export function remapRatio(
  before: Readonly<Record<string, string>>,
  after: Readonly<Record<string, string>>,
): number {
  const keys = Object.keys(before);
  if (keys.length === 0) return 0;
  return remappedKeys(before, after).length / keys.length;
}

/** Expected share moved when one node joins an N-node cluster. */
export function expectedMove(nodes: number): number {
  return 1 / (Math.max(1, nodes) + 1);
}

/** Count keys per node, for the load bars. */
export function load(
  owners: Readonly<Record<string, string>>,
  nodes: readonly string[],
): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const node of nodes) counts[node] = 0;
  for (const node of Object.values(owners)) {
    counts[node] = (counts[node] ?? 0) + 1;
  }
  return counts;
}

/** A deterministic key set for the exhibit. */
export function sampleKeys(count: number): string[] {
  const n = Math.max(1, Math.trunc(count));
  return Array.from({ length: n }, (_, i) => `key:${i}`);
}
