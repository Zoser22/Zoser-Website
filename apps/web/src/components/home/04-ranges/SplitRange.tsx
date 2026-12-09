"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/motion/gsap";
import { Icon } from "@/components/shared/Icons";
import { useLang } from "@/lib/lang";

export type SplitPanel = {
  slug: string; // category slug
  eyebrow: string;
  title: string;
  text: string;
  link: string;
  background: string; // lifestyle photo
  pack: string; // box front photo
  product: string;
  productHref: string;
  price: string;
};

export function SplitRange({ panels }: { panels: SplitPanel[] }) {
  const { t } = useLang();
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    if (!el) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const cols = gsap.utils.toArray<HTMLElement>(".sr-panel", el);
      const packs = gsap.utils.toArray<HTMLElement>(".sr-pack", el);
      const copy = gsap.utils.toArray<HTMLElement>(".sr-copy > *", el);
      gsap.set(cols, { clipPath: "inset(0 0 100% 0 round 28px)" });
      gsap.set(packs, { y: 70, autoAlpha: 0, rotate: (i) => (i ? 5 : -5) });
      gsap.set(copy, { y: 26, autoAlpha: 0 });
      const intro = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 72%", once: true },
        defaults: { ease: "power3.out" },
      });
      intro
        .to(cols, { clipPath: "inset(0 0 0% 0 round 28px)", duration: 1, stagger: 0.12 })
        .to(packs, { y: 0, autoAlpha: 1, rotate: (i) => (i ? 3 : -3), duration: 0.9, stagger: 0.12 }, 0.25)
        .to(copy, { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.06 }, 0.4);
      // hover / focus: the active half grows, the other gives way
      const wide = window.matchMedia("(min-width: 901px)");
      const focus = (active: number | null) => {
        if (!wide.matches) return;
        cols.forEach((c, i) => {
          gsap.to(c, { flexGrow: active === null ? 1 : i === active ? 1.45 : 0.8, duration: 0.7, ease: "power3.out", overwrite: "auto" });
          gsap.to(packs[i], {
            y: active === i ? -14 : 0,
            scale: active === i ? 1.06 : 1,
            rotate: active === i ? 0 : i ? 3 : -3,
            duration: 0.7,
            ease: "power3.out",
            overwrite: "auto",
          });
        });
      };
      const offs = cols.map((c, i) => {
        const on = () => focus(i);
        const off = () => focus(null);
        c.addEventListener("pointerenter", on);
        c.addEventListener("pointerleave", off);
        c.addEventListener("focusin", on);
        c.addEventListener("focusout", off);
        return () => {
          c.removeEventListener("pointerenter", on);
          c.removeEventListener("pointerleave", off);
          c.removeEventListener("focusin", on);
          c.removeEventListener("focusout", off);
        };
      });
      return () => {
        offs.forEach((f) => f());
        intro.scrollTrigger?.kill();
        intro.kill();
        gsap.set([...cols, ...packs, ...copy], { clearProps: "all" });
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section
      className="split-range"
      data-section={t("Kids & adults", "الأطفال والكبار")}
      ref={root}
    >
      <div className="sr-grid">
        {panels.map((p, i) => {
          const isAdult = p.slug === "adult-vitamins";
          const eyebrow = isAdult
            ? t("Adult range", "فئة الكبار")
            : t("Kids’ range", "فئة الأطفال");
          const title = isAdult
            ? t("For every day, for every adult.", "لكل يوم، ولكل بالغ.")
            : t("Little ones, big growth.", "نمو صحي لصغارنا.");
          const text = isAdult
            ? t(
                "Sleep, eye care and skin care, made for adults.",
                "دعم النوم وصحة العين والعناية بالبشرة للكبار.",
              )
            : t(
                "Appetite, sleep and daily support, with flavours children accept.",
                "دعم الشهية والنوم والنمو اليومي بنكهات يحبها الأطفال.",
              );
          const cta = isAdult
            ? t("Explore adult products", "استكشف منتجات الكبار")
            : t("Explore kids’ products", "استكشف منتجات الأطفال");
          return (
            <div className={"sr-panel sr-" + i} key={p.slug}>
              <img className="sr-bg" src={p.background} alt="" loading="lazy" />
              <div className="sr-shade" />
              <div className="sr-inner">
                <div className="sr-copy">
                  <p className="eyebrow">
                    <span />
                    {eyebrow}
                  </p>
                  <h2>{title}</h2>
                  <p className="sr-text">{text}</p>
                  <span className="button">
                    {cta} <Icon name="arrow" />
                  </span>
                </div>
                <div className="sr-pack">
                  <img
                    src={p.pack}
                    alt={p.product + " packaging"}
                    loading="lazy"
                  />
                  <span>
                    <strong>{p.product}</strong>
                    {p.price && <small>{p.price}</small>}
                  </span>
                </div>
              </div>
              <Link
                className="sr-cover-link"
                href={"/categories/" + p.slug + "/"}
                aria-label={cta}
              />
            </div>
          );
        })}
      </div>
    </section>
  );
}
