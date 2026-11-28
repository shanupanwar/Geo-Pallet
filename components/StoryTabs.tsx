"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";
import styles from "@/app/about/about.module.css";

export type StoryStep = { mark: string; title: string; lead: string; body: React.ReactNode; image: string; imageAlt: string };

const STEP_MS = 7000;

/**
 * About page "Our Story" as a sliding carousel: each slide is one photo + its text, and the whole
 * slide moves sideways to the next one by itself. Numbered milestones and arrows let visitors jump.
 * It pauses while the visitor points at it, uses the keyboard, or scrolls it off screen, and does not
 * play for visitors who turn off motion. Every slide's text stays in the page for Google.
 */
export default function StoryTabs({ steps }: { steps: StoryStep[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const count = steps.length;
  const go = (i: number) => setActive((i + count) % count);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && !still), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || paused) return;
    const t = window.setTimeout(() => setActive((a) => (a + 1) % count), STEP_MS);
    return () => window.clearTimeout(t);
  }, [visible, paused, active, count]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const n = (next + count) % count;
    setActive(n);
    tabs.current[n]?.focus();
  };

  return (
    <div
      ref={root}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className={styles.storyNav}>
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
            </button>
          ))}
        </div>
        <div className={styles.arrows}>
          <button type="button" className={styles.arrow} onClick={() => go(active - 1)} aria-label="Previous part of the story">
            <Icon name="arrowRight" className={styles.flip} />
          </button>
          <button type="button" className={styles.arrow} onClick={() => go(active + 1)} aria-label="Next part of the story">
            <Icon name="arrowRight" />
          </button>
        </div>
      </div>
      <div className={styles.viewport}>
        <div className={styles.track} style={{ transform: `translateX(-${active * 100}%)` }}>
          {steps.map((s, i) => (
            <div
              key={s.title}
              role="tabpanel"
              id={`story-panel-${i}`}
              aria-labelledby={`story-tab-${i}`}
              aria-hidden={i !== active}
              inert={i !== active}
              className={styles.slide}
            >
              <div className={styles.panelPhoto}>
                <Image src={s.image} alt={s.imageAlt} fill sizes="(max-width: 1024px) 100vw, 620px" />
              </div>
              <div className={styles.panelText}>
                <p className={styles.msLead}>{s.lead}</p>
                <h3 className={styles.msTitle}>{s.title}</h3>
                {s.body}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
