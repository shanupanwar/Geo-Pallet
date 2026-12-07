import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, HeartHandshake, ShieldCheck, Sprout, Star } from "lucide-react";
import { Eyebrow } from "@/components/Blocks";
import Icon from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import LiteYouTube from "@/components/LiteYouTube";
import { GOOGLE_PROFILES, googleLinks } from "@/content/data/testimonials";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { BUSINESS, absoluteUrl } from "@/lib/site";
import styles from "./about.module.css";

export const metadata = pageMetadata({
  title: "About Geo Pallet Ltd. | Wooden Pallet Company in BC Since 2007",
  description:
    "Geo Pallet Ltd. has built wooden pallets in British Columbia since 2007, from yards in Surrey and Langley. Our story, our values and what we build.",
  path: "/about/",
  image: "/wp-content/uploads/2026/12/wooden-pallet-stacks-ready-geo-pallet-yard.jpeg",
  imageAlt: "Tall stacks of new wooden pallets in the Geo Pallet yard",
});

/*
 * About page in the style of toggl.com/about-us (owner's pick A, 2026-12-07): short words, lots of real photos,
 * badges, a slim number row and value tiles. Dark and gold. Real facts only; no owners' drawing.
 */

/** Our story: the original text, word for word (owner, 2026-12-07); each chapter has a photo that fits it. */
const STORY = [
  {
    mark: "The Need",
    title: "Why Geo Pallet Began",
    lead: "Built to Meet a Need in B.C.",
    image: "/wp-content/uploads/2026/12/geo-pallet-truck-loaded-with-pallets.jpeg",
    imageAlt: "Geo Pallet truck loaded with wooden pallets for delivery in British Columbia",
    body: (
      <p>
        Geo Pallet Ltd. was created to solve a common challenge across British Columbia: businesses needed strong, reliable, custom
        wooden pallets delivered on time and built with consistent quality.
      </p>
    ),
  },
  {
    mark: "2007",
    title: "Founding of Geo Pallet Ltd. (2007)",
    lead: "Founded by Industry Leaders",
    image: "/wp-content/uploads/2026/03/pallet-repair-worker-nail-gun.jpeg",
    imageAlt: "Geo Pallet worker building a wooden pallet with a nail gun",
    body: (
      <>
        <p>
          Geo Pallet Ltd. was established in 2007 by <strong>Arshad Latif</strong> and <strong>Muhammed Ezaz Qazi,</strong> combining
          extensive hands-on experience in pallet manufacturing.
        </p>
        <p>
          <strong>Mr. Latif</strong> previously owned a well-known pallet making company in British Columbia. Together they built Geo
          Pallet with a focus on quality, dependability, and long-term customer trust.
        </p>
      </>
    ),
  },
  {
    mark: "Growth",
    title: "Building the Foundation",
    lead: "How We Built Trust and Strengthened Operations",
    image: "/wp-content/uploads/2026/12/forklift-loading-pallets-into-trailer.jpeg",
    imageAlt: "Forklift loading Geo Pallet pallets into a trailer for a customer",
    body: (
      <>
        <p>With years of experience behind them, the founders grew Geo Pallet through:</p>
        <ul>
          <li>Hands-on operations and strong shop-floor discipline</li>
          <li>Long-term relationships with customers and suppliers</li>
          <li>Continuous improvements in production, quality control, and delivery planning</li>
        </ul>
      </>
    ),
  },
  {
    mark: "Today",
    title: "Inheritance and Active Involvement",
    lead: "Continuing the Legacy Leading Today",
    image: "/wp-content/uploads/2026/11/geo-pallet-langley-facility.jpeg",
    imageAlt: "Geo Pallet Ltd. building with its sign and new pallets in front",
    body: (
      <>
        <p>
          Hammadullah Qazi and Omar Arshad inherited both the company and the industry expertise behind it. Today, they are actively
          involved in:
        </p>
        <ul>
          <li>Company direction and strategic decisions</li>
          <li>Daily management and operational oversight</li>
          <li>Maintaining high standards across B.C. facilities</li>
        </ul>
      </>
    ),
  },
  {
    mark: "Our Answer",
    title: "The Gaps We Solved",
    lead: "From Industry Gaps to Engineered Solutions",
    image: "/wp-content/uploads/2026/11/custom-pallets-sized-stack-surrey.jpeg",
    imageAlt: "Stack of custom-size wooden pallets marked with their sizes at Geo Pallet in Surrey",
    body: (
      <>
        <p>Geo Pallet was built to fix the everyday problems businesses faced with pallets:</p>
        <ul>
          <li>Inconsistent pallet quality</li>
          <li>Unreliable timelines and late deliveries</li>
          <li>Limited custom pallet solutions</li>
          <li>Weak customer support and slow responses</li>
        </ul>
        <p>
          Our answer: engineered product development, automation, better waste control, and smart manufacturing.
        </p>
      </>
    ),
  },
];


const NUMBERS = [
  { value: "3,000", label: "pallets a day across our yards" },
  { value: "1,200+", label: "a day on our automated nailing line" },
  { value: "8 × 30 ft", label: "our largest custom pallet size" },
  { value: "250+", label: "business customers" },
];

const VALUES = [
  { icon: ShieldCheck, name: "Trust", text: "In the strength of the Canadian pallet industry and in every pallet we ship." },
  { icon: HeartHandshake, name: "Kindness", text: "Giving back to the community we work in." },
  { icon: Sprout, name: "Confidence", text: "In a greener, more responsible future for our industry." },
  { icon: BadgeCheck, name: "Quality", text: "Pallets are checked throughout production, not just at the end." },
];

const LOGO_PARTS = [
  { title: "The Maple Leaf", text: "Our Canadian roots and the care we put into our work." },
  { title: "The Upward Graph", text: "The steady growth of our company and our customers." },
  { title: "The Three Sisters Mountains", text: "The values we stand by: trust, kindness, and confidence." },
];

const MEMBERS = [
  { name: "Canadian Wood Pallet & Container Association", logo: "/wp-content/uploads/2024/05/cwpca-member-logo.png", w: 115, h: 121, url: "https://www.canadianpallets.com" },
  { name: "National Wooden Pallet & Container Association", logo: "/wp-content/uploads/2025/12/nwpca-member-logo.webp", w: 600, h: 132, url: "https://www.palletcentral.com/page/AboutPalletDesign" },
];

export default function AboutPage() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "About", path: "/about/" }];
  return (
    <>
      {/* 1. Big headline beside one strong photo */}
      <section className={styles.top} aria-labelledby="about-title">
        <div className={`container ${styles.topGrid}`}>
          <div className={styles.topText}>
            <Eyebrow>About Geo Pallet</Eyebrow>
            <h1 id="about-title" className={styles.topTitle}>
              Wooden pallets, built in British Columbia <span>since 2007.</span>
            </h1>
            <p className={styles.topLead}>
              From our yards in Surrey and Langley we build new, custom and heat-treated pallets for businesses across the Lower Mainland.
            </p>
          </div>
          <div className={styles.topPhoto}>
            <Image
              src="/wp-content/uploads/2026/12/wooden-pallet-stacks-ready-geo-pallet-yard.jpeg"
              alt="Tall stacks of new wooden pallets in the Geo Pallet yard"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 640px"
            />
          </div>
        </div>
      </section>

      {/* 2. Badges: Google ratings and association memberships */}
      <section className={styles.badges} aria-label="Ratings and memberships">
        <ul className="container">
          {(["Surrey", "Langley"] as const).map((loc) => (
            <li key={loc}>
              <a href={googleLinks(loc).reviews} target="_blank" rel="noopener" className={styles.badge}>
                <span className={styles.stars} aria-hidden="true">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} fill="currentColor" strokeWidth={0} />
                  ))}
                </span>
                <strong>{GOOGLE_PROFILES[loc].rating.toFixed(1)}</strong>
                <span>Google rating · {loc}</span>
              </a>
            </li>
          ))}
          {MEMBERS.map((m) => (
            <li key={m.name}>
              <a href={m.url} target="_blank" rel="noopener" className={styles.badge}>
                <span className={styles.memberLogo}>
                  <Image src={m.logo} alt={`${m.name} logo`} width={m.w} height={m.h} />
                </span>
                <span>Member</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Our story: the original five chapters, photo and text side by side, alternating */}
      <section className={styles.block} id="story" aria-labelledby="story-title">
        <div className="container">
          <Eyebrow>Our Story</Eyebrow>
          <h2 id="story-title" className={styles.h2}>Built in British Columbia Since 2007</h2>
          <ol className={styles.chapters}>
            {STORY.map((c, i) => (
              <li key={c.title} className="reveal">
                <div className={styles.chapterPhoto}>
                  <Image src={c.image} alt={c.imageAlt} fill sizes="(max-width: 1024px) 100vw, 560px" />
                </div>
                <div className={styles.chapterText}>
                  <span className={styles.mark}>
                    {String(i + 1).padStart(2, "0")} · {c.mark}
                  </span>
                  <h3 className={styles.chapterTitle}>{c.title}</h3>
                  <p className={styles.chapterLead}>{c.lead}</p>
                  {c.body}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 4. One slim row of numbers, no tiles (owner, 2026-12-07) */}
      <section className={styles.numbersBlock} aria-label="Geo Pallet in numbers">
        <ul className={`container ${styles.numbers}`}>
          {NUMBERS.map((n) => (
            <li key={n.label}>
              <strong>{n.value}</strong>
              <span>{n.label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 5. Values as staggered tiles */}
      <section className={styles.block} id="values" aria-labelledby="values-title">
        <div className="container">
          <Eyebrow>What we stand for</Eyebrow>
          <h2 id="values-title" className={styles.h2}>Our values</h2>
          <ul className={styles.values}>
            {VALUES.map((v) => (
              <li key={v.name} className="reveal">
                <v.icon strokeWidth={1.5} aria-hidden="true" />
                <strong>{v.name}</strong>
                <p>{v.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. Logo: video and the three parts side by side (one section, owner) */}
      <section className={styles.block} id="logo" aria-labelledby="logo-title">
        <div className="container">
          <Eyebrow>Our Logo</Eyebrow>
          <h2 id="logo-title" className={styles.h2}>The story behind our logo</h2>
          <div className={styles.logoGrid}>
            <LiteYouTube id="dc6iyPsnslM" title="The story behind the Geo Pallet logo" className={styles.video} />
            <div className={styles.logoSide}>
              <ol className={styles.logoParts}>
                {LOGO_PARTS.map((l, i) => (
                  <li key={l.title}>
                    <span className={styles.no} aria-hidden="true">0{i + 1}</span>
                    <div>
                      <h3 className={styles.itemTitle}>{l.title}</h3>
                      <p className={styles.itemText}>{l.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <Link href="/geo-pallet-logo/" className={styles.textLink}>
                Read the full logo story <Icon name="arrowRight" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 7. One action */}
      <section className={styles.cta} aria-labelledby="cta-title">
        <div className={`container ${styles.ctaInner}`}>
          <h2 id="cta-title" className={styles.ctaTitle}>
            Need pallets? <span>Tell us your size and quantity.</span>
          </h2>
          <div className={styles.ctaActions}>
            <Link href="/#form" className="btn">Get a Quote</Link>
            <a href={`tel:${BUSINESS.phones[0].tel}`} className={styles.ctaPhone}>
              <Icon name="phone" /> {BUSINESS.phones[0].label}
            </a>
          </div>
        </div>
      </section>

      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "AboutPage",
            url: absoluteUrl("/about/"),
            name: "About Geo Pallet Ltd.",
            about: { "@id": `${absoluteUrl("/").replace(/\/$/, "")}/#business` },
            mainEntity: {
              "@type": "Organization",
              name: BUSINESS.name,
              foundingDate: "2007",
              founders: [{ "@type": "Person", name: "Arshad Latif" }, { "@type": "Person", name: "Muhammed Ezaz Qazi" }],
            },
          },
        ]}
      />
    </>
  );
}
