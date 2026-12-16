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
    const ghost = track.querySelector<HTMLElement>(".ghost")!;
    const ticks = Array.from(track.querySelectorAll<HTMLElement>(".ticks a"));
    const query = window.matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 560px)");
    const dim = track.querySelector<HTMLElement>(".dim")!;
    const parts = plates.map((p) => ({
      content: p.querySelector<HTMLElement>(".layer-content")!,
      cover: p.querySelector<HTMLElement>(".layer-cover")!,
      icon: p.querySelector<SVGElement>(".layer-icon")!,
      name: p.querySelector<HTMLElement>(".layer-name")!,
    }));
    let frame = 0;
    let shown = -1; // eased scroll position, in sections; -1 = not drawn yet
    let last = 0;

    const step = () => window.innerHeight * STEP;
    const top = () => track.getBoundingClientRect().top + window.scrollY;
    const go = (i: number, behavior: ScrollBehavior) => window.scrollTo({ top: top() + i * step(), behavior });

    // Everything written per frame is a transform or an opacity, so the compositor can do the work.
    const draw = (raw: number) => {
      const k = Math.floor(raw);
      const s = smooth(clamp((raw - k - DWELL) / (1 - 2 * DWELL)));
      const f = k + s;
      const x = smooth(clamp(Math.sin(Math.PI * s) * 1.5));
      const phone = window.innerWidth < 768;
      const gap = x * (phone ? 190 : 230);
      const near = Math.round(f);

      dim.style.opacity = x.toFixed(3);
      const label = layers[Math.min(layers.length - 1, k + 1)].label;
      if (ghost.textContent !== label) ghost.textContent = label;
      ghost.style.opacity = x.toFixed(3);
      ghost.style.transform = `translateX(${((0.5 - s) * 30).toFixed(2)}%)`;
      document.documentElement.toggleAttribute("data-dark", x > 0.5);
      rig.style.transform = `scale(${1 - x * (phone ? 0.42 : 0.56)}) rotateX(${x * 56}deg) rotateZ(${x * -38}deg)`;
      plates.forEach((p, i) => {
        const d = i - f;
        const a = Math.abs(d);
        const opacity = a < 0.001 ? 1 : x * clamp(3.6 - a) + (1 - x) * clamp(1 - a * 2);
        p.style.visibility = opacity < 0.005 ? "hidden" : "visible";
        p.style.opacity = opacity.toFixed(3);
        p.style.transform = `translateZ(${(-d * gap).toFixed(1)}px) rotateZ(${(d * x * 11).toFixed(2)}deg)`;
        const { content, cover, icon, name } = parts[i];
        content.style.opacity = clamp(1 - x * 3).toFixed(3);
        cover.style.opacity = clamp(x * 2.2 - 0.3).toFixed(3);
        icon.style.transform = `translateZ(${(x * x * 130).toFixed(1)}px)`;
        name.style.transform = `translateZ(${(x * x * 70).toFixed(1)}px)`;
        const active = String(i === near);
        const rest = String(i === near && x < 0.04);
        if (p.dataset.active !== active) p.dataset.active = active;
        if (p.dataset.rest !== rest) p.dataset.rest = rest;
        if (ticks[i].dataset.active !== active) ticks[i].dataset.active = active;
      });
    };

    const update = (now: number) => {
      frame = 0;
      if (!query.matches) return;
      const target = Math.min(layers.length - 1, Math.max(0, -track.getBoundingClientRect().top / step()));
      // Ease towards the scroll position, so a notched mouse wheel doesn't make the stack jump.
      const dt = last ? Math.min(64, now - last) : 16;
      shown = shown < 0 || Math.abs(target - shown) > 1.5 ? target : shown + (target - shown) * (1 - Math.exp(-dt / 55));
      if (Math.abs(target - shown) < 0.0005) shown = target;
      draw(shown);
      if (shown !== target) {
        last = now;
        frame = requestAnimationFrame(update);
      } else last = 0;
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
        onScroll();
      } else {
        shown = -1;
        document.documentElement.removeAttribute("data-dark");
        delete track.dataset.mode;
        track.style.height = "";
        rig.style.transform = "";
        [dim, ghost, ...plates, ...parts.flatMap((q) => [q.content, q.cover, q.icon, q.name])].forEach((e) =>
          e.removeAttribute("style"),
        );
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
        <div className="dim" aria-hidden="true" />
        <p className="ghost caps" aria-hidden="true" />
        <div className="rig">
          {layers.map((l, i) => {
            const Icon = glyphs[l.icon];
            return (
              <section key={l.id} id={l.id} aria-label={l.label} className="layer">
                <Icon className="layer-mark" />
                <div className="layer-content">{l.content}</div>
                <div className="layer-cover" aria-hidden="true">
                  <Image src={l.photo} alt="" fill unoptimized loading="eager" fetchPriority="low" className="layer-photo" />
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
