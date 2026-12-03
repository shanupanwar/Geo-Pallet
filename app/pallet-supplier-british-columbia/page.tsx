import { Clock, Recycle, Repeat, Ruler, Truck, Weight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Eyebrow } from "@/components/Blocks";
import JsonLd from "@/components/JsonLd";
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

const U = "/wp-content/uploads";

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
  { icon: Repeat, title: "Your old pallets", text: "We buy and pick up your used pallets." },
];

/** The numbered services list at the top (owner's pick, 2026-12-03): each row jumps to its section on this page. */
const SERVICES = [
  { title: "Pallet supply", text: "Stock, custom and recycled pallets, and how ordering works.", href: "#supply" },
  { title: "Wood packaging", text: "Pallets, skids and crates matched to what you ship.", href: "#packaging" },
  { title: "Logistics", text: "Our own trucks across the Lower Mainland and U.S. border areas.", href: "#delivery" },
  { title: "Repair and recycled pallets", text: "Repairs, Grade A and B recycled pallets, and pickup of your old pallets.", href: "#repair" },
  { title: "Heat treatment", text: "Export-ready pallets with the ISPM 15 mark.", href: "#heat" },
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

      {/* Logistics: map + our own delivery and freight */}
      <section className={styles.block} id="delivery" aria-labelledby="delivery-title">
        <div className={`container ${styles.split}`}>
          <div className={styles.mapWrap}>
            <Image
              src="/wp-content/uploads/2024/05/BC-and-WA-geo-pallet-map.svg"
              alt="Map of Geo Pallet's delivery area in British Columbia and Washington"
              width={650}
              height={1024}
              className={styles.map}
            />
          </div>
          <div className="reveal">
            <Eyebrow>Logistics</Eyebrow>
            <h2 id="delivery-title" className={styles.h2}>
              From our yard
              <br />
              to your dock.
            </h2>
            <ol className={styles.numbered}>
              <li>
                <span className={styles.no}>01</span>
                <div>
                  <h3 className={styles.itemTitle}>Delivery solutions</h3>
                  <p>
                    As a <Link href="/">wooden pallet supplier</Link> serving British Columbia, we provide pallet delivery across the Lower
                    Mainland and U.S. border areas. Our trucks are ideal for small to medium orders, ensuring timely and efficient service for
                    your business.
                  </p>
                </div>
              </li>
              <li>
                <span className={styles.no}>02</span>
                <div>
                  <h3 className={styles.itemTitle}>Freight options for large orders</h3>
                  <p>
                    For larger orders, we can arrange freight pickup from our yard through trusted logistics partners. This gives businesses
                    seamless shipping support and dependable service from trusted pallet suppliers.
                  </p>
                </div>
              </li>
            </ol>
          </div>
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

      {/* Heat treatment: big figure + explanation */}
      <section className={styles.block} id="heat" aria-labelledby="heat-title">
        <div className={`container ${styles.split}`}>
          <div className={styles.photo}>
            <Image
              src={`${U}/2026/03/heat-treated-pallets-ht-stamp-printing-819x1024.jpeg`}
              alt="Heat treated pallets"
              fill
              sizes="(max-width: 1024px) 100vw, 560px"
            />
            <div className={styles.figure}>
              <strong>56 °C</strong>
              <span>core temperature for 30 minutes</span>
            </div>
          </div>
          <div className="reveal">
            <Eyebrow>Export ready</Eyebrow>
            <h2 id="heat-title" className={styles.h2}>Heat treated pallets (ISPM 15 compliant)</h2>
            <p>
              Geo Pallet Ltd. provides <strong>ISPM 15 compliant heat-treated pallets</strong> to help businesses ship internationally with
              fewer delays at the border. Heat treatment is required in global trade to reduce the risk of spreading wood pests through
              packaging materials.
            </p>
            <p>
              <strong>Our ISPM 15 process:</strong> we purchase <strong>pre-heat-treated lumber from certified mills</strong> and apply the{" "}
              <strong>ISPM 15 mark after the pallets are assembled</strong>, ensuring pallets are export-ready.
            </p>
            <Link href="/custom-pallets-british-columbia/#heat-treatment" className={styles.textLink}>
              See how heat treatment works →
            </Link>
          </div>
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
          serviceLd({ name: "ISPM 15 heat treated pallets", description: "Export-ready pallets built from pre-heat-treated lumber from certified mills and marked with the ISPM 15 mark after assembly.", path: "/pallet-supplier-british-columbia/#heat" }),
        ]}
      />
    </>
  );
}
