import type { Metadata } from "next";
import { BloomExhibit } from "@/components/exhibits/bloom/BloomExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("bloom");

export default async function BloomPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <BloomExhibit scene={scene} />;
}
