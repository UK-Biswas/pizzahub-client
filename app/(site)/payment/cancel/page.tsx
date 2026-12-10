import Link from "next/link";
import { CreditCard, Sparkles, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function PaymentCancelPage() {
  return (
    <div className="container-page py-16 sm:py-20">
      <div className="mx-auto max-w-xl overflow-hidden rounded-3xl border border-border bg-card shadow-[0_30px_80px_-60px_rgba(48,32,28,0.7)]">
        <div className="bg-muted/60 px-8 py-10 text-center">
          <span className="mx-auto flex size-16 items-center justify-center rounded-full bg-card shadow">
            <XCircle className="size-8 text-muted-foreground" />
          </span>
          <h1 className="mt-5 font-heading text-3xl font-semibold">Checkout cancelled</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            No payment was taken and your plan has not changed. Your menu and orders are exactly
            as you left them.
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <div className="rounded-2xl border border-accent/40 bg-accent/10 p-4">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="size-4 text-primary" />
              Premium is still available
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Upgrade whenever you are ready for unlimited menu items, featured placement and a
              Premium badge on every listing.
            </p>
          </div>

          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Button className="flex-1" render={<Link href="/dashboard/vendor/subscription" />}>
              <CreditCard className="size-4" />
              Try again
            </Button>
            <Button
              variant="outline"
              className="flex-1"
              render={<Link href="/dashboard/vendor" />}
            >
              Back to dashboard
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
