import { NextRequest, NextResponse } from "next/server";
import {
  unsubscribeByToken,
  resubscribeByToken,
} from "@/lib/actions/emailPreferences.actions";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { logger } from "@/lib/logger";

async function checkUnsubscribeRateLimit(request: NextRequest) {
  const ip = getClientIp(request.headers);
  const limitResult = await rateLimit(ip, {
    limit: 20,
    windowMs: 60_000,
    prefix: "unsubscribe",
  });
  if (!limitResult.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(limitResult.retryAfter) },
      },
    );
  }
  return null;
}

export async function GET(request: NextRequest) {
  const limited = await checkUnsubscribeRateLimit(request);
  if (limited) return limited;

  const requestId = request.headers.get("x-request-id") ?? undefined;
  const token = request.nextUrl.searchParams.get("token");

  if (!token) {
    return new NextResponse("Missing unsubscribe token", { status: 400 });
  }

  const result = await unsubscribeByToken(token);

  if (!result.success) {
    logger.warn("Invalid unsubscribe token received", {
      requestId,
      route: "/api/unsubscribe",
    });
    return new NextResponse("Invalid unsubscribe token", { status: 400 });
  }

  const redirectUrl = new URL("/unsubscribed", request.url);
  redirectUrl.searchParams.set("token", token);
  return NextResponse.redirect(redirectUrl);
}

export async function POST(request: NextRequest) {
  const limited = await checkUnsubscribeRateLimit(request);
  if (limited) return limited;

  const requestId = request.headers.get("x-request-id") ?? undefined;
  const token = request.nextUrl.searchParams.get("token");

  if (!token) {
    return new NextResponse("Missing unsubscribe token", { status: 400 });
  }

  const result = await resubscribeByToken(token);

  if (!result.success) {
    logger.warn("Invalid resubscribe token received", {
      requestId,
      route: "/api/unsubscribe",
    });
    return new NextResponse("Invalid unsubscribe token", { status: 400 });
  }

  const redirectUrl = new URL("/unsubscribed", request.url);
  redirectUrl.searchParams.set("token", token);
  redirectUrl.searchParams.set("resubscribed", "true");
  return NextResponse.redirect(redirectUrl);
}
