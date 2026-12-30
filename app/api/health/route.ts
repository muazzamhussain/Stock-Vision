import { NextResponse } from "next/server";
import { connectToDatabase } from "@/database/mongoose";
import { logger } from "@/lib/logger";

export const dynamic = "force-dynamic";

async function pingDatabase(timeoutMs: number): Promise<"ok" | "error"> {
  let timer: NodeJS.Timeout | undefined;
  try {
    await Promise.race([
      connectToDatabase(),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("DB ping timeout")), timeoutMs);
      }),
    ]);
    return "ok";
  } catch (error) {
    logger.error("Health check database ping failed", {
      route: "/api/health",
      error,
    });
    return "error";
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function GET() {
  const db = await pingDatabase(2000);
  const inngest =
    process.env.INNGEST_EVENT_KEY || process.env.INNGEST_DEV
      ? "configured"
      : "unconfigured";
  const ok = db === "ok";

  return NextResponse.json(
    {
      ok,
      db,
      inngest,
      timestamp: new Date().toISOString(),
    },
    { status: ok ? 200 : 503 },
  );
}
