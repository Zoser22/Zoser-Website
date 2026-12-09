"use client";
import { useState } from "react";
import { AddToCart } from "@/components/store/cart/AddToCart";
import { useLang } from "@/lib/lang";
import {
  PRODUCT_VARIANTS,
  type ProductInfoSection,
} from "@/lib/product-details";

type Props = {
  slug: string;
  image: string;
  title: string;
  pack: string;
  range: string;
  basePrice: number;
  description: string;
  source: string;
  details: ProductInfoSection[];
};

function nowrapLatin(text: string) {
  return text.split(/(\([A-Za-z0-9 &.\-]+\))/).map((part, i) =>
    /^\([A-Za-z0-9 &.\-]+\)$/.test(part) ? (
      <bdi key={i} className="latin-nowrap">
        {part}
      </bdi>
    ) : (
      part
    ),
  );
}

export function ProductPurchase({
  slug,
  image,
  title,
  pack,
  range,
  basePrice,
  description,
  source,
  details,
}: Props) {
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  const variants = PRODUCT_VARIANTS[slug];
  const [selectedSlug, setSelectedSlug] = useState(
    variants ? variants[0].slug : slug,
  );
  const activeVariant = variants?.find((v) => v.slug === selectedSlug);
  const displayPack = activeVariant ? activeVariant.sizeLabel : pack;
  const displayPrice = activeVariant ? activeVariant.price : basePrice;
  const rangeLabel =
    range === "Adult range"
      ? t("Adult range", "فئة الكبار")
      : t("Kids’ range", "فئة الأطفال");

  return (
    <div className="detail-copy">
      <p className="eyebrow">
        <span />
        {rangeLabel}
      </p>
      <h1 dir="rtl">{nowrapLatin(title)}</h1>
      {displayPack && (
        <p className="pack" dir="rtl">
          {displayPack}
        </p>
      )}
      <p className="detail-price">
        {displayPrice.toLocaleString("en-EG")} EGP
      </p>

      {variants && (
        <div className="size-picker" dir="rtl" aria-label="اختر الحجم">
          <span className="size-picker-label">الحجم:</span>
          <div className="size-pills" role="radiogroup" aria-label="الحجم">
            {variants.map((v) => {
              const active = v.slug === selectedSlug;
              return (
                <button
                  key={v.slug}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={"size-pill" + (active ? " is-active" : "")}
                  onClick={() => setSelectedSlug(v.slug)}
                >
                  <strong>{v.sizeLabel}</strong>
                  <span>{v.price.toLocaleString("en-EG")} ج.م</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <p
        className={"prose short-desc" + (open ? " is-open" : "")}
        dir="rtl"
      >
        {description}
      </p>
      <button
        type="button"
        className="short-desc-toggle"
        dir="rtl"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "عرض أقل" : "عرض المزيد"}
      </button>
      <AddToCart slug={selectedSlug} image={image} />
      <p className="fine">
        {t(
          "Prices in EGP. Delivery fee is shown at checkout.",
          "الأسعار بالجنيه المصري. تُحسب مصاريف التوصيل عند إتمام الطلب.",
        )}
      </p>

      <details open={false}>
        <summary>{t("Product information", "معلومات المنتج")}</summary>
        {details.length > 0 ? (
          <div className="product-info-ar" dir="rtl">
            {details.map((sec) => (
              <div key={sec.heading} className="pi-section">
                <h4>{sec.heading}</h4>
                <ul>
                  {sec.items.map((item, idx) => (
                    <li key={idx}>
                      {item.label ? (
                        <>
                          <strong>{item.label}: </strong>
                          {item.text}
                        </>
                      ) : (
                        item.text
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <p>
            For ingredients, usage instructions and package details, see the{" "}
            <a href={source}>official product listing</a>.
          </p>
        )}
      </details>

      <details>
        <summary>{t("Ask about this product", "استفسر عن هذا المنتج")}</summary>
        <p>
          {t("Contact the product team at ", "تواصل مع فريق المنتجات عبر ")}
          <a href="mailto:Admin@zoserpharma.com">Admin@zoserpharma.com</a>.
        </p>
      </details>
    </div>
  );
}
