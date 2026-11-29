import Link from "next/link";
import { Eyebrow } from "@/components/Blocks";
import PalletStory from "@/components/PalletStory";
import ProductCarousel, { type CarouselItem } from "@/components/ProductCarousel";
import JsonLd from "@/components/JsonLd";
import { PRODUCT_STEPS, type Steps } from "@/content/data/product-steps";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { SITE_URL, absoluteUrl } from "@/lib/site";
import styles from "./products.module.css";

export const metadata = pageMetadata({
  title: "Custom Pallets in British Columbia | Built for Your Load",
  description:
    "Looking for custom pallets in British Columbia? Geo Pallet provides durable wooden pallets to your exact size, load and shipping requirements across BC.",
  path: "/custom-pallets-british-columbia/",
  image: "/wp-content/uploads/2026/02/custom-pallet-1.png",
  imageAlt: "Custom wooden pallet",
});

const U = "/wp-content/uploads";

type Product = {
  id: string;
  card?: string;
  cutout?: string;
  sizes?: CarouselItem["sizes"];
  short: string;
  steps: Steps;
  title: string;
  level?: 2 | 3;
  body: React.ReactNode;
  image?: { src: string; alt: string; w: number; h: number };
  readMore?: string;
  order?: string;
  /** Short description for Google's product list. */
  summary: string;
};

const ORDER = (v: string) => `/pallet-inquiry-forms/?selected=${v}`;

const PRODUCTS: Product[] = [
  {
    id: "custom",
    card: `${U}/2025/12/Custom-1.jpg`,
    cutout: `${U}/2026/02/custom-pallet-1.png`,
    sizes: { a: "1′ – 8′", b: "2′ – 30′", note: "From 1′ × 2′ up to 8′ × 30′" },
    steps: PRODUCT_STEPS["custom"],
    short: "Custom pallets",
    title: "1. Custom Pallets for Every Industry",
    summary: "Custom wooden pallets in any size, from 1’ x 2’ up to 8’ x 30’, including heat treated ISPM 15 export pallets.",
    image: { src: `${U}/2026/02/custom-pallet-1.png`, alt: "Custom wooden pallet", w: 2560, h: 1280 },
    readMore: "/custom-pallets-made-to-your-load/",
    body: (
      <>
        <p>
          Our custom pallets are built for products that don’t fit standard sizes or need extra support during storage and transport. We
          manufacture custom wooden pallets for manufacturing, agriculture, logistics, construction, retail, food production, and export
          shipping.
        </p>
        <p>Common sizes include 48” x 40”, 42” x 42”, 36” x 36”,</p>
        <ul className={styles.ticks}>
          <li>Large wooden pallets up to 8’ x 30’</li>
          <li>Small wooden pallets as compact as 1’ x 2’</li>
        </ul>
        <p>We also build heat treated custom pallets, ISPM 15 pallets, export skids, heat-treated crates, boxes, and export pallets for international shipping.</p>
      </>
    ),
  },
  {
    id: "stringer",
    steps: PRODUCT_STEPS["stringer"],
    short: "Stringer pallets",
    title: "2. Stringer Wooden Pallets",
    summary: "Stringer pallets with parallel stringers supporting the deck boards, in 2-way and 4-way entry styles.",
    image: { src: `${U}/2024/04/Screenshot-2024-04-30-at-11.04.20-AM-1024x765.png`, alt: "Two Way Pallet side view", w: 1024, h: 765 },
    body: (
      <>
        <p>
          Stringer wooden pallets are one of the most common choices for shipping and warehouse use. They are built with parallel stringers
          that support the deck boards, giving the pallet a solid structure for regular handling and storage. These wooden shipping pallets
          can be made in different sizes and load capacities depending on what your business needs. They are available in both 2-way and
          4-way entry styles, making them useful for many warehouse layouts and forklift setups.
        </p>
        <p>
          As a custom <Link href="/pallet-supplier-british-columbia/">pallet manufacturer</Link>, we can adjust the lumber, spacing, size, and
          strength of stringer pallets to match your products and shipping process.
        </p>
      </>
    ),
  },
  {
    id: "twoway",
    card: `${U}/2025/12/2-IE-Way.jpg`,
    cutout: `${U}/2025/02/2-Way-Pallet-1024x512.png`,
    sizes: { a: "48″", b: "40″", note: "Common size 48″ × 40″, or built to your size" },
    steps: PRODUCT_STEPS["twoway"],
    short: "2-way pallet",
    title: "Two-Way Stringer Wooden Pallet",
    summary: "Two-way stringer pallets with forklift entry from the front and back, also available as reversible pallets.",
    image: { src: `${U}/2025/02/2-Way-Pallet-1024x512.png`, alt: "Two-way stringer pallet", w: 1024, h: 512 },
    readMore: "/2-way-pallets/",
    order: ORDER("2+Way+Pallet"),
    body: (
      <>
        <p>
          A <Link href="/2-way-pallets/">two-way stringer wooden pallet</Link> allows forklift entry from the front and back. This makes it a
          simple and dependable option for businesses that need straightforward handling and storage.
        </p>
        <p>
          Two-way pallets are often used when products move in a set direction through the warehouse. They can also be built as reversible
          pallets with deck boards on both sides, giving extra support when stacking heavier loads.
        </p>
      </>
    ),
  },
  {
    id: "4way",
    card: `${U}/2025/12/4-Way-1.jpg`,
    cutout: `${U}/2025/02/4-Way-Pallet-1024x512.png`,
    sizes: { a: "48″", b: "40″", note: "Common size 48″ × 40″, or built to your size" },
    steps: PRODUCT_STEPS["4way"],
    short: "4-way pallet",
    title: "Four-Way Stringer Wooden Pallet",
    summary: "Four-way stringer pallets with notched stringers for forklift entry from all four sides.",
    image: { src: `${U}/2025/02/4-Way-Pallet-1024x512.png`, alt: "Four-way stringer pallet", w: 1024, h: 512 },
    readMore: "/4-way-pallets/",
    order: ORDER("4+Way+Pallet"),
    body: (
      <>
        <p>
          A <Link href="/4-way-pallets/">four-way stringer wooden pallet</Link> includes notches in the stringers so forklifts can enter from
          all four sides. This makes handling easier, especially in busy warehouses where speed and flexibility matter.
        </p>
        <p>
          Four-way pallets help improve movement during loading, unloading, and storage. Businesses in Surrey and Vancouver often choose this
          style when they need better forklift access and smoother warehouse flow.
        </p>
      </>
    ),
  },
  {
    id: "block",
    card: `${U}/2025/12/Blockh.jpg`,
    cutout: `${U}/2025/02/Block-Pallet.png`,
    sizes: { a: "48″", b: "40″", note: "Common size 48″ × 40″, or built to your size" },
    steps: PRODUCT_STEPS["block"],
    short: "Block pallet",
    title: "3-Block Wooden Pallets",
    summary: "Heavy-duty block pallets with solid blocks between the decks and four-way forklift access.",
    image: { src: `${U}/2025/02/Block-Pallet.png`, alt: "Heavy-duty block pallet with four-way forklift access for industrial use.", w: 1920, h: 1080 },
    readMore: "/block-pallets/",
    order: ORDER("Block+Pallet"),
    body: (
      <p>
        Block wooden pallets are built with solid blocks between the top and bottom deck boards. This design gives the pallet strong support
        and allows forklift access from all four sides. Block pallets are a good choice for heavier loads, warehouse racking, and industrial
        shipping. They offer better stability than many basic pallet styles and are often used when products need extra support during
        transport. Many companies looking for heavy duty pallets choose block designs because they offer strong weight distribution and
        long-lasting performance.
      </p>
    ),
  },
  {
    id: "wing",
    card: `${U}/2025/12/Wing-1.jpg`,
    cutout: `${U}/2025/02/Wing-Pallet.png`,
    sizes: { a: "48″", b: "40″", note: "Common size 48″ × 40″, or built to your size" },
    steps: PRODUCT_STEPS["wing"],
    short: "Wing pallet",
    title: "4-Wing Wooden Pallets",
    summary: "Single-wing and double-wing pallets with extended deck boards for wider or uneven loads.",
    image: { src: `${U}/2025/02/Wing-Pallet.png`, alt: "Single-wing and double-wing pallets with extended deck boards for load stability.", w: 1920, h: 1080 },
    readMore: "/wing-pallets/",
    order: ORDER("Wing+Pallet"),
    body: (
      <p>
        Wing wooden pallets are available in single-wing and double-wing styles. A single-wing pallet has deck boards that extend beyond the
        stringers or blocks on the top only, while a double-wing pallet extends on both the top and bottom. This extra surface area helps
        support wider or uneven loads. Wing pallets are often used in industries such as automotive, metal, electronics, and manufacturing.
        For better forklift access, wing pallets can also be built with notched stringers. Businesses in Langley and Richmond often use this
        style for products that need more surface support during shipping.
      </p>
    ),
  },
  {
    id: "skid",
    card: `${U}/2025/12/Skid-2.jpg`,
    cutout: `${U}/2025/02/Skid-PAllet.png`,
    sizes: { a: "Length", b: "Width", note: "Sized to your equipment" },
    steps: PRODUCT_STEPS["skid"],
    short: "Wooden skids",
    title: "5-Wooden Skids",
    summary: "Wooden skids without bottom deck boards for heavy machinery and equipment.",
    image: { src: `${U}/2025/02/Skid-PAllet.png`, alt: "Wooden skid without bottom deck boards for heavy machinery transport.", w: 1920, h: 1080 },
    readMore: "/wooden-skids/",
    order: ORDER("Skid+Pallet"),
    body: (
      <p>
        Wooden skids are a simple and useful alternative to traditional pallets. They are built with parallel stringers and top deck boards,
        but they do not have bottom deck boards. Because of this design, skids are mainly used for horizontal movement rather than stacking.
        They work well for heavy machinery, equipment, temporary platforms, and industrial products that need stable ground support. Skids are
        often used in construction, manufacturing, and equipment transport where strength matters more than standard pallet stacking.
      </p>
    ),
  },
  {
    id: "crib",
    card: `${U}/2025/12/Cribing-1.jpg`,
    cutout: `${U}/2025/12/crib.png`,
    sizes: { a: "Length", b: "Height", note: "Timber sizes to suit your job" },
    steps: PRODUCT_STEPS["crib"],
    short: "Wood cribbing",
    title: "6-Wood Cribbing",
    summary: "Wood cribbing for equipment lifting, rigging, machinery support and emergency response.",
    image: { src: `${U}/2025/12/crib.png`, alt: "Wood cribbing", w: 2182, h: 1908 },
    readMore: "/wood-cribbing/",
    order: ORDER("Cribbing"),
    body: (
      <p>
        Wood cribbing is used when strong, stable support is needed for heavy loads, equipment, or structural work. While cribbing is not a
        pallet, it plays an important role in industrial and construction settings. It is commonly used for equipment lifting, rigging,
        machinery support, emergency response, and maintenance work. Our wood cribbing is built to provide clean, secure, and dependable
        support where safety and stability matter. Businesses in Coquitlam and nearby industrial areas often use cribbing for heavy-duty
        support applications.
      </p>
    ),
  },
  {
    id: "Crates",
    card: `${U}/2025/12/Crate-1.jpg`,
    cutout: `${U}/2025/02/Crate-PAllet.png`,
    sizes: { a: "Length", b: "Height", note: "Built to fit your product (L × W × H)" },
    steps: PRODUCT_STEPS["Crates"],
    short: "Crates & boxes",
    title: "7. Wooden Crates & Boxes",
    summary: "Heat-treated ISPM-15 wooden crates and boxes for bulky, fragile or high-value shipments.",
    image: { src: `${U}/2025/02/Crate-PAllet.png`, alt: "Wooden Crates", w: 2000, h: 1000 },
    readMore: "/wooden-crates-boxes/",
    body: (
      <p>
        Our wooden crates and boxes are built for businesses that need extra product protection during shipping. They are especially useful
        for bulky, fragile, or high-value items that need more coverage than a regular pallet can provide. We build crates and boxes using
        heat-treated ISPM-15 compliant wood, making them suitable for international shipping. These packaging solutions help protect products
        from moisture, rough handling, and pressure during transportation. Our crates are strong, stackable, and designed to make better use of
        space in warehouses and shipping containers. They are a practical option for companies shipping machinery, equipment, parts, and export
        goods.
      </p>
    ),
  },
  {
    id: "recycle",
    steps: PRODUCT_STEPS["recycle"],
    short: "Recycled pallets",
    title: "8-Recycled Wooden Pallets",
    summary: "Inspected and repaired recycled pallets, including heat-treated export-ready options.",
    image: { src: `${U}/2024/05/Recycle.webp`, alt: "Recycled wooden pallets", w: 1024, h: 1024 },
    readMore: "/recycled-wooden-pallets/",
    body: (
      <>
        <p>
          Recycled wooden pallets are a smart option for businesses that want to reduce costs and cut down on waste. Each pallet is inspected
          and repaired before being reused, making it a practical choice for many warehouse and shipping needs.
        </p>
        <p>
          These pallets are often more affordable than new pallets and may be available faster depending on inventory. Heat-treated recycled
          options are also available for businesses that need export-ready pallets. Our pallet recycling service helps keep usable wood in
          circulation while giving businesses a lower-cost pallet option.
        </p>
      </>
    ),
  },
  {
    id: "grade1",
    card: `${U}/2025/12/Grade-A-1.jpg`,
    cutout: `${U}/2025/09/Grade-A-final-output-e1757573773530.png`,
    sizes: { a: "48″", b: "40″", note: "Common size 48″ × 40″" },
    steps: PRODUCT_STEPS["grade1"],
    short: "Grade A recycled",
    title: "Grade A Recycled Wooden Pallet (#1)",
    level: 3,
    summary: "Grade A recycled pallets restored to near-new condition for food, pharmaceutical and retail use.",
    image: { src: `${U}/2025/09/Grade-A-final-output-e1757573773530.png`, alt: "Grade A recycled pallet restored for food and pharmaceutical industries.", w: 1440, h: 810 },
    readMore: "/grade-a-recycled-wooden-pallet-1/",
    body: (
      <p>
        Grade A recycled wooden pallets are restored to near-new condition. They usually have fewer marks, cleaner boards, and better overall
        appearance compared to lower-grade recycled pallets. These pallets are a good choice for food production, pharmaceuticals, retail, and
        other industries where appearance and cleanliness matter more. They offer a nice balance of quality, strength, and savings.
      </p>
    ),
  },
  {
    id: "grade2",
    card: `${U}/2025/12/Grade-B-1.jpg`,
    cutout: `${U}/2026/06/ChatGPT-Image-Jun-24-2026-11_18_17-AM.png`,
    sizes: { a: "48″", b: "40″", note: "Common size 48″ × 40″" },
    steps: PRODUCT_STEPS["grade2"],
    short: "Grade B recycled",
    title: "Grade B Recycled Wooden Pallet (#2)",
    level: 3,
    summary: "Grade B recycled pallets repaired for strength: a cost-effective choice when appearance matters less.",
    image: { src: `${U}/2026/06/ChatGPT-Image-Jun-24-2026-11_18_17-AM.png`, alt: "Grade B recycled wooden pallet", w: 1536, h: 1024 },
    readMore: "/grade-b-recycled-wooden-pallet-2/",
    body: (
      <p>
        Grade B recycled wooden pallets are repaired for strength and usability, but they may show more visible wear. They are still useful for
        many warehouse, logistics, and manufacturing applications. These pallets are a cost-effective option when appearance is not the main
        concern. For businesses focused on performance and budget, Grade B pallets are often a practical choice.
      </p>
    ),
  },
];

// Card row order, as on the original page; stringer and recycled pallets are described below the row
const ROW = ["twoway", "4way", "skid", "wing", "block", "custom", "Crates", "crib", "grade1", "grade2"];
const CAROUSEL = ROW.map((id) => PRODUCTS.find((p) => p.id === id)!).map((p) => ({ ...p, card: p.card!, cutout: p.cutout!, sizes: p.sizes! }));
const MORE = PRODUCTS.filter((p) => !ROW.includes(p.id));

const COMPARE = {
  cols: ["2-way", "4-way", "Block", "Wing", "Skid"],
  rows: [
    { label: "Forklift entry", cells: ["Front and back", "All four sides", "All four sides", "Front and back, or four sides when notched", "Front and back"] },
    { label: "Bottom deck", cells: ["Yes", "Yes", "Yes", "Yes (double-wing extends top and bottom)", "No"] },
    { label: "Best for", cells: ["Products moving in one direction", "Busy warehouses, fast handling", "Heavier loads and racking", "Wide or uneven loads", "Heavy machinery and equipment"] },
    { label: "Heat treated (ISPM-15)", cells: ["On request", "On request", "On request", "On request", "On request"] },
  ],
};

const GOOD_TO_KNOW = [
  {
    title: "Export ready (ISPM-15)",
    text: "We build with pre-heat-treated lumber from certified mills and apply the HT stamp after assembly, so pallets, skids and crates are ready for international shipping.",
    href: "/pallet-supplier-british-columbia/#heat",
    link: "How heat treatment works",
  },
  {
    title: "Recycled to save money",
    text: "Every recycled pallet is inspected and repaired before reuse. Grade A looks close to new; Grade B is a lower-cost choice when appearance matters less.",
    href: "/recycled-wooden-pallets/",
    link: "About recycled pallets",
  },
  {
    title: "Any size you need",
    text: "Common sizes include 48″ × 40″, 42″ × 42″ and 36″ × 36″. We build small pallets from 1′ × 2′ and large ones up to 8′ × 30′.",
    href: "/custom-pallets-made-to-your-load/",
    link: "Custom pallets made to your load",
  },
];

export default function ProductsPage() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Products", path: "/custom-pallets-british-columbia/" }];
  return (
    <>
      <PalletStory
        title="Our Products"
        withLoad
        stat={{ from: 0.7, label: "Sizes we build", value: "1′ × 2′ → 8′ × 30′" }}
        steps={[
          {
            from: 0,
            to: 0.26,
            left: (
              <>
                <h1>Custom Pallets in British Columbia</h1>
                <p>Strong, reliable pallets for shipping, storage and handling, built in Surrey and Langley.</p>
              </>
            ),
            right: <p>Pallets · Skids · Crates · Cribbing · Recycled pallets</p>,
          },
          {
            from: 0.3,
            to: 0.6,
            left: <h2>More than a few boards.</h2>,
            right: <p>A pallet looks simple. Behind it are the right lumber, the right size and careful assembly. 48″ × 40″ is just where it starts.</p>,
          },
          {
            from: 0.64,
            to: 1,
            left: (
              <>
                <h2>Built for your load.</h2>
                <p>We adjust the lumber, spacing, size and strength to match your products and the way you ship them.</p>
              </>
            ),
          },
        ]}
      />

      <section className={`section ${styles.block}`} id="products" aria-labelledby="choose-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Explore our Products</Eyebrow>
            <h2 id="choose-title" className={styles.h2}>Choose your pallet</h2>
            <p className={styles.sub}>
              Whether you move products locally or prepare shipments for export, we focus on strength, consistency and dependable
              performance. We serve businesses in Surrey, Vancouver, Langley, Richmond, Coquitlam and across British Columbia.
            </p>
          </header>
        </div>
        <ProductCarousel items={CAROUSEL} />
      </section>

      <section className={`section ${styles.block}`} aria-labelledby="more-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Also from Geo Pallet</Eyebrow>
            <h2 id="more-title" className={styles.h2}>Stringer and recycled pallets</h2>
          </header>
          <div className={styles.moreGrid}>
            {MORE.map((p) => (
              <article key={p.id} id={p.id} className={`${styles.moreItem} reveal`}>
                <h3 className={styles.moreTitle}>{p.title.replace(/^[\d.\- ]+/, "")}</h3>
                <div className={styles.moreBody}>{p.body}</div>
                {p.readMore ? (
                  <Link href={p.readMore} className={styles.more}>
                    Read more<span className="sr-only"> about {p.title.replace(/^[\d.\- ]+/, "")}</span> →
                  </Link>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className={`section ${styles.block}`} aria-labelledby="compare-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>At a glance</Eyebrow>
            <h2 id="compare-title" className={styles.h2}>Which pallet fits your job?</h2>
          </header>
          <div className={styles.tableWrap} tabIndex={0} aria-label="Pallet comparison table (scroll sideways on small screens)">
            <table className={styles.table}>
              <thead>
                <tr>
                  <td />
                  {COMPARE.cols.map((c) => (
                    <th key={c} scope="col">{c}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARE.rows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    {r.cells.map((c, i) => (
                      <td key={i}>{c}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className={`section ${styles.block}`} aria-labelledby="know-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Good to know</Eyebrow>
            <h2 id="know-title" className={styles.h2}>Before you order</h2>
          </header>
          <ul className={styles.know}>
            {GOOD_TO_KNOW.map((g, i) => (
              <li key={g.title} className="reveal">
                <span className={styles.no}>0{i + 1}</span>
                <h3>{g.title}</h3>
                <p>{g.text}</p>
                <Link href={g.href} className={styles.more}>{g.link} →</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.cta} aria-labelledby="cta-title">
        <div className="container">
          <h2 id="cta-title" className={styles.ctaTitle}>
            You have the load.
            <br />
            We have the pallet.
          </h2>
          <p className={styles.ctaSub}>Tell us the size, quantity and use, and we&apos;ll get back to you with a quote.</p>
          <Link href="/#form" className="btn">Get a Quote</Link>
        </div>
      </section>

      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "OfferCatalog",
            name: "Wooden pallets, skids, crates and cribbing",
            url: absoluteUrl("/custom-pallets-british-columbia/"),
            provider: { "@id": `${SITE_URL}/#business` },
            itemListElement: PRODUCTS.map((p) => ({
              "@type": "Offer",
              availability: "https://schema.org/InStock",
              areaServed: "British Columbia",
              itemOffered: {
                "@type": "Product",
                name: p.title.replace(/^[\d.\- ]+/, ""),
                description: p.summary,
                url: absoluteUrl(`/custom-pallets-british-columbia/#${p.id}`),
                ...(p.image ? { image: absoluteUrl(p.image.src) } : {}),
              },
            })),
          },
        ]}
      />
    </>
  );
}
