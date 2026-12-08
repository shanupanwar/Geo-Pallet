"use client";

import type { ReactNode } from "react";

/**
 * Link to a section on the same page that scrolls there EVERY time it is clicked.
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
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        if (window.location.hash !== href) window.history.replaceState(window.history.state, "", href);
      }}
    >
      {children}
    </a>
  );
}
