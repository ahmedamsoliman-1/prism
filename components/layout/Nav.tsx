import Link from "next/link";
import { Wordmark } from "./Wordmark";

export function Nav() {
  return (
    <header data-site-nav className="sticky top-0 z-40 border-b border-line bg-[rgba(5,6,10,0.72)] backdrop-blur-xl">
      <div className="container-page flex h-16 items-center justify-between">
        <Wordmark />
        <nav aria-label="Primary" className="flex items-center gap-1">
          <Link className="nav-link" href="/exhibits">
            Exhibits
          </Link>
          <Link className="nav-link" href="/search">
            Search
          </Link>
          <Link className="nav-link" href="/notes">
            Notes
          </Link>
          <Link className="nav-link" href="/about">
            About
          </Link>
        </nav>
      </div>
    </header>
  );
}
