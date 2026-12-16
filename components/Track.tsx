"use client";

import { useEffect } from "react";

const SECTIONS = ["top", "startup", "journey", "contact"];

/** Reports the visit, then again each time the reader reaches a section further down. */
export function Track() {
  useEffect(() => {
    const id = crypto.randomUUID();
    let furthest = -1;
    const reached = (section: number) => {
      if (section <= furthest) return;
      furthest = section;
      fetch("/api/track", {
        method: "POST",
        keepalive: true,
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, section, referrer: document.referrer }),
      }).catch(() => {});
    };
    reached(0);

    // A section counts as reached once it crosses the middle of the screen.
    const visible = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) reached(SECTIONS.indexOf(e.target.id));
      },
      { rootMargin: "-40% 0px -40% 0px" },
    );
    for (const id of SECTIONS) {
      const el = document.getElementById(id);
      if (el) visible.observe(el);
    }
    return () => visible.disconnect();
  }, []);
  return null;
}
