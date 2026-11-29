"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import styles from "./GlanceTabs.module.css";

export type GlanceRow = { id: string; name: string; size: string; entry: string; best: string; export: string };
export type GlanceGroup = { group: string; rows: GlanceRow[] };

const COLS = ["Size", "Forklift entry", "Best for", "Heat treated"];

/**
 * Products page "Which product fits your job?": a short spec table with one tab per group
 * (Pallets / Cribbing / Crates, like the menu), so only one group shows at a time.
 * All groups stay in the page (hidden ones too) for Google.
 */
export default function GlanceTabs({ title, groups }: { title: React.ReactNode; groups: GlanceGroup[] }) {
  const [active, setActive] = useState(0);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = (active + (e.key === "ArrowRight" ? 1 : groups.length - 1)) % groups.length;
    setActive(next);
    document.getElementById(`glance-tab-${next}`)?.focus();
  };
  return (
    <>
      <div className={styles.top}>
        {title}
        <div role="tablist" aria-label="Product groups" className={styles.tabs} onKeyDown={onKey}>
          {groups.map((g, i) => (
            <button
              key={g.group}
              id={`glance-tab-${i}`}
              type="button"
              role="tab"
              aria-selected={active === i}
              aria-controls={`glance-panel-${i}`}
              tabIndex={active === i ? 0 : -1}
              className={styles.tab}
              onClick={() => setActive(i)}
            >
              {g.group}
              <span className={styles.count}>{g.rows.length}</span>
            </button>
          ))}
        </div>
      </div>
      {groups.map((g, i) => (
        <div key={g.group} id={`glance-panel-${i}`} role="tabpanel" aria-labelledby={`glance-tab-${i}`} hidden={active !== i}>
          <table className={styles.spec}>
            <thead>
              <tr>
                <th scope="col">Product</th>
                {COLS.map((c) => (
                  <th key={c} scope="col">{c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {g.rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row">
                    <a href={`#${r.id}`}>{r.name}</a>
                  </th>
                  <td data-label={COLS[0]}>{r.size}</td>
                  <td data-label={COLS[1]}>{r.entry}</td>
                  <td data-label={COLS[2]}>{r.best}</td>
                  <td data-label={COLS[3]}>
                    <span className={styles.ht}>
                      <Check aria-hidden="true" />
                      {r.export}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  );
}
