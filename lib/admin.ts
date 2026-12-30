import { notFound } from "next/navigation";
import { getSessionCached } from "@/lib/auth-cache";
import { getAdminEmails } from "@/lib/env";
import { connectToDatabase } from "@/database/mongoose";
import { AdminAuditModel } from "@/database/models/adminAudit.model";

export async function requireAdmin() {
  const session = await getSessionCached();
  const email = session?.user?.email?.toLowerCase();
  const allowlist = getAdminEmails();

  if (!email || !allowlist.includes(email)) {
    notFound();
  }

  return session!.user;
}

export async function logAdminAction(params: {
  actorEmail: string;
  action: string;
  targetId?: string;
  metadata?: Record<string, unknown>;
  ip?: string;
}) {
  await connectToDatabase();
  await AdminAuditModel.create({
    actorEmail: params.actorEmail,
    action: params.action,
    targetId: params.targetId,
    metadata: params.metadata,
    ip: params.ip,
    createdAt: new Date(),
  });
}
