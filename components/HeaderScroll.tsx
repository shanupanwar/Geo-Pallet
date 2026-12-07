"use client";

import { useEffect } from "react";

/**
 * Marks the header as "scrolled" once the page moves, so it shrinks and turns glassy.
 * Also: a link to the page you are already on (logo, Home, a footer link) goes back to the top,
 * as the router does nothing for the same address (owner, 2026-12-07: every page link starts at the top).
 */
export default function HeaderScroll() {
  useEffect(() => {
    const header = document.getElementById("top");
    if (!header) return;
    const update = () => header.toggleAttribute("data-scrolled", window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    const toTop = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== window.location.origin) return;
      if (a.hash || a.pathname !== window.location.pathname) return;
      // let the link (and e.g. the phone menu closing) run as normal, then go to the top
      window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 0);
    };
    window.addEventListener("click", toTop, true);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("click", toTop, true);
    };
  }, []);
  return null;
}
