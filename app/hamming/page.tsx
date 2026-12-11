import type { Metadata } from "next";
import { HammingExhibit } from "@/components/exhibits/hamming/HammingExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("hamming");

export default async function HammingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <HammingExhibit scene={scene} />;
}
