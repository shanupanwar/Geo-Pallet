import Link from "next/link";
import { INDUSTRIES } from "@/content/data/industries";
import styles from "./Industries.module.css";

const SERVICES = "/pallet-supplier-british-columbia/";

/**
 * Services page (owner, 2026-12-09, after rejecting columns and a numbered list): five outlined cards in one row
 * (gold icon in a thin circle, name, one line). Hover lifts the card and turns its outline gold. No links (owner).
 */
export function IndustryCards() {
  return (
    <ul className={styles.cards}>
      {INDUSTRIES.map(({ id, title, text, icon: I }, i) => (
        <li key={id} id={id} className={`${styles.card} reveal`}>
          <span className={styles.no} aria-hidden="true">0{i + 1}</span>
          <span className={styles.iconWrap} aria-hidden="true">
            <I className={styles.icon} strokeWidth={1.5} />
          </span>
          <h3 className={styles.title}>{title}</h3>
          <p className={styles.text}>{text}</p>
        </li>
      ))}
    </ul>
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
