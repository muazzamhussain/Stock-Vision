import { Schema, model, models, type Document, type Model } from "mongoose";

export type OtpPurpose = "signup" | "change_email";

export interface EmailOtpDocument extends Document {
  email: string;
  purpose: OtpPurpose;
  codeHash: string;
  userId?: string;
  attempts: number;
  verified: boolean;
  expiresAt: Date;
  createdAt: Date;
}

const EmailOtpSchema = new Schema<EmailOtpDocument>(
  {
    email: { type: String, required: true, lowercase: true, trim: true, index: true },
    purpose: {
      type: String,
      enum: ["signup", "change_email"],
      required: true,
      index: true,
    },
    codeHash: { type: String, required: true },
    userId: { type: String },
    attempts: { type: Number, default: 0 },
    verified: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false },
);

EmailOtpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
EmailOtpSchema.index({ email: 1, purpose: 1 });

export const EmailOtpModel: Model<EmailOtpDocument> =
  (models?.EmailOtp as Model<EmailOtpDocument>) ||
  model<EmailOtpDocument>("EmailOtp", EmailOtpSchema);

export default EmailOtpModel;
