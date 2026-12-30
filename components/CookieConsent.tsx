"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Analytics } from "@vercel/analytics/next";

const CONSENT_KEY = "sv_cookie_consent";
type ConsentValue = "accepted" | "rejected" | null;

export function CookieConsent() {
  const [consent, setConsent] = useState<ConsentValue>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const stored = window.localStorage.getItem(CONSENT_KEY);
      if (stored === "accepted" || stored === "rejected") {
        setConsent(stored);
      }
    } catch {
      // Ignore storage access errors in restricted browsing contexts
    }
  }, []);

  const handleChoice = (value: "accepted" | "rejected") => {
    setConsent(value);
    try {
      window.localStorage.setItem(CONSENT_KEY, value);
    } catch {
      // Ignore storage access errors
    }
  };

  return (
    <>
      {consent === "accepted" && <Analytics />}
      {mounted && consent === null && (
        <div
          role="dialog"
          aria-label="Cookie consent"
          className="fixed bottom-4 left-4 right-4 z-50 mx-auto max-w-2xl rounded-xl border border-border bg-card p-4 shadow-xl"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-muted-foreground">
              We use essential session cookies to keep you signed in and optional
              analytics cookies to improve Stock Vision. See our{" "}
              <Link
                href="/privacy"
                className="font-medium text-foreground underline underline-offset-4 hover:text-yellow-600 dark:hover:text-yellow-400"
              >
                Privacy Policy
              </Link>
              .
            </p>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => handleChoice("rejected")}
                className="rounded-lg border border-border px-3.5 py-2 text-xs font-medium text-foreground transition-colors hover:bg-muted cursor-pointer"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => handleChoice("accepted")}
                className="rounded-lg bg-yellow-500 px-3.5 py-2 text-xs font-semibold text-gray-950 transition-colors hover:bg-yellow-400 cursor-pointer"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default CookieConsent;
