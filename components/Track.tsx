"use client";

import { useEffect } from "react";

const SECTIONS = ["top", "about", "ventures", "work", "principles", "contact"];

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

    const root = document.querySelector(".exploded");
    if (!root) return;
    // In the exploded view a section counts once it has opened; as plain sections, once on screen.
    const mutations = new MutationObserver(() => {
      const open = root.querySelector('.layer[data-rest="true"]');
      if (open) reached(SECTIONS.indexOf(open.id));
    });
    mutations.observe(root, { subtree: true, attributeFilter: ["data-rest"] });
    const visible = new IntersectionObserver(
      (entries) => {
        if (root.getAttribute("data-mode") === "3d") return;
        for (const e of entries) if (e.isIntersecting) reached(SECTIONS.indexOf(e.target.id));
      },
      { rootMargin: "-40% 0px -40% 0px" },
    );
    root.querySelectorAll(".layer").forEach((el) => visible.observe(el));
    return () => {
      mutations.disconnect();
      visible.disconnect();
    };
  }, []);
  return null;
}
