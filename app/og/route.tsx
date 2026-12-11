import { ImageResponse } from "next/og";
import { ExhibitOG } from "@/components/og/ExhibitOG";
import { getExhibit } from "@/lib/exhibits";

const SIZE = { width: 1200, height: 630 };

/**
 * One parameterised OG endpoint for every exhibit. The slug is validated
 * against the registry, so only known chapters can render a card.
 */
export function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug") ?? "";
  const exhibit = getExhibit(slug);

  if (!exhibit) {
    return new Response("Unknown exhibit", { status: 404 });
  }

  return new ImageResponse(<ExhibitOG exhibit={exhibit} />, { ...SIZE });
}
