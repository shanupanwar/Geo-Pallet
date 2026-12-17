import Image from "next/image";
import styles from "./HeroLineup.module.css";

/**
 * Homepage hero line-up (owner, 2026-12-18, second version). The first try (products grouped like a yard display) was
 * rejected as "not organized". This one follows Apple's product line-ups: every product in an equal slot, the same size,
 * standing on one floor line, its name centred underneath, evenly spaced. The row glides slowly and steadily sideways
 * (pauses on hover); nothing is clickable, so it never feels like a shop. Reduced motion = still row you can scroll.
 */
const LINEUP = [
  { key: "twoway", name: "2-Way Pallet", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-2-way-pallet.png", w: 1400, h: 605 },
  { key: "fourway", name: "4-Way Pallet", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-4-way-pallet.png", w: 1400, h: 670 },
  { key: "block", name: "Block Pallet", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-block-pallet.png", w: 1400, h: 712 },
  { key: "wing", name: "Wing Pallet", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-wing-pallet.png", w: 1400, h: 643 },
  { key: "skid", name: "Wooden Skid", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-wooden-skid.png", w: 1400, h: 635 },
  { key: "custom", name: "Custom Pallet", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-custom-pallet.png", w: 1400, h: 670 },
  { key: "crate", name: "Wooden Crate", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-wooden-crate.png", w: 1400, h: 979 },
  { key: "crib", name: "Wood Cribbing", src: "/wp-content/uploads/2026/12/geo-pallet-lineup-wood-cribbing.png", w: 1187, h: 1097 },
];

function Row({ copy }: { copy?: boolean }) {
  return (
    <ul className={styles.row} aria-hidden={copy || undefined} aria-label={copy ? undefined : "What we build"}>
      {LINEUP.map((p, i) => (
        <li key={p.key} className={styles.item}>
          <span className={styles.slot}>
            <Image src={p.src} alt={copy ? "" : p.name} width={p.w} height={p.h} sizes="280px" priority={!copy && i < 5} />
          </span>
          <span className={styles.name}>{p.name}</span>
        </li>
      ))}
    </ul>
  );
}

export default function HeroLineup() {
  return (
    <div className={styles.viewport}>
      <div className={styles.track}>
        <Row />
        <Row copy />
      </div>
    </div>
  );
}
