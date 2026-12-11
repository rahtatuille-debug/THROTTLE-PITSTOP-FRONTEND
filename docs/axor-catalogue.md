# Axor helmet catalogue — 11 December 2026

69 current named helmet listings, grouped into 15 model families, with 173 current colour options. These are 69 official product-page entries, not 69 distinct shell designs. The catalogue contains 1,527 gallery images and 199 shared technical-section images: 1,726 references / 1,579 unique URLs. All 173 colour options have at least one explicitly associated image.

## Files

- `axor-catalogue.json`: full hierarchical catalogue with original descriptions, specifications, colour-specific sizes/images, source URLs, notes and supplementary images.
- `models.csv`: one row per named helmet listing; original two-sentence descriptions and specifications.
- `colourways.csv`: one row per product/colour option; sizes are the options listed by Axor, not shop stock quantities.
- `images.csv`: one URL per row, ordered by product and official gallery position, followed by shared technical imagery. The colourway, source label and association basis are retained. Sort by product_id and order to reproduce the source order.
- `verification-issues.csv`: all missing/conflicting fields and uncertain image associations.
- `source-fetch-log.jsonl`: source URLs, response codes and timestamps for the collection/product audit.

Price and stock columns are empty in CSV; the JSON equivalent is null. Axor retail prices, source stock levels and source availability flags are not imported. No prices are invented.

## Scope and method

Used Axor's official Indian/global-facing store, https://axorhelmets.com. Checked its current navigation, full-face collection (all four pages), open-face collection (both pages), off-road, women's, licensed-graphic and model-family collections. Reconciled the complete public product feed (193 products of all types, empty second page) with the product sitemap. Every one of the 69 helmet entries is represented in a current collection. Excluded helmet spares, clothing/accessories and miniature display helmets. There were no current modular helmet listings in this snapshot.

Robots rules and terms were read first. Requests were sequential, cached and spaced at least two seconds apart. No retailer sources were used. Descriptions were written afresh; technical fields were checked against the individual product body and technical sections, excluding generic FAQs. Certification strings report Axor's claims, not an independent homologation inspection. Out-of-stock status on Axor was not treated as discontinuation, since these are the stockist's listings.

Images retain official full-size gallery URLs rather than thumbnails. Matching uses official colour alt labels or an explicit variant featured-image association; no colour is inferred from a filename or gallery position. Gallery order is preserved; front/side/back labels remain UNVERIFIED where Axor does not label them. Shared size charts and feature diagrams are not represented as colour-specific photographs. Videos are retained separately in JSON where the source provides them; they are not counted as images. Rights to use the imagery rely on the stockist authorization stated by Throttle Pitstop.

## Source gaps and referenced products not imported

- [Striker Icon](https://axorhelmets.com/products/striker-icon-helmet): still referenced by the open-face/Retro Jet collections, but the product page returns 404 and is absent from the current product feed/sitemap. Current status, specs and images UNVERIFIED; not imported.
- Rage, Striker, xBhp, Che and Alberto collection URLs remain in the official collection sitemap but contain no current product listings. These references do not establish a current sellable model, so none were invented/imported.
- Naruto, DC, Legendary and Bicycle helmet collections likewise contained no current product listings. Marvel has five current listings, all collected. No discontinued products were deliberately included.
- Brutale Kryptic's gallery still labels nine images BLACK YELLOW, but BLACK YELLOW is not a current colour option. Saber Single Colors likewise has nine Dull Black images without that current colour option. Their current availability is UNVERIFIED; images are retained separately and those colours are not presented as current selectable variants.
- Four additional gallery images lack colour labels/variant associations: Street Captain America, X-Cross Orbit, Apex Venomous and Apex Hex-2. Their URLs are retained with colourway UNVERIFIED. In total, 22 gallery images are unassigned; none were discarded.

## Missing or conflicting specifications

- [Axor Apex Carbon Dual Tone Helmet With Revo Visor](https://axorhelmets.com/products/apex-carbon-dual-tone-helmet-with-revo-visor): weight.
- [Axor Retro Jet Geometric Open Face Helmet](https://axorhelmets.com/products/retro-jet-geometric-open-face-helmet): shell material.
- [Axor Retro Jet Autumn Open Face Helmet](https://axorhelmets.com/products/retro-jet-autumn-open-face-helmet): shell material.
- [Axor Retro Jet Flyy Open Face Helmet](https://axorhelmets.com/products/retro-jet-flyy-open-face-helmet): shell material.
- [Axor Retro Jet Bygone Open Face Helmet](https://axorhelmets.com/products/retro-jet-bygone-open-face-helmet): shell material.
- [Axor Kylo Bean Helmet](https://axorhelmets.com/products/axor-kylo-bean-helmet): weight, safety certification.
- [Axor Kylo Bliss Helmet](https://axorhelmets.com/products/axor-kylo-bliss-helmet): weight.
- [Axor Kylo Ray Helmet](https://axorhelmets.com/products/axor-kylo-ray-helmet): weight.
- [Axor Kylo Solid Helmet](https://axorhelmets.com/products/axor-kylo-solid-helmet): shell material, weight.
- [Axor X Altor Apex Venomous Smart Bluetooth Helmet](https://axorhelmets.com/products/axor-x-altor-apex-venomous-smart-bluetooth-helmet): shell material, weight, safety certification.
- [Axor Retro Jet West Helmet with Peak](https://axorhelmets.com/products/retro-jet-west-helmet-wp): shell material.
- [Axor X Altor  Apex Smart Bluetooth Helmet](https://axorhelmets.com/products/apex-smart-bluetooth-helmet): shell material, weight, safety certification.
- [Axor Retro Jet Euro Globe Helmet](https://axorhelmets.com/products/retro-jet-euro-globe): shell material.

Carbon Dual Tone's body says 1550 ± 50 g while its technical section says 1525 ± 50 g. Retro Jet West and Euro Globe each describe both ABS and fibreglass shells. Sportz S13 and C13 describe both quick-release straps and double D-rings; retention is UNVERIFIED. These conflicts are exposed rather than resolved by assumption. Individual certification version/standard numbers remain UNVERIFIED where only ECE, DOT or ISI is stated. See verification-issues.csv for every product-level note.

## Storefront integration

The frontend includes the catalogue as a versioned server-only data source, merged with the existing Django product list. The home page features four Axor entries; Helmets exposes all 69, alongside existing backend helmets. Each entry has its own product page, colour selector, gallery, sizes, specifications, source link and enquiry button. Prices and quantities remain null, no zero-price orders are possible through these entries, and existing priced products retain their current cart/checkout behaviour.

These are storefront catalogue products, NOT records inserted into the production Django database. The existing backend requires a numeric price/stock and has a read-only product API; no admin/database access was available for a production import. The JSON/CSV files are the complete import handoff. Enabling purchases requires actual local prices, size/colour stock quantities and a backend import/management path; this work does not manufacture those values. Deployment is to the existing review branch, with main unchanged.

Validation: catalogue invariants check all 69 unique routes, 173 colourways, image associations and null commercial fields. ESLint and the Next.js production build passed. Browser checks verified all 69 product routes, category filtering, a working official image, colour/image switching, 390px overflow, four homepage items, enquiry-only controls and an existing priced product's add-to-bag control. The research verifies URL provenance; it does not claim every image URL was individually fetched for uptime.

## Complete current range

| Family | Named listings | Colourways |
|---|---:|---:|
| Agera | 4 | 7 |
| Apex | 16 | 45 |
| Apex Carbon | 3 | 5 |
| Apex Smart Bluetooth | 2 | 4 |
| Brutale | 6 | 19 |
| Hunter | 5 | 15 |
| Kylo | 4 | 6 |
| MX Carbon | 1 | 1 |
| Retro Jet | 12 | 29 |
| Retro Jet Carbon | 3 | 3 |
| Retro Moto-X | 1 | 5 |
| Saber | 2 | 3 |
| Street | 2 | 4 |
| X-Cross | 2 | 9 |
| X-Cross Dual Visor | 6 | 18 |

### Agera

- [Axor Agera Starry Full Face Helmet With Spoiler](https://axorhelmets.com/products/axor-agera-starry-full-face-helmet-with-spoiler) — White Red.
- [Axor Agera Full Face Helmet With Spoiler](https://axorhelmets.com/products/axor-agera-full-face-helmet-with-spoiler) — Black, Dull Black, Nardo Grey, White.
- [Axor Agera Raiz Full Face Helmet With Spoiler](https://axorhelmets.com/products/axor-agera-raiz-full-face-helmet-with-spoiler) — Black Grey.
- [Axor Agera Rush Full Face Helmet With Spoiler](https://axorhelmets.com/products/axor-agera-rush-full-face-helmet-with-spoiler) — White Red.

### Apex

- [Apex Scratch Helmet With Spoiler](https://axorhelmets.com/products/apex-scratch-helmet-with-spoiler) — BLACK RED, BLACK COPPER, BLACK NEON BLUE, DULL BLACK COPPER.
- [Axor Apex Marvel Spider Man Edition Full-Face Helmet With Spoiler](https://axorhelmets.com/products/apex-marvel-spider-man-helmet-with-spoiler) — BLACK WHITE, DULL BLACK WHITE.
- [Apex Infinity Helmet](https://axorhelmets.com/products/apex-infinity-helmet) — BLACK GOLD.
- [Apex Ascetic Helmet](https://axorhelmets.com/products/apex-ascetic-helmet) — RED GREY, DULL RED GREY, STONE BLACK GREY, DULL STONE BLACK GREY.
- [Apex Marvel Black Panther Helmet](https://axorhelmets.com/products/apex-marvel-black-panther-helmet) — BLACK GOLD, BLACK PURPLE.
- [Apex Prism Helmet](https://axorhelmets.com/products/apex-prism-helmet) — WHITE BLUE.
- [Apex Marvel Deadpool Helmet](https://axorhelmets.com/products/apex-marvel-deadpool-helmet) — RED BLACK, DULL RED BLACK.
- [Apex Solid Color Helmet](https://axorhelmets.com/products/apex-solid-color-helmet) — WHITE, BLACK, DULL BLACK.
- [Apex Streak Helmet](https://axorhelmets.com/products/apex-streak-helmet) — BLACK BLUE, DULL BLACK BLUE, BLACK RED, DULL BLACK RED, BLACK ORANGE, DULL BLACK ORANGE.
- [Apex Trance Helmet](https://axorhelmets.com/products/apex-trance-helmet) — Black Gold.
- [Apex Marvel Venom Helmet](https://axorhelmets.com/products/apex-marvel-venom-helmet) — Black Red, Dull Black Red.
- [Apex Turbine Helmet](https://axorhelmets.com/products/apex-turbine-helmet) — Hex Blue Red.
- [Apex Vivid Helmet](https://axorhelmets.com/products/apex-vivid-helmet) — Dull Black Neon Yellow, Black Neon Yellow.
- [Apex Venomous Helmet](https://axorhelmets.com/products/apex-venomous-helmet) — Black Grey, Black Blue, Dull Black Grey, Dull Black Blue.
- [Apex Hunter Helmet](https://axorhelmets.com/products/apex-hunter-helmet) — BLACK NEON BLUE, BLACK GREY, BLACK RED, DULL BLACK RED.
- [Apex Hex-2 Helmet](https://axorhelmets.com/products/apex-hex2-helmet) — Cool Grey Red, Dull Cool Grey Red, Hex Blue Red, Neon Yellow Blue, White Red, White Blue.

### Apex Carbon

- [Apex Carbon Dual Tone Helmet With Revo Visor](https://axorhelmets.com/products/apex-carbon-dual-tone-helmet-with-revo-visor) — GLOSS CARBON RED, GLOSS CARBON GREEN, GLOSS CARBON BLUE.
- [Apex Gloss Carbon Helmet](https://axorhelmets.com/products/apex-gloss-carbon-helmet) — Gloss Carbon.
- [Apex Forged Carbon Helmet](https://axorhelmets.com/products/apex-forged-carbon-helmet) — Gloss Carbon Black.

### Apex Smart Bluetooth

- [Axor X Altor Apex Venomous Smart Bluetooth Helmet](https://axorhelmets.com/products/axor-x-altor-apex-venomous-smart-bluetooth-helmet) — BLACK GREY, BLACK BLUE.
- [Axor X Altor  Apex Smart Bluetooth Helmet](https://axorhelmets.com/products/apex-smart-bluetooth-helmet) — BLACK, DULL BLACK.

### Brutale

- [Axor Brutale Fighter Full Face Helmet with Dual Spoilers](https://axorhelmets.com/products/axor-brutale-fighter-full-face-helmet-with-dual-spoilers) — BLACK MULTI.
- [Axor Brutale Airwaves Full Face Helmet with Dual Spoilers](https://axorhelmets.com/products/brutale-airwaves-dual-spoiler-helmet) — BLACK RED, WHITE ORANGE, DULL BLACK RED.
- [Brutale Corsa Dual Spoiler Helmet](https://axorhelmets.com/products/brutale-corsa-dual-spoiler-helmet) — ATHENA GREY RED, WHITE BLUE, WHITE RED, BLACK GREEN, BLACK GOLD ORANGE, KHAKI GREEN, KHAKI ORANGE, DULL BLACK RED.
- [Brutale Kryptic Dual Spoiler Helmet](https://axorhelmets.com/products/brutale-krytic-dual-spoiler-helmet) — BLACK GREY, BLACK GREEN, DULL BLACK GREY.
- [Brutale Ryden Dual Spoiler Helmet](https://axorhelmets.com/products/brutale-ryden-dual-spoiler-helmet) — WHITE RED.
- [Brutale Solid Colors Dual Spoiler Helmet](https://axorhelmets.com/products/brutale-solid-colors-dual-spoiler-helmet) — BLACK, DULL BLACK, WHITE.

### Hunter

- [Hunter Shark Helmet](https://axorhelmets.com/products/hunter-shark-helmet) — BLUE WHITE, DULL BLUE WHITE, BLACK WHITE.
- [Hunter Spear Helmet](https://axorhelmets.com/products/hunter-spear-helmet) — RED BLACK, HEX BLUE WHITE, DULL RED BLACK.
- [Hunter Turbo Helmet](https://axorhelmets.com/products/hunter-turbo-helmet) — White Red, Black Grey, Dull Black Grey.
- [Hunter Solid Colors Helmet](https://axorhelmets.com/products/hunter-solid-colors-helmet) — Black, Dull Black, Pearl White, Dull Nardo Grey.
- [Hunter Cornet Helmet](https://axorhelmets.com/products/hunter-cornet-helmet) — DARK BLUE, NARDO GREY NEON YELLOW.

### Kylo

- [Axor Kylo Bean Helmet](https://axorhelmets.com/products/axor-kylo-bean-helmet) — WHITE RED.
- [Axor Kylo Bliss Helmet](https://axorhelmets.com/products/axor-kylo-bliss-helmet) — GREY BLUE, GREEN NEON YELLOW.
- [Axor Kylo Ray Helmet](https://axorhelmets.com/products/axor-kylo-ray-helmet) — WHITE RED.
- [Axor Kylo Solid Helmet](https://axorhelmets.com/products/axor-kylo-solid-helmet) — BLACK, DULL BLACK.

### MX Carbon

- [Axor MX Carbon Full Face Helmet](https://axorhelmets.com/products/axor-mx-carbon-helmet) — Black Carbon.

### Retro Jet

- [Retro Jet Geometric Open Face Helmet](https://axorhelmets.com/products/retro-jet-geometric-open-face-helmet) — WARM WHITE MULTI.
- [Retro Jet Autumn Open Face Helmet](https://axorhelmets.com/products/retro-jet-autumn-open-face-helmet) — MUSTARD TAN, DULL DESERT TAN.
- [Retro Jet Bee Open Face Helmet](https://axorhelmets.com/products/retro-jet-chrome-helmet-copy) — SAND STONE RED.
- [Axor Retro Jet Flyy Open Face Helmet](https://axorhelmets.com/products/retro-jet-flyy-open-face-helmet) — PEARL WHITE BLUE.
- [Retro Jet Bygone Open Face Helmet](https://axorhelmets.com/products/retro-jet-bygone-open-face-helmet) — ICE ASH BLUE, MINT BLUE WHITE.
- [Retro Jet West Helmet with Peak](https://axorhelmets.com/products/retro-jet-west-helmet-wp) — Dull Aqua Green, Deep Blue, Dull Yellow, Dull Orange.
- [Retro Jet Sportz S13 Helmet](https://axorhelmets.com/products/copy-of-retro-jet-sportz-c13-helmet) — Blue Black, Athena Grey Black.
- [Retro Jet Sportz C13 Helmet](https://axorhelmets.com/products/copy-of-retro-jet-west-helmet-1) — Orange Blue, Slate Blue.
- [Retro Jet Euro Globe Helmet](https://axorhelmets.com/products/retro-jet-euro-globe) — Black, Cool Grey, Dull Black, Dull Cool Grey, Dull Royal Blue, Royal Blue.
- [Axor Retro Jet Ibiza Women's Helmet](https://axorhelmets.com/products/axor-retro-jet-ibiza-womens-helmet) — Beige.
- [Axor Retro Jet Hawaii Women's Helmet](https://axorhelmets.com/products/retro-jet-girls-helmet) — Peach.
- [Axor Retro Jet Helmet](https://axorhelmets.com/products/retro-jet-helmet) — Black, Dull Battle Green, Dull Black, Dull Chestnut Red, Dull Desert Storm, Dull Slate.

### Retro Jet Carbon

- [Jet Forged Carbon Helmet](https://axorhelmets.com/products/axor-jet-forged-carbon-helmet) — Black.
- [Axor Jet Carbon Big Checks helmet with bubble visor](https://axorhelmets.com/products/axor-jet-carbon-big-checks-with-bubble-visor) — Black.
- [Axor Jet Carbon Small Checks helmet with Bubble Visor](https://axorhelmets.com/products/axor-jet-carbon-small-checks-with-bubble-visor) — Black.

### Retro Moto-X

- [Axor Retro Moto-X Helmet](https://axorhelmets.com/products/retro-motox-helmet) — Athena Grey, Dull Black, White, Yellow, Dull Athena Grey.

### Saber

- [Saber Shadow Helmet](https://axorhelmets.com/products/saber-shadow-helmet) — Black Red.
- [Saber Single Colors Helmet](https://axorhelmets.com/products/apex-single-colors-helmet-copy) — Black, Nardo Grey.

### Street

- [Street Marvel Captain America Helmet](https://axorhelmets.com/products/street-marvel-captain-america-helmet) — BLUE RED WHITE, DULL BLUE RED WHITE.
- [Street Solid Black Helmet](https://axorhelmets.com/products/axor-street-helmet) — BLACK, DULL BLACK.

### X-Cross

- [X-cross X1 Helmet](https://axorhelmets.com/products/axor-xcross-x1-helmet) — Neon Yellow Blue, White Red.
- [X-cross Single Color Helmet](https://axorhelmets.com/products/axor-xcross-sc-helmet) — Nickel, Black, Dull Black, White, Black Orange, Neon Yellow, Dull Black Orange.

### X-Cross Dual Visor

- [X-Cross Dual Visor Gambling Helmet](https://axorhelmets.com/products/x-cross-dual-visor-speedometer-helmet-copy) — BLACK NEON YELLOW.
- [X-Cross Dual Visor Speedometer Helmet](https://axorhelmets.com/products/x-cross-dual-visor-speedometer-helmet) — WHITE GREY, WHITE RED.
- [X-Cross Dual Visor Orbit Helmet](https://axorhelmets.com/products/x-cross-dual-visor-orbit-helmet) — RED BLACK, ATHENA GREY BLACK, DULL ATHENA GREY BLACK.
- [X-Cross Dual Visor Flagstaff Helmet](https://axorhelmets.com/products/x-cros-dual-visor-flagstaff-helmet) — NEON YELLOW BLACK, NARDO GREY BLACK, DULL NARDO GREY BLACK.
- [X-cross X1 Dual Visor Helmet](https://axorhelmets.com/products/axor-x-cross-x1-helmet-with-dual-visor) — White Red, Neon Yellow Blue.
- [Axor X-Cross Dual Visor Helmet](https://axorhelmets.com/products/axor-x-cross-dual-visor) — BLACK ORANGE, DULL BLACK ORANGE, BLACK, DULL BLACK, NEON YELLOW, NICKEL, WHITE.
