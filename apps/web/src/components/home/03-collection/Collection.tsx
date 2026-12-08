"use client";
import Link from "next/link";
import { Icon } from "@/components/shared/Icons";
import { featured } from "@/lib/catalog";
import { ProductCard } from "@/components/store/catalog/ProductCard";
import { useLang } from "@/lib/lang";

export function Collection() {
  const { t } = useLang();
  return (
    <section
      className="container section"
      data-section={t("Our range", "منتجاتنا")}
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">
            <span />
            {t("Product collection", "تشكيلة المنتجات")}
          </p>
          <h2>{t("Explore the range", "استكشف المنتجات")}</h2>
        </div>
        <Link className="text-link" href="/products/">
          {t("All products", "كل المنتجات")} <Icon name="arrow" />
        </Link>
      </div>
      <div className="card-grid card-grid--range">
        {featured.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </section>
  );
}
