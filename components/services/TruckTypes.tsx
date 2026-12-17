import Link from "next/link";
import { Check } from "lucide-react";
import styles from "./TruckTypes.module.css";

/**
 * The four truck types Geo Pallet uses (owner, 2026-12-18), from Geo Pallet's own YouTube video
 * "Why Truck Types Matter for Your Pallet Shipments" (vVBUBcZe_5U, July 2026). Side-view line drawings, one line each.
 */

const W = 1.6; // stroke width of the drawings

function Wheel({ x }: { x: number }) {
  return <circle cx={x} cy={40} r={4.2} strokeWidth={W} />;
}

/** cab facing right, its back at x */
function Cab({ x }: { x: number }) {
  return <path d={`M${x} 40V18h12l7 9v13`} strokeWidth={W} strokeLinejoin="round" />;
}

const DRAWINGS: Record<string, React.ReactNode> = {
  straight: (
    <>
      <rect x={18} y={12} width={40} height={24} rx={1.5} strokeWidth={W} />
      <Cab x={58} />
      <path d="M18 36h59" strokeWidth={W} />
      <Wheel x={30} />
      <Wheel x={69} />
    </>
  ),
  flatbed: (
    <>
      {/* two stacks of pallets on an open deck */}
      <path d="M10 33h56M10 33v3h56v-3" strokeWidth={W} strokeLinejoin="round" />
      <path d="M14 33v-5h20v5M14 28v-5h20v5M38 33v-5h20v5M38 28v-5h20v5" strokeWidth={W - 0.3} />
      <Cab x={66} />
      <Wheel x={20} />
      <Wheel x={30} />
      <Wheel x={77} />
    </>
  ),
  dryvan: (
    <>
      <rect x={6} y={10} width={58} height={26} rx={1.5} strokeWidth={W} />
      <path d="M57 13v20" strokeWidth={W - 0.4} />
      <path d="M64 36h4" strokeWidth={W} />
      <Cab x={68} />
      <Wheel x={14} />
      <Wheel x={24} />
      <Wheel x={79} />
    </>
  ),
  tractor: (
    <>
      <rect x={2} y={8} width={66} height={28} rx={1.5} strokeWidth={W} />
      <path d="M14 8v28M26 8v28M38 8v28M50 8v28" strokeWidth={W - 0.8} opacity={0.6} />
      <path d="M68 36h4" strokeWidth={W} />
      <Cab x={72} />
      <Wheel x={10} />
      <Wheel x={20} />
      <Wheel x={76} />
      <Wheel x={86} />
    </>
  ),
};

const TRUCKS = [
  { id: "straight", name: "Straight truck", text: "Local deliveries and smaller orders, where a larger truck can't reach." },
  { id: "flatbed", name: "Flatbed", text: "Finished pallets and oversized loads, loaded from any side." },
  { id: "dryvan", name: "Dry van", text: "A closed trailer that keeps export and heat-treated pallets clean and dry." },
  { id: "tractor", name: "Tractor-trailer", text: "High-volume and long-distance shipments." },
];

/** What we offer around the trucks (owner's facts): kept as three short lines beside the trucks, not a separate row. */
const FACTS = [
  "Our own trucks across the Lower Mainland and Washington border towns",
  "Weekly or monthly deliveries on a schedule that suits you",
  "Freight partners we trust for large orders",
];

/**
 * Logistics in ONE block (owner, 2026-12-18: the trucks row + three facts + drivers row looked like a pile of sections).
 * Left: statement, three facts, driver links. Right: the four trucks in a 2 × 2 grid with thin gold lines.
 */
export default function TruckTypes() {
  return (
    <div className={styles.block}>
      <div className={`${styles.side} reveal`}>
        <h3 className={styles.title}>
          The right truck <span>for every load.</span>
        </h3>
        <ul className={styles.facts}>
          {FACTS.map((f) => (
            <li key={f}>
              <Check className={styles.check} strokeWidth={2} aria-hidden="true" />
              {f}
            </li>
          ))}
        </ul>
        <div className={styles.links}>
          <p>Drivers and old pallets</p>
          <Link href="/contact-geo-pallet/?topic=yard-appointment">Book a yard appointment →</Link>
          <Link href="/contact-geo-pallet/?topic=old-pallet-pickup">Request an old pallet pickup →</Link>
        </div>
      </div>
      <ul className={styles.trucks}>
        {TRUCKS.map((t) => (
          <li key={t.id} className="reveal">
            <svg className={styles.truck} viewBox="0 0 96 48" fill="none" stroke="currentColor" aria-hidden="true">
              {DRAWINGS[t.id]}
            </svg>
            <strong>{t.name}</strong>
            <span>{t.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
