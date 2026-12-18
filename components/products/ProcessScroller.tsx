"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useNo3D } from "@/components/pallet-3d/webgl";
import { STEP_NAMES, type Steps } from "@/content/data/product-steps";
import styles from "./ProcessScroller.module.css";

// three.js only runs in the browser
const ProcessScene = dynamic(() => import("./ProcessScene"), { ssr: false });

export type Sizes = { a: string; b: string; c?: string; note: string };

/** Change this whenever the files in public/models are re-exported, so browsers fetch the new ones. */
const MODEL_VERSION = "2026-12-18a";

/** Share of the scroll each step gets: step 05 (the ISPM 15 mark) stays on screen longer (owner, 2026-12-03). */
const WEIGHTS = [1, 1, 1, 1, 1.8, 1];
const TOTAL = WEIGHTS.reduce((a, b) => a + b, 0);
/** scroll share (0 → 1) → step time (0 → 6) */
const toT = (p: number) => {
  let left = p * TOTAL;
  for (let i = 0; i < 6; i++) {
    if (left < WEIGHTS[i]) return i + left / WEIGHTS[i];
    left -= WEIGHTS[i];
  }
  return 6;
};
/** step time → scroll share */
const toP = (t: number) => {
  const k = Math.floor(t);
  return (WEIGHTS.slice(0, k).reduce((a, b) => a + b, 0) + (t - k) * WEIGHTS[k]) / TOTAL;
};

/**
 * Pinned, scroll-driven "From consulting to quality control" for one product: while this section
 * scrolls past, the 3D model goes through the six steps. The step list sits on the left (current one
 * highlighted) and a caption card shows that step's text. Clicking a step scrolls to it.
 */
export default function ProcessScroller({ model, name, sizes, steps }: { model: string; name: string; sizes: Sizes; steps: Steps }) {
  // every product shows all six steps (owner, 2026-12-15; a three-step version for stock pallets was removed)
  const shown = [0, 1, 2, 3, 4, 5];
  const section = useRef<HTMLElement>(null);
  const no3d = useNo3D();
  const [t, setT] = useState(0);
  const [picked, setPicked] = useState(0); // step chosen by tapping, on devices without 3D
  const [labels, setLabels] = useState({ a: { x: 0, y: 0 }, b: { x: 0, y: 0 }, c: { x: 0, y: 0 }, show: 0 });
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      setT(Math.min(5.999, toT(p)));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  // which step is current
  const six = Math.min(5, Math.floor(t));
  const step = no3d ? picked : six;

  const goTo = (i: number) => {
    if (no3d) return setPicked(i); // no scroll story without 3D: just show that step's text
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: top + toP(i + 0.55) * total, behavior: "smooth" });
  };

  return (
    <section ref={section} className={`${styles.scroller} ${no3d ? styles.no3d : ""}`} aria-label={`How we make: ${name}`}>
      <div className={styles.stage}>
        {no3d ? null : <ProcessScene model={`${base}${model}?v=${MODEL_VERSION}`} t={t} className={styles.canvas} onLabels={setLabels} height={!!sizes.c} />}

        {/* size labels sit just off their lines: below the front line, to the right of the side line */}
        <span className={styles.dim} style={{ left: labels.a.x, top: labels.a.y + 14, opacity: labels.show }} aria-hidden="true">
          {sizes.a}
        </span>
        <span className={`${styles.dim} ${styles.dimSide}`} style={{ left: labels.b.x + 16, top: labels.b.y, opacity: labels.show }} aria-hidden="true">
          {sizes.b}
        </span>
        {sizes.c ? (
          <span className={`${styles.dim} ${styles.dimLeft}`} style={{ left: labels.c.x - 16, top: labels.c.y, opacity: labels.show }} aria-hidden="true">
            {sizes.c}
          </span>
        ) : null}

        <div className={styles.side}>
          <p className={styles.kicker}>
            From consulting to quality control <span>( {String(step + 1).padStart(2, "0")} / {String(shown.length).padStart(2, "0")} )</span>
          </p>
          <ol className={styles.list}>
            {shown.map((k, i) => (
              <li key={k}>
                <button type="button" className={styles.item} aria-current={i === step ? "step" : undefined} onClick={() => goTo(i)}>
                  <span className={styles.no}>0{i + 1}</span>
                  {STEP_NAMES[k]}
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className={styles.card} key={step}>
          <p className={styles.cardNo}>
            0{step + 1} · {STEP_NAMES[shown[step]]}
          </p>
          <p className={styles.cardText}>{steps[shown[step]]}</p>
          {/* the size note goes with planning */}
          {step === 1 ? <p className={styles.cardNote}>{sizes.note}</p> : null}
        </div>

        <p className={styles.hint} style={{ opacity: t < 0.4 ? 1 : 0 }} aria-hidden="true">
          Keep scrolling
        </p>
      </div>
    </section>
  );
}
