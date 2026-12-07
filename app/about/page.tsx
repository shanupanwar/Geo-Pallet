import Image from "next/image";
import Link from "next/link";
import { Eyebrow, Members } from "@/components/Blocks";
import Icon from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import LiteYouTube from "@/components/LiteYouTube";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { BUSINESS, absoluteUrl } from "@/lib/site";
import styles from "./about.module.css";

export const metadata = pageMetadata({
  title: "About Geo Pallet Ltd. | Wooden Pallet Company in BC Since 2007",
  description:
    "Geo Pallet Ltd. has built wooden pallets in British Columbia since 2007, from yards in Surrey and Langley. Meet the people, story and values behind the company.",
  path: "/about/",
  image: "/wp-content/uploads/2026/11/geo-pallet-langley-facility.jpeg",
  imageAlt: "Geo Pallet Ltd. building with its sign and new wooden pallets in front",
});

/** Real facts only (owner, 2026-12-07). */
const FACTS = [
  { value: "2007", label: "Founded in British Columbia" },
  { value: "2", label: "Yards, in Surrey and Langley" },
  { value: "250+", label: "Business customers" },
  { value: "CWPCA · NWPCA", label: "Association member" },
];

/** Our story: four dated, factual milestones (owner, 2026-12-07; replaces The Need / Growth / Our Answer). */
const STORY = [
  {
    when: "2007",
    title: "Founded in British Columbia",
    text: "Arshad Latif and Muhammed Ezaz Qazi started Geo Pallet Ltd. Mr. Latif had already owned a pallet company in B.C., so the business began with years of hands-on pallet experience.",
    image: "/wp-content/uploads/2026/03/pallet-repair-worker-nail-gun.jpeg",
    imageAlt: "Geo Pallet worker building a wooden pallet with a nail gun",
  },
  {
    when: "Surrey · Langley",
    title: "Two yards",
    text: "We build, store and ship pallets from two yards, in Surrey and in Langley, for businesses across the Lower Mainland and the Washington border area.",
    image: "/wp-content/uploads/2026/12/wooden-pallet-stacks-ready-geo-pallet-yard.jpeg",
    imageAlt: "Tall stacks of new wooden pallets ready in the Geo Pallet yard",
  },
  {
    when: "2026",
    title: "Automated nailing line",
    text: "Our new automated line builds pallets with up to 5 stringers and up to 108 × 70 in: more than 1,200 a day on the line, and about 3,000 a day across our operation.",
    image: "/wp-content/uploads/2026/12/new-wooden-pallets-stacked-crosswise.jpeg",
    imageAlt: "New wooden pallets stacked crosswise after assembly",
  },
  {
    when: "Today",
    title: "The next generation leads",
    text: "Hammadullah Qazi and Omar Arshad now run the company and are involved every day, from planning and production to our customers.",
    image: "/wp-content/uploads/2026/04/geo-pallet-team-measuring-lumber.jpeg",
    imageAlt: "Geo Pallet team measuring pallet lumber in the yard",
  },
];

const LEADERS = [
  { group: "Founders, 2007", names: ["Arshad Latif", "Muhammed Ezaz Qazi"] },
  { group: "Leading today", names: ["Hammadullah Qazi", "Omar Arshad"] },
];

const LOGO_PARTS = [
  { title: "The Maple Leaf", text: "Our Canadian roots and the care we put into our work." },
  { title: "The Upward Graph", text: "The steady growth of our company and our customers." },
  { title: "The Three Sisters Mountains", text: "The values we stand by: trust, kindness, and confidence." },
];

const MVG = [
  { title: "Mission", text: "Making shipping easier, more efficient, and cost-effective for every business." },
  { title: "Vision", text: "To be the leading wooden pallet provider across North America, recognized for quality and innovation." },
  { title: "Goal", text: "Consistently supplying the best wooden pallets at the greatest value." },
];


const POLICY = [
  { title: "Customers come first", text: "Every order is built to meet the standards our customers expect." },
  { title: "Regular training", text: "Our team keeps learning so the work keeps getting better." },
  { title: "Careful checks", text: "Pallets are inspected throughout production, not just at the end." },
  { title: "Always improving", text: "We learn from experience and review our process regularly." },
];

export default function AboutPage() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "About", path: "/about/" }];
  return (
    <>
      {/* 1. Top: text + facts left, building photo right (same calm layout as Contact and Careers) */}
      <section className={styles.top} aria-labelledby="about-title">
        <div className={`container ${styles.topGrid}`}>
          <div>
            <Eyebrow>About Geo Pallet</Eyebrow>
            <h1 id="about-title" className="h-xl">About Us</h1>
            <p className={styles.topLead}>
              Geo Pallet Ltd. builds new, custom and heat-treated wooden pallets in British Columbia. We have done it since 2007, from our
              yards in Surrey and Langley.
            </p>
            <ul className={styles.facts}>
              {FACTS.map((f) => (
                <li key={f.label}>
                  <strong>{f.value}</strong>
                  <span>{f.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className={styles.topPhoto}>
            <Image
              src="/wp-content/uploads/2026/11/geo-pallet-langley-facility.jpeg"
              alt="Geo Pallet Ltd. building with its sign and new wooden pallets in front"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 640px"
            />
          </div>
        </div>
      </section>

      {/* 2. Our story: four dated milestones side by side */}
      <section className={styles.block} id="story" aria-labelledby="story-title">
        <div className="container">
          <header className={`${styles.headerLeft} reveal`}>
            <Eyebrow>Our Story</Eyebrow>
            <h2 id="story-title" className={styles.h2}>Built in British Columbia Since 2007</h2>
          </header>
          <ol className={styles.story}>
            {STORY.map((m) => (
              <li key={m.title} className="reveal">
                <div className={styles.storyPhoto}>
                  <Image src={m.image} alt={m.imageAlt} fill sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 300px" />
                </div>
                <span className={styles.when}>{m.when}</span>
                <h3 className={styles.itemTitle}>{m.title}</h3>
                <p className={styles.itemText}>{m.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. People: founders and today's leaders, then mission / vision / goal in three columns */}
      <section className={styles.block} id="team" aria-labelledby="team-title">
        <div className="container">
          <div className={styles.people}>
            <div className={styles.peoplePhoto}>
              <Image
                src="/wp-content/uploads/2026/05/geo-pallet-owners-illustration.jpg"
                alt="Illustration of the Geo Pallet Ltd. owners"
                fill
                sizes="(max-width: 1024px) 100vw, 560px"
              />
            </div>
            <div className="reveal">
              <Eyebrow>Our Team</Eyebrow>
              <h2 id="team-title" className={styles.h2}>The People Behind Geo Pallet</h2>
              <p className={styles.sub}>
                The people at Geo Pallet are reliable, easy to work with, and take real pride in what they do. Everyone works together,
                which makes Geo Pallet a place built on trust, teamwork, and good work every day.
              </p>
              <dl className={styles.leaders}>
                {LEADERS.map((g) => (
                  <div key={g.group}>
                    <dt>{g.group}</dt>
                    {g.names.map((n) => (
                      <dd key={n}>{n}</dd>
                    ))}
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <ul className={styles.mvg}>
            {MVG.map((m) => (
              <li key={m.title} className="reveal">
                <h3 className={styles.itemTitle}>Our {m.title}</h3>
                <p className={styles.itemText}>{m.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 4. Logo: heading on top; below it the video and the three parts side by side, same height */}
      <section className={styles.block} id="logo" aria-labelledby="logo-title">
        <div className="container">
          <header className={`${styles.headerLeft} reveal`}>
            <Eyebrow>Our Logo</Eyebrow>
            <h2 id="logo-title" className={styles.h2}>The Story Behind Our Logo</h2>
            <p className={styles.sub}>It might look like a simple mark on a leaf, but every part of it stands for something we believe in.</p>
          </header>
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

      {/* 5. Quality policy (trust), ending with the one action: get a quote */}
      <section className={styles.block} id="quality" aria-labelledby="policy-title">
        <div className={`container ${styles.policy}`}>
          <div className="reveal">
            <Eyebrow>Our Commitment</Eyebrow>
            <h2 id="policy-title" className={styles.h2}>Business Quality Policy</h2>
            <p className={styles.sub}>
              Our customers are at the center of everything we do. We care about delivering quality work and making sure every order meets
              the standards our customers expect.
            </p>
            <Link href="/#form" className="btn">Get a Quote</Link>
          </div>
          <ul className={styles.policyList}>
            {POLICY.map((p) => (
              <li key={p.title} className="reveal">
                <Icon name="circleCheck" className={styles.check} />
                <div>
                  <h3 className={styles.itemTitle}>{p.title}</h3>
                  <p className={styles.itemText}>{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. Industry associations, same as the homepage */}
      <Members title="Industry Association Memberships" centered />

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
