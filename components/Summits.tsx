"use client";

import { useState } from "react";

/* Summit heights along the range, as y in a 0–400 box. Reused cyclically if more items are added. */
const HEIGHTS = [215, 140, 190, 85, 165, 110, 60, 150, 100, 180, 75, 130];
const W = 1200;

/** A mountain range with one clickable summit per part of the product, joined by a trail. */
export function Summits({ items }: { items: { title: string; body: string }[] }) {
  const [active, setActive] = useState(0);
  const n = items.length;
  const gap = W / n;
  const peaks = items.map((_, i) => ({ x: gap * (i + 0.5), y: HEIGHTS[i % HEIGHTS.length] }));
  let ridge = `M0 400V310`;
  peaks.forEach((p, i) => {
    const next = peaks[i + 1];
    ridge += `L${p.x - gap * 0.2} ${p.y + 78}L${p.x} ${p.y}L${p.x + gap * 0.22} ${p.y + 70}`;
    if (next) ridge += `L${p.x + gap * 0.5} ${Math.max(p.y, next.y) + 130}`;
  });
  ridge += `L${W} 310V400Z`;
  const trail = peaks.map((p, i) => `${i ? "L" : "M"}${p.x} ${p.y}`).join("");
  const current = items[Math.min(active, n - 1)];
  const go = (by: number) => setActive((Math.min(active, n - 1) + by + n) % n);

  return (
    <div className="mt-14">
      <div className="summits relative">
        <svg viewBox="0 0 1200 400" preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden="true">
          <path d={ridge} fill="var(--color-paper)" />
          <path d={trail} fill="none" stroke="var(--color-ink)" strokeOpacity="0.55" strokeWidth="1.5" strokeDasharray="3 7" vectorEffect="non-scaling-stroke" className="trail" />
        </svg>
        {items.map((item, i) => (
          <button
            key={i}
            type="button"
            className="summit"
            aria-pressed={i === active}
            aria-label={item.title}
            onClick={() => setActive(i)}
            onPointerEnter={(e) => e.pointerType === "mouse" && setActive(i)}
            style={{ left: `${(peaks[i].x / W) * 100}%`, top: `${(peaks[i].y / 400) * 100}%` }}
          >
            <span className="summit-dot" />
            <span className="summit-name label">{item.title}</span>
          </button>
        ))}
      </div>
      {current && (
        <div className="summit-card" aria-live="polite">
          <span className="label opacity-50">
            {String(Math.min(active, n - 1) + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <div key={active} className="summit-text">
            <h3 className="display text-[clamp(2rem,4vw,3.6rem)]">{current.title}</h3>
            <p className="mt-3 max-w-xl text-lg leading-relaxed opacity-70">{current.body}</p>
          </div>
          <div className="flex gap-2">
            <button type="button" className="summit-nav" onClick={() => go(-1)} aria-label="Previous">←</button>
            <button type="button" className="summit-nav" onClick={() => go(1)} aria-label="Next">→</button>
          </div>
        </div>
      )}
    </div>
  );
}
