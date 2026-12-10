"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Check,
  CreditCard,
  Crown,
  Loader2,
  Receipt,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";

type SubscriptionTransaction = {
  id: string;
  plan: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
  stripeSessionId: string;
};

type SubscriptionStatus = {
  plan: "free" | "premium";
  expiresAt: string | null;
  transactions: SubscriptionTransaction[];
};

const FREE_FEATURES = [
  { label: "Up to 3 active menu items", included: true },
  { label: "Receive and manage customer orders", included: true },
  { label: "Standard placement in the public menu", included: true },
  { label: "Unlimited menu items", included: false },
  { label: "Featured placement and Premium badge", included: false },
];

const PREMIUM_FEATURES = [
  "Unlimited active menu items",
  "Featured at the top of the public menu",
  "Premium badge on every listing",
  "Priority consideration in admin review",
  "Everything included in the Free plan",
];

function statusTone(status: string) {
  if (status === "paid") return "bg-secondary/20 text-[#425237] dark:text-secondary";
  if (status === "failed") return "bg-destructive/10 text-destructive";
  return "bg-accent/15 text-[#8a5b08] dark:text-accent";
}

export default function VendorSubscriptionPage() {
  const { refresh } = useAuth();
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<SubscriptionStatus>("/api/subscription/status");
      setStatus(data);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Could not load your subscription.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function upgrade() {
    setRedirecting(true);
    try {
      const { url } = await apiFetch<{ url: string; sessionId: string }>(
        "/api/subscription/checkout",
        { method: "POST" },
      );

      if (!url) {
        toast.error("Stripe did not return a checkout link. Please try again.");
        setRedirecting(false);
        return;
      }

      window.location.href = url;
    } catch (requestError) {
      toast.error(
        requestError instanceof Error
          ? requestError.message
          : "Could not start the checkout. Please try again.",
      );
      setRedirecting(false);
    }
  }

  const premium = status?.plan === "premium";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Subscription"
        title="Grow with Premium"
        description="Unlock unlimited menu listings and featured placement across the PizzaHub marketplace."
        action={
          <Button variant="outline" onClick={() => { load(); refresh(); }} disabled={loading}>
            <Receipt className="size-4" />
            Refresh
          </Button>
        }
      />

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-2">
          <Skeleton className="h-96 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      ) : error ? (
        <EmptyState
          icon={<Crown className="size-6" />}
          title="Subscription details unavailable"
          description={error}
          action={<Button onClick={() => load()}>Try again</Button>}
        />
      ) : (
        <>
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="flex flex-col rounded-2xl border border-border/80 bg-card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
                    Free plan
                  </p>
                  <p className="mt-2 font-heading text-3xl font-semibold">$0</p>
                  <p className="text-xs text-muted-foreground">forever</p>
                </div>
                {!premium ? (
                  <Badge variant="outline">Current plan</Badge>
                ) : (
                  <Badge variant="outline" className="text-muted-foreground">
                    Included
                  </Badge>
                )}
              </div>

              <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                {FREE_FEATURES.map((feature) => (
                  <li key={feature.label} className="flex items-start gap-2">
                    {feature.included ? (
                      <Check className="mt-0.5 size-4 shrink-0 text-secondary" />
                    ) : (
                      <X className="mt-0.5 size-4 shrink-0 text-muted-foreground/60" />
                    )}
                    <span
                      className={
                        feature.included ? "text-foreground" : "text-muted-foreground line-through"
                      }
                    >
                      {feature.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative flex flex-col overflow-hidden rounded-2xl border-2 border-primary bg-card p-6">
              <div className="absolute -top-16 -right-16 size-40 rounded-full bg-accent/20 blur-2xl" />
              <div className="relative flex items-center justify-between">
                <div>
                  <p className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.2em] text-primary uppercase">
                    <Sparkles className="size-3.5" />
                    Premium plan
                  </p>
                  <p className="mt-2 font-heading text-3xl font-semibold">
                    $9.99
                    <span className="text-sm font-normal text-muted-foreground"> / month</span>
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Billed monthly through Stripe. Cancel anytime.
                  </p>
                </div>
                {premium ? (
                  <Badge className="border-0 bg-accent text-accent-foreground">★ Active</Badge>
                ) : null}
              </div>

              {premium ? (
                <div className="relative mt-4 rounded-xl border border-secondary/30 bg-secondary/10 p-3 text-sm">
                  <p className="flex items-center gap-2 font-semibold text-[#425237] dark:text-secondary">
                    <ShieldCheck className="size-4" />
                    Your Premium plan is active
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {status?.expiresAt
                      ? `Current period ends ${formatDate(status.expiresAt)}.`
                      : "Unlimited listings are enabled on your account."}
                  </p>
                </div>
              ) : null}

              <ul className="relative mt-5 flex-1 space-y-2.5 text-sm">
                {PREMIUM_FEATURES.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <Button className="relative mt-6 h-10 w-full" onClick={upgrade} disabled={redirecting}>
                {redirecting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CreditCard className="size-4" />
                )}
                {redirecting
                  ? "Redirecting to Stripe…"
                  : premium
                    ? "Renew Premium"
                    : "Upgrade to Premium"}
              </Button>
              <p className="relative mt-2 text-center text-[0.7rem] text-muted-foreground">
                Secure checkout powered by Stripe. You will be redirected and returned here after
                payment.
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
            <div className="border-b border-border/70 px-5 py-4">
              <h2 className="text-base font-semibold">Billing history</h2>
              <p className="text-xs text-muted-foreground">
                Every subscription payment recorded on your account.
              </p>
            </div>

            {!status?.transactions?.length ? (
              <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                No transactions yet. Your first Premium payment will appear here.
              </div>
            ) : (
              <div className="divide-y divide-border/70">
                {status.transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold capitalize">
                        {transaction.plan} plan
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(transaction.createdAt)} ·{" "}
                        <span className="font-mono">{transaction.stripeSessionId.slice(0, 18)}…</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold">
                        {formatCurrency(transaction.amount)}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${statusTone(transaction.status)}`}
                      >
                        <span className="size-1.5 rounded-full bg-current" />
                        {transaction.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
