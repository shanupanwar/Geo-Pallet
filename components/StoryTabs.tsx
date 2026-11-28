"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import styles from "@/app/about/about.module.css";

export type StoryStep = { mark: string; title: string; lead: string; body: React.ReactNode; image: string; imageAlt: string };

/**
 * About page "Our Story" in one compact block: a row of milestones (The Need, 2007, ...) and one
 * photo + text that switch when a milestone is chosen. Every part's text stays in the page for Google.
 */
export default function StoryTabs({ steps }: { steps: StoryStep[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const n = (next + steps.length) % steps.length;
    setActive(n);
    tabs.current[n]?.focus();
  };

  return (
    <div>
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
            {s.mark}
          </button>
        ))}
      </div>
      {steps.map((s, i) => (
        <div
          key={s.title}
          role="tabpanel"
          id={`story-panel-${i}`}
          aria-labelledby={`story-tab-${i}`}
          hidden={i !== active}
          className={styles.panel}
        >
          <div className={styles.panelPhoto}>
            <Image src={s.image} alt={s.imageAlt} fill sizes="(max-width: 1024px) 100vw, 560px" />
          </div>
          <div className={styles.panelText}>
            <p className={styles.msLead}>{s.lead}</p>
            <h3 className={styles.msTitle}>{s.title}</h3>
            {s.body}
          </div>
        </div>
      ))}
    </div>
  );
}
