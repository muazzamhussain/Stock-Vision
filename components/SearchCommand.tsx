"use client";

import { useEffect, useState } from "react";
import { CommandDialog, CommandInput, CommandList } from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { Clock, Loader2, Search, TrendingUp } from "lucide-react";
import Link from "next/link";
import { searchStocks } from "@/lib/actions/finnhub.actions";

const RECENT_SEARCHES_KEY = "sv_recent_searches";
const MAX_RECENT = 5;

export default function SearchCommand({
  renderAs = "button",
  label = "Add stock",
  initialStocks,
  onSelect,
}: SearchCommandProps & { onSelect?: () => void }) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [stocks, setStocks] =
    useState<StockWithWatchlistStatus[]>(initialStocks);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const isSearchMode = !!searchTerm.trim();
  const displayStocks = isSearchMode ? stocks : stocks?.slice(0, 10);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(RECENT_SEARCHES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setRecentSearches(parsed.slice(0, MAX_RECENT));
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const query = searchTerm.trim();
    if (!query) {
      setStocks(initialStocks);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    const timeout = setTimeout(async () => {
      try {
        const results = await searchStocks(query);
        if (active) setStocks(results);
      } catch {
        if (active) setStocks([]);
      } finally {
        if (active) setLoading(false);
      }
    }, 250);

    return () => {
      active = false;
      clearTimeout(timeout);
    };
  }, [searchTerm, initialStocks]);

  const recordRecent = (symbol: string) => {
    const next = [
      symbol,
      ...recentSearches.filter((s) => s !== symbol),
    ].slice(0, MAX_RECENT);
    setRecentSearches(next);
    try {
      window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage access errors
    }
  };

  const handleSelectStock = (symbol: string) => {
    recordRecent(symbol);
    setOpen(false);
    setSearchTerm("");
    setStocks(initialStocks);
    onSelect?.();
  };

  return (
    <>
      {renderAs === "text" ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Search stocks"
          aria-expanded={open}
          title="Search stocks (⌘K)"
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-background/60 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-pointer"
        >
          <Search className="h-4 w-4 shrink-0" />
          <kbd className="hidden md:inline-flex items-center rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground">
            ⌘K
          </kbd>
        </button>
      ) : (
        <Button
          onClick={() => setOpen(true)}
          aria-expanded={open}
          className="search-btn"
        >
          <Search className="h-4 w-4" />
          <span>{label}</span>
        </Button>
      )}
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        className="search-dialog"
      >
        <div className="search-field">
          <CommandInput
            value={searchTerm}
            onValueChange={setSearchTerm}
            placeholder="Search stocks by symbol or company..."
            className="search-input"
          />
          {loading && <Loader2 className="search-loader" aria-hidden="true" />}
        </div>
        <CommandList className="search-list scrollbar-hide">
          {!isSearchMode && recentSearches.length > 0 && (
            <div className="border-b border-border px-4 py-2.5">
              <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                Recent
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recentSearches.map((sym) => (
                  <Link
                    key={sym}
                    href={`/stocks/${sym}`}
                    prefetch={false}
                    onClick={() => handleSelectStock(sym)}
                    className="rounded-md border border-border bg-muted/60 px-2 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {sym}
                  </Link>
                ))}
              </div>
            </div>
          )}
          {loading ? (
            <div className="search-list-empty" role="status" aria-live="polite">
              Searching stocks...
            </div>
          ) : displayStocks?.length === 0 ? (
            <div className="search-list-empty">
              {isSearchMode ? "No results found" : "No stocks available"}
            </div>
          ) : (
            <ul>
              <div className="search-count">
                {isSearchMode ? "Search results" : "Popular stocks"} (
                {displayStocks?.length || 0})
              </div>
              {displayStocks?.map((stock) => (
                <li key={stock.symbol} className="search-item">
                  <Link
                    href={`/stocks/${stock.symbol}`}
                    prefetch={false}
                    onClick={() => handleSelectStock(stock.symbol)}
                    className="search-item-link"
                  >
                    <TrendingUp className="h-4 w-4 text-muted-foreground" />
                    <div className="flex-1">
                      <div className="search-item-name">{stock.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {stock.symbol} | {stock.exchange} | {stock.type}
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
