import { describe, expect, it } from "vitest";
import { parseEnv } from "../lib/env";

describe("parseEnv", () => {
  it("accepts valid environment configuration", () => {
    const parsed = parseEnv({
      NODE_ENV: "production",
      MONGODB_URI: "mongodb://localhost:27017/stockvision",
      BETTER_AUTH_SECRET: "a-very-long-secure-secret-value",
      BETTER_AUTH_URL: "https://stockvision.app",
      FINNHUB_API_KEY: "test-key",
    });

    expect(parsed.MONGODB_URI).toBe("mongodb://localhost:27017/stockvision");
    expect(parsed.FINNHUB_API_KEY).toBe("test-key");
  });

  it("rejects missing required variables with a readable error", () => {
    expect(() =>
      parseEnv({
        NODE_ENV: "production",
        MONGODB_URI: "",
        BETTER_AUTH_SECRET: "short",
        BETTER_AUTH_URL: "not-a-url",
      }),
    ).toThrow(/Invalid environment configuration/);
  });

  it("rejects when neither FINNHUB_API_KEY nor NEXT_PUBLIC_FINNHUB_API_KEY is set", () => {
    expect(() =>
      parseEnv({
        NODE_ENV: "production",
        MONGODB_URI: "mongodb://localhost:27017/stockvision",
        BETTER_AUTH_SECRET: "a-very-long-secure-secret-value",
        BETTER_AUTH_URL: "https://stockvision.app",
      }),
    ).toThrow(/FINNHUB_API_KEY/);
  });
});
