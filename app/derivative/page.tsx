import type { Metadata } from "next";
import { DerivativeExhibit } from "@/components/exhibits/derivative/DerivativeExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("derivative");

export default async function DerivativePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <DerivativeExhibit scene={scene} />;
}
