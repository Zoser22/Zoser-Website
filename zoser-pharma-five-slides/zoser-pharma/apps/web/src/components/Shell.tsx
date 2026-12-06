"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./Icons";
import { offerPath } from "@/lib/catalog";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { products, label } from "@/lib/catalog";
import { Social } from "./Social";

const nav = [
  ["Home", "/"],
  ["About us", "/about/"],
  ["Contact", "/contact/"],
];
const groups = [
  { slug: "kids-vitamins", name: "Kids", all: "View all kids’ products" },
  { slug: "adult-vitamins", name: "Adults", all: "View all adult products" },
];
function ProductsMenu({
  active,
  onNavigate,
}: {
  active: boolean;
  onNavigate: () => void;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const [shut, setShut] = useState(false);
  const go = () => {
    setShut(true);
    setOpen(null);
    onNavigate();
  };
  return (
    <div
      className={"nav-item" + (shut ? " shut" : "")}
      onMouseLeave={() => setShut(false)}
    >
      <Link
        href="/products/"
        aria-current={active ? "page" : undefined}
        onClick={go}
      >
        Products
      </Link>
      <div className="mega">
        {groups.map((g) => (
          <div
            key={g.slug}
            className={"mega-group" + (open === g.slug ? " open" : "")}
          >
            <button
              type="button"
              className="mega-top"
              aria-expanded={open === g.slug}
              onClick={() => setOpen(open === g.slug ? null : g.slug)}
            >
              {g.name}
              <Icon name="chevron" size={13} />
            </button>
            <div className="mega-sub">
              {products
                .filter((p) => p.categories.includes(g.slug))
                .map((p) => (
                  <Link key={p.slug} href={"/products/" + p.slug + "/"} onClick={go}>
                    {label(p).title}
                    <small>{label(p).pack}</small>
                  </Link>
                ))}
              <Link
                className="mega-all"
                href={"/categories/" + g.slug + "/"}
                onClick={go}
              >
                {g.all}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="logo">
      <img
        alt="ZOSER Pharma"
        src={light ? "/brand/zoser-logo-white.png" : "/brand/zoser-logo.png"}
        width="1080"
        height="1080"
      />
    </span>
  );
}
export function Header() {
  const path = usePathname();
  const { totals } = useCart();
  const { user } = useAuth();
  const [panel, setPanel] = useState<"search" | "menu" | null>(null);
  const field = useRef<HTMLInputElement>(null);
  const searchButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setPanel(null);
  }, [path]);
  useEffect(() => {
    if (!panel) return;
    if (panel === "search") field.current?.focus();
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPanel(null);
        (panel === "search" ? searchButton : menuButton).current?.focus();
      }
    };
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [panel]);
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="promo">
        <Link href={offerPath}>
          <Icon name="tag" size={15} />
          <strong>Black Friday</strong>
          <span>Buy 2 Double Care gels, get 1 free</span>
          <Icon name="arrow" size={15} />
        </Link>
      </div>
      <header className="header">
        <div className="container header-row">
          <Link href="/" aria-label="ZOSER Pharma home">
            <Logo />
          </Link>
          <nav
            className={panel === "menu" ? "main-nav opened" : "main-nav"}
            id="main-nav"
            aria-label="Main navigation"
          >
            {nav.map(([name, href]) => {
              const active =
                href === "/"
                  ? path === "/"
                  : path === href.slice(0, -1) || path.startsWith(href);
              const link = (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setPanel(null)}
                >
                  {name}
                </Link>
              );
              return href === "/" ? (
                [
                  link,
                  <ProductsMenu
                    key="products"
                    active={
                      path.startsWith("/products/") ||
                      path.startsWith("/categories/")
                    }
                    onNavigate={() => setPanel(null)}
                  />,
                ]
              ) : (
                link
              );
            })}
          </nav>
          <div className="header-actions">
            <button
              ref={searchButton}
              className="icon-button"
              aria-label="Search products"
              aria-expanded={panel === "search"}
              onClick={() => setPanel(panel === "search" ? null : "search")}
            >
              <Icon name={panel === "search" ? "close" : "search"} />
            </button>
            <Link
              href="/orders/"
              className="icon-button orders-btn"
              aria-label="My orders"
              title="My orders"
            >
              <Icon name="orders" />
            </Link>
            <Link
              href="/account/"
              className={"icon-button acct-btn" + (user ? " on" : "")}
              aria-label={user ? "My profile" : "Sign in or create account"}
              title={user ? "My profile" : "Sign in / Create account"}
            >
              <Icon name="user" />
            </Link>
            <Link
              href="/checkout/"
              className="icon-button cart-btn"
              aria-label={"Cart, " + totals.count + " items. Go to checkout"}
            >
              <span className="cart-ic">
                <Icon name="cart" />
                {totals.count > 0 && <b className="badge">{totals.count}</b>}
              </span>
            </Link>
            <Link href="/shop/" className="shop-button">
              <Icon name="bag" size={17} />
              Shop
            </Link>
            <button
              ref={menuButton}
              className="icon-button mobile-only"
              aria-label="Toggle navigation"
              aria-controls="main-nav"
              aria-expanded={panel === "menu"}
              onClick={() => setPanel(panel === "menu" ? null : "menu")}
            >
              <Icon name={panel === "menu" ? "close" : "menu"} />
            </button>
          </div>
        </div>
        {panel === "search" && (
          <form
            className="header-search"
            action="/shop/"
            method="get"
            role="search"
          >
            <input
              ref={field}
              type="search"
              name="q"
              aria-label="Product name"
              placeholder="Search the product range…"
            />
            <button className="button">Search</button>
          </form>
        )}
      </header>
    </>
  );
}
export function Footer() {
  return (
    <footer>
      <div className="container footer-main">
        <div>
          <Link href="/" aria-label="Home">
            <Logo />
          </Link>
          <p>For Pharmaceutical Industries</p>
          <Social />
        </div>
        <div>
          <h2>Explore</h2>
          <Link href="/products/">Products</Link>
          <Link href="/shop/">Shop</Link>
          <Link href="/about/">About us</Link>
        </div>
        <div>
          <h2>Company</h2>
          <Link href="/careers/">Careers</Link>
          <Link href="/contact/">Contact</Link>
        </div>
        <div>
          <h2>Head office</h2>
          <p>93 Farid Semeka, floor 4, apartment 402</p>
          <a href="tel:+20222749277">+20 2 2274 9277</a>
          <a href="mailto:info@zoserpharma.com">info@zoserpharma.com</a>
        </div>
      </div>
      <div className="container copyright">
        © ZOSER Pharma for Pharmaceutical Industries
      </div>
    </footer>
  );
}
