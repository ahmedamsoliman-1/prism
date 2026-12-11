/**
 * Hamming codes with SECDED (single-error correction, double-error detection).
 * Pure, no React.
 *
 * Code positions are numbered from 1. Positions that are powers of two are
 * parity bits; every other position carries a data bit. The syndrome (the XOR
 * of the positions with a 1) is the binary address of a flipped bit.
 *
 * The default data width is 16 bits, so five parity bits cover positions
 * 1..21 and one overall parity bit makes 22 — enough to correct one error and
 * detect two.
 */

/** Smallest m such that 2^m ≥ dataBits + m + 1. */
export function parityCount(dataBits: number): number {
  const bits = Math.max(1, Math.trunc(dataBits));
  let m = 0;
  while (2 ** m < bits + m + 1) m += 1;
  return m;
}

/** Code length before the overall parity bit. */
export function codeLength(dataBits: number): number {
  return Math.max(1, Math.trunc(dataBits)) + parityCount(dataBits);
}

/** Code length with SECDED's extra overall parity bit. */
export function secdedLength(dataBits: number): number {
  return codeLength(dataBits) + 1;
}

function isPowerOfTwo(value: number): boolean {
  return value > 0 && (value & (value - 1)) === 0;
}

/** Data positions in ascending order. */
export function dataPositions(dataBits: number): number[] {
  const total = codeLength(dataBits);
  return Array.from({ length: total }, (_, i) => i + 1).filter(
    (position) => !isPowerOfTwo(position),
  );
}

/** Parity positions in ascending order. */
export function parityPositions(dataBits: number): number[] {
  return Array.from({ length: parityCount(dataBits) }, (_, i) => 2 ** i);
}

function xorSetPositions(
  code: readonly number[],
  total: number,
  include?: number,
): number {
  let parity = 0;
  for (let position = 1; position <= total; position += 1) {
    if (include !== undefined && (position & include) === 0) continue;
    if ((code[position - 1] ?? 0) & 1) parity ^= position;
  }
  return parity;
}

/**
 * Encode data bits (MSB-first, length dataBits) into a SECDED code word.
 * The returned array is position order: index 0 is position 1.
 */
export function encode(
  data: readonly number[],
  dataBits: number,
  withOverall = true,
): number[] {
  const bits = Math.max(1, Math.trunc(dataBits));
  const total = codeLength(bits);
  const code = new Array<number>(withOverall ? total + 1 : total).fill(0);
  const positions = dataPositions(bits);

  for (let i = 0; i < bits; i += 1) {
    const position = positions[i];
    if (position !== undefined) code[position - 1] = (data[i] ?? 0) & 1;
  }

  for (const parity of parityPositions(bits)) {
    let value = 0;
    for (let position = 1; position <= total; position += 1) {
      if ((position & parity) === 0) continue;
      if (position === parity) continue;
      value ^= code[position - 1] ?? 0;
    }
    code[parity - 1] = value;
  }

  if (withOverall) {
    let overall = 0;
    for (let position = 1; position <= total; position += 1) {
      overall ^= code[position - 1] ?? 0;
    }
    code[total] = overall;
  }

  return code;
}

export interface DecodeResult {
  /** Data bits after any correction, MSB-first. */
  data: number[];
  /** The corrected full code word. */
  corrected: number[];
  /** 1-based position of a corrected error, or null when clean. */
  errorPosition: number | null;
  /** True when two errors are present; do not trust the data. */
  uncorrectable: boolean;
  /** The raw XOR address of the flipped bit, 0 when clean. */
  syndrome: number;
  /** Overall parity check passed. */
  parityOk: boolean;
  /** Number of corrections applied (0 or 1). */
  corrections: number;
}

/** Decode a SECDED word, correcting one error or flagging two. */
export function decode(
  input: readonly number[],
  dataBits: number,
  withOverall = true,
): DecodeResult {
  const bits = Math.max(1, Math.trunc(dataBits));
  const total = codeLength(bits);
  const length = withOverall ? total + 1 : total;
  const code = Array.from({ length }, (_, i) => (input[i] ?? 0) & 1);
  const syndrome = xorSetPositions(code, total, undefined);

  let overallParity = 0;
  for (let position = 1; position <= total; position += 1) {
    overallParity ^= code[position - 1] ?? 0;
  }
  const overallBit = code[total] ?? 0;
  const parityOk = !withOverall || (overallParity ^ overallBit) === 0;

  let errorPosition: number | null = null;
  let uncorrectable = false;

  if (withOverall) {
    if (syndrome !== 0 && !parityOk) {
      errorPosition = syndrome <= total ? syndrome : null;
      if (errorPosition === null) uncorrectable = true;
    } else if (syndrome === 0 && !parityOk) {
      errorPosition = total + 1;
    } else if (syndrome !== 0 && parityOk) {
      uncorrectable = true;
    }
  } else if (syndrome !== 0) {
    errorPosition = syndrome <= total ? syndrome : null;
    if (errorPosition === null) uncorrectable = true;
  }

  if (errorPosition !== null) {
    code[errorPosition - 1] = (code[errorPosition - 1] ?? 0) ^ 1;
  }

  const positions = dataPositions(bits);
  const data = positions.slice(0, bits).map((position) => code[position - 1] ?? 0);

  return {
    data,
    corrected: code,
    errorPosition,
    uncorrectable,
    syndrome,
    parityOk,
    corrections: errorPosition === null ? 0 : 1,
  };
}

/** Flip one position (1-based) in a code word. */
export function flipPosition(
  code: readonly number[],
  position: number,
): number[] {
  const copy = [...code];
  const index = Math.max(1, Math.min(copy.length, Math.trunc(position))) - 1;
  copy[index] = (copy[index] ?? 0) ^ 1;
  return copy;
}

/** Flip two positions; use for the double-error failure beat. */
export function flipPositions(
  code: readonly number[],
  first: number,
  second: number,
): number[] {
  return flipPosition(flipPosition(code, first), second);
}

/** "1011 0011" — grouped for reading. */
export function formatBits(bits: readonly number[], group = 8): string {
  const text = bits.join("");
  const groups: string[] = [];
  for (let i = 0; i < text.length; i += group) {
    groups.push(text.slice(i, i + group));
  }
  return groups.join(" ");
}

/** Convert 16 data bits (MSB-first) to an unsigned integer. */
export function bitsToWord(bits: readonly number[]): number {
  return bits.reduce((value, bit) => (value << 1) | (bit & 1), 0) >>> 0;
}

/** Convert an unsigned integer to `width` bits, MSB-first. */
export function wordToBits(word: number, width = 16): number[] {
  return Array.from({ length: width }, (_, i) => {
    const shift = width - 1 - i;
    return (Math.trunc(word) >> shift) & 1;
  });
}

/** Human name for a code position: "p1", "d5", or "overall". */
export function positionLabel(position: number, dataBits: number): string {
  if (position === secdedLength(dataBits)) return "overall";
  if (isPowerOfTwo(position)) return `p${Math.log2(position) + 1}`;
  const dataIndex = dataPositions(dataBits).indexOf(position);
  return `d${dataIndex + 1}`;
}
