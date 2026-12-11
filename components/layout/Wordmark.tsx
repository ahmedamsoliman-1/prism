import Link from "next/link";

/**
 * The Prism wordmark: a thin triangle refracting a single beam into three.
 * Drawn to stay legible at 16px. Colours come from tokens, no gradients,
 * so it can be rendered anywhere without id collisions.
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      className={className}
      aria-label="Prism — home"
      data-wordmark
    >
      <span className="inline-flex items-center gap-2.5">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          {/* incoming beam */}
          <path
            d="M1 12h6.4"
            stroke="var(--text)"
            strokeWidth="1.3"
            strokeLinecap="round"
            opacity="0.9"
          />
          {/* refracted beams */}
          <path
            d="M15.9 12 23 8.1"
            stroke="var(--rsa-a)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M15.9 12H23.4"
            stroke="var(--rsa-b)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <path
            d="M15.9 12 23 15.9"
            stroke="#f472b6"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          {/* prism */}
          <path
            d="M12 3.4 21.1 20.2H2.9L12 3.4Z"
            stroke="var(--text)"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
        <span className="text-[15px] font-medium tracking-tight text-ink">
          Prism
        </span>
      </span>
    </Link>
  );
}
