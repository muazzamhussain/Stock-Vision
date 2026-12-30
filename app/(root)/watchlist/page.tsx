import { Suspense } from "react";
import Link from "next/link";
import { ArrowUpRight, Bell, Compass, TrendingUp } from "lucide-react";
import { getSessionCached } from "@/lib/auth-cache";
import { getWatchlistSymbolsByEmail } from "@/lib/actions/watchlist.actions";
import TradingViewWatchlistWidget from "@/components/TradingViewWatchlistWidget";
import AddAlertButton from "@/components/AddAlertButton";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CardSkeleton } from "@/components/skeletons/CardSkeleton";

const WatchlistPage = async () => {
  const session = await getSessionCached();

  if (!session?.user?.email) {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Your Watchlist
        </h1>
        <p className="mt-3 text-muted-foreground">
          Sign in to start tracking your favorite stocks.
        </p>
      </div>
    );
  }

  const symbols = await getWatchlistSymbolsByEmail(session.user.email);

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: "Watchlist" }]} />

      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Your Watchlist
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {symbols.length > 0
              ? `Tracking ${symbols.length} symbol${symbols.length === 1 ? "" : "s"} in real time`
              : "Save stocks to monitor performance and set price alerts"}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/screener"
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition hover:bg-muted"
          >
            <Compass className="h-4 w-4 text-muted-foreground" />
            Add Stocks
          </Link>
          <Link
            href="/alerts"
            className="inline-flex items-center gap-1.5 rounded-lg border border-yellow-600/30 dark:border-yellow-500/30 bg-yellow-500/10 px-4 py-2 text-sm font-medium text-yellow-700 dark:text-yellow-400 transition hover:bg-yellow-500/20"
          >
            <Bell className="h-4 w-4" />
            View Alerts
          </Link>
        </div>
      </div>

      {symbols.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-500/10 text-yellow-600 dark:text-yellow-400">
            <TrendingUp className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <p className="text-lg font-semibold text-foreground">
              No stocks saved yet
            </p>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Browse the screener or search a ticker to start building your
              watchlist.
            </p>
          </div>
          <div className="pt-1">
            <Link
              href="/screener"
              className="inline-flex items-center justify-center rounded-lg bg-yellow-500 px-5 py-2.5 text-sm font-semibold text-gray-950 transition hover:bg-yellow-400"
            >
              Explore Screener
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Live Watchlist Summary Card */}
          <section className="lg:col-span-7 xl:col-span-8 rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="flex items-center justify-between border-b border-border px-5 py-4">
              <div>
                <h2 className="text-base font-semibold text-foreground">
                  Market Summary
                </h2>
                <p className="text-xs text-muted-foreground">
                  Live quotes across your saved symbols
                </p>
              </div>
              <span className="inline-flex items-center rounded-full border border-border bg-muted px-2.5 py-1 text-xs font-medium text-foreground">
                {symbols.length} {symbols.length === 1 ? "Symbol" : "Symbols"}
              </span>
            </div>
            <div className="p-4">
              <Suspense fallback={<CardSkeleton lines={6} />}>
                <TradingViewWatchlistWidget
                  symbols={symbols}
                  direction="vertical"
                />
              </Suspense>
            </div>
          </section>

          {/* Tracked Symbols & Quick Alerts Card */}
          <section className="lg:col-span-5 xl:col-span-4 rounded-2xl border border-border bg-card shadow-sm overflow-hidden">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-base font-semibold text-foreground">
                Quick Alerts
              </h2>
              <p className="text-xs text-muted-foreground">
                Jump to details or set a target price alert
              </p>
            </div>
            <ul className="divide-y divide-border">
              {symbols.map((symbol) => (
                <li
                  key={symbol}
                  className="flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-muted/40"
                >
                  <Link
                    href={`/stocks/${symbol}`}
                    className="group flex items-center gap-3 min-w-0 flex-1 rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-xs font-bold tracking-wide text-foreground">
                      {symbol.slice(0, 4)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1 font-semibold text-foreground group-hover:text-yellow-600 dark:group-hover:text-yellow-400 transition-colors">
                        <span className="truncate">{symbol}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        View chart &amp; analysis
                      </p>
                    </div>
                  </Link>
                  <div className="shrink-0">
                    <AddAlertButton symbol={symbol} company={symbol} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}
    </div>
  );
};

export default WatchlistPage;
