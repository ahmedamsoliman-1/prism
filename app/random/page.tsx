import type { Metadata } from "next";
import { RandomExhibit } from "@/components/exhibits/random/RandomExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("random");

export default async function RandomPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <RandomExhibit scene={scene} />;
}
