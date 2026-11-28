"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "@/app/about/about.module.css";

export type StoryStep = { mark: string; title: string; lead: string; body: React.ReactNode; image: string; imageAlt: string };

const STEP_MS = 7000;

/**
 * About page "Our Story" in one compact block. The milestones play by themselves like a slideshow
 * (a gold bar fills under the current one, the photo slowly zooms and fades to the next). It pauses
 * while the visitor points at it, uses the keyboard, or scrolls it off screen, and stays still for
 * visitors who turn off motion. Every part's text stays in the page for Google.
 */
export default function StoryTabs({ steps }: { steps: StoryStep[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // Plays only while on screen, and never for visitors who turned off motion.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && !still), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const playing = visible && !paused;

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % steps.length), STEP_MS);
    return () => window.clearTimeout(t);
  }, [playing, active, steps.length]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const n = (next + steps.length) % steps.length;
    setActive(n);
    tabs.current[n]?.focus();
  };

  return (
    <div
      ref={root}
      className={playing ? styles.playing : undefined}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      style={{ "--step": `${STEP_MS}ms` } as React.CSSProperties}
    >
      <div role="tablist" aria-label="Our story" className={styles.tabList}>
        {steps.map((s, i) => (
          <button
            key={s.title}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`story-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`story-panel-${i}`}
            tabIndex={i === active ? 0 : -1}
            className={styles.tab}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span className={styles.tabNo}>0{i + 1}</span>
            {s.mark}
            <span className={styles.tabBar} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className={styles.panel}>
        <div className={styles.panelPhoto}>
          {steps.map((s, i) => (
            <Image
              key={s.image}
              src={s.image}
              alt={i === active ? s.imageAlt : ""}
              fill
              sizes="(max-width: 1024px) 100vw, 620px"
              className={i === active ? styles.on : undefined}
            />
          ))}
        </div>
        {steps.map((s, i) => (
          <div
            key={s.title}
            role="tabpanel"
            id={`story-panel-${i}`}
            aria-labelledby={`story-tab-${i}`}
            hidden={i !== active}
            className={styles.panelText}
          >
            <p className={styles.msLead}>{s.lead}</p>
            <h3 className={styles.msTitle}>{s.title}</h3>
            {s.body}
          </div>
        ))}
      </div>
    </div>
  );
}
