"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { useScrollProgress } from "./useScrollProgress";
import styles from "./StoryScroller.module.css";

export type StoryChapter = {
  mark: string;
  lead: string;
  image: string;
  imageAlt: string;
  body: ReactNode;
};

/**
 * Our Story as one compact scrolling screen (owner, 2026-12-07): the section stays in place while the visitor
 * scrolls and the five chapters change one after another (photo + original text). All text stays in the page for
 * Google. Phones: a sideways swipe row of the same chapters instead.
 */
export default function StoryScroller({ chapters, heading }: { chapters: StoryChapter[]; heading: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = useScrollProgress(ref);
  const n = chapters.length;
  const active = Math.min(n - 1, Math.floor(p * n));

  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    const top = el.getBoundingClientRect().top + window.scrollY + total * ((i + 0.5) / n);
    window.scrollTo({ top, behavior: "smooth" });
  };

  return (
    <div ref={ref} className={styles.wrap} style={{ "--chapters": n } as React.CSSProperties}>
      <div className={styles.stage}>
        <div className="container">
          {heading}
          <div className={styles.layout}>
          <ol className={styles.marks} aria-label="Chapters">
            {chapters.map((c, i) => (
              <li key={c.mark}>
                <button type="button" onClick={() => jump(i)} className={i === active ? styles.on : undefined} aria-current={i === active ? "step" : undefined}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {c.mark}
                </button>
              </li>
            ))}
          </ol>
          <ol className={styles.chapters}>
            {chapters.map((c, i) => (
              <li key={c.mark} className={i === active ? styles.current : undefined}>
                <div className={styles.photo}>
                  <Image src={c.image} alt={c.imageAlt} fill sizes="(max-width: 760px) 86vw, 560px" />
                </div>
                <div className={styles.text}>
                  {/* One heading per chapter (owner): the short name. The side list shows it on computers, so here it is
                      only seen on phones (still read by Google and screen readers). */}
                  <h3 className={styles.title}>
                    <span>{String(i + 1).padStart(2, "0")}</span> {c.mark}
                  </h3>
                  <p className={styles.lead}>{c.lead}</p>
                  {c.body}
                </div>
              </li>
            ))}
          </ol>
          </div>
        </div>
      </div>
    </div>
  );
}
