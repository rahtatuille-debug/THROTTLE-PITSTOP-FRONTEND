"use client";

// Saved gear. Signed-in customers' wishlists live in their account; guests'
// hearts are kept in this browser and moved into the account when they sign
// in, so nothing is lost by saving first and signing up later.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { accountApi } from "@/lib/account";
import { useAuth } from "@/context/AuthContext";

const WishlistContext = createContext(null);
const GUEST_KEY = "throttle-wishlist";

function readGuest() {
  try {
    const ids = JSON.parse(window.localStorage.getItem(GUEST_KEY) || "[]");
    return Array.isArray(ids) ? ids.filter(Number.isInteger) : [];
  } catch (err) {
    return [];
  }
}

function writeGuest(ids) {
  try {
    window.localStorage.setItem(GUEST_KEY, JSON.stringify(ids));
  } catch (err) {
    // Private mode or full storage: hearts just won't persist.
  }
}

export function WishlistProvider({ children }) {
  const { status } = useAuth();
  const [ids, setIds] = useState(() => new Set());
  const [items, setItems] = useState(null); // full rows when signed in; null loading, undefined failed
  const merging = useRef(false);

  const load = useCallback(async () => {
    const rows = await accountApi("account/wishlist/");
    setItems(rows);
    setIds(new Set(rows.map((row) => row.product.id)));
    return rows;
  }, []);

  useEffect(() => {
    if (status === "signed-out") {
      setItems(null);
      setIds(new Set(readGuest()));
    }
    if (status !== "signed-in" || merging.current) return;
    merging.current = true;
    (async () => {
      const guest = readGuest();
      for (const id of guest) {
        try {
          await accountApi("account/wishlist/", { method: "POST", body: { product_id: id } });
        } catch (err) {
          // A product that's gone from the shop is just dropped.
        }
      }
      if (guest.length) writeGuest([]);
      try {
        await load();
      } catch (err) {
        setItems(undefined); // the saved-gear page offers a retry
      }
      merging.current = false;
    })();
  }, [status, load]);

  const toggle = useCallback(async (productId) => {
    const saved = ids.has(productId);
    const next = new Set(ids);
    if (saved) next.delete(productId);
    else next.add(productId);
    setIds(next); // optimistic

    if (status !== "signed-in") {
      writeGuest([...next]);
      return !saved;
    }
    try {
      if (saved) {
        await accountApi(`account/wishlist/${productId}/`, { method: "DELETE" });
        setItems((rows) => rows?.filter((row) => row.product.id !== productId) ?? rows);
      } else {
        const row = await accountApi("account/wishlist/", { method: "POST", body: { product_id: productId } });
        setItems((rows) => (rows ? [row, ...rows.filter((r) => r.product.id !== productId)] : rows));
      }
    } catch (err) {
      setIds(ids); // undo
      throw err;
    }
    return !saved;
  }, [ids, status]);

  const value = useMemo(() => ({
    has: (productId) => ids.has(productId),
    count: ids.size,
    items,
    toggle,
    async reload() {
      setItems(null);
      try {
        await load();
      } catch (err) {
        setItems(undefined);
      }
    },
    guest: status !== "signed-in",
  }), [ids, items, toggle, load, status]);

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error("useWishlist must be used within a WishlistProvider");
  return context;
}
