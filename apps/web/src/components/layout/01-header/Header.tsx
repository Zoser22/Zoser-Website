"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/components/shared/Icons";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/lib/auth";
import { products, label } from "@/lib/catalog";
import { Logo } from "@/components/shared/Logo";
import { useLang } from "@/lib/lang";

const nav = [
  { en: "Home", ar: "الرئيسية", href: "/" },
  { en: "About us", ar: "عن الشركة", href: "/about/" },
  { en: "Contact", ar: "تواصل معنا", href: "/contact/" },
];
const groups = [
  {
    slug: "kids-vitamins",
    en: "Kids",
    ar: "الأطفال",
    allEn: "View all kids’ products",
    allAr: "عرض كل منتجات الأطفال",
  },
  {
    slug: "adult-vitamins",
    en: "Adults",
    ar: "الكبار",
    allEn: "View all adult products",
    allAr: "عرض كل منتجات الكبار",
  },
];
function ProductsMenu({
  active,
  onNavigate,
}: {
  active: boolean;
  onNavigate: () => void;
}) {
  const { t, isAr } = useLang();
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
        {t("Products", "المنتجات")}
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
              {t(g.en, g.ar)}
              <Icon name="chevron" size={13} />
            </button>
            <div className="mega-sub">
              {products
                .filter((p) => p.categories.includes(g.slug))
                .map((p) => (
                  <Link key={p.slug} href={"/products/" + p.slug + "/"} onClick={go}>
                    {label(p, isAr).title}
                    <small>{label(p, isAr).pack}</small>
                  </Link>
                ))}
              <Link
                className="mega-all"
                href={"/categories/" + g.slug + "/"}
                onClick={go}
              >
                {t(g.allEn, g.allAr)}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export function Header() {
  const path = usePathname();
  const { totals } = useCart();
  const { user } = useAuth();
  const { lang, setLang, t } = useLang();
  const [panel, setPanel] = useState<"search" | "menu" | null>(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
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
        {t("Skip to content", "تخطَّ إلى المحتوى")}
      </a>
      <header className={"header" + (scrolled ? " scrolled" : "")}>
        <div className="header-row">
          <Link href="/" aria-label="ZOSER Pharma home">
            <Logo />
          </Link>
          <nav
            className={panel === "menu" ? "main-nav opened" : "main-nav"}
            id="main-nav"
            aria-label="Main navigation"
          >
            {nav.map(({ en, ar, href }) => {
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
                  {t(en, ar)}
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
              {t("Shop", "المتجر")}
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
              aria-label={t("Product name", "اسم المنتج")}
              placeholder={t("Search the product range…", "ابحث في المنتجات…")}
            />
            <button className="button">{t("Search", "بحث")}</button>
          </form>
        )}
      </header>
    </>
  );
}
