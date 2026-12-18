"use client";

import dynamic from "next/dynamic";
import { getImageProps } from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { ShowState } from "./HeroShowcaseScene";
import styles from "./HeroShowcase.module.css";

const Scene = dynamic(() => import("./HeroShowcaseScene"), { ssr: false });

const V = "?v=2026-12-18a";
/** Order of the row: 2-way on the left, 4-way in the middle, block on the right at the start. */
const ITEMS = [
  { name: "2-Way Pallet", file: `/models/two-way-pallet.glb${V}` },
  { name: "4-Way Pallet", file: `/models/four-way-pallet.glb${V}` },
  { name: "Block Pallet", file: `/models/block-pallet.glb${V}` },
  { name: "Wing Pallet", file: `/models/wing-pallet.glb${V}` },
  { name: "Wooden Skid", file: `/models/wooden-skid.glb${V}` },
  { name: "Custom Pallet", file: `/models/custom-pallet.glb${V}` },
  { name: "Wooden Crate", file: `/models/wooden-crate.glb${V}` },
  { name: "Wood Cribbing", file: `/models/wood-cribbing.glb${V}` },
];
const FILES = ITEMS.map((i) => i.file);

/**
 * The still picture shown first (owner's pick "Picture first", 2026-12-18): the 3D scene's own first frame, sized in
 * the CSS the same way the 3D camera frames it, so the 3D fades in over it without anything moving. Wide = computers and tablets,
 * phone = narrow phones (where the 3D zooms on the middle product).
 */
const common = { alt: "Geo Pallet 2-way, 4-way, block and wing pallets and a wooden skid in a row", sizes: "100vw" };
const { props: { srcSet: wideSet } } = getImageProps({
  ...common,
  src: "/wp-content/uploads/2026/12/geo-pallet-products-row-wide.png",
  width: 3200,
  height: 1260,
});
const { props: { srcSet: phoneSet, ...poster } } = getImageProps({
  ...common,
  src: "/wp-content/uploads/2026/12/geo-pallet-products-row-phone.png",
  width: 800,
  height: 800,
  loading: "eager",
  fetchPriority: "high",
});

/**
 * Should this device run the 3D? Not when the visitor asked for less motion, saves data, has very little memory,
 * or has no real graphics chip (the browser draws 3D in software: very slow; Google's speed test is like this).
 * Checked with a tiny test canvas, so the 3D code is never downloaded on those devices.
 */
function canRun3D(): boolean {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  if (nav.connection?.saveData) return false;
  if (nav.deviceMemory !== undefined && nav.deviceMemory <= 2) return false;
  try {
    const c = document.createElement("canvas");
    const gl = (c.getContext("webgl2") || c.getContext("webgl")) as WebGLRenderingContext | null;
    if (!gl) return false;
    const info = gl.getExtension("WEBGL_debug_renderer_info");
    const name = String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER));
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|softpipe|software|basic render/i.test(name);
  } catch {
    return false;
  }
}

/**
 * Homepage hero showcase (owner, 2026-12-18): five products on screen; the middle one comes apart, turns,
 * goes back together and is nailed, all by itself; then the row moves left and the next one does the same.
 * Speed (owner's pick "Picture first", 2026-12-18): the still picture shows at once at full height (no jump);
 * the 3D starts only after the page has finished loading, and only on devices that can run it smoothly.
 * If it runs too slowly in its first seconds it stops and the picture stays.
 */
export default function HeroShowcase() {
  const [run3d, setRun3d] = useState(false);
  const [ready, setReady] = useState(false);
  const [s, setS] = useState<ShowState>({ index: 2, apart: 0, shift: 0, counts: null });
  const onState = useCallback((v: ShowState) => setS(v), []);
  const onReady = useCallback(() => setReady(true), []);
  const onSlow = useCallback(() => {
    setReady(false);
    setRun3d(false);
    setS({ index: 2, apart: 0, shift: 0, counts: null });
  }, []);

  useEffect(() => {
    let cancelled = false;
    let timer = 0;
    const start = () => {
      const run = () => !cancelled && canRun3D() && setRun3d(true);
      // wait until the browser is idle (older Safari has no idle signal: a short wait instead)
      const idle = (window as { requestIdleCallback?: typeof requestIdleCallback }).requestIdleCallback;
      if (idle) idle(run, { timeout: 3000 });
      else timer = window.setTimeout(run, 300);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", start);
      window.clearTimeout(timer);
    };
  }, []);

  const leaving = s.shift > 0 && s.shift < 0.5;
  const nameIndex = s.shift >= 0.5 ? (s.index + 1) % ITEMS.length : s.index;
  const nameOpacity = s.shift === 0 ? 1 : leaving ? 1 - s.shift * 2 : (s.shift - 0.5) * 2;

  return (
    <div className={styles.wrap}>
      <ul className="sr-only" aria-label="What we build">
        {ITEMS.map((i) => (
          <li key={i.name}>{i.name}</li>
        ))}
      </ul>
      <div className={styles.canvas}>
        <picture>
          <source media="(min-width: 572px)" srcSet={wideSet} sizes={common.sizes} />
          {/* eslint-disable-next-line jsx-a11y/alt-text -- the alt comes from getImageProps */}
          <img {...poster} srcSet={phoneSet} className={`${styles.poster} ${ready ? styles.hidden : ""}`} />
        </picture>
        {run3d && (
          <Scene
            files={FILES}
            className={`${styles.layer} ${ready ? styles.shown : ""}`}
            onState={onState}
            onReady={onReady}
            onSlow={onSlow}
          />
        )}
      </div>
      <div className={styles.caption} aria-hidden="true">
        <p className={styles.name} style={{ opacity: nameOpacity }}>
          {ITEMS[nameIndex].name}
        </p>
      </div>
    </div>
  );
}
