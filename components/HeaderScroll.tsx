"use client";

import { useEffect } from "react";

/**
 * Marks the header as "scrolled" once the page moves, so it shrinks and turns glassy.
 * Also: a link to the page you are already on (logo, Home, a footer link) goes back to the top,
 * as the router does nothing for the same address (owner, 2026-12-07: every page link starts at the top);
 * a link to a section of the same page jumps straight there; Back/Forward restore the position in one step.
 */
export default function HeaderScroll() {
  useEffect(() => {
    const header = document.getElementById("top");
    if (!header) return;
    // Two thresholds (on after 48 px, off again only near the very top) so the header can't flicker: switching
    // changes its height, which nudges the page, which used to switch it back (owner saw it "blinking", 2026-12-08).
    const update = () => {
      const y = window.scrollY;
      if (y > 48) header.setAttribute("data-scrolled", "");
      else if (y < 8) header.removeAttribute("data-scrolled");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    const toTop = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== window.location.origin) return;
      if (a.pathname !== window.location.pathname) return;
      if (a.hash) {
        // A link to a section on THIS page (e.g. Get a Quote on the homepage): jump straight there instead of a
        // smooth scroll through every section and its animations on the way (owner, 2026-12-08). A short fade-in
        // keeps it gentle. Works on a second click too (a plain #link does nothing when the address already has it).
        const target = document.getElementById(decodeURIComponent(a.hash.slice(1)));
        e.preventDefault();
        if (window.location.hash !== a.hash) {
          const old = window.location.href;
          // remember where the visitor was, so Back returns there in one step
          window.history.replaceState({ ...window.history.state, __gpY: window.scrollY }, "");
          window.history.pushState({ ...window.history.state, __gpY: undefined }, "", a.hash);
          // pages that react to the address (Products opens that product) still hear about it
          window.dispatchEvent(new HashChangeEvent("hashchange", { oldURL: old, newURL: window.location.href }));
        }
        target?.scrollIntoView({ behavior: "instant", block: "start" });
        window.history.replaceState({ ...window.history.state, __gpY: window.scrollY }, ""); // for Forward
        if (target && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          target.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 400, easing: "ease-out" });
        }
        return;
      }
      // let the link (and e.g. the phone menu closing) run as normal, then go to the top
      window.setTimeout(() => window.scrollTo({ top: 0, behavior: "smooth" }), 0);
    };
    window.addEventListener("click", toTop, true);
    // Back / Forward: put the visitor back where they were in one step, instead of a smooth scroll through every
    // section (and its animations) on the way (owner, 2026-12-08).
    let restore = 0;
    const onPop = (e: PopStateEvent) => {
      const html = document.documentElement;
      html.style.scrollBehavior = "auto";
      window.clearTimeout(restore);
      restore = window.setTimeout(() => (html.style.scrollBehavior = ""), 1500);
      // a section jump on the same page (above) saved the spot it left from
      const y = (e.state as { __gpY?: number } | null)?.__gpY;
      if (typeof y === "number") window.requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("click", toTop, true);
      window.removeEventListener("popstate", onPop);
      window.clearTimeout(restore);
    };
  }, []);
  return null;
}
