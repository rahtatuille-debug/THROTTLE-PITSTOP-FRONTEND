"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatKES } from "@/lib/format";
import Dialog from "@/components/Dialog";
import CartItems from "@/components/CartItems";

export default function CartDrawer({ open, onClose }) {
  const { items, subtotal, hydrated } = useCart();
  return (
    <Dialog open={open} onClose={onClose} title="Cart" className="fixed inset-y-0 right-0 left-auto m-0 h-[100dvh] w-full max-w-md bg-white">
      <div className="flex-1 overflow-y-auto px-5 sm:px-7">
        {!hydrated ? <p className="py-6" role="status">Loading cart…</p>
          : items.length ? <CartItems onNavigate={onClose} />
            : <div className="py-8"><p>Your cart is empty.</p><Link href="/shop" onClick={onClose} className="text-link mt-3">Browse the shop</Link></div>}
      </div>
      {items.length > 0 && (
        <div className="border-t border-throttle-line px-5 py-5 sm:px-7">
          <p className="flex justify-between gap-3"><span>Subtotal</span><span className="price">{formatKES(subtotal)}</span></p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link href="/cart" onClick={onClose} className="btn-ghost-dark flex-1">View cart</Link>
            <Link href="/checkout" onClick={onClose} className="btn-primary flex-1">Checkout</Link>
          </div>
        </div>
      )}
    </Dialog>
  );
}
