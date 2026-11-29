"use client";
/* eslint-disable @next/next/no-img-element -- decorative copies of an already-sized picture inside the step animations */

import { useEffect, useRef, useState } from "react";
import imageLoader from "@/lib/image-loader";
import { STEP_NAMES, type Steps } from "@/content/data/product-steps";
import styles from "./StepStage.module.css";

export type Sizes = { a: string; b: string; note: string };

const STEP_MS = 6000;

// Manufacturing: the picture is cut into a grid of pieces; each piece flies out in its own direction
// (fixed values, so every visit looks the same) and then returns to its place.
const ROWS = 4;
const COLS = 6;
const TILES = Array.from({ length: ROWS * COLS }, (_, i) => {
  const r = Math.floor(i / COLS);
  const c = i % COLS;
  const n = Math.sin(i * 12.9898) * 43758.5453;
  const rnd = n - Math.floor(n);
  // spread stays inside the picture frame so every piece stays visible
  const dx = (c - (COLS - 1) / 2) * (10 + rnd * 6);
  const dy = (r - (ROWS - 1) / 2) * (16 + rnd * 10) - 4;
  return {
    clip: `inset(${(r * 100) / ROWS}% ${100 - ((c + 1) * 100) / COLS}% ${100 - ((r + 1) * 100) / ROWS}% ${(c * 100) / COLS}%)`,
    tx: `${dx.toFixed(1)}%`,
    ty: `${dy.toFixed(1)}%`,
    rot: `${((rnd - 0.5) * 40).toFixed(1)}deg`,
    delay: Math.round(rnd * 220),
  };
});
const NAILS = [
  [26, 40],
  [40, 34],
  [56, 32],
  [72, 40],
  [34, 56],
  [52, 58],
  [68, 56],
];

/** Line-drawing ("blueprint") version of a cut-out picture, made once per image in the browser. */
const blueprintCache = new Map<string, Promise<string>>();
function blueprint(url: string): Promise<string> {
  const hit = blueprintCache.get(url);
  if (hit) return hit;
  const job = new Promise<string>((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const w = Math.min(900, img.naturalWidth);
      const h = Math.round((img.naturalHeight / img.naturalWidth) * w);
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d", { willReadFrequently: true })!;
      g.drawImage(img, 0, 0, w, h);
      const src = g.getImageData(0, 0, w, h).data;
      // brightness of each pixel, counting see-through pixels as dark so outlines show
      const lum = new Float32Array(w * h);
      for (let i = 0; i < w * h; i++) {
        const a = src[i * 4 + 3] / 255;
        lum[i] = ((src[i * 4] * 0.3 + src[i * 4 + 1] * 0.59 + src[i * 4 + 2] * 0.11) / 255) * a + a * 0.35;
      }
      const out = g.createImageData(w, h);
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          const i = y * w + x;
          const gx = -lum[i - w - 1] - 2 * lum[i - 1] - lum[i + w - 1] + lum[i - w + 1] + 2 * lum[i + 1] + lum[i + w + 1];
          const gy = -lum[i - w - 1] - 2 * lum[i - w] - lum[i - w + 1] + lum[i + w - 1] + 2 * lum[i + w] + lum[i + w + 1];
          const m = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 1.6);
          if (m < 0.12) continue;
          out.data[i * 4] = 205;
          out.data[i * 4 + 1] = 230;
          out.data[i * 4 + 2] = 255;
          out.data[i * 4 + 3] = Math.round(m * 255);
        }
      }
      g.putImageData(out, 0, 0);
      resolve(c.toDataURL("image/png"));
    };
    img.onerror = reject;
    img.src = url;
  });
  blueprintCache.set(url, job);
  return job;
}

/**
 * The six steps for one product as pictures, like a short film made from the product's cut-out
 * photo: 01 line drawing, 02 sizes, 03 pieces coming together, 04 a stack in our yard, 05 the stamp,
 * 06 a blue quality-control sheet. Plays by itself while on screen (pauses on hover), or pick a step.
 */
export default function StepStage({ image, name, sizes, steps }: { image: string; name: string; sizes: Sizes; steps: Steps }) {
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const [lines, setLines] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const url = imageLoader({ src: image, width: 960 });

  useEffect(() => {
    let alive = true;
    blueprint(url)
      .then((d) => alive && setLines(d))
      .catch(() => alive && setLines(null));
    return () => {
      alive = false;
    };
  }, [url]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting && !still), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || paused) return;
    const t = window.setTimeout(() => setStep((s) => (s + 1) % 6), STEP_MS);
    return () => window.clearTimeout(t);
  }, [visible, paused, step]);

  const playing = visible && !paused;
  const pic = (cls?: string) => <img src={url} alt="" className={cls} draggable={false} />;

  return (
    <div
      ref={root}
      className={styles.wrap}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className={`${styles.stage} ${step < 2 ? styles.paper : ""}`} role="img" aria-label={`${name}: ${STEP_NAMES[step]}`}>
        {/* key restarts the animation each time a step opens */}
        <div key={step} className={styles.scene}>
          {step === 0 ? (
            // 01 Consulting: the pallet is sketched as a drawing while notes about the job pop up
            <div className={styles.center}>
              {lines ? <img src={lines} alt="" className={styles.sketch} draggable={false} /> : pic(`${styles.ghost} ${styles.sketch}`)}
              <span className={styles.pen} aria-hidden="true" />
              <span className={`${styles.callout} ${styles.c1}`}>Your load</span>
              <span className={`${styles.callout} ${styles.c2}`}>Forklift handling</span>
              <span className={`${styles.callout} ${styles.c3}`}>Storage &amp; shipping</span>
            </div>
          ) : null}

          {step === 1 ? (
            // 02 Planning: measurement lines are drawn and the sizes appear
            <div className={`${styles.center} ${styles.plan}`}>
              {lines ? <img src={lines} alt="" className={styles.dim} draggable={false} /> : pic(styles.ghost)}
              <svg className={styles.dims} viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden="true">
                <line x1="10" y1="58" x2="90" y2="58" />
                <line x1="10" y1="55" x2="10" y2="61" />
                <line x1="90" y1="55" x2="90" y2="61" />
                <line x1="96" y1="12" x2="96" y2="50" />
                <line x1="93" y1="12" x2="99" y2="12" />
                <line x1="93" y1="50" x2="99" y2="50" />
              </svg>
              <span className={`${styles.tag} ${styles.tagA}`}>{sizes.a}</span>
              <span className={`${styles.tag} ${styles.tagB}`}>{sizes.b}</span>
              <span className={styles.note}>{sizes.note}</span>
            </div>
          ) : null}

          {step === 2 ? (
            // 03 Manufacturing: the pallet breaks into pieces, they come back together, nails go in
            <div className={`${styles.center} ${styles.build}`}>
              {TILES.map((t, i) => (
                <div
                  key={i}
                  className={styles.tile}
                  style={{
                    clipPath: t.clip,
                    ["--tx" as string]: t.tx,
                    ["--ty" as string]: t.ty,
                    ["--rot" as string]: t.rot,
                    animationDelay: `${t.delay}ms`,
                  }}
                >
                  {pic()}
                </div>
              ))}
              {NAILS.map(([x, y], i) => (
                <span key={i} className={styles.nail} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${3900 + i * 140}ms` }}>
                  <span className={styles.spark} />
                </span>
              ))}
              <span className={styles.chip}>Assembling</span>
            </div>
          ) : null}

          {step === 3 ? (
            // 04 Storage: pallets drop one by one onto a stack in our yard
            <div className={`${styles.center} ${styles.stack}`}>
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className={styles.layer} style={{ bottom: `${2 + i * 13}%`, animationDelay: `${i * 420}ms`, zIndex: i }}>
                  {pic()}
                </div>
              ))}
              <span className={`${styles.chip} ${styles.chipLate}`}>In stock at our yard</span>
            </div>
          ) : null}

          {step === 4 ? (
            // 05 Customization: the view zooms in and the stamp slams down
            <div className={styles.zoom}>
              <div className={styles.center}>
                {pic()}
                <span className={styles.ink} aria-hidden="true" />
                <div className={styles.stamp} aria-hidden="true">
                  <strong>HT</strong>
                  <span>GEO PALLET</span>
                  <span>ISPM-15</span>
                </div>
              </div>
            </div>
          ) : null}

          {step === 5 ? (
            // 06 Quality control: a scanner checks the pallet, then the blue sheet is ticked off
            <div className={styles.qc}>
              <div className={styles.qcPic}>
                {pic()}
                <span className={styles.scan} aria-hidden="true" />
                {[
                  [28, 38],
                  [55, 30],
                  [72, 55],
                ].map(([x, y], i) => (
                  <span key={i} className={styles.ok} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${1300 + i * 250}ms` }}>
                    ✓
                  </span>
                ))}
              </div>
              <div className={styles.sheet} aria-hidden="true">
                <p className={styles.sheetHead}>Quality control</p>
                <p className={styles.sheetName}>{name}</p>
                <ul>
                  {["Size and build", "Boards and blocks", "Fasteners", "Ready to ship"].map((t, i) => (
                    <li key={t} style={{ animationDelay: `${2300 + i * 380}ms` }}>
                      <span className={styles.box}>✓</span>
                      {t}
                    </li>
                  ))}
                </ul>
                <span className={styles.approved}>Approved</span>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <ol className={styles.nav} aria-label={`Steps for ${name}`}>
        {STEP_NAMES.map((n, i) => (
          <li key={n}>
            <button type="button" aria-current={i === step ? "step" : undefined} className={styles.step} onClick={() => setStep(i)}>
              <span className={styles.no}>0{i + 1}</span>
              {n}
              {i === step ? <span className={`${styles.fill} ${playing ? styles.run : ""}`} style={{ animationDuration: `${STEP_MS}ms` }} /> : null}
            </button>
          </li>
        ))}
      </ol>

      <p className={styles.text} key={`t${step}`}>
        <strong>{STEP_NAMES[step]}.</strong> {steps[step]}
      </p>

    </div>
  );
}
