import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Note, Num, P } from "@/components/exhibits/blocks";
import { Equation } from "@/components/kit/Equation";
import {
  interpolateLinear,
  interpolateSrgb,
  ramp,
  relativeLuminance,
  rgbToHex,
  type Rgb,
} from "@/lib/math/color";
import { RSA_DEFAULTS, totient } from "@/lib/math/rsa";
import { getNote, notes } from "@/lib/notes";
import { formatInt } from "@/lib/utils";

const BLACK: Rgb = { r: 0, g: 0, b: 0 };
const WHITE: Rgb = { r: 255, g: 255, b: 255 };

export function generateStaticParams() {
  return notes.map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) return {};
  return {
    title: note.title,
    description: note.summary,
    alternates: { canonical: `/notes/${note.slug}` },
  };
}

function TotientNote() {
  const p = RSA_DEFAULTS.p;
  const q = RSA_DEFAULTS.q;
  const n = p * q;
  const phi = totient(p, q);

  return (
    <>
      <P>
        φ(n) counts how many numbers from 1 to n−1 share no factor with n. For
        a semiprime n = p·q there is a shortcut, and it is the hinge RSA hangs
        on.
      </P>

      <P>
        Start with n − 1 candidates. Throw out the multiples of p — there are{" "}
        <Num>{q - 1}</Num> of them below n — and the multiples of q —{" "}
        <Num>{p - 1}</Num> of them. Nothing is counted twice: a multiple of
        both is a multiple of p·q = n, and n is out of range.
      </P>

      <Equation
        parts={[
          { tex: "\\varphi(n)" },
          { tex: "=" },
          { tex: `${n - 1}` },
          { tex: `- ${q - 1}` },
          { tex: `- ${p - 1}` },
          { tex: "=" },
          { tex: `${n} - ${p} - ${q} + 1` },
          { tex: "=" },
          { tex: `(${p}-1)(${q}-1)` },
        ]}
        ariaLabel={`phi of n equals ${n} minus ${n - 1} minus ${q - 1} minus ${p - 1}, which equals ${p} minus 1 times ${q} minus 1`}
      />

      <P>
        For p = <Num>{p}</Num> and q = <Num>{q}</Num>:{" "}
        <Num>
          {formatInt(n - 1)} − {q - 1} − {p - 1} = {formatInt(phi)}
        </Num>
        . That is the number RSA divides the world by.
      </P>

      <Note>
        RSA needs φ(n) to build the private exponent d. Publishing n does not
        give φ(n) away — unless you can factor n. That is the whole bet.
      </Note>

      <P>
        The rest of the story is in{" "}
        <Link
          href="/rsa#mechanism"
          className="text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-[var(--rsa-a)]"
        >
          the mechanism beat
        </Link>
        .
      </P>
    </>
  );
}

function Strip({ label, colors }: { label: string; colors: readonly Rgb[] }) {
  const middle = colors[(colors.length - 1) / 2] ?? BLACK;
  return (
    <div className="flex flex-col gap-2">
      <span className="mono-label">{label}</span>
      <div
        className="flex h-12 overflow-hidden rounded-lg border border-line"
        aria-hidden="true"
      >
        {colors.map((color, index) => (
          <div
            key={index}
            className="flex-1"
            style={{ background: rgbToHex(color) }}
          />
        ))}
      </div>
      <div className="flex justify-between gap-4 font-mono text-[11px] text-faint">
        <span>midpoint {rgbToHex(middle)}</span>
        <span>
          light {Math.round(relativeLuminance(middle) * 100)}%
        </span>
      </div>
    </div>
  );
}

function GammaNote() {
  const srgb = ramp(BLACK, WHITE, 13, "srgb");
  const linear = ramp(BLACK, WHITE, 13, "linear");
  const srgbMid = srgb[6] ?? BLACK;
  const linearMid = linear[6] ?? WHITE;
  const srgbMidLinear = interpolateSrgb(BLACK, WHITE, 0.5);
  const linearMidLinear = interpolateLinear(BLACK, WHITE, 0.5);

  return (
    <>
      <P>
        A byte holds 256 values, but your screen does not emit them in even
        steps. sRGB stores an encoded value; a transfer curve turns it into
        light.
      </P>

      <Equation
        parts={[
          { tex: "\\text{linear}" },
          { tex: "=" },
          {
            tex: "\\left(\\frac{c/255 + 0.055}{1.055}\\right)^{2.4}",
          },
        ]}
        ariaLabel="linear equals ((c over 255 plus 0.055) divided by 1.055) to the power 2.4"
      />

      <P>
        The curve spends more codes on dark values, where your eye is
        sensitive. The cost: half the byte is not half the light. The middle of
        the byte ramp, <Num>{rgbToHex(srgbMid)}</Num>, carries{" "}
        <Num>{Math.round(relativeLuminance(srgbMid) * 100)}%</Num> of the
        light.
      </P>

      <div className="flex flex-col gap-5">
        <Strip label="sRGB — what the bytes say" colors={srgb} />
        <Strip label="Linear light — what the screen emits" colors={linear} />
      </div>

      <P>
        Blend in linear light and the middle is <Num>{rgbToHex(linearMid)}</Num>
        , carrying{" "}
        <Num>{Math.round(relativeLuminance(linearMid) * 100)}%</Num>. Both
        strips use the same endpoints; the midpoint is the whole argument.
      </P>

      <Note variant="never" title="The default is the trap">
        <Num>linear-gradient(#000, #fff)</Num> blends in sRGB (
        {rgbToHex(srgbMidLinear)} midpoint). Ask for{" "}
        <Num>in srgb-linear</Num> — or <Num>in oklab</Num> — and the ramp
        evens out ({rgbToHex(linearMidLinear)} midpoint).
      </Note>

      <P>
        See it side by side in{" "}
        <Link
          href="/rgb#how-it-fails"
          className="text-ink underline decoration-line-strong underline-offset-4 transition-colors hover:text-[var(--rsa-a)]"
        >
          the how-it-fails beat
        </Link>
        .
      </P>
    </>
  );
}

export default async function NotePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) notFound();

  return (
    <article className="container-page max-w-[52rem] pb-28 pt-14 sm:pt-20">
      <p className="eyebrow">
        Note · {note.kicker}
      </p>
      <h1 className="chapter-title mt-4 max-w-[22ch]">{note.title}</h1>
      <p className="mt-5 max-w-[44rem] text-lg leading-8 text-muted">
        {note.summary}
      </p>

      <div className="mt-12 flex flex-col gap-6 border-t border-line pt-10">
        {note.slug === "totient" ? <TotientNote /> : <GammaNote />}
      </div>

      <div className="mt-12 border-t border-line pt-6">
        <Link
          href={note.exhibit.href}
          className="group inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-faint transition-colors hover:text-muted"
        >
          Back to {note.exhibit.title}
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          >
            →
          </span>
        </Link>
      </div>
    </article>
  );
}
