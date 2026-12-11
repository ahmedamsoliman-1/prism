/**
 * One self-check per exhibit. Editorial content, no tracking, never graded.
 *
 * Kept out of the registry so the registry stays about navigation and
 * metadata; a test asserts every live chapter has one.
 */

export interface QuizQuestion {
  question: string;
  /** Three or four options; exactly one is correct. */
  options: readonly string[];
  /** Index into `options`. */
  answer: number;
  explanation: string;
}

export const quizzes: Readonly<Record<string, QuizQuestion>> = {
  rgb: {
    question: "Why does a black-to-white CSS gradient look darker in the middle?",
    options: [
      "CSS gradients are always linear",
      "sRGB blends encoded bytes, not physical light",
      "The screen drops every other frame",
    ],
    answer: 1,
    explanation:
      "The midpoint of #000 to #fff is #808080, which carries only about 21% of the light. Blend in linear light and the middle becomes #bcbcbc.",
  },
  rsa: {
    question: "What is the one-way street RSA relies on?",
    options: [
      "Multiplying two primes is hard",
      "Factoring a semiprime is hard",
      "Hashing a message is hard",
    ],
    answer: 1,
    explanation:
      "p × q is instant; recovering p and q from n is not. Everything else in RSA is arithmetic built around that asymmetry.",
  },
  float: {
    question: "Why is 0.1 + 0.2 not exactly 0.3?",
    options: [
      "0.1 has no finite binary representation, so the stored double is already approximate",
      "JavaScript rounds every sum to two decimals",
      "The CPU loses one bit on every addition",
    ],
    answer: 0,
    explanation:
      "A double is a 53-bit binary fraction. One tenth repeats forever in binary, so the machine stores the nearest double and adds those approximations.",
  },
  utf8: {
    question: "How does a UTF-8 decoder find the start of the next character?",
    options: [
      "It skips every byte beginning with 10 until the next lead byte",
      "It reads a length table stored in the file header",
      "It searches for a zero byte",
    ],
    answer: 0,
    explanation:
      "The first byte announces the length; continuation bytes always start with 10. That prefix is the self-synchronising signal.",
  },
  "twos-complement": {
    question: "What is −x in two's complement?",
    options: [
      "Set the sign bit and zero the rest",
      "Subtract one from the unsigned value",
      "Flip every bit and add one",
    ],
    answer: 2,
    explanation:
      "Invert all bits, then add one. The same adder then handles subtraction: a − b = a + (−b).",
  },
  hash: {
    question: "What does avalanche mean for a cryptographic hash?",
    options: [
      "The digest grows with the input",
      "The same input can produce two different digests",
      "One input bit changes about half the output bits",
    ],
    answer: 2,
    explanation:
      "A good hash has no visible relation between input and digest. Flip one input bit and roughly 128 of the 256 output bits change.",
  },
  bayes: {
    question: "Why can a 99% accurate test mostly find healthy people?",
    options: [
      "The test is wrong 99% of the time",
      "The condition is rare, so false positives outnumber true positives",
      "Sensitivity and specificity are the same number",
    ],
    answer: 1,
    explanation:
      "At a 1-in-1,000 prior, 100,000 people produce 99 true positives and 999 false ones. The base rate dominates the test's accuracy.",
  },
  exchange: {
    question: "What does Diffie–Hellman lack on its own?",
    options: [
      "Modular exponentiation",
      "A shared secret",
      "Authentication",
    ],
    answer: 2,
    explanation:
      "The exchange agrees on a secret with whoever is on the other end. Without signatures or certificates, that can be a man in the middle.",
  },
  hamming: {
    question: "What does the syndrome of a Hamming code encode?",
    options: [
      "The original message",
      "The binary address of the flipped bit",
      "Only whether the word is odd or even",
    ],
    answer: 1,
    explanation:
      "The parity bits are arranged so the XOR of the failing checks is the position of the error. One extra bit separates one error from two.",
  },
  fourier: {
    question: "What happens to a square wave as you add more harmonics?",
    options: [
      "It becomes a pure sine",
      "The overshoot disappears",
      "Edges sharpen, but ringing remains",
    ],
    answer: 2,
    explanation:
      "More harmonics narrow the transition and the Gibbs overshoot, but the overshoot near a jump does not vanish.",
  },
  jpeg: {
    question: "Where does JPEG actually lose information?",
    options: [
      "The DCT itself",
      "Quantizing the DCT coefficients",
      "Converting RGB to YCbCr",
    ],
    answer: 1,
    explanation:
      "The DCT is reversible. Dividing coefficients by a quantization table and rounding is the lossy step; quality chooses the table.",
  },
  derivative: {
    question: "What is a derivative?",
    options: [
      "The area under the curve",
      "The value of f at x",
      "The limit of a secant slope",
    ],
    answer: 2,
    explanation:
      "Move two points together and the secant settles into the tangent. The derivative is that limiting slope.",
  },
  matrix: {
    question: "What do the columns of a 2×2 matrix represent?",
    options: [
      "The eigenvalues",
      "The translation",
      "Where the basis vectors land",
    ],
    answer: 2,
    explanation:
      "The first column is the image of (1, 0); the second is the image of (0, 1). Linearity determines every other point.",
  },
  bell: {
    question: "Why do sums of dice look normal?",
    options: [
      "Dice are normally distributed",
      "Sums of independent noise converge to a bell",
      "Every histogram is forced to be symmetric",
    ],
    answer: 1,
    explanation:
      "The central limit theorem: standardized sums approach a normal distribution regardless of the input's shape, provided the variance is finite.",
  },
  entropy: {
    question: "What is entropy a floor for?",
    options: [
      "The number of distinct symbols",
      "The compressed size regardless of the model",
      "The average bits per symbol for a given model",
    ],
    answer: 2,
    explanation:
      "Entropy depends on the model. A better model — one that uses context — lowers the floor and allows more compression.",
  },
  bloom: {
    question: "What can a Bloom filter never do?",
    options: [
      "Return a false negative for an inserted item",
      "Return a false positive",
      "Use more than one hash function",
    ],
    answer: 0,
    explanation:
      "Every inserted item sets its bits, so a membership query always finds them. The uncertainty runs the other way: a query can say present when it is not.",
  },
  "consistent-hashing": {
    question: "What happens when one node is added to a consistent hash ring?",
    options: [
      "Almost every key moves",
      "Only the new node's share of keys moves",
      "No key ever moves",
    ],
    answer: 1,
    explanation:
      "The new node takes over one arc of the ring. With N nodes, adding one moves roughly 1/(N+1) of the keys — not all of them.",
  },
  "time-zones": {
    question: "What should you store for a future event?",
    options: [
      "The local wall-clock time only",
      "A UTC instant plus the zone rules",
      "The current offset as a constant",
    ],
    answer: 1,
    explanation:
      "Offsets change with DST and politics. Store the instant in UTC and the IANA zone id, then format with the current rules at the edge.",
  },
  compression: {
    question: "What does LZW learn while it encodes?",
    options: [
      "A dictionary of repeated sequences",
      "The entropy of the alphabet",
      "A fixed Huffman tree",
    ],
    answer: 0,
    explanation:
      "LZW builds a dictionary as it reads. Repeated strings become single codes, which is why repetition is the thing being compressed.",
  },
  random: {
    question: "What does a seed guarantee?",
    options: [
      "True randomness",
      "A different sequence on every machine",
      "The same sequence every time",
    ],
    answer: 2,
    explanation:
      "A PRNG is a deterministic recipe. Same seed, same sequence. That is useful for tests and simulations, and unsafe for secrets.",
  },
};
