"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { INDUSTRIES } from "@/content/data/industries";
import styles from "./Industries.module.css";

/**
 * Homepage + Services: all the industries in ONE compact row (owner, 2026-12-17: not lengthy). Like the Products row it
 * slides right to left by itself and stops while the mouse is over it (owner, 2026-12-18). ← → arrows under the row
 * move it one card; phones and trackpads can also swipe. The list is shown twice so the row loops without an end.
 * Outlined cards with a gold icon, name and one line. No hover effect on the cards, no links (owner).
 */
/** Width of one full round: from the first card to the first card of the second copy. */
const loop = (el: HTMLUListElement) => {
  const items = el.children;
  const half = items.length / 2;
  return half >= 1 ? (items[half] as HTMLElement).offsetLeft - (items[0] as HTMLElement).offsetLeft : 0;
};

export function IndustryCards() {
  const row = useRef<HTMLUListElement>(null);
  const paused = useRef(false);
  const hold = useRef(0); // time until which the row waits (after an arrow click or a swipe)

  useEffect(() => {
    const el = row.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pos = el.scrollLeft;
    let frame = 0;
    let last = performance.now();
    let onScreen = true;
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const period = loop(el); // the list is shown twice
      // the visitor (or an arrow) moved the row: carry on from there
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft;
      if (!still && !paused.current && now > hold.current && period > 0) {
        pos += (period / 55000) * dt; // one full round in about 55 seconds
        if (pos >= period) pos -= period;
        el.scrollLeft = pos;
      }
      frame = onScreen ? requestAnimationFrame(tick) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      if (onScreen && !frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    });
    io.observe(el);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
    };
  }, []);

  const step = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const card = el.querySelector("li");
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    const w = card ? card.getBoundingClientRect().width + gap : el.clientWidth / 5;
    const period = loop(el);
    // stay inside the doubled list so the row never shows an empty edge
    if (dir === -1 && el.scrollLeft - w < 0) el.scrollLeft += period;
    if (dir === 1 && el.scrollLeft + w > period) el.scrollLeft -= period;
    hold.current = performance.now() + 900;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: dir * w, behavior: reduce ? "auto" : "smooth" });
  };

  const card = (copy: boolean) =>
    INDUSTRIES.map(({ id, title, text, icon: I }) => (
      <li key={copy ? `${id}-copy` : id} id={copy ? undefined : id} className={styles.card} aria-hidden={copy || undefined}>
        <span className={styles.iconWrap} aria-hidden="true">
          <I className={styles.icon} strokeWidth={1.5} />
        </span>
        <h3 className={styles.title}>{title}</h3>
        <p className={styles.text}>{text}</p>
      </li>
    ));

  return (
    <div className={`${styles.wrap} reveal`}>
      <ul
        ref={row}
        className={styles.cards}
        aria-label="Industries we serve"
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") paused.current = true;
        }}
        onPointerLeave={() => (paused.current = false)}
        onTouchStart={() => (hold.current = performance.now() + 4000)}
        onFocus={() => (paused.current = true)}
        onBlur={() => (paused.current = false)}
      >
        {card(false)}
        {card(true)}
      </ul>
      <div className={styles.controls}>
        <p className={styles.hint}>{INDUSTRIES.length} industries · point at a card to stop the row, or use the arrows</p>
        <div className={styles.arrows}>
          <button type="button" className={styles.arrow} onClick={() => step(-1)} aria-label="Previous industries">
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className={styles.arrow} onClick={() => step(1)} aria-label="Next industries">
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
