import { Schema, model, models, type Document } from "mongoose";

// Plain TypeScript type for Inngest and lean query results
export interface PriceAlert {
  _id: string;
  userId: string;
  symbol: string;
  company: string;
  targetPrice: number;
  condition: "above" | "below";
  isTriggered: boolean;
  createdAt: Date;
}

// Mongoose document type
export interface PriceAlertDocument extends Document {
  userId: string;
  symbol: string;
  company: string;
  targetPrice: number;
  condition: "above" | "below";
  isTriggered: boolean;
  createdAt: Date;
}

// Mongoose schema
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
      enum: ["above", "below"],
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
  }
);

// Indexes for efficient querying
PriceAlertSchema.index({ isTriggered: 1 });
PriceAlertSchema.index({ userId: 1, symbol: 1 });

// Prevent model recompilation during Next.js hot reload
const PriceAlertModel =
  models.PriceAlert ||
  model<PriceAlertDocument>("PriceAlert", PriceAlertSchema);

export default PriceAlertModel;
