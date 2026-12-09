import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, HeartHandshake, ShieldCheck, Sprout, Star } from "lucide-react";
import { Eyebrow } from "@/components/Blocks";
import Icon from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import LiteYouTube from "@/components/LiteYouTube";
import StoryScroller, { type StoryChapter } from "@/components/StoryScroller";
import { GOOGLE_PROFILES, googleLinks } from "@/content/data/testimonials";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { BUSINESS, COMPANY, absoluteUrl, fmt } from "@/lib/site";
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
const STORY: StoryChapter[] = [
  {
    mark: "Why We Started",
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
    mark: "Founded in 2007",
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
    mark: "How We Grew",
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
    mark: "Our Leadership Today",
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
    mark: "What We Solve",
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
  { value: fmt(COMPANY.dailyCapacity), label: "pallets a day across our yards" },
  { value: `${fmt(COMPANY.automatedLineCapacity)}+`, label: "a day on our automated nailing line" },
  { value: COMPANY.largestCustomSize, label: "our largest custom pallet size" },
  { value: `${COMPANY.businessCustomers}+`, label: "business customers" },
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

      {/* 3. Our story: the original five chapters, changing on scroll in one compact screen (owner, 2026-12-07) */}
      <section id="story" aria-label="Our story">
        <StoryScroller chapters={STORY} heading={<Eyebrow>Our Story</Eyebrow>} />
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

      {/* 5. Logo (above the values, owner 2026-12-07): video and the three parts side by side (one section, owner) */}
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
              <div className={styles.logoLinks}>
                <Link href="/geo-pallet-logo/" className={styles.textLink}>
                  Read the full logo story <Icon name="arrowRight" />
                </Link>
                {/* Plain link that always opens the video on YouTube (owner, 2026-12-08), even where a browser blocks the
                    buttons inside the video window */}
                <a href="https://www.youtube.com/watch?v=dc6iyPsnslM" target="_blank" rel="noopener" className={styles.textLink}>
                  Watch on YouTube <Icon name="youtube" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Values as staggered tiles */}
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

      {/* 7. One action */}
      <section className={styles.cta} aria-labelledby="cta-title">
        <div className={`container ${styles.ctaInner}`}>
          <h2 id="cta-title" className={styles.ctaTitle}>
            Need pallets? <span>Tell us your pallet size and quantity.</span>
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
