"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { useScrollProgress } from "./useScrollProgress";
import styles from "./SceneStory.module.css";

const PackagingScene = dynamic(() => import("./PackagingScene"), { ssr: false });

/** The everyday 4-way pallet as the crate base (same model as the Products page). */
const MODEL = "/models/four-way-pallet.glb?v=2026-11-30d";

/**
 * Services page, wood packaging: the only animated part of the page (owner, 2026-12-03). The crate is built
 * around the load while the visitor scrolls, like the reference site's packaging scene; text sits in the corners.
 */
export default function PackagingStory({ id }: { id: string }) {
  const section = useRef<HTMLElement>(null);
  const labels = useRef<(HTMLElement | null)[]>([]);
  const p = useScrollProgress(section);
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const end = Math.min(1, Math.max(0, (p - 0.8) / 0.1));

  return (
    <section ref={section} id={id} className={styles.story} aria-labelledby={`${id}-title`}>
      <div className={styles.stage}>
        <PackagingScene model={`${base}${MODEL}`} p={p} className={styles.canvas} labels={labels} />

        <div className={`${styles.corner} ${styles.topLeft}`}>
          <p className={styles.kicker}>Wood packaging</p>
          <p className={styles.lead}>Every product is different. We measure yours and build the crate around it, so it fits and stays put.</p>
        </div>

        <h2 id={`${id}-title`} className={`${styles.corner} ${styles.bottomLeft} ${styles.big}`}>
          Packaging
          <br />
          built for
          <br />
          your product
        </h2>

        <p className={`${styles.corner} ${styles.bottomRight} ${styles.figure} ${styles.fade}`} style={{ opacity: 0.35 + 0.65 * end }}>
          <span className={styles.figureLabel}>Length · Width · Height</span>L × W × H
        </p>

        {["Width", "Length", "Height"].map((t, i) => (
          <span
            key={t}
            className={styles.label}
            aria-hidden="true"
            ref={(n) => {
              labels.current[i] = n;
            }}
          >
            {t}
          </span>
        ))}

        <p className={styles.hint} style={{ opacity: p < 0.05 ? 1 : 0 }} aria-hidden="true">
          Keep scrolling
        </p>
      </div>
    </section>
  );
}
