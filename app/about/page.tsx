import Image from "next/image";
import Link from "next/link";
import { Eyebrow, Members } from "@/components/Blocks";
import Icon from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import LiteYouTube from "@/components/LiteYouTube";
import StoryTabs, { type StoryStep } from "@/components/StoryTabs";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { BUSINESS, absoluteUrl } from "@/lib/site";
import styles from "./about.module.css";

export const metadata = pageMetadata({
  title: "About Geo Pallet Ltd | Trusted Pallet Company in BC",
  description:
    "Discover Geo Pallet, Canada's trusted provider of custom wooden pallet solutions. We prioritize quality, innovation, and exceptional service.",
  path: "/about/",
  image: "/wp-content/uploads/2026/05/geo-pallet-owners-illustration.jpg",
  imageAlt: "Geo Pallet Ltd. team",
});

const STORY: StoryStep[] = [
  {
    mark: "The Need",
    title: "Why Geo Pallet Began",
    lead: "Built to Meet a Need in B.C.",
    image: "/wp-content/uploads/2026/03/geo-pallet-facility-british-columbia.jpeg",
    imageAlt: "Geo Pallet Ltd. building with its maple leaf sign in British Columbia",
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
    image: "/wp-content/uploads/2026/11/pallet-lumber-stack-langley-yard.jpeg",
    imageAlt: "Stacks of pallet lumber in the Geo Pallet yard in Langley",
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
    image: "/wp-content/uploads/2026/04/geo-pallet-team-measuring-lumber.jpeg",
    imageAlt: "Geo Pallet team measuring lumber in the shop",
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
      {/* 1. Hero: full-width yard photo, darkened on the left, text on top */}
      <section className={styles.hero} aria-labelledby="about-title">
        <Image
          src="/wp-content/uploads/2026/11/geo-pallet-forklift-lumber-yard.jpeg"
          alt="Geo Pallet forklift moving pallet lumber in the yard on a sunny day"
          fill
          priority
          sizes="100vw"
          className={styles.heroBg}
        />
        <div className={`container ${styles.heroText}`}>
          <Eyebrow>About Geo Pallet</Eyebrow>
          <h1 id="about-title" className={styles.heroTitle}>About Us</h1>
          <p className={styles.heroLead}>
            We are committed to understanding each client’s vision and consistently delivering beyond expectations through trust &amp;
            clarity.
          </p>
        </div>
      </section>

      {/* 2. Our story: one photo + text, switched by the milestones above it */}
      <section className={styles.block} id="story" aria-labelledby="story-title">
        <div className="container">
          <header className={`${styles.headerLeft} reveal`}>
            <Eyebrow>Our Story</Eyebrow>
            <h2 id="story-title" className={styles.h2}>Built in British Columbia Since 2007</h2>
          </header>
          <StoryTabs steps={STORY} />
        </div>
      </section>

      {/* 3. Logo: heading on top; below it the video and the three parts side by side, same height */}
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

      {/* 4. Team: centred heading, wide photo, mission / vision / goal cards resting on the photo's lower edge */}
      <section className={styles.block} id="team" aria-labelledby="team-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Our Team</Eyebrow>
            <h2 id="team-title" className={styles.h2}>A Company Built on Teamwork</h2>
            <p className={styles.sub}>
              The people at Geo Pallet are reliable, easy to work with, and take real pride in what they do. Everyone works together with a
              positive attitude, which makes Geo Pallet a place built on trust, teamwork, and good work every day.
            </p>
          </header>
          <div className={styles.teamPhoto}>
            <Image
              src="/wp-content/uploads/2026/05/geo-pallet-owners-illustration.jpg"
              alt="Geo Pallet Ltd. team"
              fill
              sizes="(max-width: 1280px) 100vw, 1240px"
            />
          </div>
          <ul className={styles.mvgCards}>
            {MVG.map((m, i) => (
              <li key={m.title} className="reveal">
                <span className={styles.no}>0{i + 1}</span>
                <h3 className={styles.itemTitle}>Our {m.title}</h3>
                <p className={styles.itemText}>{m.text}</p>
              </li>
            ))}
          </ul>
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
