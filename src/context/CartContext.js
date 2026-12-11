"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);

export function cartLineKey(item) {
  return item.variantId ? `${item.productId}:${item.variantId}` : String(item.productId);
}

const STORAGE_KEY = "throttle-pitstop-cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate from localStorage on mount. Guarded because this runs in a
  // Next.js App Router tree where the provider first renders on the
  // server (no window) before hydrating on the client.
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setItems(JSON.parse(stored));
      }
    } catch (err) {
      // Corrupt or inaccessible localStorage shouldn't crash the app -
      // just start with an empty cart.
    }
    setHydrated(true);
  }, []);

  // Persist on every change, once hydration has happened (so we don't
  // immediately overwrite stored data with the initial empty state).
  useEffect(() => {
    if (typeof window === "undefined" || !hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      // Ignore quota/access errors - cart still works for this session.
    }
  }, [items, hydrated]);

  function addItem(product, quantity = 1, variant) {
    const line = {
      productId: product.id,
      variantId: variant?.id,
      options: [variant?.size, variant?.colour].filter(Boolean).join(" / "),
      slug: product.slug,
      name: product.name,
      price: variant?.price ?? product.price,
      maxStock: variant?.stock ?? product.stock,
      primaryImage: product.primary_image ?? product.images?.[0]?.image ?? null,
      quantity,
    };
    const key = cartLineKey(line);
    setItems((previous) => {
      const existing = previous.find((item) => cartLineKey(item) === key);
      const updated = {
        ...line,
        quantity: Math.min(quantity + (existing?.quantity ?? 0), line.maxStock ?? 999, 999),
      };
      return existing
        ? previous.map((item) => cartLineKey(item) === key ? updated : item)
        : [...previous, updated];
    });
  }

  function removeItem(key) {
    setItems((previous) => previous.filter((item) => cartLineKey(item) !== String(key)));
  }

  function updateQuantity(key, quantity) {
    if (quantity <= 0) {
      removeItem(key);
      return;
    }
    setItems((previous) => previous.map((item) =>
      cartLineKey(item) === String(key)
        ? { ...item, quantity: Math.min(quantity, item.maxStock ?? 999, 999) }
        : item
    ));
  }

  function clearCart() {
    setItems([]);
  }

  const itemCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = {
    items,
    hydrated,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    itemCount,
    subtotal,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
