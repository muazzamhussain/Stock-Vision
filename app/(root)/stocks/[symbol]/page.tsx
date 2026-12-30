import { Suspense } from "react";
import { getSessionCached } from "@/lib/auth-cache";
import { getWatchlistSymbolsByEmail } from "@/lib/actions/watchlist.actions";
import StockDetailClient from "@/components/StockDetailClient";
import { ChartSkeleton } from "@/components/skeletons/ChartSkeleton";

export default async function StockDetails({ params }: StockDetailsPageProps) {
  const [{ symbol }, session] = await Promise.all([params, getSessionCached()]);

  const normalizedSymbol = symbol.toUpperCase();
  const watchlistSymbols = session?.user?.email
    ? await getWatchlistSymbolsByEmail(session.user.email)
    : [];
  const isInWatchlist = watchlistSymbols.includes(normalizedSymbol);

  return (
    <Suspense fallback={<ChartSkeleton height={600} showTitle />}>
      <StockDetailClient
        symbol={symbol}
        initialIsInWatchlist={isInWatchlist}
        sessionUser={session?.user || null}
      />
    </Suspense>
  );
}
