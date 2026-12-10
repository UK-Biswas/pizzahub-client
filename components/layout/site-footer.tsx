import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/brand/logo";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/menu", label: "Browse Menu" },
  { href: "/signin", label: "Sign In" },
  { href: "/signup", label: "Create Account" },
];

function XIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817-5.963 6.817H1.683l7.73-8.837L1.25 2.25h6.99l4.713 6.231 5.291-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/70 bg-card/60">
      <div className="container-page grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
        <div className="space-y-5">
          <Logo showTagline />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            PizzaHub connects you with the city&apos;s best local pizza kitchens. Hand-crafted
            dough, honest ingredients and delivery that arrives while the cheese is still
            stretching.
          </p>
          <div className="flex items-center gap-2">
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="PizzaHub on X"
              className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              <XIcon className="size-4" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="PizzaHub on Instagram"
              className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4" aria-hidden="true">
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.2" cy="6.8" r="0.9" fill="currentColor" stroke="none" />
              </svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="PizzaHub on Facebook"
              className="flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
                <path d="M13.5 21v-7h2.4l.4-2.8h-2.8V9.4c0-.8.2-1.4 1.4-1.4h1.5V5.5c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2H8v2.8h2.5v7h3Z" />
              </svg>
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-wide uppercase">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="transition-colors hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-wide uppercase">For Vendors</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link href="/signup?role=vendor" className="transition-colors hover:text-primary">
                Join as a Restaurant
              </Link>
            </li>
            <li>
              <Link href="/dashboard/vendor/subscription" className="transition-colors hover:text-primary">
                Premium Subscription
              </Link>
            </li>
            <li>
              <Link href="/signup" className="transition-colors hover:text-primary">
                Create an Account
              </Link>
            </li>
            <li>
              <Link href="/menu" className="transition-colors hover:text-primary">
                Browse the Menu
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold tracking-wide uppercase">Get in touch</h3>
          <ul className="mt-4 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 size-4 text-primary" />
              <span>House 12, Road 5, Banani, Dhaka 1213</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="size-4 text-primary" />
              <span>+880 1700 000 000</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="size-4 text-primary" />
              <span>hello@pizzahub.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/70">
        <div className="container-page flex flex-col items-center justify-between gap-3 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>© {new Date().getFullYear()} PizzaHub. All rights reserved.</p>
          <p className="flex items-center gap-4">
            <span>Privacy Policy</span>
            <span className="size-1 rounded-full bg-border" />
            <span>Terms of Service</span>
            <span className="size-1 rounded-full bg-border" />
            <span>Made with 🍕 in Dhaka</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
