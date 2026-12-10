"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Clock3, CreditCard, Loader2, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PageLoader } from "@/components/shared/page-loader";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";

type SessionSummary = {
  sessionId: string;
  status: string;
  amount: number;
  currency: string;
  plan: string;
  expiresAt: string | null;
  paidAt: string | null;
};

const MAX_ATTEMPTS = 12;

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [summary, setSummary] = useState<SessionSummary | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const attemptsRef = useRef(0);

  const check = useCallback(async () => {
    if (!sessionId) {
      setError("No payment session was provided.");
      setLoading(false);
      return;
    }

    try {
      const data = await apiFetch<SessionSummary>(
        `/api/subscription/checkout/${encodeURIComponent(sessionId)}`,
      );
      setSummary(data);
      setError(null);
      if (data.status === "paid") {
        setLoading(false);
        return true;
      }
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "We could not verify this payment session.",
      );
      setLoading(false);
      return true;
    }

    attemptsRef.current += 1;
    setAttempts(attemptsRef.current);

    if (attemptsRef.current >= MAX_ATTEMPTS) {
      setLoading(false);
      return true;
    }
    return false;
  }, [sessionId]);

  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function poll() {
      const done = await check();
      if (!active) return;

      if (!done) {
        timer = setTimeout(poll, 2500);
      }
    }

    poll();

    return () => {
      active = false;
      if (timer) clearTimeout(timer);
    };
  }, [check]);

  if (loading) {
    return (
      <div className="container-page flex min-h-[70vh] items-center justify-center py-16">
        <div className="w-full max-w-lg rounded-3xl border border-border bg-card p-8 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-accent/15">
            <Loader2 className="size-7 animate-spin text-primary" />
          </span>
          <h1 className="mt-5 font-heading text-2xl font-semibold">Confirming your payment…</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Stripe is letting us know that everything went through. This usually takes a few
            seconds.
          </p>
          <p className="mt-4 text-xs text-muted-foreground">
            Checking… attempt {Math.min(attempts + 1, MAX_ATTEMPTS)} of {MAX_ATTEMPTS}
          </p>
        </div>
      </div>
    );
  }

  const paid = summary?.status === "paid";

  return (
    <div className="container-page py-16 sm:py-20">
      <div className="mx-auto max-w-xl overflow-hidden rounded-3xl border border-border bg-card shadow-[0_30px_80px_-60px_rgba(48,32,28,0.7)]">
        <div className={paid ? "bg-secondary/15 px-8 py-10 text-center" : "bg-accent/15 px-8 py-10 text-center"}>
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-card shadow">
            {paid ? (
              <CheckCircle2 className="size-8 text-secondary" />
            ) : error ? (
              <XCircle className="size-8 text-destructive" />
            ) : (
              <Clock3 className="size-8 text-accent" />
            )}
          </span>
          <h1 className="mt-5 font-heading text-3xl font-semibold">
            {paid ? "You're Premium!" : error ? "Payment not confirmed" : "Payment processing"}
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            {paid
              ? "Your Premium storefront is active. Your items now get featured placement and a Premium badge."
              : error
                ? error
                : "Stripe has not confirmed the payment yet. Refresh this page in a moment — your webhook may still be arriving."}
          </p>
        </div>

        <div className="p-6 sm:p-8">
          {summary ? (
            <dl className="space-y-3 rounded-2xl border border-border/70 bg-muted/40 p-4 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Plan</dt>
                <dd className="font-semibold capitalize">{summary.plan}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Amount</dt>
                <dd className="font-semibold">
                  {formatCurrency(summary.amount)}{" "}
                  <span className="text-xs font-normal text-muted-foreground uppercase">
                    {summary.currency}
                  </span>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Status</dt>
                <dd>
                  <Badge variant="outline" className="capitalize">
                    {summary.status}
                  </Badge>
                </dd>
              </div>
              {summary.expiresAt ? (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Renews</dt>
                  <dd className="font-semibold">{formatDate(summary.expiresAt)}</dd>
                </div>
              ) : null}
              {summary.paidAt ? (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Paid</dt>
                  <dd className="font-semibold">{formatDate(summary.paidAt)}</dd>
                </div>
              ) : null}
              <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3">
                <dt className="text-muted-foreground">Session</dt>
                <dd className="max-w-[60%] truncate font-mono text-xs">{summary.sessionId}</dd>
              </div>
            </dl>
          ) : null}

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Button className="flex-1" render={<Link href="/dashboard/vendor/subscription" />}>
              <CreditCard className="size-4" />
              View subscription
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              render={<Link href="/dashboard/vendor/menu" />}
            >
              Manage my menu
            </Button>
          </div>

          {!paid ? (
            <button
              type="button"
              onClick={() => {
                attemptsRef.current = 0;
                setAttempts(0);
                setLoading(true);
                check();
              }}
              className="mt-3 w-full text-center text-xs font-medium text-primary hover:underline"
            >
              Check again now
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PageLoader label="Checking your payment…" />}>
      <PaymentSuccessContent />
    </Suspense>
  );
}
