"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Icon } from "@/components/shared/Icons";
import { LinePrice, OfferLine } from "@/components/store/cart/CartParts";
import { useCart } from "@/lib/cart";
import { useLang } from "@/lib/lang";
import { label } from "@/lib/catalog";
import { money } from "@/lib/store";

export function CartDrawer() {
  const { totals, drawerOpen, closeDrawer, setQty, remove } = useCart();
  const { t } = useLang();
  const path = usePathname();
  useEffect(() => {
    closeDrawer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  useEffect(() => {
    if (!drawerOpen) return;
    const escape = (e: KeyboardEvent) => e.key === "Escape" && closeDrawer();
    document.addEventListener("keydown", escape);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", escape);
      document.body.style.overflow = "";
    };
  }, [drawerOpen, closeDrawer]);
  if (!drawerOpen) return null;
  const { lines, count } = totals;
  return (
    <>
      <div className="drawer-overlay" onClick={closeDrawer} />
      <aside className="drawer" role="dialog" aria-label="Cart">
        <div className="drawer-head">
          <h2>
            {t("Cart", "سلة التسوق")}{" "}
            <small>
              ({count} {count === 1 ? t("item", "منتج") : t("items", "منتجات")})
            </small>
          </h2>
          <button
            className="plain"
            aria-label={t("Close cart", "إغلاق السلة")}
            onClick={closeDrawer}
          >
            <Icon name="close" size={22} />
          </button>
        </div>
        <div className="drawer-body">
          {lines.length === 0 && (
            <div className="drawer-empty">
              {t("Your cart is empty.", "سلة التسوق فارغة.")}
            </div>
          )}
          {lines.map((line) => {
            const slug = line.product.slug;
            const title = label(line.product).title;
            return (
              <div className="zi" key={slug}>
                <img src={line.product.gallery[0].path} alt="" />
                <div>
                  <h3>{title}</h3>
                  <OfferLine line={line} />
                </div>
                <button
                  className="plain"
                  aria-label={"Remove " + title}
                  onClick={() => remove(slug)}
                >
                  <Icon name="trash" size={18} />
                </button>
                <div className="row">
                  <div className="qty">
                    <button
                      aria-label="Decrease quantity"
                      onClick={() => setQty(slug, line.qty - 1)}
                    >
                      −
                    </button>
                    <span>{line.qty}</span>
                    <button
                      aria-label="Increase quantity"
                      onClick={() => setQty(slug, line.qty + 1)}
                    >
                      +
                    </button>
                  </div>
                  <LinePrice line={line} />
                </div>
              </div>
            );
          })}
        </div>
        <div className="drawer-foot">
          {lines.length > 0 && (
            <>
              <div className="tot">
                <span>Estimated total</span>
                <span>{money(totals.subtotal - totals.offerDiscount)}</span>
              </div>
              <p>Promo codes and delivery are calculated at checkout.</p>
              <Link className="button" href="/checkout/">
                Checkout
              </Link>
            </>
          )}
          <button className="ghost" onClick={closeDrawer}>
            Continue shopping
          </button>
          <div className="secure">
            <Icon name="lock" size={13} />
            Secure Checkout
          </div>
        </div>
      </aside>
    </>
  );
}
