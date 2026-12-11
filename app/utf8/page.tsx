import type { Metadata } from "next";
import { Utf8Exhibit } from "@/components/exhibits/utf8/Utf8Exhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("utf8");

export default async function Utf8Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <Utf8Exhibit scene={scene} />;
}
