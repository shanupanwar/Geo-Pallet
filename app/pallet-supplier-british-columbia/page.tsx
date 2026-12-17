import { Check, Clock, Recycle, Ruler, Stamp, Truck, Weight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Eyebrow } from "@/components/shared/Blocks";
import JsonLd from "@/components/shared/JsonLd";
import CfiaLine from "@/components/shared/CfiaLine";
import { IndustryCards } from "@/components/services/Industries";
import LogisticsReel from "@/components/services/LogisticsReel";
import TruckTypes from "@/components/services/TruckTypes";
import PackagingStory from "@/components/services/PackagingStory";
import YardGallery, { type GalleryPhoto } from "@/components/services/YardGallery";
import { breadcrumbLd, pageMetadata, serviceLd } from "@/lib/seo";
import styles from "./services.module.css";

export const metadata = pageMetadata({
  title: "Pallet Supplier in British Columbia | Geo Pallet Ltd.",
  description:
    "Pallet supplier in British Columbia, Canada: new, custom and recycled pallets, repair and delivery from our Surrey and Langley yards. New customers: 5 days.",
  path: "/pallet-supplier-british-columbia/",
  image: "/wp-content/uploads/2026/03/geo-pallet-delivery-truck.jpeg",
  imageAlt: "Pallet delivery service",
});


/** "From our yard" gallery (owner, 2026-12-03: bring it back with many more of our own photos; several are from the
 *  Google Business profiles with the printed logos cropped off). Sizes are the files' real pixel sizes. */
const GALLERY: GalleryPhoto[] = [
  // mixed so photos that look alike (pallet stacks, lumber) never sit next to each other (owner, 2026-12-08)
  { src: "/wp-content/uploads/2026/04/wooden-pallets-stacked-warehouse.jpeg", w: 1350, h: 1350, alt: "Wooden pallets stacked high in the Geo Pallet warehouse" },
  { src: "/wp-content/uploads/2026/11/geo-pallet-forklift-lumber-yard.jpeg", w: 1350, h: 1070, alt: "Forklift moving lumber in the Geo Pallet yard" },
  { src: "/wp-content/uploads/2026/04/new-wooden-pallet-top-view.jpeg", w: 1347, h: 1600, alt: "New wooden pallet seen from above" },
  { src: "/wp-content/uploads/2026/03/geo-pallet-facility-british-columbia.jpeg", w: 1920, h: 2560, alt: "Geo Pallet facility in British Columbia with a stack of new pallets" },
  { src: "/wp-content/uploads/2026/03/heat-treated-pallets-ht-stamp-printing.jpeg", w: 1080, h: 1350, alt: "ISPM 15 mark being printed on heat-treated pallets" },
  { src: "/wp-content/uploads/2026/12/wooden-pallet-stacks-covered-storage.jpeg", w: 1547, h: 2000, alt: "Pallet stacks under the covered storage at Geo Pallet" },
  { src: "/wp-content/uploads/2026/04/wooden-skid-frame-stringers.jpeg", w: 1080, h: 1350, alt: "Wooden skid frame built in the Geo Pallet yard" },
  { src: "/wp-content/uploads/2026/04/geo-pallet-lumber-yard.jpeg", w: 1200, h: 1600, alt: "Lumber stacked outside the Geo Pallet building" },
  { src: "/wp-content/uploads/2026/11/custom-pallets-sized-stack-surrey.jpeg", w: 2017, h: 2400, alt: "Custom-size pallets stacked in the Surrey yard" },
  { src: "/wp-content/uploads/2026/12/pallet-lumber-boards-stacked.jpeg", w: 2000, h: 1600, alt: "Pallet lumber boards stacked in the yard" },
  { src: "/wp-content/uploads/2026/12/new-wooden-pallets-stacked-crosswise.jpeg", w: 1350, h: 1161, alt: "New wooden pallets stacked crosswise to dry" },
  { src: "/wp-content/uploads/2026/11/geo-pallet-langley-facility.jpeg", w: 1800, h: 2400, alt: "Geo Pallet Langley yard with new pallets in front" },
  { src: "/wp-content/uploads/2026/04/new-wooden-pallets-stack-yard.jpeg", w: 1350, h: 1350, alt: "New wooden pallets stacked in the Geo Pallet yard" },
];

const REPAIR_STEPS = [
  { title: "Inspection", text: "We find and assess the damage." },
  { title: "Removal", text: "Broken or weak parts come out." },
  { title: "Replacement", text: "Strong new boards go in." },
  { title: "Final check", text: "Size, alignment and safety checked." },
];

/** Same meaning as the Grade A / B products on the Products page. */
const RECYCLED = [
  { title: "Grade A", text: "Restored to near-new condition, with cleaner boards." },
  { title: "Grade B", text: "Repaired for strength, more visible wear, lower cost." },
  { title: "Your old pallets", text: "We buy and pick up your used pallets." },
];

/** "Pallet supply and ordering" (owner's pick, 2026-12-03: one section on this page instead of sending visitors to
 *  Products). Owner's answers from 2026-11-30. No load numbers on purpose: the owner builds to the customer's load. */
const SUPPLY = [
  { icon: Clock, title: "Stock pallets", text: "New customers: 5 business days for any pallet, as our operations engineer first visits your facility to understand how you operate. Regular customers: stock pallets in 1–2 business days." },
  { icon: Ruler, title: "Custom builds", text: "Built to your size, from 1 × 2 ft up to 8 × 30 ft. Regular customers: 1–2 weeks; new customers: 5 business days." },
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
  { title: "Logistics", text: "Our own trucks, yard appointments and regular deliveries.", href: "#delivery" },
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
                <a href={sv.href}>
                  <span className={styles.no}>0{i + 1}</span>
                  <span className={styles.indexText}>
                    <strong>{sv.title}</strong>
                    <span>{sv.text}</span>
                  </span>
                  <span className={styles.indexArrow} aria-hidden="true">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Pallet supply and ordering: what buyers ask before they order */}
      <section className={`${styles.block} ${styles.supply}`} id="supply" aria-labelledby="supply-title">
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
          <CfiaLine />
          <p className={styles.supplyFoot}>
            <Link href="/custom-pallets-british-columbia/" className={styles.textLink}>
              See all pallet types →
            </Link>
          </p>
        </div>
      </section>

      <PackagingStory id="packaging" />

      {/* Industries we serve (owner, 2026-12-18): one compact sliding row of the main industries with ← → arrows, same as the other page */}
      <section className={`${styles.block} ${styles.industries}`} id="industries" aria-labelledby="industries-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Industries</Eyebrow>
            <h2 id="industries-title" className={styles.h2}>Industries we serve</h2>
            <p className={styles.sub}>Standard and custom pallets, skids, crates and cribbing, built to the size your business needs.</p>
          </header>
          <IndustryCards />
        </div>
      </section>

      {/* Logistics: pinned photo reel (owner, 2026-12-03, like the reference site), then the four truck types and the three facts */}
      <section id="delivery" aria-labelledby="delivery-title">
        <LogisticsReel titleId="delivery-title" />
        <div className={`container ${styles.logistics}`}>
          <TruckTypes />
          <ol className={styles.orderList}>
            {LOGISTICS.map((it, i) => (
              <li key={it.title} className="reveal">
                <span className={styles.no}>0{i + 1}</span>
                <h3>{it.title}</h3>
                <p>{it.text}</p>
              </li>
            ))}
          </ol>
          {/* Drivers and old pallets: the form lives on the Contact page (owner, 2026-12-04), linked here */}
          <div className={`${styles.driverRow} reveal`}>
            <p>
              <strong>Drivers and old pallets</strong>
              Book a time to pick up or drop off pallets at our yard, or ask us to pick up or buy your old pallets.
            </p>
            <ul>
              <li><Link href="/contact-geo-pallet/?topic=yard-appointment">Book a yard appointment →</Link></li>
              <li><Link href="/contact-geo-pallet/?topic=old-pallet-pickup">Request an old pallet pickup →</Link></li>
            </ul>
          </div>
        </div>
      </section>

      {/* Repair and recycled pallets: two equal cards (owner's pick A, 2026-12-03) */}
      <section className={styles.block} id="repair" aria-labelledby="repair-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Repair and recycled pallets</Eyebrow>
            <h2 id="repair-title" className={styles.h2}>Back in service, not in the bin.</h2>
            <p className={styles.sub}>Fast repairs extend a pallet’s life and cut replacement costs. Recycled pallets save more.</p>
          </header>
          <div className={styles.pair}>
            <article className={`${styles.card} reveal`}>
              <div className={styles.cardPhoto}>
                <Image
                  src="/wp-content/uploads/2026/12/pallet-repair-nail-gun-geo-pallet-worker.jpeg"
                  alt="Geo Pallet worker fixing a wooden pallet with a nail gun"
                  fill
                  sizes="(max-width: 860px) 100vw, 600px"
                />
              </div>
              <div className={styles.cardBody}>
                <h3>Pallet repair</h3>
                <p>We fix damaged pallets so they go back into use.</p>
                <ol className={styles.cardList}>
                  {REPAIR_STEPS.map((st, i) => (
                    <li key={st.title}>
                      <span className={styles.no}>0{i + 1}</span>
                      <strong>{st.title}</strong>
                      <span>{st.text}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </article>
            <article className={`${styles.card} reveal`}>
              <div className={styles.cardPhoto}>
                <Image src="/wp-content/uploads/2026/12/recycled-wooden-pallets-stacked.jpeg" alt="Recycled wooden pallets stacked at Geo Pallet" fill sizes="(max-width: 860px) 100vw, 600px" />
              </div>
              <div className={styles.cardBody}>
                <h3>Recycled pallets</h3>
                <p>Inspected and repaired pallets at a lower price than new.</p>
                <ul className={styles.cardList}>
                  {RECYCLED.map((r) => (
                    <li key={r.title}>
                      <Check className={styles.check} aria-hidden="true" strokeWidth={2} />
                      <strong>{r.title}</strong>
                      <span>{r.text}</span>
                    </li>
                  ))}
                </ul>
                <Link href="/custom-pallets-british-columbia/#grade1" className={styles.textLink}>
                  See Grade A and Grade B pallets →
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      <section className={styles.block} id="gallery" aria-labelledby="gallery-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Pallets Gallery</Eyebrow>
            <h2 id="gallery-title" className={styles.h2}>From our yard.</h2>
            <p className={styles.sub}>
              Every project at <Link href="/about/">Geo Pallet Ltd.</Link> is a chance to show the quality we put into each pallet.
            </p>
          </header>
          <YardGallery photos={GALLERY} />
        </div>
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
