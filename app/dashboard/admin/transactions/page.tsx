"use client";

import { useCallback, useEffect, useState } from "react";
import { CreditCard, Loader2, Receipt, Search } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDateTime } from "@/lib/format";
import type { Pagination, Transaction } from "@/lib/types";
import { cn } from "@/lib/utils";

type TransactionsResponse = { transactions: Transaction[]; pagination: Pagination };

const statuses = ["all", "paid", "pending", "failed"] as const;

function statusTone(status: string) {
  if (status === "paid") return "bg-secondary/20 text-[#425237] dark:text-secondary";
  if (status === "failed") return "bg-destructive/10 text-destructive";
  return "bg-accent/15 text-[#8a5b08] dark:text-accent";
}

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status !== "all") params.set("status", status);
      if (search) params.set("search", search);

      const data = await apiFetch<TransactionsResponse>(
        `/api/admin/transactions?${params.toString()}`,
      );
      setTransactions(data.transactions ?? []);
      setPagination(data.pagination);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Could not load transactions.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, status, search]);

  useEffect(() => {
    load();
  }, [load]);

  const totalRevenue = transactions
    .filter((transaction) => transaction.status === "paid")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Billing"
        title="Subscription transactions"
        description="A read-only ledger of every Premium subscription payment processed through Stripe."
        action={
          <div className="rounded-xl border border-border/80 bg-card px-4 py-2 text-right">
            <p className="text-[0.65rem] font-semibold tracking-wide text-muted-foreground uppercase">
              On this page
            </p>
            <p className="font-heading text-lg font-semibold text-primary">
              {formatCurrency(totalRevenue)}
            </p>
          </div>
        }
      />

      <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-4 sm:flex-row sm:items-center">
        <form
          className="relative flex-1"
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
            placeholder="Search by Stripe session ID…"
            className="h-9 pl-9"
            aria-label="Search transactions"
          />
        </form>

        <div className="flex flex-wrap items-center gap-1.5">
          {statuses.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => {
                setStatus(option);
                setPage(1);
              }}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-semibold capitalize transition-colors",
                status === option
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-foreground",
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-20 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <EmptyState
          icon={<Receipt className="size-6" />}
          title="Transactions could not be loaded"
          description={error}
          action={<Button onClick={() => load()}>Try again</Button>}
        />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={<CreditCard className="size-6" />}
          title="No transactions yet"
          description="Premium subscription payments will appear here as vendors upgrade."
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
            <div className="hidden grid-cols-[1.4fr_0.7fr_0.7fr_0.9fr_1fr] gap-3 border-b border-border/70 bg-muted/40 px-5 py-3 text-[0.65rem] font-semibold tracking-wide text-muted-foreground uppercase lg:grid">
              <span>Vendor</span>
              <span>Plan</span>
              <span>Amount</span>
              <span>Status</span>
              <span>Date</span>
            </div>

            <div className="divide-y divide-border/70">
              {transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="grid gap-2 px-5 py-4 lg:grid-cols-[1.4fr_0.7fr_0.7fr_0.9fr_1fr] lg:items-center lg:gap-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                      {transaction.vendor?.businessName ||
                        transaction.vendor?.name ||
                        "Unknown vendor"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {transaction.vendor?.email ?? "—"}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[0.65rem] text-muted-foreground lg:hidden">
                      {transaction.stripeSessionId}
                    </p>
                  </div>

                  <p className="text-sm capitalize">{transaction.plan}</p>

                  <p className="text-sm font-semibold">
                    {formatCurrency(transaction.amount)}
                    <span className="ml-1 text-[0.65rem] font-normal text-muted-foreground uppercase">
                      {transaction.currency}
                    </span>
                  </p>

                  <div>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize",
                        statusTone(transaction.status),
                      )}
                    >
                      <span className="size-1.5 rounded-full bg-current" />
                      {transaction.status}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(transaction.createdAt)}
                    </p>
                    <p className="hidden truncate font-mono text-[0.65rem] text-muted-foreground lg:block">
                      {transaction.stripeSessionId}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              {pagination.total} {pagination.total === 1 ? "transaction" : "transactions"} · page{" "}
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
    </div>
  );
}
