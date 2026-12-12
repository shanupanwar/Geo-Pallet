"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import Icon from "@/components/shared/Icon";
import styles from "./YardGallery.module.css";

export type GalleryPhoto = { src: string; alt: string; w: number; h: number };

/**
 * "From our yard" gallery (Services page). Mosaic (owner's pick A, 2026-12-03): one big photo and four smaller
 * ones in a neat grid. Every few seconds one tile fades to a photo not on screen, so all photos come round
 * (owner, 2026-12-04: "it should shuffle by itself"); pauses on hover/focus, off-screen, and with reduced motion.
 * Any tile opens the photo viewer, which goes through all photos (keyboard: ← → Esc).
 */
export default function YardGallery({ photos }: { photos: GalleryPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const tiles = Math.min(5, photos.length);
  // which photo each tile shows, plus the one it is fading away from
  const [shown, setShown] = useState(() => Array.from({ length: tiles }, (_, k) => k));
  const [prev, setPrev] = useState<(number | null)[]>(() => Array(tiles).fill(null));
  const step = useRef(0);
  const current = useRef<number[]>(Array.from({ length: tiles }, (_, k) => k));
  const next = useRef(tiles % photos.length);
  const paused = useRef(false);
  const host = useRef<HTMLDivElement>(null);

  // a different starting set on every visit, so the page looks fresh each time (owner, 2026-12-08)
  useEffect(() => {
    if (photos.length <= tiles) return;
    const id = requestAnimationFrame(() => {
      const s = Math.floor(Math.random() * photos.length);
      const start = Array.from({ length: tiles }, (_, k) => (s + k) % photos.length);
      current.current = start;
      next.current = (s + tiles) % photos.length;
      setShown(start);
    });
    return () => cancelAnimationFrame(id);
  }, [photos.length, tiles]);

  useEffect(() => {
    if (photos.length <= tiles || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    if (host.current) io.observe(host.current);
    // a gentle order: small tiles first, the big one every fifth swap
    const order = [1, 3, 2, 4, 0];
    const id = window.setInterval(() => {
      if (!visible || paused.current || document.hidden) return;
      const t = order[step.current % order.length];
      step.current += 1;
      const cur = current.current;
      let n = next.current;
      while (cur.includes(n)) n = (n + 1) % photos.length;
      next.current = (n + 1) % photos.length;
      const upd = cur.map((v, k) => (k === t ? n : v));
      current.current = upd;
      setPrev(cur.map((v, k) => (k === t ? v : null)));
      setShown(upd);
    }, 3200);
    return () => {
      window.clearInterval(id);
      io.disconnect();
    };
  }, [photos.length, tiles]);

  const unseen = () => {
    let n = next.current;
    for (let i = 0; i < photos.length && current.current.includes(n); i++) n = (n + 1) % photos.length;
    return n;
  };

  const go = useCallback((d: number) => setOpen((v) => (v === null ? v : (v + d + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, go]);

  return (
    <>
      <div
        ref={host}
        className={styles.mosaic}
        onMouseEnter={() => (paused.current = true)}
        onMouseLeave={() => (paused.current = false)}
        onFocus={() => (paused.current = true)}
        onBlur={() => (paused.current = false)}
      >
        {shown.map((idx, k) => {
          const ph = photos[idx];
          const old = prev[k];
          return (
            <button
              key={k}
              type="button"
              className={`${styles.tile} ${k === 0 ? styles.big : ""}`}
              onClick={() => setOpen(idx)}
              aria-label={`Open photo: ${ph.alt}`}
            >
              {old !== null && old !== idx ? (
                <span className={styles.layer} aria-hidden="true">
                  <Image src={photos[old].src} alt="" fill sizes={k === 0 ? "(max-width: 760px) 100vw, 640px" : "(max-width: 760px) 50vw, 320px"} />
                </span>
              ) : null}
              <span className={`${styles.layer} ${old !== null ? styles.fadeIn : ""}`} key={idx}>
                <Image src={ph.src} alt={ph.alt} fill sizes={k === 0 ? "(max-width: 760px) 100vw, 640px" : "(max-width: 760px) 50vw, 320px"} />
              </span>
            </button>
          );
        })}
      </div>
      <p className={styles.all}>
        {/* opens on the photo after the ones in the grid right now, not a repeat of what is on screen */}
        <button type="button" onClick={() => setOpen(unseen())}>
          View all {photos.length} photos →
        </button>
      </p>

      {open !== null ? (
        <div className={styles.box} role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setOpen(null)}>
          <div className={styles.boxImg} onClick={(e) => e.stopPropagation()}>
            <Image src={photos[open].src} alt={photos[open].alt} fill sizes="90vw" />
          </div>
          <p className={styles.boxCaption} onClick={(e) => e.stopPropagation()}>
            {photos[open].alt}
            <span>
              {open + 1} / {photos.length}
            </span>
          </p>
          <button type="button" className={`${styles.boxBtn} ${styles.boxClose}`} onClick={() => setOpen(null)} aria-label="Close photo" autoFocus>
            <Icon name="close" />
          </button>
          <button
            type="button"
            className={`${styles.boxBtn} ${styles.boxPrev}`}
            onClick={(e) => {
              e.stopPropagation();
              go(-1);
            }}
            aria-label="Previous photo"
          >
            <Icon name="chevronLeft" />
          </button>
          <button
            type="button"
            className={`${styles.boxBtn} ${styles.boxNext}`}
            onClick={(e) => {
              e.stopPropagation();
              go(1);
            }}
            aria-label="Next photo"
          >
            <Icon name="chevronRight" />
          </button>
        </div>
      ) : null}
    </>
  );
}
