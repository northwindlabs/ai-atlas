import Image from 'next/image';
import Link from 'next/link';
import { REPO } from '../../lib/site';

// Shared top bar and footer, so every page looks like the same site.
// Section links point at the home page, so they also work from /privacy.

export function SiteHeader() {
  return (
    <header className="topbar">
      <div className="wrap topbar-in">
        <Link href="/" className="brand" aria-label="European AI Atlas home">
          <Image src="/atlas-mark.svg" alt="" width={30} height={30} />
          <span>European AI Atlas</span>
        </Link>
        <nav className="topnav" aria-label="Main">
          <Link href="/#explore">Explore</Link>
          <Link href="/#method">How we check</Link>
          <Link href="/#newsletter">Newsletter</Link>
          <a href={REPO} target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
          {/* Last on purpose: on phones only the last link shows (GitHub is in the footer too). */}
          <Link href="/#work-with-me">Work with me</Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <div>
          <p className="brand">
            <Image src="/atlas-mark.svg" alt="" width={26} height={26} />
            <span>European AI Atlas</span>
          </p>
          <p className="muted">
            An open map of European AI. MIT licensed, contributions welcome.
          </p>
        </div>
        <div className="footer-links">
          <a href={REPO} target="_blank" rel="noopener noreferrer">
            Contribute on GitHub
          </a>
          <a href="mailto:contact@aiatlas.eu">contact@aiatlas.eu</a>
          <Link href="/#work-with-me">Work with me</Link>
          <Link href="/privacy">Privacy</Link>
        </div>
      </div>
      <div className="wrap footer-base">
        <span>© {new Date().getFullYear()} AI Atlas</span>
        <span>
          Maintained by{' '}
          <a
            href="https://www.linkedin.com/in/elinfritiofsson"
            target="_blank"
            rel="noopener noreferrer"
          >
            Elin Fritiofsson
          </a>
        </span>
      </div>
    </footer>
  );
}
