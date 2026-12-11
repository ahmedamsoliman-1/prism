import type { Metadata } from "next";
import { CompressionExhibit } from "@/components/exhibits/compression/CompressionExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("compression");

export default async function CompressionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <CompressionExhibit scene={scene} />;
}
