import type { Metadata } from "next";
import { ConsistentExhibit } from "@/components/exhibits/consistent/ConsistentExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("consistent-hashing");

export default async function ConsistentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <ConsistentExhibit scene={scene} />;
}
