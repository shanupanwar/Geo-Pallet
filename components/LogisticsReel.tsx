"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useScrollProgress } from "./useScrollProgress";
import styles from "./LogisticsReel.module.css";

/**
 * Services page, logistics (owner, 2026-12-03, like the reference site's "Around the clock" filmstrip):
 * pinned while the visitor scrolls; a dashed frame stays in the middle and each next photo wipes in from the
 * right, while a strip of small photos slides past on both sides. Owner's own photos (the old gallery + truck
 * and forklift), in order from yard to customer. Image paths are written in full so the optimizer finds them.
 */
const SHOTS = [
  { src: "/wp-content/uploads/2026/04/geo-pallet-lumber-yard.jpeg", label: "Lumber in", alt: "Lumber stacked at the Geo Pallet yard" },
  { src: "/wp-content/uploads/2026/04/new-wooden-pallet-top-view.jpeg", label: "Built to order", alt: "New wooden pallet built at Geo Pallet" },
  { src: "/wp-content/uploads/2026/04/new-wooden-pallets-stack-yard.jpeg", label: "Ready in our yard", alt: "New wooden pallets stacked in the yard" },
  { src: "/wp-content/uploads/2026/04/wooden-pallets-stacked-warehouse.jpeg", label: "Stock on hand", alt: "Wooden pallets stacked high in the warehouse" },
  { src: "/wp-content/uploads/2026/11/geo-pallet-forklift-lumber-yard.jpeg", label: "Loaded by forklift", alt: "Forklift moving lumber in the Geo Pallet yard" },
  { src: "/wp-content/uploads/2026/03/geo-pallet-delivery-truck.jpeg", label: "On the road", alt: "Truck delivering a load from Geo Pallet" },
];

/** Follows the scroll position with a soft ease, so wheel steps glide instead of jumping. */
function useSmoothed(target: number) {
  const [v, setV] = useState(target);
  const cur = useRef(target);
  useEffect(() => {
    const ease = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 0.1;
    let frame = 0;
    const tick = () => {
      const d = target - cur.current;
      cur.current = Math.abs(d) < 0.0005 ? target : cur.current + d * ease;
      setV(cur.current);
      if (cur.current !== target) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [target]);
  return v;
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};

export default function LogisticsReel({ titleId }: { titleId: string }) {
  const section = useRef<HTMLDivElement>(null);
  const target = useScrollProgress(section);
  const p = useSmoothed(target);
  const [box, setBox] = useState({ w: 1280, h: 800 });

  useEffect(() => {
    const read = () => setBox({ w: window.innerWidth, h: window.innerHeight });
    read();
    window.addEventListener("resize", read);
    return () => window.removeEventListener("resize", read);
  }, []);

  const n = SHOTS.length;
  // each photo holds, then the next wipes in
  const raw = p * (n - 1);
  const i = Math.min(n - 2, Math.floor(raw));
  const f = smooth((raw - i - 0.12) / 0.76);
  const q = i + f;

  const phone = box.w < 768;
  const fw = phone ? box.w * 0.78 : Math.min(box.w * 0.4, box.h * 0.62, 620); // frame width
  const fh = phone ? box.h * 0.46 : box.h * 0.7; // frame height
  const tw = phone ? box.w * 0.3 : Math.min(box.w * 0.15, 260); // thumbnail width
  const th = tw * 1.25;
  const gap = phone ? 12 : 22;
  const m = phone ? 14 : 40; // space between the frame and the nearest thumbnail
  const step = tw + gap;

  // left edge of thumbnail k, measured from the middle of the screen
  const thumbX = (d: number) => {
    const inFrame = -tw / 2;
    if (d >= 1) return fw / 2 + m + (d - 1) * step;
    if (d > 0) return inFrame + (fw / 2 + m - inFrame) * d;
    const left = -fw / 2 - m - tw;
    if (d <= -1) return left + (d + 1) * step;
    return inFrame + (left - inFrame) * -d;
  };

  return (
    <div ref={section} className={styles.reel}>
      <div className={styles.stage}>
        <div className={styles.head}>
          <p className={styles.kicker}>Logistics</p>
          <h2 id={titleId} className={styles.title}>
            From our yard.
            <br />
            <span>To your dock.</span>
          </h2>
        </div>

        <div className={styles.strip} aria-hidden="true">
          {SHOTS.map((s, k) => {
            const d = k - q;
            const near = Math.abs(d) < 1;
            return (
              <div
                key={s.src}
                className={styles.thumb}
                style={{
                  width: tw,
                  height: th,
                  transform: `translate(${thumbX(d)}px, -50%)`,
                  opacity: near ? 0.35 * Math.abs(d) : d < 0 ? 0.55 : 0.9,
                }}
              >
                <Image src={s.src} alt="" fill sizes="260px" loading="eager" />
              </div>
            );
          })}
        </div>

        <figure className={styles.frame} style={{ width: fw, height: fh }}>
          {SHOTS.map((s, k) => {
            const shown = k === i || k === i + 1;
            const clip = k === i + 1 ? `inset(0 0 0 ${(1 - f) * 100}%)` : "none";
            return (
              <div key={s.src} className={styles.layer} style={{ visibility: shown ? "visible" : "hidden", clipPath: clip, zIndex: k === i + 1 ? 2 : 1 }}>
                <Image src={s.src} alt={s.alt} fill sizes="(max-width: 768px) 80vw, 620px" loading="eager" style={{ transform: `scale(${1.06 - 0.06 * (k === i + 1 ? f : 1)})` }} />
                <figcaption className={styles.caption} style={{ opacity: k === i ? clamp(1 - f * 2.5) : k === i + 1 ? clamp(f * 2.5 - 1.5) : 1 }}>
                  {String(k + 1).padStart(2, "0")} · {s.label}
                </figcaption>
              </div>
            );
          })}
        </figure>

        <p className={styles.hint} style={{ opacity: p < 0.04 ? 1 : 0 }} aria-hidden="true">
          Keep scrolling
        </p>
      </div>
    </div>
  );
}
