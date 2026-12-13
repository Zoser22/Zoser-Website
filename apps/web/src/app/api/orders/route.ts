import { createShopifyOrder, type IncomingOrder } from "@/lib/shopify-order";

export const runtime = "nodejs";

export async function POST(request: Request) {
  let order: IncomingOrder;
  try {
    order = (await request.json()) as IncomingOrder;
  } catch {
    return Response.json({ ok: false, error: "bad_request" }, { status: 400 });
  }
  try {
    const { name } = await createShopifyOrder(order);
    return Response.json({ ok: true, shopifyOrder: name });
  } catch (error) {
    console.error("Shopify order failed", error);
    return Response.json({ ok: false, error: "order_failed" }, { status: 502 });
  }
}
