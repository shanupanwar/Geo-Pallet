"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { STEP_NAMES, type Steps } from "@/content/data/product-steps";
import type { ModelKind } from "@/lib/pallet3d";
import styles from "./ProductTabs.module.css";

// The 3D viewer (three.js) only loads in the browser.
const ProductModel = dynamic(() => import("./ProductModel"), { ssr: false });

export type ProductTab = {
  id: string;
  short: string;
  title: string;
  level?: 2 | 3;
  body: React.ReactNode;
  image?: { src: string; alt: string; w: number; h: number };
  readMore?: string;
  order?: string;
  model: ModelKind;
  steps?: Steps;
};

/**
 * "Choose your pallet": a numbered list of product types on the left and the chosen one on the
 * right: its 3D model, text, buttons, and six steps from consulting to quality control. Every
 * product's full text stays in the page for Google, and links such as
 * /custom-pallets-british-columbia/#Crates open that product directly.
 */
export default function ProductTabs({ items }: { items: ProductTab[] }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const i = items.findIndex((p) => p.id === id);
      if (i >= 0) {
        setActive(i);
        // bring the list into view once the product shows, and again after the page above has settled
        [80, 700].forEach((ms) => window.setTimeout(() => root.current?.scrollIntoView({ block: "start" }), ms));
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [items]);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const next = e.key === "ArrowDown" || e.key === "ArrowRight" ? i + 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? i - 1 : null;
    if (next === null) return;
    e.preventDefault();
    const n = (next + items.length) % items.length;
    setActive(n);
    tabs.current[n]?.focus();
  };

  return (
    <div ref={root} className={styles.wrap}>
      <div role="tablist" aria-label="Product types" aria-orientation="vertical" className={styles.list}>
        {items.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`tab-${p.id}`}
            aria-selected={i === active}
            aria-controls={p.id}
            tabIndex={i === active ? 0 : -1}
            className={styles.tab}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKey(e, i)}
          >
            <span className={styles.no}>{String(i + 1).padStart(2, "0")}</span>
            {p.short}
          </button>
        ))}
      </div>
      <div className={styles.right}>
        <ProductModel kind={items[active].model} label={`3D model of a ${items[active].short.toLowerCase()}`} className={styles.model} />
        <p className={styles.hint} aria-hidden="true">Drag to turn</p>
        {items.map((p, i) => {
          const H = `h${p.level || 2}` as "h2" | "h3";
          const name = p.title.replace(/^[\d.\- ]+/, "");
          return (
            <article key={p.id} id={p.id} role="tabpanel" aria-labelledby={`tab-${p.id}`} hidden={i !== active} className={styles.panel}>
              <H className={styles.title}>{name}</H>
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
              {p.steps ? (
                <div className={styles.process}>
                  <p className={styles.processTitle}>From consulting to quality control</p>
                  <ol className={styles.steps}>
                    {p.steps.map((text, k) => (
                      <li key={STEP_NAMES[k]} style={{ animationDelay: `${k * 70}ms` }}>
                        <span className={styles.no}>0{k + 1}</span>
                        <strong>{STEP_NAMES[k]}</strong>
                        <span>{text}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              ) : null}
            </article>
          );
        })}
      </div>
    </div>
  );
}
