import Link from "next/link";
import { INDUSTRIES } from "@/content/data/industries";
import styles from "./Industries.module.css";

const SERVICES = "/pallet-supplier-british-columbia/";

/**
 * Services page (owner's pick A, 2026-12-09): heading on the left (stays put while the list scrolls), the five
 * industries as big numbered rows on the right. On computers the first row is open; hovering another opens its line
 * and turns its name gold. Touch screens show every line. No links (owner).
 */
export function IndustryColumns({ head }: { head: React.ReactNode }) {
  return (
    <div className={styles.split}>
      <div className={styles.splitHead}>{head}</div>
      <ol className={styles.rows}>
        {INDUSTRIES.map(({ id, title, text, icon: I }, i) => (
          <li key={id} id={id} className={`${styles.row} reveal`} tabIndex={0}>
            <span className={styles.no} aria-hidden="true">0{i + 1}</span>
            <div className={styles.body}>
              <h3 className={styles.title}>{title}</h3>
              <div className={styles.more}>
                <p className={styles.text}>{text}</p>
              </div>
            </div>
            <I className={styles.icon} aria-hidden="true" strokeWidth={1.5} />
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Homepage: a compact row of five names that jump to the matching column on the Services page. */
export function IndustryTiles() {
  return (
    <ul className={styles.tiles}>
      {INDUSTRIES.map(({ id, short, icon: I }) => (
        <li key={id}>
          <Link href={`${SERVICES}#${id}`} className={styles.tile}>
            <I className={styles.tileIcon} aria-hidden="true" strokeWidth={1.5} />
            <span>{short}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
