"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { STEP_NAMES, type Steps } from "@/content/data/product-steps";
import StepStage, { type Sizes } from "./StepStage";
import styles from "./ProductCarousel.module.css";

export type CarouselItem = {
  id: string;
  short: string;
  title: string;
  level?: 2 | 3;
  body: React.ReactNode;
  card: string;
  cutout: string;
  sizes: Sizes;
  steps: Steps;
  readMore?: string;
  order?: string;
};

/**
 * Products page: a row of product cards that slides slowly from right to left by itself (stops when
 * pointed at). Nothing else shows until a card is clicked; then that product opens underneath with
 * its text and the six steps from consulting to quality control. All text is in the page for Google,
 * and links such as /custom-pallets-british-columbia/#Crates open that product directly.
 */
export default function ProductCarousel({ items }: { items: CarouselItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  const show = (i: number, scroll = true) => {
    setOpen(i);
    if (scroll) [80, 700].forEach((ms) => window.setTimeout(() => panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }), ms));
  };

  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const i = items.findIndex((p) => p.id === id);
      if (i >= 0) {
        setOpen(i);
        [80, 700].forEach((ms) => window.setTimeout(() => panel.current?.scrollIntoView({ block: "start" }), ms));
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [items]);

  const card = (p: CarouselItem, i: number, copy: boolean) => (
    <li key={`${copy ? "c" : ""}${p.id}`} aria-hidden={copy || undefined}>
      <button
        type="button"
        className={`${styles.card} ${open === i ? styles.active : ""}`}
        onClick={() => show(i)}
        aria-expanded={open === i}
        aria-controls={`panel-${p.id}`}
        tabIndex={copy ? -1 : 0}
      >
        <Image src={p.card} alt={copy ? "" : `${p.short}`} fill sizes="260px" />
        <span className={styles.label}>
          <span className={styles.no}>{String(i + 1).padStart(2, "0")}</span>
          {p.short}
        </span>
      </button>
    </li>
  );

  return (
    <div className={styles.wrap}>
      <div className={styles.viewport}>
        <ul className={styles.track} aria-label="Product types">
          {items.map((p, i) => card(p, i, false))}
          {items.map((p, i) => card(p, i, true))}
        </ul>
      </div>
      <p className={styles.hint}>{open === null ? "Click a product to see how we make it" : " "}</p>

      <div ref={panel} className={`container ${styles.panelWrap}`}>
        {items.map((p, i) => {
          const H = `h${p.level || 2}` as "h2" | "h3";
          const name = p.title.replace(/^[\d.\- ]+/, "");
          return (
            <article key={p.id} id={p.id} hidden={open !== i} className={styles.panel} aria-labelledby={`title-${p.id}`}>
              <div id={`panel-${p.id}`} className={styles.panelGrid}>
                <div>
                  <button type="button" className={styles.close} onClick={() => setOpen(null)} aria-label={`Close ${p.short}`}>
                    ×
                  </button>
                  <H id={`title-${p.id}`} className={styles.title}>
                    {name}
                  </H>
                  <div className={styles.body}>{p.body}</div>
                  {p.readMore || p.order ? (
                    <div className={styles.actions}>
                      {p.order ? (
                        <Link href={p.order} className="btn">
                          Order Now<span className="sr-only">: {name}</span>
                        </Link>
                      ) : null}
                      {p.readMore ? (
                        <Link href={p.readMore} className={styles.more}>
                          Read more<span className="sr-only"> about {name}</span> →
                        </Link>
                      ) : null}
                    </div>
                  ) : null}
                </div>
                <div>
                  <p className={styles.processTitle}>From consulting to quality control</p>
                  {open === i ? <StepStage image={p.cutout} name={p.short} sizes={p.sizes} steps={p.steps} /> : null}
                  {/* the six steps as text, always in the page for Google and screen readers */}
                  <ol className="sr-only">
                    {p.steps.map((t, k) => (
                      <li key={k}>
                        {STEP_NAMES[k]}: {t}
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
