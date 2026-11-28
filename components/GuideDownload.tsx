"use client";

import Image from "next/image";
import guideSchema from "@/content/forms/guide.json";
import { BUSINESS, withBase } from "@/lib/site";
import Icon from "./Icon";
import SchemaForm, { type FormSchema } from "./SchemaForm";
import styles from "./GuideDownload.module.css";

export const GUIDE_PDF = "/guides/geo-pallet-pallet-buyers-checklist.pdf";

/**
 * Homepage "free guide" band: a small cover of the PDF on the left, a short form on the right.
 * The visitor's details are sent like the other forms (Google script → email + "Guide download" sheet tab);
 * after sending, the download button appears.
 */
export default function GuideDownload() {
  return (
    <section className={`section ${styles.band}`} id="free-guide" aria-labelledby="guide-title">
      <div className={`container ${styles.wrap}`}>
        <div className={`${styles.cover} reveal`} aria-hidden="true">
          <div className={styles.paper}>
            <div className={styles.paperTop}>
              <Image src={BUSINESS.logo} alt="" width={84} height={32} />
              <span>Free guide</span>
              <b>Pallet Buyer&rsquo;s Checklist</b>
            </div>
            <ol className={styles.paperList}>
              <li>Which pallet style?</li>
              <li>Size &amp; load</li>
              <li>New or recycled?</li>
              <li>Shipping to the U.S.?</li>
              <li>Before you order</li>
            </ol>
            <span className={styles.paperFoot}>PDF · 2 pages</span>
          </div>
        </div>

        <div className={styles.body}>
          <p className={styles.kicker}>Free download</p>
          <h2 id="guide-title" className={styles.title}>Pallet Buyer&rsquo;s Checklist</h2>
          <p className={styles.lead}>
            Five questions to answer before you order wooden pallets: the right style, size and load, new or recycled, and
            what&rsquo;s needed for shipping to the U.S. Made for procurement, warehouse and logistics managers.
          </p>
          <SchemaForm
            schema={guideSchema as FormSchema}
            idPrefix="guide"
            next={() => (
              <a href={withBase(GUIDE_PDF)} className="btn btn-gradient" download>
                Download the guide (PDF) <span className="btn-dot"><Icon name="arrowRight" /></span>
              </a>
            )}
          />
          <p className={styles.privacy}>We&rsquo;ll only use your details to follow up about pallets. No spam, ever.</p>
        </div>
      </div>
    </section>
  );
}
