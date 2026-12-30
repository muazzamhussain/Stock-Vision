import { ChartSkeleton } from "@/components/skeletons/ChartSkeleton";

export default function ScreenerLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 animate-pulse">
        <div className="h-8 w-48 rounded bg-muted" />
        <div className="h-4 w-72 rounded bg-muted/70" />
      </div>
      <ChartSkeleton height="70vh" className="min-h-[500px]" />
    </div>
  );
}
