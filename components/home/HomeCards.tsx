import { ArrowRight, BadgeDollarSign, CalendarCheck, Flame, Hammer, HeartHandshake, PackageCheck, Ruler, Star, Truck, Users, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { GOOGLE_PROFILES, googleLinks } from "@/content/data/testimonials";
import { COMPANY, fmt } from "@/lib/site";
import YearsSince from "@/components/shared/YearsSince";
import styles from "./HomeCards.module.css";

/** Thin gold line icon in a soft circle: the one icon style used across the homepage. */
export function LineIcon({ icon: I, size = "md" }: { icon: LucideIcon; size?: "sm" | "md" }) {
  return (
    <span className={`${styles.icon} ${size === "sm" ? styles.iconSm : ""}`} aria-hidden="true">
      <I strokeWidth={1.5} />
    </span>
  );
}

const SERVICES = [
  {
    icon: Truck,
    title: "Delivery Solutions",
    text: "We provide reliable pallet delivery and pallet pickup to ensure your wooden pallets reach you on time across the Lower Mainland and Washington border towns.",
    href: "/pallet-supplier-british-columbia/#delivery",
    image: "/wp-content/uploads/2026/03/geo-pallet-delivery-truck.jpeg",
    alt: "Geo Pallet truck delivering wooden pallets",
  },
  {
    icon: Hammer,
    title: "Pallet Repair",
    text: "Our pallet repair and pallet recycling services deliver prompt, dependable solutions that meet industry standards and help you save on costs.",
    href: "/pallet-supplier-british-columbia/#repair",
    image: "/wp-content/uploads/2026/03/pallet-repair-worker-nail-gun.jpeg",
    alt: "Worker repairing a wooden pallet",
  },
  {
    icon: Flame,
    title: "Heat-Treated Pallets",
    text: "Built from certified heat-treated lumber and marked with the ISPM 15 mark, ready for export.",
    href: "/pallet-supplier-british-columbia/#supply",
    image: "/images/heat-treated-pallets-ispm-15-ht-stamp.webp",
    alt: "ISPM 15 mark being printed on heat-treated wooden pallets",
  },
];

/** Services: three equal cards. Photo on top in its natural colours, text below on the dark card. Whole card is the link. */
export function ServiceCards() {
  return (
    <ul className={styles.services}>
      {SERVICES.map((s) => (
        <li key={s.title} className="reveal">
          <Link href={s.href} className={styles.service}>
            <span className={styles.servicePhoto}>
              <Image src={s.image} alt={s.alt} fill sizes="(max-width: 760px) 100vw, (max-width: 1024px) 50vw, 400px" />
            </span>
            <span className={styles.serviceBody}>
              <LineIcon icon={s.icon} size="sm" />
              <h3 className={styles.title}>{s.title}</h3>
              <span className={styles.text}>{s.text}</span>
              <span className={styles.more} aria-hidden="true">
                Learn more <ArrowRight strokeWidth={1.75} />
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

const REASONS = [
  { icon: BadgeDollarSign, title: "Competitive Pricing", text: "We provide affordable, high-quality wooden pallets to ensure real value for your business across the Lower Mainland." },
  { icon: Ruler, title: "Tailored Custom Builds", text: "Our expert team uses a hands-on approach to build new pallets that fit your specific warehouse and shipping dimensions." },
  { icon: HeartHandshake, title: "Customer-First Focus", text: "Your needs come first, which is why we offer durable, custom-designed wooden pallets built to last." },
];

/** "Why choose us": three columns in one row (icon + number, title, text), fine dividers, no boxes. */
export function ReasonCards() {
  return (
    <ol className={styles.reasons}>
      {REASONS.map((r, i) => (
        <li key={r.title} className={`${styles.reason} reveal`}>
          <span className={styles.reasonNo} aria-hidden="true">0{i + 1}</span>
          <LineIcon icon={r.icon} size="sm" />
          <div>
            <h3 className={styles.title}>{r.title}</h3>
            <p className={styles.text}>{r.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** One quiet line under the numbers (owner, 2026-12-09): the Woodpecker line and the custom size range (the daily
 *  capacity is already in the numbers row, so it isn't repeated here). */
export function CapacityLine() {
  return (
    <p className={styles.capacity}>
      <span>
        {fmt(COMPANY.automatedLineCapacity)}+ a day on our{" "}
        <Link href="/announcements/#automated-nailing-line-2026">automated {COMPANY.automatedLineName} nailing line</Link>
      </span>
      <span>
        Custom builds from {COMPANY.smallestCustomSize} to {COMPANY.largestCustomSize}
      </span>
    </p>
  );
}

/** Trust numbers under the 3D pallet, all from COMPANY / GOOGLE_PROFILES (owner, 2026-12-09: only real numbers). */
export function TrustStrip() {
  const surrey = GOOGLE_PROFILES.Surrey;
  const trust: { icon: LucideIcon; value: React.ReactNode; label: React.ReactNode; href?: string }[] = [
    { icon: CalendarCheck, value: `Since ${COMPANY.foundedYear}`, label: <><YearsSince /> years in BC</> },
    { icon: PackageCheck, value: `${fmt(COMPANY.dailyCapacity)}+`, label: "Pallets a day, both yards" },
    { icon: Users, value: `${COMPANY.businessCustomers}+`, label: "Business clients" },
    { icon: Star, value: `${surrey.rating.toFixed(1)} ★`, label: "Google rating", href: googleLinks("Surrey").reviews },
  ];
  return (
    <ul className={styles.trust}>
      {trust.map((t, i) => {
        const inner = (
          <>
            <LineIcon icon={t.icon} size="sm" />
            <span className={styles.trustText}>
              <strong>{t.value}</strong>
              <span>{t.label}</span>
            </span>
          </>
        );
        return (
          <li key={i}>
            {t.href ? (
              <a href={t.href} target="_blank" rel="noopener noreferrer" className={styles.trustLink} aria-label={`${t.value} Google rating, read our reviews`}>
                {inner}
              </a>
            ) : (
              inner
            )}
          </li>
        );
      })}
    </ul>
  );
}
