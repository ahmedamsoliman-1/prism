/**
 * Bayes' theorem and natural frequencies. Pure, no React.
 *
 * prior      P(sick)
 * sensitivity P(positive | sick)
 * specificity P(negative | healthy)
 * posterior   P(sick | positive)
 *
 * The counter-intuitive part is not the formula; it is that a rare prior can
 * make most positives false even with an accurate test.
 */

export interface BayesInputs {
  /** P(sick), 0–1. */
  prior: number;
  /** P(positive | sick), 0–1. */
  sensitivity: number;
  /** P(negative | healthy), 0–1. */
  specificity: number;
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function normalizeInputs(inputs: BayesInputs): BayesInputs {
  return {
    prior: clamp01(inputs.prior),
    sensitivity: clamp01(inputs.sensitivity),
    specificity: clamp01(inputs.specificity),
  };
}

/** P(positive) under the model. */
export function positiveRate(inputs: BayesInputs): number {
  const { prior, sensitivity, specificity } = normalizeInputs(inputs);
  return sensitivity * prior + (1 - specificity) * (1 - prior);
}

/** P(sick | positive): the number a positive test actually gives you. */
export function posterior(inputs: BayesInputs): number {
  const { prior, sensitivity } = normalizeInputs(inputs);
  const total = positiveRate(inputs);
  if (total === 0) return 0;
  return (sensitivity * prior) / total;
}

/** P(healthy | negative). */
export function negativePredictive(inputs: BayesInputs): number {
  const { prior, specificity } = normalizeInputs(inputs);
  const healthy = 1 - prior;
  const negativeTotal =
    (1 - sensitivityOf(inputs)) * prior + specificity * healthy;
  if (negativeTotal === 0) return 0;
  return (specificity * healthy) / negativeTotal;
}

function sensitivityOf(inputs: BayesInputs): number {
  return normalizeInputs(inputs).sensitivity;
}

export interface PopulationCounts {
  population: number;
  sick: number;
  healthy: number;
  truePositives: number;
  falseNegatives: number;
  falsePositives: number;
  trueNegatives: number;
  /** Exact positive predictive value, independent of rounding. */
  ppv: number;
}

/** Natural frequencies for a population. Counts are rounded for display. */
export function populationCounts(
  population: number,
  inputs: BayesInputs,
): PopulationCounts {
  const { prior, sensitivity, specificity } = normalizeInputs(inputs);
  const total = Math.max(0, Math.round(population));
  const sickExact = total * prior;
  const healthyExact = total - sickExact;
  const truePositives = sickExact * sensitivity;
  const falseNegatives = sickExact - truePositives;
  const falsePositives = healthyExact * (1 - specificity);
  const trueNegatives = healthyExact - falsePositives;
  const positives = truePositives + falsePositives;

  return {
    population: total,
    sick: Math.round(sickExact),
    healthy: Math.round(healthyExact),
    truePositives: Math.round(truePositives),
    falseNegatives: Math.round(falseNegatives),
    falsePositives: Math.round(falsePositives),
    trueNegatives: Math.round(trueNegatives),
    ppv: positives === 0 ? 0 : truePositives / positives,
  };
}

/** Prior odds, p / (1 − p). */
export function odds(prior: number): number {
  const p = clamp01(prior);
  if (p >= 1) return Number.POSITIVE_INFINITY;
  return p / (1 - p);
}

/** Positive likelihood ratio, sensitivity / (1 − specificity). */
export function likelihoodRatio(inputs: BayesInputs): number {
  const { sensitivity, specificity } = normalizeInputs(inputs);
  if (specificity >= 1) return Number.POSITIVE_INFINITY;
  return sensitivity / (1 - specificity);
}

/** Prior odds times the likelihood ratio — the same answer, in odds form. */
export function posteriorOdds(inputs: BayesInputs): number {
  return odds(inputs.prior) * likelihoodRatio(inputs);
}

/** Convert odds back to a probability. */
export function oddsToProbability(value: number): number {
  if (!Number.isFinite(value)) return 1;
  if (value <= 0) return 0;
  return value / (1 + value);
}

/**
 * Update the prior with `count` independent positive tests, one at a time.
 * The result is the posterior after the last test.
 */
export function repeatedPosterior(inputs: BayesInputs, count: number): number {
  const tests = Math.max(1, Math.trunc(count));
  let prior = normalizeInputs(inputs).prior;
  for (let i = 0; i < tests; i += 1) {
    prior = posterior({ ...inputs, prior });
  }
  return prior;
}

/** Share of positives that are false: 1 − PPV. */
export function falseDiscovery(inputs: BayesInputs): number {
  return 1 - posterior(inputs);
}

/** "9.0%" with one decimal, for prose. */
export function formatPercent(value: number, digits = 1): string {
  if (!Number.isFinite(value)) return "—";
  return `${(clamp01(value) * 100).toFixed(digits)}%`;
}

/** Natural-frequency sentence for the reveal. */
export function frequencySentence(
  population: number,
  inputs: BayesInputs,
): string {
  const counts = populationCounts(population, inputs);
  return `${counts.truePositives} truly sick among ${counts.truePositives + counts.falsePositives} positives`;
}
