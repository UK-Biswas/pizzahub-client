"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ImagePlus, Link2, Loader2, Save, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiFetch, uploadImage } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";
import type { MenuItem } from "@/lib/types";
import { cn } from "@/lib/utils";

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-background px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40";

export function MenuItemForm({ item }: { item?: MenuItem }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [itemName, setItemName] = useState(item?.itemName ?? "");
  const [category, setCategory] = useState(item?.category ?? CATEGORIES[0]);
  const [description, setDescription] = useState(item?.description ?? "");
  const [price, setPrice] = useState(item ? String(item.price) : "");
  const [location, setLocation] = useState(item?.location ?? "");
  const [images, setImages] = useState<string[]>(item?.images ?? []);
  const [imageUrlDraft, setImageUrlDraft] = useState("");
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!item) return;
    setItemName(item.itemName);
    setCategory(item.category);
    setDescription(item.description);
    setPrice(String(item.price));
    setLocation(item.location);
    setImages(item.images ?? []);
  }, [item]);

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return;

    const remaining = 5 - images.length;
    if (remaining <= 0) {
      toast.error("A menu item can have at most 5 images.");
      return;
    }

    const selected = Array.from(files).slice(0, remaining);
    setUploading(true);

    for (const file of selected) {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not an image file.`);
        continue;
      }
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is larger than 5 MB.`);
        continue;
      }

      try {
        const { url } = await uploadImage(file);
        setImages((current) => (current.includes(url) ? current : [...current, url].slice(0, 5)));
      } catch (error) {
        toast.error(error instanceof Error ? error.message : `Could not upload ${file.name}.`);
      }
    }

    setUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function addImageUrl() {
    const url = imageUrlDraft.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      toast.error("Image URLs must start with http:// or https://");
      return;
    }
    if (images.includes(url)) {
      toast.info("That image is already attached.");
      return;
    }
    if (images.length >= 5) {
      toast.error("A menu item can have at most 5 images.");
      return;
    }
    setImages((current) => [...current, url]);
    setImageUrlDraft("");
  }

  function validate() {
    if (itemName.trim().length < 2) return "Please enter an item name.";
    if (description.trim().length < 10) return "Please write at least 10 characters of description.";
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) return "Please enter a valid price.";
    if (location.trim().length < 2) return "Please enter the kitchen location.";
    if (images.length === 0) return "Please upload at least one image.";
    return null;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const validationError = validate();
    if (validationError) {
      toast.error(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const body = {
        itemName: itemName.trim(),
        category,
        description: description.trim(),
        price: Number(price),
        location: location.trim(),
        images,
      };

      const { message } = item
        ? await apiFetch<{ message: string }>(`/api/vendor/menu/${item.id}`, {
            method: "PATCH",
            body,
          })
        : await apiFetch<{ message: string }>("/api/vendor/menu", { method: "POST", body });

      toast.success(message);
      router.push("/dashboard/vendor/menu");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save this menu item.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
      <div className="space-y-5 rounded-2xl border border-border/80 bg-card p-5 sm:p-6">
        <div className="space-y-1.5">
          <Label htmlFor="itemName">Item name</Label>
          <Input
            id="itemName"
            value={itemName}
            onChange={(event) => setItemName(event.target.value)}
            placeholder="Margherita Classica"
            className="h-10"
            maxLength={100}
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="category">Category</Label>
            <select
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className={selectClass}
            >
              {CATEGORIES.map((entry) => (
                <option key={entry} value={entry}>
                  {entry}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="price">Price (USD)</Label>
            <Input
              id="price"
              type="number"
              min="0.5"
              step="0.01"
              value={price}
              onChange={(event) => setPrice(event.target.value)}
              placeholder="12.99"
              className="h-10"
              required
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="location">Kitchen location</Label>
          <Input
            id="location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Downtown, Dhaka"
            className="h-10"
            maxLength={120}
            required
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="description">Description</Label>
            <span className="text-xs text-muted-foreground">{description.length}/1500</span>
          </div>
          <Textarea
            id="description"
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="San Marzano tomato sauce, fresh mozzarella, basil leaves and extra virgin olive oil."
            rows={5}
            maxLength={1500}
            required
          />
        </div>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <Label>Images</Label>
            <span className="text-xs text-muted-foreground">{images.length}/5</span>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {images.map((image, index) => (
              <div
                key={image}
                className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-border bg-muted"
              >
                <Image
                  src={image}
                  alt={`Menu item image ${index + 1}`}
                  fill
                  sizes="200px"
                  className="object-cover"
                />
                {index === 0 ? (
                  <span className="absolute bottom-2 left-2 rounded-full bg-primary px-2 py-0.5 text-[0.6rem] font-semibold text-primary-foreground">
                    Cover
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => setImages((current) => current.filter((entry) => entry !== image))}
                  className="absolute top-2 right-2 flex size-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow transition-colors hover:bg-destructive hover:text-white"
                  aria-label={`Remove image ${index + 1}`}
                >
                  <X className="size-3.5" />
                </button>
              </div>
            ))}

            {images.length < 5 ? (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className={cn(
                  "flex aspect-[4/3] flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-border bg-muted/30 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary",
                  uploading && "opacity-60",
                )}
              >
                {uploading ? (
                  <Loader2 className="size-5 animate-spin" />
                ) : (
                  <ImagePlus className="size-5" />
                )}
                {uploading ? "Uploading…" : "Upload image"}
              </button>
            ) : null}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(event) => handleFiles(event.target.files)}
          />

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Link2 className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={imageUrlDraft}
                onChange={(event) => setImageUrlDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addImageUrl();
                  }
                }}
                placeholder="Or paste an image URL"
                className="h-9 pl-9"
              />
            </div>
            <Button type="button" variant="outline" size="sm" onClick={addImageUrl}>
              Add URL
            </Button>
          </div>
          <p className="text-[0.7rem] text-muted-foreground">
            The first image becomes the cover. JPG, PNG or WebP up to 5 MB each.
          </p>
        </div>
      </div>

      <div className="space-y-5">
        <div className="rounded-2xl border border-border/80 bg-card p-5">
          <h2 className="text-sm font-semibold">Before you publish</h2>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted-foreground">
            <li>• New items are sent to the admin team for approval.</li>
            <li>• Approved items appear on the public menu instantly.</li>
            <li>• Editing a rejected item puts it back in the review queue.</li>
            <li>• The Free plan allows 3 active items at a time.</li>
          </ul>
        </div>

        <div className="flex flex-col gap-2">
          <Button type="submit" className="h-10 w-full" disabled={submitting}>
            {submitting ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            {submitting
              ? "Saving…"
              : item
                ? "Save changes"
                : "Submit for approval"}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-10 w-full"
            onClick={() => router.push("/dashboard/vendor/menu")}
            disabled={submitting}
          >
            Cancel
          </Button>
        </div>
      </div>
    </form>
  );
}
