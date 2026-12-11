"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, Save, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/dashboard/page-header";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/components/providers/auth-provider";
import { apiFetch, uploadImage } from "@/lib/api";
import { formatDate, initials } from "@/lib/format";
import type { User } from "@/lib/types";

export function ProfileSettings() {
  const { user, refresh } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name ?? "");
    setBusinessName(user.businessName ?? "");
    setImage(user.image ?? null);
  }, [user]);

  if (!user) return null;

  async function handleImage(file: File | null) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Images must be smaller than 5 MB.");
      return;
    }

    setUploading(true);
    try {
      const { url } = await uploadImage(file);
      setImage(url);
      toast.success("Image uploaded. Save your profile to apply it.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (name.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }
    if (user?.role === "vendor" && businessName.trim().length > 0 && businessName.trim().length < 2) {
      toast.error("Business name must be at least 2 characters.");
      return;
    }

    setSaving(true);
    try {
      const body: Record<string, unknown> = { name: name.trim(), image: image ?? null };
      if (user?.role === "vendor") body.businessName = businessName.trim() || null;

      const { message } = await apiFetch<{ message: string; user: User }>("/api/me", {
        method: "PATCH",
        body,
      });
      await refresh();
      toast.success(message);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  const isPremiumVendor = user.role === "vendor" && user.subscriptionPlan === "premium";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Account"
        title="Profile settings"
        description="Keep your personal details up to date. Your email and role are managed by PizzaHub."
      />

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-6 rounded-2xl border border-border/80 bg-card p-5 sm:p-6">
          <div>
            <h2 className="text-base font-semibold">Personal information</h2>
            <p className="text-xs text-muted-foreground">
              This is how you appear across PizzaHub.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <Avatar className="size-20">
              {image ? <AvatarImage src={image} alt={name || user.name} /> : null}
              <AvatarFallback className="bg-primary text-xl font-semibold text-primary-foreground">
                {initials(name || user.name)}
              </AvatarFallback>
            </Avatar>

            <div className="flex flex-wrap gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(event) => handleImage(event.target.files?.[0] ?? null)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
              >
                {uploading ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ImagePlus className="size-4" />
                )}
                {uploading ? "Uploading…" : "Change photo"}
              </Button>
              {image ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setImage(null)}
                  disabled={uploading}
                >
                  Remove
                </Button>
              ) : null}
            </div>
          </div>

          <Separator />

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">Full name</Label>
              <Input
                id="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="h-10"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email">Email address</Label>
              <Input id="email" value={user.email} className="h-10" disabled />
              <p className="text-[0.7rem] text-muted-foreground">
                Contact support to change your email.
              </p>
            </div>

            {user.role === "vendor" ? (
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="businessName">Restaurant / business name</Label>
                <Input
                  id="businessName"
                  value={businessName}
                  onChange={(event) => setBusinessName(event.target.value)}
                  placeholder="Napoli Slice House"
                  className="h-10"
                />
              </div>
            ) : null}
          </div>

          <div className="flex justify-end">
            <Button type="submit" className="h-10" disabled={saving}>
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
              {saving ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-border/80 bg-card p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <ShieldCheck className="size-4 text-primary" />
              Account details
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Role</dt>
                <dd>
                  <Badge variant="outline" className="capitalize">
                    {user.role}
                  </Badge>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-muted-foreground">Member since</dt>
                <dd className="font-medium">{formatDate(user.createdAt)}</dd>
              </div>
              {user.role === "vendor" ? (
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-muted-foreground">Plan</dt>
                  <dd>
                    {isPremiumVendor ? (
                      <Badge className="border-0 bg-accent text-accent-foreground">★ Premium</Badge>
                    ) : (
                      <Badge variant="outline">Free</Badge>
                    )}
                  </dd>
                </div>
              ) : null}
            </dl>
          </div>

          <div className="rounded-2xl border border-border/80 bg-muted/40 p-5">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <UserRound className="size-4 text-primary" />
              Your privacy matters
            </p>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              Your password is stored securely with Better Auth and never shared. Only the kitchens
              you order from see your delivery details.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
