"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/dashboard/page-header";
import { MenuItemForm } from "@/components/dashboard/menu-item-form";
import { PageLoader } from "@/components/shared/page-loader";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { apiFetch } from "@/lib/api";
import type { MenuItem } from "@/lib/types";

export default function EditMenuItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [item, setItem] = useState<MenuItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    apiFetch<{ item: MenuItem }>(`/api/vendor/menu/${id}`)
      .then((data) => {
        if (active) setItem(data.item);
      })
      .catch((requestError) => {
        if (active) {
          setError(
            requestError instanceof Error ? requestError.message : "Could not load this item.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) return <PageLoader label="Loading your menu item…" />;

  if (error || !item) {
    return (
      <EmptyState
        icon={<ArrowLeft className="size-6" />}
        title="This item could not be loaded"
        description={error ?? "It may have been deleted."}
        action={<Button render={<Link href="/dashboard/vendor/menu" />}>Back to menu</Button>}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Menu management"
        title={`Edit “${item.itemName}”`}
        description="Update the details and photos. Rejected items return to the approval queue after saving."
        action={
          <Button variant="outline" render={<Link href="/dashboard/vendor/menu" />}>
            <ArrowLeft className="size-4" />
            Back to menu
          </Button>
        }
      />
      <MenuItemForm item={item} />
    </div>
  );
}
