"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AlertCircle, CheckCircle, XCircle } from "lucide-react";

const UnsubscribedPage = () => {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const initialResubscribed = searchParams.get("resubscribed") === "true";
  const [isResubscribed, setIsResubscribed] = useState(initialResubscribed);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem("userEmail");
      if (savedEmail) {
        setEmail(savedEmail);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const handleResubscribe = async () => {
    if (!token) {
      setError("Invalid or missing unsubscribe token.");
      return;
    }

    setSubmitting(true);
    setError(null);
    try {
      const response = await fetch(
        `/api/unsubscribe?token=${encodeURIComponent(token)}`,
        {
          method: "POST",
        },
      );

      if (response.ok) {
        setIsResubscribed(true);
      } else {
        setError("We could not verify this token. It may be invalid or expired.");
      }
    } catch {
      setError("Network error while resubscribing. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-background flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-card rounded-xl border border-border p-8 text-center shadow-lg">
        {!token && !isResubscribed ? (
          <>
            <div className="flex justify-center mb-4">
              <AlertCircle className="h-16 w-16 text-destructive" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              Invalid Unsubscribe Link
            </h1>
            <p className="text-muted-foreground mb-6">
              This link is missing a valid token. Please check the link from your
              email or return to the dashboard.
            </p>
            <Link href="/">
              <Button className="yellow-btn w-full">Return to Dashboard</Button>
            </Link>
          </>
        ) : isResubscribed ? (
          <>
            <div className="flex justify-center mb-4">
              <CheckCircle className="h-16 w-16 text-green-500" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              You&apos;re Resubscribed!
            </h1>
            <p className="text-muted-foreground mb-6">
              You will now continue to receive email updates from Stock Vision.
            </p>
            <Link href="/">
              <Button className="yellow-btn w-full">Return to Dashboard</Button>
            </Link>
          </>
        ) : (
          <>
            <div className="flex justify-center mb-4">
              <XCircle className="h-16 w-16 text-yellow-500" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              You&apos;ve Been Unsubscribed
            </h1>
            {email && <p className="text-muted-foreground mb-2">({email})</p>}
            <p className="text-muted-foreground text-sm mb-6">
              You will no longer receive email updates from Stock Vision.
            </p>
            {error && (
              <p className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="space-y-3">
              <Button
                onClick={handleResubscribe}
                disabled={submitting}
                className="yellow-btn w-full"
              >
                {submitting ? "Resubscribing..." : "Resubscribe"}
              </Button>
              <Link href="/">
                <Button variant="outline" className="w-full">
                  Return to Dashboard
                </Button>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default UnsubscribedPage;
