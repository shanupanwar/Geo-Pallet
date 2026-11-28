"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "./ProductTabs.module.css";

export type ProductTab = {
  id: string;
  short: string;
  title: string;
  level?: 2 | 3;
  body: React.ReactNode;
  image?: { src: string; alt: string; w: number; h: number };
  readMore?: string;
  order?: string;
};

/**
 * "Choose your pallet": a numbered list of product types on the left and the chosen one on the
 * right (photo, text, buttons). Every product's full text stays in the page for Google, and links
 * such as /custom-pallets-british-columbia/#Crates open that product directly.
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
        root.current?.scrollIntoView({ block: "start" });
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
      {items.map((p, i) => {
        const H = `h${p.level || 2}` as "h2" | "h3";
        const name = p.title.replace(/^[\d.\- ]+/, "");
        return (
          <article key={p.id} id={p.id} role="tabpanel" aria-labelledby={`tab-${p.id}`} hidden={i !== active} className={styles.panel}>
            {p.image ? (
              <div className={styles.photo}>
                <Image src={p.image.src} alt={p.image.alt} width={p.image.w} height={p.image.h} sizes="(max-width: 1024px) 100vw, 700px" />
              </div>
            ) : null}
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
          </article>
        );
      })}
    </div>
  );
}
