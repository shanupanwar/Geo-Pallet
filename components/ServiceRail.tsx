"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "./ServiceRail.module.css";

export type RailItem = { href: string; title: string; text: string; image: string; alt: string };

/**
 * Services page top: the heading stays pinned while a row of numbered service cards slides
 * sideways as the visitor scrolls down, with a large line of words moving the other way behind it.
 * On phones (and for visitors who turn off motion) it is a normal row you can swipe.
 */
export default function ServiceRail({ heading, intro, words, items }: { heading: React.ReactNode; intro: React.ReactNode; words: string; items: RailItem[] }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [shift, setShift] = useState({ x: 0, p: 0, height: 0 });
  const [pinned, setPinned] = useState(false);

  useEffect(() => {
    const el = section.current;
    const row = track.current;
    if (!el || !row) return;
    const wide = window.matchMedia("(min-width: 1025px) and (prefers-reduced-motion: no-preference)");
    let frame = 0;
    const measure = () => {
      const on = wide.matches;
      setPinned(on);
      if (!on) return setShift({ x: 0, p: 0, height: 0 });
      const travel = Math.max(0, row.scrollWidth - row.clientWidth);
      const r = el.getBoundingClientRect();
      const height = window.innerHeight + travel;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, height - window.innerHeight)));
      setShift({ x: travel * p, p, height });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    wide.addEventListener("change", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      wide.removeEventListener("change", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={section} className={styles.rail} style={pinned && shift.height ? { height: shift.height } : undefined}>
      <div className={pinned ? styles.stagePinned : styles.stage}>
        <p className={styles.words} aria-hidden="true" style={{ transform: `translateX(${-shift.p * 35}%)` }}>
          {words}
        </p>
        <div className={`container ${styles.head}`}>
          {heading}
          <div className={styles.intro}>{intro}</div>
        </div>
        <ul ref={track} className={styles.track} style={{ transform: `translateX(${-shift.x}px)` }}>
          {items.map((it, i) => (
            <li key={it.title}>
              <Link href={it.href} className={styles.card}>
                <Image src={it.image} alt={it.alt} fill sizes="(max-width: 1024px) 75vw, 360px" />
                <span className={styles.no}>{String(i + 1).padStart(2, "0")}</span>
                <span className={styles.text}>
                  <strong>{it.title}</strong>
                  <span>{it.text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
