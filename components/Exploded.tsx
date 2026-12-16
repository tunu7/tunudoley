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

/**
 * A section-to-section transition, in ms: explode and bring the next cover forward, hold the
 * cover as a title card, then dissolve it through glass into the section. Progress (0 → 1) is split at ARRIVED and OPEN.
 */
const ARRIVE_MS = 1400;
const HOLD_MS = 1000;
const OPEN_MS = 1200;
const ARRIVED = 0.64;
const OPEN = 0.84;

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
      glass: p.querySelector<HTMLElement>(".layer-glass")!,
      icon: p.querySelector<SVGElement>(".layer-icon")!,
      name: p.querySelector<HTMLElement>(".layer-name")!,
    }));
    let frame = 0;
    let from = -1; // the section being left; -1 = not drawn yet
    let to = -1; // the section being opened; equal to `from` at rest
    let u = 1; // progress of the transition
    let last = 0;
    let pressed = false; // a finger or the mouse button is down, which keeps the cover up

    const scene = track.querySelector<HTMLElement>(".scene")!;
    // Measured from the 100svh scene, not innerHeight, which changes as mobile browser bars hide.
    const step = () => scene.offsetHeight * pacing();
    const top = () => track.getBoundingClientRect().top + window.scrollY;
    const go = (i: number, behavior: ScrollBehavior) => window.scrollTo({ top: top() + i * step(), behavior });

    // One transition: the stack explodes (0 → .4), the other layers clear away (.4 → .58), the
    // destination's cover lies flat as a title card (ARRIVED → OPEN), then melts into frosted glass
    // over the section, and the glass clears.
    // Everything written per frame is a transform or an opacity, so the compositor can do the work.
    const draw = () => {
      const moving = from !== to;
      const t = moving ? u : 1;
      const x = moving ? ramp(t, 0, 0.3) * (1 - ramp(t, 0.4, 0.64)) : 0;
      const f = from + (to - from) * ramp(t, 0.12, 0.62);
      const clear = 1 - ramp(t, 0.4, 0.58);
      // Scrolling down turns anticlockwise, scrolling up clockwise. The stack keeps turning as it
      // fades out and the next cover settles upright from the same side, so nothing swings back.
      const dir = to < from ? -1 : 1;
      const settle = ramp(t, 0.1, ARRIVED);
      const phone = window.innerWidth < 768;
      const gap = x * (phone ? 190 : 230);
      const open = moving ? clamp((t - OPEN) / (1 - OPEN)) : 0;
      const lift = smooth(open);
      const dark = moving ? ramp(t, 0, 0.2) * (1 - lift) : 0;

      dim.style.opacity = dark.toFixed(3);
      if (ghost.textContent !== layers[to].label) ghost.textContent = layers[to].label;
      ghost.style.opacity = x.toFixed(3);
      ghost.style.transform = `translateX(${((0.3 - t) * 40 * Math.sign(to - from)).toFixed(2)}%)`;
      document.documentElement.toggleAttribute("data-dark", dark > 0.5);
      rig.style.transform = `scale(${1 - x * (phone ? 0.42 : 0.56)}) rotateX(${x * 56}deg)`;
      plates.forEach((p, i) => {
        // Going up, the next cover isn't part of the stack: it rises in from the bottom of the screen.
        const rising = moving && dir < 0 && i === to;
        const d = rising ? 0 : i - f;
        const inStack = x * clamp(3.6 - Math.abs(d)) * clear;
        let opacity = inStack;
        let content = 0;
        let cover = ramp(t, 0, 0.15);
        if (i === to) {
          opacity = !moving ? 1 : rising ? (t < 0.3 ? 0 : 1) : Math.max(inStack, ramp(t, 0.34, 0.5));
          content = t < OPEN ? 0 : 1;
          cover = 1;
        } else if (i === from) {
          opacity = Math.max(inStack, 1 - ramp(t, 0.12, 0.3));
          content = 1 - ramp(t, 0, 0.12);
        }
        p.style.visibility = opacity < 0.005 ? "hidden" : "visible";
        p.style.opacity = opacity.toFixed(3);
        const angle = !moving ? 0 : i === to ? 28 * dir * (1 - settle) : dir * (-60 * ramp(t, 0, 0.6) + d * x * 7);
        const rise = rising ? (1 - ramp(t, 0.3, ARRIVED)) * 118 : 0;
        p.style.transform = `translateY(${rise.toFixed(2)}%) translateZ(${(-d * gap + (rising ? 1 : 0)).toFixed(1)}px) rotateZ(${angle.toFixed(2)}deg)`;
        const part = parts[i];
        const lifting = i === to && open > 0;
        if (lifting) cover = 1 - ramp(open, 0, 0.55);
        part.glass.style.opacity = (lifting ? ramp(open, 0, 0.2) * (1 - ramp(open, 0.4, 1)) : 0).toFixed(3);
        p.toggleAttribute("data-lifting", lifting);
        part.content.style.opacity = content.toFixed(3);
        part.content.style.transform = lifting ? `scale(${(0.975 + lift * 0.025).toFixed(4)})` : "";
        part.cover.style.transform = lifting ? `scale(${(1 + lift * 0.035).toFixed(4)})` : "";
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
        const rate = u < ARRIVED ? ARRIVED / ARRIVE_MS : u < OPEN ? (OPEN - ARRIVED) / HOLD_MS : (1 - OPEN) / OPEN_MS;
        const held = pressed && u >= ARRIVED; // on the cover, or anywhere in the dissolve
        if (!held) u = Math.min(1, u + dt * rate * (wanted === to ? 1 : 2));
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

    // One gesture moves one section. Left to the browser, the momentum after a trackpad swipe or a
    // flick keeps scrolling and carries the reader through several.
    const move = (dir: number) => {
      const i = Math.round(-track.getBoundingClientRect().top / step()) + dir;
      go(Math.min(layers.length - 1, Math.max(0, i)), "instant");
    };
    const ours = () => query.matches && (window.visualViewport?.scale ?? 1) < 1.01;
    // A card taller than a short screen still scrolls inside itself first.
    const scrollsInside = (target: EventTarget | null, dir: number) => {
      const el = (target as Element | null)?.closest?.(".layer-content");
      if (!el || el.scrollHeight <= el.clientHeight + 2) return false;
      return dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 2 : el.scrollTop > 2;
    };

    let wheelSum = 0;
    let wheelDone = false;
    let wheelAt = -Infinity;
    const onWheel = (e: WheelEvent) => {
      if (!ours() || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (scrollsInside(e.target, Math.sign(e.deltaY))) return;
      e.preventDefault();
      // A pause in wheel events marks a new gesture. Momentum arrives without one.
      if (e.timeStamp - wheelAt > 220) {
        wheelSum = 0;
        wheelDone = false;
      }
      wheelAt = e.timeStamp;
      if (from !== to) wheelDone = true;
      if (wheelDone) return;
      wheelSum += e.deltaY * (e.deltaMode === 1 ? 40 : 1);
      if (Math.abs(wheelSum) < 40) return;
      wheelDone = true;
      move(Math.sign(wheelSum));
    };

    let touch: { x: number; y: number; busy: boolean; axis: "" | "x" | "y" } | null = null;
    const onTouchStart = (e: TouchEvent) => {
      touch = ours() && e.touches.length === 1
        ? { x: e.touches[0].clientX, y: e.touches[0].clientY, busy: from !== to, axis: "" }
        : null;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!touch) return;
      if (e.touches.length !== 1) {
        touch = null;
        return;
      }
      const dx = touch.x - e.touches[0].clientX;
      const dy = touch.y - e.touches[0].clientY;
      if (!touch.axis && (dx || dy)) {
        touch.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        if (touch.axis === "y" && scrollsInside(e.target, Math.sign(dy))) touch.axis = "x";
      }
      if (touch.axis !== "x" && e.cancelable) e.preventDefault();
    };
    const onTouchEnd = (e: TouchEvent) => {
      if (!touch) return;
      const dy = touch.y - e.changedTouches[0].clientY;
      if (touch.axis === "y" && !touch.busy && from === to && Math.abs(dy) > 48) move(Math.sign(dy));
      touch = null;
    };
    const onTouchCancel = () => {
      touch = null;
    };

    const press = () => {
      pressed = true;
    };
    const release = () => {
      pressed = false;
    };
    const pressEvents = [
      ["touchstart", press], ["touchend", release], ["touchcancel", release],
      ["mousedown", press], ["mouseup", release], ["blur", release],
    ] as const;

    const indexOf = (hash: string) => layers.findIndex((l) => `#${l.id}` === hash);
    const onClick = (e: MouseEvent) => {
      if (!query.matches || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.('a[href^="#"]');
      const i = a ? indexOf(a.getAttribute("href")!) : -1;
      if (i < 0) return;
      e.preventDefault();
      history.pushState(null, "", `#${layers[i].id}`);
      // Instant: the transition is the animation, and a smooth scroll would open the sections in between.
      go(i, "instant");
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
        [dim, ghost, ...plates, ...parts.flatMap((q) => [q.content, q.cover, q.glass, q.icon, q.name])].forEach((e) =>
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
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd);
    window.addEventListener("touchcancel", onTouchCancel);
    pressEvents.forEach(([type, fn]) => window.addEventListener(type, fn, { passive: true }));
    document.addEventListener("click", onClick);
    track.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(frame);
      document.documentElement.removeAttribute("data-snap");
      query.removeEventListener("change", setMode);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchCancel);
      pressEvents.forEach(([type, fn]) => window.removeEventListener(type, fn));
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
                <div className="layer-glass" aria-hidden="true" />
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
