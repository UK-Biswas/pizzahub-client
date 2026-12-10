import Link from "next/link";
import { ArrowLeft, Compass, Home, Search } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="container-page flex h-20 items-center">
        <Logo />
      </header>

      <main className="container-page flex flex-1 items-center justify-center py-12">
        <div className="w-full max-w-xl text-center">
          <p className="font-heading text-[6rem] leading-none font-semibold text-primary/15 sm:text-[8rem]">
            404
          </p>
          <div className="-mt-10 inline-flex size-16 items-center justify-center rounded-2xl bg-accent/20 text-accent-foreground">
            <Compass className="size-8" />
          </div>

          <h1 className="mt-5 font-heading text-3xl font-semibold text-balance sm:text-4xl">
            This slice is missing
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
            The page you were looking for has been eaten, moved or never existed. Let&apos;s get
            you back to something delicious.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-2 sm:flex-row">
            <Button render={<Link href="/" />}>
              <Home className="size-4" />
              Back home
            </Button>
            <Button variant="outline" render={<Link href="/menu" />}>
              <Search className="size-4" />
              Browse the menu
            </Button>
            <Button variant="ghost" render={<Link href="/signin" />}>
              <ArrowLeft className="size-4" />
              Sign in
            </Button>
          </div>
        </div>
      </main>
    </div>
  );
}
