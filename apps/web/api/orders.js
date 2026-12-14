// Creates a cash-on-delivery order in Shopify when a customer checks out on the site.
// Prices, discounts and delivery are recomputed here, never trusted from the browser.
// Keep ITEMS / FEES in step with site/catalog.js and the governorate list in the checkout page.
// Env (set in Vercel): SHOPIFY_STORE_DOMAIN, SHOPIFY_CLIENT_ID, SHOPIFY_CLIENT_SECRET
// (or SHOPIFY_ADMIN_TOKEN for a static Admin API token).

const API_VERSION = "2025-10";
const FREE_FROM = 600;

const ITEMS = {
  "liprone": ["Liprone - 30 ml", 200],
  "kids-appetite": ["Kids Appetite Syrup - 125 ml", 140],
  "kids-appetite-250": ["Kids Appetite Syrup - 250 ml", 200],
  "kids-daily-vit-sleep": ["Kids Daily-Vit Sleep - 60 ml", 110],
  "melatonin": ["Melatonin Drops - 30 ml", 180],
  "eye-daily-vit": ["Eye Daily Vit - 30 caps", 200],
  "double-care": ["Double Care Skin Gel - 50 g", 120],
  "selenium-daily-vit": ["Selenium Daily Vit - 30 tabs", 155],
};

const FEES = {};
for (const g of ["Cairo", "Giza"]) FEES[g] = 75;
FEES["Giza outskirts (6th of October, Sheikh Zayed, Hawamdeya, Badrashin)"] = 80;
for (const g of ["Alexandria", "Qalyubia", "Sharqia", "Dakahlia", "Gharbia", "Monufia", "Beheira",
  "Kafr El Sheikh", "Damietta", "Port Said", "Ismailia", "Suez"]) FEES[g] = 100;
for (const g of ["Fayoum", "Beni Suef", "Minya", "Asyut", "Sohag", "Qena", "Luxor", "Aswan",
  "Red Sea", "New Valley", "Matrouh", "North Sinai", "South Sinai"]) FEES[g] = 120;

const money = (n) => (Math.round(n * 100) / 100).toFixed(2);
const str = (v, max) => String(v ?? "").trim().slice(0, max);
// Shopify wants phone numbers in international (E.164) format: 010... becomes +2010...
function intl(p) {
  const d = p.replace(/[^0-9+]/g, "");
  if (d.startsWith("+")) return d;
  if (d.startsWith("00")) return "+" + d.slice(2);
  if (d.startsWith("0")) return "+20" + d.slice(1);
  return "+" + d;
}

let cached = null;
async function adminToken(shop) {
  if (process.env.SHOPIFY_ADMIN_TOKEN) return process.env.SHOPIFY_ADMIN_TOKEN;
  if (cached && cached.exp > Date.now() + 60000) return cached.token;
  const res = await fetch(`https://${shop}/admin/oauth/access_token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.SHOPIFY_CLIENT_ID || "",
      client_secret: process.env.SHOPIFY_CLIENT_SECRET || "",
    }),
  });
  if (!res.ok) throw new Error(`token ${res.status} ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  cached = { token: data.access_token, exp: Date.now() + (data.expires_in || 3600) * 1000 };
  return cached.token;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false });
  }
  try {
    const shop = process.env.SHOPIFY_STORE_DOMAIN;
    if (!shop) throw new Error("SHOPIFY_STORE_DOMAIN missing");
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const name = str(body.name, 120), phone = str(body.phone, 20), gov = str(body.gov, 120);
    const address = str(body.address, 300), notes = str(body.notes, 500);
    const fee = FEES[gov];
    if (!name || !/^[0-9+ ]{10,15}$/.test(phone) || fee === undefined || !address)
      return res.status(400).json({ ok: false, error: "invalid" });
    const raw = Array.isArray(body.items) ? body.items.slice(0, 30) : [];
    const line_items = [];
    let subtotal = 0, count = 0;
    for (const l of raw) {
      const it = ITEMS[l && l.id];
      const qty = Math.floor(Number(l && l.qty));
      if (!it || !(qty >= 1 && qty <= 20)) return res.status(400).json({ ok: false, error: "invalid" });
      line_items.push({ title: it[0], price: money(it[1]), quantity: qty, requires_shipping: true, sku: l.id });
      subtotal += it[1] * qty;
      count += qty;
    }
    if (!line_items.length) return res.status(400).json({ ok: false, error: "empty" });

    const rate = count >= 3 ? 0.15 : count >= 2 ? 0.1 : 0;
    const discount = Math.round(subtotal * rate);
    const delivery = subtotal >= FREE_FROM ? 0 : fee;
    const phoneIntl = intl(phone);
    const parts = name.split(/\s+/);
    const addr = {
      first_name: parts[0],
      last_name: parts.slice(1).join(" ") || "-",
      address1: address,
      city: gov.split(" (")[0],
      province: gov.split(" (")[0],
      country: "Egypt",
      country_code: "EG",
      phone: phoneIntl,
    };
    // Where the customer came from (ad link parameters saved by site.js); text only, length-limited.
    const at = body.attr && typeof body.attr === "object" ? body.attr : {};
    const attr = {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "landing"])
      if (at[k]) attr[k] = str(at[k], 100).replace(/[^\w\-.:/+ %]/g, "");
    const fromMeta = !!attr.fbclid || /^(fb|facebook|ig|instagram|meta)/i.test(attr.utm_source || "");
    const order = {
      phone: phoneIntl,
      currency: "EGP",
      financial_status: "pending",
      send_receipt: false,
      send_fulfillment_receipt: false,
      source_name: "zoserpharma.com",
      tags: "website, cash-on-delivery" + (fromMeta ? ", meta-ads" : "") + (attr.utm_campaign ? ", campaign-" + attr.utm_campaign.replace(/[ ,]+/g, "-").slice(0, 40) : ""),
      note: "Cash on delivery" + (notes ? "\nCourier notes: " + notes : ""),
      gateway: "Cash on Delivery",
      note_attributes: Object.keys(attr).map((k) => ({ name: k, value: attr[k] })),
      line_items,
      shipping_lines: [{ title: "Delivery - " + gov.split(" (")[0], price: money(delivery), code: "WEBSITE" }],
      shipping_address: addr,
      billing_address: addr,
    };
    if (discount > 0)
      order.discount_codes = [{ code: Math.round(rate * 100) + "% off " + (count >= 3 ? "3 or more" : "2") + " products", amount: money(discount), type: "fixed_amount" }];

    const token = await adminToken(shop);
    const r = await fetch(`https://${shop}/admin/api/${API_VERSION}/orders.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
      body: JSON.stringify({ order }),
    });
    if (!r.ok) throw new Error(`order ${r.status} ${(await r.text()).slice(0, 300)}`);
    const data = await r.json();
    return res.status(200).json({ ok: true, order: data.order.name });
  } catch (e) {
    console.error("order failed", e && e.message);
    return res.status(502).json({ ok: false, error: "order_failed" });
  }
};
