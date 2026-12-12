"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useNo3D } from "@/components/pallet-3d/webgl";
import { COMPANY, withBase } from "@/lib/site";
import type { LayerKey, LayerPoints } from "./HeroPalletScene";
import styles from "./HeroPallet.module.css";

const HeroPalletScene = dynamic(() => import("./HeroPalletScene"), { ssr: false });

const MODEL = "/models/custom-pallet.glb?v=2026-11-30d";

/** Sizes we build custom pallets in (same as the Products page). */
const SIZE_MIN = "1 × 2 ft";
const SIZE_MAX = COMPANY.largestCustomSize;
const LENGTH = "Length: 2 ft to 30 ft";
const WIDTH = "Width: 1 ft to 8 ft";

const LABELS: { key: LayerKey; one: string; many: string }[] = [
  { key: "nails", one: "nail", many: "nails" },
  { key: "deck", one: "deck board", many: "deck boards" },
  { key: "cross", one: "cross board", many: "cross boards" },
  { key: "stringers", one: "stringer", many: "stringers" },
  { key: "blocks", one: "block", many: "blocks" },
  { key: "bottom", one: "bottom board", many: "bottom boards" },
];

/**
 * Homepage hero: the custom pallet stands square to the screen with its size range; while the visitor
 * scrolls it comes apart into its pieces (real nails lift out), the counts and labels appear, it makes a
 * full turn, then goes back together and stands square again. The counts come from the model.
 */
export default function HeroPallet() {
  const section = useRef<HTMLElement>(null);
  const no3d = useNo3D();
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
  const boards = c ? c.deck + c.cross + c.stringers + c.bottom : 0;
  const show = layers?.apart ?? 0;
  const fade = (from: number, len = 0.04) => Math.min(1, Math.max(0, (p - from) / len));
  // the parts of the heading appear one after another, and leave before the pallet closes
  const part = (from: number) => fade(from) * (1 - fade(0.66, 0.05));
  // the custom pallet intro shows at the start and again at the end, when the pallet stands straight
  const intro = Math.max(1 - fade(0.08, 0.06), fade(0.9, 0.05));
  const shown = LABELS.filter((l) => (c?.[l.key] ?? 0) > 0);
  // labels evenly spaced between the highest and lowest layer anchor (fixed on screen)
  const ys = shown.map((l) => layers?.[l.key]?.y).filter((v): v is number => v !== undefined);
  const top = ys.length ? Math.min(...ys) : box.h * 0.3;
  const bottom = ys.length ? Math.max(...ys) : box.h * 0.7;
  const labelY = (i: number) => (shown.length > 1 ? top + ((bottom - top) * i) / (shown.length - 1) : top);
  const dims = layers?.dims;
  // keep the size labels inside the screen on narrow phones
  const inside = (x: number) => Math.min(Math.max(x, 70), box.w - 62);

  // no 3D on this device: one calm screen with a still picture instead of an empty scroll area
  if (no3d) {
    return (
      <section className={`${styles.hero} ${styles.still}`} aria-label="Custom pallets built to your size">
        <div className={styles.intro}>
          <p className={styles.kicker}>Custom pallets</p>
          <p className={styles.title}>Built to your size.</p>
          <p className={styles.sub}>
            From {SIZE_MIN} up to {SIZE_MAX}, any size in between, made for your load.
          </p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- plain still picture, only for devices without 3D */}
        <img className={styles.stillImg} src={withBase("/home-hero-poster.jpg")} alt="Wooden pallet pieces laid out before assembly" />
      </section>
    );
  }

  return (
    <section ref={section} className={styles.hero} aria-label="How a Geo Pallet custom pallet is built">
      <div ref={stage} className={styles.stage}>
        <HeroPalletScene model={`${base}${MODEL}`} p={p} className={styles.canvas} onLayers={setLayers} />

        <div className={styles.intro} style={{ opacity: intro }} aria-hidden={intro < 0.5}>
          <p className={styles.kicker}>Custom pallets</p>
          <p className={styles.title}>Built to your size.</p>
          <p className={styles.sub}>
            From {SIZE_MIN} up to {SIZE_MAX}, any size in between, made for your load.
          </p>
        </div>

        {dims ? (
          <>
            <span className={styles.dim} style={{ left: inside(dims.a.x), top: dims.a.y, opacity: dims.show }} aria-hidden="true">
              {LENGTH}
            </span>
            <span className={`${styles.dim} ${styles.dimSide}`} style={{ left: wide ? Math.min(dims.b.x + 18, box.w - 150) : Math.min(dims.b.x + 16, box.w - 10), top: dims.b.y, opacity: dims.show }} aria-hidden="true">
              {WIDTH}
            </span>
          </>
        ) : null}

        {c ? (
          <p className={styles.counts} aria-hidden="true">
            <span style={{ opacity: part(0.24) }}>{boards} boards. </span>
            {c.blocks ? <span style={{ opacity: part(0.3) }}>{c.blocks} blocks. </span> : null}
            <span style={{ opacity: part(0.36) }}>{c.nails} nails.</span>
          </p>
        ) : null}

        {/* labels on the right, each with a fixed thin line to its layer */}
        {layers && wide ? (
          <svg className={styles.lines} aria-hidden="true" style={{ opacity: show }}>
            {(() => {
              // always perfectly level and all starting at the same point (owner, 2026-12-01: no tilted lines)
              const xs = shown.map((l) => layers[l.key]?.x).filter((v): v is number => v !== undefined);
              const x1 = Math.min(Math.max(...xs) + 16, labelX - 60);
              return shown.map((l, i) => (layers[l.key] ? <line key={l.key} x1={x1} y1={labelY(i)} x2={labelX - 12} y2={labelY(i)} /> : null));
            })()}
          </svg>
        ) : null}
        <ul className={styles.labels} style={{ opacity: show }} aria-hidden={show < 0.5}>
          {shown.map((l, i) => {
            const n = c?.[l.key] ?? 0;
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
