"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";
import styles from "./BlogIndex.module.css";

export type Row = {
  slug: string;
  title: string;
  description: string;
  category: string;
  categorySlug: string;
  date: string;
  dateLabel: string;
  minutes: number;
  image: string;
  imageAlt: string;
  hasImage: boolean;
};

/** Article search box (sidebar on computers, above the list on phones). */
export function SearchBox({ value, onChange, id }: { value: string; onChange: (v: string) => void; id: string }) {
  return (
    <div className={styles.search}>
      <label htmlFor={id} className="sr-only">
        Search articles
      </label>
      <Search strokeWidth={1.8} aria-hidden="true" />
      <input id={id} type="search" placeholder="Search articles" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

/** The article rows, filtered by the search box. */
export default function BlogList({ rows, aside }: { rows: Row[]; aside: React.ReactNode }) {
  const [q, setQ] = useState("");
  const side = useRef<HTMLElement>(null);

  // Sidebar (owner, 2026-12-07): scrolls with the page until its last box (Follow icons) is on screen, then stays put while
  // the articles continue, and both stop together before the footer. Short sidebars stick right under the header.
  useEffect(() => {
    const el = side.current;
    if (!el) return;
    const place = () => {
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 88;
      const top = Math.min(header + 24, window.innerHeight - el.offsetHeight - 24);
      el.style.setProperty("--side-top", `${Math.round(top)}px`);
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(el);
    window.addEventListener("resize", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
    };
  }, []);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return rows;
    return rows.filter((r) => `${r.title} ${r.description} ${r.category}`.toLowerCase().includes(t));
  }, [q, rows]);
  return (
    <div className={styles.layout}>
      <div>
        <div className={styles.searchMobile}>
          <SearchBox value={q} onChange={setQ} id="blog-search-m" />
        </div>
        {shown.length ? (
          <ol className={styles.rows}>
            {shown.map((p) => (
              <li key={p.slug}>
                <article className={styles.row}>
                  <div className={styles.rowText}>
                    <p className={styles.rowMeta}>
                      <Link href={`/category/${p.categorySlug}/`} className={styles.rowCat}>
                        {p.category}
                      </Link>
                      <time dateTime={p.date}>{p.dateLabel}</time>
                      <span>{p.minutes} min read</span>
                    </p>
                    <h2 className={styles.rowTitle}>
                      <Link href={`/${p.slug}/`}>{p.title}</Link>
                    </h2>
                    <p className={styles.rowDesc}>{p.description}</p>
                    <Link href={`/${p.slug}/`} className={styles.read} aria-hidden="true" tabIndex={-1}>
                      Read article →
                    </Link>
                  </div>
                  <Link href={`/${p.slug}/`} className={styles.rowMedia} tabIndex={-1} aria-hidden="true">
                    <Image src={p.image} alt={p.imageAlt} width={480} height={300} sizes="(max-width: 760px) 120px, 240px" className={p.hasImage ? undefined : styles.noImage} />
                  </Link>
                </article>
              </li>
            ))}
          </ol>
        ) : (
          <p className={styles.empty} role="status">
            No articles match “{q}”. Try another word, or <button type="button" onClick={() => setQ("")}>show all articles</button>.
          </p>
        )}
      </div>
      <aside ref={side} className={styles.side} aria-label="Blog sidebar">
        <div className={styles.searchDesktop}>
          <SearchBox value={q} onChange={setQ} id="blog-search" />
        </div>
        {aside}
      </aside>
    </div>
  );
}
