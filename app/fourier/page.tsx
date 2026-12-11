import type { Metadata } from "next";
import { FourierExhibit } from "@/components/exhibits/fourier/FourierExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("fourier");

export default async function FourierPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <FourierExhibit scene={scene} />;
}
