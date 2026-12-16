"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { img } from "@/lib/images";
import { glyphs, type GlyphName } from "./Glyphs";

/** Bottom plate first: the page is read by taking the object apart from the top down. */
const LAYERS: { id: string; label: string; icon: GlyphName }[] = [
  { id: "principles", label: "Rules", icon: "Prism" },
  { id: "work", label: "Work with me", icon: "Chip" },
  { id: "ventures", label: "The work", icon: "Network" },
  { id: "about", label: "Manifesto", icon: "Code" },
  { id: "top", label: "Founder", icon: "Atom" },
];

const clamp = (n: number) => Math.min(1, Math.max(0, n));

/**
 * The exploded view. Five plates that start as one object, separate as the hero scrolls
 * away (--e: 0 → 1), and pull out whichever plate belongs to the section being read.
 */
export function ExplodedStage() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState("top");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const sections = LAYERS.map((l) => document.getElementById(l.id));
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      const t = clamp(window.scrollY / (vh * 0.7));
      el.style.setProperty("--e", (t * t * (3 - 2 * t)).toFixed(4));

      // The active section is the last one whose top has crossed the reading line.
      const line = vh * (window.innerWidth >= 1024 ? 0.5 : 0.72);
      let next = "top";
      let best = -Infinity;
      sections.forEach((s, i) => {
        if (!s) return;
        const top = s.getBoundingClientRect().top;
        if (top <= line && top > best) {
          best = top;
          next = LAYERS[i].id;
        }
      });
      setActive(next);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Drag sideways to spin the object. A drag must not count as a click on a plate.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let startX = 0;
    let startSpin = 0;
    let spin = 0;
    let id: number | null = null;
    let moved = false;
    const down = (e: PointerEvent) => {
      if (id !== null || e.button !== 0) return;
      id = e.pointerId;
      startX = e.clientX;
      startSpin = spin;
      moved = false;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) {
        moved = true;
        el.setPointerCapture(e.pointerId);
        el.dataset.dragging = "true";
      }
      spin = startSpin + dx * 0.4;
      el.style.setProperty("--spin", `${spin.toFixed(1)}deg`);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return;
      id = null;
      delete el.dataset.dragging;
    };
    const click = (e: MouseEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };
    el.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    return () => {
      el.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
    };
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;
    const onMove = (e: PointerEvent) => {
      el.style.setProperty("--mx", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
      el.style.setProperty("--my", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div ref={ref} className="stage" aria-hidden="true">
      <div className="stage-object">
        <span className="stage-axis" />
        {LAYERS.map((l, i) => {
          const Icon = glyphs[l.icon];
          return (
            <a
              key={l.id}
              href={`#${l.id}`}
              tabIndex={-1}
              draggable={false}
              className="plate"
              data-active={l.id === active}
              style={{ "--i": i } as React.CSSProperties}
            >
              <span className="plate-face">
                {l.id === "top" ? (
                  <span className="plate-window arch">
                    <Image src={img.hero} alt="" fill sizes="(min-width: 1024px) 16rem, 30vw" preload draggable={false} className="object-cover" />
                    <Icon className="plate-icon text-paper/80" />
                  </span>
                ) : (
                  <Icon className="plate-icon" />
                )}
              </span>
              <span className="plate-tag label">
                {String(LAYERS.length - i).padStart(2, "0")}
                <span className="plate-name">{l.label}</span>
              </span>
            </a>
          );
        })}
      </div>
      <p className="stage-hint label">Drag to rotate</p>
    </div>
  );
}
