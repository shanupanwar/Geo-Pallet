import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { INDUSTRIES } from "@/content/data/industries";
import styles from "./Industries.module.css";

const SERVICES = "/pallet-supplier-british-columbia/";

/** Services page: five columns split by thin lines (gold line icon, name, one line, Get a quote). */
export function IndustryColumns() {
  return (
    <ul className={styles.columns}>
      {INDUSTRIES.map(({ id, title, text, icon: I }) => (
        <li key={id} id={id} className={`${styles.column} reveal`}>
          <I className={styles.icon} aria-hidden="true" strokeWidth={1.5} />
          <h3 className={styles.title}>{title}</h3>
          <p className={styles.text}>{text}</p>
          <Link href="/#form" className={styles.quote}>
            Get a quote <ArrowRight aria-hidden="true" strokeWidth={1.75} />
          </Link>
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
