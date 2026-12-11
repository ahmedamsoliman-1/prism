import type { Metadata } from "next";
import { RsaExhibit } from "@/components/exhibits/rsa/RsaExhibit";

export const metadata: Metadata = {
  title: "The Lock",
  description:
    "RSA, taken apart: clock arithmetic, modular inverses, and the one-way street that keeps the lock shut.",
  alternates: { canonical: "/rsa" },
};

export default async function RsaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <RsaExhibit scene={scene} />;
}
