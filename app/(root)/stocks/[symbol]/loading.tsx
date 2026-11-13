import { Loader2 } from "lucide-react";

export default function LoadingStockDetails() {
  return (
    <div
      className="flex min-h-[50vh] items-center justify-center gap-3 text-gray-400"
      role="status"
      aria-live="polite"
    >
      <Loader2 className="h-5 w-5 animate-spin text-yellow-500" aria-hidden="true" />
      <span>Loading stock details...</span>
    </div>
  );
}
