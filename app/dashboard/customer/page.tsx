"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Compass,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { OrdersOverviewChart } from "@/components/dashboard/overview-chart";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { CustomerStats, MonthlyPoint, Order } from "@/lib/types";

type CustomerStatsResponse = {
  stats: CustomerStats;
  orderSeries: MonthlyPoint[];
  recentOrders: Order[];
};

export default function CustomerOverviewPage() {
  const [data, setData] = useState<CustomerStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<CustomerStatsResponse>("/api/orders/stats")
      .then((response) => {
        if (active) setData(response);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error ? requestError.message : "Could not load your orders.",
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
        eyebrow="Customer dashboard"
        title="Your pizza, tracked"
        description="See every order at a glance, from the moment you send it to the first hot slice."
        action={
          <Button render={<Link href="/menu" />}>
            <Compass className="size-4" />
            Order something new
          </Button>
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
          icon={<ShoppingBag className="size-6" />}
          title="We could not load your dashboard"
          description={error}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total orders"
              value={stats?.total ?? 0}
              hint="Every request you have placed"
              icon={ShoppingBag}
              tone="primary"
            />
            <StatCard
              label="Awaiting response"
              value={stats?.pending ?? 0}
              hint="Waiting on the kitchen"
              icon={Clock3}
              tone="accent"
            />
            <StatCard
              label="Accepted"
              value={stats?.accepted ?? 0}
              hint="On their way or delivered"
              icon={CheckCircle2}
              tone="secondary"
            />
            <StatCard
              label="Rejected / cancelled"
              value={(stats?.rejected ?? 0) + (stats?.cancelled ?? 0)}
              hint={`${stats?.rejected ?? 0} rejected · ${stats?.cancelled ?? 0} cancelled`}
              icon={XCircle}
              tone="muted"
            />
          </div>

          <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
            <div className="rounded-2xl border border-border/80 bg-card p-5">
              <div>
                <h2 className="text-base font-semibold">Your order activity</h2>
                <p className="text-xs text-muted-foreground">
                  Orders you have placed over the last 6 months.
                </p>
              </div>
              <div className="mt-4">
                <OrdersOverviewChart data={data?.orderSeries ?? []} />
              </div>
            </div>

            <div className="relative flex flex-col overflow-hidden rounded-2xl border border-border/80 bg-primary p-6 text-primary-foreground">
              <div className="absolute -top-12 -right-12 size-40 rounded-full bg-accent/25 blur-2xl" />
              <h2 className="relative font-heading text-xl font-semibold">
                Hungry for something new?
              </h2>
              <p className="relative mt-2 text-sm leading-relaxed text-primary-foreground/75">
                Browse the full menu and discover new slices from local kitchens across the city.
              </p>
              <Button
                className="relative mt-auto w-full bg-accent text-accent-foreground hover:bg-accent/90"
                render={<Link href="/menu" />}
              >
                Explore the menu
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>

          <div className="rounded-2xl border border-border/80 bg-card">
            <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-4">
              <div>
                <h2 className="text-base font-semibold">Recent orders</h2>
                <p className="text-xs text-muted-foreground">
                  Your five most recent requests.
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                render={<Link href="/dashboard/customer/orders" />}
              >
                View all
                <ArrowRight className="size-4" />
              </Button>
            </div>

            {!data?.recentOrders?.length ? (
              <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                You have not ordered yet.{" "}
                <Link href="/menu" className="font-semibold text-primary hover:underline">
                  Browse the menu
                </Link>{" "}
                to get started.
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
                          {order.vendor?.businessName || order.vendor?.name || "Local kitchen"} ·{" "}
                          {formatDate(order.deliveryDate)}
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
