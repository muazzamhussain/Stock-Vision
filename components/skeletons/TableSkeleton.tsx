import { cn } from "@/lib/utils";

interface TableSkeletonProps {
  rows?: number;
  columns?: number;
  className?: string;
}

export function TableSkeleton({
  rows = 6,
  columns = 5,
  className,
}: TableSkeletonProps) {
  return (
    <div
      className={cn(
        "w-full rounded-lg border border-border bg-card overflow-hidden animate-pulse",
        className,
      )}
      role="status"
      aria-label="Loading table"
    >
      <div className="grid gap-4 border-b border-border bg-muted/50 px-4 py-3" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: columns }).map((_, idx) => (
          <div key={idx} className="h-4 w-20 rounded bg-muted" />
        ))}
      </div>
      <div className="divide-y divide-border">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div
            key={rowIdx}
            className="grid gap-4 px-4 py-3.5"
            style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: columns }).map((_, colIdx) => (
              <div
                key={colIdx}
                className={cn(
                  "h-4 rounded bg-muted/70",
                  colIdx === 0 ? "w-24" : "w-16",
                )}
              />
            ))}
          </div>
        ))}
      </div>
      <span className="sr-only">Loading table...</span>
    </div>
  );
}
export default TableSkeleton;
