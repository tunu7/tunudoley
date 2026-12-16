"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef } from "react";
import { glyphs, type GlyphName } from "./Glyphs";

type Layer = { id: string; label: string; icon: GlyphName; photo: StaticImageData; content: React.ReactNode };

const clamp = (n: number) => Math.min(1, Math.max(0, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
/** 0 → 1 as u goes from a to b, eased. */
const ramp = (u: number, a: number, b: number) => smooth(clamp((u - a) / (b - a)));

/** Scroll distance between two sections, in screens. Scroll snapping makes each one a stop. */
const pacing = () => (window.innerWidth < 768 ? 0.42 : 0.48);

/** How long one section-to-section transition plays, in ms. */
const DURATION = 1600;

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
    let from = -1; // the section being left; -1 = not drawn yet
    let to = -1; // the section being opened; equal to `from` at rest
    let u = 1; // progress of the transition
    let last = 0;

    const scene = track.querySelector<HTMLElement>(".scene")!;
    // Measured from the 100svh scene, not innerHeight, which changes as mobile browser bars hide.
    const step = () => scene.offsetHeight * pacing();
    const top = () => track.getBoundingClientRect().top + window.scrollY;
    const go = (i: number, behavior: ScrollBehavior) => window.scrollTo({ top: top() + i * step(), behavior });

    // One transition: the stack explodes (0 → .4), the other layers clear away (.4 → .58), the
    // destination's cover lies flat as a title card (.64 → .84), then opens into the section.
    // Everything written per frame is a transform or an opacity, so the compositor can do the work.
    const draw = () => {
      const moving = from !== to;
      const t = moving ? u : 1;
      const x = moving ? ramp(t, 0, 0.3) * (1 - ramp(t, 0.4, 0.64)) : 0;
      const f = from + (to - from) * ramp(t, 0.12, 0.62);
      const clear = 1 - ramp(t, 0.4, 0.58);
      const phone = window.innerWidth < 768;
      const gap = x * (phone ? 190 : 230);
      const dark = moving ? ramp(t, 0, 0.2) * (1 - ramp(t, 0.86, 1)) : 0;

      dim.style.opacity = dark.toFixed(3);
      if (ghost.textContent !== layers[to].label) ghost.textContent = layers[to].label;
      ghost.style.opacity = x.toFixed(3);
      ghost.style.transform = `translateX(${((0.3 - t) * 40 * Math.sign(to - from)).toFixed(2)}%)`;
      document.documentElement.toggleAttribute("data-dark", dark > 0.5);
      rig.style.transform = `scale(${1 - x * (phone ? 0.42 : 0.56)}) rotateX(${x * 56}deg) rotateZ(${x * -38}deg)`;
      plates.forEach((p, i) => {
        const d = i - f;
        const inStack = x * clamp(3.6 - Math.abs(d)) * clear;
        let opacity = inStack;
        let content = 0;
        let cover = ramp(t, 0, 0.15);
        if (i === to) {
          opacity = moving ? Math.max(inStack, ramp(t, 0.34, 0.5)) : 1;
          content = ramp(t, 0.88, 1);
          cover = 1 - ramp(t, 0.84, 0.97);
        } else if (i === from) {
          opacity = Math.max(inStack, 1 - ramp(t, 0.12, 0.3));
          content = 1 - ramp(t, 0, 0.12);
        }
        p.style.visibility = opacity < 0.005 ? "hidden" : "visible";
        p.style.opacity = opacity.toFixed(3);
        p.style.transform = `translateZ(${(-d * gap).toFixed(1)}px) rotateZ(${(d * x * 11).toFixed(2)}deg)`;
        const part = parts[i];
        part.content.style.opacity = content.toFixed(3);
        part.cover.style.opacity = (moving ? cover : 0).toFixed(3);
        part.icon.style.transform = `translateZ(${(x * x * 130).toFixed(1)}px)`;
        part.name.style.transform = `translateZ(${(x * x * 70).toFixed(1)}px)`;
        const active = String(i === to);
        const rest = String(i === to && !moving);
        if (p.dataset.active !== active) p.dataset.active = active;
        if (p.dataset.rest !== rest) p.dataset.rest = rest;
        if (ticks[i].dataset.active !== active) ticks[i].dataset.active = active;
      });
    };

    // Scrolling only picks the section. The transition then plays at its own pace, so a fast
    // swipe can't skip past the cover.
    const update = (now: number) => {
      frame = 0;
      if (!query.matches) return;
      const wanted = Math.min(layers.length - 1, Math.max(0, Math.round(-track.getBoundingClientRect().top / step())));
      if (from < 0) from = to = wanted;
      if (from === to && wanted !== to) {
        to = wanted;
        u = 0;
        last = 0;
      }
      if (from !== to) {
        const dt = last ? Math.min(50, now - last) : 16;
        // Already scrolled on to another section: finish this one faster.
        u = Math.min(1, u + (dt / DURATION) * (wanted === to ? 1 : 2));
        if (u >= 1) from = to;
      }
      draw();
      if (from !== to || wanted !== to) {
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
    const size = () => {
      track.style.setProperty("--step", `${pacing() * 100}svh`);
      document.documentElement.toggleAttribute("data-snap", query.matches);
      track.style.height = query.matches ? `calc(${(layers.length - 1) * pacing() * 100}svh + 100svh)` : "";
    };
    const onResize = () => {
      size();
      onScroll();
    };
    const setMode = () => {
      if (query.matches) {
        track.dataset.mode = "3d";
        size();
        onScroll();
      } else {
        from = to = -1;
        document.documentElement.removeAttribute("data-dark");
        delete track.dataset.mode;
        size();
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
    window.addEventListener("resize", onResize);
    document.addEventListener("click", onClick);
    track.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.removeAttribute("data-snap");
      query.removeEventListener("change", setMode);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("click", onClick);
      track.removeEventListener("focusin", onFocus);
    };
  }, [layers]);

  return (
    <div ref={ref} className="exploded">
      {layers.map((l, i) => (
        <span key={l.id} className="snap" aria-hidden="true" style={{ top: `calc(${i} * var(--step))` }} />
      ))}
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
