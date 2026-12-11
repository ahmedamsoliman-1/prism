import type { Metadata } from "next";
import { ExchangeExhibit } from "@/components/exhibits/exchange/ExchangeExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("exchange");

export default async function ExchangePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <ExchangeExhibit scene={scene} />;
}
