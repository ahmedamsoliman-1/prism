import Link from "next/link";

/**
 * Styled 404. Direct visits to unbuilt routes (/rsa, /rgb, anything else)
 * land here instead of the default Next error page — no dead ends.
 */
export default function NotFound() {
  return (
    <section className="container-page flex min-h-[70vh] flex-col items-center justify-center gap-6 py-24 text-center">
      <p className="eyebrow">404</p>
      <h1 className="section-title max-w-lg">
        This page hasn&rsquo;t been built yet.
      </h1>
      <p className="max-w-md text-sm leading-6 text-muted">
        The exhibits are still on the bench — RGB ships first, RSA follows.
        The landing page is live.
      </p>
      <div className="flex items-center gap-3">
        <Link href="/" className="btn btn-primary">
          Back to the exhibits
        </Link>
        <span className="chip">
          <span className="chip-dot" aria-hidden="true" />
          In build
        </span>
      </div>
    </section>
  );
}
