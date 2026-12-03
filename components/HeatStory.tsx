"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { HEAT_T } from "./HeatScene";
import { useScrollProgress } from "./useScrollProgress";
import styles from "./SceneStory.module.css";
import heat from "./HeatStory.module.css";

const HeatScene = dynamic(() => import("./HeatScene"), { ssr: false });

const MODEL = "/models/four-way-pallet.glb?v=2026-11-30d";

const lin = (p: number, [a, b]: readonly [number, number]) => Math.min(1, Math.max(0, (p - a) / (b - a)));

/**
 * Products page, heat treatment: the reference site's "approved for export" scene in our colours.
 * The pallet is shown as a heat-camera picture warming up to 56 °C in the core, held for 30 minutes,
 * then the ISPM 15 mark. Facts from the owner: heat-treated lumber from certified mills, mark applied after assembly.
 */
export default function HeatStory({ id }: { id: string }) {
  const section = useRef<HTMLElement>(null);
  const p = useScrollProgress(section);
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

  const warm = lin(p, HEAT_T.warm);
  const hold = lin(p, HEAT_T.hold);
  const temp = Math.round(20 + 36 * warm);
  const minutes = Math.round(30 * hold);
  const cam = lin(p, HEAT_T.camOn) * (1 - lin(p, HEAT_T.camOff));
  const mark = lin(p, HEAT_T.mark);
  // temperature line: rises while warming, flat while holding (drawn as the visitor scrolls)
  const drawn = Math.min(1, lin(p, [HEAT_T.warm[0], HEAT_T.hold[1]]));

  return (
    <section ref={section} id={id} className={styles.story} aria-labelledby={`${id}-title`}>
      <div className={styles.stage}>
        <div className={`${styles.wash} ${heat.glow}`} style={{ opacity: cam * (0.3 + 0.7 * warm) }} aria-hidden="true" />
        <HeatScene model={`${base}${MODEL}`} p={p} className={styles.canvas} />

        <div className={`${styles.corner} ${styles.topLeft}`}>
          <p className={styles.kicker}>Approved for export</p>
          <p className={styles.lead}>
            We build with heat-treated lumber from certified mills: the wood’s core is held at 56 °C for at least 30 minutes. After
            assembly we apply the ISPM 15 mark, so the pallet is ready for international shipping.
          </p>
        </div>

        {/* heat scale on the right, with a marker at the current temperature */}
        <div className={heat.scale} style={{ opacity: cam }} aria-hidden="true">
          <span className={heat.bar} />
          {[56, 40, 20].map((t) => (
            <span key={t} className={heat.tick} style={{ bottom: `${((t - 20) / 36) * 100}%` }}>
              {t} °C
            </span>
          ))}
          <span className={heat.marker} style={{ bottom: `${warm * 100}%` }} />
        </div>

        <svg className={heat.curve} viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 110 C 70 108, 120 40, 200 18 L 400 18" pathLength={1} style={{ strokeDashoffset: 1 - drawn }} />
        </svg>

        <h2 id={`${id}-title`} className={`${styles.corner} ${styles.bottomLeft} ${styles.big}`}>
          Heat-treated
          <br />
          to ISPM 15
        </h2>

        <p className={`${styles.corner} ${styles.bottomRight} ${styles.figure}`}>
          <span className={styles.figureLabel}>{mark > 0.5 ? "ISPM 15 mark applied" : "Core temperature · time"}</span>
          {temp} °C · {minutes} min
        </p>

        <p className={styles.hint} style={{ opacity: p < 0.05 ? 1 : 0 }} aria-hidden="true">
          Keep scrolling
        </p>
      </div>
    </section>
  );
}
