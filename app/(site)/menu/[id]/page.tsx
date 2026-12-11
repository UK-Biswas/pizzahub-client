"use client";

import { use, useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  ChefHat,
  Clock3,
  Loader2,
  MapPin,
  MessageSquare,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
} from "lucide-react";
import { toast } from "sonner";
import { MenuItemCard } from "@/components/menu/menu-item-card";
import { Stars } from "@/components/menu/stars";
import { PageLoader } from "@/components/shared/page-loader";
import { EmptyState } from "@/components/shared/empty-state";
import { SectionHeading } from "@/components/shared/section-heading";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/providers/auth-provider";
import { useCart } from "@/components/providers/cart-provider";
import { apiFetch } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import type { MenuItem, Order, Review } from "@/lib/types";
import { cn } from "@/lib/utils";

type MenuDetailsResponse = { item: MenuItem; related: MenuItem[] };

function todayIso() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

export default function MenuItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuth();
  const { addItem } = useCart();

  const [item, setItem] = useState<MenuItem | null>(null);
  const [related, setRelated] = useState<MenuItem[]>([]);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [quantity, setQuantity] = useState(1);
  const [deliveryDate, setDeliveryDate] = useState(todayIso());
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [placing, setPlacing] = useState(false);
  const [lastOrder, setLastOrder] = useState<Order | null>(null);

  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<MenuDetailsResponse>(`/api/menu/${id}`, { auth: false });
      setItem(data.item);
      setRelated(data.related ?? []);
      setActiveImage(0);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "This menu item could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const gallery = useMemo(() => {
    if (!item) return [] as string[];
    return item.images?.length ? item.images : item.image ? [item.image] : [];
  }, [item]);

  async function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!item) return;
    if (!user) {
      toast.info("Please sign in as a customer to place an order.");
      router.push(`/signin?next=${encodeURIComponent(`/menu/${item.id}`)}`);
      return;
    }
    if (user.role !== "customer") {
      toast.error("Only customer accounts can place orders. Sign in with a customer account.");
      return;
    }
    if (address.trim().length < 10) {
      toast.error("Please enter a complete delivery address (at least 10 characters).");
      return;
    }
    if (quantity > 1) {
      toast.warning(
        `This demo records one order per request. Add ${quantity} orders or mention the quantity in your message.`,
      );
    }

    setPlacing(true);
    try {
      const { order } = await apiFetch<{ message: string; order: Order }>("/api/orders", {
        method: "POST",
        body: {
          itemId: item.id,
          deliveryDate,
          deliveryAddress: address.trim(),
          message: message.trim(),
        },
      });
      setLastOrder(order);
      setMessage("");
      toast.success("Order placed! The vendor will review it shortly.");
    } catch (requestError) {
      toast.error(
        requestError instanceof Error ? requestError.message : "Could not place your order.",
      );
    } finally {
      setPlacing(false);
    }
  }

  async function submitReview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item) return;

    if (!user) {
      router.push(`/signin?next=${encodeURIComponent(`/menu/${item.id}`)}`);
      return;
    }
    if (user.role !== "customer") {
      toast.error("Only customers can leave a review.");
      return;
    }
    if (comment.trim().length < 3) {
      toast.error("Please write a short comment about your experience.");
      return;
    }

    setSubmittingReview(true);
    try {
      const data = await apiFetch<{ message: string; review: Review; ratingAverage: number }>(
        `/api/menu/${item.id}/reviews`,
        { method: "POST", body: { rating, comment: comment.trim() } },
      );
      toast.success(data.message);
      setComment("");
      setItem((current) =>
        current
          ? {
              ...current,
              reviews: [...current.reviews, data.review],
              ratingAverage: data.ratingAverage,
              ratingCount: current.ratingCount + 1,
            }
          : current,
      );
    } catch (requestError) {
      toast.error(
        requestError instanceof Error ? requestError.message : "Could not submit your review.",
      );
    } finally {
      setSubmittingReview(false);
    }
  }

  if (loading) {
    return <PageLoader label="Pulling this pizza from the oven…" />;
  }

  if (error || !item) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<ShoppingBag className="size-6" />}
          title="This slice is not on the menu"
          description={error ?? "The menu item you are looking for is unavailable right now."}
          action={
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button render={<Link href="/menu" />}>Back to the menu</Button>
              <Button variant="outline" onClick={() => load()}>
                Try again
              </Button>
            </div>
          }
        />
      </div>
    );
  }

  const isPremium = item.vendor?.subscriptionPlan === "premium";
  const myReviews = item.reviews ?? [];

  return (
    <div>
      <div className="border-b border-border/70 bg-card/50">
        <div className="container-page flex items-center gap-2 py-4 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-primary">
            Home
          </Link>
          <span className="text-border">/</span>
          <Link href="/menu" className="hover:text-primary">
            Menu
          </Link>
          <span className="text-border">/</span>
          <span className="truncate text-foreground">{item.itemName}</span>
        </div>
      </div>

      <div className="container-page py-8 sm:py-12">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border bg-muted">
              {gallery[activeImage] ? (
                <Image
                  src={gallery[activeImage]}
                  alt={item.itemName}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-7xl">🍕</div>
              )}
              <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-4">
                <Badge className="border-0 bg-background/90 text-foreground backdrop-blur">
                  {item.category}
                </Badge>
                {isPremium ? (
                  <Badge className="border-0 bg-accent text-accent-foreground shadow">
                    ★ Premium kitchen
                  </Badge>
                ) : null}
              </div>
            </div>

            {gallery.length > 1 ? (
              <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                {gallery.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    className={cn(
                      "relative size-20 shrink-0 overflow-hidden rounded-xl border-2 transition-colors",
                      index === activeImage ? "border-primary" : "border-transparent opacity-70",
                    )}
                    aria-label={`View image ${index + 1}`}
                  >
                    <Image src={image} alt="" fill sizes="80px" className="object-cover" />
                  </button>
                ))}
              </div>
            ) : null}

            <div className="mt-6 rounded-2xl border border-border/80 bg-card p-6">
              <h2 className="text-lg font-semibold">About this item</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {item.description}
              </p>

              <Separator className="my-5" />

              <dl className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <MapPin className="size-4" />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Kitchen location
                    </dt>
                    <dd className="text-sm font-medium">{item.location}</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-accent/20 text-[#8a5b08] dark:text-accent">
                    <Clock3 className="size-4" />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Typical delivery
                    </dt>
                    <dd className="text-sm font-medium">25–35 minutes</dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-secondary/20 text-[#425237] dark:text-secondary">
                    <ChefHat className="size-4" />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Made by
                    </dt>
                    <dd className="text-sm font-medium">
                      {item.vendor?.businessName || item.vendor?.name || "Local kitchen"}
                    </dd>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-muted-foreground">
                    <ShieldCheck className="size-4" />
                  </span>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Listed since
                    </dt>
                    <dd className="text-sm font-medium">{formatDate(item.createdAt)}</dd>
                  </div>
                </div>
              </dl>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex items-center gap-2">
                <Stars rating={item.ratingAverage} size="md" />
                <span className="text-sm font-semibold">
                  {item.ratingAverage ? item.ratingAverage.toFixed(1) : "New"}
                </span>
                <span className="text-sm text-muted-foreground">
                  ({item.ratingCount} {item.ratingCount === 1 ? "review" : "reviews"})
                </span>
              </div>

              <h1 className="mt-3 font-heading text-3xl font-semibold text-balance sm:text-4xl">
                {item.itemName}
              </h1>
              <p className="mt-2 flex items-center gap-1.5 text-sm text-muted-foreground">
                <Store className="size-4 text-primary" />
                {item.vendor?.businessName || item.vendor?.name || "Local kitchen"}
              </p>

              <p className="mt-4 font-heading text-4xl font-semibold text-primary">
                {formatCurrency(item.price)}
              </p>
            </div>

            <div className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <ShoppingBag className="size-5 text-primary" />
                Place an order
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Choose your delivery date and address. The kitchen will accept or reject your
                request, and you can follow the status from your dashboard.
              </p>

              {lastOrder ? (
                <div className="mt-4 rounded-xl border border-secondary/40 bg-secondary/10 p-4">
                  <p className="flex items-center gap-2 text-sm font-semibold text-[#425237] dark:text-secondary">
                    <CheckCircle2 className="size-4" />
                    Order sent to the kitchen
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {lastOrder.item?.itemName ?? item.itemName} · {formatDate(lastOrder.deliveryDate)}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <OrderStatusBadge status={lastOrder.status} />
                    <Button
                      size="sm"
                      variant="outline"
                      render={<Link href="/dashboard/customer/orders" />}
                    >
                      View my orders
                    </Button>
                  </div>
                </div>
              ) : (
                <form onSubmit={placeOrder} className="mt-5 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="delivery-date">Delivery date</Label>
                      <Input
                        id="delivery-date"
                        type="date"
                        min={todayIso()}
                        value={deliveryDate}
                        onChange={(event) => setDeliveryDate(event.target.value)}
                        className="h-10"
                        required
                      />
                    </div>

                    <div className="space-y-1.5">
                      <Label>Quantity</Label>
                      <div className="flex h-10 items-center justify-between rounded-lg border border-input px-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                          aria-label="Decrease quantity"
                        >
                          <Minus className="size-3.5" />
                        </Button>
                        <span className="text-sm font-semibold">{quantity}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => setQuantity((value) => Math.min(20, value + 1))}
                          aria-label="Increase quantity"
                        >
                          <Plus className="size-3.5" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="address">Delivery address</Label>
                    <Textarea
                      id="address"
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                      placeholder="House 12, Road 5, Banani, Dhaka"
                      rows={2}
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="message">
                      Message for the kitchen{" "}
                      <span className="font-normal text-muted-foreground">(optional)</span>
                    </Label>
                    <Textarea
                      id="message"
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Extra chilli flakes, no onions, leave at the door…"
                      rows={2}
                      maxLength={500}
                    />
                  </div>

                  <div className="flex items-center justify-between rounded-xl bg-muted/60 px-4 py-3">
                    <span className="text-sm text-muted-foreground">Total</span>
                    <span className="font-heading text-xl font-semibold text-primary">
                      {formatCurrency(item.price * quantity)}
                    </span>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="h-10 w-full"
                      onClick={() => addItem(item, quantity)}
                    >
                      <ShoppingCart className="size-4" />
                      Add to cart
                    </Button>

                    <Button type="submit" className="h-10 w-full" disabled={placing}>
                      {placing ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : (
                        <ShoppingBag className="size-4" />
                      )}
                      {placing ? "Sending your order…" : "Place Order"}
                    </Button>
                  </div>
                  <p className="flex items-center justify-center gap-1.5 text-center text-[0.7rem] text-muted-foreground">
                    <CalendarDays className="size-3.5" />
                    No online payment needed — pay the kitchen on delivery.
                  </p>
                </form>
              )}
            </div>

            <div id="reviews" className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <MessageSquare className="size-5 text-primary" />
                Reviews
              </h2>

              {myReviews.length === 0 ? (
                <p className="mt-2 text-sm text-muted-foreground">
                  No reviews yet. Be the first to share your experience after your order is
                  accepted.
                </p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {myReviews
                    .slice()
                    .reverse()
                    .map((review) => (
                      <li key={review.id} className="rounded-xl border border-border/70 p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
                              {review.name?.slice(0, 1).toUpperCase() ?? "P"}
                            </span>
                            <div>
                              <p className="text-sm font-semibold">{review.name}</p>
                              <p className="text-[0.7rem] text-muted-foreground">
                                {formatDate(review.createdAt)}
                              </p>
                            </div>
                          </div>
                          <Stars rating={review.rating} />
                        </div>
                        <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                          {review.comment}
                        </p>
                      </li>
                    ))}
                </ul>
              )}

              <Separator className="my-5" />

              <form onSubmit={submitReview} className="space-y-3">
                <div>
                  <Label className="text-sm">Your rating</Label>
                  <div className="mt-1.5 flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setRating(index + 1)}
                        aria-label={`Rate ${index + 1} star${index === 0 ? "" : "s"}`}
                        className="rounded p-0.5"
                      >
                        <Star
                          className={cn(
                            "size-6 transition-colors",
                            rating >= index + 1
                              ? "fill-accent text-accent"
                              : "text-accent/30 hover:text-accent/60",
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <Textarea
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Tell other pizza lovers how it was…"
                  rows={3}
                  maxLength={600}
                />

                <Button type="submit" variant="outline" disabled={submittingReview}>
                  {submittingReview ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <MessageSquare className="size-4" />
                  )}
                  {submittingReview ? "Posting…" : "Post Review"}
                </Button>
                <p className="text-[0.7rem] text-muted-foreground">
                  Reviews are reserved for customers with an accepted order for this item.
                </p>
              </form>
            </div>
          </div>
        </div>

        {related.length > 0 ? (
          <section className="mt-16">
            <SectionHeading
              eyebrow="You might also like"
              title={`More from the ${item.category} menu`}
              action={
                <Button variant="outline" render={<Link href={`/menu?category=${encodeURIComponent(item.category)}`} />}>
                  <ArrowLeft className="size-4" />
                  Back to category
                </Button>
              }
            />
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((relatedItem) => (
                <MenuItemCard key={relatedItem.id} item={relatedItem} />
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
