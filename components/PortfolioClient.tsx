"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  ArrowUpRight,
  Briefcase,
  Loader2,
  Plus,
  Search,
  SquarePen,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  deleteHolding,
  upsertHolding,
  type SerializedHolding,
} from "@/lib/actions/portfolio.actions";
import { searchStocks } from "@/lib/actions/finnhub.actions";
import { computePnL, type PnLSummary, type QuoteInput } from "@/lib/portfolio/pnl";
import { usePriceStream } from "@/lib/market/stream";
import { PortfolioCharts } from "@/components/PortfolioCharts";

function formatMoney(value: number): string {
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function pnlClass(value: number): string {
  if (value > 0) return "text-green-600 dark:text-green-400";
  if (value < 0) return "text-red-600 dark:text-red-400";
  return "text-muted-foreground";
}

export function PortfolioClient({
  holdings,
  summary: initialSummary,
}: {
  holdings: SerializedHolding[];
  summary: PnLSummary;
}) {
  const router = useRouter();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingMode, setEditingMode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [symbol, setSymbol] = useState("");
  const [quantity, setQuantity] = useState("");
  const [averageCost, setAverageCost] = useState("");
  const [sector, setSector] = useState("");

  // Autocomplete suggestion state
  const [suggestions, setSuggestions] = useState<StockWithWatchlistStatus[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Live streaming quotes (WS with REST fallback)
  const symbols = useMemo(() => holdings.map((h) => h.symbol), [holdings]);
  const { quotes: streamQuotes, status: streamStatus } = usePriceStream(symbols);

  // Merge live stream quotes onto server-rendered holdings
  const { liveHoldings, liveSummary } = useMemo(() => {
    if (Object.keys(streamQuotes).length === 0) {
      return { liveHoldings: holdings, liveSummary: initialSummary };
    }

    const quoteMap: Record<string, QuoteInput> = {};
    const updatedHoldings = holdings.map((h) => {
      const live = streamQuotes[h.symbol];
      const currentPrice = live?.price ?? h.currentPrice;
      quoteMap[h.symbol] = {
        currentPrice,
        previousClose: h.previousClose,
      };
      const positionValue = h.quantity * currentPrice;
      const positionCost = h.quantity * h.averageCost;
      const unrealizedPnL = positionValue - positionCost;
      const unrealizedPnLPercent =
        positionCost > 0 ? (unrealizedPnL / positionCost) * 100 : 0;

      return {
        ...h,
        currentPrice,
        positionValue,
        positionCost,
        unrealizedPnL,
        unrealizedPnLPercent,
      };
    });

    const updatedSummary = computePnL(
      updatedHoldings.map((h) => ({
        symbol: h.symbol,
        quantity: h.quantity,
        averageCost: h.averageCost,
        sector: h.sector,
      })),
      quoteMap,
    );

    return { liveHoldings: updatedHoldings, liveSummary: updatedSummary };
  }, [holdings, initialSummary, streamQuotes]);

  // Debounced stock symbol search while modal is open
  useEffect(() => {
    if (!dialogOpen || editingMode) return;

    const query = symbol.trim();
    let active = true;
    setLoadingSuggestions(true);

    const timer = setTimeout(async () => {
      try {
        const results = await searchStocks(query || undefined);
        if (active) setSuggestions(results.slice(0, 8));
      } catch {
        if (active) setSuggestions([]);
      } finally {
        if (active) setLoadingSuggestions(false);
      }
    }, query ? 250 : 0);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [symbol, dialogOpen, editingMode]);

  const openAdd = () => {
    setEditingMode(false);
    setSymbol("");
    setQuantity("");
    setAverageCost("");
    setSector("");
    setShowSuggestions(true);
    setDialogOpen(true);
  };

  const openEdit = (h: SerializedHolding) => {
    setEditingMode(true);
    setSymbol(h.symbol);
    setQuantity(String(h.quantity));
    setAverageCost(String(h.averageCost));
    setSector(h.sector === "Unclassified" ? "" : h.sector);
    setShowSuggestions(false);
    setDialogOpen(true);
  };

  const selectSuggestion = (item: StockWithWatchlistStatus) => {
    setSymbol(item.symbol.toUpperCase());
    setShowSuggestions(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await upsertHolding({
        symbol,
        quantity: Number.parseFloat(quantity),
        averageCost: Number.parseFloat(averageCost),
        sector: sector || "Unclassified",
      });
      if (res.success) {
        toast.success(`Saved ${symbol.toUpperCase()} to your portfolio.`);
        setDialogOpen(false);
        router.refresh();
      } else {
        toast.error(res.error || "Could not save holding.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string, sym: string) => {
    setDeletingId(id);
    try {
      const res = await deleteHolding(id);
      if (res.success) {
        toast.success(`Removed ${sym} from your portfolio.`);
        router.refresh();
      } else {
        toast.error(res.error || "Could not remove holding.");
      }
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Your Portfolio
            </h1>
            {holdings.length > 0 && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                  streamStatus === "connected"
                    ? "border-green-500/30 bg-green-500/10 text-green-700 dark:text-green-400"
                    : streamStatus === "fallback"
                      ? "border-yellow-500/30 bg-yellow-500/10 text-yellow-700 dark:text-yellow-400"
                      : "border-border bg-muted text-muted-foreground"
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    streamStatus === "connected"
                      ? "bg-green-500"
                      : streamStatus === "fallback"
                        ? "bg-yellow-500"
                        : "bg-muted-foreground animate-pulse"
                  }`}
                />
                {streamStatus === "connected"
                  ? "Live"
                  : streamStatus === "fallback"
                    ? "Polling"
                    : "Connecting"}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Track holdings, cost basis, unrealized P&amp;L, and allocation
          </p>
        </div>
        <Button
          type="button"
          onClick={openAdd}
          className="bg-yellow-500 text-gray-950 hover:bg-yellow-400 cursor-pointer"
        >
          <Plus className="h-4 w-4 mr-1.5" />
          Add Holding
        </Button>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border bg-card p-5 space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Total Value
          </p>
          <p className="text-2xl font-bold text-foreground">
            {formatMoney(liveSummary.totalValue)}
          </p>
          <p className="text-xs text-muted-foreground">
            {liveHoldings.length}{" "}
            {liveHoldings.length === 1 ? "position" : "positions"}
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Total Cost
          </p>
          <p className="text-2xl font-bold text-foreground">
            {formatMoney(liveSummary.totalCost)}
          </p>
          <p className="text-xs text-muted-foreground">Cost basis</p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Unrealized P&amp;L
          </p>
          <p
            className={`text-2xl font-bold ${pnlClass(liveSummary.unrealizedPnL)}`}
          >
            {liveSummary.unrealizedPnL >= 0 ? "+" : ""}
            {formatMoney(liveSummary.unrealizedPnL)}
          </p>
          <p
            className={`text-xs font-medium ${pnlClass(liveSummary.unrealizedPnLPercent)}`}
          >
            {liveSummary.unrealizedPnLPercent >= 0 ? "+" : ""}
            {liveSummary.unrealizedPnLPercent.toFixed(2)}%
          </p>
        </div>
        <div className="rounded-xl border border-border bg-card p-5 space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            Today&apos;s P&amp;L
          </p>
          <p className={`text-2xl font-bold ${pnlClass(liveSummary.todayPnL)}`}>
            {liveSummary.todayPnL >= 0 ? "+" : ""}
            {formatMoney(liveSummary.todayPnL)}
          </p>
          <p className="text-xs text-muted-foreground">vs. previous close</p>
        </div>
      </section>

      {liveHoldings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-yellow-500/10 text-yellow-600 dark:text-yellow-400">
            <Briefcase className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <p className="text-lg font-semibold text-foreground">
              No holdings yet
            </p>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              Add your first stock position to start tracking live value,
              profit/loss, and sector allocation.
            </p>
          </div>
          <Button
            type="button"
            onClick={openAdd}
            className="bg-yellow-500 text-gray-950 hover:bg-yellow-400 cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add First Holding
          </Button>
        </div>
      ) : (
        <>
          {/* Interactive Recharts Visualizations */}
          <PortfolioCharts holdings={liveHoldings} summary={liveSummary} />

          {/* Mobile Cards */}
          <div className="space-y-3 md:hidden">
            {liveHoldings.map((h) => (
              <div
                key={h._id}
                className="rounded-xl border border-border bg-card p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Link
                      href={`/stocks/${h.symbol}`}
                      className="inline-flex items-center gap-1 font-bold text-foreground hover:text-yellow-600 dark:hover:text-yellow-400"
                    >
                      {h.symbol}
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                    <p className="text-xs text-muted-foreground">{h.sector}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-foreground">
                      {formatMoney(h.positionValue)}
                    </p>
                    <p
                      className={`text-xs font-medium ${pnlClass(h.unrealizedPnL)}`}
                    >
                      {h.unrealizedPnL >= 0 ? "+" : ""}
                      {formatMoney(h.unrealizedPnL)} (
                      {h.unrealizedPnLPercent.toFixed(2)}%)
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 rounded-lg bg-muted/40 p-2.5 text-xs">
                  <div>
                    <p className="text-muted-foreground">Qty</p>
                    <p className="font-semibold">{h.quantity}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Avg Cost</p>
                    <p className="font-semibold">{formatMoney(h.averageCost)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Price</p>
                    <p className="font-semibold">{formatMoney(h.currentPrice)}</p>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(h)}
                    className="cursor-pointer"
                  >
                    <SquarePen className="h-3.5 w-3.5 mr-1" />
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={deletingId === h._id}
                    onClick={() => handleDelete(h._id, h.symbol)}
                    className="text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
                  >
                    {deletingId === h._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-border bg-card shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5 font-medium">Symbol</th>
                  <th className="px-5 py-3.5 font-medium">Sector</th>
                  <th className="px-5 py-3.5 font-medium text-right">Qty</th>
                  <th className="px-5 py-3.5 font-medium text-right">Avg Cost</th>
                  <th className="px-5 py-3.5 font-medium text-right">Price</th>
                  <th className="px-5 py-3.5 font-medium text-right">Value</th>
                  <th className="px-5 py-3.5 font-medium text-right">P&amp;L</th>
                  <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {liveHoldings.map((h) => (
                  <tr
                    key={h._id}
                    className="hover:bg-muted/30 transition-colors"
                  >
                    <td className="px-5 py-3.5 font-semibold">
                      <Link
                        href={`/stocks/${h.symbol}`}
                        className="inline-flex items-center gap-1 hover:text-yellow-600 dark:hover:text-yellow-400"
                      >
                        {h.symbol}
                        <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-muted-foreground">
                      {h.sector}
                    </td>
                    <td className="px-5 py-3.5 text-right">{h.quantity}</td>
                    <td className="px-5 py-3.5 text-right">
                      {formatMoney(h.averageCost)}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {formatMoney(h.currentPrice)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold">
                      {formatMoney(h.positionValue)}
                    </td>
                    <td
                      className={`px-5 py-3.5 text-right font-medium ${pnlClass(h.unrealizedPnL)}`}
                    >
                      {h.unrealizedPnL >= 0 ? "+" : ""}
                      {formatMoney(h.unrealizedPnL)}
                      <div className="text-xs opacity-80">
                        {h.unrealizedPnLPercent >= 0 ? "+" : ""}
                        {h.unrealizedPnLPercent.toFixed(2)}%
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => openEdit(h)}
                          className="cursor-pointer"
                        >
                          <SquarePen className="h-4 w-4" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={deletingId === h._id}
                          onClick={() => handleDelete(h._id, h.symbol)}
                          className="text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
                        >
                          {deletingId === h._id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Add / Edit Dialog with Stock Suggestions */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border text-foreground max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingMode ? `Edit ${symbol}` : "Add Portfolio Holding"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2 relative">
              <Label htmlFor="holding-symbol">Symbol</Label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="holding-symbol"
                  value={symbol}
                  disabled={editingMode}
                  autoComplete="off"
                  onFocus={() => {
                    if (!editingMode) setShowSuggestions(true);
                  }}
                  onChange={(e) => {
                    setSymbol(e.target.value.toUpperCase());
                    setShowSuggestions(true);
                  }}
                  placeholder="Search AAPL, MSFT, NVDA..."
                  className="pl-9 pr-8"
                  required
                />
                {loadingSuggestions && !editingMode && (
                  <Loader2 className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 animate-spin text-muted-foreground" />
                )}
              </div>

              {showSuggestions && !editingMode && suggestions.length > 0 && (
                <div className="absolute z-50 mt-1 w-full max-h-56 overflow-y-auto rounded-lg border border-border bg-popover p-1 shadow-lg">
                  <p className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    {symbol.trim() ? "Suggestions" : "Popular Stocks"}
                  </p>
                  {suggestions.map((item) => (
                    <button
                      key={`${item.symbol}-${item.exchange}`}
                      type="button"
                      onClick={() => selectSuggestion(item)}
                      className="flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-2 text-left text-sm transition-colors hover:bg-muted cursor-pointer"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-foreground">
                          {item.symbol}
                        </span>
                        <span className="ml-2 text-xs text-muted-foreground truncate">
                          {item.name}
                        </span>
                      </div>
                      <span className="shrink-0 text-[10px] uppercase text-muted-foreground">
                        {item.exchange}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="holding-qty">Quantity</Label>
                <Input
                  id="holding-qty"
                  type="number"
                  step="any"
                  min="0.0001"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder="10"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="holding-cost">Average Cost ($)</Label>
                <Input
                  id="holding-cost"
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={averageCost}
                  onChange={(e) => setAverageCost(e.target.value)}
                  placeholder="150.00"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="holding-sector">Sector (optional)</Label>
              <Input
                id="holding-sector"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                placeholder="Technology"
              />
            </div>
            <DialogFooter>
              <Button
                type="submit"
                disabled={saving}
                className="yellow-btn w-full"
              >
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {editingMode ? "Update Holding" : "Save Holding"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default PortfolioClient;
