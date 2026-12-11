import Link from "next/link";

/**
 * Styled 404. Unknown routes land here instead of the default Next page —
 * no dead ends, and the way back is obvious.
 */
export default function NotFound() {
  return (
    <section className="container-page flex min-h-[70vh] flex-col items-center justify-center gap-6 py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="section-title max-w-lg">This page doesn&rsquo;t exist.</h1>
      <p className="max-w-md text-sm leading-6 text-muted">
        The address is wrong, not the math. Both exhibits are live — start from
        the landing page.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className="btn btn-primary">
          Back to the exhibits
        </Link>
        <Link href="/about" className="btn btn-ghost">
          About Prism
        </Link>
      </div>
    </section>
  );
}
