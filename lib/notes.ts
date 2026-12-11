/** Short side-notes linked from the exhibits. */

export interface Note {
  slug: string;
  kicker: string;
  title: string;
  summary: string;
  exhibit: {
    title: string;
    href: string;
  };
}

export const notes: readonly Note[] = [
  {
    slug: "totient",
    kicker: "RSA",
    title: "Why φ(n) = (p−1)(q−1)",
    summary:
      "Counting the numbers that share no factor with a semiprime — the hinge RSA hangs on.",
    exhibit: { title: "The Lock", href: "/rsa#mechanism" },
  },
  {
    slug: "gamma",
    kicker: "RGB",
    title: "The transfer function",
    summary:
      "Why half the byte isn't half the light, and why your CSS fades go muddy.",
    exhibit: { title: "The Spectrum", href: "/rgb#how-it-fails" },
  },
] as const;

export function getNote(slug: string): Note | undefined {
  return notes.find((note) => note.slug === slug);
}
