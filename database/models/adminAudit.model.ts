import { Schema, model, models, type Document, type Model } from "mongoose";

export interface AdminAuditDocument extends Document {
  actorEmail: string;
  action: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
  createdAt: Date;
}

const AdminAuditSchema = new Schema<AdminAuditDocument>(
  {
    actorEmail: { type: String, required: true, index: true },
    action: { type: String, required: true, index: true },
    targetId: { type: String },
    metadata: { type: Schema.Types.Mixed },
    ip: { type: String },
    createdAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false },
);

export const AdminAuditModel: Model<AdminAuditDocument> =
  (models?.AdminAudit as Model<AdminAuditDocument>) ||
  model<AdminAuditDocument>("AdminAudit", AdminAuditSchema);

export default AdminAuditModel;
