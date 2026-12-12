"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useScrollProgress } from "@/components/shared/useScrollProgress";
import styles from "./LogisticsReel.module.css";

/**
 * Services page, logistics (owner, 2026-12-03, like the reference site's "Around the clock" filmstrip):
 * pinned while the visitor scrolls; a rounded photo stays in the middle and each next photo wipes in from the
 * right, while a strip of small photos slides past on both sides. Owner's own photos from the Google Business profiles
 * (printed logos cropped off), in order from yard to customer. No dashed frame (owner: more professional). Image paths are written in full so the optimizer finds them.
 */
const SHOTS = [
  { src: "/wp-content/uploads/2026/12/wooden-pallet-stacks-ready-geo-pallet-yard.jpeg", label: "Stock in our yard", text: "Pallets built and stacked, ready to go.", alt: "Tall stacks of new wooden pallets in the Geo Pallet yard" },
  { src: "/wp-content/uploads/2026/12/forklift-loading-pallets-into-trailer.jpeg", label: "Loaded by forklift", text: "Full stacks go straight into the trailer.", alt: "Forklift loading wooden pallets into a trailer at Geo Pallet" },
  { src: "/wp-content/uploads/2026/12/loading-wooden-pallets-into-truck.jpeg", label: "Packed tight", text: "Every load braced so it arrives the way it left.", alt: "Geo Pallet worker bracing pallets inside a truck" },
  { src: "/wp-content/uploads/2026/12/strapping-pallet-load-flatbed-truck.jpeg", label: "Strapped for the road", text: "Flatbed loads strapped down before they leave.", alt: "Worker strapping a load of pallets on a flatbed truck" },
  { src: "/wp-content/uploads/2026/12/geo-pallet-truck-loaded-with-pallets.jpeg", label: "Our own trucks", text: "Across the Lower Mainland and U.S. border areas.", alt: "Geo Pallet Ltd. truck loaded with wooden pallets" },
  { src: "/wp-content/uploads/2026/12/forklift-and-truck-geo-pallet-yard.jpeg", label: "Freight pickup", text: "Large orders picked up from our yard by freight partners.", alt: "Forklift next to a freight truck in the Geo Pallet yard" },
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
  const now = f < 0.5 ? i : i + 1;

  const phone = box.w < 768;
  const fw = phone ? box.w * 0.84 : Math.min(box.w * 0.38, box.h * 0.58, 600); // frame width
  const fh = phone ? box.h * 0.44 : box.h * 0.62; // frame height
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
                <Image src={s.src} alt={s.alt} fill sizes="260px" loading="eager" />
              </div>
            );
          })}
        </div>

        <div className={styles.frame} style={{ width: fw, height: fh }}>
          {SHOTS.map((s, k) => {
            const shown = k === i || k === i + 1;
            const clip = k === i + 1 ? `inset(0 0 0 ${(1 - f) * 100}%)` : "none";
            return (
              <div key={s.src} className={styles.layer} style={{ visibility: shown ? "visible" : "hidden", clipPath: clip, zIndex: k === i + 1 ? 2 : 1 }}>
                <Image src={s.src} alt={s.alt} fill sizes="(max-width: 768px) 80vw, 620px" loading="eager" style={{ transform: `scale(${1.06 - 0.06 * (k === i + 1 ? f : 1)})` }} />
              </div>
            );
          })}
        </div>

        {/* under the photo: number, name and one line, then a thin gold progress line */}
        <div className={styles.meta} style={{ width: fw, top: `calc(${phone ? 50 : 54}% + ${fh / 2 + (phone ? 14 : 20)}px)` }}>
          <div className={styles.metaRow}>
            <p className={styles.metaText} key={now}>
              <strong>
                <span>{String(now + 1).padStart(2, "0")}</span> {SHOTS[now].label}
              </strong>
              {SHOTS[now].text}
            </p>
            <span className={styles.count}>
              {String(now + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
            </span>
          </div>
          <span className={styles.progress} aria-hidden="true">
            <span style={{ transform: `scaleX(${(q + 1) / n})` }} />
          </span>
        </div>

        <p className={styles.hint} style={{ opacity: p < 0.04 ? 1 : 0 }} aria-hidden="true">
          Keep scrolling
        </p>
      </div>
    </div>
  );
}
