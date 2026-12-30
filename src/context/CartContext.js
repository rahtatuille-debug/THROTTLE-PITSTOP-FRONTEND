"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

const CartContext = createContext(null);

const STORAGE_KEY = "throttle-pitstop-cart";

// One cart line per product + colour + size, so two sizes of the same helmet
// are separate lines.
export function lineKey(productId, colour = "", size = "") {
  return [productId, colour, size].join("|");
}

function withKey(item) {
  return item.key ? item : { ...item, key: lineKey(item.productId, item.colour, item.size) };
}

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
        setItems(JSON.parse(stored).map(withKey));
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

  // options: { colour, size, image } for helmets; nothing for other products.
  function addItem(product, quantity = 1, options = {}) {
    const colour = options.colour || "";
    const size = options.size || "";
    const key = lineKey(product.id, colour, size);
    setItems((prev) => {
      const existing = prev.find((item) => item.key === key);
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [
        ...prev,
        {
          key,
          productId: product.id,
          slug: product.slug,
          name: product.name,
          price: product.price,
          colour,
          size,
          primaryImage: options.image ?? product.primary_image ?? product.primaryImage ?? null,
          quantity,
        },
      ];
    });
  }

  function removeItem(key) {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }

  function updateQuantity(key, quantity) {
    if (quantity <= 0) {
      removeItem(key);
      return;
    }
    setItems((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity } : item))
    );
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
