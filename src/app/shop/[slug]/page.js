import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct } from "@/lib/api";
import AddToCartButton from "@/components/AddToCartButton";
import ProductGallery from "@/components/ProductGallery";
import SupportLinks from "@/components/SupportLinks";

export async function generateMetadata({ params }) {
  try {
    const product = await getProduct(params.slug);
    return { title: product.name, description: product.description || undefined };
  } catch {
    return { title: "Product" };
  }
}

export default async function ProductPage({ params }) {
  let product;
  try {
    product = await getProduct(params.slug);
  } catch (error) {
    if (error.status === 404) notFound();
    return <div className="site-container section-space"><h1 className="text-h2">Product unavailable</h1><Link className="text-link" href="/shop">Back to the shop</Link></div>;
  }

  return (
    <section className="site-container pb-28 pt-4 sm:pb-20 sm:pt-8">
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-x-3 text-small text-grey-secondary">
        <Link href="/shop" className="text-link">Shop</Link>
        {product.category && <>
          <span aria-hidden="true">/</span>
          <Link href={`/shop?category__slug=${encodeURIComponent(product.category.slug)}`} className="text-link">{product.category.name}</Link>
        </>}
      </nav>
      <div className="grid items-start gap-7 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
        <ProductGallery photos={product.images || []} name={product.name} />
        <div>
          <h1 className="text-h1 text-brand-orange">{product.name}</h1>
          <AddToCartButton product={product} />
          {product.description && <p className="mt-7 whitespace-pre-line border-t border-grey-700 pt-6 text-grey-secondary">{product.description}</p>}
          <div className="mt-6 hidden flex-wrap gap-2 sm:flex"><SupportLinks /></div>
        </div>
      </div>
    </section>
  );
}
