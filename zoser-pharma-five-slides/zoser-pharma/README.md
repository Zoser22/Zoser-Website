# ZOSER Pharma

A responsive Next.js, React and TypeScript website for ZOSER Pharma. The homepage features the supplied Arabic Black Friday artwork. The catalog includes ten official listings, seven product names, two categories and 24 original product photos.

## Preview the included site

Extract the ZIP. From the folder containing this README, run the following command with Node.js 24 installed.

```sh
npm start
```

Open http://127.0.0.1:3000. The preview serves the included `dist/` folder and needs no dependency installation. This `dist/` is a single-page preview of the current design. Run `pnpm build` to regenerate the full static export from the source. Set `PORT` to use another port.

## Edit and rebuild

Use Node.js 24 and pnpm 10.32.1 from the project root.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

The development server runs on http://localhost:3000. Run `pnpm typecheck` to check types and `pnpm build` to export all pages to `dist/`. Deploy that directory to a static web host with directory index support.

## Files and content

- `apps/web/src/app/` contains the homepage, about, careers, contact, products, shop, product detail and category routes.
- `apps/web/src/components/` contains the responsive navigation, search, filters, product cards and gallery.
- `apps/web/src/lib/content/` contains product listings, source URLs, the company profile, theme colors and campaign details. Prices are EGP snapshots from the official catalog. The duplicate product names correspond to separate official listings for the adult and kids’ collections.
- `apps/web/public/` includes product imagery, official logos, the supplied hero and the Montserrat font with its license. Shared styling lives in `packages/ui/brand.css`.
- `apps/api/`, `apps/admin/` and `prisma/` are reserved for optional future services.

## Navigation

The **Products** menu in the header opens a dropdown with Kids and Adults. Pointing at or tapping a range shows its product names, and each name opens that product page. The menu is generated from the product categories in `products.json`.

## Accounts, profile and orders

The header has a **My orders** icon and an **account** icon. Customers create an account with name, governorate, phone, email and password, then sign in to see **My profile** (their details beside an avatar icon) and **My orders** (every order they placed while signed in, with its date, time, items and total). Checkout fills in their details automatically. Accounts and orders are stored in the browser's local storage and passwords are salted and hashed, but nothing is shared between devices. Before launch, replace `apps/web/src/lib/auth.tsx` with a real backend and database.

## Cart, checkout and promo codes

Each product page has an **Add to cart** button. The cart opens as a side panel with quantities, the Black Friday offer (buy 2 Double Care gels, get 1 free) and the estimated total. The cart icon in the header, with its item count, opens `/checkout/`, which has customer and delivery details, an order summary, a promo code box and a cash on delivery payment option. The cart is kept in the browser's local storage.

- **Prices:** Double Care Skin Gel is 120 EGP. Prices live in `apps/web/src/lib/content/products.json`.
- **Delivery fee and promo codes:** edit `apps/web/src/lib/store.ts`. Add a code to `PROMOS` (percent, fixed amount or free delivery) and it is applied to the order summary automatically.
- **Receiving orders:** `submitOrder()` in `apps/web/src/lib/orders.ts` is called when the customer presses Place order. It only logs to the console. Connect it to your backend, email or order system before taking real orders. No payment is processed online.

Careers and contact link to ZOSER’s existing forms. The contact page includes telephone, general enquiries and the dedicated product reporting email. The footer links to ZOSER’s Facebook, Instagram, TikTok and LinkedIn pages. The supplied Black Friday artwork advertises three Double Care gels for the price of two. No campaign dates were supplied. The homepage promotion and product callouts remain visible until edited.

Business information and original catalog photography come from the [official ZOSER Pharma website](https://www.zoserpharma.com/).
