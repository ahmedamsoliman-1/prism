import type { Metadata } from "next";
import { SearchIndex } from "@/components/search/SearchIndex";

export const metadata: Metadata = {
  title: "Search",
  description:
    "Search every Prism exhibit and note by concept, series or keyword.",
  alternates: { canonical: "/search" },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const q = Array.isArray(params.q) ? params.q[0] : params.q;
  return (
    <article className="container-page pb-28 pt-14 sm:pt-20">
      <p className="eyebrow">Search</p>
      <h1 className="chapter-title mt-4 max-w-[16ch]">Find the idea.</h1>
      <p className="mt-5 max-w-[44rem] text-lg leading-8 text-muted">
        Every exhibit and note, searched by title, series and the words in the
        chapter. Nothing is tracked; the filter runs in your browser.
      </p>
      <div className="mt-12">
        <SearchIndex initialQuery={q ?? ""} />
      </div>
    </article>
  );
}
