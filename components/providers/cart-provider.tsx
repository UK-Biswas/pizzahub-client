"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { toast } from "sonner";
import type { MenuItem } from "@/lib/types";

const STORAGE_KEY = "pizzahub-cart-v1";
const MAX_QUANTITY = 20;

export type CartItem = {
  id: string;
  itemName: string;
  price: number;
  image: string | null;
  vendorName: string;
  quantity: number;
};

type CartContextValue = {
  items: CartItem[];
  hydrated: boolean;
  count: number;
  subtotal: number;
  addItem: (item: MenuItem, quantity?: number) => void;
  updateQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

function normalizeCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((entry) => {
    if (!entry || typeof entry !== "object") return [];
    const value = entry as Record<string, unknown>;

    const id = typeof value.id === "string" ? value.id : null;
    const itemName = typeof value.itemName === "string" ? value.itemName : null;
    const price = Number(value.price);
    const quantity = Number(value.quantity);

    if (!id || !itemName || !Number.isFinite(price) || !Number.isFinite(quantity)) {
      return [];
    }

    return [
      {
        id,
        itemName,
        price,
        image: typeof value.image === "string" ? value.image : null,
        vendorName: typeof value.vendorName === "string" ? value.vendorName : "Local kitchen",
        quantity: Math.min(MAX_QUANTITY, Math.max(1, Math.round(quantity))),
      },
    ];
  });
}

function clampQuantity(quantity: number) {
  return Math.min(MAX_QUANTITY, Math.max(1, Math.round(quantity)));
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) setItems(normalizeCart(JSON.parse(stored)));
    } catch {
      // A corrupt or unavailable storage entry should not break the page.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or privacy-mode failures.
    }
  }, [items, hydrated]);

  const addItem = useCallback((item: MenuItem, quantity = 1) => {
    const amount = clampQuantity(quantity);
    const image = item.image ?? item.images?.[0] ?? null;
    const vendorName =
      item.vendor?.businessName || item.vendor?.name || "Local kitchen";

    setItems((current) => {
      const existing = current.find((entry) => entry.id === item.id);
      if (existing) {
        return current.map((entry) =>
          entry.id === item.id
            ? { ...entry, quantity: clampQuantity(entry.quantity + amount) }
            : entry,
        );
      }

      return [
        ...current,
        {
          id: item.id,
          itemName: item.itemName,
          price: item.price,
          image,
          vendorName,
          quantity: amount,
        },
      ];
    });

    toast.success(
      amount > 1
        ? `${amount} × ${item.itemName} added to your cart.`
        : `${item.itemName} added to your cart.`,
    );
  }, []);

  const updateQuantity = useCallback((id: string, quantity: number) => {
    setItems((current) =>
      current.map((entry) =>
        entry.id === id
          ? { ...entry, quantity: clampQuantity(quantity) }
          : entry,
      ),
    );
  }, []);

  const removeItem = useCallback((id: string) => {
    setItems((current) => current.filter((entry) => entry.id !== id));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    toast.success("Cart cleared.");
  }, []);

  const value = useMemo<CartContextValue>(() => {
    const count = items.reduce((total, entry) => total + entry.quantity, 0);
    const subtotal = items.reduce(
      (total, entry) => total + entry.price * entry.quantity,
      0,
    );

    return {
      items,
      hydrated,
      count,
      subtotal,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    };
  }, [items, hydrated, addItem, updateQuantity, removeItem, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider.");
  }
  return context;
}
