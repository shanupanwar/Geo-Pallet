import { INDUSTRIES } from "@/content/data/industries";
import styles from "./Industries.module.css";

/**
 * Services page and homepage (owner, 2026-12-09, after rejecting columns and a numbered list): five outlined cards in one row
 * (gold icon in a thin circle, name, one line). Still: no hover effect, no links (owner).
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
