"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { removeFromWatchlist } from "@/lib/actions/watchlist.actions";

export function RemoveWatchlistButton({ symbol }: { symbol: string }) {
  const router = useRouter();
  const [removing, setRemoving] = useState(false);

  const handleRemove = async () => {
    setRemoving(true);
    try {
      const res = await removeFromWatchlist(symbol);
      if (res.success) {
        toast.success(`${symbol} removed from watchlist.`);
        router.refresh();
      } else {
        toast.error(res.error || `Could not remove ${symbol}.`);
      }
    } catch {
      toast.error(`Could not remove ${symbol}.`);
    } finally {
      setRemoving(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      onClick={handleRemove}
      disabled={removing}
      aria-label={`Remove ${symbol} from watchlist`}
      title={`Remove ${symbol} from watchlist`}
      className="text-red-600 dark:text-red-400 border-red-500/20 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
    >
      {removing ? (
        <Loader2 className="h-5 w-5 animate-spin" />
      ) : (
        <Trash2 className="h-5 w-5" />
      )}
    </Button>
  );
}

export default RemoveWatchlistButton;
