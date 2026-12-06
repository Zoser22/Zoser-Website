"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useCallback } from "react";
import { Icon } from "./Icons";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { products, label, featured } from "@/lib/catalog";

// ─── Mega menu (Products hover panel) ───────────────────────────────────────
function MegaMenu({ onClose }: { onClose: () => void }) {
  const groups = [
    { slug: "kids-vitamins", label: "Kids' range" },
    { slug: "adult-vitamins", label: "Adult range" },
  ];
  const promoProduct = featured[0]; // Double Care Skin Gel
  const { title } = label(promoProduct);

  return (
    <div className="pill-mega" role="dialog" aria-label="Products menu">
      {/* Left — featured image */}
      <div className="pill-mega-img">
        <img
          src={promoProduct.gallery[0].path}
          alt={title}
          width={280}
          height={280}
        />
      </div>

      {/* Middle — link columns */}
      <div className="pill-mega-links">
        {groups.map((g) => (
          <div key={g.slug} className="pill-mega-group">
            <p className="pill-mega-label">{g.label}</p>
            {products
              .filter((p) => p.categories.includes(g.slug))
              .map((p) => (
                <Link
                  key={p.slug}
                  href={"/products/" + p.slug + "/"}
                  onClick={onClose}
                  className="pill-mega-link"
                >
                  {label(p).title}
                </Link>
              ))}
            <Link
              href={"/categories/" + g.slug + "/"}
              onClick={onClose}
              className="pill-mega-all"
            >
              All {g.label} →
            </Link>
          </div>
        ))}
      </div>

      {/* Right — promo card */}
      <div className="pill-mega-promo">
        <img
          src={promoProduct.gallery[0].path}
          alt={title}
          width={120}
          height={120}
        />
        <p className="pill-mega-promo-name">{title}</p>
        <Link
          href={"/products/" + promoProduct.slug + "/"}
          onClick={onClose}
          className="pill-mega-promo-btn"
        >
          Shop now →
        </Link>
      </div>
    </div>
  );
}

// ─── Pill Nav ────────────────────────────────────────────────────────────────
export function PillNav() {
  const path = usePathname();
  const { totals } = useCart();
  const { user } = useAuth();
  const [megaOpen, setMegaOpen] = useState(false);
  const [lang, setLang] = useState<"EN" | "AR">("EN");
  const [mobileOpen, setMobileOpen] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);

  // close mega on route change
  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [path]);

  // close mega on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMegaOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  const isActive = useCallback(
    (href: string) =>
      href === "/" ? path === "/" : path === href || path.startsWith(href),
    [path]
  );

  const productsActive =
    path.startsWith("/products/") || path.startsWith("/categories/");

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>

      <nav
        ref={navRef}
        className={"pill-nav" + (mobileOpen ? " mobile-open" : "")}
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link href="/" className="pill-nav-logo" aria-label="ZOSER Pharma home">
          <img src="/brand/zoser-logo-white.png" alt="ZOSER Pharma" width={36} height={36} />
        </Link>

        {/* Nav items */}
        <div className="pill-nav-items">
          <Link href="/" className={"pill-item" + (isActive("/") && path === "/" ? " active" : "")}>
            Home
          </Link>

          {/* Products — hover to open mega */}
          <div
            className={"pill-item pill-products" + (productsActive ? " active" : "") + (megaOpen ? " mega-open" : "")}
            onMouseEnter={() => setMegaOpen(true)}
            onMouseLeave={() => setMegaOpen(false)}
          >
            <Link href="/products/">Products</Link>
            {megaOpen && <MegaMenu onClose={() => setMegaOpen(false)} />}
          </div>

          <Link href="/about/" className={"pill-item" + (isActive("/about/") ? " active" : "")}>
            About
          </Link>

          <Link href="/contact/" className={"pill-item" + (isActive("/contact/") ? " active" : "")}>
            Contact
          </Link>
        </div>

        {/* Right actions */}
        <div className="pill-nav-right">
          {/* Language toggle */}
          <button
            className="pill-lang"
            onClick={() => setLang(lang === "EN" ? "AR" : "EN")}
            aria-label="Switch language"
          >
            {lang === "EN" ? "AR" : "EN"}
          </button>

          {/* Cart */}
          <Link
            href="/checkout/"
            className="pill-cart-btn"
            aria-label={"Cart, " + totals.count + " items"}
          >
            <Icon name="cart" size={18} />
            {totals.count > 0 && <b className="pill-badge">{totals.count}</b>}
          </Link>

          {/* Account */}
          <Link
            href="/account/"
            className="pill-icon-btn"
            aria-label={user ? "My profile" : "Sign in"}
          >
            <Icon name="user" size={18} />
          </Link>

          {/* Shop now CTA */}
          <Link href="/shop/" className="pill-cta">
            Shop now <Icon name="arrow" size={14} />
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="pill-mobile-toggle"
          aria-label="Toggle navigation"
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          <Icon name={mobileOpen ? "close" : "menu"} />
        </button>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="pill-mobile-drawer">
          <Link href="/" onClick={() => setMobileOpen(false)}>Home</Link>
          <Link href="/products/" onClick={() => setMobileOpen(false)}>Products</Link>
          <Link href="/about/" onClick={() => setMobileOpen(false)}>About</Link>
          <Link href="/contact/" onClick={() => setMobileOpen(false)}>Contact</Link>
          <Link href="/shop/" onClick={() => setMobileOpen(false)} className="pill-cta">Shop now</Link>
        </div>
      )}
    </>
  );
}
