/**
 * LZW compression. Pure, no React.
 *
 * The encoder starts with the alphabet and grows a dictionary as it reads.
 * A repeated sequence becomes one code. The decoder rebuilds the same
 * dictionary from the codes, so no table needs to be stored.
 */

export interface LzwEncoding {
  codes: number[];
  /** The initial alphabet, in code order. */
  alphabet: string[];
}

export interface LzwStats {
  characters: number;
  codes: number;
  alphabet: string[];
  dictionarySize: number;
  /** Classic LZW transmits 12-bit codes. */
  bitsAt12: number;
  /** A fair baseline: the UTF-8 bytes at 8 bits each. */
  bitsAt8: number;
  ratio: number;
}

/** Encode a string into LZW codes. The alphabet is carried with them. */
export function encode(text: string): LzwEncoding {
  const characters = Array.from(text);
  if (characters.length === 0) return { codes: [], alphabet: [] };

  const alphabet = [...new Set(characters)].sort();
  const dictionary = new Map<string, number>(
    alphabet.map((character, index) => [character, index]),
  );
  let nextCode = alphabet.length;
  let current = "";
  const codes: number[] = [];

  for (const character of characters) {
    const candidate = current + character;
    if (dictionary.has(candidate)) {
      current = candidate;
    } else {
      if (current) codes.push(dictionary.get(current) ?? 0);
      dictionary.set(candidate, nextCode);
      nextCode += 1;
      current = character;
    }
  }
  if (current) codes.push(dictionary.get(current) ?? 0);

  return { codes, alphabet };
}

/** Decode LZW codes back to text. Invalid input throws. */
export function decode(encoding: LzwEncoding): string {
  const { codes, alphabet } = encoding;
  if (codes.length === 0) return "";

  const dictionary = [...alphabet];
  let previous = dictionary[codes[0] ?? 0];
  if (previous === undefined) throw new Error("Invalid first LZW code");
  let output = previous;

  for (let i = 1; i < codes.length; i += 1) {
    const code = codes[i] ?? 0;
    let entry: string;

    if (dictionary[code] !== undefined) {
      entry = dictionary[code] ?? "";
    } else if (code === dictionary.length && previous) {
      entry = previous + (Array.from(previous)[0] ?? "");
    } else {
      throw new Error(`Invalid LZW code ${code}`);
    }

    output += entry;
    dictionary.push(previous + (Array.from(entry)[0] ?? ""));
    previous = entry;
  }

  return output;
}

export function stats(text: string): LzwStats {
  const encoding = encode(text);
  const characters = Array.from(text).length;
  const bytes = new TextEncoder().encode(text).length;
  const bitsAt12 = encoding.codes.length * 12;
  const bitsAt8 = bytes * 8;

  return {
    characters,
    codes: encoding.codes.length,
    alphabet: encoding.alphabet,
    dictionarySize: encoding.alphabet.length + Math.max(0, encoding.codes.length - 1),
    bitsAt12,
    bitsAt8,
    ratio: bitsAt8 === 0 ? 1 : bitsAt12 / bitsAt8,
  };
}

/** A compact preview: "65 66 256 258 …". */
export function codePreview(codes: readonly number[], count = 12): string {
  return codes.slice(0, count).join(" ");
}

/** The first dictionary entries added during encoding, for the table. */
export function dictionaryEntries(
  text: string,
  limit = 12,
): Array<{ code: number; entry: string }> {
  const characters = Array.from(text);
  if (characters.length === 0) return [];

  const alphabet = [...new Set(characters)].sort();
  const dictionary = new Map<string, number>(
    alphabet.map((character, index) => [character, index]),
  );
  let nextCode = alphabet.length;
  const entries: Array<{ code: number; entry: string }> = [];
  let current = "";

  for (const character of characters) {
    const candidate = current + character;
    if (dictionary.has(candidate)) {
      current = candidate;
    } else {
      if (current) {
        const entry = { code: nextCode, entry: candidate };
        dictionary.set(candidate, nextCode);
        nextCode += 1;
        if (entries.length < limit) entries.push(entry);
      }
      current = character;
    }
  }

  return entries;
}
