# Handoff v2 — Zoser Pharma (2026-12-07)

Work ONLY in `F:\Zoser-Pharma-Organized\zoser-pharma`.
Build: `npx --yes pnpm@10.32.1 build` (last build passed, `dist` is current).
Preview: `node scripts/preview.mjs` with `PORT=3198` -> http://127.0.0.1:3198 (restart it after a PC shutdown).

## Done in v2 (all built and checked in the browser at 1440 wide; not tested on a real phone)
1. Fonts: upright Poppins headings (`styles/base/fonts.css`, `foundation.css`).
2. Hover colour transitions (`styles/base/hover.css`) and "Explore the range" in 5 smaller cards (`styles/store/range-grid.css`, `Collection.tsx`, 5th featured product Eye Daily Vit in `lib/catalog.ts`).
3. Glass navbar + glass dropdown (`styles/layout/glass-nav.css`). Site-wide gradient background in `foundation.css` (`body`).
4. New hero (`components/home/02-hero/HeroScroll.tsx`, `styles/home/hero.css`): front-facing product on the right, tilted 29deg, never turns; the product changes with scroll (old one leaves, next one arrives; one at a time). Intro on load, idle float, mouse parallax up to 5deg, reduced-motion fallback. Three.js is no longer used in the hero.
5. Box fronts replaced with the light fronts cropped from the lineup PNGs (`originals/products/*`) into `apps/web/public/assets/products/*/box/front.jpg`. Old fronts backed up in the session scratchpad (`front-backup`). These images also feed the bag.

6. (2026-12-08) The 6 front crops were inspected: all clean.
7. (2026-12-08) Bag (`components/store/cart/BagFlight.tsx`, `lib/bag.ts`): bounce-in with squash/stretch, rounded folds, thick black rope handles with knots, travelling ripple, open top (bag leans `TILT = 0.5` toward the viewer, dark inside). What enters is the product's real 3D carton (`BoxDef` in `lib/bag.ts`, faces from `public/assets/products/<folder>/box/*.jpg`); it is carried over the mouth then lowered slowly, after the bag has landed. Products without box photos (Selenium) fall back to the card image on a plain box. Logo mirror bug fixed. Tested only with Liprone, at slowed speed; real-speed feel awaits the user.

## Next
- Get the user's feedback on the bag feel (speed, bounce, ripple, size); optional: a drawn hand.
- Slice the other faces (back/sides/top) from the lineups if needed elsewhere.
- Step 9 master-detail product page + checkout (sidebar on the RIGHT, mobile strip on top, keep cash on delivery).
- Step 8 Lenis + page transitions (ask before installing Lenis).
- Optional: hero title line by line; real per-product benefits (hero shows range / pack / price from data).
- Cleanups: dead CSS (`.bagfx*` DOM bag, Black Friday `.promo/.offer-*`, `.range-pair/.range-tile`), bottom bar can cover the footer, `AddToCart` source selector `.detail-grid img`.
