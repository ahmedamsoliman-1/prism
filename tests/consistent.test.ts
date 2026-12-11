import { describe, expect, it } from "vitest";
import {
  assignments,
  buildRing,
  expectedMove,
  hashKey,
  load,
  ownerOf,
  remapRatio,
  remappedKeys,
  sampleKeys,
} from "@/lib/math/consistent";

const KEYS = sampleKeys(400);

describe("the ring", () => {
  it("is sorted and has replicas", () => {
    const ring = buildRing(["A", "B"], 10);
    expect(ring).toHaveLength(20);
    for (let i = 1; i < ring.length; i += 1) {
      expect((ring[i]?.position ?? 0)).toBeGreaterThanOrEqual(ring[i - 1]?.position ?? 0);
    }
  });

  it("hashes deterministically", () => {
    expect(hashKey("key:1")).toBe(hashKey("key:1"));
    expect(hashKey("key:1")).not.toBe(hashKey("key:2"));
  });

  it("returns null for an empty ring", () => {
    expect(ownerOf([], "key")).toBeNull();
  });

  it("assigns every key", () => {
    const ring = buildRing(["A", "B", "C"], 40);
    const owners = assignments(ring, KEYS);
    expect(Object.keys(owners)).toHaveLength(KEYS.length);
  });
});

describe("minimal movement", () => {
  it("moves only the new node's share when adding one", () => {
    const many = sampleKeys(1000);
    const before = assignments(buildRing(["A", "B", "C"], 100), many);
    const after = assignments(buildRing(["A", "B", "C", "D"], 100), many);
    const ratio = remapRatio(before, after);
    expect(ratio).toBeGreaterThan(0.1);
    expect(ratio).toBeLessThan(0.45);
    expect(expectedMove(3)).toBe(0.25);
  });

  it("moves exactly the removed node's keys", () => {
    const ring = buildRing(["A", "B", "C"], 40);
    const before = assignments(ring, KEYS);
    const withoutB = assignments(buildRing(["A", "C"], 40), KEYS);
    const moved = remappedKeys(before, withoutB);
    for (const key of moved) {
      expect(before[key]).toBe("B");
    }
    for (const key of Object.keys(before)) {
      if (before[key] !== "B") {
        expect(withoutB[key]).toBe(before[key]);
      }
    }
  });

  it("counts load per node", () => {
    const nodes = ["A", "B", "C"];
    const owners = assignments(buildRing(nodes, 40), KEYS);
    const counts = load(owners, nodes);
    expect(Object.values(counts).reduce((sum, value) => sum + value, 0)).toBe(KEYS.length);
  });
});
