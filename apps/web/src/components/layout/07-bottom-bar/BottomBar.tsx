"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/motion/gsap";
import { Icon } from "@/components/shared/Icons";

type Section = { label: string; el: Element };

export function BottomBar() {
  const path = usePathname();
  const bar = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const [active, setActive] = useState(0);
  const [labels, setLabels] = useState<string[]>([]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = bar.current;
    const bi = fill.current;
    if (!el || !bi) return;
    const sections: Section[] = [
      ...document.querySelectorAll("main [data-section]"),
    ].map((s) => ({ label: s.getAttribute("data-section") || "", el: s }));
    setLabels(sections.map((s) => s.label));
    setActive(0);
    gsap.set(el, { yPercent: 160, autoAlpha: 0 });
    let shown = false;
    const show = (on: boolean) => {
      if (on === shown) return;
      shown = on;
      gsap.to(el, {
        yPercent: on ? 0 : 160,
        autoAlpha: on ? 1 : 0,
        duration: reduced ? 0 : 0.5,
        ease: "power3.out",
        overwrite: true,
      });
    };
    const main = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 0,
      end: "max",
      onUpdate: (self) => {
        gsap.set(bi, { scaleX: self.progress });
        show(self.scroll() > Math.min(320, window.innerHeight * 0.4));
      },
    });
    const triggers = sections.map((s, i) =>
      ScrollTrigger.create({
        trigger: s.el,
        start: "top 55%",
        end: "bottom 55%",
        onToggle: (self) => self.isActive && setActive(i),
      }),
    );
    return () => {
      main.kill();
      triggers.forEach((t) => t.kill());
      gsap.killTweensOf(el);
    };
  }, [path]);

  return (
    <div className="bottom-bar" ref={bar} role="region" aria-label="Page progress">
      <div className="bb-track" aria-hidden="true">
        <span ref={fill} />
      </div>
      <div className="bb-body">
        <div className="bb-now" aria-live="polite">
          {labels.length > 0 ? (
            <>
              <small>
                {String(active + 1).padStart(2, "0")} / {String(labels.length).padStart(2, "0")}
              </small>
              <strong>{labels[active]}</strong>
            </>
          ) : (
            <strong>ZOSER Pharma</strong>
          )}
        </div>
        {labels.length > 1 && (
          <div className="bb-dots" aria-hidden="true">
            {labels.map((l, i) => (
              <i key={l + i} className={i === active ? "on" : undefined} />
            ))}
          </div>
        )}
        <Link href="/shop/" className="bb-cta">
          Shop now <Icon name="arrow" size={15} />
        </Link>
      </div>
    </div>
  );
}
