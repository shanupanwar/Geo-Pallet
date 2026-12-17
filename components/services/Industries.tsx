"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { INDUSTRIES } from "@/content/data/industries";
import styles from "./Industries.module.css";

/**
 * Homepage + Services: all the industries in ONE compact row that slides sideways (owner, 2026-12-17: not lengthy).
 * ← → arrows under the row move it one screen of cards (wrapping round at the ends); phones and trackpads can also swipe.
 * Outlined cards with a gold icon, name and one line. No hover effect, no links (owner).
 */
export function IndustryCards() {
  const row = useRef<HTMLUListElement>(null);

  const step = (dir: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let to = el.scrollLeft + dir * el.clientWidth;
    if (dir === 1 && el.scrollLeft >= max - 4) to = 0; // at the end: back to the start
    else if (dir === -1 && el.scrollLeft <= 4) to = max; // at the start: go to the end
    el.scrollTo({ left: to, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div className={`${styles.wrap} reveal`}>
      <ul ref={row} className={styles.cards} aria-label="Industries we serve">
        {INDUSTRIES.map(({ id, title, text, icon: I }) => (
          <li key={id} id={id} className={styles.card}>
            <span className={styles.iconWrap} aria-hidden="true">
              <I className={styles.icon} strokeWidth={1.5} />
            </span>
            <h3 className={styles.title}>{title}</h3>
            <p className={styles.text}>{text}</p>
          </li>
        ))}
      </ul>
      <div className={styles.controls}>
        <p className={styles.hint}>
          {INDUSTRIES.length} industries · swipe or use the arrows to see them all
        </p>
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
