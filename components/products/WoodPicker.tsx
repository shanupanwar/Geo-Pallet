"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./WoodPicker.module.css";

export type Wood = { name: string; use: string; board: string };
export type LumberLook = "mill" | "graded" | "kiln" | "ht";
export type Lumber = { name: string; text: string; look: LumberLook };

/**
 * Products → Our wood (2026-12-18), a two-step picker like Apple's buy pages (owner's pick A): choose the wood, then the
 * lumber. One big board on the left shows both: the wood's grain, and how the lumber is prepared (Mill Run = rough bark
 * edge, Standard graded = clean, Kiln-dried = lighter and drier, Heat-treated = our ISPM 15 mark stamped on it).
 * The wood moves on by itself every few seconds until the visitor picks something or points at it.
 * Boards: scripts/make-wood-boards.mjs.
 */
export default function WoodPicker({
  woods,
  lumber,
  mark,
}: {
  woods: Wood[];
  lumber: Lumber[];
  mark: { top: string; bottom: string };
}) {
  const [i, setI] = useState(0);
  const [j, setJ] = useState(1);
  const [auto, setAuto] = useState(true);
  const hover = useRef(false);

  useEffect(() => {
    if (!auto || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => {
      if (!hover.current) setI((v) => (v + 1) % woods.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [auto, woods.length]);

  const pickWood = (k: number) => {
    setI(k);
    setAuto(false);
  };
  const pickLumber = (k: number) => {
    setJ(k);
    setAuto(false);
  };

  const w = woods[i];
  const l = lumber[j];
  return (
    <div
      className={styles.picker}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") hover.current = true;
      }}
      onPointerLeave={() => (hover.current = false)}
    >
      <div className={styles.stage}>
        <div className={`${styles.boardWrap} ${styles[l.look]}`} aria-hidden="true">
          <div className={styles.face}>
            {woods.map((b, k) => (
              <span key={b.name} className={`${styles.board} ${k === i ? styles.on : ""}`} style={{ backgroundImage: `url(${b.board})` }} />
            ))}
            <span className={styles.saw} />
            <span className={styles.wane} />
            <span className={styles.kd}>KD</span>
            <span className={styles.stamp}>
              <b>{mark.top}</b>
              <i>{mark.bottom}</i>
            </span>
          </div>
          <div className={styles.edge}>
            {woods.map((b, k) => (
              <span key={b.name} className={k === i ? styles.on : undefined} style={{ backgroundImage: `url(${b.board})` }} />
            ))}
          </div>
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
              onClick={() => pickWood(k)}
            />
          ))}
        </div>
        <p className={styles.dotName} aria-hidden="true">
          {w.name}
        </p>
      </div>

      <div className={styles.copy}>
        <p className={styles.statement} aria-live="polite">
          <strong>
            {w.name}, {l.name.toLowerCase()}.
          </strong>{" "}
          <span>{w.use}.</span>
        </p>

        <p className={styles.label}>Wood</p>
        <div className={styles.woodRow} role="group" aria-label="Choose a wood">
          {woods.map((b, k) => (
            <button
              key={b.name}
              type="button"
              className={k === i ? styles.woodOn : undefined}
              aria-pressed={k === i}
              onClick={() => pickWood(k)}
            >
              {b.name}
            </button>
          ))}
        </div>

        <p className={styles.label}>Lumber</p>
        <div className={styles.tiles} role="group" aria-label="Choose a kind of lumber">
          {lumber.map((x, k) => (
            <button
              key={x.name}
              type="button"
              className={`${styles.tile} ${k === j ? styles.tileOn : ""}`}
              aria-pressed={k === j}
              onClick={() => pickLumber(k)}
            >
              <strong>{x.name}</strong>
              <span>{x.text}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
