import { logger } from "@/lib/logger";

export interface RateLimitOptions {
  limit: number;
  windowMs: number;
  prefix?: string;
}

export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfter: number;
}

interface BucketEntry {
  count: number;
  resetAt: number;
}

const memoryStore = new Map<string, BucketEntry>();

function cleanupExpired(now: number) {
  if (memoryStore.size < 5000) return;
  for (const [key, entry] of memoryStore.entries()) {
    if (entry.resetAt <= now) {
      memoryStore.delete(key);
    }
  }
}

async function checkUpstashLimit(
  key: string,
  options: RateLimitOptions,
): Promise<RateLimitResult | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const windowSec = Math.max(1, Math.ceil(options.windowMs / 1000));
  const now = Date.now();

  try {
    const response = await fetch(`${url}/pipeline`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        ["INCR", key],
        ["EXPIRE", key, windowSec, "NX"],
        ["TTL", key],
      ]),
      cache: "no-store",
    });

    if (!response.ok) return null;

    const results = (await response.json()) as Array<{ result?: number }>;
    const count = Number(results?.[0]?.result ?? 1);
    const ttl = Number(results?.[2]?.result ?? windowSec);
    const resetAt = now + Math.max(1, ttl) * 1000;
    const remaining = Math.max(0, options.limit - count);
    const allowed = count <= options.limit;

    return {
      allowed,
      limit: options.limit,
      remaining,
      resetAt,
      retryAfter: allowed ? 0 : Math.max(1, ttl),
    };
  } catch (error) {
    logger.warn("Upstash rate-limit check failed, falling back to memory", {
      error,
      key,
    });
    return null;
  }
}

function checkMemoryLimit(
  key: string,
  options: RateLimitOptions,
): RateLimitResult {
  const now = Date.now();
  cleanupExpired(now);

  const existing = memoryStore.get(key);
  if (!existing || existing.resetAt <= now) {
    const resetAt = now + options.windowMs;
    memoryStore.set(key, { count: 1, resetAt });
    return {
      allowed: true,
      limit: options.limit,
      remaining: Math.max(0, options.limit - 1),
      resetAt,
      retryAfter: 0,
    };
  }

  existing.count += 1;
  const remaining = Math.max(0, options.limit - existing.count);
  const allowed = existing.count <= options.limit;
  const retryAfter = allowed
    ? 0
    : Math.max(1, Math.ceil((existing.resetAt - now) / 1000));

  return {
    allowed,
    limit: options.limit,
    remaining,
    resetAt: existing.resetAt,
    retryAfter,
  };
}

export async function rateLimit(
  identifier: string,
  options: RateLimitOptions,
): Promise<RateLimitResult> {
  const prefix = options.prefix ?? "sv";
  const key = `${prefix}:${identifier}`;
  const distributed = await checkUpstashLimit(key, options);
  if (distributed) return distributed;
  return checkMemoryLimit(key, options);
}

export function getClientIp(headersLike: Headers): string {
  const forwarded = headersLike.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = headersLike.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}
