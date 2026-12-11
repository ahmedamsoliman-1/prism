import type { Metadata } from "next";
import { RsaExhibit } from "@/components/exhibits/rsa/RsaExhibit";

const DESCRIPTION =
  "RSA, taken apart: clock arithmetic, modular inverses, and the one-way street that keeps the lock shut.";

export const metadata: Metadata = {
  title: "The Lock",
  description: DESCRIPTION,
  alternates: { canonical: "/rsa" },
  openGraph: {
    type: "website",
    siteName: "Prism",
    title: "The Lock — Prism",
    description: DESCRIPTION,
    url: "/rsa",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Lock — Prism",
    description: DESCRIPTION,
  },
};

export default async function RsaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <RsaExhibit scene={scene} />;
}
