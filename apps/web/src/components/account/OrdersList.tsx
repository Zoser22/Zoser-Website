"use client";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { money } from "@/lib/store";

export function OrdersList() {
  const { user, ready, orders } = useAuth();
  if (!ready) return null;
  if (!user)
    return (
      <div className="ck-empty">
        <h2>Sign in to see your orders</h2>
        <p>Your orders are saved to your account.</p>
        <Link className="button" href="/account/">
          Sign in or create an account
        </Link>
      </div>
    );
  if (!orders.length)
    return (
      <div className="ck-empty">
        <h2>No orders yet</h2>
        <p>Orders you place while signed in will appear here.</p>
        <Link className="button" href="/products/">
          Browse products
        </Link>
      </div>
    );
  return (
    <div className="ordl">
      {orders.map((o) => (
        <article className="ord" key={o.id}>
          <div className="oh">
            <div>
              <strong>Order {o.id}</strong>
              <small>
                {new Date(o.createdAt).toLocaleString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                  hour: "numeric",
                  minute: "2-digit",
                })}
              </small>
            </div>
            <div className="ot">{money(o.totals.total)}</div>
          </div>
          <ul>
            {o.items.map((i) => (
              <li key={i.slug}>
                {i.qty} × {i.name}
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}
