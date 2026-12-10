import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";
import { Logo } from "@/components/brand/logo";

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="container-page py-10 sm:py-14">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-[0_30px_90px_-60px_rgba(48,32,28,0.7)] lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative hidden min-h-[540px] overflow-hidden lg:block">
          <Image
            src="https://images.unsplash.com/photo-1594007654729-407eedc4be65?auto=format&fit=crop&w=1400&q=85"
            alt="Pizza fresh from the oven"
            fill
            sizes="(max-width: 1024px) 0px, 45vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#2a1013]/95 via-[#48191f]/70 to-[#7b1e2b]/30" />
          <div className="relative flex h-full flex-col justify-between p-8 text-primary-foreground">
            <Logo textClassName="text-primary-foreground" showTagline />
            <div>
              <p className="text-xs font-semibold tracking-[0.24em] text-accent uppercase">
                Pizza night, sorted
              </p>
              <p className="mt-3 font-heading text-3xl leading-tight font-semibold">
                One account for every slice you love.
              </p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-primary-foreground/75">
                Order from local kitchens, track every delivery and manage your restaurant —
                all from one beautifully simple dashboard.
              </p>
              <div className="mt-6 flex items-center gap-2 text-sm">
                <span className="flex items-center gap-0.5 text-accent">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <Star key={index} className="size-3.5 fill-accent" />
                  ))}
                </span>
                <span className="text-primary-foreground/70">Loved by 2,000+ pizza people</span>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-10">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="size-3.5" />
            Back to home
          </Link>
          <div className="mt-6">
            <h1 className="font-heading text-3xl font-semibold">{title}</h1>
            <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
          </div>
          <div className="mt-7">{children}</div>
          {footer ? <div className="mt-6 text-sm text-muted-foreground">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}
