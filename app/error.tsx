"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("PizzaHub page error:", error);
  }, [error]);

  return (
    <div className="flex min-h-svh items-center justify-center bg-background px-4 py-16">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-[0_30px_80px_-60px_rgba(48,32,28,0.7)]">
        <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
          <AlertTriangle className="size-7" />
        </span>
        <h1 className="mt-5 font-heading text-2xl font-semibold">Something burned in the oven</h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          An unexpected error interrupted this page. You can try again, or head back to safety.
        </p>
        {error.digest ? (
          <p className="mt-3 font-mono text-[0.7rem] text-muted-foreground">
            Reference: {error.digest}
          </p>
        ) : null}
        <div className="mt-6 flex flex-col gap-2 sm:flex-row">
          <Button className="flex-1" onClick={() => reset()}>
            <RotateCcw className="size-4" />
            Try again
          </Button>
          <Button variant="outline" className="flex-1" render={<Link href="/" />}>
            <Home className="size-4" />
            Go home
          </Button>
        </div>
      </div>
    </div>
  );
}
