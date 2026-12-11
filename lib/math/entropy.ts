/**
 * Shannon entropy and Huffman coding. Pure, no React.
 *
 * Entropy is the average surprise per symbol, in bits. Huffman codes give the
 * most frequent symbols the shortest codes; the expected code length lands
 * between entropy and entropy + 1, and no lossless compressor can beat the
 * floor.
 */

export interface SymbolCount {
  symbol: string;
  count: number;
}

export interface HuffmanNode {
  /** Present on leaves. */
  symbol?: string;
  weight: number;
  left?: HuffmanNode;
  right?: HuffmanNode;
}

export function totalCount(counts: readonly SymbolCount[]): number {
  return counts.reduce(
    (total, entry) => total + Math.max(0, entry.count),
    0,
  );
}

/** Shannon entropy in bits from raw probabilities. */
export function entropyFromProbabilities(
  probabilities: readonly number[],
): number {
  return -probabilities.reduce((total, p) => {
    if (p <= 0) return total;
    return total + p * Math.log2(p);
  }, 0);
}

/** Shannon entropy in bits from counts. */
export function entropyFromCounts(counts: readonly number[]): number {
  const total = counts.reduce((sum, count) => sum + Math.max(0, count), 0);
  if (total === 0) return 0;
  return entropyFromProbabilities(
    counts.map((count) => Math.max(0, count) / total),
  );
}

/** Entropy of a symbol table. */
export function entropyOf(counts: readonly SymbolCount[]): number {
  return entropyFromCounts(counts.map((entry) => entry.count));
}

/** Count characters (code points) in a string. */
export function symbolCounts(text: string): SymbolCount[] {
  const map = new Map<string, number>();
  for (const character of text) {
    map.set(character, (map.get(character) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([symbol, count]) => ({ symbol, count }))
    .sort((a, b) => b.count - a.count || a.symbol.localeCompare(b.symbol));
}

/** Build a Huffman tree. Ties are broken by symbol order for determinism. */
export function huffman(counts: readonly SymbolCount[]): HuffmanNode | null {
  const leaves = counts
    .filter((entry) => entry.count > 0)
    .map<HuffmanNode>((entry) => ({
      symbol: entry.symbol,
      weight: entry.count,
    }));

  if (leaves.length === 0) return null;
  if (leaves.length === 1) return leaves[0] ?? null;

  const queue = [...leaves].sort(
    (a, b) => a.weight - b.weight || (a.symbol ?? "").localeCompare(b.symbol ?? ""),
  );

  while (queue.length > 1) {
    const left = queue.shift();
    const right = queue.shift();
    if (!left || !right) break;
    const merged: HuffmanNode = {
      weight: left.weight + right.weight,
      left,
      right,
    };
    // Insert after every node with a smaller-or-equal weight.
    let index = 0;
    while (index < queue.length && (queue[index]?.weight ?? 0) <= merged.weight) {
      index += 1;
    }
    queue.splice(index, 0, merged);
  }

  return queue[0] ?? null;
}

/** Code words per symbol, with 0 for left and 1 for right. */
export function huffmanCodes(
  root: HuffmanNode | null,
): Map<string, string> {
  const codes = new Map<string, string>();
  if (!root) return codes;
  if (root.symbol !== undefined) {
    codes.set(root.symbol, "0");
    return codes;
  }

  const walk = (node: HuffmanNode, prefix: string) => {
    if (node.symbol !== undefined) {
      codes.set(node.symbol, prefix || "0");
      return;
    }
    if (node.left) walk(node.left, `${prefix}0`);
    if (node.right) walk(node.right, `${prefix}1`);
  };

  walk(root, "");
  return codes;
}

/** Code length per symbol, derived from the tree. */
export function codeLengths(
  counts: readonly SymbolCount[],
): Map<string, number> {
  const codes = huffmanCodes(huffman(counts));
  return new Map([...codes.entries()].map(([symbol, code]) => [symbol, code.length]));
}

/** Total bits the Huffman code needs. */
export function compressedBits(counts: readonly SymbolCount[]): number {
  const lengths = codeLengths(counts);
  return counts.reduce(
    (total, entry) =>
      total + Math.max(0, entry.count) * (lengths.get(entry.symbol) ?? 0),
    0,
  );
}

/** Total bits at a fixed width, the naive encoding. */
export function fixedBits(counts: readonly SymbolCount[]): number {
  const symbols = counts.filter((entry) => entry.count > 0).length;
  const width = symbols <= 1 ? 1 : Math.ceil(Math.log2(symbols));
  return totalCount(counts) * width;
}

/** Compressed / fixed, 0–1. Lower is better. */
export function compressionRatio(counts: readonly SymbolCount[]): number {
  const fixed = fixedBits(counts);
  return fixed === 0 ? 1 : compressedBits(counts) / fixed;
}

/** Average code length per symbol. */
export function expectedCodeLength(counts: readonly SymbolCount[]): number {
  const total = totalCount(counts);
  return total === 0 ? 0 : compressedBits(counts) / total;
}

/** Entropy is the floor; Huffman sits below entropy + 1. */
export function codingGap(counts: readonly SymbolCount[]): number {
  return expectedCodeLength(counts) - entropyOf(counts);
}

/** A readable code table, longest code last. */
export function codeTable(
  counts: readonly SymbolCount[],
): Array<{ symbol: string; count: number; code: string; length: number }> {
  const codes = huffmanCodes(huffman(counts));
  return [...counts]
    .filter((entry) => entry.count > 0)
    .map((entry) => {
      const code = codes.get(entry.symbol) ?? "";
      return {
        symbol: entry.symbol,
        count: entry.count,
        code,
        length: code.length,
      };
    })
    .sort((a, b) => a.length - b.length || a.symbol.localeCompare(b.symbol));
}
