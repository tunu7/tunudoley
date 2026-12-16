"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { img } from "@/lib/images";
import { Atom } from "./Glyphs";

/** The brand arch, taken apart: four layers at different depths that turn with the pointer. */
export function HeroArt() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    let frame = 0;
    let x = 0, y = 0, tx = 0, ty = 0;
    const tick = () => {
      x += (tx - x) * 0.07;
      y += (ty - y) * 0.07;
      el.style.setProperty("--mx", x.toFixed(3));
      el.style.setProperty("--my", y.toFixed(3));
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0;
    };
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = (e.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div ref={ref} className="hero-art">
      <div className="hero-art-rig">
        <span className="arch hero-art-layer bg-forest" style={{ "--z": -1.5 } as React.CSSProperties} />
        <span className="arch hero-art-layer" style={{ "--z": -0.5 } as React.CSSProperties}>
          <Image
            src={img.hero}
            alt="Clouds over Southeast Asia at sunrise, seen from orbit"
            fill
            sizes="(min-width: 768px) 22rem, 12rem"
            placeholder="blur"
            preload
            className="object-cover"
          />
        </span>
        <span className="arch hero-art-layer hero-art-glass" style={{ "--z": 0.5 } as React.CSSProperties}>
          <Atom className="absolute inset-x-[8%] top-[26%] text-paper" />
        </span>
        <span className="hero-art-layer hero-art-front" style={{ "--z": 1.5 } as React.CSSProperties}>
          <span className="arch absolute inset-0 border border-forest/50" />
          <span className="hero-chip left-[-18%] top-[30%]">AI agents</span>
          <span className="hero-chip right-[-20%] top-[56%]" style={{ animationDelay: "-2s" }}>Products</span>
          <span className="hero-chip bottom-[7%] left-[-10%]" style={{ animationDelay: "-4s" }}>Direction</span>
        </span>
      </div>
    </div>
  );
}
