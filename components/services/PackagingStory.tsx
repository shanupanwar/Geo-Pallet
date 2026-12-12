"use client";

import dynamic from "next/dynamic";
import { useRef } from "react";
import { PACK_T } from "./PackagingScene";
import { useScrollProgress } from "@/components/shared/useScrollProgress";
import { useNo3D } from "@/components/pallet-3d/webgl";
import styles from "./SceneStory.module.css";

const PackagingScene = dynamic(() => import("./PackagingScene"), { ssr: false });

const V = "?v=2026-11-30d";
const PALLET = `/models/four-way-pallet.glb${V}`;
const SKID = `/models/wooden-skid.glb${V}`;

const STAGES = [
  { n: "01", name: "Pallets", text: "Boxed or stacked goods, built to your load and size.", t: PACK_T.pallet },
  { n: "02", name: "Skids", text: "Machinery and long, heavy items moved by forklift.", t: PACK_T.skid },
  { n: "03", name: "Crates", text: "Export and fragile equipment, built around your product.", t: PACK_T.crate },
] as const;

/**
 * Services page, wood packaging: the only animated part of the page (owner, 2026-12-03). One load is shown on a
 * pallet, then on a skid, then a crate is built around it (owner's pick "pallet → skid → crate"), like the
 * reference site's packaging scene; text sits in the corners.
 */
export default function PackagingStory({ id }: { id: string }) {
  const section = useRef<HTMLElement>(null);
  const labels = useRef<(HTMLElement | null)[]>([]);
  const p = useScrollProgress(section);
  const no3d = useNo3D();
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const end = Math.min(1, Math.max(0, (p - 0.86) / 0.08));
  const now = STAGES.findIndex((s) => p >= s.t[0] && p < s.t[1]);

  return (
    <section ref={section} id={id} className={`${styles.story} ${no3d ? styles.no3d : styles.long}`} aria-labelledby={`${id}-title`}>
      <div className={styles.stage}>
        {no3d ? null : <PackagingScene pallet={`${base}${PALLET}`} skid={`${base}${SKID}`} p={p} className={styles.canvas} labels={labels} />}

        <div className={`${styles.corner} ${styles.topLeft}`}>
          <p className={styles.kicker}>Wood packaging</p>
          <p className={styles.lead}>One product, the right packaging. We look at what you ship and build the pallet, skid or crate that fits it.</p>
          <ol className={styles.stages}>
            {STAGES.map((s, i) => (
              <li key={s.n} className={i === now || no3d ? styles.stageOn : undefined}>
                <span className={styles.stageNum}>{s.n}</span>
                <span>
                  <strong>{s.name}</strong>
                  <span className={styles.stageText}>{s.text}</span>
                </span>
              </li>
            ))}
          </ol>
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
