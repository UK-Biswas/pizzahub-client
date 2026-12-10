"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, MotionConfig } from "motion/react";
import {
  ArrowRight,
  ChefHat,
  Clock3,
  Flame,
  Leaf,
  MapPin,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  UtensilsCrossed,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeading } from "@/components/shared/section-heading";
import { MenuItemCard } from "@/components/menu/menu-item-card";
import { apiFetch } from "@/lib/api";
import { CATEGORY_META } from "@/lib/constants";
import type { MenuItem } from "@/lib/types";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=2200&q=85";

const FEATURES = [
  {
    icon: Flame,
    title: "Stone-baked, always",
    description:
      "Every kitchen on PizzaHub bakes at blistering heat for that leopard-spotted crust and molten cheese pull.",
  },
  {
    icon: Leaf,
    title: "Real ingredients",
    description:
      "San Marzano tomatoes, aged mozzarella and dough proved slowly. No shortcuts, no mystery toppings.",
  },
  {
    icon: Truck,
    title: "Insulated delivery",
    description:
      "Orders travel in thermal bags with live status updates, so your first slice is still steaming.",
  },
  {
    icon: ShieldCheck,
    title: "Reviewed kitchens",
    description:
      "Every vendor and menu item is reviewed by our team before it ever appears on the public menu.",
  },
];

const STEPS = [
  {
    icon: UtensilsCrossed,
    step: "01",
    title: "Browse the menu",
    description: "Explore curated slices, sides and drinks from local pizza kitchens near you.",
  },
  {
    icon: ChefHat,
    step: "02",
    title: "Place your order",
    description: "Choose your delivery date and address, add a note and send it straight to the kitchen.",
  },
  {
    icon: Truck,
    step: "03",
    title: "Track & enjoy",
    description: "Follow your order from pending to accepted, then open the box while it is still hot.",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "The truffle mushroom bianca arrived hot, blistered and exactly as described. This is now our Friday ritual.",
    name: "Nusrat A.",
    role: "Customer · Gulshan",
  },
  {
    quote:
      "As a small kitchen we finally have a storefront that looks as good as our pizza. Premium placement brought us new regulars.",
    name: "Marco R.",
    role: "Owner · Napoli Slice House",
  },
  {
    quote:
      "Ordering takes under a minute and the order status is always accurate. The little details feel genuinely premium.",
    name: "Tanvir H.",
    role: "Customer · Banani",
  },
];

type CategoryCount = { name: string; count: number };

export default function HomePage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<CategoryCount[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [featured, categoryData] = await Promise.all([
          apiFetch<{ items: MenuItem[] }>("/api/menu/featured?limit=8", { auth: false }),
          apiFetch<{ categories: CategoryCount[] }>("/api/menu/categories", { auth: false }),
        ]);
        if (!active) return;
        setItems(featured.items ?? []);
        setCategories(categoryData.categories ?? []);
      } catch {
        if (!active) return;
        setItems([]);
        setCategories([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div>
        {/* Hero */}
        <section className="relative isolate overflow-hidden">
          <Image
            src={HERO_IMAGE}
            alt="Freshly baked pizza with melted cheese"
            fill
            priority
            sizes="100vw"
            className="-z-20 object-cover"
          />
          <div className="hero-mask absolute inset-0 -z-10" />
          <div className="absolute inset-0 -z-10 texture-dots opacity-20" />

          <div className="container-page grid gap-12 py-20 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:py-32">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="max-w-2xl text-primary-foreground"
            >
              <Badge className="border border-primary-foreground/25 bg-primary-foreground/10 text-primary-foreground backdrop-blur">
                <Sparkles className="size-3.5 text-accent" />
                Freshly baked · Locally loved
              </Badge>

              <h1 className="mt-5 font-heading text-4xl leading-[1.05] font-semibold text-balance sm:text-5xl lg:text-[4.1rem]">
                Hot &amp; Fresh Pizza
                <span className="block text-accent">Delivered to Your Door</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-primary-foreground/80 sm:text-lg">
                Discover the city&apos;s best local pizza kitchens, build an order from
                hand-crafted menus and get it delivered while the cheese is still stretching.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  className="h-12 bg-accent px-6 text-base text-accent-foreground hover:bg-accent/90"
                  render={<Link href="/menu" />}
                >
                  Explore Pizza Menu
                  <ArrowRight className="size-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-12 border-primary-foreground/30 bg-primary-foreground/5 px-6 text-base text-primary-foreground hover:bg-primary-foreground/15 hover:text-primary-foreground"
                  render={<Link href="/signup?role=vendor" />}
                >
                  <ChefHat className="size-4" />
                  Become a Vendor
                </Button>
              </div>

              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-primary-foreground/20 pt-6">
                {[
                  { value: "6", label: "Menu categories" },
                  { value: "30 min", label: "Average delivery" },
                  { value: "4.9★", label: "Customer rating" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <dt className="font-heading text-2xl font-semibold text-accent">
                      {stat.value}
                    </dt>
                    <dd className="mt-1 text-xs text-primary-foreground/70">{stat.label}</dd>
                  </div>
                ))}
              </dl>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.15, ease: "easeOut" }}
              className="relative hidden items-end justify-center lg:flex"
            >
              <div className="w-full max-w-sm rounded-[2rem] border border-primary-foreground/15 bg-primary-foreground/10 p-4 backdrop-blur-md">
                <div className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem]">
                  <Image
                    src="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=1000&q=85"
                    alt="Chef finishing a wood-fired pizza"
                    fill
                    sizes="(max-width: 1024px) 100vw, 30vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 pt-16 text-primary-foreground">
                    <p className="text-xs font-semibold tracking-[0.2em] uppercase text-accent">
                      Kitchen of the week
                    </p>
                    <p className="mt-1 font-heading text-2xl font-semibold">
                      Napoli Slice House
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-primary-foreground/80">
                      <MapPin className="size-3.5" /> Downtown, Dhaka
                      <span className="mx-1 size-1 rounded-full bg-primary-foreground/40" />
                      <Star className="size-3.5 fill-accent text-accent" /> 4.9
                    </p>
                  </div>
                </div>
              </div>

              <div className="animate-float-slow absolute -left-6 top-10 rounded-2xl border border-border/60 bg-card p-4 shadow-2xl">
                <p className="flex items-center gap-1 text-sm font-semibold text-foreground">
                  <Clock3 className="size-4 text-primary" /> 25–35 min
                </p>
                <p className="mt-1 text-xs text-muted-foreground">Average delivery time</p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Featured */}
        <section className="container-page py-16 sm:py-20">
          <SectionHeading
            eyebrow="From our kitchens"
            title="Featured slices worth the drive"
            description="Hand-picked, admin-approved menu items from premium and local vendors across the city."
            action={
              <Button variant="outline" render={<Link href="/menu" />}>
                Browse full menu
                <ArrowRight className="size-4" />
              </Button>
            }
          />

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {loading
              ? Array.from({ length: 8 }).map((_, index) => (
                  <div key={index} className="overflow-hidden rounded-2xl border border-border bg-card">
                    <Skeleton className="aspect-[4/3] w-full rounded-none" />
                    <div className="space-y-3 p-4">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/2" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-8 w-full" />
                    </div>
                  </div>
                ))
              : items.map((item, index) => (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.4, delay: (index % 4) * 0.06 }}
                  >
                    <MenuItemCard item={item} />
                  </motion.div>
                ))}
          </div>

          {!loading && items.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-border bg-card/60 p-10 text-center">
              <p className="font-heading text-xl font-semibold">The ovens are warming up</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Approved menu items will appear here as soon as vendors publish them.
              </p>
              <Button className="mt-5" render={<Link href="/menu" />}>
                Browse the menu
              </Button>
            </div>
          ) : null}
        </section>

        {/* Categories */}
        <section className="border-y border-border/70 bg-card/50 py-16 sm:py-20">
          <div className="container-page">
            <SectionHeading
              eyebrow="Explore by craving"
              title="Pizza categories for every appetite"
              description="From timeless classics to chef-led gourmet pies, sides and sweet finishes."
              align="center"
            />

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Object.entries(CATEGORY_META).map(([name, meta], index) => {
                const count = categories.find((entry) => entry.name === name)?.count ?? 0;
                return (
                  <motion.div
                    key={name}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.4, delay: index * 0.05 }}
                  >
                    <Link
                      href={`/menu?category=${encodeURIComponent(name)}`}
                      className="group flex h-full items-start gap-4 rounded-2xl border border-border/80 bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
                    >
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-2xl">
                        {meta.emoji}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-heading text-lg font-semibold">{name}</span>
                          <ArrowRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" />
                        </span>
                        <span className="mt-1 block text-sm text-muted-foreground">
                          {meta.blurb}
                        </span>
                        <span className="mt-3 inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                          {count} {count === 1 ? "item" : "items"}
                        </span>
                      </span>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Why choose */}
        <section className="container-page py-16 sm:py-20">
          <SectionHeading
            eyebrow="Why choose PizzaHub?"
            title="A better slice, from kitchen to doorstep"
            description="We built PizzaHub around the details that make pizza night feel special."
            align="center"
          />

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: index * 0.06 }}
                className="rounded-2xl border border-border/80 bg-card p-6"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <feature.icon className="size-5" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="border-y border-border/70 bg-primary text-primary-foreground">
          <div className="container-page py-16 sm:py-20">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <p className="text-xs font-semibold tracking-[0.24em] text-accent uppercase">
                  How PizzaHub works
                </p>
                <h2 className="mt-3 font-heading text-3xl font-semibold text-balance sm:text-4xl">
                  Three steps between you and the perfect slice
                </h2>
                <p className="mt-4 max-w-lg text-sm leading-relaxed text-primary-foreground/75 sm:text-base">
                  No calls, no guesswork. Browse a real menu, place a real order and follow it
                  until it reaches your door.
                </p>
                <Button
                  className="mt-7 bg-accent text-accent-foreground hover:bg-accent/90"
                  size="lg"
                  render={<Link href="/menu" />}
                >
                  Start your order
                  <ArrowRight className="size-4" />
                </Button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                {STEPS.map((step, index) => (
                  <motion.div
                    key={step.step}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.4, delay: index * 0.08 }}
                    className="rounded-2xl border border-primary-foreground/15 bg-primary-foreground/5 p-5 backdrop-blur-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex size-10 items-center justify-center rounded-xl bg-accent/20 text-accent">
                        <step.icon className="size-5" />
                      </span>
                      <span className="font-heading text-2xl font-semibold text-primary-foreground/30">
                        {step.step}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-semibold">{step.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-primary-foreground/70">
                      {step.description}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="container-page py-16 sm:py-20">
          <SectionHeading
            eyebrow="Loved by locals"
            title="What the PizzaHub community says"
            description="Real feedback from customers and the kitchens that bake for them."
            align="center"
          />

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((testimonial, index) => (
              <motion.figure
                key={testimonial.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.4, delay: index * 0.07 }}
                className="flex h-full flex-col rounded-2xl border border-border/80 bg-card p-6"
              >
                <Quote className="size-7 text-accent" />
                <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-muted-foreground">
                  “{testimonial.quote}”
                </blockquote>
                <div className="mt-5 flex items-center gap-1 text-accent">
                  {Array.from({ length: 5 }).map((_, star) => (
                    <Star key={star} className="size-3.5 fill-accent" />
                  ))}
                </div>
                <figcaption className="mt-3 border-t border-border/70 pt-3">
                  <p className="text-sm font-semibold">{testimonial.name}</p>
                  <p className="text-xs text-muted-foreground">{testimonial.role}</p>
                </figcaption>
              </motion.figure>
            ))}
          </div>
        </section>

        {/* Vendor CTA */}
        <section className="container-page pb-4">
          <div className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-12 sm:px-12">
            <div className="absolute -right-20 -top-24 size-72 rounded-full bg-accent/15 blur-3xl" />
            <div className="absolute -bottom-24 -left-16 size-72 rounded-full bg-primary/10 blur-3xl" />
            <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-xl">
                <p className="section-eyebrow">For restaurant owners</p>
                <h2 className="mt-2 font-heading text-3xl font-semibold text-balance sm:text-4xl">
                  Put your kitchen on the map
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                  Publish your menu, manage orders and grow with a Premium storefront that
                  gets featured placement on this homepage.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button size="lg" render={<Link href="/signup?role=vendor" />}>
                  Join as a Vendor
                  <ArrowRight className="size-4" />
                </Button>
                <Button size="lg" variant="outline" render={<Link href="/menu" />}>
                  See the market
                </Button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </MotionConfig>
  );
}
