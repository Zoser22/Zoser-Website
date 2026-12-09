# Handoff — Zoser Pharma site (2026-12-06)

Preview: http://127.0.0.1:3198 (served from `dist` by `scripts/preview.mjs`).
Build: `npx --yes pnpm@10.32.1 build` (from `zoser-pharma/`). Last build passed.

## Done
1. Black Friday design/offers removed.
2. Floating glass pill header, mega menu, EN/AR toggle (no real translation).
3. Floating bottom bar (section progress + Shop now).
4. Playfair Display italic serif headings, CSS variables.
5. Hero: pinned, scroll-scrubbed WebGL (`HeroScroll.tsx`), 6 real boxes as 3D models.
   - Starts straight-on at the front face; rests only on printed faces (`STOPS` table), quick turn between.
   - Drag to rotate with inertia, eases back to the scroll sequence (touch: horizontal drag only).
6. Split section Adults (Melatonin) / Kids (Kids Appetite) — `SplitRange.tsx`.
7. Product cards: bigger 4:5 photos, hover lift + second photo, quick Add button (`QuickAdd.tsx`).
   - Add to cart on product page: `AddToCart.tsx` (Add → Adding… → Added).
   - Bag animation: `BagFlight.tsx` is now a real 3D paper bag in Three.js (one continuous paper mesh, per-vertex springs,
     handles swing, drops in with bounce, product box falls in, bag is yanked up and leaves). Blender is NOT installed
     (not installed without the user's OK). Works end to end in the preview; mid-motion look not reviewed by the user yet.

## Half done / not reviewed
- 3D bag: tune feel with the user (size, fall speed, wave strength, handle swing). Old DOM-bag CSS (`.bagfx`, `.bagfx-*` except `.bagfx-canvas`) in `packages/ui/brand.css` is dead and can be deleted.
- Dead Black Friday CSS (`.promo`, `.campaign-strip`, `.offer-*`, `.banner`) and old `.range-pair/.range-tile` CSS can be removed.
- Bottom bar can cover the footer: add bottom padding.

## Next steps
- **Step 9 (approved by the user, not started):** master-detail product page and checkout.
  - Sidebar list of small product cards on the **right** (also right in RTL); picking one swaps the full detail on the other side with a GSAP animation (big 3D box viewer with drag-to-rotate, info, price, add to cart). Keep `/products/<slug>/` URLs working (static export, `generateStaticParams`), update URL with history API.
  - Same for cart/checkout: cart items in the right sidebar, selected item shown in full on the other side, then the order form. Keep cash-on-delivery (`Checkout.tsx`, `lib/orders.ts`), promo codes, the cart counter and `CartDrawer`.
  - Mobile: horizontal product strip on top, details below.
  - `AddToCart.tsx` finds the animation source with `document.querySelector(".detail-grid img")` — update when the page changes.
- **Step 8:** smooth page transitions and Lenis (keep ScrollTrigger in sync).
- **Missing assets:** photos of Selenium Daily Vit (front/back/two sides) to add it to the hero; top/bottom photos for Melatonin, Kids Appetite, Kids Sleep; bottom of Liprone. The user may also have the original packaging design files (PDF/AI/PSD).
- Not tested on a real phone; the browser pane is slow (rAF ~6fps), so motion was judged from stills.
