import assert from "node:assert/strict";
import fs from "node:fs";
const { metadata, products } = JSON.parse(fs.readFileSync(new URL("../src/data/axor-catalogue.json", import.meta.url), "utf8"));
assert.equal(products.length, metadata.named_helmet_listings);
assert.equal(new Set(products.map((p) => p.slug)).size, products.length);
let colours = 0;
let images = 0;
for (const product of products) {
  for (const field of ["brand", "model", "series_or_variant", "helmet_type", "shell_material", "weight", "safety_certification", "description"]) assert.ok(product[field], `${product.slug}: missing ${field}`);
  assert.equal(product.brand, "Axor");
  assert.equal(product.price, null);
  assert.equal(product.stock, null);
  assert.ok(product.official_product_url.startsWith("https://axorhelmets.com/products/"));
  assert.ok(product.available_sizes.length);
  assert.equal(new Set(product.colourways.map((c) => c.name)).size, product.colourways.length);
  for (const colour of product.colourways) {
    colours++;
    assert.equal(colour.price, null);
    assert.equal(colour.stock, null);
    assert.ok(colour.sizes.length);
    for (const image of colour.images) assert.equal(image.colourway, colour.name);
    const positions = colour.images.map((i) => i.position);
    assert.deepEqual(positions, [...positions].sort((a, b) => a - b));
  }
  const all = [...product.colourways.flatMap((c) => c.images), ...product.shared_images, ...product.unassigned_images];
  for (const image of all) {
    assert.equal(new URL(image.url).protocol, "https:");
    assert.equal(new URL(image.url).hostname, "axorhelmets.com");
    assert.ok(image.association);
  }
  images += all.length;
  assert.ok(!JSON.stringify(product).includes('"available":'), "Source stock availability must not leak into the catalogue");
}
assert.equal(colours, metadata.colourways);
assert.equal(images, metadata.gallery_and_technical_image_rows);
// Known source conflicts must not silently become asserted specs.
assert.equal(products.find((p) => p.official_product_url.endsWith("apex-carbon-dual-tone-helmet-with-revo-visor")).weight, "UNVERIFIED");
for (const handle of ["retro-jet-west-helmet-wp", "retro-jet-euro-globe"]) assert.equal(products.find((p) => p.official_product_url.endsWith(handle)).shell_material, "UNVERIFIED");
console.log(`Validated ${products.length} listings, ${colours} colourways and ${images} image references; price/stock empty throughout.`);
