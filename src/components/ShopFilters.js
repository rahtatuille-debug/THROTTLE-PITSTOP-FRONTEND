"use client";

import Link from "next/link";
import { useState } from "react";
import Dialog from "@/components/Dialog";

function FilterLinks({ categories, active, onSelect }) {
  return [{ slug: null, name: "All gear" }, ...categories].map(({ slug, name }) => (
    <Link
      key={slug || "all"}
      href={slug ? `/shop?category__slug=${encodeURIComponent(slug)}` : "/shop"}
      onClick={onSelect}
      aria-current={(slug || null) === active ? "page" : undefined}
      className={`inline-flex min-h-11 items-center border px-3 text-small font-semibold ${(slug || null) === active ? "border-throttle-ink bg-throttle-ink text-white" : "border-throttle-line hover:border-throttle-ink"}`}
    >
      {name}
    </Link>
  ));
}

export default function ShopFilters({ categories, active, count }) {
  const [open, setOpen] = useState(false);
  const category = categories.find(({ slug }) => slug === active);
  return (
    <div className="sticky top-16 z-20 border-b border-throttle-line bg-white sm:top-20">
      <div className="site-container flex min-h-16 items-center justify-between gap-4 py-2">
        <button type="button" className="btn-ghost-dark lg:hidden" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
          Filter{category ? ` · ${category.name}` : ""}
        </button>
        <nav aria-label="Filter by category" className="hidden flex-wrap gap-2 lg:flex">
          <FilterLinks categories={categories} active={active} />
        </nav>
        <p className="shrink-0 text-small tabular-nums text-throttle-grey">{count} {count === 1 ? "product" : "products"}</p>
      </div>
      <Dialog open={open} onClose={() => setOpen(false)} title="Filter by category" className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto bg-white text-throttle-ink">
        <nav aria-label="Categories" className="grid gap-2 p-5">
          <FilterLinks categories={categories} active={active} onSelect={() => setOpen(false)} />
        </nav>
      </Dialog>
    </div>
  );
}
