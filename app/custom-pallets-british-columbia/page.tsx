import Link from "next/link";
import { Eyebrow, Members } from "@/components/shared/Blocks";
import WoodPicker from "@/components/products/WoodPicker";
import ProductCarousel, { type CarouselItem } from "@/components/products/ProductCarousel";
import JsonLd from "@/components/shared/JsonLd";
import { PRODUCT_STEPS, type Steps } from "@/content/data/product-steps";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { BUSINESS, COMPANY, SITE_URL, absoluteUrl } from "@/lib/site";
import { Flame, Layers, Ruler, Wind } from "lucide-react";
import styles from "./products.module.css";

export const metadata = pageMetadata({
  title: "Custom Pallets in British Columbia | Built for Your Load",
  description:
    "Custom pallets in British Columbia: Geo Pallet builds durable wooden pallets to your exact size, load and shipping needs at our Surrey and Langley yards.",
  path: "/custom-pallets-british-columbia/",
  image: "/wp-content/uploads/2026/02/custom-pallet-frame-3d.png",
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
/** Products without a detailed form: the short quote form on the homepage, with the product already chosen. */
const QUOTE = (v: string) => `/?pallet=${encodeURIComponent(v)}#form`;

/** Cribbing and crates keep their own "custom" note. The pallet note used to repeat under every pallet; it is now one
 *  "Need a custom size?" box under the product row (owner, 2026-12-09). */
const CUSTOM_CRIB = {
  title: "Custom cribbing",
  text: "Besides our regular cribbing, we cut cribbing timbers to the lengths and sizes your job needs, with heat treatment on request (ISPM 15).",
};
const CUSTOM_CRATE = {
  title: "Custom crate",
  text: "Besides our standard crates, we build custom crates to any length, width and height. We measure your product, then plan the base, walls and bracing around it. They are built from heat-treated, ISPM 15 compliant wood with the ISPM 15 mark for international shipping.",
};

const PRODUCTS: Product[] = [
  {
    id: "custom",
    order: QUOTE("Custom"),
    card: `/wp-content/uploads/2025/12/custom-wooden-pallet-geo-pallet.jpg`,
    model: "/models/custom-pallet.glb",
    sizes: { a: "Length: 2 ft to 30 ft", b: "Width: 1 ft to 8 ft", note: "From 1 × 2 ft up to 8 × 30 ft" },
    steps: PRODUCT_STEPS["custom"],
    short: "Custom pallets",
    title: "1. Custom Pallets for Every Industry",
    summary: "Custom wooden pallets in any size, from 1 × 2 ft up to 8 × 30 ft, including heat-treated export pallets with the ISPM 15 mark.",
    image: { src: `/wp-content/uploads/2026/02/custom-pallet-frame-3d.png`, alt: "Custom wooden pallet", w: 2560, h: 1280 },
    readMore: "/custom-pallets-made-to-your-load/",
    body: (
      <>
        <p>
          Our custom pallets are built for products that don’t fit standard sizes or need extra support during storage and transport. We
          manufacture custom wooden pallets for manufacturing, agriculture, logistics, construction, retail, food production, and export
          shipping.
        </p>
        <p>Common sizes include 48” x 40”, 42” x 42” and 36” x 36”, and we build any size in between:</p>
        <ul className={styles.ticks}>
          <li>Large wooden pallets up to 8 × 30 ft</li>
          <li>Small wooden pallets as compact as 1 × 2 ft</li>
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
    card: `/wp-content/uploads/2025/12/2-way-stringer-pallet-geo-pallet.jpg`,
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
    card: `/wp-content/uploads/2025/12/4-way-stringer-pallet-geo-pallet.jpg`,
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
    card: `/wp-content/uploads/2025/12/block-pallet-geo-pallet.jpg`,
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
    card: `/wp-content/uploads/2025/12/wing-pallet-geo-pallet.jpg`,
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
    card: `/wp-content/uploads/2025/12/wooden-skid-geo-pallet.jpg`,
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
    custom: CUSTOM_CRIB,
    card: `/wp-content/uploads/2025/12/wood-cribbing-geo-pallet.jpg`,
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
    order: QUOTE("Crate"),
    custom: CUSTOM_CRATE,
    card: `/wp-content/uploads/2025/12/wooden-crate-geo-pallet.jpg`,
    model: "/models/wooden-crate.glb",
    sizes: { a: "Length", b: "Width", c: "Height", note: "We measure length, width and height to fit your product" },
    steps: PRODUCT_STEPS["Crates"],
    short: "Crates & boxes",
    title: "7. Wooden Crates & Boxes",
    summary: "Heat-treated ISPM 15 wooden crates and boxes for bulky, fragile or high-value shipments.",
    image: { src: `${U}/2025/02/Crate-PAllet.png`, alt: "Wooden Crates", w: 2000, h: 1000 },
    readMore: "/wooden-crates-boxes/",
    body: (
      <p>
        Our wooden crates and boxes are built for businesses that need extra product protection during shipping. They are especially useful
        for bulky, fragile, or high-value items that need more coverage than a regular pallet can provide. We build crates and boxes using
        heat-treated, ISPM 15 compliant wood, making them suitable for international shipping. These packaging solutions help protect products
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
    order: QUOTE("Grade A recycled"),
    card: `/wp-content/uploads/2025/12/grade-a-recycled-pallet-geo-pallet.jpg`,
    model: "/models/grade-a-recycled-pallet.glb",
    sizes: { a: "48 in", b: "40 in", note: "Common size 48 × 40 in" },
    steps: PRODUCT_STEPS["grade1"],
    short: "Grade A recycled",
    title: "Grade A Recycled Wooden Pallet (#1)",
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
    order: QUOTE("Grade B recycled"),
    card: `/wp-content/uploads/2025/12/grade-b-recycled-pallet-geo-pallet.jpg`,
    model: "/models/grade-b-recycled-pallet.glb",
    sizes: { a: "48 in", b: "40 in", note: "Common size 48 × 40 in" },
    steps: PRODUCT_STEPS["grade2"],
    short: "Grade B recycled",
    title: "Grade B Recycled Wooden Pallet (#2)",
    summary: "Grade B recycled pallets repaired for strength: a cost-effective choice when appearance matters less.",
    image: { src: `/wp-content/uploads/2025/12/grade-b-recycled-pallet-geo-pallet.jpg`, alt: "Grade B recycled wooden pallet", w: 1280, h: 1814 },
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


/** "At a glance": the facts a buyer or warehouse manager checks first, grouped like the Products menu. */
/** Quick facts shown in each opened product's card, grouped like the Products menu. Only facts the site
 *  already states (no load ratings). */
type FactRow = { id: string; name: string; size: string; entry: string; best: string; export: string; lead?: string };
const GLANCE: { group: string; rows: FactRow[] }[] = [
  {
    group: "Pallets",
    rows: [
      { id: "twoway", name: "2-way pallet", size: "48 × 40 in or custom", entry: "2 sides", best: "One-direction product flow", export: "On request", lead: "New customers: 5 business days · regular customers: 1–2 business days in stock, 1–2 weeks custom" },
      { id: "4way", name: "4-way pallet", size: "48 × 40 in or custom", entry: "4 sides", best: "Busy warehouses", export: "On request", lead: "New customers: 5 business days · regular customers: 1–2 business days in stock, 1–2 weeks custom" },
      { id: "block", name: "Block pallet", size: "48 × 40 in or custom", entry: "4 sides", best: "Heavy loads and racking", export: "On request", lead: "New customers: 5 business days · regular customers: 1–2 business days in stock, 1–2 weeks custom" },
      { id: "wing", name: "Wing pallet", size: "48 × 40 in or custom", entry: "2 sides, 4 if notched", best: "Wide or uneven loads", export: "On request", lead: "New customers: 5 business days · regular customers: 1–2 business days in stock, 1–2 weeks custom" },
      { id: "skid", name: "Wooden skid", size: "Sized to your equipment", entry: "2 sides", best: "Heavy machinery", export: "On request", lead: "New customers: 5 business days · regular customers: 1–2 business days in stock, 1–2 weeks custom" },
      { id: "custom", name: "Custom pallet", size: `${COMPANY.smallestCustomSize} to ${COMPANY.largestCustomSize}`, entry: "2 or 4 sides", best: "Non-standard loads", export: "On request", lead: "New customers: 5 business days · regular customers: about 1–2 weeks" },
      { id: "grade1", name: "Grade A recycled", size: "48 × 40 in", entry: "Varies", best: "Food, pharma, retail", export: "On request", lead: "New customers: 5 business days · regular customers: 1–2 business days" },
      { id: "grade2", name: "Grade B recycled", size: "48 × 40 in", entry: "Varies", best: "Warehouses on a budget", export: "On request", lead: "New customers: 5 business days · regular customers: 1–2 business days" },
    ],
  },
  {
    group: "Cribbing",
    rows: [{ id: "crib", name: "Wood cribbing", size: "Timbers sized to your job", entry: "Not a pallet", best: "Lifting, rigging, machinery support", export: "On request", lead: "Cut to order: about 1–2 weeks" }],
  },
  {
    group: "Crates",
    rows: [{ id: "Crates", name: "Wooden crate", size: "Standard or your L × W × H", entry: "Built to suit", best: "Fragile or high-value items, machinery", export: "Included", lead: "Built to order: about 1–2 weeks" }],
  },
];

const FACTS = new Map(GLANCE.flatMap((g) => g.rows).map((r) => [r.id, { size: r.size, entry: r.entry, best: r.best, export: r.export, lead: r.lead }]));
/** Each product's buyer's guide in the blog. */
const GUIDES: Record<string, string> = {
  twoway: "/2-way-pallets/",
  "4way": "/4-way-pallets/",
  skid: "/wooden-skids/",
  wing: "/wing-pallets/",
  block: "/block-pallets/",
  custom: "/custom-pallets-made-to-your-load/",
  Crates: "/wooden-crates-boxes/",
  crib: "/wood-cribbing/",
  grade1: "/grade-a-recycled-wooden-pallet-1/",
  grade2: "/grade-b-recycled-wooden-pallet-2/",
};
const CAROUSEL = ROW.map((id) => PRODUCTS.find((p) => p.id === id)!).map((p) => ({ ...p, card: p.card!, model: p.model!, sizes: p.sizes!, facts: FACTS.get(p.id), guide: GUIDES[p.id] }));

/** "Our wood": the wood types we build with (owner's answers, 2026-11-30). Boards for the picker are made from the
 *  owner's catalog photos (SPF, Hem-Fir, Hardwood; Douglas fir from the grain photo) by scripts/make-wood-boards.mjs. */
const WOODS = [
  { name: "SPF", use: "Spruce-pine-fir. Light and strong, for everyday pallets", board: "spf" },
  { name: "Hem-Fir", use: "Hemlock-fir. Stiffer, for heavier loads", board: "hem-fir" },
  { name: "Douglas fir", use: "Very strong, for heavy-duty pallets, skids and cribbing", board: "douglas-fir" },
  { name: "Hardwood", use: "Dense, for the heaviest loads and cribbing", board: "hardwood" },
];
const LUMBER = [
  { name: "Mill Run", text: "Ungraded boards, the lowest cost", icon: Layers },
  { name: "Standard graded", text: "Even size, fewer knots", icon: Ruler },
  { name: "Kiln-dried", text: "Dried by our mill suppliers", icon: Wind },
  // our real mark sits inside this line (owner, 2026-12-13: the separate line under the list looked out of place)
  { name: "Heat-treated", text: `For export, with our ISPM 15 mark ${COMPANY.cfiaNumber} HT · ${COMPANY.htAgency} (CFIA program)`, icon: Flame },
];

/** Lumber grades (owner, 2026-12-18): the four grades from Geo Pallet's own 2027 calendar ("Lumber" page: #2 Better, #3
 *  Utility, Economy and Expendable), best first. Limits are the Canadian NLGA grading rules (paras 122d, 122e, 124c) worked
 *  out for a 2 × 4 board. Expendable is not an NLGA grade: no official limits, so none are invented. */
type GradeCell = { pct?: number; value: string; note?: string };
const GRADE_NAMES = [
  { name: "#2 & Better", tag: "Strongest grade" },
  { name: "#3 / Utility", tag: "Wood packaging" },
  { name: "Economy", tag: "Last usable grade" },
  { name: "Expendable", tag: "Lowest cost" },
];
/** Shown like Apple's "compare models": one row per defect, a big number and a gold bar for how much each grade allows. */
const GRADE_ROWS: { label: string; cells: GradeCell[] }[] = [
  {
    label: "Knots",
    cells: [
      { pct: 36, value: "36%", note: "of the width at the edge, 57% in the middle" },
      { pct: 71, value: "71%", note: "of the width" },
      { pct: 75, value: "75%", note: "of the cross section, holes too" },
      { value: "—", note: "No set limit" },
    ],
  },
  {
    label: "Bark (wane)",
    cells: [
      { pct: 33, value: "33%", note: "of the thickness and width" },
      { pct: 50, value: "50%", note: "of the thickness and width" },
      { pct: 75, value: "75%", note: "of the width" },
      { value: "—", note: "No set limit" },
    ],
  },
  {
    label: "Splits",
    cells: [
      { value: "1½×", note: "the board width" },
      { pct: 17, value: "17%", note: "of the length" },
      { pct: 33, value: "33%", note: "of the length" },
      { value: "—", note: "No set limit" },
    ],
  },
  {
    label: "Decay and fungus",
    cells: [
      { pct: 0, value: "0%", note: "only tiny spots" },
      { pct: 33, value: "33%", note: "of the cross section" },
      { pct: 75, value: "75%", note: "of the cross section" },
      { value: "—", note: "No set limit" },
    ],
  },
  {
    label: "Stain",
    cells: [
      { value: "Light", note: "stained sapwood only" },
      { value: "Any", note: "not limited" },
      { value: "Any", note: "not limited" },
      { value: "Any", note: "not limited" },
    ],
  },
];

const TEXTURES = `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/textures/`;

export default function ProductsPage() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Products", path: "/custom-pallets-british-columbia/" }];
  return (
    <>
      <section className={`section ${styles.block} ${styles.pageTop}`} id="products" aria-labelledby="choose-title">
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
        {/* One "Need a custom size?" box for every pallet (owner, 2026-12-09; it used to repeat under each product) */}
        <div className="container">
          <div className={styles.customBox}>
            <div>
              <h2 className={styles.customBoxTitle}>Need a custom size?</h2>
              <p>
                We build custom pallets to any size from {COMPANY.smallestCustomSize} up to {COMPANY.largestCustomSize}, with the
                length, width, board spacing and lumber chosen for your load, and heat-treated for export on request (ISPM 15).
              </p>
            </div>
            <Link href="/custom-pallets-british-columbia/#custom" className={styles.customBoxLink}>
              See custom pallets →
            </Link>
          </div>
        </div>
      </section>

      {/* Our wood (2026-12-18, owner asked for an Apple-style section): wood picker like Apple's "pick your colour", then one
          bold sentence and the four kinds of lumber in one strip with thin gold dividers. Outlined, no grey boxes. */}
      <section className={`section ${styles.woodSection}`} aria-labelledby="wood-title">
        <div className="container">
          <header className={`${styles.woodHead} reveal`}>
            <Eyebrow>Our wood</Eyebrow>
            <h2 id="wood-title" className={styles.h2}>The wood we build with</h2>
            <p className={styles.woodLead}>Chosen for your load, your budget and where your pallets are going.</p>
          </header>

          <WoodPicker woods={WOODS.map((w) => ({ name: w.name, use: w.use, board: `${TEXTURES}board-${w.board}.jpg` }))} />

          <p className={`${styles.lumberStatement} reveal`}>
            <strong>Four kinds of lumber.</strong> <span>From low-cost Mill Run to heat-treated wood for export.</span>
          </p>
          <ul className={styles.lumberStrip}>
            {LUMBER.map(({ name, text, icon: I }) => (
              <li key={name} className="reveal">
                <I className={styles.lumberIcon} strokeWidth={1.5} aria-hidden="true" />
                <strong>{name}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ul>

          <p className={`${styles.lumberStatement} reveal`}>
            <strong>Lumber grades.</strong>
          </p>
          <div className={`${styles.compare} reveal`} role="table" aria-label="Lumber grades: the most each grade allows">
            <div className={styles.compareHead} role="row">
              {GRADE_NAMES.map((g) => (
                <div key={g.name} role="columnheader">
                  <span className={styles.compareTag}>{g.tag}</span>
                  <strong className={styles.compareName}>{g.name}</strong>
                </div>
              ))}
            </div>
            {GRADE_ROWS.map((row) => (
              <div key={row.label} className={styles.compareGroup} role="rowgroup">
                <p className={styles.compareLabel} role="row">
                  <span role="rowheader">{row.label}</span>
                </p>
                <div className={styles.compareRow} role="row">
                  {row.cells.map((c, i) => (
                    <div key={i} className={styles.compareCell} role="cell">
                      <span className={styles.compareGrade}>{GRADE_NAMES[i].name}</span>
                      <strong className={styles.compareValue}>{c.value}</strong>
                      {c.pct !== undefined && (
                        <span className={styles.compareBar} aria-hidden="true">
                          <span style={{ width: `${Math.max(c.pct, 1.5)}%` }} />
                        </span>
                      )}
                      {c.note && <span className={styles.compareNote}>{c.note}</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className={styles.gradeNote}>The most each grade allows, from the Canadian NLGA grading rules, for a 2 × 4 board.</p>
        </div>
      </section>

      <Members title="Industry Association Memberships" centered />

      {/* closing call to action as a contact strip, no photo (owner's pick C, 2026-11-30) */}
      <section className={`section ${styles.ctaBlock}`} aria-labelledby="cta-title">
        <div className="container">
          <div className={styles.ctaStrip}>
            <div>
              <h2 id="cta-title" className={styles.ctaTitle}>
                You have the load. <span>We have the pallet.</span>
              </h2>
              <p className={styles.ctaSub}>Tell us the size, quantity and use, and we&apos;ll get back to you with a quote.</p>
            </div>
            <div className={styles.ctaActions}>
              <Link href="/#form" className="btn">Get a Quote</Link>
              <a href={`tel:${BUSINESS.phones[0].tel}`} className={styles.ctaCall}>
                {BUSINESS.phones[0].label}
              </a>
            </div>
          </div>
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
