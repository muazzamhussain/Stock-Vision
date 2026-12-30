import { Suspense } from "react";
import TradingViewScreener from "@/components/TradingviewScreener";
import { ChartSkeleton } from "@/components/skeletons/ChartSkeleton";

export const revalidate = 300;

export default function ScreenerPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-foreground">
          Stock Screener
        </h1>
        <p className="mt-2 text-muted-foreground">
          Filter and find stocks based on key metrics.
        </p>
      </div>

      <div className="rounded-lg overflow-hidden border border-border bg-card">
        <Suspense
          fallback={<ChartSkeleton height="70vh" className="min-h-[500px]" />}
        >
          <TradingViewScreener
            defaultColumn="overview"
            defaultScreen="most_capitalized"
            market="us"
          />
        </Suspense>
      </div>
    </div>
  );
}
