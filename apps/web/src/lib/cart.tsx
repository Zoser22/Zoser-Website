"use client";
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { products, type Product } from "./catalog";
import { PROMOS, getPromo } from "./store";
import { VARIANT_BY_SLUG } from "./product-details";

/** The two official listings of one product share a cart line, while size variants stay distinct. */
export const baseSlug = (slug: string) => {
  const [core, variant] = slug.split("::");
  const cleanCore = core.replace(/-1$/, "");
  return variant ? `${cleanCore}::${variant}` : cleanCore;
};
const byBase = (slug: string): Product | undefined => {
  const normalized = baseSlug(slug);
  const [core] = normalized.split("::");
  const base = products.find((p) => p.slug.replace(/-1$/, "") === core);
  if (!base) return undefined;
  const variant = VARIANT_BY_SLUG[normalized];
  if (!variant) return base;
  return {
    ...base,
    slug: normalized,
    listedPrice: { ...base.listedPrice, amount: variant.price },
  };
};

type Line = { slug: string; qty: number };
export type PricedLine = {
  product: Product;
  qty: number;
  gross: number;
  offer: number;
  freeUnits: number;
};
export type Totals = {
  lines: PricedLine[];
  count: number;
  subtotal: number;
  offerDiscount: number;
  promoDiscount: number;
  delivery: number;
  deliveryKnown: boolean;
  freeDelivery: boolean;
  total: number;
  saved: number;
};

/** Adds the shipping fee of the chosen governorate to the totals. */
export function withDelivery(totals: Totals, fee: number | null): Totals {
  if (fee === null || !totals.lines.length) return totals;
  const delivery = totals.freeDelivery ? 0 : fee;
  const base = totals.subtotal - totals.offerDiscount - totals.promoDiscount;
  return {
    ...totals,
    delivery,
    deliveryKnown: true,
    total: base + delivery,
    saved: totals.saved + (totals.freeDelivery ? fee : 0),
  };
}

export function computeTotals(lines: Line[], promo: string | null): Totals {
  const priced: PricedLine[] = [];
  for (const l of lines) {
    const product = byBase(l.slug);
    if (!product || l.qty < 1) continue;
    const unit = product.listedPrice.amount;
    priced.push({
      product,
      qty: l.qty,
      gross: unit * l.qty,
      offer: 0,
      freeUnits: 0,
    });
  }
  const subtotal = priced.reduce((s, l) => s + l.gross, 0);
  const offerDiscount = priced.reduce((s, l) => s + l.offer, 0);
  const base = subtotal - offerDiscount;
  const rule = getPromo(promo);
  let promoDiscount = 0;
  let freeDelivery = false;
  if (rule?.type === "percent")
    promoDiscount = Math.round(base * rule.value) / 100;
  else if (rule?.type === "fixed") promoDiscount = Math.min(rule.value, base);
  else if (rule?.type === "freeship") freeDelivery = true;
  const delivery = 0; // decided at checkout from the governorate
  return {
    lines: priced,
    count: priced.reduce((s, l) => s + l.qty, 0),
    subtotal,
    offerDiscount,
    promoDiscount,
    delivery,
    deliveryKnown: false,
    freeDelivery,
    total: base - promoDiscount + delivery,
    saved:
      offerDiscount +
      promoDiscount +
      0,
  };
}

type CartApi = {
  totals: Totals;
  promo: string | null;
  drawerOpen: boolean;
  add: (slug: string, opts?: { open?: boolean }) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  applyPromo: (code: string) => boolean;
  removePromo: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
};
const Ctx = createContext<CartApi | null>(null);
const KEY = "zoser-cart";
const valid = (l: unknown): l is Line =>
  typeof l === "object" &&
  l !== null &&
  typeof (l as Line).slug === "string" &&
  Number.isInteger((l as Line).qty) &&
  (l as Line).qty > 0 &&
  !!byBase((l as Line).slug);

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [promo, setPromo] = useState<string | null>(null);
  const [drawerOpen, setDrawer] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (saved && Array.isArray(saved.lines))
        setLines(saved.lines.filter(valid));
      if (saved && typeof saved.promo === "string" && getPromo(saved.promo))
        setPromo(saved.promo);
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ lines, promo }));
    } catch {}
  }, [lines, promo, ready]);
  const api = useMemo<CartApi>(
    () => ({
      totals: computeTotals(lines, promo),
      promo,
      drawerOpen,
      add: (slug, opts) => {
        const key = baseSlug(slug);
        if (!byBase(key)) return;
        setLines((cur) =>
          cur.some((l) => l.slug === key)
            ? cur.map((l) =>
                l.slug === key ? { ...l, qty: Math.min(99, l.qty + 1) } : l,
              )
            : [...cur, { slug: key, qty: 1 }],
        );
        if (opts?.open !== false) setDrawer(true);
      },
      setQty: (slug, qty) =>
        setLines((cur) =>
          qty < 1
            ? cur.filter((l) => l.slug !== slug)
            : cur.map((l) =>
                l.slug === slug ? { ...l, qty: Math.min(99, qty) } : l,
              ),
        ),
      remove: (slug) => setLines((cur) => cur.filter((l) => l.slug !== slug)),
      clear: () => {
        setLines([]);
        setPromo(null);
      },
      applyPromo: (code) => {
        const c = code.trim().toUpperCase();
        if (!c || !Object.prototype.hasOwnProperty.call(PROMOS, c)) return false;
        setPromo(c);
        return true;
      },
      removePromo: () => setPromo(null),
      openDrawer: () => setDrawer(true),
      closeDrawer: () => setDrawer(false),
    }),
    [lines, promo, drawerOpen],
  );
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useCart() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
