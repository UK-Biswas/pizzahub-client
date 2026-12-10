"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Ban,
  Loader2,
  Search,
  ShieldCheck,
  Users,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { EmptyState } from "@/components/shared/empty-state";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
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
import { formatDate, initials } from "@/lib/format";
import type { Pagination, User } from "@/lib/types";

type UsersResponse = { users: User[]; pagination: Pagination };

const roleTone: Record<string, string> = {
  admin: "border-0 bg-primary text-primary-foreground",
  vendor: "border-0 bg-secondary/25 text-[#425237] dark:text-secondary",
  customer: "border-0 bg-muted text-muted-foreground",
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });
  const [page, setPage] = useState(1);
  const [role, setRole] = useState("all");
  const [searchDraft, setSearchDraft] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [target, setTarget] = useState<User | null>(null);
  const [pending, setPending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (role !== "all") params.set("role", role);
      if (search) params.set("search", search);
      const data = await apiFetch<UsersResponse>(`/api/admin/users?${params.toString()}`);
      setUsers(data.users ?? []);
      setPagination(data.pagination);
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Could not load users.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, role, search]);

  useEffect(() => {
    load();
  }, [load]);

  async function toggleBlock() {
    if (!target) return;
    setPending(true);
    const nextBlocked = !target.isBlocked;

    try {
      const { message } = await apiFetch<{ message: string }>(
        `/api/admin/users/${target.id}/block`,
        { method: "PATCH", body: { isBlocked: nextBlocked } },
      );
      toast.success(message);
      setUsers((current) =>
        current.map((user) =>
          user.id === target.id ? { ...user, isBlocked: nextBlocked } : user,
        ),
      );
      setTarget(null);
    } catch (requestError) {
      toast.error(
        requestError instanceof Error ? requestError.message : "Could not update this user.",
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="User management"
        title="Everyone on PizzaHub"
        description="Search accounts, review their role and block anyone who breaks the community rules."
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
            placeholder="Search by name, email or business…"
            className="h-9 pl-9"
            aria-label="Search users"
          />
        </form>

        <div className="flex items-center gap-2">
          <select
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
            className="h-9 rounded-lg border border-input bg-background px-2.5 text-sm outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40"
            aria-label="Filter by role"
          >
            <option value="all">All roles</option>
            <option value="customer">Customers</option>
            <option value="vendor">Vendors</option>
            <option value="admin">Admins</option>
          </select>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setSearchDraft("");
              setSearch("");
              setRole("all");
              setPage(1);
            }}
          >
            Reset
          </Button>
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
          icon={<Users className="size-6" />}
          title="Users could not be loaded"
          description={error}
          action={<Button onClick={() => load()}>Try again</Button>}
        />
      ) : users.length === 0 ? (
        <EmptyState
          icon={<Users className="size-6" />}
          title="No users found"
          description="Try a different search term or role filter."
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card">
            <div className="divide-y divide-border/70">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar className="size-10">
                      {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
                      <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                        {initials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold">{user.name}</p>
                        <Badge className={`text-[0.65rem] capitalize ${roleTone[user.role] ?? roleTone.customer}`}>
                          {user.role}
                        </Badge>
                        {user.isBlocked ? (
                          <Badge variant="destructive" className="text-[0.65rem]">
                            Blocked
                          </Badge>
                        ) : null}
                      </div>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                      <p className="text-[0.7rem] text-muted-foreground">
                        {user.businessName ? `${user.businessName} · ` : ""}
                        Joined {formatDate(user.createdAt)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 sm:justify-end">
                    {user.role === "vendor" ? (
                      <Badge variant="outline" className="text-[0.65rem]">
                        {user.subscriptionPlan === "premium" ? "★ Premium" : "Free"}
                      </Badge>
                    ) : null}
                    {user.role === "admin" ? (
                      <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <ShieldCheck className="size-3.5" />
                        Protected
                      </span>
                    ) : (
                      <Button
                        variant={user.isBlocked ? "outline" : "destructive"}
                        size="sm"
                        onClick={() => setTarget(user)}
                      >
                        {user.isBlocked ? (
                          <UserCheck className="size-3.5" />
                        ) : (
                          <Ban className="size-3.5" />
                        )}
                        {user.isBlocked ? "Unblock" : "Block"}
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-muted-foreground">
              {(pagination.page - 1) * pagination.limit + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
              {pagination.total} users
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
              <span className="text-xs text-muted-foreground">
                Page {pagination.page} of {pagination.totalPages}
              </span>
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

      <Dialog open={Boolean(target)} onOpenChange={(open) => !open && setTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {target?.isBlocked ? "Unblock this account?" : "Block this account?"}
            </DialogTitle>
            <DialogDescription>
              {target?.isBlocked
                ? `${target.name} will be able to sign in and use PizzaHub again.`
                : `${target?.name} will be signed out immediately and prevented from signing in until unblocked.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTarget(null)} disabled={pending}>
              Cancel
            </Button>
            <Button
              variant={target?.isBlocked ? "default" : "destructive"}
              onClick={toggleBlock}
              disabled={pending}
            >
              {pending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : target?.isBlocked ? (
                <UserCheck className="size-4" />
              ) : (
                <Ban className="size-4" />
              )}
              {pending
                ? "Updating…"
                : target?.isBlocked
                  ? "Unblock account"
                  : "Block account"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
