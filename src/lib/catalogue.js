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
  const limit = Number(params.page_size) || 100;
  const remote = await getApiProducts({ ...params, page_size: limit });
  if (remote.managed_catalogue) {
    const results = [...remote.results];
    let page = 1;
    let next = remote.next;
    while (!params.page_size && next) {
      const batch = await getApiProducts({ ...params, page_size: limit, page: ++page });
      results.push(...batch.results);
      next = batch.next;
    }
    return { ...remote, results, next };
  }

  // Compatibility with the previous API during the rolling deployment.
  const local = !params.category__slug || params.category__slug === helmets.slug ? products : [];
  const results = [...local, ...remote.results];
  return { ...remote, results: params.page_size ? results.slice(0, limit) : results };
}

export async function getProduct(slug) {
  try {
    const { helmet, ...product } = await getApiProduct(slug);
    return { ...helmet, ...product };
  } catch (error) {
    const legacy = products.find((product) => product.slug === slug);
    if (error.status !== 404 || !legacy) throw error;
    const api = await getApiProducts({ page_size: 1 });
    if (api.managed_catalogue) throw error;
    return legacy;
  }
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
