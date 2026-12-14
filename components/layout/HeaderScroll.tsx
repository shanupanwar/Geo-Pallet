"use client";

import { useEffect } from "react";

/**
 * Marks the header as "scrolled" once the page moves, so it shrinks and turns glassy.
 * Also: a link to the page you are already on (logo, Home, a footer link) goes back to the top,
 * as the router does nothing for the same address (owner, 2026-12-07: every page link starts at the top);
 * a link to a section of the same page jumps straight there; Back/Forward restore the position in one step.
 * Back from another page returns to the exact spot the visitor left (owner, 2026-12-15: "go back to the same section
 * from where they came"): the scroll position of every page address is remembered for this visit (sessionStorage) and
 * put back after Back/Forward, also when the browser reloads the page from scratch.
 */

const KEY = "gp-y:";
const here = () => KEY + window.location.pathname + window.location.search;

/** Scroll to y once the page is tall enough, holding it for a moment while late parts (photos, 3D) settle.
 *  `y` can be a function, read again every frame (a section that moves while the page above it is still loading). */
function restoreTo(at: number | (() => number | null)) {
  const start = performance.now();
  let steady = 0;
  let stop = false;
  const cancel = () => (stop = true);
  const opts = { passive: true, once: true } as const;
  window.addEventListener("wheel", cancel, opts);
  window.addEventListener("touchstart", cancel, opts);
  window.addEventListener("keydown", cancel, { once: true });
  const tick = () => {
    if (stop || performance.now() - start > 4000) return;
    const want = typeof at === "function" ? at() : at;
    if (want === null) return void window.requestAnimationFrame(tick); // section not on the page yet
    const y = want;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (Math.abs(window.scrollY - y) > 4 && max >= y - 4) {
      window.scrollTo({ top: y, behavior: "instant" });
      steady = 0;
    } else if (max >= y - 4 && ++steady > 30) return; // held for ~half a second: done
    window.requestAnimationFrame(tick);
  };
  window.requestAnimationFrame(tick);
}
/** Where a section (#form …) starts, below the header (its scroll-margin), or null while it isn't there yet. */
function sectionY(hash: string) {
  return () => {
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    if (!el) return null;
    const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
    return Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - margin));
  };
}

/** Links from other pages that go straight to a section of the homepage (Get a Quote → the short quote form). Owner,
 *  2026-12-15: the visitor used to land at the top of the homepage and had to scroll through everything. */
const JUMP_HASHES = ["#form"];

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
    // remember this page's scroll spot (paused for a moment after leaving, so the next page's "start at the top"
    // can't overwrite it)
    let leaving = 0;
    const save = (force?: unknown) => {
      if (force !== true && performance.now() - leaving < 1200) return;
      try {
        sessionStorage.setItem(here(), String(Math.round(window.scrollY)));
      } catch {}
    };
    const onScroll = () => {
      update();
      save();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pagehide", save);
    const saved = () => {
      const v = sessionStorage.getItem(here());
      return v === null ? null : Number(v);
    };
    // the page was loaded from scratch by Back/Forward: put the visitor back where they were
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    if (nav?.type === "back_forward") {
      const y = saved();
      if (y) restoreTo(y);
    } else if (JUMP_HASHES.includes(window.location.hash)) {
      // opened as /#form from another page (full page load): go straight to the form
      restoreTo(sectionY(window.location.hash));
    }
    const toTop = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target === "_blank" || a.origin !== window.location.origin) return;
      if (a.pathname !== window.location.pathname || a.search !== window.location.search) {
        // leaving for another page: note the spot now and keep it
        save(true);
        leaving = performance.now();
        // going to a homepage section (Get a Quote): once that page is shown, jump straight to it
        if (JUMP_HASHES.includes(a.hash)) {
          const path = a.pathname;
          const hash = a.hash;
          const t0 = performance.now();
          const wait = () => {
            if (performance.now() - t0 > 4000) return;
            if (window.location.pathname === path && document.getElementById(hash.slice(1))) restoreTo(sectionY(hash));
            else window.requestAnimationFrame(wait);
          };
          window.requestAnimationFrame(wait);
        }
        return;
      }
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
      if (typeof y === "number") {
        window.requestAnimationFrame(() => window.scrollTo({ top: y, behavior: "instant" }));
        return;
      }
      // Back/Forward to another page: return to the spot it was left at
      leaving = performance.now();
      window.setTimeout(() => {
        const s = saved();
        if (s !== null) restoreTo(s);
      }, 0);
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pagehide", save);
      window.removeEventListener("click", toTop, true);
      window.removeEventListener("popstate", onPop);
      window.clearTimeout(restore);
    };
  }, []);
  return null;
}
