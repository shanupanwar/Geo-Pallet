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
 * scrolls and the five chapters change one after another: text on one side, photo on the other (owner: only these two). All text stays in the page for
 * Google. Phones: a sideways swipe row of the same chapters instead.
 */
export default function StoryScroller({ chapters, heading }: { chapters: StoryChapter[]; heading: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const p = useScrollProgress(ref);
  const n = chapters.length;
  const active = Math.min(n - 1, Math.floor(p * n));

  return (
    <div ref={ref} className={styles.wrap} style={{ "--chapters": n } as React.CSSProperties}>
      <div className={styles.stage}>
        <div className="container">
          {heading}
          <ol className={styles.chapters}>
            {chapters.map((c, i) => (
              <li key={c.mark} className={i === active ? styles.current : undefined}>
                <div className={styles.photo}>
                  <Image src={c.image} alt={c.imageAlt} fill sizes="(max-width: 760px) 86vw, 560px" />
                </div>
                <div className={styles.text}>
                  {/* One heading per chapter (owner): the short name */}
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
  );
}
