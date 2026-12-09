"use client";
import Link from "next/link";
import { label, price, type Product } from "@/lib/catalog";
import { Icon } from "@/components/shared/Icons";
import { QuickAdd } from "@/components/store/cart/QuickAdd";
import { useLang } from "@/lib/lang";

export function ProductCard({ product }: { product: Product }) {
  const { t, isAr } = useLang();
  const { title, pack, range } = label(product, isAr);
  const rangeLabel =
    range === "Adult range"
      ? t("Adult range", "فئة الكبار")
      : t("Kids’ range", "فئة الأطفال");
  const href = "/products/" + product.slug + "/";
  const alt = product.gallery[1];
  return (
    <article className="card">
      <div className="card-media">
        <Link href={href} className="card-photo" tabIndex={-1} aria-hidden="true">
          <img
            loading="lazy"
            width="640"
            height="800"
            src={product.gallery[0].path}
            alt={title + " packaging"}
          />
          {alt && (
            <img
              className="card-alt"
              loading="lazy"
              width="640"
              height="800"
              src={alt.path}
              alt=""
            />
          )}
        </Link>
        <QuickAdd
          slug={product.slug}
          image={product.gallery[0].path}
          title={title}
        />
      </div>
      <Link href={href} className="card-link">
        <div className="card-meta">
          <span>{rangeLabel}</span>
          {pack && <span>{pack}</span>}
        </div>
        <h3 dir={isAr ? "rtl" : "ltr"}>{title}</h3>
        <div className="card-foot">
          <strong>{price(product)}</strong>
          <span className="round">
            <Icon name="arrow" size={16} />
          </span>
        </div>
      </Link>
    </article>
  );
}
