import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

export function PageLoader({
  label = "Tossing the dough…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-[60vh] w-full flex-col items-center justify-center gap-4 text-center",
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <span className="relative flex size-16 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-accent/20" />
        <LogoMark className="size-14 animate-pulse" />
      </span>
      <div>
        <p className="font-heading text-lg font-semibold">{label}</p>
        <p className="mt-1 text-sm text-muted-foreground">Just a moment.</p>
      </div>
    </div>
  );
}

export function InlineLoader({ className }: { className?: string }) {
  return (
    <span
      className={cn("inline-flex items-center gap-2 text-sm text-muted-foreground", className)}
      role="status"
    >
      <span className="size-4 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
      Loading…
    </span>
  );
}
