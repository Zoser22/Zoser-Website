import { products } from "./catalog";
import { VARIANT_BY_SLUG } from "./product-details";

const API_VERSION = "2025-10";

export type IncomingOrder = {
  id: string;
  promo: string | null;
  customer: Record<string, string>;
  items: { slug: string; name: string; qty: number }[];
  totals: { offerDiscount: number; promoDiscount: number; delivery: number };
};

/** Trusted unit price from our own catalog, never from the browser. */
export function unitPrice(slug: string): number | null {
  const variant = VARIANT_BY_SLUG[slug];
  if (variant) return variant.price;
  const core = slug.split("::")[0].replace(/-1$/, "");
  const p = products.find((x) => x.slug.replace(/-1$/, "") === core);
  return p ? p.listedPrice.amount : null;
}

let cached: { token: string; exp: number } | null = null;
async function adminToken(shop: string): Promise<string> {
  if (process.env.SHOPIFY_ADMIN_TOKEN) return process.env.SHOPIFY_ADMIN_TOKEN;
  if (cached && cached.exp > Date.now() + 60_000) return cached.token;
  const res = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.SHOPIFY_CLIENT_ID ?? "",
      client_secret: process.env.SHOPIFY_CLIENT_SECRET ?? "",
    }),
  });
  if (!res.ok) throw new Error(`Shopify token ${res.status}`);
  const data = (await res.json()) as { access_token: string; expires_in?: number };
  cached = { token: data.access_token, exp: Date.now() + (data.expires_in ?? 3600) * 1000 };
  return cached.token;
}

const money = (n: number) => (Math.round(n * 100) / 100).toFixed(2);

export async function createShopifyOrder(order: IncomingOrder): Promise<{ name: string }> {
  const shop = process.env.SHOPIFY_STORE_DOMAIN;
  if (!shop) throw new Error("SHOPIFY_STORE_DOMAIN is not set");
  const c = order.customer;
  if (!c.email || !c.first || !c.phone || !c.address || !c.city || !c.region)
    throw new Error("Missing customer details");
  if (!order.items.length || order.items.length > 30) throw new Error("Bad items");

  let subtotal = 0;
  const line_items = order.items.map((i) => {
    const price = unitPrice(i.slug);
    const qty = Math.floor(i.qty);
    if (price == null || !(qty >= 1 && qty <= 99)) throw new Error("Unknown item " + i.slug);
    subtotal += price * qty;
    return { title: String(i.name).slice(0, 255), price: money(price), quantity: qty, requires_shipping: true, sku: i.slug };
  });
  const offer = Math.min(Math.max(order.totals.offerDiscount || 0, 0), subtotal);
  const promo = Math.min(Math.max(order.totals.promoDiscount || 0, 0), subtotal - offer);
  const delivery = Math.min(Math.max(order.totals.delivery || 0, 0), 500);

  const discount_codes = [
    ...(offer > 0 ? [{ code: "Buy 2 get 1 free", amount: money(offer), type: "fixed_amount" }] : []),
    ...(promo > 0 ? [{ code: order.promo || "PROMO", amount: money(promo), type: "fixed_amount" }] : []),
  ];
  const address = {
    first_name: c.first,
    last_name: c.last || "-",
    address1: c.address,
    city: c.city,
    province: c.region,
    zip: c.zip || "",
    country: "Egypt",
    country_code: "EG",
    phone: c.phone,
  };
  const body = {
    order: {
      email: c.email,
      phone: c.phone,
      currency: "EGP",
      financial_status: "pending",
      send_receipt: false,
      send_fulfillment_receipt: false,
      source_name: "zoserpharma.com",
      tags: "website, cash-on-delivery",
      note: `Website order ${order.id} - Cash on delivery`,
      gateway: "Cash on Delivery",
      line_items,
      discount_codes,
      shipping_lines: [{ title: `Delivery - ${c.region}`, price: money(delivery), code: "WEBSITE" }],
      shipping_address: address,
      billing_address: address,
    },
  };
  const token = await adminToken(shop);
  const res = await fetch(`https://${shop}/admin/api/${API_VERSION}/orders.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Shopify order ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = (await res.json()) as { order: { name: string } };
  return { name: data.order.name };
}
