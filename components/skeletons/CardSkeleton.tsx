import { cn } from "@/lib/utils";

interface CardSkeletonProps {
  lines?: number;
  className?: string;
}

export function CardSkeleton({ lines = 3, className }: CardSkeletonProps) {
  return (
    <div
      className={cn(
        "w-full rounded-xl border border-border bg-card p-6 space-y-4 animate-pulse",
        className,
      )}
      role="status"
      aria-label="Loading content"
    >
      <div className="flex items-center justify-between">
        <div className="h-5 w-36 rounded bg-muted" />
        <div className="h-6 w-16 rounded-full bg-muted" />
      </div>
      <div className="space-y-2.5">
        {Array.from({ length: lines }).map((_, idx) => (
          <div
            key={idx}
            className={cn(
              "h-4 rounded bg-muted/70",
              idx === lines - 1 ? "w-2/3" : "w-full",
            )}
          />
        ))}
      </div>
      <span className="sr-only">Loading...</span>
    </div>
  );
}
export default CardSkeleton;
