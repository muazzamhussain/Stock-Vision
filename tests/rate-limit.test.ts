import { describe, expect, it } from "vitest";
import { rateLimit } from "../lib/rate-limit";

describe("rateLimit", () => {
  it("allows requests within limit and blocks after threshold", async () => {
    const id = `test-client-${Date.now()}`;
    const opts = { limit: 2, windowMs: 10_000, prefix: "unit" };

    const first = await rateLimit(id, opts);
    const second = await rateLimit(id, opts);
    const third = await rateLimit(id, opts);

    expect(first.allowed).toBe(true);
    expect(first.remaining).toBe(1);
    expect(second.allowed).toBe(true);
    expect(second.remaining).toBe(0);
    expect(third.allowed).toBe(false);
    expect(third.retryAfter).toBeGreaterThanOrEqual(1);
  });
});
