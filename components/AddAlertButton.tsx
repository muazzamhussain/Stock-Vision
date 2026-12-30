"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { createAlert } from "@/lib/actions/alert.actions";
import type { AlertCondition } from "@/database/models/priceAlert.model";
import { Siren } from "lucide-react";

const CONDITION_META: Record<
  AlertCondition,
  { label: string; valueLabel?: string; placeholder?: string }
> = {
  above: {
    label: "Price above target",
    valueLabel: "Target Price ($)",
    placeholder: "Enter target price",
  },
  below: {
    label: "Price below target",
    valueLabel: "Target Price ($)",
    placeholder: "Enter target price",
  },
  percent_change: {
    label: "Percent change (%)",
    valueLabel: "Change Threshold (%)",
    placeholder: "e.g. 5 or -5",
  },
  rsi_threshold: {
    label: "RSI threshold",
    valueLabel: "RSI Level (0-100)",
    placeholder: "e.g. 30 or 70",
  },
  volume_spike: {
    label: "Volume spike (multiplier)",
    valueLabel: "Volume Multiplier (x avg)",
    placeholder: "e.g. 2",
  },
  week_52_high: {
    label: "52-week high",
  },
  week_52_low: {
    label: "52-week low",
  },
};

const AddAlertButton = ({
  symbol,
  company,
}: {
  symbol: string;
  company: string;
}) => {
  const [open, setOpen] = useState(false);
  const [valueInput, setValueInput] = useState<string>("");
  const [condition, setCondition] = useState<AlertCondition>("above");
  const [pending, setPending] = useState(false);

  const meta = CONDITION_META[condition];
  const needsPrice = condition === "above" || condition === "below";
  const needsThreshold = Boolean(meta.valueLabel) && !needsPrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);

    try {
      const numericVal = parseFloat(valueInput);
      if (needsPrice && (isNaN(numericVal) || numericVal <= 0)) {
        toast.error("Please enter a valid target price.");
        return;
      }
      if (needsThreshold && isNaN(numericVal)) {
        toast.error("Please enter a valid threshold value.");
        return;
      }

      const result = await createAlert(
        symbol,
        company,
        needsPrice ? numericVal : 0,
        condition,
        needsThreshold ? numericVal : undefined,
      );

      if (result.success) {
        toast.success(`Alert set for ${symbol} (${meta.label})`);
        setOpen(false);
        setValueInput("");
      } else {
        toast.error(result.error || "Failed to create alert.");
      }
    } catch {
      toast.error("Failed to create alert.");
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          variant="outline"
          size="lg"
          aria-label={`Set alert for ${symbol}`}
          className="text-yellow-600 dark:text-yellow-400 hover:bg-yellow-500/10 cursor-pointer"
        >
          <Siren className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-card border-border text-foreground max-w-md">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">
            Set Alert for {symbol}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor={`alert-condition-${symbol}`}>Condition</Label>
            <Select
              value={condition}
              onValueChange={(v) => {
                setCondition(v as AlertCondition);
                setValueInput("");
              }}
            >
              <SelectTrigger id={`alert-condition-${symbol}`}>
                <SelectValue placeholder="Select condition" />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(CONDITION_META) as AlertCondition[]).map((key) => (
                  <SelectItem key={key} value={key}>
                    {CONDITION_META[key].label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {meta.valueLabel && (
            <div className="space-y-2">
              <Label htmlFor={`alert-val-${symbol}`}>{meta.valueLabel}</Label>
              <Input
                id={`alert-val-${symbol}`}
                type="number"
                step="any"
                min={needsPrice ? "0.01" : undefined}
                placeholder={meta.placeholder}
                value={valueInput}
                onChange={(e) => setValueInput(e.target.value)}
                required
              />
            </div>
          )}

          <Button type="submit" disabled={pending} className="yellow-btn w-full">
            {pending ? "Saving..." : "Create Alert"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddAlertButton;
