import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

export function Stars({
  rating,
  size = "sm",
  className,
}: {
  rating: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const dimension = size === "md" ? "size-4" : "size-3.5";

  return (
    <span
      className={cn("inline-flex items-center gap-0.5 text-accent", className)}
      aria-label={`${rating.toFixed(1)} out of 5 stars`}
      role="img"
    >
      {Array.from({ length: 5 }).map((_, index) => {
        const filled = rating >= index + 0.75;
        const partial = !filled && rating > index;

        return (
          <span key={index} className="relative inline-flex">
            <Star className={cn(dimension, "text-accent/25")} />
            {filled ? (
              <Star className={cn(dimension, "absolute inset-0 fill-accent")} />
            ) : partial ? (
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${Math.min(1, rating - index) * 100}%` }}
              >
                <Star className={cn(dimension, "fill-accent") } />
              </span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}
