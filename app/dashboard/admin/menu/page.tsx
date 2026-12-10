"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import {
  Check,
  Clock3,
  Loader2,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { MenuStatusBadge } from "@/components/orders/order-status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { PageLoader } from "@/components/shared/page-loader";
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
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { MenuItem, Pagination } from "@/lib/types";

type AdminMenuResponse = { items: MenuItem[]; pagination: Pagination };

const STATUS_FILTERS = [
  { value: "pending", label: "Pending review" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "inactive", label: "Inactive" },
  { value: "all", label: "All items" },
];

function ModerationBoard() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status") ?? "pending";

  const [status, setStatus] = useState(initialStatus);
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [items, setItems] = useState<MenuItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<MenuItem | null>(null);
  const [deletePending, setDeletePending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "8" });
      if (status !== "all") params.set("status", status);
      if (search) params.set("search", search);

      const data = await apiFetch<AdminMenuResponse>(`/api/admin/menu?${params.toString()}`);
      setItems(data.items ?? []);
      setPagination(data.pagination);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Could not load menu items.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  async function setItemStatus(item: MenuItem, nextStatus: "approved" | "rejected") {
    setBusyId(item.id);
    try {
      const { message } = await apiFetch<{ message: string }>(
        `/api/admin/menu/${item.id}/status`,
        { method: "PATCH", body: { status: nextStatus } },
      );
      toast.success(message);
      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id ? { ...entry, status: nextStatus } : entry,
        ),
      );
      if (status !== "all" && status !== nextStatus) load();
    } catch (requestError) {
      toast.error(
        requestError instanceof Error ? requestError.message : "Could not update this item.",
      );
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setDeletePending(true);
    try {
      const { message } = await apiFetch<{ message: string }>(`/api/admin/menu/${deleting.id}`, {
        method: "DELETE",
      });
      toast.success(message);
      setItems((current) => current.filter((entry) => entry.id !== deleting.id));
      setDeleting(null);
    } catch (requestError) {
      toast.error(
        requestError instanceof Error ? requestError.message : "Could not delete this item.",
      );
    } finally {
      setDeletePending(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Menu moderation"
        title="Review vendor submissions"
        description="Approve items to publish them on the public menu, reject anything that breaks the guidelines, or delete spam."
      />

      <div className="flex flex-wrap gap-2">
        {STATUS_FILTERS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => {
              setStatus(option.value);
              setPage(1);
            }}
            className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              status === option.value
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <form
        className="relative"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          setSearch(searchDraft.trim());
        }}
      >
        <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={searchDraft}
          onChange={(event) => setSearchDraft(event.target.value)}
          placeholder="Search items by name, description or location…"
          className="h-9 pl-9"
          aria-label="Search menu items"
        />
      </form>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<ShieldCheck className="size-6" />}
          title="Submissions could not be loaded"
          description={error}
          action={<Button onClick={() => load()}>Try again</Button>}
        />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Clock3 className="size-6" />}
          title={status === "pending" ? "The moderation queue is clear" : "No items found"}
          description={
            status === "pending"
              ? "Every vendor submission has been reviewed. Nice work!"
              : "Try a different status filter or search term."
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {items.map((item) => {
              const busy = busyId === item.id;
              return (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-border/80 bg-card p-4 sm:flex-row"
                >
                  <div className="relative h-28 w-full shrink-0 overflow-hidden rounded-xl bg-muted sm:h-28 sm:w-36">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.itemName}
                        fill
                        sizes="144px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-3xl">🍕</div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-sm font-semibold">{item.itemName}</h2>
                      <MenuStatusBadge status={item.status} />
                      {item.vendor?.subscriptionPlan === "premium" ? (
                        <Badge className="border-0 bg-accent text-[0.65rem] text-accent-foreground">
                          ★ Premium vendor
                        </Badge>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {item.vendor?.businessName || item.vendor?.name || "Unknown vendor"} ·{" "}
                      {item.vendor?.email ?? "—"}
                    </p>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                      {item.description}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {formatCurrency(item.price)}
                      </span>
                      <span>{item.category}</span>
                      <span>{item.location}</span>
                      <span className="flex items-center gap-1">
                        <Star className="size-3 fill-accent text-accent" />
                        {item.ratingAverage ? item.ratingAverage.toFixed(1) : "New"}
                      </span>
                      <span>Submitted {formatDate(item.createdAt)}</span>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:justify-center">
                    {item.status !== "approved" ? (
                      <Button
                        size="sm"
                        className="w-full sm:w-32"
                        onClick={() => setItemStatus(item, "approved")}
                        disabled={busy}
                      >
                        {busy ? (
                          <Loader2 className="size-3.5 animate-spin" />
                        ) : (
                          <Check className="size-3.5" />
                        )}
                        Approve
                      </Button>
                    ) : null}
                    {item.status !== "rejected" ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full sm:w-32"
                        onClick={() => setItemStatus(item, "rejected")}
                        disabled={busy}
                      >
                        <X className="size-3.5" />
                        Reject
                      </Button>
                    ) : null}
                    <Button
                      size="sm"
                      variant="destructive"
                      className="w-full sm:w-32"
                      onClick={() => setDeleting(item)}
                      disabled={busy}
                    >
                      <Trash2 className="size-3.5" />
                      Delete
                    </Button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              {pagination.total} {pagination.total === 1 ? "item" : "items"} · page{" "}
              {pagination.page} of {pagination.totalPages}
            </p>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page <= 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => setPage((value) => value + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}

      <Dialog open={Boolean(deleting)} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete this menu item?</DialogTitle>
            <DialogDescription>
              “{deleting?.itemName}” will be permanently removed from the platform. Consider
              rejecting it instead if the vendor can fix the issue.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)} disabled={deletePending}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deletePending}>
              {deletePending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Trash2 className="size-4" />
              )}
              {deletePending ? "Deleting…" : "Delete item"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminMenuPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading the moderation queue…" />}>
      <ModerationBoard />
    </Suspense>
  );
}
