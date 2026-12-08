"use client";

import type { ReactNode } from "react";

/**
 * Link to a section on the same page that jumps there EVERY time it is clicked, skipping the sections in between.
 * A plain "#section" link does nothing when the address already ends in that #section (e.g. after clicking it once
 * and scrolling back up) — the owner found the Services list "not directing anywhere" because of that (2026-12-08).
 */
export default function JumpLink({ href, className, children }: { href: `#${string}`; className?: string; children: ReactNode }) {
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        const target = document.getElementById(href.slice(1));
        if (!target || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        // Jump straight there (owner, 2026-12-08): no scrolling through the sections in between, which would play
        // their scroll animations (3D packaging, logistics reel) on the way. A short fade-in makes the jump gentle.
        target.scrollIntoView({ behavior: "instant", block: "start" });
        if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          target.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 400, easing: "ease-out" });
        }
        if (window.location.hash !== href) window.history.replaceState(window.history.state, "", href);
      }}
    >
      {children}
    </a>
  );
}
