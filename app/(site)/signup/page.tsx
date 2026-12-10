"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  ShieldCheck,
  Store,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleIcon } from "@/components/auth/google-icon";
import { PageLoader } from "@/components/shared/page-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { authClient } from "@/lib/auth-client";
import { apiFetch, uploadImage } from "@/lib/api";
import { useAuth } from "@/components/providers/auth-provider";
import { dashboardPath } from "@/lib/format";
import { cn } from "@/lib/utils";

const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;

type Role = "customer" | "vendor";

const roleOptions: {
  value: Role;
  title: string;
  description: string;
  icon: typeof UserRound;
}[] = [
  {
    value: "customer",
    title: "Customer",
    description: "Order from local pizza kitchens and track every delivery.",
    icon: UserRound,
  },
  {
    value: "vendor",
    title: "Vendor",
    description: "Publish a menu, manage orders and grow your restaurant.",
    icon: Store,
  },
];

function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [role, setRole] = useState<Role>("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  useEffect(() => {
    if (searchParams.get("role") === "vendor") setRole("vendor");
  }, [searchParams]);

  useEffect(() => {
    if (!imageFile) {
      setPreview(null);
      return;
    }
    const url = URL.createObjectURL(imageFile);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [imageFile]);

  function pickImage(file: File | null) {
    if (!file) {
      setImageFile(null);
      return;
    }
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Profile image must be smaller than 5 MB.");
      return;
    }
    setImageFile(file);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!PASSWORD_RULE.test(password)) {
      toast.error(
        "Password must be at least 6 characters and include one uppercase and one lowercase letter.",
      );
      return;
    }
    if (role === "vendor" && businessName.trim().length < 2) {
      toast.error("Please enter your restaurant or business name.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
        role,
        ...(role === "vendor" ? { businessName: businessName.trim() } : {}),
      } as Parameters<typeof authClient.signUp.email>[0];

      const { error } = await authClient.signUp.email(payload);

      if (error) {
        toast.error(error.message || "Could not create your account.");
        return;
      }

      if (imageFile) {
        try {
          const { url } = await uploadImage(imageFile);
          await apiFetch("/api/me", { method: "PATCH", body: { image: url } });
        } catch {
          toast.warning("Account created, but the profile image could not be uploaded.");
        }
      }

      const sessionUser = await refresh();
      toast.success("Your PizzaHub account is ready!");
      router.push(dashboardPath(sessionUser?.role ?? role));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Sign up failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    try {
      await authClient.signIn.social({
        provider: "google",
        callbackURL: `${window.location.origin}/dashboard`,
      });
    } catch (error) {
      setGoogleLoading(false);
      toast.error(error instanceof Error ? error.message : "Google sign up failed.");
    }
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join PizzaHub as a hungry customer or a pizza-making vendor."
      footer={
        <p>
          Already have an account?{" "}
          <Link href="/signin" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-3">
          {roleOptions.map((option) => {
            const active = role === option.value;
            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setRole(option.value)}
                aria-pressed={active}
                className={cn(
                  "rounded-xl border p-3 text-left transition-all",
                  active
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-border bg-card hover:border-primary/30",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-lg",
                    active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                  )}
                >
                  <option.icon className="size-4" />
                </span>
                <span className="mt-2 block text-sm font-semibold">{option.title}</span>
                <span className="mt-0.5 block text-[0.7rem] leading-snug text-muted-foreground">
                  {option.description}
                </span>
              </button>
            );
          })}
        </div>

        {role === "vendor" ? (
          <div className="space-y-1.5">
            <Label htmlFor="businessName">Restaurant / business name</Label>
            <Input
              id="businessName"
              placeholder="Napoli Slice House"
              value={businessName}
              onChange={(event) => setBusinessName(event.target.value)}
              className="h-10"
              required
            />
          </div>
        ) : null}

        <div className="space-y-1.5">
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            autoComplete="name"
            placeholder="Ayesha Rahman"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className="h-10"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="h-10"
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-10 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((visible) => !visible)}
              className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>
          <p className="text-[0.7rem] text-muted-foreground">
            Minimum 6 characters, with at least one uppercase and one lowercase letter.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="profile">
            Profile image <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Profile preview" className="size-full object-cover" />
              ) : (
                <ImagePlus className="size-5 text-muted-foreground" />
              )}
            </div>
            <input
              ref={fileInputRef}
              id="profile"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(event) => pickImage(event.target.files?.[0] ?? null)}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              Choose image
            </Button>
            {imageFile ? (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => {
                  setImageFile(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                aria-label="Remove selected image"
              >
                <X className="size-4" />
              </Button>
            ) : null}
          </div>
        </div>

        <Button type="submit" className="h-10 w-full" disabled={submitting}>
          {submitting ? <Loader2 className="size-4 animate-spin" /> : <ShieldCheck className="size-4" />}
          {submitting ? "Creating account…" : "Create Account"}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <Separator className="flex-1" />
        <span className="text-xs text-muted-foreground uppercase">or continue with</span>
        <Separator className="flex-1" />
      </div>

      <Button
        type="button"
        variant="outline"
        className="h-10 w-full"
        onClick={handleGoogle}
        disabled={googleLoading}
      >
        {googleLoading ? <Loader2 className="size-4 animate-spin" /> : <GoogleIcon className="size-4" />}
        Continue with Google
      </Button>

      <p className="mt-4 text-center text-[0.7rem] leading-relaxed text-muted-foreground">
        Google sign-up creates a customer account. To sell on PizzaHub, choose Vendor and sign
        up with email. Admin accounts are assigned securely by the platform team.
      </p>
    </AuthShell>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<PageLoader label="Preparing sign up…" />}>
      <SignUpForm />
    </Suspense>
  );
}
