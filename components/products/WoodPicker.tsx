"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./WoodPicker.module.css";

export type Wood = { name: string; use: string; board: string };
export type Lumber = { name: string; text: string };

/**
 * Products → Our wood (2026-12-18), in the style of Apple's "pick your colour" section: one big board of the chosen wood
 * on the left, round wood dots under it to switch, and one bold sentence on the right. It moves to the next wood by
 * itself every few seconds until the visitor picks one or points at it. Boards: scripts/make-wood-boards.mjs.
 */
export default function WoodPicker({ woods, lumber = [] }: { woods: Wood[]; lumber?: Lumber[] }) {
  const [i, setI] = useState(0);
  const [auto, setAuto] = useState(true);
  const hover = useRef(false);

  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (!hover.current) setI((v) => (v + 1) % woods.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [auto, woods.length]);

  const w = woods[i];
  return (
    <div className={styles.picker}>
      <div
        className={styles.stage}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") hover.current = true;
        }}
        onPointerLeave={() => (hover.current = false)}
      >
        <div className={styles.boardWrap} aria-hidden="true">
          {woods.map((b, k) => (
            <span key={b.name} className={`${styles.board} ${k === i ? styles.on : ""}`} style={{ backgroundImage: `url(${b.board})` }} />
          ))}
        </div>
        <div className={styles.dots} role="group" aria-label="Choose a wood">
          {woods.map((b, k) => (
            <button
              key={b.name}
              type="button"
              className={`${styles.dot} ${k === i ? styles.dotOn : ""}`}
              style={{ backgroundImage: `url(${b.board})` }}
              aria-label={b.name}
              aria-pressed={k === i}
              onClick={() => {
                setI(k);
                setAuto(false);
              }}
            />
          ))}
        </div>
        <p className={styles.dotName} aria-hidden="true">
          {w.name}
        </p>
      </div>
      <div className={styles.copy} aria-live="polite">
        <p className={styles.count}>
          {i + 1} / {woods.length}
        </p>
        <p className={styles.statement}>
          <strong>{w.name}.</strong> <span>{w.use}.</span>
        </p>
        <ul className={styles.all}>
          {woods.map((b, k) => (
            <li key={b.name} className={k === i ? styles.allOn : undefined}>
              {b.name}
            </li>
          ))}
        </ul>
        {lumber.length > 0 && (
          <div className={styles.lumber}>
            <p className={styles.lumberTitle}>Four kinds of lumber</p>
            <ol className={styles.lumberList}>
              {lumber.map((l) => (
                <li key={l.name}>
                  <strong>{l.name}</strong>
                  <span>{l.text}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
