# Storefront placeholders

| Location | What to supply |
| --- | --- |
| `public/images/hero/hero-1.jpg` and `hero-1-mobile.jpg` | Landscape and portrait shop or rider gear photos. |
| `public/images/hero/hero-2.jpg` and `hero-2-mobile.jpg` | Landscape and portrait photos of the workshop. |
| `public/images/hero/hero-3.jpg` and `hero-3-mobile.jpg` | Landscape and portrait photos of the Helmet Spa. |
| `src/lib/hero.js` | Review the three supplied labels, headlines and calls to action. Add descriptive alt text for any image that conveys information beyond its accompanying slide copy. |
| `public/images/helmet-spa.jpg` and the Helmet Spa section in `src/app/page.js` | Replace the marked image and its alt text. Confirm the steam-cleaning description and add booking details if needed. |
| `src/app/services/page.js` | Replace the workshop TODO with confirmed services, prices and booking details. Review the workshop summary in `src/components/home/Workshop.js`. |
| `src/app/about/page.js` | Replace the TODO with the shop story and team details. |
| Catalogue in Django admin | Upload real primary and secondary product images with alt text. Category tiles use available catalogue photos and fall back to flat charcoal-label cards. Replace the seeded products with current inventory. |
| `src/lib/shop.js` | Add the verified Instagram URL and any other social profiles to `SOCIAL_LINKS`. Confirm hours and numbers. The WhatsApp links use the first phone number. The map link searches for the shop by name and address. |
| Accessories category in Django admin | Confirm its production category slug. The home tile uses `accessories` when available, otherwise `spare-parts` if the API exposes that category. |

For the hero, keep the landscape crops around 1600 × 1000 and mobile crops
around 780 × 1280. Keep the focal point clear of the lower text and use
compressed JPEG files at the listed paths.
