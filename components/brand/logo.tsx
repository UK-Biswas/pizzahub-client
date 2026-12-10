import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      role="img"
      aria-label="PizzaHub logo"
      className={cn("size-10", className)}
    >
      <rect width="48" height="48" rx="13" fill="var(--primary)" />
      <path d="M24 38.5 11.6 15.4a14.4 14.4 0 0 1 24.8 0Z" fill="var(--accent)" />
      <path
        d="M11.6 15.4a14.4 14.4 0 0 1 24.8 0"
        fill="none"
        stroke="var(--primary-foreground)"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <circle cx="19.6" cy="21.4" r="2.1" fill="var(--primary)" />
      <circle cx="27.8" cy="23.6" r="2.1" fill="var(--primary)" />
      <circle cx="22.4" cy="29.2" r="1.8" fill="var(--primary)" />
      <circle cx="32.4" cy="15.2" r="1.35" fill="var(--secondary)" />
      <circle cx="15.8" cy="14.6" r="1.35" fill="var(--secondary)" />
    </svg>
  );
}

export function Logo({
  className,
  textClassName,
  href = "/",
  showTagline = false,
}: {
  className?: string;
  textClassName?: string;
  href?: string;
  showTagline?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="PizzaHub home"
    >
      <LogoMark className="size-10 transition-transform duration-300 group-hover:-rotate-3" />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-heading text-[1.4rem] font-semibold tracking-tight text-foreground",
            textClassName,
          )}
        >
          Pizza<span className="text-primary">Hub</span>
        </span>
        {showTagline ? (
          <span className="mt-1 text-[0.6rem] font-semibold tracking-[0.28em] text-muted-foreground uppercase">
            Slice into happiness
          </span>
        ) : null}
      </span>
    </Link>
  );
}
