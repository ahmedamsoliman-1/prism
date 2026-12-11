import type { Metadata } from "next";
import { MatrixExhibit } from "@/components/exhibits/matrix/MatrixExhibit";
import { exhibitMetadata } from "@/lib/metadata";

export const metadata: Metadata = exhibitMetadata("matrix");

export default async function MatrixPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const scene = await searchParams;
  return <MatrixExhibit scene={scene} />;
}
