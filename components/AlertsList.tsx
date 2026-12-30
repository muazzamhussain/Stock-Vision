"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { deleteAlert, updateAlert } from "@/lib/actions/alert.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SquarePen, Trash2, Loader2 } from "lucide-react";

interface AlertItem {
  _id: string;
  symbol: string;
  company: string;
  targetPrice: number;
  condition: "above" | "below" | string;
  isTriggered: boolean;
}

const AlertsList = ({ alerts }: { alerts: AlertItem[] }) => {
  const [deleting, setDeleting] = useState<string | null>(null);

  const [currentPrices, setCurrentPrices] = useState<Record<string, number>>(
    {},
  );
  const [loadingPrices, setLoadingPrices] = useState(true);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTargetPrice, setEditTargetPrice] = useState<string>("");
  const [editCondition, setEditCondition] = useState<"above" | "below">(
    "above",
  );
  const [editStatus, setEditStatus] = useState<"active" | "triggered">(
    "active",
  );
  const [pendingEdit, setPendingEdit] = useState(false);

  const editingAlert = useMemo(
    () => alerts.find((a) => a._id === editingId) || null,
    [alerts, editingId],
  );

  useEffect(() => {
    if (alerts.length === 0) {
      setLoadingPrices(false);
      return;
    }

    const uniqueSymbols = [...new Set(alerts.map((a) => a.symbol))];

    const fetchPrices = async () => {
      setLoadingPrices(true);
      const prices: Record<string, number> = {};

      for (const symbol of uniqueSymbols) {
        try {
          const res = await fetch(
            `/api/stock-quote?symbol=${encodeURIComponent(symbol)}`,
          );
          const data = await res.json();

          if (res.ok && data.currentPrice) {
            prices[symbol] = data.currentPrice;
          }
        } catch {
          // Keep UI usable if quote request fails
        }

        if (uniqueSymbols.length > 1) {
          await new Promise((resolve) => setTimeout(resolve, 300));
        }
      }

      setCurrentPrices(prices);
      setLoadingPrices(false);
    };

    void fetchPrices();

    const interval = setInterval(() => void fetchPrices(), 60000);
    return () => clearInterval(interval);
  }, [alerts]);

  const getPriceColor = (
    alert: AlertItem,
    currentPrice: number | undefined,
  ) => {
    if (!currentPrice) return "text-muted-foreground";

    if (alert.condition === "above") {
      return currentPrice >= alert.targetPrice
        ? "text-green-600 dark:text-green-400"
        : "text-red-600 dark:text-red-400";
    }
    return currentPrice <= alert.targetPrice
      ? "text-green-600 dark:text-green-400"
      : "text-red-600 dark:text-red-400";
  };

  const getPriceDiff = (alert: AlertItem, currentPrice: number | undefined) => {
    if (!currentPrice) return null;

    const diff = currentPrice - alert.targetPrice;
    const percentage = (diff / alert.targetPrice) * 100;

    return {
      diff: Math.abs(diff).toFixed(2),
      percentage: Math.abs(percentage).toFixed(2),
      isPositive: diff >= 0,
    };
  };

  const handleDelete = async (alertId: string) => {
    setDeleting(alertId);
    try {
      const result = await deleteAlert(alertId);
      if (result.success) {
        toast.success("Alert deleted successfully.");
        window.location.reload();
      } else {
        toast.error(result.error || "Failed to delete alert.");
      }
    } catch {
      toast.error("Failed to delete alert.");
    } finally {
      setDeleting(null);
    }
  };

  const openEdit = (alert: AlertItem) => {
    setEditingId(alert._id);
    setEditTargetPrice(String(alert.targetPrice ?? ""));
    setEditCondition(alert.condition === "below" ? "below" : "above");
    setEditStatus(alert.isTriggered ? "triggered" : "active");
  };

  const submitEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingId) return;

    setPendingEdit(true);
    try {
      const price = parseFloat(editTargetPrice);
      if (isNaN(price) || price <= 0) {
        toast.error("Please enter a valid price.");
        setPendingEdit(false);
        return;
      }

      const result = await updateAlert(
        editingId,
        price,
        editCondition,
        editStatus,
      );
      if (result.success) {
        toast.success("Alert updated successfully.");
        setEditingId(null);
        window.location.reload();
      } else {
        toast.error(result.error || "Failed to update alert.");
      }
    } catch {
      toast.error("Failed to update alert.");
    } finally {
      setPendingEdit(false);
    }
  };

  if (alerts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
        <p className="text-lg font-medium text-foreground">No alerts yet</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Set alerts from your watchlist to get notified when prices hit your
          targets.
        </p>
      </div>
    );
  }

  return (
    <>
      {/* Mobile / Small Device Card Layout */}
      <div className="space-y-3 md:hidden">
        {alerts.map((alert) => {
          const currentPrice = currentPrices[alert.symbol];
          const priceDiff = getPriceDiff(alert, currentPrice);

          return (
            <div
              key={alert._id}
              className="rounded-xl border border-border bg-card p-4 shadow-sm space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={`/stocks/${alert.symbol}`}
                    className="text-base font-bold text-foreground hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors"
                  >
                    {alert.symbol}
                  </Link>
                  <p className="text-xs text-muted-foreground truncate">
                    {alert.company}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    alert.isTriggered
                      ? "bg-muted text-muted-foreground"
                      : "bg-green-500/15 text-green-700 dark:text-green-400"
                  }`}
                >
                  {alert.isTriggered ? "Triggered" : "Active"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 rounded-lg border border-border bg-muted/40 p-3">
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Current
                  </p>
                  <div
                    className={`mt-0.5 text-base font-semibold ${getPriceColor(alert, currentPrice)}`}
                  >
                    {loadingPrices ? (
                      <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                    ) : currentPrice !== undefined ? (
                      `$${currentPrice.toFixed(2)}`
                    ) : (
                      <span className="text-muted-foreground">N/A</span>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                    Target ({alert.condition === "above" ? "↑" : "↓"})
                  </p>
                  <p className="mt-0.5 text-base font-semibold text-yellow-600 dark:text-yellow-400">
                    ${alert.targetPrice.toFixed(2)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-0.5">
                <div className="text-xs">
                  {loadingPrices ? (
                    <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                  ) : priceDiff ? (
                    <span
                      className={`font-medium ${
                        priceDiff.isPositive
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {priceDiff.isPositive ? "+" : "-"}${priceDiff.diff} (
                      {priceDiff.isPositive ? "+" : "-"}
                      {priceDiff.percentage}%)
                    </span>
                  ) : (
                    <span className="text-muted-foreground">
                      {alert.condition === "above"
                        ? "Trigger above target"
                        : "Trigger below target"}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => openEdit(alert)}
                    disabled={deleting === alert._id}
                    aria-label={`Edit alert for ${alert.symbol}`}
                    className="h-9 px-3 cursor-pointer"
                  >
                    <SquarePen className="h-4 w-4 mr-1.5" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(alert._id)}
                    disabled={deleting === alert._id}
                    aria-label={`Delete alert for ${alert.symbol}`}
                    className="h-9 w-9 p-0 text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
                  >
                    {deleting === alert._id ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Table Layout */}
      <div className="hidden md:block rounded-2xl border border-border bg-card overflow-hidden overflow-x-auto shadow-sm">
        <div className="grid grid-cols-8 gap-4 px-6 py-4 border-b border-border bg-muted/50 text-sm font-medium text-muted-foreground min-w-[760px]">
          <div>Symbol</div>
          <div>Company</div>
          <div>Current</div>
          <div>Target</div>
          <div>Diff</div>
          <div>Condition</div>
          <div>Status</div>
          <div className="text-right">Action</div>
        </div>

        {alerts.map((alert) => {
          const currentPrice = currentPrices[alert.symbol];
          const priceDiff = getPriceDiff(alert, currentPrice);

          return (
            <div
              key={alert._id}
              className="grid grid-cols-8 gap-4 px-6 py-4 border-b last:border-b-0 border-border items-center hover:bg-muted/30 transition min-w-[760px]"
            >
              <div className="font-semibold text-foreground">
                <Link
                  href={`/stocks/${alert.symbol}`}
                  className="hover:text-yellow-600 dark:hover:text-yellow-400 transition-colors"
                >
                  {alert.symbol}
                </Link>
              </div>

              <div className="text-muted-foreground truncate">
                {alert.company}
              </div>

              <div
                className={`font-medium ${getPriceColor(alert, currentPrice)}`}
              >
                {loadingPrices ? (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                ) : currentPrice !== undefined ? (
                  `$${currentPrice.toFixed(2)}`
                ) : (
                  <span className="text-muted-foreground">N/A</span>
                )}
              </div>

              <div className="text-yellow-600 dark:text-yellow-400 font-medium">
                ${alert.targetPrice.toFixed(2)}
              </div>

              <div className="text-sm">
                {loadingPrices ? (
                  <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />
                ) : priceDiff ? (
                  <span
                    className={
                      priceDiff.isPositive
                        ? "text-green-600 dark:text-green-400"
                        : "text-red-600 dark:text-red-400"
                    }
                  >
                    {priceDiff.isPositive ? "+" : "-"}${priceDiff.diff}
                    <br />
                    <span className="text-xs opacity-75">
                      {priceDiff.isPositive ? "+" : "-"}
                      {priceDiff.percentage}%
                    </span>
                  </span>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </div>

              <div className="text-foreground">
                {alert.condition === "above" ? "↑ Above" : "↓ Below"}
              </div>

              <div
                className={
                  alert.isTriggered
                    ? "text-muted-foreground"
                    : "text-green-600 dark:text-green-400 font-medium"
                }
              >
                {alert.isTriggered ? "Triggered" : "Active"}
              </div>

              <div className="text-right flex items-center justify-end gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openEdit(alert)}
                  disabled={deleting === alert._id}
                  className="text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 cursor-pointer"
                >
                  <SquarePen className="h-4 w-4" />
                </Button>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(alert._id)}
                  disabled={deleting === alert._id}
                  className="text-red-600 dark:text-red-400 hover:bg-red-500/10 cursor-pointer"
                >
                  {deleting === alert._id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Trash2 className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Dialog */}
      <Dialog
        open={!!editingId}
        onOpenChange={(open) => !open && setEditingId(null)}
      >
        <DialogContent className="bg-card border-border text-foreground max-w-md">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-foreground">
              Edit Alert {editingAlert ? `for ${editingAlert.symbol}` : ""}
            </DialogTitle>

            {editingAlert && currentPrices[editingAlert.symbol] !== undefined && (
              <p className="text-sm text-muted-foreground mt-1">
                Current price:{" "}
                <span className="text-green-600 dark:text-green-400 font-medium">
                  ${currentPrices[editingAlert.symbol].toFixed(2)}
                </span>
              </p>
            )}
          </DialogHeader>

          <form onSubmit={submitEdit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="editTargetPrice">Target Price ($)</Label>
              <Input
                id="editTargetPrice"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="Enter target price"
                value={editTargetPrice}
                onChange={(e) => setEditTargetPrice(e.target.value)}
                required
              />

              {editingAlert &&
                currentPrices[editingAlert.symbol] !== undefined &&
                editTargetPrice && (
                  <p className="text-xs text-muted-foreground">
                    {(() => {
                      const cp = currentPrices[editingAlert.symbol];
                      const tp = parseFloat(editTargetPrice);
                      if (isNaN(tp) || tp <= 0) return null;
                      const diff = cp - tp;
                      const pct = ((diff / tp) * 100).toFixed(2);
                      return (
                        <span
                          className={
                            diff >= 0
                              ? "text-green-600 dark:text-green-400"
                              : "text-red-600 dark:text-red-400"
                          }
                        >
                          Current is {diff >= 0 ? "+" : ""}${diff.toFixed(2)} (
                          {diff >= 0 ? "+" : ""}
                          {pct}%) from target
                        </span>
                      );
                    })()}
                  </p>
                )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="editCondition">Condition</Label>
              <Select
                value={editCondition}
                onValueChange={(v) => setEditCondition(v as "above" | "below")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="above">Price goes above target</SelectItem>
                  <SelectItem value="below">Price drops below target</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="editStatus">Status</Label>
              <Select
                value={editStatus}
                onValueChange={(v) => setEditStatus(v as "active" | "triggered")}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="triggered">
                    Non active (triggered)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              type="submit"
              disabled={pendingEdit}
              className="yellow-btn w-full"
            >
              {pendingEdit ? "Updating..." : "Update Alert"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AlertsList;
