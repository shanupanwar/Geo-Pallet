"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import type { LayerKey, LayerPoints } from "./HeroPalletScene";
import styles from "./HeroPallet.module.css";

const HeroPalletScene = dynamic(() => import("./HeroPalletScene"), { ssr: false });

const MODEL = "/models/block-pallet.glb?v=2026-11-30c";

const LABELS: { key: LayerKey; one: string; many: string }[] = [
  { key: "nails", one: "nail", many: "nails" },
  { key: "deck", one: "deck board", many: "deck boards" },
  { key: "cross", one: "cross board", many: "cross boards" },
  { key: "blocks", one: "block", many: "blocks" },
  { key: "bottom", one: "bottom board", many: "bottom boards" },
];

/**
 * Homepage hero: the 3D block pallet comes apart into its pieces while the visitor scrolls, the
 * counts appear ("17 boards. 9 blocks. 111 nails.") with labels pointing at each layer, it turns,
 * then goes back together; scrolling on reaches the next section. The counts come from the model.
 */
export default function HeroPallet() {
  const section = useRef<HTMLElement>(null);
  const [p, setP] = useState(0);
  const [layers, setLayers] = useState<LayerPoints | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const wide = box.w > 1024;
  const labelX = box.w - 260;
  const labelY = (i: number) => box.h * (0.3 + i * 0.1);
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";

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
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const c = layers?.counts;
  const boards = c ? c.deck + c.cross + c.bottom : 0;
  const show = layers?.apart ?? 0;
  // the three parts of the heading appear one after another
  const part = (from: number) => Math.min(1, Math.max(0, (p - from) / 0.04)) * (1 - Math.min(1, Math.max(0, (p - 0.66) / 0.05)));

  return (
    <section ref={section} className={styles.hero} aria-label="How a Geo Pallet block pallet is built">
      <div ref={stage} className={styles.stage}>
        <HeroPalletScene model={`${base}${MODEL}`} p={p} className={styles.canvas} onLayers={setLayers} />

        {c ? (
          <p className={styles.counts}>
            <span style={{ opacity: part(0.24) }}>{boards} boards. </span>
            <span style={{ opacity: part(0.3) }}>{c.blocks} blocks. </span>
            <span style={{ opacity: part(0.36) }}>{c.nails} nails.</span>
          </p>
        ) : null}

        {/* labels on the right with a thin line to each layer */}
        {layers && wide ? (
          <svg className={styles.lines} aria-hidden="true" style={{ opacity: show }}>
            {LABELS.map((l, i) => {
              const pt = layers[l.key];
              if (!pt || !c?.[l.key]) return null;
              return <line key={l.key} x1={Math.min(pt.x + 14, labelX - 80)} y1={pt.y} x2={labelX - 12} y2={labelY(i)} />;
            })}
          </svg>
        ) : null}
        <ul className={styles.labels} style={{ opacity: show }} aria-hidden={show < 0.5}>
          {LABELS.map((l, i) => {
            const n = c?.[l.key] ?? 0;
            if (!n) return null;
            return (
              <li key={l.key} style={wide ? { top: labelY(i), left: labelX } : undefined}>
                {n} {n === 1 ? l.one : l.many}
              </li>
            );
          })}
        </ul>

        <p className={styles.hint} style={{ opacity: p < 0.08 ? 1 : 0 }} aria-hidden="true">
          Keep scrolling
        </p>
      </div>
    </section>
  );
}
