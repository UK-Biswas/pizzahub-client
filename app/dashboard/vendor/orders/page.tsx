"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  ClipboardList,
  Loader2,
  MapPin,
  MessageSquare,
  Phone,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatDate, formatDateTime, initials } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const FILTERS: { value: OrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All orders" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "rejected", label: "Rejected" },
  { value: "cancelled", label: "Cancelled" },
];

export default function VendorOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<OrderStatus | "all">("pending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<{ orders: Order[] }>("/api/vendor/orders");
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

  const counts = useMemo(() => {
    return orders.reduce<Record<string, number>>(
      (accumulator, order) => {
        accumulator[order.status] = (accumulator[order.status] ?? 0) + 1;
        return accumulator;
      },
      { all: orders.length },
    );
  }, [orders]);

  const visible = useMemo(
    () => (filter === "all" ? orders : orders.filter((order) => order.status === filter)),
    [orders, filter],
  );

  async function updateOrder(order: Order, action: "accept" | "reject") {
    const previous = orders;
    const optimisticStatus: OrderStatus = action === "accept" ? "accepted" : "rejected";

    setUpdatingId(order.id);
    setOrders((current) =>
      current.map((entry) =>
        entry.id === order.id ? { ...entry, status: optimisticStatus } : entry,
      ),
    );

    try {
      const { message, order: updated } = await apiFetch<{ message: string; order: Order }>(
        `/api/vendor/orders/${order.id}`,
        { method: "PATCH", body: { action } },
      );
      toast.success(message);
      setOrders((current) =>
        current.map((entry) => (entry.id === updated.id ? updated : entry)),
      );
    } catch (requestError) {
      setOrders(previous);
      toast.error(
        requestError instanceof Error ? requestError.message : "Could not update this order.",
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Order management"
        title="Customer orders"
        description="Review incoming requests, accept the ones you can fulfil and keep your customers informed."
        action={
          <Button variant="outline" onClick={() => load()} disabled={loading}>
            <ClipboardList className="size-4" />
            Refresh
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
            <Skeleton key={index} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<ClipboardList className="size-6" />}
          title="Orders could not be loaded"
          description={error}
          action={<Button onClick={() => load()}>Try again</Button>}
        />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="size-6" />}
          title={
            filter === "pending" ? "No pending orders" : "Nothing here yet"
          }
          description={
            filter === "pending"
              ? "You are all caught up. New customer requests will appear here."
              : "No orders match this filter right now."
          }
        />
      ) : (
        <div className="space-y-4">
          {visible.map((order) => {
            const busy = updatingId === order.id;
            return (
              <article
                key={order.id}
                className="overflow-hidden rounded-2xl border border-border/80 bg-card"
              >
                <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="flex min-w-0 gap-3">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
                      {initials(order.customer?.name)}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-sm font-semibold">
                          {order.customer?.name ?? "Customer"}
                        </h2>
                        <OrderStatusBadge status={order.status} />
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        Requested {formatDateTime(order.createdAt)}
                      </p>

                      <div className="mt-3 rounded-xl border border-border/70 bg-muted/40 p-3">
                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                          Order
                        </p>
                        <p className="mt-1 text-sm font-semibold">
                          {order.item?.itemName ?? "Menu item removed"}
                          {order.item?.price ? (
                            <span className="font-normal text-muted-foreground">
                              {" "}
                              · ${order.item.price.toFixed(2)}
                            </span>
                          ) : null}
                        </p>
                        <p className="mt-2 flex items-start gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="mt-0.5 size-3.5 shrink-0 text-primary" />
                          {order.deliveryAddress}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Delivery date:{" "}
                          <span className="font-medium text-foreground">
                            {formatDate(order.deliveryDate)}
                          </span>
                        </p>
                        {order.message ? (
                          <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-accent/10 p-2 text-xs text-foreground">
                            <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-accent" />
                            {order.message}
                          </p>
                        ) : null}
                      </div>

                      <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Phone className="size-3.5" />
                        {order.customer?.email ?? "Contact details hidden"}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-col gap-2 lg:w-52">
                    {order.status === "pending" ? (
                      <>
                        <Button
                          className="w-full"
                          onClick={() => updateOrder(order, "accept")}
                          disabled={busy}
                        >
                          {busy ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <Check className="size-4" />
                          )}
                          Accept order
                        </Button>
                        <Button
                          variant="destructive"
                          className="w-full"
                          onClick={() => updateOrder(order, "reject")}
                          disabled={busy}
                        >
                          <X className="size-4" />
                          Reject order
                        </Button>
                      </>
                    ) : (
                      <div className="rounded-xl border border-border/70 bg-muted/40 p-3 text-xs text-muted-foreground">
                        <p className="font-semibold text-foreground">Order timeline</p>
                        <ol className="mt-2 space-y-2">
                          <li className="flex items-center gap-2">
                            <span className="size-1.5 rounded-full bg-secondary" />
                            Request received
                          </li>
                          <li className="flex items-center gap-2">
                            <span
                              className={cn(
                                "size-1.5 rounded-full",
                                order.status === "accepted" ? "bg-secondary" : "bg-accent",
                              )}
                            />
                            {order.status === "accepted"
                              ? "Accepted by your kitchen"
                              : order.status === "rejected"
                                ? "Rejected by your kitchen"
                                : order.status === "cancelled"
                                  ? "Cancelled by the customer"
                                  : "Awaiting your decision"}
                          </li>
                        </ol>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
