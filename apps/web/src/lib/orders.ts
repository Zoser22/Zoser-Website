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
 * Connect this to your backend, email service or order system.
 * Throw an error to show a failure message to the customer.
 */
export async function submitOrder(order: Order): Promise<void> {
  console.log("ZOSER order", order);
}
