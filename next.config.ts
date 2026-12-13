// Static export (the `dist` folder) is kept for local preview. On Vercel (or with
// SERVER_BUILD=1) the site is built as a normal Next.js app so the order API
// route (apps/web/src/app/api/orders/route.ts) can send orders to Shopify.
const server = !!process.env.VERCEL || process.env.SERVER_BUILD === "1";

export default {
  poweredByHeader: false,
  ...(server ? {} : { output: "export" as const }),
  // `.ts` is only needed for the API route, which a static export cannot contain.
  pageExtensions: server ? ["tsx", "ts"] : ["tsx"],
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { cpus: 1 },
};
