"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Crown,
  Loader2,
  Pencil,
  PlusCircle,
  Star,
  Store,
  Trash2,
  UtensilsCrossed,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { MenuStatusBadge } from "@/components/orders/order-status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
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
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/components/providers/auth-provider";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { MenuItem, VendorStats } from "@/lib/types";

type VendorMenuResponse = { items: MenuItem[] };
type VendorStatsResponse = { stats: VendorStats };

export default function VendorMenuPage() {
  const { refresh } = useAuth();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [stats, setStats] = useState<VendorStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<MenuItem | null>(null);
  const [deletePending, setDeletePending] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [menuData, statsData] = await Promise.all([
        apiFetch<VendorMenuResponse>("/api/vendor/menu"),
        apiFetch<VendorStatsResponse>("/api/vendor/stats"),
      ]);
      setItems(menuData.items ?? []);
      setStats(statsData.stats);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Could not load your menu.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleAvailability(item: MenuItem) {
    setTogglingId(item.id);
    try {
      const { message } = await apiFetch<{ message: string }>(
        `/api/vendor/menu/${item.id}/availability`,
        { method: "PATCH", body: { isAvailable: !item.isAvailable } },
      );
      toast.success(message);
      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id ? { ...entry, isAvailable: !entry.isAvailable } : entry,
        ),
      );
    } catch (requestError) {
      toast.error(
        requestError instanceof Error ? requestError.message : "Could not update availability.",
      );
    } finally {
      setTogglingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeletePending(true);
    try {
      const { message } = await apiFetch<{ message: string }>(
        `/api/vendor/menu/${deleting.id}`,
        { method: "DELETE" },
      );
      toast.success(message);
      setItems((current) => current.filter((entry) => entry.id !== deleting.id));
      setDeleting(null);
      refresh();
    } catch (requestError) {
      toast.error(
        requestError instanceof Error ? requestError.message : "Could not delete the item.",
      );
    } finally {
      setDeletePending(false);
    }
  }

  const premium = stats?.subscriptionPlan === "premium";
  const limit = stats?.activeLimit ?? null;
  const used = stats?.activeItemsUsed ?? 0;
  const atLimit = !premium && limit !== null && used >= limit;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Menu management"
        title="Your menu items"
        description="Add dishes, keep availability up to date and track what is live on the public menu."
        action={
          atLimit ? (
            <Button disabled>
              <PlusCircle className="size-4" />
              Add menu item
            </Button>
          ) : (
            <Button render={<Link href="/dashboard/vendor/menu/new" />}>
              <PlusCircle className="size-4" />
              Add menu item
            </Button>
          )
        }
      />

      <div className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Crown className="size-5" />
          </span>
          <div>
            <p className="text-sm font-semibold">
              {premium ? "Premium plan — unlimited listings" : "Free plan — 3 active items"}
            </p>
            <p className="text-xs text-muted-foreground">
              {premium
                ? "Premium items are featured at the top of the public menu."
                : atLimit
                  ? "You have used all your active slots. Upgrade to add more."
                  : `${used} of ${limit ?? 3} active slots used.`}
            </p>
          </div>
        </div>
        {premium ? (
          <Badge className="border-0 bg-accent text-accent-foreground">★ Premium</Badge>
        ) : (
          <Button variant="outline" size="sm" render={<Link href="/dashboard/vendor/subscription" />}>
            Upgrade to Premium
          </Button>
        )}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-24 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<Store className="size-6" />}
          title="Your menu could not be loaded"
          description={error}
          action={<Button onClick={() => load()}>Try again</Button>}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className="size-6" />}
          title="Your menu is still empty"
          description="Add your first dish and send it for admin approval. Once approved, it will appear on the public menu."
          action={<Button render={<Link href="/dashboard/vendor/menu/new" />}>Add your first item</Button>}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
          <div className="divide-y divide-border/70">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5"
              >
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-muted">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.itemName}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-2xl">🍕</div>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-sm font-semibold">{item.itemName}</h3>
                    <MenuStatusBadge status={item.status} />
                    {item.isAvailable ? (
                      <Badge variant="outline" className="text-[0.65rem]">
                        Available
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-[0.65rem] text-muted-foreground">
                        Unavailable
                      </Badge>
                    )}
                  </div>
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                    {item.category} · {item.location} · Listed {formatDate(item.createdAt)}
                  </p>
                  <div className="mt-1.5 flex items-center gap-3 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      {formatCurrency(item.price)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Star className="size-3 fill-accent text-accent" />
                      {item.ratingAverage ? item.ratingAverage.toFixed(1) : "New"}
                      {item.ratingCount ? ` (${item.ratingCount})` : ""}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Switch
                      checked={item.isAvailable}
                      disabled={togglingId === item.id}
                      onCheckedChange={() => toggleAvailability(item)}
                      aria-label={`Toggle availability for ${item.itemName}`}
                    />
                    {togglingId === item.id ? (
                      <Loader2 className="size-3.5 animate-spin" />
                    ) : (
                      "Live"
                    )}
                  </label>

                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-label={`Edit ${item.itemName}`}
                    render={<Link href={`/dashboard/vendor/menu/${item.id}/edit`} />}
                  >
                    <Pencil className="size-3.5" />
                  </Button>

                  <Button
                    variant="destructive"
                    size="icon-sm"
                    aria-label={`Delete ${item.itemName}`}
                    onClick={() => setDeleting(item)}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this menu item?</DialogTitle>
            <DialogDescription>
              “{deleting?.itemName}” will be removed from your menu permanently. This action
              cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)} disabled={deletePending}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deletePending}>
              {deletePending ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}
              {deletePending ? "Deleting…" : "Delete item"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
