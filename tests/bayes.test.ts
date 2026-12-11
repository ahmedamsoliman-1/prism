import { describe, expect, it } from "vitest";
import {
  falseDiscovery,
  formatPercent,
  frequencySentence,
  likelihoodRatio,
  negativePredictive,
  odds,
  oddsToProbability,
  populationCounts,
  positiveRate,
  posterior,
  repeatedPosterior,
  posteriorOdds,
} from "@/lib/math/bayes";

const RARE = { prior: 0.001, sensitivity: 0.99, specificity: 0.99 };

describe("posterior", () => {
  it("mostly finds healthy people when the condition is rare", () => {
    expect(posterior(RARE)).toBeCloseTo(0.0901639344, 9);
  });

  it("is exactly half at a 1% prior with symmetric errors", () => {
    expect(
      posterior({ prior: 0.01, sensitivity: 0.99, specificity: 0.99 }),
    ).toBeCloseTo(0.5, 12);
  });

  it("agrees with the odds form", () => {
    const inputs = { prior: 0.2, sensitivity: 0.9, specificity: 0.95 };
    expect(posterior(inputs)).toBeCloseTo(
      oddsToProbability(posteriorOdds(inputs)),
      12,
    );
  });

  it("returns zero when nothing can be positive", () => {
    expect(
      posterior({ prior: 0, sensitivity: 0.99, specificity: 0.99 }),
    ).toBe(0);
    expect(
      posterior({ prior: 0.1, sensitivity: 0, specificity: 0.99 }),
    ).toBe(0);
  });

  it("clamps nonsense inputs", () => {
    expect(
      posterior({ prior: -1, sensitivity: 2, specificity: -5 }),
    ).toBe(0);
  });
});

describe("natural frequencies", () => {
  it("counts the 100,000-person grid", () => {
    const counts = populationCounts(100_000, RARE);
    expect(counts.sick).toBe(100);
    expect(counts.healthy).toBe(99_900);
    expect(counts.truePositives).toBe(99);
    expect(counts.falsePositives).toBe(999);
    expect(counts.trueNegatives).toBe(98_901);
    expect(counts.ppv).toBeCloseTo(99 / 1098, 12);
  });

  it("states the sentence the grid shows", () => {
    expect(frequencySentence(100_000, RARE)).toBe(
      "99 truly sick among 1098 positives",
    );
  });

  it("computes the positive rate", () => {
    expect(positiveRate(RARE)).toBeCloseTo(0.01098, 12);
  });

  it("computes a high negative predictive value", () => {
    expect(negativePredictive(RARE)).toBeGreaterThan(0.9998);
  });
});

describe("repeated tests", () => {
  it("updates the prior with each independent positive", () => {
    expect(repeatedPosterior(RARE, 1)).toBeCloseTo(posterior(RARE), 12);
    expect(repeatedPosterior(RARE, 2)).toBeCloseTo(0.907, 3);
    expect(repeatedPosterior(RARE, 3)).toBeGreaterThan(0.98);
  });
});

describe("odds form", () => {
  it("converts prior odds and likelihood ratio", () => {
    expect(odds(0.5)).toBe(1);
    expect(likelihoodRatio(RARE)).toBeCloseTo(99, 12);
    expect(oddsToProbability(1)).toBe(0.5);
    expect(posteriorOdds(RARE)).toBeCloseTo(
      odds(posterior(RARE)),
      9,
    );
  });

  it("reports false discovery", () => {
    expect(falseDiscovery(RARE)).toBeCloseTo(1 - 99 / 1098, 9);
  });

  it("formats percentages", () => {
    expect(formatPercent(0.0901639344)).toBe("9.0%");
    expect(formatPercent(1)).toBe("100.0%");
  });
});
