"use client";

import { useEffect, useRef } from "react";

/**
 * Wraps a photo that starts as a rounded card inside the page margins and grows to the full screen
 * width as the visitor scrolls past it. Sets --p (0 → 1) on the element; the CSS does the rest.
 * Visitors who turn off motion in their device settings see the photo full width, without the effect.
 */
export default function ExpandOnScroll({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el?.style.setProperty("--p", "1");
      return;
    }
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // 0 while the photo's top is low on the screen, 1 once it reaches the top area.
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.75) - 0.35));
      el.style.setProperty("--p", p.toFixed(3));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
