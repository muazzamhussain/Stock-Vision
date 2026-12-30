import { CardSkeleton } from "@/components/skeletons/CardSkeleton";

export default function WatchlistLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-2 animate-pulse">
          <div className="h-8 w-48 rounded bg-muted" />
          <div className="h-4 w-36 rounded bg-muted/70" />
        </div>
        <div className="h-10 w-28 rounded-lg bg-muted animate-pulse" />
      </div>
      <div className="md:w-[45%] lg:w-[30%] space-y-4">
        <CardSkeleton lines={6} />
      </div>
    </div>
  );
}
