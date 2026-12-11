import type { Metadata } from "next";
import { TwosExhibit } from "@/components/exhibits/twos/TwosExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("twos-complement");

export default async function TwosPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <TwosExhibit scene={scene} />;
}
