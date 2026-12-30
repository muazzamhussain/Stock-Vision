import { TableSkeleton } from "@/components/skeletons/TableSkeleton";

export default function AlertsLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 animate-pulse">
        <div className="h-8 w-52 rounded bg-muted" />
        <div className="h-4 w-64 rounded bg-muted/70" />
      </div>
      <TableSkeleton rows={5} columns={5} />
    </div>
  );
}
