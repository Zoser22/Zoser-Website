"use client";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Breakdown, SummaryItems } from "@/components/store/cart/CartParts";
import { Icon } from "@/components/shared/Icons";
import { useCart, withDelivery } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { label } from "@/lib/catalog";
import { submitOrder, type Order } from "@/lib/orders";
import { REGIONS, money, shippingFor } from "@/lib/store";

export function Checkout() {
  const { totals: baseTotals, promo, applyPromo, removePromo, clear, openDrawer } = useCart();
  const { user, saveOrder } = useAuth();
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [placed, setPlaced] = useState<Order | null>(null);
  const [region, setRegion] = useState<string>(user?.region && REGIONS.includes(user.region) ? user.region : "");
  const fee = shippingFor(region);
  const totals = fee == null ? baseTotals : withDelivery(baseTotals, fee);

  if (placed) return <Confirmation order={placed} />;
  if (!totals.lines.length)
    return (
      <div className="ck-empty">
        <h2>Your cart is empty</h2>
        <p>Add a product to start your order.</p>
        <Link className="button" href="/products/">
          Browse products
        </Link>
      </div>
    );

  const tryPromo = () => {
    if (applyPromo(code)) {
      setCode("");
      setCodeError("");
    } else setCodeError(code.trim() ? "This promo code is not valid." : "Enter a promo code first.");
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      setError("Please complete the highlighted required fields.");
      form.reportValidity();
      return;
    }
    setError("");
    setBusy(true);
    const customer: Record<string, string> = {};
    new FormData(form).forEach((value, key) => {
      customer[key] = String(value).trim();
    });
    const order: Order = {
      id: "ZP-" + Date.now().toString(36).toUpperCase().slice(-6),
      createdAt: new Date().toISOString(),
      userEmail: user?.email ?? null,
      customer,
      promo,
      payment: "cash_on_delivery",
      totals,
      items: totals.lines.map((l) => ({
        slug: l.product.slug,
        name: label(l.product).title,
        qty: l.qty,
        unit: l.product.listedPrice.amount,
        line: l.gross - l.offer,
      })),
    };
    try {
      await submitOrder(order);
      saveOrder(order);
      setPlaced(order);
      clear();
    } catch {
      setError("We could not place your order. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="ck-grid">
      <form key={user?.email ?? "guest"} onSubmit={submit} noValidate>
        <h2>Customer details</h2>
        <label>
          Email <i>*</i>
          <input
            type="email"
            name="email"
            required
            autoComplete="email"
            defaultValue={user?.email ?? ""}
          />
        </label>
        <div className="two">
          <label>
            First name <i>*</i>
            <input
              name="first"
              required
              autoComplete="given-name"
              defaultValue={user?.name.trim().split(/\s+/)[0] ?? ""}
            />
          </label>
          <label>
            Last name <i>*</i>
            <input
              name="last"
              required
              autoComplete="family-name"
              defaultValue={user?.name.trim().split(/\s+/).slice(1).join(" ") ?? ""}
            />
          </label>
        </div>
        <label>
          Phone <i>*</i>
          <input
            type="tel"
            name="phone"
            required
            pattern="[0-9+\s\-]{8,16}"
            placeholder="01X XXXX XXXX"
            autoComplete="tel"
            defaultValue={user?.phone ?? ""}
          />
        </label>
        <h2>Delivery details</h2>
        <label>
          Country/Region <i>*</i>
          <select name="country" defaultValue="Egypt">
            <option>Egypt</option>
          </select>
        </label>
        <label>
          Address <i>*</i>
          <input name="address" required autoComplete="street-address" />
        </label>
        <div className="two">
          <label>
            City <i>*</i>
            <input name="city" required autoComplete="address-level2" />
          </label>
          <label>
            Region <i>*</i>
            <select name="region" required value={region} onChange={(e) => setRegion(e.target.value)}>
              <option value="" disabled>Select governorate</option>
              {REGIONS.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Zip / Postal code (optional)
          <input name="zip" autoComplete="postal-code" />
        </label>
        <h2>Payment</h2>
        <div className="opt">
          <span>
            Cash on delivery<small>Pay when your order arrives</small>
          </span>
        </div>
        <h2>Order total</h2>
        <div className="sum-end">
          <Breakdown totals={totals} promo={promo} />
        </div>
        {error && <p className="pmsg err">{error}</p>}
        <button className="button big" type="submit" disabled={busy}>
          {busy ? "Placing order…" : "Place order"}
        </button>
      </form>
      <aside className="sum" aria-label="Order summary">
        <h2>
          Order summary{" "}
          <small>
            ({totals.count} {totals.count === 1 ? "item" : "items"}){" "}
            <button type="button" className="lnk" onClick={openDrawer}>
              Edit
            </button>
          </small>
        </h2>
        <SummaryItems totals={totals} />
        <details className="promo-box" open={!!promo || undefined}>
          <summary>{promo ? "Promo code applied" : "Enter a promo code"}</summary>
          {promo ? (
            <p className="pmsg ok">
              {promo} applied{" "}
              <button type="button" className="lnk" onClick={removePromo}>
                Remove
              </button>
            </p>
          ) : (
            <>
              <div className="pform">
                <input
                  value={code}
                  placeholder="Promo code"
                  autoComplete="off"
                  aria-label="Promo code"
                  onChange={(e) => setCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      tryPromo();
                    }
                  }}
                />
                <button type="button" onClick={tryPromo}>
                  Apply
                </button>
              </div>
              {codeError && <p className="pmsg err">{codeError}</p>}
            </>
          )}
        </details>
      </aside>
    </div>
  );
}

function Confirmation({ order }: { order: Order }) {
  const c = order.customer;
  return (
    <div className="ok-box">
      <div className="tick">
        <Icon name="check" size={30} />
      </div>
      <p className="eyebrow">Order {order.id}</p>
      <h2>Thank you, {c.first}!</h2>
      <p>
        We have your order. Delivery to {c.address}, {c.city}, {c.region}.
      </p>
      <div className="sum">
        <SummaryItems totals={order.totals} />
        <Breakdown totals={order.totals} promo={order.promo} />
        <p className="saved">Payment: cash on delivery</p>
      </div>
      <p>
        <Link className="button" href="/products/">
          Continue shopping
        </Link>
      </p>
    </div>
  );
}
