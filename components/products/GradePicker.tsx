"use client";

import { useState } from "react";
import styles from "./GradePicker.module.css";

export type Grade = {
  name: string;
  tag: string;
  /** one entry per defect, in the same order as `defects` */
  limits: { value: string; unit?: string; pct?: number }[];
};

/**
 * Lumber grades in one compact strip (owner, 2026-12-18: minimum information, minimum space, still covers everything).
 * Four grade tabs; the chosen grade's limits sit in one row of five small figures with thin gold bars.
 */
export default function GradePicker({ grades, defects }: { grades: Grade[]; defects: string[] }) {
  const [active, setActive] = useState(0);
  const g = grades[active];

  return (
    <div className={styles.wrap}>
      <div className={styles.tabs} role="tablist" aria-label="Lumber grade">
        {grades.map((gr, i) => (
          <button
            key={gr.name}
            type="button"
            role="tab"
            id={`grade-tab-${i}`}
            aria-selected={i === active}
            aria-controls="grade-panel"
            className={`${styles.tab} ${i === active ? styles.on : ""}`}
            onClick={() => setActive(i)}
          >
            {gr.name}
          </button>
        ))}
      </div>

      <div id="grade-panel" role="tabpanel" aria-labelledby={`grade-tab-${active}`} className={styles.panel}>
        <p className={styles.tag}>{g.tag}</p>
        <dl key={g.name} className={styles.stats}>
          {defects.map((d, i) => {
            const l = g.limits[i];
            return (
              <div key={d} className={styles.stat}>
                <dt>{d}</dt>
                <dd>
                  <strong>{l.value}</strong>
                  {l.unit && <span>{l.unit}</span>}
                </dd>
                <span className={styles.bar} aria-hidden="true">
                  <span style={{ width: `${l.pct ?? 0}%` }} />
                </span>
              </div>
            );
          })}
        </dl>
      </div>
    </div>
  );
}
