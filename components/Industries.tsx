import Link from "next/link";
import { INDUSTRIES } from "@/content/data/industries";
import styles from "./Industries.module.css";

const SERVICES = "/pallet-supplier-british-columbia/";

/** Services page: five columns split by thin lines (gold line icon, name, one line). One Get a Quote sits under them
 *  on the page (owner, 2026-12-09: no link in every column). */
export function IndustryColumns() {
  return (
    <ul className={styles.columns}>
      {INDUSTRIES.map(({ id, title, text, icon: I }) => (
        <li key={id} id={id} className={`${styles.column} reveal`}>
          <I className={styles.icon} aria-hidden="true" strokeWidth={1.5} />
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
