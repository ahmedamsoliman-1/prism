import type { Metadata } from "next";
import { RgbExhibit } from "@/components/exhibits/rgb/RgbExhibit";

const DESCRIPTION =
  "RGB, taken apart: three bytes, additive light, and the gamma curve your screen hides from you.";

export const metadata: Metadata = {
  title: "The Spectrum",
  description: DESCRIPTION,
  alternates: { canonical: "/rgb" },
  openGraph: {
    type: "website",
    siteName: "Prism",
    title: "The Spectrum — Prism",
    description: DESCRIPTION,
    url: "/rgb",
  },
  twitter: {
    card: "summary_large_image",
    title: "The Spectrum — Prism",
    description: DESCRIPTION,
  },
};

export default async function RgbPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <RgbExhibit scene={scene} />;
}
