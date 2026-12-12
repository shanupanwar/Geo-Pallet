"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import { useScrollProgress } from "@/components/shared/useScrollProgress";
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
  const no = (i: number) => String(i + 1).padStart(2, "0");

  /** Dots: scroll to the middle of that chapter's part of the section. */
  const jump = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const total = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + total * ((i + 0.5) / n), behavior: "smooth" });
  };

  return (
    <div ref={ref} className={styles.wrap} style={{ "--chapters": n } as React.CSSProperties}>
      <div className={styles.stage}>
        <div className="container">
          {heading}
          <ol className={styles.chapters}>
            {chapters.map((c, i) => (
              <li key={c.mark} className={i === active ? styles.current : undefined}>
                <div className={styles.photo}>
                  <Image src={c.image} alt={c.imageAlt} fill loading="eager" sizes="(max-width: 900px) 86vw, 640px" />
                  <span className={styles.count} aria-hidden="true">
                    {no(i)} <em>/ {no(n - 1)}</em>
                  </span>
                </div>
                <div className={styles.text}>
                  {/* One heading per chapter (owner): the short name */}
                  <span className={styles.no} aria-hidden="true">{no(i)}</span>
                  <h3 className={styles.title}>{c.mark}</h3>
                  <p className={styles.lead}>{c.lead}</p>
                  <div className={styles.body}>{c.body}</div>
                  <div className={styles.dots}>
                    {chapters.map((d, j) => (
                      <button
                        key={d.mark}
                        type="button"
                        tabIndex={i === active ? 0 : -1}
                        aria-label={`Go to ${d.mark}`}
                        aria-current={j === i ? "step" : undefined}
                        className={j === i ? styles.dotOn : undefined}
                        onClick={() => jump(j)}
                      />
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
