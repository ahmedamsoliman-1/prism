import type { Metadata } from "next";
import { RgbExhibit } from "@/components/exhibits/rgb/RgbExhibit";
import { exhibitMetadata } from "@/lib/metadata";
import { ExhibitJsonLd } from "@/components/seo/JsonLd";

export const metadata: Metadata = exhibitMetadata("rgb");

export default async function RgbPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return (
    <>
      <ExhibitJsonLd slug="rgb" />
      <RgbExhibit scene={scene} />
    </>
  );
}
