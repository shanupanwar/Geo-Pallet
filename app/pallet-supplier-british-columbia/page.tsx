import { Award, Clock, Handshake, Headset, PencilRuler, Recycle, Truck, Wallet, Weight, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Eyebrow, Testimonials } from "@/components/Blocks";
import CoverFlow from "@/components/CoverFlow";
import { LineIcon } from "@/components/HomeCards";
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

const GALLERY = [
  `${U}/2026/04/wooden-pallets-stacked-warehouse.jpeg`,
  `${U}/2026/04/new-wooden-pallets-stack-yard.jpeg`,
  `${U}/2026/04/geo-pallet-lumber-yard.jpeg`,
  `${U}/2026/04/new-wooden-pallet-top-view.jpeg`,
].map((src, i) => ({ src, alt: `Wooden pallets at Geo Pallet Ltd. (photo ${i + 1})` }));

const REPAIR_STEPS = [
  { title: "Inspection", text: "Identify and assess pallet damage." },
  { title: "Removal", text: "Remove broken or weakened components." },
  { title: "Replacement", text: "Install strong materials to restore durability." },
  { title: "Final check", text: "Confirm correct alignment, safety, and performance." },
];

const WHY: { icon: LucideIcon; title: string; text: React.ReactNode }[] = [
  { icon: Wallet, title: "Value for money", text: "Affordable pallets that deliver strength and performance, helping businesses reduce costs without sacrificing durability." },
  {
    icon: PencilRuler,
    title: "Tailor-made strategies",
    text: (
      <>
        <Link href="/custom-pallets-british-columbia/">Custom pallet solutions</Link> aligned with your needs, improving handling efficiency and
        performance.
      </>
    ),
  },
  { icon: Handshake, title: "Customer-first approach", text: "Your needs come first. We provide dependable service, quick responses, and pallets built for long-term use." },
  { icon: Award, title: "Quality assurance", text: "Every pallet is checked to meet high standards, so you receive a reliable wooden pallet supply you can count on." },
  { icon: Headset, title: "Professional support", text: "Expert support with orders, logistics, and fast issue resolution: exactly what you expect from a trusted pallet supplier." },
];

/** "Ordering": what buyers ask before they order (owner's answers, 2026-11-30). No load numbers on purpose:
 *  the owner builds to the customer's load. */
const ORDERING = [
  { icon: Clock, title: "Lead time", text: "In stock: 1–2 business days. Custom builds: 1–2 weeks." },
  { icon: Truck, title: "Minimum order", text: "No minimum when you pick up at our yard. Delivery has a minimum order; ask us." },
  { icon: Weight, title: "Load capacity", text: "Built for your load. Tell us the weight and if you use racking, and we build to it." },
  { icon: Recycle, title: "Your old pallets", text: "We buy and pick up your used pallets." },
];

/** The numbered services list at the top (owner's pick, 2026-12-03): each row jumps to its section or product. */
const SERVICES = [
  { title: "Pallet supply", text: "New wooden pallets from stock, ready in 1–2 business days.", href: "/custom-pallets-british-columbia/" },
  { title: "Custom pallets", text: "Built to your size and load, from 1 × 2 ft up to 8 × 30 ft.", href: "/custom-pallets-british-columbia/#custom" },
  { title: "Wood packaging", text: "Crates, skids and cribbing built around your product.", href: "#packaging" },
  { title: "Logistics", text: "Our own trucks across the Lower Mainland and U.S. border areas.", href: "#delivery" },
  { title: "Repair and recycled pallets", text: "Repairs, Grade A and B recycled pallets, and pickup of your old pallets.", href: "#repair" },
  { title: "Heat treatment", text: "Export-ready pallets with the ISPM 15 mark.", href: "#heat" },
];

/** Wood packaging (owner, 2026-12-03: logistics and wood packaging belong on Services). Only what we make. */
const PACKAGING = [
  { title: "Wooden crates", text: "Built to your product’s length, width and height, for machinery and equipment going by road, sea or air.", href: "/custom-pallets-british-columbia/#Crates" },
  { title: "Skids", text: "For machinery and long, heavy items that are moved by forklift.", href: "/custom-pallets-british-columbia/#skid" },
  { title: "Cribbing", text: "Wood cribbing to block and support heavy loads.", href: "/custom-pallets-british-columbia/#crib" },
  { title: "Export ready", text: "Heat-treated with the ISPM 15 mark when your shipment goes overseas.", href: "#heat" },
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

      <PackagingStory id="packaging" />

      {/* Wood packaging: crates, skids, cribbing, built to size */}
      <section className={styles.block} id="packaging-types" aria-labelledby="packaging-title">
        <div className={`container ${styles.split} ${styles.flip}`}>
          <div className="reveal">
            <Eyebrow>Wood packaging</Eyebrow>
            <h2 id="packaging-title" className={styles.h2}>
              Crates, skids
              <br />
              and cribbing.
            </h2>
            <p className={styles.sub}>
              Wood packaging made to your product’s size and weight, so it fits, stays put and arrives the way it left.
            </p>
            <ol className={styles.numbered}>
              {PACKAGING.map((it, i) => (
                <li key={it.title}>
                  <span className={styles.no}>0{i + 1}</span>
                  <div>
                    <h3 className={styles.itemTitle}>
                      <Link href={it.href}>{it.title}</Link>
                    </h3>
                    <p>{it.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className={styles.photo}>
            <Image src="/wp-content/uploads/2026/04/wooden-skid-frame-stringers.jpeg" alt="Wooden skid frame built in the Geo Pallet yard" fill sizes="(max-width: 1024px) 100vw, 560px" />
          </div>
        </div>
      </section>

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

      {/* Repair: four numbered steps */}
      <section className={styles.block} id="ordering" aria-labelledby="order-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Ordering</Eyebrow>
            <h2 id="order-title" className={styles.h2}>How ordering works</h2>
          </header>
          <ul className={styles.orderList}>
            {ORDERING.map(({ icon: I, title, text }) => (
              <li key={title} className="reveal">
                <I className={styles.orderIcon} aria-hidden="true" strokeWidth={1.5} />
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ul>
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

      {/* Why choose us: five numbered columns */}
      <section className={styles.block} id="choose" aria-labelledby="choose-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Why Choose Us</Eyebrow>
            <h2 id="choose-title" className={styles.h2}>Built on quality. Backed by service.</h2>
            <p className={styles.sub}>
              Quality drives everything we do, from planning to final delivery. As industrial pallet suppliers, we don’t just provide
              pallets: we deliver consistent support, reliable supply, and long-term value for your business.
            </p>
          </header>
          <ul className={styles.why}>
            {WHY.map((w, i) => (
              <li key={w.title} className="reveal">
                <div className={styles.whyHead}>
                  <LineIcon icon={w.icon} size="sm" />
                  <span className={styles.no}>0{i + 1}</span>
                </div>
                <h3 className={styles.itemTitle}>{w.title}</h3>
                <p>{w.text}</p>
              </li>
            ))}
          </ul>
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

      <Testimonials intro="Customers drive our commitment to continuous improvement. Regular process reviews help us meet changing needs with high-quality solutions." />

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
          serviceLd({ name: "Pallet delivery", description: "Pallet delivery across the Lower Mainland and U.S. border areas, plus freight options for large orders.", path: "/pallet-supplier-british-columbia/#delivery" }),
          serviceLd({ name: "Wood packaging", description: "Wooden crates, skids and cribbing built to the customer's product size, heat-treated with the ISPM 15 mark for export when needed.", path: "/pallet-supplier-british-columbia/#packaging" }),
          serviceLd({ name: "Pallet repair", description: "Inspection, removal of broken parts, replacement with strong materials and a final safety check.", path: "/pallet-supplier-british-columbia/#repair" }),
          serviceLd({ name: "ISPM 15 heat treated pallets", description: "Export-ready pallets built from pre-heat-treated lumber from certified mills and marked with the ISPM 15 mark after assembly.", path: "/pallet-supplier-british-columbia/#heat" }),
        ]}
      />
    </>
  );
}
