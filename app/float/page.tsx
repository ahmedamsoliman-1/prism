import type { Metadata } from "next";
import { FloatExhibit } from "@/components/exhibits/float/FloatExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("float");

export default async function FloatPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <FloatExhibit scene={scene} />;
}
