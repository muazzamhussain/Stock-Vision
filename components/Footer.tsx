import Link from "next/link";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-card/50 mt-12">
      <div className="container py-10">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Product
            </h2>
            <ul className="text-sm text-muted-foreground">
              <li>
                <Link
                  href="/"
                  className="inline-flex items-center min-h-[30px] transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  Dashboard
                </Link>
              </li>
              <li>
                <Link
                  href="/screener"
                  className="inline-flex items-center min-h-[30px]  transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  Screener
                </Link>
              </li>
              <li>
                <Link
                  href="/watchlist"
                  className="inline-flex items-center min-h-[30px]  transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  Watchlist
                </Link>
              </li>
              <li>
                <Link
                  href="/portfolio"
                  className="inline-flex items-center min-h-[30px]  transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  Portfolio
                </Link>
              </li>
              <li>
                <Link
                  href="/compare"
                  className="inline-flex items-center min-h-[30px]  transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  Compare
                </Link>
              </li>
              <li>
                <Link
                  href="/calendar"
                  className="inline-flex items-center min-h-[30px]  transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  Calendar
                </Link>
              </li>
              <li>
                <Link
                  href="/alerts"
                  className="inline-flex items-center min-h-[30px]  transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  Alerts
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Company
            </h2>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li>
                <Link
                  href="/about"
                  className="inline-flex items-center transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="inline-flex items-center transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Legal
            </h2>
            <ul className="text-sm text-muted-foreground">
              <li>
                <Link
                  href="/privacy"
                  className="inline-flex items-center transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/terms"
                  className="inline-flex items-center transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  className="inline-flex items-center transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  Financial Disclaimer
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-foreground">
              Trust &amp; Security
            </h2>
            <ul className="text-sm text-muted-foreground">
              <li>
                <Link
                  href="/privacy#retention"
                  className="inline-flex items-center transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  Data Protection
                </Link>
              </li>
              <li>
                <a
                  href="mailto:msktehrai@gmail.com"
                  className="inline-flex items-center transition hover:text-yellow-600 dark:hover:text-yellow-400"
                >
                  <button>Contact Support</button>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {year} Stock Vision. Stay ahead of the market.</p>
          <p>Informational and educational purposes only. Not investment advice.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
