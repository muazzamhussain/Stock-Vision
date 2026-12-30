import { Schema, model, models, type Document } from "mongoose";

export type AlertCondition =
  | "above"
  | "below"
  | "percent_change"
  | "rsi_threshold"
  | "volume_spike"
  | "week_52_high"
  | "week_52_low";

export const ALERT_CONDITIONS: AlertCondition[] = [
  "above",
  "below",
  "percent_change",
  "rsi_threshold",
  "volume_spike",
  "week_52_high",
  "week_52_low",
];

// Plain TypeScript type for Inngest and lean query results
export interface PriceAlert {
  _id: string;
  userId: string;
  symbol: string;
  company: string;
  targetPrice: number;
  condition: AlertCondition;
  thresholdValue?: number;
  lookbackPeriod?: string;
  isTriggered: boolean;
  createdAt: Date;
}

// Mongoose document type
export interface PriceAlertDocument extends Document {
  userId: string;
  symbol: string;
  company: string;
  targetPrice: number;
  condition: AlertCondition;
  thresholdValue?: number;
  lookbackPeriod?: string;
  isTriggered: boolean;
  createdAt: Date;
}

const PriceAlertSchema = new Schema<PriceAlertDocument>(
  {
    userId: {
      type: String,
      required: true,
      index: true,
    },
    symbol: {
      type: String,
      required: true,
      uppercase: true,
      trim: true,
    },
    company: {
      type: String,
      required: true,
      trim: true,
    },
    targetPrice: {
      type: Number,
      required: true,
    },
    condition: {
      type: String,
      required: true,
      enum: ALERT_CONDITIONS,
    },
    thresholdValue: {
      type: Number,
      required: false,
    },
    lookbackPeriod: {
      type: String,
      required: false,
      trim: true,
    },
    isTriggered: {
      type: Boolean,
      default: false,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: false,
  },
);

PriceAlertSchema.index({ isTriggered: 1 });
PriceAlertSchema.index({ userId: 1, symbol: 1 });

const PriceAlertModel =
  models.PriceAlert ||
  model<PriceAlertDocument>("PriceAlert", PriceAlertSchema);

export default PriceAlertModel;
