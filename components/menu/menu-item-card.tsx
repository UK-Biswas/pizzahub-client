"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, ShoppingCart, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/providers/cart-provider";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import type { MenuItem } from "@/lib/types";

export function MenuItemCard({
  item,
  className,
  href,
}: {
  item: MenuItem;
  className?: string;
  href?: string;
}) {
  const detailsHref = href ?? `/menu/${item.id}`;
  const isPremium = item.vendor?.subscriptionPlan === "premium";
  const { addItem } = useCart();

  return (
    <article
      className={cn(
        "group flex h-full flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-[0_16px_40px_-34px_rgba(48,32,28,0.55)] transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-[0_26px_60px_-36px_rgba(48,32,28,0.5)]",
        className,
      )}
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-muted">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.itemName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-4xl">🍕</div>
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <Badge className="border-0 bg-background/90 text-foreground backdrop-blur">
            {item.category}
          </Badge>
          {isPremium ? (
            <Badge className="border-0 bg-accent text-accent-foreground shadow-sm">
              ★ Premium
            </Badge>
          ) : null}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="truncate text-base font-semibold">{item.itemName}</h3>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              by {item.vendor?.name ?? "Local kitchen"}
            </p>
          </div>
          <span className="shrink-0 font-heading text-lg font-semibold text-primary">
            {formatCurrency(item.price)}
          </span>
        </div>

        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
          {item.description}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border/70 pt-3 text-xs text-muted-foreground">
          <span className="flex min-w-0 items-center gap-1">
            <MapPin className="size-3.5 shrink-0 text-primary" />
            <span className="truncate">{item.location}</span>
          </span>
          <span className="flex shrink-0 items-center gap-1 font-medium text-foreground">
            <Star className="size-3.5 fill-accent text-accent" />
            {item.ratingAverage ? item.ratingAverage.toFixed(1) : "New"}
            {item.ratingCount ? (
              <span className="font-normal text-muted-foreground">({item.ratingCount})</span>
            ) : null}
          </span>
        </div>

        <div className="mt-4 grid grid-cols-[1fr_auto] gap-2">
          <Button
            onClick={() => addItem(item)}
            disabled={!item.isAvailable}
            aria-label={`Add ${item.itemName} to cart`}
          >
            <ShoppingCart className="size-4" />
            {item.isAvailable ? "Add to cart" : "Unavailable"}
          </Button>
          <Button variant="outline" render={<Link href={detailsHref} />}>
            Details
          </Button>
        </div>
      </div>
    </article>
  );
}
