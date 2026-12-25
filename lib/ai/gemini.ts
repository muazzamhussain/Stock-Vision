const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

/**
 * Ordered by highest free-tier quota / lowest latency first.
 * Each model has an independent rate-limit & daily quota bucket.
 */
export const DEFAULT_GEMINI_MODELS = [
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
] as const;

export interface GeminiGenerateOptions {
  prompt: string;
  models?: readonly string[];
  temperature?: number;
  maxOutputTokens?: number;
  responseMimeType?: "text/plain" | "application/json";
  /** Cache identical prompts in-memory for this many milliseconds (0 = disabled). */
  cacheTtlMs?: number;
  /** Max retries per model on transient 429/503 errors before falling back. */
  maxRetriesPerModel?: number;
  /** Request timeout in milliseconds. */
  timeoutMs?: number;
}

export interface GeminiGenerateResult {
  text: string;
  model: string;
  cached: boolean;
}

interface CacheEntry {
  text: string;
  model: string;
  expiresAt: number;
}

const responseCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<GeminiGenerateResult>>();

export class GeminiQuotaError extends Error {
  readonly status: number;
  constructor(message: string, status = 429) {
    super(message);
    this.name = "GeminiQuotaError";
    this.status = status;
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function parseRetryAfterMs(headerValue: string | null): number | null {
  if (!headerValue) return null;
  const seconds = Number(headerValue);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(seconds * 1000, 15_000);
  }
  const dateMs = Date.parse(headerValue);
  if (!Number.isNaN(dateMs)) {
    return Math.max(0, Math.min(dateMs - Date.now(), 15_000));
  }
  return null;
}

function buildGenerationConfig(model: string, opts: GeminiGenerateOptions) {
  const config: Record<string, unknown> = {
    temperature: opts.temperature ?? 0.4,
    maxOutputTokens: opts.maxOutputTokens ?? 1024,
  };

  if (opts.responseMimeType) {
    config.responseMimeType = opts.responseMimeType;
  }

  // Disable thinking tokens on 2.5 models to minimize latency and token quota usage.
  if (model.startsWith("gemini-2.5")) {
    config.thinkingConfig = { thinkingBudget: 0 };
  }

  return config;
}

async function callSingleModel(
  apiKey: string,
  model: string,
  opts: GeminiGenerateOptions,
): Promise<string> {
  const maxRetries = opts.maxRetriesPerModel ?? 2;
  const timeoutMs = opts.timeoutMs ?? 25_000;
  const url = `${GEMINI_BASE_URL}/models/${encodeURIComponent(model)}:generateContent`;

  const body = JSON.stringify({
    contents: [{ role: "user", parts: [{ text: opts.prompt }] }],
    generationConfig: buildGenerationConfig(model, opts),
  });

  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body,
        cache: "no-store",
        signal: controller.signal,
      });

      clearTimeout(timer);

      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{
            content?: { parts?: Array<{ text?: string }> };
          }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (!text) {
          throw new Error(`Empty response from Gemini model ${model}`);
        }
        return text;
      }

      const errorText = await res.text().catch(() => "");
      const isRateLimit = res.status === 429;
      const isTransient = isRateLimit || res.status === 503 || res.status === 500;

      if (!isTransient) {
        throw new Error(`Gemini ${model} failed (${res.status}): ${errorText}`);
      }

      lastError = isRateLimit
        ? new GeminiQuotaError(`Gemini ${model} rate-limited (429): ${errorText}`, 429)
        : new Error(`Gemini ${model} transient error (${res.status}): ${errorText}`);

      // If out of retries for this model, break immediately so we can fall back to the next model.
      if (attempt >= maxRetries) {
        break;
      }

      const retryAfterMs = parseRetryAfterMs(res.headers.get("retry-after"));
      const backoffMs =
        retryAfterMs ?? Math.min(1000 * 2 ** attempt + Math.floor(Math.random() * 400), 8000);
      await sleep(backoffMs);
    } catch (err) {
      clearTimeout(timer);
      const error = err instanceof Error ? err : new Error(String(err));
      lastError = error;

      if (attempt >= maxRetries) {
        break;
      }
      await sleep(Math.min(1000 * 2 ** attempt, 6000));
    }
  }

  throw lastError ?? new Error(`Gemini ${model} failed`);
}

/**
 * Generates text from Gemini with direct API calls, model fallback,
 * exponential backoff on 429/503, in-flight deduplication, and optional TTL caching.
 */
export async function generateGeminiText(
  opts: GeminiGenerateOptions,
): Promise<GeminiGenerateResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const models = opts.models?.length ? opts.models : DEFAULT_GEMINI_MODELS;
  const cacheTtlMs = opts.cacheTtlMs ?? 0;
  const cacheKey = `${models.join(",")}:${opts.responseMimeType ?? "text"}:${opts.prompt}`;

  if (cacheTtlMs > 0) {
    const cached = responseCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return { text: cached.text, model: cached.model, cached: true };
    }
    if (cached) {
      responseCache.delete(cacheKey);
    }
  }

  const existing = inFlightRequests.get(cacheKey);
  if (existing) {
    return existing;
  }

  const task = (async (): Promise<GeminiGenerateResult> => {
    const errors: string[] = [];

    for (const model of models) {
      try {
        const text = await callSingleModel(apiKey, model, opts);
        if (cacheTtlMs > 0) {
          responseCache.set(cacheKey, {
            text,
            model,
            expiresAt: Date.now() + cacheTtlMs,
          });
        }
        return { text, model, cached: false };
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        errors.push(`${model}: ${message}`);
        console.warn(`[Gemini] ${model} failed, trying next fallback:`, message);
      }
    }

    throw new GeminiQuotaError(
      `All Gemini models failed or exhausted quota. Details: ${errors.join(" | ")}`,
      429,
    );
  })();

  inFlightRequests.set(cacheKey, task);
  try {
    return await task;
  } finally {
    inFlightRequests.delete(cacheKey);
  }
}
