"use client";

import { useEffect, useRef } from "react";
import { createLiquid } from "./symbiote";

/** The brand's living mark: a mass of black liquid that reaches for the pointer. */
export function HeroArt({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const liquid = createLiquid(window.innerWidth < 768 ? 0.55 : 0.6);
    if (!liquid) return;
    el.appendChild(liquid.canvas);
    el.dataset.live = "";
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let visible = true;
    let x = 0, y = 0, tx = 0, ty = 0;
    const tick = () => {
      x += (tx - x) * 0.06;
      y += (ty - y) * 0.06;
      if (visible && !document.hidden) liquid.draw(x, y);
      frame = still ? 0 : requestAnimationFrame(tick);
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      tx = (e.clientX - r.left - r.width / 2) / (r.width * 0.7);
      ty = -(e.clientY - r.top - r.height / 2) / (r.height * 0.7);
    };
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
    });
    seen.observe(el);
    tick();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onMove);
      liquid.destroy();
      delete el.dataset.live;
    };
  }, []);

  return <div ref={ref} className={`hero-art ${className}`} aria-hidden="true" />;
}
