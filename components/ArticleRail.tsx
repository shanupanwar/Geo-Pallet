"use client";

import { useEffect, useState } from "react";
import styles from "./ArticleRail.module.css";

/**
 * "In this article" list that highlights the section being read.
 * (The gold reading progress bar was removed at the owner's request, 2026-11-30.)
 */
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
