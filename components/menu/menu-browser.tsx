"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { MenuItemCard } from "@/components/menu/menu-item-card";
import { SectionHeading } from "@/components/shared/section-heading";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { apiFetch } from "@/lib/api";
import { CATEGORIES, SORT_OPTIONS } from "@/lib/constants";
import type { MenuItem, Pagination } from "@/lib/types";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 9;

const selectClass =
  "h-9 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40";

type MenuResponse = { items: MenuItem[]; pagination: Pagination };

export function MenuBrowser() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [searchDraft, setSearchDraft] = useState(searchParams.get("search") ?? "");
  const [items, setItems] = useState<MenuItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [locations, setLocations] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const filters = useMemo(
    () => ({
      search: searchParams.get("search") ?? "",
      category: searchParams.get("category") ?? "all",
      location: searchParams.get("location") ?? "all",
      sort: searchParams.get("sort") ?? "newest",
      page: Math.max(1, Number(searchParams.get("page") ?? 1)),
    }),
    [searchParams],
  );

  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.category !== "all" ||
    filters.location !== "all" ||
    filters.sort !== "newest";

  const updateQuery = useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === "all") params.delete(key);
        else params.set(key, value);
      }
      if (resetPage) params.delete("page");
      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  useEffect(() => {
    setSearchDraft(filters.search);
  }, [filters.search]);

  useEffect(() => {
    apiFetch<{ locations: string[] }>("/api/menu/locations", { auth: false })
      .then((data) => setLocations(data.locations ?? []))
      .catch(() => setLocations([]));
  }, []);

  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (filters.search) params.set("search", filters.search);
      if (filters.category !== "all") params.set("category", filters.category);
      if (filters.location !== "all") params.set("location", filters.location);
      if (filters.sort) params.set("sort", filters.sort);
      params.set("page", String(filters.page));
      params.set("limit", String(PAGE_SIZE));

      try {
        const data = await apiFetch<MenuResponse>(`/api/menu?${params.toString()}`, {
          auth: false,
          signal: controller.signal,
        });
        if (!active) return;
        setItems(data.items ?? []);
        setPagination(data.pagination);
      } catch (requestError) {
        if (!active) return;
        setError(
          requestError instanceof Error
            ? requestError.message
            : "We could not load the menu right now.",
        );
        setItems([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
      controller.abort();
    };
  }, [filters]);

  const activeFilterCount = [
    filters.category !== "all",
    filters.location !== "all",
    Boolean(filters.search),
  ].filter(Boolean).length;

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    updateQuery({ search: searchDraft.trim() || null });
  }

  const filtersPanel = (
    <div className="space-y-5">
      <div>
        <p className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Category
        </p>
        <div className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => updateQuery({ category: null })}
            className={cn(
              "rounded-lg px-3 py-2 text-left text-sm transition-colors",
              filters.category === "all"
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            All categories
          </button>
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => updateQuery({ category })}
              className={cn(
                "rounded-lg px-3 py-2 text-left text-sm transition-colors",
                filters.category === category
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label
          htmlFor="location-filter"
          className="mb-2 block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
        >
          Location
        </label>
        <select
          id="location-filter"
          value={filters.location}
          onChange={(event) => updateQuery({ location: event.target.value })}
          className={selectClass}
        >
          <option value="all">All locations</option>
          {locations.map((location) => (
            <option key={location} value={location}>
              {location}
            </option>
          ))}
        </select>
      </div>

      <div className="rounded-xl border border-border bg-muted/40 p-3">
        <p className="flex items-center gap-1.5 text-xs font-semibold">
          <MapPin className="size-3.5 text-primary" />
          Local kitchens only
        </p>
        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
          Every item is reviewed and approved by the PizzaHub team before it appears here.
        </p>
      </div>

      {activeFilterCount > 0 ? (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => {
            setSearchDraft("");
            router.push(pathname, { scroll: false });
          }}
        >
          <X className="size-4" />
          Clear all filters
        </Button>
      ) : null}
    </div>
  );

  return (
    <div>
      <div className="border-b border-border/70 bg-card/60">
        <div className="container-page py-10 sm:py-14">
          <SectionHeading
            eyebrow="The full menu"
            title="Browse every slice on PizzaHub"
            description="Search by name, filter by category and location, and sort by price or rating to find your next favourite pizza."
          />
        </div>
      </div>

      <div className="container-page py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[240px_1fr]">
          <aside className="hidden lg:block">
            <div className="sticky top-28 rounded-2xl border border-border/80 bg-card p-5">
              {filtersPanel}
            </div>
          </aside>

          <div className="min-w-0">
            <div className="flex flex-col gap-3 rounded-2xl border border-border/80 bg-card p-3 sm:flex-row sm:items-center sm:justify-between">
              <form onSubmit={submitSearch} className="relative flex-1">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchDraft}
                  onChange={(event) => setSearchDraft(event.target.value)}
                  placeholder="Search pizzas, sides or desserts…"
                  className="h-9 pl-9"
                  aria-label="Search the menu"
                />
              </form>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => setFiltersOpen((open) => !open)}
                >
                  <SlidersHorizontal className="size-4" />
                  Filters {activeFilterCount > 0 ? `(${activeFilterCount})` : ""}
                </Button>

                <select
                  value={filters.sort}
                  onChange={(event) => updateQuery({ sort: event.target.value })}
                  className={cn(selectClass, "sm:w-52")}
                  aria-label="Sort menu items"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filtersOpen ? (
              <div className="mt-3 rounded-2xl border border-border/80 bg-card p-5 lg:hidden">
                {filtersPanel}
              </div>
            ) : null}

            <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
              <p aria-live="polite">
                {loading
                  ? "Searching the menu…"
                  : `${pagination.total} ${pagination.total === 1 ? "item" : "items"} found`}
              </p>
              {filters.page > 1 && !loading ? <p>Page {filters.page}</p> : null}
            </div>

            {error ? (
              <EmptyState
                className="mt-4"
                icon={<Search className="size-6" />}
                title="The menu could not be loaded"
                description={error}
                action={
                  <Button onClick={() => router.refresh()}>Try again</Button>
                }
              />
            ) : loading ? (
              <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-2xl border border-border bg-card"
                  >
                    <Skeleton className="aspect-[4/3] w-full rounded-none" />
                    <div className="space-y-3 p-4">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-8 w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : items.length === 0 ? (
              <EmptyState
                className="mt-4"
                icon={<Search className="size-6" />}
                title={
                  hasActiveFilters
                    ? "No slices match those filters"
                    : "The menu is just getting started"
                }
                description={
                  hasActiveFilters
                    ? "Try a different category, widen your search or clear the filters to see everything on the menu."
                    : "No vendors have published a menu yet. Check back soon, or join PizzaHub as a vendor and add your first item."
                }
                action={
                  hasActiveFilters ? (
                    <Button
                      onClick={() => {
                        setSearchDraft("");
                        router.push(pathname, { scroll: false });
                      }}
                    >
                      Clear filters
                    </Button>
                  ) : (
                    <Button render={<Link href="/signup?role=vendor" />}>
                      Become a vendor
                    </Button>
                  )
                }
              />
            ) : (
              <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => (
                  <MenuItemCard key={item.id} item={item} />
                ))}
              </div>
            )}

            {pagination.totalPages > 1 ? (
              <nav
                className="mt-8 flex items-center justify-center gap-2"
                aria-label="Menu pagination"
              >
                <Button
                  variant="outline"
                  size="sm"
                  disabled={filters.page <= 1}
                  onClick={() => updateQuery({ page: String(filters.page - 1) }, false)}
                >
                  <ChevronLeft className="size-4" />
                  Previous
                </Button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: pagination.totalPages }).map((_, index) => {
                    const page = index + 1;
                    if (
                      pagination.totalPages > 7 &&
                      page !== 1 &&
                      page !== pagination.totalPages &&
                      Math.abs(page - filters.page) > 1
                    ) {
                      if (page === 2 || page === pagination.totalPages - 1) {
                        return (
                          <span key={page} className="px-1 text-muted-foreground">
                            …
                          </span>
                        );
                      }
                      return null;
                    }

                    return (
                      <Button
                        key={page}
                        variant={page === filters.page ? "default" : "outline"}
                        size="icon-sm"
                        aria-current={page === filters.page ? "page" : undefined}
                        onClick={() => updateQuery({ page: String(page) }, false)}
                      >
                        {page}
                      </Button>
                    );
                  })}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  disabled={filters.page >= pagination.totalPages}
                  onClick={() => updateQuery({ page: String(filters.page + 1) }, false)}
                >
                  Next
                  <ChevronRight className="size-4" />
                </Button>
              </nav>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
