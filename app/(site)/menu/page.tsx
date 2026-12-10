import type { Metadata } from "next";
import { Suspense } from "react";
import { MenuBrowser } from "@/components/menu/menu-browser";
import { PageLoader } from "@/components/shared/page-loader";

export const metadata: Metadata = {
  title: "Browse the Menu",
  description:
    "Explore every pizza, side and dessert on PizzaHub. Filter by category, location and price.",
};

export default function MenuPage() {
  return (
    <Suspense fallback={<PageLoader label="Loading the menu…" />}>
      <MenuBrowser />
    </Suspense>
  );
}
