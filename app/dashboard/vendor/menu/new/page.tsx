"use client";

import { PageHeader } from "@/components/dashboard/page-header";
import { MenuItemForm } from "@/components/dashboard/menu-item-form";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function NewMenuItemPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Menu management"
        title="Add a new menu item"
        description="Describe your dish, upload mouth-watering photos and submit it for admin approval."
        action={
          <Button variant="outline" render={<Link href="/dashboard/vendor/menu" />}>
            <ArrowLeft className="size-4" />
            Back to menu
          </Button>
        }
      />
      <MenuItemForm />
    </div>
  );
}
