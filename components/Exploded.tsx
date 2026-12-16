"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef } from "react";
import { glyphs, type GlyphName } from "./Glyphs";

type Layer = { id: string; label: string; icon: GlyphName; photo: StaticImageData; content: React.ReactNode };

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Scroll distance per section, in viewports. */
const STEP = 1.3;
/** Share of each step, at both ends, where the section rests flat and readable. */
const DWELL = 0.22;

/**
 * One section per screen, each of them a layer of the same object. At rest a layer lies flat
 * and shows its content; between sections it tilts back, the stack explodes, and the next layer
 * comes forward. Without JS, with reduced motion or on very short screens, the layers are
 * ordinary stacked sections.
 */
export function Exploded({ layers }: { layers: Layer[] }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = ref.current;
    if (!track) return;
    const rig = track.querySelector<HTMLElement>(".rig")!;
    const plates = Array.from(track.querySelectorAll<HTMLElement>(".layer"));
    const scene = track.querySelector<HTMLElement>(".scene")!;
    const ghost = track.querySelector<HTMLElement>(".ghost")!;
    const ticks = Array.from(track.querySelectorAll<HTMLElement>(".ticks a"));
    const query = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 560px)");
    let frame = 0;

    const step = () => window.innerHeight * STEP;
    const top = () => track.getBoundingClientRect().top + window.scrollY;
    const go = (i: number, behavior: ScrollBehavior) => window.scrollTo({ top: top() + i * step(), behavior });

    const update = () => {
      frame = 0;
      if (!query.matches) return;
      const raw = Math.min(layers.length - 1, Math.max(0, -track.getBoundingClientRect().top / step()));
      const k = Math.floor(raw);
      const s = smooth(clamp((raw - k - DWELL) / (1 - 2 * DWELL)));
      const f = k + s;
      const x = smooth(clamp(Math.sin(Math.PI * s) * 1.5));
      const phone = window.innerWidth < 768;
      const gap = x * (phone ? 190 : 230);
      const near = Math.round(f);

      scene.style.setProperty("--x", x.toFixed(3));
      ghost.textContent = layers[Math.min(layers.length - 1, k + 1)].label;
      ghost.style.transform = `translateX(${((0.5 - s) * 30).toFixed(2)}%)`;
      rig.style.transform = `scale(${1 - x * (phone ? 0.42 : 0.56)}) rotateX(${x * 56}deg) rotateZ(${x * -38}deg)`;
      plates.forEach((p, i) => {
        const d = i - f;
        const a = Math.abs(d);
        p.style.transform = `translateZ(${(-d * gap).toFixed(1)}px) rotateZ(${(d * x * 11).toFixed(2)}deg)`;
        p.style.opacity = (a < 0.001 ? 1 : x * clamp(3.6 - a) + (1 - x) * clamp(1 - a * 2)).toFixed(3);
        p.style.setProperty("--x", x.toFixed(3));
        p.dataset.active = String(i === near);
        p.dataset.rest = String(i === near && x < 0.04);
      });
      ticks.forEach((t, i) => (t.dataset.active = String(i === near)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    const indexOf = (hash: string) => layers.findIndex((l) => `#${l.id}` === hash);
    const onClick = (e: MouseEvent) => {
      if (!query.matches || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.('a[href^="#"]');
      const i = a ? indexOf(a.getAttribute("href")!) : -1;
      if (i < 0) return;
      e.preventDefault();
      history.pushState(null, "", `#${layers[i].id}`);
      go(i, "smooth");
    };
    // Keyboard users can tab into a layer that is not on screen yet: bring it forward.
    const onFocus = (e: FocusEvent) => {
      if (!query.matches) return;
      const i = plates.findIndex((p) => p.contains(e.target as Node));
      if (i >= 0 && plates[i].dataset.rest !== "true") go(i, "instant");
    };
    const setMode = () => {
      if (query.matches) {
        track.dataset.mode = "3d";
        track.style.height = `calc(${(layers.length - 1) * STEP * 100}svh + 100svh)`;
        update();
      } else {
        delete track.dataset.mode;
        track.style.height = "";
        rig.style.transform = "";
        scene.removeAttribute("style");
        plates.forEach((p) => p.removeAttribute("style"));
      }
    };

    setMode();
    const initial = indexOf(location.hash);
    if (query.matches && initial > 0) go(initial, "instant");

    query.addEventListener("change", setMode);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("click", onClick);
    track.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(frame);
      query.removeEventListener("change", setMode);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("click", onClick);
      track.removeEventListener("focusin", onFocus);
    };
  }, [layers]);

  return (
    <div ref={ref} className="exploded">
      <div className="scene">
        <p className="ghost caps" aria-hidden="true" />
        <div className="rig">
          {layers.map((l, i) => {
            const Icon = glyphs[l.icon];
            return (
              <section key={l.id} id={l.id} aria-label={l.label} className="layer">
                <Icon className="layer-mark" />
                <div className="layer-content">{l.content}</div>
                <div className="layer-cover" aria-hidden="true">
                  <Image src={l.photo} alt="" fill sizes="(min-width: 768px) 40rem, 90vw" className="layer-photo" />
                  <Icon className="layer-icon" />
                  <span className="layer-name">
                    <span>0{i + 1}</span>
                    {l.label}
                  </span>
                </div>
              </section>
            );
          })}
        </div>
        <nav className="ticks" aria-label="Sections">
          {layers.map((l, i) => (
            <a key={l.id} href={`#${l.id}`} aria-label={l.label}>
              <span>0{i + 1}</span>
            </a>
          ))}
        </nav>
      </div>
    </div>
  );
}
