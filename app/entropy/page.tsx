import type { Metadata } from "next";
import { EntropyExhibit } from "@/components/exhibits/entropy/EntropyExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("entropy");

export default async function EntropyPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <EntropyExhibit scene={scene} />;
}
