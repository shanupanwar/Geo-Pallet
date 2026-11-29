"use client";

import { useEffect, useState } from "react";
import styles from "./ArticleRail.module.css";

/**
 * Reading aids for articles: a thin gold progress bar under the header, and the "In this article" list
 * that highlights the section being read.
 */
export function ReadingProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    const on = () => {
      const el = document.getElementById("article-body");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = r.height - window.innerHeight * 0.6;
      setP(Math.min(1, Math.max(0, -r.top / Math.max(total, 1))));
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, []);
  return <div className={styles.progress} style={{ transform: `scaleX(${p})` }} aria-hidden="true" />;
}

export function ArticleContents({ items }: { items: { id: string; text: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-20% 0px -65% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [items]);
  return (
    <ol className={styles.list}>
      {items.map((t, i) => (
        <li key={t.id}>
          <a href={`#${t.id}`} className={active === t.id ? styles.on : undefined} aria-current={active === t.id ? "location" : undefined}>
            <span>{String(i + 1).padStart(2, "0")}</span>
            {t.text}
          </a>
        </li>
      ))}
    </ol>
  );
}
