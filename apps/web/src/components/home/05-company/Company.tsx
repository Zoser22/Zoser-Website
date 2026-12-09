"use client";
import Link from "next/link";
import { Icon } from "@/components/shared/Icons";
import { useLang } from "@/lib/lang";

export function Company() {
  const { t } = useLang();
  return (
    <section className="about-band" data-section={t("About ZOSER", "عن زوسر")}>
      <div className="container about-row">
        <div>
          <p className="eyebrow">
            <span />
            {t("Our company", "شركتنا")}
          </p>
          <h2>{t("Inspired by patients’ needs.", "مستوحاة من احتياجات المرضى.")}</h2>
        </div>
        <div>
          <p>
            {t(
              "Rooted in Egypt, ZOSER Pharma brings pharmaceuticals, medical nutrition and supplements to the people who need them.",
              "من قلب مصر، تقدم زوسر فارما المستحضرات الدوائية والتغذية العلاجية والمكملات الغذائية بجودة موثوقة لكل من يحتاجها.",
            )}
          </p>
          <Link href="/about/" className="text-link">
            {t("About ZOSER", "عن زوسر فارما")} <Icon name="arrow" />
          </Link>
        </div>
      </div>
    </section>
  );
}
