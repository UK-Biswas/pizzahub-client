"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCart } from "@/components/providers/cart-provider";
import { formatCurrency } from "@/lib/format";

export function CartMenu() {
  const {
    items,
    hydrated,
    count,
    subtotal,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="relative flex size-8 items-center justify-center rounded-full border border-border/80 bg-card text-foreground transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        aria-label={
          hydrated && count > 0
            ? `Open cart, ${count} ${count === 1 ? "item" : "items"}`
            : "Open cart"
        }
      >
        <ShoppingCart className="size-4" />
        {hydrated && count > 0 ? (
          <span className="absolute -top-1 -right-1 flex min-w-[1.1rem] items-center justify-center rounded-full bg-primary px-1 text-[0.62rem] leading-4 font-semibold text-primary-foreground">
            {count > 9 ? "9+" : count}
          </span>
        ) : null}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b border-border/70 px-4 py-3">
          <p className="text-sm font-semibold">Your cart</p>
          <span className="text-xs text-muted-foreground">
            {hydrated
              ? `${count} ${count === 1 ? "item" : "items"}`
              : "Loading…"}
          </span>
        </div>

        {items.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <span className="mx-auto flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ShoppingCart className="size-5" />
            </span>
            <p className="mt-3 text-sm font-semibold">Your cart is empty</p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Add a slice from the menu and it will wait for you here.
            </p>
            <Button className="mt-4" size="sm" render={<Link href="/menu" />}>
              Browse menu
            </Button>
          </div>
        ) : (
          <>
            <ul className="max-h-72 divide-y divide-border/60 overflow-y-auto">
              {items.map((item) => (
                <li key={item.id} className="flex gap-3 px-4 py-3">
                  <div className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-muted">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-lg">
                        🍕
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/menu/${item.id}`}
                        className="truncate text-sm font-semibold transition-colors hover:text-primary"
                      >
                        {item.itemName}
                      </Link>
                      <button
                        type="button"
                        onClick={() => removeItem(item.id)}
                        className="shrink-0 rounded p-0.5 text-muted-foreground transition-colors hover:text-destructive"
                        aria-label={`Remove ${item.itemName} from cart`}
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                    <p className="truncate text-[0.7rem] text-muted-foreground">
                      {item.vendorName}
                    </p>

                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-full border border-border/80">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                          aria-label={`Decrease quantity of ${item.itemName}`}
                        >
                          <Minus className="size-3" />
                        </button>
                        <span className="min-w-6 text-center text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= 20}
                          className="flex size-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground disabled:opacity-40"
                          aria-label={`Increase quantity of ${item.itemName}`}
                        >
                          <Plus className="size-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-primary">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="space-y-3 border-t border-border/70 bg-muted/40 px-4 py-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-heading text-lg font-semibold text-primary">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <p className="text-[0.68rem] leading-relaxed text-muted-foreground">
                Open an item to schedule delivery and confirm your order with the kitchen.
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={clearCart}
                >
                  Clear cart
                </Button>
                <Button size="sm" className="flex-1" render={<Link href="/menu" />}>
                  Browse menu
                </Button>
              </div>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
