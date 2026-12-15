// Sends the customer to Shopify's checkout when CHECKOUT_MODE=shopify.
// With any other value it answers {fallback:true} and the site keeps using its own checkout page
// (orders then go through /api/orders). Switching is one Vercel env var, no deploy needed beyond a redeploy.
// Env: SHOPIFY_STORE_DOMAIN, SHOPIFY_STOREFRONT_TOKEN, CHECKOUT_MODE

const API_VERSION = "2025-10";

async function sf(shop, token, query, variables) {
  const r = await fetch(`https://${shop}/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": token },
    body: JSON.stringify({ query, variables }),
  });
  if (!r.ok) throw new Error(`storefront ${r.status}`);
  const j = await r.json();
  if (j.errors) throw new Error("storefront " + JSON.stringify(j.errors).slice(0, 300));
  return j.data;
}

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false });
  }
  if (process.env.CHECKOUT_MODE !== "shopify") return res.status(200).json({ ok: true, fallback: true });
  try {
    const shop = process.env.SHOPIFY_STORE_DOMAIN;
    const token = process.env.SHOPIFY_STOREFRONT_TOKEN;
    if (!shop || !token) throw new Error("storefront env missing");
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const items = Array.isArray(body.items) ? body.items.slice(0, 30) : [];
    if (!items.length) return res.status(400).json({ ok: false, error: "empty" });

    // Our product ids are the SKUs we set in Shopify; find each variant by SKU.
    const data = await sf(shop, token, `{ products(first: 50) { nodes { variants(first: 20) { nodes { id sku availableForSale } } } } }`);
    const bySku = {};
    for (const p of data.products.nodes) for (const v of p.variants.nodes) if (v.sku) bySku[v.sku] = v;

    const lines = [];
    for (const l of items) {
      const v = bySku[String(l && l.id)];
      const qty = Math.floor(Number(l && l.qty));
      if (!v || !(qty >= 1 && qty <= 20)) throw new Error("unknown item " + (l && l.id));
      lines.push({ merchandiseId: v.id, quantity: qty });
    }

    // Keep the ad source on the order (same keys as /api/orders).
    const attributes = [];
    const a = body.attr && typeof body.attr === "object" ? body.attr : {};
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "landing", "fbp", "fbc"])
      if (a[k]) attributes.push({ key: k, value: String(a[k]).slice(0, 255) });

    const out = await sf(shop, token,
      `mutation($input: CartInput!) { cartCreate(input: $input) { cart { checkoutUrl } userErrors { message } } }`,
      { input: { lines, attributes, buyerIdentity: { countryCode: "EG" } } });
    const c = out.cartCreate;
    if (!c.cart || (c.userErrors && c.userErrors.length)) throw new Error("cart " + JSON.stringify(c.userErrors));
    // Only send the customer to a checkout address we expect. If Shopify's primary domain is still the
    // main site, the link would point back at this site (a 404), so use our own checkout instead.
    const host = new URL(c.cart.checkoutUrl).hostname;
    const allowed = [shop, process.env.CHECKOUT_HOST || "shop.zoserpharma.com"];
    if (!allowed.includes(host)) throw new Error("unexpected checkout host " + host);
    return res.status(200).json({ ok: true, url: c.cart.checkoutUrl });
  } catch (e) {
    console.error("checkout failed", e && e.message);
    // Never strand a customer: the site's own checkout still works.
    return res.status(200).json({ ok: true, fallback: true });
  }
};
