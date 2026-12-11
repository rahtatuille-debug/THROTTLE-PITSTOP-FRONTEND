import "server-only";
import catalogue from "@/data/axor-catalogue.json";
import { getProducts as getApiProducts, getProduct as getApiProduct, getCategories as getApiCategories } from "@/lib/api";

const helmets = { id: "axor-helmets", slug: "helmets", name: "Helmets" };
const products = catalogue.products.map((entry) => ({
  ...entry,
  catalogue_only: true,
  category: helmets,
  // No price, quantity or purchasable availability is inferred from Axor's shop.
  price: null,
  stock: null,
  in_stock: null,
  primary_image: entry.colourways.flatMap((colour) => colour.images)[0]?.url || null,
}));

export async function getProducts(params = {}) {
  const category = params.category__slug;
  const local = !category || category === helmets.slug ? products : [];
  let remote;
  try {
    remote = await getApiProducts(params);
  } catch (error) {
    if (!local.length) throw error;
    remote = { results: [], count: 0 };
  }
  const results = [...local, ...(remote.results || [])];
  const limit = Number(params.page_size);
  return { ...remote, count: local.length + (remote.count ?? remote.results?.length ?? 0), results: limit > 0 ? results.slice(0, limit) : results };
}

export async function getProduct(slug) {
  return products.find((product) => product.slug === slug) || getApiProduct(slug);
}

export async function getCategories() {
  try {
    const data = await getApiCategories();
    const results = data.results || data;
    return results.some((category) => category.slug === helmets.slug) ? results : [helmets, ...results];
  } catch {
    return [helmets];
  }
}
