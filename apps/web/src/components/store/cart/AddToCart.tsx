"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/shared/Icons";
import { useCart } from "@/lib/cart";
import { useLang } from "@/lib/lang";
import { boxImage, flyToBag } from "@/lib/bag";

export function AddToCart({ slug, image }: { slug: string; image?: string }) {
  const { add } = useCart();
  const { t } = useLang();
  const [state, setState] = useState<"idle" | "adding" | "added">("idle");
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const labels = {
    idle: t("Add to cart", "أضف إلى السلة"),
    adding: t("Adding…", "جاري الإضافة…"),
    added: t("Added", "تمت الإضافة"),
  };
  const click = () => {
    if (state === "adding") return;
    setState("adding");
    const src = document.querySelector(".detail-grid img");
    flyToBag(src, boxImage(slug, image ?? "/assets/brand/logos/zoser-logo.png"), () => {
      add(slug, { open: false });
      setState("added");
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setState("idle"), 2200);
    });
  };
  return (
    <button
      type="button"
      className={"button add-btn is-" + state}
      onClick={click}
      aria-live="polite"
    >
      <span key={state}>{labels[state]}</span>{" "}
      <Icon name={state === "added" ? "check" : "cart"} />
    </button>
  );
}
