import { Clock, Recycle, Ruler, Stamp, Truck, Weight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Eyebrow } from "@/components/Blocks";
import CoverFlow from "@/components/CoverFlow";
import JsonLd from "@/components/JsonLd";
import LogisticsReel from "@/components/LogisticsReel";
import PackagingStory from "@/components/PackagingStory";
import { breadcrumbLd, pageMetadata, serviceLd } from "@/lib/seo";
import styles from "./services.module.css";

export const metadata = pageMetadata({
  title: "Pallet Supplier in British Columbia | Geo Pallet Ltd.",
  description:
    "Quality wooden pallets supplied across Canada by Geo Pallet. Serving businesses throughout British Columbia, including Vancouver and nearby areas.",
  path: "/pallet-supplier-british-columbia/",
  image: "/wp-content/uploads/2026/03/geo-pallet-delivery-truck.jpeg",
  imageAlt: "Pallet delivery service",
});


/** "From our yard" gallery (owner, 2026-12-03: bring it back, these photos showcase our products).
 *  The four original gallery photos + the skid frame and ISPM 15 marking photos that were on this page before. */
const GALLERY = [
  { src: "/wp-content/uploads/2026/04/wooden-pallets-stacked-warehouse.jpeg", alt: "Wooden pallets stacked high in the Geo Pallet warehouse" },
  { src: "/wp-content/uploads/2026/04/new-wooden-pallets-stack-yard.jpeg", alt: "New wooden pallets stacked in the Geo Pallet yard" },
  { src: "/wp-content/uploads/2026/04/geo-pallet-lumber-yard.jpeg", alt: "Lumber stacked outside the Geo Pallet building" },
  { src: "/wp-content/uploads/2026/04/new-wooden-pallet-top-view.jpeg", alt: "New wooden pallet seen from above" },
  { src: "/wp-content/uploads/2026/04/wooden-skid-frame-stringers.jpeg", alt: "Wooden skid frame built in the Geo Pallet yard" },
  { src: "/wp-content/uploads/2026/03/heat-treated-pallets-ht-stamp-printing.jpeg", alt: "ISPM 15 mark being printed on heat-treated pallets" },
];

const REPAIR_STEPS = [
  { title: "Inspection", text: "Identify and assess pallet damage." },
  { title: "Removal", text: "Remove broken or weakened components." },
  { title: "Replacement", text: "Install strong materials to restore durability." },
  { title: "Final check", text: "Confirm correct alignment, safety, and performance." },
];

/** "Pallet supply and ordering" (owner's pick, 2026-12-03: one section on this page instead of sending visitors to
 *  Products). Owner's answers from 2026-11-30. No load numbers on purpose: the owner builds to the customer's load. */
const SUPPLY = [
  { icon: Clock, title: "Stock pallets", text: "New wooden pallets from stock, ready in 1–2 business days." },
  { icon: Ruler, title: "Custom builds", text: "Built to your size, from 1 × 2 ft up to 8 × 30 ft, in 1–2 weeks." },
  { icon: Recycle, title: "Recycled pallets", text: "Grade A and Grade B recycled pallets when budget matters most." },
  { icon: Truck, title: "Minimum order", text: "No minimum when you pick up at our yard. Delivery has a minimum order; ask us." },
  { icon: Weight, title: "Load capacity", text: "Built for your load. Tell us the weight and if you use racking, and we build to it." },
  { icon: Stamp, title: "Export pallets", text: "Built from heat-treated lumber from certified mills, with the ISPM 15 mark applied after assembly." },
];

/** Logistics facts under the photo reel (owner's facts only: own trucks, repeat deliveries, freight partners). */
const LOGISTICS = [
  {
    title: "Our own trucks",
    text: "We deliver from our yards in Surrey and Langley across the Lower Mainland and U.S. border areas in Washington. Best for small and medium orders.",
  },
  { title: "Regular deliveries", text: "Need pallets every week or every month? We set up repeat deliveries on a schedule that suits you." },
  { title: "Freight for large orders", text: "For large orders, we arrange freight pickup from our yard with logistics partners we trust." },
];

/** The numbered services list at the top (owner's pick, 2026-12-03): each row jumps to its section on this page. */
const SERVICES = [
  { title: "Pallet supply", text: "Stock, custom and recycled pallets, and how ordering works.", href: "#supply" },
  { title: "Wood packaging", text: "Pallets, skids and crates matched to what you ship.", href: "#packaging" },
  { title: "Logistics", text: "Our own trucks across the Lower Mainland and U.S. border areas.", href: "#delivery" },
  { title: "Repair and recycled pallets", text: "Repairs, Grade A and B recycled pallets, and pickup of your old pallets.", href: "#repair" },
];

export default function ServicesPage() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Services", path: "/pallet-supplier-british-columbia/" }];
  return (
    <>
      <section className={styles.index} aria-labelledby="services-title">
        <div className={`container ${styles.indexGrid}`}>
          <div className={styles.indexIntro}>
            <Eyebrow>Our Services</Eyebrow>
            <h1 id="services-title" className={styles.indexTitle}>
              Pallet Supplier and Wood Packaging in British Columbia
            </h1>
            <p className={styles.sub}>
              Wooden pallets, wood packaging, repair and delivery from our yards in Surrey and Langley. We help you choose the right pallet
              for your load, handling and storage.
            </p>
          </div>
          <ol className={styles.indexList}>
            {SERVICES.map((sv, i) => (
              <li key={sv.title}>
                <Link href={sv.href}>
                  <span className={styles.no}>0{i + 1}</span>
                  <span className={styles.indexText}>
                    <strong>{sv.title}</strong>
                    <span>{sv.text}</span>
                  </span>
                  <span className={styles.indexArrow} aria-hidden="true">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Pallet supply and ordering: what buyers ask before they order */}
      <section className={styles.block} id="supply" aria-labelledby="supply-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Pallet supply</Eyebrow>
            <h2 id="supply-title" className={styles.h2}>Pallet supply and ordering</h2>
            <p className={styles.sub}>New, custom and recycled wooden pallets from our yards in Surrey and Langley. What to expect when you order:</p>
          </header>
          <ul className={styles.orderList}>
            {SUPPLY.map(({ icon: I, title, text }) => (
              <li key={title} className="reveal">
                <I className={styles.orderIcon} aria-hidden="true" strokeWidth={1.5} />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
          <p className={styles.supplyFoot}>
            <Link href="/custom-pallets-british-columbia/" className={styles.textLink}>
              See all pallet types →
            </Link>
          </p>
        </div>
      </section>

      <PackagingStory id="packaging" />

      {/* Logistics: pinned photo reel (owner, 2026-12-03, like the reference site), then the three facts */}
      <section id="delivery" aria-labelledby="delivery-title">
        <LogisticsReel titleId="delivery-title" />
        <div className={`container ${styles.logistics}`}>
          <ol className={styles.orderList}>
            {LOGISTICS.map((it, i) => (
              <li key={it.title} className="reveal">
                <span className={styles.no}>0{i + 1}</span>
                <h3>{it.title}</h3>
                <p>{it.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className={styles.block} id="repair" aria-labelledby="repair-title">
        <div className={`container ${styles.split} ${styles.flip}`}>
          <div className="reveal">
            <Eyebrow>Pallet repair</Eyebrow>
            <h2 id="repair-title" className={styles.h2}>Back in service, not in the bin.</h2>
            <p className={styles.sub}>
              Maintaining wooden pallets properly is essential for any business. Fast repairs extend their lifespan, reduce replacement
              costs, and keep your operations running smoothly.
            </p>
            <h3 className={styles.small}>Our pallet repair process</h3>
            <ol className={styles.steps}>
              {REPAIR_STEPS.map((s, i) => (
                <li key={s.title}>
                  <span className={styles.no}>0{i + 1}</span>
                  <strong>{s.title}</strong>
                  <span>{s.text}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className={styles.photo}>
            <Image src={`/wp-content/uploads/2026/03/pallet-repair-nail-gun-closeup.jpeg`} alt="Wooden pallet being repaired at Geo Pallet" fill sizes="(max-width: 1024px) 100vw, 560px" />
          </div>
        </div>
      </section>

      <section className={styles.block} id="gallery" aria-labelledby="gallery-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Pallets Gallery</Eyebrow>
            <h2 id="gallery-title" className={styles.h2}>From our yard.</h2>
            <p className={styles.sub}>
              Every project at <Link href="/about/">Geo Pallet Ltd</Link> is a chance to show the quality we put into each pallet.
            </p>
          </header>
        </div>
        <CoverFlow images={GALLERY} />
      </section>

      <section className={styles.cta} aria-labelledby="cta-title">
        <div className="container">
          <h2 id="cta-title" className={styles.ctaTitle}>
            You have the goods.
            <br />
            We have the pallets and the truck.
          </h2>
          <p className={styles.ctaSub}>Tell us what you need and where it’s going, and we’ll get back to you with a quote.</p>
          <Link href="/#form" className="btn">Get a Quote</Link>
        </div>
      </section>

      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          serviceLd({ name: "Pallet supply", description: "New, custom (1 × 2 ft up to 8 × 30 ft) and Grade A/B recycled wooden pallets from yards in Surrey and Langley, BC.", path: "/pallet-supplier-british-columbia/#supply" }),
          serviceLd({ name: "Pallet delivery", description: "Pallet delivery across the Lower Mainland and U.S. border areas, plus freight options for large orders.", path: "/pallet-supplier-british-columbia/#delivery" }),
          serviceLd({ name: "Wood packaging", description: "Pallets, skids and wooden crates matched to the customer's product, crates built to its length, width and height; ISPM 15 marked for export when needed.", path: "/pallet-supplier-british-columbia/#packaging" }),
          serviceLd({ name: "Pallet repair", description: "Inspection, removal of broken parts, replacement with strong materials and a final safety check.", path: "/pallet-supplier-british-columbia/#repair" }),
          serviceLd({ name: "ISPM 15 heat treated pallets", description: "Export-ready pallets built from pre-heat-treated lumber from certified mills and marked with the ISPM 15 mark after assembly.", path: "/pallet-supplier-british-columbia/#supply" }),
        ]}
      />
    </>
  );
}
