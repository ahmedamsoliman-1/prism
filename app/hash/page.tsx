import type { Metadata } from "next";
import { HashExhibit } from "@/components/exhibits/hash/HashExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("hash");

export default async function HashPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <HashExhibit scene={scene} />;
}
