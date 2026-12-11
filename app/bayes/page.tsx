import type { Metadata } from "next";
import { BayesExhibit } from "@/components/exhibits/bayes/BayesExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("bayes");

export default async function BayesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <BayesExhibit scene={scene} />;
}
