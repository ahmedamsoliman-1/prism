import type { Metadata } from "next";
import { JpegExhibit } from "@/components/exhibits/jpeg/JpegExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("jpeg");

export default async function JpegPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <JpegExhibit scene={scene} />;
}
