"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { STEP_NAMES, type Steps } from "@/content/data/product-steps";
import ProcessScroller, { type Sizes } from "./ProcessScroller";
import styles from "./ProductCarousel.module.css";

const GAP = 18; // space between cards, same as the CSS

export type CarouselItem = {
  id: string;
  short: string;
  title: string;
  level?: 2 | 3;
  body: React.ReactNode;
  card: string;
  model: string;
  sizes: Sizes;
  steps: Steps;
  order?: string;
  /** Short "Custom …" note at the end of the text; `id` lets a link (e.g. #customcrate) open it directly. */
  custom?: { title: string; text: string; id?: string };
};

/**
 * Products page: a row of product cards that slides slowly from right to left by itself (stops when
 * pointed at; arrows on the right and dragging move it by hand). Nothing else shows until a card is clicked; then that product opens underneath with
 * its text and the six steps from consulting to quality control. All text is in the page for Google,
 * and links such as /custom-pallets-british-columbia/#Crates open that product directly.
 */
export default function ProductCarousel({ items }: { items: CarouselItem[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLUListElement>(null);
  // row movement: slides left by itself; arrows move it one card; it can be dragged either way
  const offset = useRef(0);
  const target = useRef<number | null>(null);
  const paused = useRef(false);
  const drag = useRef<{ id: number; x: number; start: number; moved: boolean } | null>(null);
  const dragged = useRef(false);

  useEffect(() => {
    const tr = track.current;
    if (!tr) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - last);
      last = now;
      const period = (tr.scrollWidth + GAP) / 2; // the list is shown twice
      if (target.current !== null) {
        const diff = target.current - offset.current;
        offset.current += diff * Math.min(1, dt / 90);
        if (Math.abs(diff) < 0.5) {
          offset.current = target.current;
          target.current = null;
        }
      } else if (!paused.current && !drag.current && !still) {
        offset.current += (period / 60000) * dt; // one full loop per minute
      }
      if (period > 0 && target.current === null) offset.current = ((offset.current % period) + period) % period;
      tr.style.transform = `translate3d(${-offset.current}px, 0, 0)`;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  const step = (dir: 1 | -1) => {
    const first = track.current?.querySelector("li");
    const w = first ? first.getBoundingClientRect().width + GAP : 280;
    const tr = track.current;
    const period = tr ? (tr.scrollWidth + GAP) / 2 : 0;
    let from = target.current ?? offset.current;
    // keep the movement inside the doubled list so it never shows an empty edge
    if (period && dir < 0 && from - w < 0) {
      offset.current += period;
      from += period;
    }
    target.current = from + dir * w;
  };

  const onDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    target.current = null;
    drag.current = { id: e.pointerId, x: e.clientX, start: offset.current, moved: false };
    dragged.current = false;
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 6) {
      d.moved = true;
      dragged.current = true;
      try {
        viewport.current?.setPointerCapture(e.pointerId);
      } catch {
        /* pointer already gone */
      }
    }
    if (d.moved) offset.current = d.start - dx;
  };
  const onUp = (e: React.PointerEvent) => {
    if (drag.current?.id !== e.pointerId) return;
    if (viewport.current?.hasPointerCapture(e.pointerId)) viewport.current.releasePointerCapture(e.pointerId);
    drag.current = null;
  };

  const show = (i: number, scroll = true) => {
    setOpen(i);
    if (scroll) [80, 700].forEach((ms) => window.setTimeout(() => panel.current?.scrollIntoView({ behavior: "smooth", block: "start" }), ms));
  };

  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const i = items.findIndex((p) => p.id === id || (id && p.custom?.id === id));
      if (i >= 0) {
        setOpen(i);
        // a link to a custom note scrolls to that note, otherwise to the top of the product
        const to = () => (items[i].custom?.id === id ? document.getElementById(id) : panel.current);
        [80, 700].forEach((ms) => window.setTimeout(() => to()?.scrollIntoView({ block: id === items[i].id ? "start" : "center" }), ms));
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
        onClick={() => {
          if (!dragged.current) show(i);
        }}
        draggable={false}
        aria-expanded={open === i}
        aria-controls={`panel-${p.id}`}
        tabIndex={copy ? -1 : 0}
      >
        <Image src={p.card} alt={copy ? "" : `${p.short}`} fill sizes="260px" draggable={false} />
        <span className={styles.label}>
          <span className={styles.no}>{String(i + 1).padStart(2, "0")}</span>
          {p.short}
        </span>
      </button>
    </li>
  );

  return (
    <div className={styles.wrap}>
      <div
        ref={viewport}
        className={styles.viewport}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") paused.current = true;
        }}
        onPointerLeave={() => (paused.current = false)}
        onFocus={() => (paused.current = true)}
        onBlur={() => (paused.current = false)}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <ul ref={track} className={styles.track} aria-label="Product types">
          {items.map((p, i) => card(p, i, false))}
          {items.map((p, i) => card(p, i, true))}
        </ul>
      </div>
      <div className={styles.controls}>
        <p className={styles.hint}>{open === null ? "Click a product to see how we make it" : " "}</p>
        <div className={styles.arrows}>
          <button type="button" className={styles.arrow} onClick={() => step(-1)} aria-label="Previous products">
            <ChevronLeft aria-hidden="true" />
          </button>
          <button type="button" className={styles.arrow} onClick={() => step(1)} aria-label="Next products">
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>

      <div ref={panel} className={styles.panelWrap}>
        {items.map((p, i) => {
          const H = `h${p.level || 2}` as "h2" | "h3";
          const H2 = `h${(p.level || 2) + 1}` as "h3" | "h4";
          const name = p.title.replace(/^[\d.\- ]+/, "");
          return (
            <article key={p.id} id={p.id} hidden={open !== i} className={styles.panel} aria-labelledby={`title-${p.id}`}>
              <div id={`panel-${p.id}`} className={`container ${styles.panelGrid}`}>
                <div>
                  <H id={`title-${p.id}`} className={styles.title}>
                    {name}
                  </H>
                  <div className={styles.body}>{p.body}</div>
                  {p.custom ? (
                    <div id={p.custom.id} className={styles.custom}>
                      <H2 className={styles.customTitle}>{p.custom.title}</H2>
                      <p>{p.custom.text}</p>
                    </div>
                  ) : null}
                </div>
                <div className={styles.side}>
                  <button type="button" className={styles.close} onClick={() => setOpen(null)} aria-label={`Close ${p.short}`}>
                    ×
                  </button>
                  {p.order ? (
                    <div className={styles.actions}>
                      <Link href={p.order} className="btn">
                        Order Now<span className="sr-only">: {name}</span>
                      </Link>
                    </div>
                  ) : null}
                </div>
              </div>
              {open === i ? <ProcessScroller model={p.model} name={p.short} sizes={p.sizes} steps={p.steps} /> : null}
              {/* the six steps as text, always in the page for Google and screen readers */}
              <ol className="sr-only">
                {p.steps.map((t, k) => (
                  <li key={k}>
                    {STEP_NAMES[k]}: {t}
                  </li>
                ))}
              </ol>
            </article>
          );
        })}
      </div>
    </div>
  );
}
