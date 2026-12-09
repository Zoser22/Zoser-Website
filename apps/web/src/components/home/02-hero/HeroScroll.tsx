"use client";
import { boxPhoto } from "@/lib/product-assets";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/motion/gsap";
import { Icon } from "@/components/shared/Icons";
import { useLang } from "@/lib/lang";

export type HeroItem = {
  slug: string;
  box: string;
  title: string;
  pack: string;
  range: string;
  price: string;
  blurb: string;
  titleAr: string;
  packAr: string;
  blurbAr: string;
};

// Glow colour behind each product (taken from its packaging)
const TINT: Record<string, string> = {
  liprone: "122, 42, 53",
  kids: "236, 106, 160",
  melatonin: "59, 79, 154",
  double: "90, 166, 122",
  eye: "74, 160, 200",
  kidssleep: "143, 123, 208",
  selenium: "212, 160, 74",
};

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

const BenefitIcon = ({ kind }: { kind: "range" | "pack" | "price" }) => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {kind === "range" && (
      <>
        <circle cx="12" cy="11" r="4" />
        <path d="M4.5 25c.6-4.4 3.6-7 7.5-7s6.9 2.6 7.5 7" />
        <circle cx="23" cy="12.5" r="3" />
        <path d="M22 18.2c3.2.2 5.2 2.2 5.6 5.8" />
      </>
    )}
    {kind === "pack" && (
      <>
        <path d="M16 3.5 27 9v14l-11 5.5L5 23V9z" />
        <path d="m5 9 11 5.5L27 9M16 14.5v14" />
      </>
    )}
    {kind === "price" && (
      <>
        <path d="M4 17V5.5a1.5 1.5 0 0 1 1.5-1.5H17l11 11-9.5 9.5z" />
        <circle cx="10" cy="10" r="1.6" />
      </>
    )}
  </svg>
);

export function HeroScroll({ items }: { items: HeroItem[] }) {
  const { t, isAr } = useLang();
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLElement>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const el = root.current;
    const st = stage.current;
    if (!el || !st) return;
    const n = items.length;
    const figs = gsap.utils.toArray<HTMLElement>(".hp-fig", el);
    const glows = gsap.utils.toArray<HTMLElement>(".hp-glow", el);
    const floats = gsap.utils.toArray<HTMLElement>(".hp-float", el);
    const intros = gsap.utils.toArray<HTMLElement>(".hp-intro", el);
    const shadow = el.querySelector<HTMLElement>(".hp-shadow");
    const texts = items.map((_, i) => gsap.utils.toArray<HTMLElement>(`.hs-text[data-i="${i}"]`, el));
    const proxy = { pos: 0 };

    // Where every product sits for the current scroll position `pos` (0 = first product is the main one).
    const place = () => {
      const W = st.clientWidth;
      const H = st.clientHeight;
      figs.forEach((fig, i) => {
        const d = i - proxy.pos;
        let x = 0, y = 0, s = 1, rot = 29, op = 1, z = 3;
        // Only one product is ever visible: the old one leaves first, then the next one arrives.
        if (d > 0) {
          // arriving (waiting off to the upper left)
          const t = clamp01(d);
          x = lerp(0, -0.07 * W, t); y = lerp(0, -0.04 * H, t); s = lerp(1, 0.93, t); rot = lerp(29, 21, t); op = clamp01(1 - 2 * t); z = 3;
        } else {
          // leaving (towards the lower right)
          const t = clamp01(-d);
          x = lerp(0, 0.08 * W, t); y = lerp(0, 0.04 * H, t); s = lerp(1, 0.93, t); rot = lerp(29, 37, t); op = clamp01(1 - 2 * t); z = 4;
        }
        gsap.set(fig, { x, y, scale: s, rotation: rot, autoAlpha: op, zIndex: z });
        fig.style.setProperty("--depth", String(1 - 0.5 * clamp01(Math.abs(d))));
        if (glows[i]) glows[i].style.opacity = String(clamp01(1 - Math.abs(d)));
      });
      const idx = Math.min(n - 1, Math.max(0, Math.round(proxy.pos)));
      if (count.current) count.current.textContent = String(idx + 1).padStart(2, "0");
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(st);

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      el.classList.add("hs-live");
      gsap.set(texts.flat(), { autoAlpha: 0, y: 28 });
      gsap.set(texts[0], { autoAlpha: 1, y: 0 });

      // ---- intro on load ----
      const q = (sel: string) => gsap.utils.toArray<HTMLElement>(`.hs-text[data-i="0"] ${sel}`, el);
      const title = q(".hs-title");
      const rest = [...q(".hs-tagline"), ...q(".hs-blurb"), ...q(".hs-benefit"), ...q(".hs-cta")];
      const bg = el.querySelector<HTMLElement>(".hp-bg");
      const count0 = el.querySelector<HTMLElement>(".hs-count");
      gsap.set(rest, { autoAlpha: 0, y: 34 });
      gsap.set(title, { autoAlpha: 0, y: 70, clipPath: "inset(0 0 100% 0)" });
      gsap.set(intros, { autoAlpha: 0, x: () => Math.round(window.innerWidth * 0.2), rotation: 16 });
      if (shadow) gsap.set(shadow, { autoAlpha: 0 });
      if (bg) gsap.set(bg, { autoAlpha: 0 });
      if (count0) gsap.set(count0, { autoAlpha: 0 });
      const intro = gsap.timeline({ defaults: { ease: "power3.out" } });
      if (bg) intro.to(bg, { autoAlpha: 1, duration: 0.9, ease: "power1.out" }, 0);
      intro
        .to(title, { autoAlpha: 1, y: 0, clipPath: "inset(0 0 -25% 0)", duration: 1.0 }, 0.25)
        .to(q(".hs-tagline"), { autoAlpha: 1, y: 0, duration: 0.7 }, 0.65)
        .to(q(".hs-blurb"), { autoAlpha: 1, y: 0, duration: 0.8 }, 0.85)
        .to(q(".hs-benefit"), { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.12 }, 1.05)
        .to(q(".hs-cta"), { autoAlpha: 1, y: 0, duration: 0.7 }, 1.45)
        .to(intros[0], { autoAlpha: 1, x: 0, rotation: 0, duration: 1.4, ease: "power3.out" }, 0.45)
        .to(intros[1], { autoAlpha: 1, x: 0, rotation: 0, duration: 1.3, ease: "power3.out" }, 0.9)
        .to(intros.slice(2), { autoAlpha: 1, x: 0, rotation: 0, duration: 0.01 }, 0.9);
      if (shadow) intro.to(shadow, { autoAlpha: 0.25, duration: 1.0, ease: "power1.out" }, 1.2);
      if (count0) intro.to(count0, { autoAlpha: 1, duration: 0.6 }, 1.5);

      // ---- idle float: 12px, 3.5s, sine, yoyo; shadow breathes with it ----
      const float = gsap.timeline({ repeat: -1, yoyo: true, defaults: { duration: 3.5, ease: "sine.inOut" } });
      float.fromTo(floats, { y: 6, rotation: -0.75 }, { y: -6, rotation: 0.75 }, 0);
      if (shadow) float.fromTo(shadow, { scaleX: 1 }, { scaleX: 0.9, opacity: 0.17 }, 0);

      // ---- mouse parallax (max 5deg), smoothed ----
      const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
      const mouse = { x: 0, y: 0 };
      const setVars = () => {
        st.style.setProperty("--mx", mouse.x.toFixed(4));
        st.style.setProperty("--my", mouse.y.toFixed(4));
      };
      const qx = gsap.quickTo(mouse, "x", { duration: 0.8, ease: "power3.out", onUpdate: setVars });
      const qy = gsap.quickTo(mouse, "y", { duration: 0.8, ease: "power3.out", onUpdate: setVars });
      const onMove = (e: PointerEvent) => {
        qx((e.clientX / window.innerWidth - 0.5) * 2);
        qy((e.clientY / window.innerHeight - 0.5) * 2);
      };
      if (fine) window.addEventListener("pointermove", onMove);

      // ---- scroll: the product changes, never turns ----
      const tl = gsap.timeline({ defaults: { ease: "none" }, onUpdate: place });
      for (let k = 0; k < n - 1; k++) {
        tl.to(proxy, { pos: k + 1, duration: 0.55, ease: "power2.inOut" }, k + 0.3);
        tl.to(texts[k], { autoAlpha: 0, y: -24, duration: 0.2, ease: "power2.in" }, k + 0.3);
        tl.to(texts[k + 1], { autoAlpha: 1, y: 0, duration: 0.3, ease: "power2.out" }, k + 0.52);
      }
      tl.to({}, { duration: 0.1 }, n - 0.1);
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: () => "+=" + Math.round(window.innerHeight * 0.62 * n),
        pin: st,
        scrub: 0.4,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        animation: tl,
      });
      const onLoad = () => ScrollTrigger.refresh();
      window.addEventListener("load", onLoad);
      return () => {
        window.removeEventListener("load", onLoad);
        window.removeEventListener("pointermove", onMove);
        trigger.kill();
        tl.kill();
        intro.kill();
        float.kill();
        el.classList.remove("hs-live");
        gsap.set([...texts.flat(), ...rest, ...title, ...intros, ...floats, ...[shadow, bg, count0].filter(Boolean)] as HTMLElement[], {
          clearProps: "opacity,visibility,transform,clipPath",
        });
        proxy.pos = 0;
        place();
      };
    });
    mm.add("(prefers-reduced-motion: reduce)", () => {
      // no motion: the first product, still
      proxy.pos = 0;
      place();
    });
    return () => {
      mm.revert();
      ro.disconnect();
    };
  }, [items]);

  return (
    <section
      className="hero hero-scroll"
      data-section={t("Home", "الرئيسية")}
      ref={root}
    >
      <div className="hs-stage" ref={stage}>
        <h1 className="sr-only">{t("ZOSER Pharma — pharmaceuticals and nutrition", "زوسر فارما — الأدوية والتغذية")}</h1>
        <div className="hp-bg" aria-hidden="true">
          {items.map((p) => (
            <span key={p.slug} className="hp-glow" style={{ ["--tint" as string]: TINT[p.box] ?? "219, 91, 41" }} />
          ))}
        </div>

        <div className="hs-left">
          <div className="hs-texts">
            {items.map((p, i) => {
              const rangeText =
                p.range === "Adult range"
                  ? t("Adult range", "فئة الكبار")
                  : t("Kids’ range", "فئة الأطفال");
              return (
                <div className="hs-text" key={p.slug} data-i={i}>
                  <p className="hs-title">
                    {isAr ? p.titleAr : p.title}
                  </p>
                  <p className="hs-tagline">
                    {rangeText}
                    {(isAr ? p.packAr : p.pack) ? " · " + (isAr ? p.packAr : p.pack) : ""}
                  </p>
                  <p className="hs-blurb">
                    {isAr ? p.blurbAr : p.blurb}
                  </p>
                  <ul className="hs-benefits">
                    <li className="hs-benefit">
                      <BenefitIcon kind="range" />
                      <span>{rangeText}</span>
                    </li>
                    <li className="hs-benefit">
                      <BenefitIcon kind="pack" />
                      <span>{(isAr ? p.packAr : p.pack) || "ZOSER Pharma"}</span>
                    </li>
                    <li className="hs-benefit">
                      <BenefitIcon kind="price" />
                      <span>{p.price}</span>
                    </li>
                  </ul>
                  <Link className="button hs-cta" href={"/products/" + p.slug + "/"}>
                    {t("Discover More", "اكتشف المزيد")} <Icon name="arrow" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>

        <div className="hp-stage" aria-hidden="true">
          <span className="hp-shadow" />
          {items.map((p, i) => (
            <div className="hp-fig" key={p.slug}>
              <div className="hp-intro">
                <div className="hp-float">
                  <div className="hp-par">
                    <img src={boxPhoto(p.box)} alt="" fetchPriority={i < 2 ? "high" : "auto"} draggable={false} />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="hs-count" aria-hidden="true">
          <b ref={count}>01</b>
          <span> / {String(items.length).padStart(2, "0")}</span>
        </p>
        <div className="hs-hint" aria-hidden="true">
          <span>{t("Scroll", "مرّر للأسفل")}</span>
        </div>
      </div>
    </section>
  );
}
