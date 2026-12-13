import type { Totals } from "./cart";

export type Order = {
  id: string;
  createdAt: string; // ISO date
  userEmail: string | null; // set when the customer was signed in
  customer: Record<string, string>;
  promo: string | null;
  payment: "cash_on_delivery";
  items: { slug: string; name: string; qty: number; unit: number; line: number }[];
  totals: Totals;
};

/**
 * Called when the customer presses "Place order".
 * Sends the order to our API route, which creates it in Shopify.
 * Throws on failure so the checkout shows an error message.
 */
export async function submitOrder(order: Order): Promise<void> {
  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      id: order.id,
      promo: order.promo,
      customer: order.customer,
      items: order.items.map(({ slug, name, qty }) => ({ slug, name, qty })),
      totals: {
        offerDiscount: order.totals.offerDiscount,
        promoDiscount: order.totals.promoDiscount,
        delivery: order.totals.delivery,
      },
    }),
  });
  if (!res.ok) throw new Error("Order failed");
}
