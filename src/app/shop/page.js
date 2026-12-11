import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import PageHero from "@/components/PageHero";
import ShopFilters from "@/components/ShopFilters";
import { getProducts, getCategories } from "@/lib/api";

export const metadata = { title: "Shop" };

export default async function ShopPage({ searchParams }) {
  const filter = searchParams?.category__slug || searchParams?.category;
  const category = typeof filter === "string" ? filter : null;
  const page = Number(searchParams?.page) || 1;
  const params = category ? { category__slug: category, page } : { page };
  const [catalogue, categoryData] = await Promise.all([
    getProducts(params).catch(() => null),
    getCategories().catch(() => null),
  ]);
  const products = catalogue?.results || [];
  const categories = categoryData?.results || categoryData || [];
  const pageHref = (number) => `/shop?${new URLSearchParams({ ...params, page: number })}`;

  return (
    <>
      <PageHero title="Shop motorcycle gear" />
      <ShopFilters categories={categories} active={category} count={catalogue?.count ?? products.length} />
      <section className="site-container section-space">
        {!catalogue ? (
          <p role="status">The catalogue is temporarily unavailable. <Link href="/shop" className="text-link">Try again</Link></p>
        ) : products.length ? (
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div>
            <h2 className="text-h3">No products in this category</h2>
            <Link href="/shop" className="text-link mt-3">Browse all gear</Link>
          </div>
        )}
        {(catalogue?.previous || catalogue?.next) && (
          <nav className="mt-12 flex items-center gap-4" aria-label="Catalogue pages">
            {catalogue.previous && <Link href={pageHref(page - 1)} className="btn-ghost-dark">Previous</Link>}
            <span className="text-small tabular-nums">Page {page}</span>
            {catalogue.next && <Link href={pageHref(page + 1)} className="btn-ghost-dark">Next</Link>}
          </nav>
        )}
      </section>
    </>
  );
}
