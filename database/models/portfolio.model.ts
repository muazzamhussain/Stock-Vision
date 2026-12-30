import { Schema, model, models, type Document, type Model } from "mongoose";

export interface PortfolioHolding {
  _id?: string;
  userId: string;
  symbol: string;
  quantity: number;
  averageCost: number;
  sector?: string;
  purchasedAt: Date;
}

export interface PortfolioHoldingDocument extends Document {
  userId: string;
  symbol: string;
  quantity: number;
  averageCost: number;
  sector?: string;
  purchasedAt: Date;
}

const PortfolioSchema = new Schema<PortfolioHoldingDocument>(
  {
    userId: { type: String, required: true, index: true },
    symbol: { type: String, required: true, uppercase: true, trim: true },
    quantity: { type: Number, required: true, min: 0 },
    averageCost: { type: Number, required: true, min: 0 },
    sector: { type: String, default: "Unclassified", trim: true },
    purchasedAt: { type: Date, default: Date.now },
  },
  { timestamps: false },
);

PortfolioSchema.index({ userId: 1, symbol: 1 }, { unique: true });

export const PortfolioModel: Model<PortfolioHoldingDocument> =
  (models?.Portfolio as Model<PortfolioHoldingDocument>) ||
  model<PortfolioHoldingDocument>("Portfolio", PortfolioSchema);

export default PortfolioModel;
