"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import Icon from "./Icon";
import styles from "./YardGallery.module.css";

export type GalleryPhoto = { src: string; alt: string; w: number; h: number };

/**
 * "From our yard" gallery (Services page). Mosaic (owner's pick A, 2026-12-03): one big photo and four smaller
 * ones in a neat grid; the last tile shows "+N photos". Any tile opens the photo viewer, which goes through all
 * photos (keyboard: ← → Esc).
 */
export default function YardGallery({ photos }: { photos: GalleryPhoto[] }) {
  const [open, setOpen] = useState<number | null>(null);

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
      <div className={styles.mosaic}>
        {photos.slice(0, 5).map((ph, k) => {
          const more = k === 4 && photos.length > 5 ? photos.length - 5 : 0;
          return (
            <button
              key={ph.src}
              type="button"
              className={`${styles.tile} ${k === 0 ? styles.big : ""}`}
              onClick={() => setOpen(k)}
              aria-label={more ? `See all ${photos.length} photos` : `Open photo: ${ph.alt}`}
            >
              <Image src={ph.src} alt={ph.alt} fill sizes={k === 0 ? "(max-width: 760px) 100vw, 640px" : "(max-width: 760px) 50vw, 320px"} />
              {more ? (
                <span className={styles.more}>
                  <strong>+{more}</strong> photos
                </span>
              ) : null}
            </button>
          );
        })}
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
