"use client";
import Link from "next/link";
import { Logo } from "@/components/shared/Logo";
import { Social } from "@/components/layout/06-footer/Social";
import { useLang } from "@/lib/lang";

export function Footer() {
  const { t } = useLang();
  return (
    <footer>
      <div className="container footer-main">
        <div>
          <Link href="/" aria-label={t("Home", "الرئيسية")}>
            <Logo />
          </Link>
          <p>{t("For Pharmaceutical Industries", "للصناعات الدوائية")}</p>
          <Social />
        </div>
        <div>
          <h2>{t("Explore", "استكشف")}</h2>
          <Link href="/products/">{t("Products", "المنتجات")}</Link>
          <Link href="/shop/">{t("Shop", "المتجر")}</Link>
          <Link href="/about/">{t("About us", "عن الشركة")}</Link>
        </div>
        <div>
          <h2>{t("Company", "الشركة")}</h2>
          <Link href="/contact/">{t("Contact", "تواصل معنا")}</Link>
        </div>
        <div>
          <h2>{t("Head office", "المقر الرئيسي")}</h2>
          <p>
            {t(
              "93 Farid Semeka, floor 4, apartment 402",
              "93 فريد سميكة، الدور الرابع، شقة 402",
            )}
          </p>
          <a href="tel:+20222749277">+20 2 2274 9277</a>
          <a href="mailto:info@zoserpharma.com">info@zoserpharma.com</a>
        </div>
      </div>
      <div className="container copyright">
        {t(
          "© ZOSER Pharma for Pharmaceutical Industries",
          "© زوسر فارما للصناعات الدوائية",
        )}
      </div>
    </footer>
  );
}
