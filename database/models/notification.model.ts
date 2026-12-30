import { Schema, model, models, type Document, type Model } from "mongoose";

export type NotificationType = "info" | "warning" | "alert" | "announcement";

export interface NotificationDocument extends Document {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  sentBy?: string;
  createdAt: Date;
}

const NotificationSchema = new Schema<NotificationDocument>(
  {
    userId: { type: String, required: true, index: true },
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ["info", "warning", "alert", "announcement"],
      default: "info",
    },
    read: { type: Boolean, default: false, index: true },
    sentBy: { type: String },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false },
);

export const NotificationModel: Model<NotificationDocument> =
  (models?.Notification as Model<NotificationDocument>) ||
  model<NotificationDocument>("Notification", NotificationSchema);

export default NotificationModel;
