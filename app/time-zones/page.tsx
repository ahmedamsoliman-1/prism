import type { Metadata } from "next";
import { TimezoneExhibit } from "@/components/exhibits/timezones/TimezoneExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("time-zones");

export default async function TimezonePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <TimezoneExhibit scene={scene} />;
}
