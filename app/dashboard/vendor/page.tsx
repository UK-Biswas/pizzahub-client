"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Clock3,
  Crown,
  PlusCircle,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { OrdersOverviewChart } from "@/components/dashboard/overview-chart";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { MonthlyPoint, Order, VendorStats } from "@/lib/types";

type VendorStatsResponse = {
  stats: VendorStats;
  orderSeries: MonthlyPoint[];
  recentOrders: Order[];
};

export default function VendorOverviewPage() {
  const [data, setData] = useState<VendorStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<VendorStatsResponse>("/api/vendor/stats")
      .then((response) => {
        if (active) setData(response);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error ? requestError.message : "Could not load your stats.",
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
  const premium = stats?.subscriptionPlan === "premium";
  const used = stats?.activeItemsUsed ?? 0;
  const limit = stats?.activeLimit ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Vendor workspace"
        title="Your kitchen at a glance"
        description="Track orders, keep an eye on your menu health and grow with a Premium storefront."
        action={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" render={<Link href="/dashboard/vendor/menu" />}>
              <UtensilsCrossed className="size-4" />
              Manage menu
            </Button>
            <Button render={<Link href="/dashboard/vendor/menu/new" />}>
              <PlusCircle className="size-4" />
              Add item
            </Button>
          </div>
        }
      />

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<Store className="size-6" />}
          title="We could not load your workspace"
          description={error}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total menu items"
              value={stats?.totalMenuItems ?? 0}
              hint={`${stats?.activeMenuItems ?? 0} live on the public menu`}
              icon={UtensilsCrossed}
              tone="primary"
            />
            <StatCard
              label="Pending orders"
              value={stats?.pendingOrders ?? 0}
              hint="Waiting for your decision"
              icon={Clock3}
              tone="accent"
            />
            <StatCard
              label="Accepted orders"
              value={stats?.acceptedOrders ?? 0}
              hint={`${stats?.totalOrders ?? 0} orders all time`}
              icon={ClipboardList}
              tone="secondary"
            />
            <StatCard
              label="Active plan"
              value={premium ? "Premium" : "Free"}
              hint={
                premium
                  ? stats?.subscriptionExpiresAt
                    ? `Renews ${formatDate(stats.subscriptionExpiresAt)}`
                    : "Unlimited menu items"
                  : `${used}/${limit ?? 3} active item slots used`
              }
              icon={Crown}
              tone={premium ? "accent" : "muted"}
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
            <div className="rounded-2xl border border-border/80 bg-card p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-semibold">Orders over time</h2>
                  <p className="text-xs text-muted-foreground">
                    Your order volume across the last 6 months.
                  </p>
                </div>
                <Badge variant="outline">Last 6 months</Badge>
              </div>
              <div className="mt-4">
                <OrdersOverviewChart data={data?.orderSeries ?? []} />
              </div>
            </div>

            <div className="rounded-2xl border border-border/80 bg-card p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-base font-semibold">
                  {premium ? "Premium storefront" : "Free plan"}
                </h2>
                {premium ? (
                  <Badge className="border-0 bg-accent text-accent-foreground">★ Premium</Badge>
                ) : (
                  <Badge variant="outline">Limited</Badge>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {premium
                  ? "Your items are boosted to the top of the public menu with a Premium badge, and you can list unlimited dishes."
                  : "The Free plan includes up to 3 active menu items. Upgrade to Premium for unlimited listings and featured placement."}
              </p>

              {!premium ? (
                <div className="mt-4">
                  <div className="flex items-center justify-between text-xs font-medium">
                    <span>Active item slots</span>
                    <span>
                      {used}/{limit ?? 3}
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{
                        width: `${Math.min(100, (used / (limit ?? 3)) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ) : null}

              <Button
                className="mt-5 w-full"
                variant={premium ? "outline" : "default"}
                render={<Link href="/dashboard/vendor/subscription" />}
              >
                <Crown className="size-4" />
                {premium ? "Manage subscription" : "Upgrade to Premium"}
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card">
            <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold">Recent orders</h2>
                <p className="text-xs text-muted-foreground">
                  The latest requests from your customers.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/dashboard/vendor/orders" />}
              >
                View all
                <ArrowRight className="size-4" />
              </Button>
            </div>

            {!data?.recentOrders?.length ? (
              <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                No orders have arrived yet. Share your menu to get your first slice out the door.
              </div>
            ) : (
              <div className="divide-y divide-border/70">
                {data.recentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-muted text-lg">
                        🍕
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {order.item?.itemName ?? "Menu item removed"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {order.customer?.name ?? "Customer"} · {formatDate(order.deliveryDate)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 sm:justify-end">
                      <span className="text-sm font-semibold">
                        {formatCurrency(order.item?.price)}
                      </span>
                      <OrderStatusBadge status={order.status} />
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
