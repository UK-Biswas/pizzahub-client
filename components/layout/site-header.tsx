"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Settings,
  ShoppingBag,
  Store,
  X,
  ShieldCheck,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { CartMenu } from "@/components/cart/cart-menu";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/components/providers/auth-provider";
import { cn } from "@/lib/utils";
import { dashboardPath, initials, settingsPath } from "@/lib/format";

const baseLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Browse Menu" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const roleLinks =
    user?.role === "vendor"
      ? [{ href: "/dashboard/vendor/menu", label: "My Menu", icon: Store }]
      : user?.role === "customer"
        ? [{ href: "/dashboard/customer/orders", label: "My Orders", icon: ShoppingBag }]
        : user?.role === "admin"
          ? [{ href: "/dashboard/admin/menu", label: "Moderation", icon: ShieldCheck }]
          : [];

  const links: { href: string; label: string; icon?: typeof LayoutDashboard }[] = [
    ...baseLinks,
    ...roleLinks,
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
      {/* <div className="hidden border-b border-border/50 bg-primary text-primary-foreground md:block">
        <div className="container-page flex h-9 items-center justify-between text-[0.72rem] tracking-wide">
          <p className="flex items-center gap-2">
            <span className="inline-block size-1.5 rounded-full bg-accent" />
            Fresh from local kitchens, delivered hot across the city.
          </p>
          <p className="text-primary-foreground/80">
            Need help? <span className="font-semibold">support@pizzahub.com</span>
          </p>
        </div>
      </div> */}

      <div className="container-page flex h-16 items-center justify-between gap-4 lg:h-[4.5rem]">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "relative rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground",
                  active && "text-foreground",
                )}
              >
                {link.label}
                {active ? (
                  <span className="absolute inset-x-4 -bottom-0.5 h-0.5 rounded-full bg-accent" />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <CartMenu />
          <ThemeToggle />

          {loading ? (
            <span className="size-9 animate-pulse rounded-full bg-muted" />
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                className="flex items-center gap-2 rounded-full border border-border/80 bg-card py-1 pr-2 pl-1 text-left transition-colors hover:border-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                aria-label="Open profile menu"
              >
                <Avatar className="size-8">
                  {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
                  <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                    {initials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-28 flex-col leading-tight sm:flex">
                  <span className="truncate text-sm font-semibold">{user.name}</span>
                  <span className="truncate text-[0.68rem] text-muted-foreground capitalize">
                    {user.role}
                  </span>
                </span>
                <ChevronDown className="size-4 text-muted-foreground" />
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-64">
                <div className="px-2 py-2">
                  <span className="flex items-center gap-3">
                    <Avatar className="size-9">
                      {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
                      <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                        {initials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-foreground">
                        {user.name}
                      </span>
                      <span className="block truncate text-xs font-normal text-muted-foreground">
                        {user.email}
                      </span>
                    </span>
                  </span>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push(dashboardPath(user.role))}>
                  <LayoutDashboard />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => router.push(settingsPath(user.role))}>
                  <Settings />
                  Profile Settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={() => signOut()}>
                  <LogOut />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button variant="ghost" render={<Link href="/signin" />}>
                Sign In
              </Button>
              <Button render={<Link href="/signup" />}>Sign Up</Button>
            </div>
          )}

          <Button
            variant="outline"
            size="icon"
            className="rounded-full lg:hidden"
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X className="size-4" /> : <MenuIcon className="size-4" />}
          </Button>
        </div>
      </div>

      {mobileOpen ? (
        <div className="border-t border-border/70 bg-background lg:hidden">
          <nav className="container-page flex flex-col gap-1 py-4" aria-label="Mobile navigation">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
                  pathname === link.href && "bg-muted text-foreground",
                )}
              >
                {link.icon ? <link.icon className="size-4" /> : null}
                {link.label}
              </Link>
            ))}

            {!user && !loading ? (
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button variant="outline" render={<Link href="/signin" />}>
                  Sign In
                </Button>
                <Button render={<Link href="/signup" />}>Sign Up</Button>
              </div>
            ) : null}

            {user ? (
              <div className="mt-3 flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2">
                <div className="flex items-center gap-2">
                  <Avatar className="size-8">
                    {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
                    <AvatarFallback className="bg-primary text-xs font-semibold text-primary-foreground">
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="leading-tight">
                    <p className="text-sm font-semibold">{user.name}</p>
                    <p className="text-xs text-muted-foreground capitalize">{user.role}</p>
                  </div>
                </div>
                <Badge variant="outline" className="capitalize">
                  {user.subscriptionPlan === "premium" ? "Premium" : user.role}
                </Badge>
              </div>
            ) : null}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
