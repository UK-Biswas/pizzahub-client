"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ClipboardList,
  Clock3,
  Loader2,
  MapPin,
  MessageSquare,
  Star,
  Store,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate, formatDateTime } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const FILTERS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

const STEPS: { status: OrderStatus; label: string; description: string }[] = [
  { status: "pending", label: "Request sent", description: "The kitchen has your order." },
  { status: "accepted", label: "Accepted", description: "Your order is being prepared." },
];

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<Order | null>(null);
  const [cancelPending, setCancelPending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ orders: Order[] }>("/api/orders/mine");
      setOrders(data.orders ?? []);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Could not load your orders.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const counts = useMemo(
    () =>
      orders.reduce<Record<string, number>>(
        (accumulator, order) => {
          accumulator[order.status] = (accumulator[order.status] ?? 0) + 1;
          return accumulator;
        },
        { all: orders.length },
      ),
    [orders],
  );

  const visible = useMemo(
    () => (filter === "all" ? orders : orders.filter((order) => order.status === filter)),
    [orders, filter],
  );

  async function confirmCancel() {
    if (!cancelling) return;
    setCancelPending(true);
    try {
      const { message, order } = await apiFetch<{ message: string; order: Order }>(
        `/api/orders/${cancelling.id}/cancel`,
        { method: "PATCH" },
      );
      toast.success(message);
      setOrders((current) => current.map((entry) => (entry.id === order.id ? order : entry)));
      setCancelling(null);
    } catch (requestError) {
      toast.error(
        requestError instanceof Error ? requestError.message : "Could not cancel this order.",
      );
    } finally {
      setCancelPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My orders"
        title="Every order in one place"
        description="Follow the status of each request, cancel pending orders and review accepted ones."
        action={
          <Button render={<Link href="/menu" />}>
            <ClipboardList className="size-4" />
            Place a new order
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => setFilter(option.value)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
              filter === option.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
            )}
          >
            {option.label}
            <span
              className={cn(
                "rounded-full px-1.5 py-0.5 text-[0.65rem]",
                filter === option.value ? "bg-primary-foreground/20" : "bg-muted",
              )}
            >
              {counts[option.value] ?? 0}
            </span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Skeleton key={index} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<ClipboardList className="size-6" />}
          title="Your orders could not be loaded"
          description={error}
          action={<Button onClick={() => load()}>Try again</Button>}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<Clock3 className="size-6" />}
          title={filter === "all" ? "No orders yet" : "Nothing in this category"}
          description={
            filter === "all"
              ? "When you place your first order it will appear here with live status updates."
              : "Try another filter to see your other orders."
          }
          action={<Button render={<Link href="/menu" />}>Browse the menu</Button>}
        />
      ) : (
        <div className="space-y-4">
          {visible.map((order) => {
            const itemHref = order.item ? `/menu/${order.item.id}` : "/menu";
            const canCancel = order.status === "pending";

            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-border/80 bg-card"
              >
                <div className="flex flex-col gap-4 p-5 lg:flex-row lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold">
                        {order.item?.itemName ?? "Menu item removed"}
                      </h2>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Ordered {formatDateTime(order.createdAt)}
                    </p>

                    <div className="mt-3 grid gap-2 text-xs text-muted-foreground sm:grid-cols-2">
                      <p className="flex items-center gap-1.5">
                        <Store className="size-3.5 text-primary" />
                        {order.vendor?.businessName || order.vendor?.name || "Local kitchen"}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Clock3 className="size-3.5 text-primary" />
                        Delivery {formatDate(order.deliveryDate)}
                      </p>
                      <p className="flex items-start gap-1.5 sm:col-span-2">
                        <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        {order.deliveryAddress}
                      </p>
                      {order.message ? (
                        <p className="flex items-start gap-1.5 sm:col-span-2">
                          <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-primary" />
                          {order.message}
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-4 rounded-xl border border-border/70 bg-muted/40 p-3">
                      <p className="text-[0.65rem] font-semibold tracking-[0.15em] text-muted-foreground uppercase">
                        Order timeline
                      </p>
                      {order.status === "rejected" || order.status === "cancelled" ? (
                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-destructive">
                          <XCircle className="size-3.5" />
                          {order.status === "rejected"
                            ? "The kitchen could not fulfil this order."
                            : "You cancelled this order."}
                        </p>
                      ) : (
                        <ol className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                          {STEPS.map((step, index) => {
                            const reached =
                              step.status === "pending" ||
                              order.status === "accepted";
                            return (
                              <li key={step.status} className="flex items-center gap-2">
                                <span
                                  className={cn(
                                    "flex items-center gap-1.5 rounded-full px-2 py-0.5",
                                    reached
                                      ? "bg-secondary/15 text-[#425237] dark:text-secondary"
                                      : "bg-muted",
                                  )}
                                >
                                  {reached ? (
                                    <CheckCircle2 className="size-3.5" />
                                  ) : (
                                    <Clock3 className="size-3.5" />
                                  )}
                                  {step.label}
                                </span>
                                {index < STEPS.length - 1 ? (
                                  <span className="h-px w-4 bg-border" />
                                ) : null}
                              </li>
                            );
                          })}
                        </ol>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 lg:w-48">
                    <p className="text-right font-heading text-xl font-semibold text-primary">
                      {formatCurrency(order.item?.price)}
                    </p>
                    <Button variant="outline" size="sm" render={<Link href={itemHref} />}>
                      View item
                    </Button>
                    {canCancel ? (
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setCancelling(order)}
                      >
                        Cancel order
                      </Button>
                    ) : null}
                    {order.status === "accepted" ? (
                      <Button size="sm" render={<Link href={`${itemHref}#reviews`} />}>
                        <Star className="size-3.5" />
                        Leave a review
                      </Button>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <Dialog open={Boolean(cancelling)} onOpenChange={(open) => !open && setCancelling(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel this order?</DialogTitle>
            <DialogDescription>
              Your request for “{cancelling?.item?.itemName ?? "this item"}” will be withdrawn.
              You can place a new order at any time.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelling(null)} disabled={cancelPending}>
              Keep order
            </Button>
            <Button variant="destructive" onClick={confirmCancel} disabled={cancelPending}>
              {cancelPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <XCircle className="size-4" />
              )}
              {cancelPending ? "Cancelling…" : "Cancel order"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
