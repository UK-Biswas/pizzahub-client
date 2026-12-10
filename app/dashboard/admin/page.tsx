"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Ban,
  ClipboardList,
  DollarSign,
  ShieldCheck,
  Store,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { OrdersOverviewChart } from "@/components/dashboard/overview-chart";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { AdminStats, MonthlyPoint, Transaction } from "@/lib/types";

type AdminStatsResponse = {
  stats: AdminStats;
  orderSeries: MonthlyPoint[];
  recentTransactions: Transaction[];
};

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<AdminStatsResponse>("/api/admin/stats")
      .then((response) => {
        if (active) setData(response);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error ? requestError.message : "Could not load platform data.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = data?.stats;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin console"
        title="Platform overview"
        description="Monitor growth, moderate the marketplace and keep the PizzaHub community healthy."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" render={<Link href="/dashboard/admin/menu" />}>
              <UtensilsCrossed className="size-4" />
              Review menu
            </Button>
            <Button render={<Link href="/dashboard/admin/users" />}>
              <Users className="size-4" />
              Manage users
            </Button>
          </div>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<ShieldCheck className="size-6" />}
          title="Platform data unavailable"
          description={error}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total users"
              value={stats?.totalUsers ?? 0}
              hint={`${stats?.totalCustomers ?? 0} customers · ${stats?.totalVendors ?? 0} vendors`}
              icon={Users}
              tone="primary"
            />
            <StatCard
              label="Menu items"
              value={stats?.totalMenuItems ?? 0}
              hint={`${stats?.pendingMenuItems ?? 0} awaiting review`}
              icon={UtensilsCrossed}
              tone="accent"
            />
            <StatCard
              label="Subscription revenue"
              value={formatCurrency(stats?.totalRevenue ?? 0)}
              hint={`${stats?.totalTransactions ?? 0} transactions`}
              icon={DollarSign}
              tone="secondary"
            />
            <StatCard
              label="Blocked accounts"
              value={stats?.blockedUsers ?? 0}
              hint="Users restricted from signing in"
              icon={Ban}
              tone="muted"
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
            <div className="rounded-2xl border border-border/80 bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">Orders across the platform</h2>
                  <p className="text-xs text-muted-foreground">
                    Order volume for the last 6 months.
                  </p>
                </div>
                <Badge variant="outline">Monthly</Badge>
              </div>
              <div className="mt-4">
                <OrdersOverviewChart data={data?.orderSeries ?? []} />
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-border/80 bg-card p-5">
                <h2 className="text-sm font-semibold">Marketplace health</h2>
                <dl className="mt-4 space-y-3 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <Store className="size-4" /> Vendors
                    </dt>
                    <dd className="font-semibold">{stats?.totalVendors ?? 0}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <ClipboardList className="size-4" /> Customers
                    </dt>
                    <dd className="font-semibold">{stats?.totalCustomers ?? 0}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <BadgeCheck className="size-4" /> Approved items
                    </dt>
                    <dd className="font-semibold">
                      {Math.max(
                        0,
                        (stats?.totalMenuItems ?? 0) - (stats?.pendingMenuItems ?? 0),
                      )}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="rounded-2xl border border-accent/40 bg-accent/10 p-5">
                <p className="text-sm font-semibold">
                  {stats?.pendingMenuItems
                    ? `${stats.pendingMenuItems} items need review`
                    : "The moderation queue is clear"}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  {stats?.pendingMenuItems
                    ? "Approve or reject vendor submissions so the public menu stays fresh."
                    : "New submissions will appear here as soon as vendors add them."}
                </p>
                <Button
                  className="mt-4 w-full"
                  variant="outline"
                  render={<Link href="/dashboard/admin/menu?status=pending" />}
                >
                  Open moderation queue
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card">
            <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold">Recent transactions</h2>
                <p className="text-xs text-muted-foreground">
                  The latest Premium subscription payments.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/dashboard/admin/transactions" />}
              >
                View all
                <ArrowRight className="size-4" />
              </Button>
            </div>

            {!data?.recentTransactions?.length ? (
              <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                No transactions have been recorded yet.
              </div>
            ) : (
              <div className="divide-y divide-border/70">
                {data.recentTransactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold">
                        {transaction.vendor?.businessName || transaction.vendor?.name || "Vendor"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDateTime(transaction.createdAt)} ·{" "}
                        <span className="font-mono">{transaction.stripeSessionId.slice(0, 16)}…</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold">
                        {formatCurrency(transaction.amount)}
                      </span>
                      <Badge
                        variant="outline"
                        className="text-[0.65rem] capitalize"
                      >
                        {transaction.status}
                      </Badge>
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
