"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import Icon from "./Icon";
import styles from "./YardGallery.module.css";

export type GalleryPhoto = { src: string; alt: string; w: number; h: number };

/**
 * "From our yard" gallery (Services page, owner 2026-12-03: show many of our own photos, calmer than the old
 * fanned carousel). Two rows of photos drift slowly in opposite directions and pause on hover; clicking a photo
 * opens it large with arrows (keyboard: ← → Esc). With reduced motion the rows don't move and can be swiped.
 */
export default function YardGallery({ photos }: { photos: GalleryPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const half = Math.ceil(photos.length / 2);
  const rows = [photos.slice(0, half), photos.slice(half)];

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
      <div className={styles.gallery}>
        {rows.map((row, r) => (
          <div key={r} className={styles.row}>
            <div className={`${styles.track} ${r === 1 ? styles.reverse : ""}`} style={{ animationDuration: `${row.length * 9}s` }}>
              {[0, 1].map((copy) =>
                row.map((ph, k) => {
                  const index = r * half + k;
                  return (
                    <button
                      key={`${copy}-${ph.src}`}
                      type="button"
                      className={styles.item}
                      style={{ aspectRatio: `${ph.w} / ${ph.h}` }}
                      onClick={() => setOpen(index)}
                      aria-label={copy ? undefined : `Open photo: ${ph.alt}`}
                      aria-hidden={copy ? true : undefined}
                      tabIndex={copy ? -1 : undefined}
                    >
                      <Image src={ph.src} alt={copy ? "" : ph.alt} fill sizes="(max-width: 760px) 50vw, 400px" />
                    </button>
                  );
                }),
              )}
            </div>
          </div>
        ))}
      </div>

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
