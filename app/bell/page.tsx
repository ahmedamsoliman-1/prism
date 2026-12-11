import type { Metadata } from "next";
import { BellExhibit } from "@/components/exhibits/bell/BellExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("bell");

export default async function BellPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <BellExhibit scene={scene} />;
}
