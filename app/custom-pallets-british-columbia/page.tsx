import Link from "next/link";
import { Eyebrow } from "@/components/Blocks";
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
  model?: string;
  sizes?: CarouselItem["sizes"];
  short: string;
  steps: Steps;
  title: string;
  level?: 2 | 3;
  body: React.ReactNode;
  image?: { src: string; alt: string; w: number; h: number };
  readMore?: string;
  order?: string;
  /** "Custom …" note at the end of the product text: the same product built to the customer's own size. */
  custom?: CarouselItem["custom"];
  /** Short description for Google's product list. */
  summary: string;
};

const ORDER = (v: string) => `/pallet-inquiry-forms/?selected=${v}`;

const PRODUCTS: Product[] = [
  {
    id: "custom",
    card: `${U}/2025/12/Custom-1.jpg`,
    model: "/models/custom-pallet.glb",
    sizes: { a: "Length: 2 ft to 30 ft", b: "Width: 1 ft to 8 ft", note: "From 1 × 2 ft up to 8 × 30 ft" },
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
    custom: { title: "Custom two-way pallets", text: "Besides the common 48 × 40 in size, we build two-way pallets to any size from 1 × 2 ft up to 8 × 30 ft. Tell us about your load and we adjust the length, width, board spacing and lumber, and can make them reversible or heat-treated for export (ISPM 15)." },
    card: `${U}/2025/12/2-IE-Way.jpg`,
    model: "/models/two-way-pallet.glb",
    sizes: { a: "48 in", b: "40 in", note: "Common size 48 × 40 in, or built to your size" },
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
    custom: { title: "Custom four-way pallets", text: "Besides the common 48 × 40 in size, we build four-way pallets to any size from 1 × 2 ft up to 8 × 30 ft, with the stringers notched for forklift entry from all four sides. We adjust the length, width, board spacing and lumber to your load, and heat-treat them for export on request (ISPM 15)." },
    card: `${U}/2025/12/4-Way-1.jpg`,
    model: "/models/four-way-pallet.glb",
    sizes: { a: "48 in", b: "40 in", note: "Common size 48 × 40 in, or built to your size" },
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
    custom: { title: "Custom block pallets", text: "Besides the common 48 × 40 in size, we build block pallets to any size from 1 × 2 ft up to 8 × 30 ft. We adjust the length, width, deck boards and lumber to your load and racking, and heat-treat them for export on request (ISPM 15)." },
    card: `${U}/2025/12/Blockh.jpg`,
    model: "/models/block-pallet.glb",
    sizes: { a: "48 in", b: "40 in", note: "Common size 48 × 40 in, or built to your size" },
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
    custom: { title: "Custom wing pallets", text: "Besides the common 48 × 40 in size, we build wing pallets to any size from 1 × 2 ft up to 8 × 30 ft. You choose single or double wing, how far the deck boards reach past the stringers, and notched stringers for four-way entry. Heat treatment for export on request (ISPM 15)." },
    card: `${U}/2025/12/Wing-1.jpg`,
    model: "/models/wing-pallet.glb",
    sizes: { a: "48 in", b: "40 in", note: "Common size 48 × 40 in, or built to your size" },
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
    custom: { title: "Custom wooden skids", text: "Skids are often made for one machine. Tell us your equipment’s footprint and weight, and we build the skid to that length and width, with stringers and deck boards to match. Heat treatment for export on request (ISPM 15)." },
    card: `${U}/2025/12/Skid-2.jpg`,
    model: "/models/wooden-skid.glb",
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
    custom: { title: "Custom wood cribbing", text: "Besides our regular cribbing, we cut cribbing timbers to the lengths and sizes your job needs, so you get the support height and footprint your equipment or structure calls for. Heat treatment on request (ISPM 15)." },
    card: `${U}/2025/12/Cribing-1.jpg`,
    model: "/models/wood-cribbing.glb",
    sizes: { a: "Length", b: "Width", c: "Height", note: "Timber sizes to suit your job" },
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
    custom: { title: "Custom wooden crates", text: "Besides our standard crates, we build custom crates to any length, width and height. We measure your product, then plan the base, walls and bracing around it. They are mostly used to protect heavy machinery, automation equipment and other high-value items, and are built from heat-treated, ISPM 15 compliant wood with the ISPM 15 mark for international shipping.", id: "customcrate" },
    card: `${U}/2025/12/Crate-1.jpg`,
    model: "/models/wooden-crate.glb",
    sizes: { a: "Length", b: "Width", c: "Height", note: "We measure length, width and height to fit your product" },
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
    custom: { title: "Need another size?", text: "Recycled pallets come in the sizes we have in stock, mostly 48 × 40 in. If your load needs a different size, we build a new custom pallet to any size from 1 × 2 ft up to 8 × 30 ft." },
    card: `${U}/2025/12/Grade-A-1.jpg`,
    model: "/models/grade-a-recycled-pallet.glb",
    sizes: { a: "48 in", b: "40 in", note: "Common size 48 × 40 in" },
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
    custom: { title: "Need another size?", text: "Recycled pallets come in the sizes we have in stock, mostly 48 × 40 in. If your load needs a different size, we build a new custom pallet to any size from 1 × 2 ft up to 8 × 30 ft." },
    card: `${U}/2025/12/Grade-B-1.jpg`,
    model: "/models/grade-b-recycled-pallet.glb",
    sizes: { a: "48 in", b: "40 in", note: "Common size 48 × 40 in" },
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

// Card row order, as on the original page (owner: no stringer or general recycled card)
const ROW = ["twoway", "4way", "skid", "wing", "block", "custom", "Crates", "crib", "grade1", "grade2"];
const CAROUSEL = ROW.map((id) => PRODUCTS.find((p) => p.id === id)!).map((p) => ({ ...p, card: p.card!, model: p.model!, sizes: p.sizes! }));

/** "At a glance": the facts a buyer or warehouse manager checks first, grouped like the Products menu. */
type GlanceRow = { id: string; name: string; size: string; entry: string; best: string; export: string };
const GLANCE: { group: string; rows: GlanceRow[] }[] = [
  {
    group: "Pallets",
    rows: [
      { id: "twoway", name: "2-way pallet", size: "48 × 40 in, or your size", entry: "2 sides (front and back)", best: "Products that move in one direction", export: "On request" },
      { id: "4way", name: "4-way pallet", size: "48 × 40 in, or your size", entry: "All 4 sides", best: "Busy warehouses and fast handling", export: "On request" },
      { id: "block", name: "Block pallet", size: "48 × 40 in, or your size", entry: "All 4 sides", best: "Heavier loads, racking, industrial shipping", export: "On request" },
      { id: "wing", name: "Wing pallet", size: "48 × 40 in, or your size", entry: "2 sides, or 4 when notched", best: "Wide or uneven loads", export: "On request" },
      { id: "skid", name: "Wooden skid", size: "Sized to your equipment", entry: "2 sides (no bottom deck)", best: "Heavy machinery and equipment", export: "On request" },
      { id: "custom", name: "Custom pallet", size: "1 × 2 ft up to 8 × 30 ft", entry: "2 or 4 sides, your choice", best: "Loads that don't fit standard sizes", export: "On request" },
      { id: "grade1", name: "Grade A recycled", size: "48 × 40 in", entry: "Depends on the pallet", best: "Food, pharmaceuticals, retail", export: "On request" },
      { id: "grade2", name: "Grade B recycled", size: "48 × 40 in", entry: "Depends on the pallet", best: "Warehouse and logistics on a budget", export: "On request" },
    ],
  },
  {
    group: "Cribbing",
    rows: [{ id: "crib", name: "Wood cribbing", size: "Timber sizes to suit your job", entry: "Not a pallet", best: "Lifting, rigging, machinery support", export: "On request" }],
  },
  {
    group: "Crates",
    rows: [
      { id: "Crates", name: "Wooden crate", size: "Standard sizes, or your product's L × W × H", entry: "Built to suit", best: "Bulky, fragile or high-value items, machinery", export: "Included" },
    ],
  },
];
const GLANCE_COLS = ["Common size", "Forklift entry", "Best for", "Heat treated (ISPM 15)"];

/** "Good to know": what managers ask before ordering, answered in full on the page (no links out). */
const FAQ: { q: string; a: string[] }[] = [
  {
    q: "Do my pallets need the ISPM 15 mark?",
    a: [
      "Shipping overseas: yes. Wood packaging must be heat-treated and carry the ISPM 15 mark.",
      "Canada to the continental U.S.: it can be exempt, but only when the pallet was made in Canada or the U.S. from Canadian or U.S. wood, and your shipping documents show it. CFIA may inspect.",
      "Not sure? Order heat-treated. We build from pre-heat-treated lumber from certified mills (core heated to at least 56 °C for 30 minutes) and apply the ISPM 15 mark after assembly.",
    ],
  },
  {
    q: "New or recycled: which should I choose?",
    a: [
      "New: built to your size and specification.",
      "Grade A recycled: restored to near-new, with clean boards and few marks. Suits food, pharmaceuticals and retail.",
      "Grade B recycled: repaired for strength, with more visible wear. The lowest-cost choice for warehouse, logistics and manufacturing.",
      "Every recycled pallet is inspected and repaired before reuse, is often available faster, and can be heat-treated for export.",
    ],
  },
  {
    q: "What sizes can you build?",
    a: [
      "Common pallet sizes: 48 × 40 in, 42 × 42 in and 36 × 36 in.",
      "Custom pallets from 1 × 2 ft up to 8 × 30 ft.",
      "Skids are sized to your equipment; crates are built to your product's length, width and height.",
    ],
  },
  {
    q: "What do you need for a quote?",
    a: [
      "Product type and size (for crates, your product's length, width and height).",
      "Quantity, and how often you need them.",
      "What goes on it, and whether you use forklifts or pallet jacks.",
      "Whether you need heat treatment (ISPM 15).",
      "Delivery location: we deliver across the Lower Mainland and to U.S. border areas in Washington.",
    ],
  },
];

export default function ProductsPage() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Products", path: "/custom-pallets-british-columbia/" }];
  return (
    <>
      <section className={`section ${styles.block}`} id="products" aria-labelledby="choose-title">
        <div className="container">
          <header className={styles.header}>
            <Eyebrow>Explore our Products</Eyebrow>
            <h1 id="choose-title" className={styles.h2}>Custom Pallets in British Columbia</h1>
            <p className={styles.sub}>
              Whether you move products locally or prepare shipments for export, we focus on strength, consistency and dependable
              performance. We serve businesses in Surrey, Vancouver, Langley, Richmond, Coquitlam and across British Columbia.
            </p>
          </header>
        </div>
        <ProductCarousel items={CAROUSEL} />
      </section>

      <section className={`section ${styles.block}`} aria-labelledby="compare-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>At a glance</Eyebrow>
            <h2 id="compare-title" className={styles.h2}>Which product fits your job?</h2>
          </header>
          <div className={styles.tableWrap}>
            <table className={styles.spec}>
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  {GLANCE_COLS.map((c) => (
                    <th key={c} scope="col">{c}</th>
                  ))}
                </tr>
              </thead>
              {GLANCE.map((g) => (
                <tbody key={g.group}>
                  <tr className={styles.specGroup}>
                    <th scope="rowgroup" colSpan={5}>{g.group}</th>
                  </tr>
                  {g.rows.map((r) => (
                    <tr key={r.id}>
                      <th scope="row">
                        <a href={`#${r.id}`}>{r.name}</a>
                      </th>
                      <td data-label={GLANCE_COLS[0]}>{r.size}</td>
                      <td data-label={GLANCE_COLS[1]}>{r.entry}</td>
                      <td data-label={GLANCE_COLS[2]}>{r.best}</td>
                      <td data-label={GLANCE_COLS[3]}>{r.export}</td>
                    </tr>
                  ))}
                </tbody>
              ))}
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
          <dl className={styles.faq}>
            {FAQ.map((f, i) => (
              <div key={f.q} className={`${styles.faqRow} reveal`}>
                <dt>
                  <span className={styles.no}>0{i + 1}</span>
                  {f.q}
                </dt>
                <dd>
                  <ul>
                    {f.a.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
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
            "@type": "FAQPage",
            mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a.join(" ") } })),
          },
          {
            "@context": "https://schema.org",
            "@type": "OfferCatalog",
            name: "Wooden pallets, skids, crates and cribbing",
            url: absoluteUrl("/custom-pallets-british-columbia/"),
            provider: { "@id": `${SITE_URL}/#business` },
            itemListElement: CAROUSEL.map((p) => ({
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
