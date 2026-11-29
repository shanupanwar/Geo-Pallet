"use client";
/* eslint-disable @next/next/no-img-element -- decorative copies of an already-sized picture inside the step animations */

import { useEffect, useRef, useState } from "react";
import imageLoader from "@/lib/image-loader";
import { STEP_NAMES, type Steps } from "@/content/data/product-steps";
import styles from "./StepStage.module.css";

export type Sizes = { a: string; b: string; note: string };

const STEP_MS = 4200;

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
            <div className={styles.center}>{lines ? <img src={lines} alt="" className={styles.lines} draggable={false} /> : pic(styles.ghost)}</div>
          ) : null}

          {step === 1 ? (
            <div className={styles.center}>
              {lines ? <img src={lines} alt="" className={`${styles.lines} ${styles.dim}`} draggable={false} /> : pic(styles.ghost)}
              <svg className={styles.dims} viewBox="0 0 100 62" preserveAspectRatio="none" aria-hidden="true">
                <line x1="12" y1="57" x2="88" y2="57" />
                <line x1="12" y1="54.5" x2="12" y2="59.5" />
                <line x1="88" y1="54.5" x2="88" y2="59.5" />
                <line x1="95" y1="14" x2="95" y2="48" />
                <line x1="92.5" y1="14" x2="97.5" y2="14" />
                <line x1="92.5" y1="48" x2="97.5" y2="48" />
              </svg>
              <span className={`${styles.tag} ${styles.tagA}`}>{sizes.a}</span>
              <span className={`${styles.tag} ${styles.tagB}`}>{sizes.b}</span>
              <span className={styles.note}>{sizes.note}</span>
            </div>
          ) : null}

          {step === 2 ? (
            <div className={styles.center}>
              {Array.from({ length: 7 }, (_, i) => (
                <div
                  key={i}
                  className={styles.strip}
                  style={{
                    clipPath: `inset(${(i * 100) / 7}% 0 ${100 - ((i + 1) * 100) / 7}% 0)`,
                    animationDelay: `${i * 110}ms`,
                    ["--from" as string]: i % 2 ? "70%" : "-70%",
                  }}
                >
                  {pic()}
                </div>
              ))}
              {[
                [30, 40],
                [50, 34],
                [70, 41],
                [38, 55],
                [62, 56],
              ].map(([x, y], i) => (
                <span key={i} className={styles.nail} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${900 + i * 120}ms` }} />
              ))}
            </div>
          ) : null}

          {step === 3 ? (
            <div className={`${styles.center} ${styles.stack}`}>
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className={styles.layer} style={{ bottom: `${6 + i * 15}%`, animationDelay: `${i * 260}ms`, zIndex: i }}>
                  {pic()}
                </div>
              ))}
            </div>
          ) : null}

          {step === 4 ? (
            <div className={styles.center}>
              {pic(styles.base)}
              <div className={styles.stamp} aria-hidden="true">
                <strong>HT</strong>
                <span>GEO PALLET</span>
                <span>ISPM-15</span>
              </div>
            </div>
          ) : null}

          {step === 5 ? (
            <div className={styles.qc}>
              <div className={styles.qcPic}>{pic()}</div>
              <div className={styles.sheet} aria-hidden="true">
                <p className={styles.sheetHead}>Quality control</p>
                <p className={styles.sheetName}>{name}</p>
                <ul>
                  {["Size and build", "Boards and blocks", "Fasteners", "Ready to ship"].map((t, i) => (
                    <li key={t} style={{ animationDelay: `${500 + i * 260}ms` }}>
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
