import type { Metadata } from "next";
import { RgbExhibit } from "@/components/exhibits/rgb/RgbExhibit";

export const metadata: Metadata = {
  title: "The Spectrum",
  description:
    "RGB, taken apart: three bytes, additive light, and the gamma curve your screen hides from you.",
  alternates: { canonical: "/rgb" },
};

export default async function RgbPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <RgbExhibit scene={scene} />;
}
