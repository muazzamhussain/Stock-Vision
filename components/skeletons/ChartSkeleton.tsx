import { cn } from "@/lib/utils";

interface ChartSkeletonProps {
  height?: number | string;
  className?: string;
  showTitle?: boolean;
}

export function ChartSkeleton({
  height = 600,
  className,
  showTitle = false,
}: ChartSkeletonProps) {
  const resolvedHeight = typeof height === "number" ? `${height}px` : height;

  return (
    <div className="w-full space-y-4">
      {showTitle && (
        <div className="h-7 w-44 rounded-md bg-muted animate-pulse" />
      )}
      <div
        className={cn(
          "w-full rounded-lg border border-border bg-card overflow-hidden animate-pulse relative",
          className,
        )}
        style={{ height: resolvedHeight }}
        role="status"
        aria-label="Loading chart"
      >
        <div className="absolute inset-0 flex flex-col justify-between p-6">
          <div className="flex items-center justify-between">
            <div className="h-5 w-32 rounded bg-muted" />
            <div className="flex gap-2">
              <div className="h-6 w-12 rounded bg-muted" />
              <div className="h-6 w-12 rounded bg-muted" />
              <div className="h-6 w-12 rounded bg-muted" />
            </div>
          </div>
          <div className="flex-1 flex items-end gap-2 pt-8 pb-4">
            {Array.from({ length: 18 }).map((_, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-muted/70"
                style={{
                  height: `${25 + ((i * 19 + 11) % 60)}%`,
                }}
              />
            ))}
          </div>
          <div className="flex justify-between">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-3 w-12 rounded bg-muted" />
            ))}
          </div>
        </div>
        <span className="sr-only">Loading chart...</span>
      </div>
    </div>
  );
}
export default ChartSkeleton;
