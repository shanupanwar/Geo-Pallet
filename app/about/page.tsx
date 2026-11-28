import {
  Eye, Flag, Leaf, Mountain, Target, TrendingUp, type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Eyebrow, Members, Testimonials } from "@/components/Blocks";
import { LineIcon } from "@/components/HomeCards";
import Icon from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import LiteYouTube from "@/components/LiteYouTube";
import StoryScroller, { type StoryItem } from "@/components/StoryScroller";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { BUSINESS, absoluteUrl } from "@/lib/site";
import styles from "./about.module.css";

export const metadata = pageMetadata({
  title: "About Geo Pallet Ltd | Trusted Pallet Company in BC",
  description:
    "Discover Geo Pallet, Canada's trusted provider of custom wooden pallet solutions. We prioritize quality, innovation, and exceptional service.",
  path: "/about/",
  image: "/wp-content/uploads/2026/05/Updated-team-boss.jpg",
  imageAlt: "Geo Pallet Ltd. team",
});

const STORY: StoryItem[] = [
  {
    icon: "clipboardCheck",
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
    icon: "peopleCarry",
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
          Pallet with a focus on quality, dependability, and long term customer trust
        </p>
      </>
    ),
  },
  {
    icon: "warehouse",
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
    icon: "peopleArrows",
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
    icon: "sortUp",
    title: "The Gaps We Solved",
    lead: "From Industry Gaps to Engineered Solutions",
    image: "/wp-content/uploads/2026/11/custom-pallets-sized-stack-surrey.jpeg",
    imageAlt: "Stack of custom-size wooden pallets marked with their sizes at Geo Pallet in Surrey",
    body: (
      <>
        <p>Geo Pallet was built to address real, everyday challenges businesses faced:</p>
        <ul>
          <li>Inconsistent pallet quality</li>
          <li>Unreliable timelines and late deliveries</li>
          <li>Limited custom pallet solutions</li>
          <li>Weak customer support and slow responsiveness</li>
          <li>Engineered Product Development</li>
          <li>Innovation Through Automation</li>
          <li>Improved Waste Control</li>
          <li>Smart Manufacturing Solutions</li>
        </ul>
      </>
    ),
  },
];

const LOGO_PARTS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Leaf, title: "The Maple Leaf", text: "Our Canadian roots and the care we put into our work." },
  { icon: TrendingUp, title: "The Upward Graph", text: "The steady growth of our company and our customers." },
  { icon: Mountain, title: "The Three Sisters Mountains", text: "The values we stand by: trust, kindness, and confidence." },
];

const MVG: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Target, title: "Our Mission", text: "Making shipping easier, more efficient, and cost-effective for every business." },
  { icon: Eye, title: "Our Vision", text: "To be the leading wooden pallet provider across North America, recognized for quality and innovation." },
  { icon: Flag, title: "Our Goal", text: "Consistently supplying the best wooden pallets at the greatest value, ensuring customer satisfaction and success." },
];

const BENEFITS = [
  { title: "Competitive Pricing", text: "Reliable pallet solutions that offer long-term value, with quality and durability as a top priority." },
  { title: "Tailor-made Solutions", text: "Custom pallets designed around your business needs, instead of the same option for everyone." },
  { title: "Highest Quality Production", text: "Every wooden pallet is built with care and checked carefully at each step of production." },
  { title: "Customer-centric Focus", text: "We take the time to understand your needs and deliver results you can rely on for the long run." },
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
      {/* 1. Hero: text on the left, one strong photo on the right */}
      <section className={styles.hero} aria-labelledby="about-title">
        <div className={`container ${styles.heroGrid}`}>
          <div className={styles.heroText}>
            <Eyebrow>About Geo Pallet</Eyebrow>
            <h1 id="about-title" className={styles.heroTitle}>About Us</h1>
            <p className={styles.heroLead}>
              We are committed to understanding each client’s vision and consistently delivering beyond expectations through trust &amp;
              clarity.
            </p>
          </div>
          <div className={styles.heroImg}>
            <Image
              src="/wp-content/uploads/2026/11/geo-pallet-langley-facility.jpeg"
              alt="Geo Pallet Ltd. facility in Langley, BC, with new wooden pallets in front"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 560px"
            />
          </div>
        </div>
      </section>

      {/* 2. Logo: centred heading, the video large in the middle, the three meanings underneath */}
      <section className={styles.block} id="logo" aria-labelledby="logo-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Our Logo</Eyebrow>
            <h2 id="logo-title" className={styles.h2}>The Story Behind Our Logo</h2>
            <p className={styles.sub}>It might look like a simple mark on a leaf, but every part of it stands for something we believe in.</p>
          </header>
          <LiteYouTube id="dc6iyPsnslM" title="The story behind the Geo Pallet logo" className={styles.video} />
          <ul className={`${styles.columns} ${styles.logoParts}`}>
            {LOGO_PARTS.map((l) => (
              <li key={l.title} className="reveal">
                <LineIcon icon={l.icon} size="sm" />
                <h3 className={styles.itemTitle}>{l.title}</h3>
                <p className={styles.itemText}>{l.text}</p>
              </li>
            ))}
          </ul>
          <p className={styles.center}>
            <Link href="/geo-pallet-logo/" className={styles.textLink}>
              Read the full logo story <Icon name="arrowRight" />
            </Link>
          </p>
        </div>
      </section>

      {/* 3. Our story */}
      <section className={styles.block} id="story" aria-label="Our story">
        <div className="container">
          <StoryScroller items={STORY} />
        </div>
      </section>

      {/* 4. Team: photo + text, then mission / vision / goal */}
      <section className={styles.block} id="team" aria-labelledby="team-title">
        <div className={`container ${styles.teamGrid}`}>
          <Image
            src="/wp-content/uploads/2026/05/Updated-team-boss.jpg"
            alt="Geo Pallet Ltd. team"
            width={1512}
            height={921}
            sizes="(max-width: 1024px) 100vw, 600px"
            className={styles.teamImg}
          />
          <div className="reveal">
            <Eyebrow>Our Team</Eyebrow>
            <h2 id="team-title" className={styles.h2}>A Company Built on Teamwork</h2>
            <p className={styles.sub}>
              Geo Pallet has a great team culture. The people here are reliable, easy to work with, and take real pride in what they do.
              Everyone works together with a positive attitude, which makes Geo Pallet a place built on trust, teamwork, and good work every
              day.
            </p>
          </div>
        </div>
        <div className="container">
          <ul className={styles.columns}>
            {MVG.map((m) => (
              <li key={m.title} className="reveal">
                <LineIcon icon={m.icon} size="sm" />
                <h3 className={styles.itemTitle}>{m.title}</h3>
                <p className={styles.itemText}>{m.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Key benefits: heading on the left, four benefits in a calm 2 x 2 list on the right */}
      <section className={styles.block} id="benefits" aria-labelledby="benefits-title">
        <div className={`container ${styles.benefitsGrid}`}>
          <div className="reveal">
            <Eyebrow>Driven by Innovation</Eyebrow>
            <h2 id="benefits-title" className={styles.h2}>Key Benefits</h2>
            <p className={styles.sub}>
              Businesses move quickly, and the right pallet makes a real difference. When you work with us, you get more than pallets: you
              get a team that helps your business run smoothly and grow.
            </p>
          </div>
          <ol className={styles.benefits}>
            {BENEFITS.map((b, i) => (
              <li key={b.title} className="reveal">
                <span className={styles.no} aria-hidden="true">0{i + 1}</span>
                <h3 className={styles.itemTitle}>{b.title}</h3>
                <p className={styles.itemText}>{b.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Testimonials intro="Our customers push us to keep getting better. We regularly review our process to make sure we’re doing things properly and giving customers the quality products and service they need." />

      {/* Quality policy: statement and button on the left, four commitments on the right */}
      <section className={styles.block} id="quality" aria-labelledby="policy-title">
        <div className={`container ${styles.policy}`}>
          <div className="reveal">
            <Eyebrow>Our Commitment</Eyebrow>
            <h2 id="policy-title" className={styles.h2}>Business Quality Policy</h2>
            <p className={styles.sub}>
              Our customers are at the center of everything we do. We care about delivering quality work and making sure every order meets
              the standards our customers expect.
            </p>
            <Link href="/contact-geo-pallet/" className="btn">Talk to Us</Link>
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
