"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import styles from "./PalletStory.module.css";

// three.js only runs in the browser; the page text is rendered normally for Google.
const PalletScene = dynamic(() => import("./PalletScene"), { ssr: false });

export type StoryStep = {
  /** Scroll range (0–1) in which this step's text is shown. */
  from: number;
  to: number;
  left: React.ReactNode;
  right?: React.ReactNode;
};

/**
 * Full-screen scrolling story around the 3D pallet (Products page top). The section is several
 * screens tall; while it scrolls past, the stage stays pinned, the pallet turns and the text steps
 * change. All text is in the page from the start, so it is readable without scrolling effects too.
 */
export default function PalletStory({
  title,
  steps,
  withLoad = false,
  stat,
}: {
  title: string;
  steps: StoryStep[];
  withLoad?: boolean;
  stat?: { from: number; value: string; label: string };
}) {
  const section = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  const [labels, setLabels] = useState({ length: { x: 0, y: 0 }, width: { x: 0, y: 0 }, show: 0 });

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      setP(total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0);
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

  const visibility = (from: number, to: number) => {
    const fadeIn = from <= 0 ? 1 : Math.min(1, Math.max(0, (p - from) / 0.06));
    const fadeOut = to >= 1 ? 1 : Math.min(1, Math.max(0, (to - p) / 0.06));
    return Math.min(fadeIn, fadeOut);
  };

  return (
    <section ref={section} className={styles.story} aria-label={title}>
      <div className={styles.stage}>
        <p className={styles.bigTitle} aria-hidden="true" style={{ opacity: 1 - Math.min(1, p / 0.2), transform: `translateY(${-p * 120}px)` }}>
          {title}
        </p>
        <PalletScene progress={p} withLoad={withLoad} className={styles.canvas} onLabels={setLabels} />

        <span className={styles.dim} style={{ left: labels.length.x, top: labels.length.y, opacity: labels.show }} aria-hidden="true">
          48″
        </span>
        <span className={styles.dim} style={{ left: labels.width.x, top: labels.width.y, opacity: labels.show }} aria-hidden="true">
          40″
        </span>

        {steps.map((s, i) => {
          const v = visibility(s.from, s.to);
          return (
            <div key={i} className={styles.step} style={{ opacity: v, visibility: v > 0.01 ? "visible" : "hidden" }}>
              <div className={styles.left} style={{ transform: `translateY(${(1 - v) * 24}px)` }}>
                {s.left}
              </div>
              {s.right ? (
                <div className={styles.right} style={{ transform: `translateY(${(1 - v) * 24}px)` }}>
                  {s.right}
                </div>
              ) : null}
            </div>
          );
        })}

        {stat ? (
          <div className={styles.stat} style={{ opacity: Math.min(1, Math.max(0, (p - stat.from) / 0.08)) }}>
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </div>
        ) : null}

        <p className={styles.hint} style={{ opacity: 1 - Math.min(1, p / 0.1) }} aria-hidden="true">
          Keep scrolling
        </p>
      </div>
    </section>
  );
}
