"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Loader2, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { searchStocks } from "@/lib/actions/finnhub.actions";
import { addToWatchlist } from "@/lib/actions/watchlist.actions";

export function AddWatchlistStockDialog({
  existingSymbols = [],
  variant = "outline",
  label = "Add Stock",
}: {
  existingSymbols?: string[];
  variant?: "outline" | "default";
  label?: string;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<StockWithWatchlistStatus[]>([]);
  const [loading, setLoading] = useState(false);
  const [addingSymbol, setAddingSymbol] = useState<string | null>(null);
  const [addedLocal, setAddedLocal] = useState<Set<string>>(new Set());

  const existingSet = new Set([
    ...existingSymbols.map((s) => s.toUpperCase()),
    ...Array.from(addedLocal),
  ]);

  useEffect(() => {
    if (!open) return;

    const trimmed = query.trim();
    let active = true;
    setLoading(true);

    const timer = setTimeout(async () => {
      try {
        const items = await searchStocks(trimmed || undefined);
        if (active) setResults(items.slice(0, 12));
      } catch {
        if (active) setResults([]);
      } finally {
        if (active) setLoading(false);
      }
    }, trimmed ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, open]);

  const handleAdd = async (stock: StockWithWatchlistStatus) => {
    const sym = stock.symbol.toUpperCase();
    if (existingSet.has(sym)) return;

    setAddingSymbol(sym);
    try {
      const res = await addToWatchlist(sym, stock.name || sym);
      if (res.success) {
        setAddedLocal((prev) => new Set(prev).add(sym));
        toast.success(`${sym} added to your watchlist.`);
        router.refresh();
      } else {
        toast.error(res.error || "Could not add stock to watchlist.");
      }
    } catch {
      toast.error("Could not add stock to watchlist.");
    } finally {
      setAddingSymbol(null);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) {
          setQuery("");
        }
      }}
    >
      <DialogTrigger asChild>
        <Button
          type="button"
          variant={variant}
          className={
            variant === "default"
              ? "bg-yellow-500 text-gray-950 hover:bg-yellow-400 font-semibold cursor-pointer"
              : "border-border bg-card text-foreground hover:bg-muted cursor-pointer"
          }
        >
          <Plus className="h-4 w-4 mr-1.5" />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border text-foreground max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Stock to Watchlist</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by symbol or company (e.g. AAPL, NVDA)..."
              className="pl-9 pr-8"
            />
            {loading && (
              <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
            )}
          </div>

          <div className="max-h-80 overflow-y-auto rounded-xl border border-border bg-background/50 divide-y divide-border">
            {loading && results.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Searching stocks...
              </div>
            ) : results.length === 0 ? (
              <div className="py-10 text-center text-sm text-muted-foreground">
                No stocks found for &ldquo;{query}&rdquo;.
              </div>
            ) : (
              results.map((stock) => {
                const sym = stock.symbol.toUpperCase();
                const alreadyAdded = existingSet.has(sym);
                const isAdding = addingSymbol === sym;

                return (
                  <div
                    key={`${sym}-${stock.exchange}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/40 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-foreground">
                        {sym}
                      </p>
                      <p className="text-xs text-muted-foreground truncate">
                        {stock.name} &middot; {stock.exchange}
                      </p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={alreadyAdded ? "outline" : "default"}
                      disabled={alreadyAdded || isAdding}
                      onClick={() => handleAdd(stock)}
                      className={
                        alreadyAdded
                          ? "shrink-0 text-green-600 dark:text-green-400 border-green-500/30"
                          : "shrink-0 bg-yellow-500 text-gray-950 hover:bg-yellow-400 cursor-pointer"
                      }
                    >
                      {isAdding ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : alreadyAdded ? (
                        <>
                          <Check className="h-3.5 w-3.5 mr-1" />
                          Added
                        </>
                      ) : (
                        <>
                          <Plus className="h-3.5 w-3.5 mr-1" />
                          Add
                        </>
                      )}
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default AddWatchlistStockDialog;
