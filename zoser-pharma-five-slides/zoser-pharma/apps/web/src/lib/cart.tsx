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
import { DELIVERY_FEE, PROMOS, getPromo } from "./store";

/** The two official listings of one product share a cart line. */
export const baseSlug = (slug: string) => slug.replace(/-1$/, "");
const byBase = (slug: string) => products.find((p) => p.slug === baseSlug(slug));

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
  freeDelivery: boolean;
  total: number;
  saved: number;
};

export function computeTotals(lines: Line[], promo: string | null): Totals {
  const priced: PricedLine[] = [];
  for (const l of lines) {
    const product = byBase(l.slug);
    if (!product || l.qty < 1) continue;
    const unit = product.listedPrice.amount;
    const freeUnits = product.name.startsWith("DOUBLE CARE")
      ? Math.floor(l.qty / 3)
      : 0;
    priced.push({
      product,
      qty: l.qty,
      gross: unit * l.qty,
      offer: unit * freeUnits,
      freeUnits,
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
  const delivery = priced.length ? (freeDelivery ? 0 : DELIVERY_FEE) : 0;
  return {
    lines: priced,
    count: priced.reduce((s, l) => s + l.qty, 0),
    subtotal,
    offerDiscount,
    promoDiscount,
    delivery,
    freeDelivery,
    total: base - promoDiscount + delivery,
    saved:
      offerDiscount +
      promoDiscount +
      (freeDelivery && priced.length ? DELIVERY_FEE : 0),
  };
}

type CartApi = {
  totals: Totals;
  promo: string | null;
  drawerOpen: boolean;
  add: (slug: string) => void;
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
      add: (slug) => {
        const key = baseSlug(slug);
        if (!byBase(key)) return;
        setLines((cur) =>
          cur.some((l) => l.slug === key)
            ? cur.map((l) =>
                l.slug === key ? { ...l, qty: Math.min(99, l.qty + 1) } : l,
              )
            : [...cur, { slug: key, qty: 1 }],
        );
        setDrawer(true);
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
