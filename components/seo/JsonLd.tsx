import { getExhibit } from "@/lib/exhibits";
import {
  exhibitJsonLd,
  siteJsonLd,
} from "@/lib/structured-data";

function Script({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function ExhibitJsonLd({ slug }: { slug: string }) {
  const exhibit = getExhibit(slug);
  return exhibit ? <Script data={exhibitJsonLd(exhibit)} /> : null;
}

export function SiteJsonLd() {
  return <Script data={siteJsonLd()} />;
}
