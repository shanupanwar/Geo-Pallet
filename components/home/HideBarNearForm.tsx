"use client";

import { useEffect } from "react";

/**
 * Phones: hides the fixed Call / Get a Quote bar while the quote form or the footer is on screen,
 * so it never covers the fields people are typing in (owner, 2026-12-01: friendlier forms).
 */
export default function HideBarNearForm() {
  useEffect(() => {
    const targets = [document.getElementById("form"), document.querySelector("footer")].filter((e): e is HTMLElement => !!e);
    const seen = new Set<Element>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target);
        else seen.delete(e.target);
      }
      document.documentElement.toggleAttribute("data-hide-quickbar", seen.size > 0);
    });
    targets.forEach((t) => io.observe(t));
    return () => {
      io.disconnect();
      document.documentElement.removeAttribute("data-hide-quickbar");
    };
  }, []);
  return null;
}
