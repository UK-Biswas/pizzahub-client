import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = "primary",
  className,
}: {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon: LucideIcon;
  tone?: "primary" | "accent" | "secondary" | "muted";
  className?: string;
}) {
  const tones = {
    primary: "bg-primary/10 text-primary",
    accent: "bg-accent/20 text-[#8a5b08] dark:text-accent",
    secondary: "bg-secondary/20 text-[#425237] dark:text-secondary",
    muted: "bg-muted text-muted-foreground",
  } as const;

  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 rounded-2xl border border-border/80 bg-card p-5 shadow-[0_14px_40px_-36px_rgba(48,32,28,0.5)]",
        className,
      )}
    >
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <p className="mt-2 font-heading text-3xl font-semibold tracking-tight">{value}</p>
        {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
      </div>
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", tones[tone])}>
        <Icon className="size-5" />
      </span>
    </div>
  );
}
