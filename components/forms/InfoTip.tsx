"use client";

import { useEffect, useId, useRef, useState } from "react";
import styles from "./InfoTip.module.css";

/**
 * Long quote forms (owner, 2026-12-17): a small gold "i" after a confusing label (top boards, notches, stringers…).
 * Hover (computers) or tap (phones) shows one short plain-English explanation; tap again, tap elsewhere or Esc closes it.
 * Text comes from "info" on the field in content/forms/*.json.
 */
export default function InfoTip({ text, label }: { text: string; label: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <span ref={ref} className={styles.wrap}>
      <button
        type="button"
        className={styles.btn}
        aria-label={`What is "${label}"?`}
        aria-expanded={open}
        aria-describedby={id}
        onClick={(e) => {
          e.preventDefault(); // inside a <label>: don't jump into the box
          e.stopPropagation();
          setOpen((o) => !o);
        }}
      >
        i
      </button>
      <span role="tooltip" id={id} className={`${styles.tip} ${open ? styles.open : ""}`}>
        {text}
      </span>
    </span>
  );
}
