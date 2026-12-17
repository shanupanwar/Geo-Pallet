import Image from "next/image";
import styles from "./HeroLineup.module.css";

/**
 * Homepage hero, "family line-up" (owner's pick A, 2026-12-18, after an award winner that shows its whole range under
 * one headline): every product Geo Pallet makes stands together in one calm scene. Nothing to click on the products (it
 * must not feel like a shop); the name shows softly on hover. Tall pieces (crate, cribbing) stand at the back, pallets in
 * front. Pictures: trimmed copies of the homepage tile renders (2026/12/geo-pallet-lineup-*.png).
 */
const LINEUP = [
  // back row
  { key: "block", name: "Block pallet", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-block-pallet.png", w: 1400, h: 712 },
  { key: "crate", name: "Wooden crate", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-wooden-crate.png", w: 1400, h: 979 },
  { key: "crib", name: "Wood cribbing", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-wood-cribbing.png", w: 1187, h: 1097 },
  { key: "custom", name: "Custom pallet", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-custom-pallet.png", w: 1400, h: 670 },
  // front row
  { key: "twoway", name: "2-way pallet", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-2-way-pallet.png", w: 1400, h: 605 },
  { key: "fourway", name: "4-way pallet", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-4-way-pallet.png", w: 1400, h: 670 },
  { key: "wing", name: "Wing pallet", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-wing-pallet.png", w: 1400, h: 643 },
  { key: "skid", name: "Wooden skid", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-wooden-skid.png", w: 1400, h: 635 },
];

export default function HeroLineup() {
  return (
    <div className={styles.stage}>
      <span className={styles.glow} aria-hidden="true" />
      <ul className={styles.items} aria-label="What we build">
        {LINEUP.map((p, i) => (
          <li key={p.key} className={`${styles.item} ${styles[p.key]}`} style={{ animationDelay: `${0.15 + i * 0.09}s` }}>
            <Image src={p.src} alt={p.name} width={p.w} height={p.h} sizes="(max-width: 700px) 45vw, 26vw" priority={i < 4} />
            <span className={styles.name}>{p.name}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
