"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/shared/Icons";
import { useCart } from "@/lib/cart";
import { boxImage, flyToBag } from "@/lib/bag";

export function QuickAdd({ slug, image, title }: { slug: string; image: string; title: string }) {
  const { add } = useCart();
  const [state, setState] = useState<"idle" | "adding" | "added">("idle");
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className={"quick-add is-" + state}
      aria-label={"Add " + title + " to cart"}
      onClick={(e) => {
        if (state === "adding") return;
        setState("adding");
        const photo = e.currentTarget.closest(".card-media")?.querySelector("img") ?? null;
        flyToBag(photo, boxImage(slug, image), () => {
          add(slug, { open: false });
          setState("added");
          window.clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setState("idle"), 2000);
        });
      }}
    >
      <Icon name={state === "added" ? "check" : "cart"} size={16} />
      <span key={state}>{state === "idle" ? "Add" : state === "adding" ? "Adding…" : "Added"}</span>
    </button>
  );
}
