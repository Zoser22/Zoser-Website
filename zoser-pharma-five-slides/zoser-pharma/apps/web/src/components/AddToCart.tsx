"use client";
import { Icon } from "./Icons";
import { useCart } from "@/lib/cart";

export function AddToCart({ slug }: { slug: string }) {
  const { add } = useCart();
  return (
    <button type="button" className="button" onClick={() => add(slug)}>
      Add to cart <Icon name="cart" />
    </button>
  );
}
