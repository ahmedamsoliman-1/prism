import type { Metadata } from "next";
import { RsaExhibit } from "@/components/exhibits/rsa/RsaExhibit";
import { exhibitMetadata } from "@/lib/metadata";
import { ExhibitJsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = exhibitMetadata("rsa");

export default async function RsaPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return (
    <>
      <ExhibitJsonLd slug="rsa" />
      <RsaExhibit scene={scene} />
    </>
  );
}
