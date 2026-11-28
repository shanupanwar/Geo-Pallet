import {
  Eye, Flag, Target, type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Eyebrow, Members, Testimonials } from "@/components/Blocks";
import { LineIcon } from "@/components/HomeCards";
import Icon from "@/components/Icon";
import JsonLd from "@/components/JsonLd";
import LiteYouTube from "@/components/LiteYouTube";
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

type Milestone = { mark: string; icon: string; title: string; lead: string; body: React.ReactNode; image: string; imageAlt: string };

const STORY: Milestone[] = [
  {
    mark: "The Need",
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
    mark: "2007",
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
          Pallet with a focus on quality, dependability, and long-term customer trust.
        </p>
      </>
    ),
  },
  {
    mark: "Growth",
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
    mark: "Today",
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
    mark: "Our Answer",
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

const LOGO_PARTS = [
  { title: "The Maple Leaf", text: "Our Canadian roots and the care we put into our work." },
  { title: "The Upward Graph", text: "The steady growth of our company and our customers." },
  { title: "The Three Sisters Mountains", text: "The values we stand by: trust, kindness, and confidence." },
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
      {/* 1. Hero: full-width yard photo, darkened on the left, text on top */}
      <section className={styles.hero} aria-labelledby="about-title">
        <Image
          src="/wp-content/uploads/2026/04/wooden-pallets-stacked-warehouse.jpeg"
          alt="Tall stacks of new wooden pallets inside the Geo Pallet warehouse"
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

      {/* 2. Our story as a timeline: gold line down the middle, photo and text alternate sides */}
      <section className={styles.block} id="story" aria-labelledby="story-title">
        <div className="container">
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Our Story</Eyebrow>
            <h2 id="story-title" className={styles.h2}>Built in British Columbia Since 2007</h2>
            <p className={styles.sub}>How Geo Pallet started, grew, and is led today.</p>
          </header>
          <ol className={styles.timeline}>
            {STORY.map((m) => (
              <li key={m.title} className={styles.milestone}>
                <span className={styles.mark}>{m.mark}</span>
                <div className={`${styles.msPhoto} reveal`}>
                  <Image src={m.image} alt={m.imageAlt} fill sizes="(max-width: 1024px) 100vw, 520px" />
                </div>
                <div className={`${styles.msText} reveal`}>
                  <p className={styles.msLead}>{m.lead}</p>
                  <h3 className={styles.msTitle}>{m.title}</h3>
                  {m.body}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 3. Logo: the real logo large on a light plate, its three parts explained, video card underneath */}
      <section className={styles.block} id="logo" aria-labelledby="logo-title">
        <div className={`container ${styles.logoGrid}`}>
          <div className={`${styles.logoPlate} reveal`}>
            <Image
              src="/wp-content/uploads/2024/03/Full-logo-colour@4x.png"
              alt="Geo Pallet Ltd. logo: maple leaf with an upward graph and mountains"
              width={1872}
              height={928}
              sizes="(max-width: 1024px) 90vw, 520px"
            />
          </div>
          <div className="reveal">
            <Eyebrow>Our Logo</Eyebrow>
            <h2 id="logo-title" className={styles.h2}>The Story Behind Our Logo</h2>
            <p className={styles.sub}>It might look like a simple mark on a leaf, but every part of it stands for something we believe in.</p>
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
        <div className={`container ${styles.videoCard} reveal`}>
          <LiteYouTube id="dc6iyPsnslM" title="The story behind the Geo Pallet logo" className={styles.video} />
          <div>
            <p className={styles.msLead}>Watch the story</p>
            <h3 className={styles.itemTitle}>How the Geo Pallet logo came together</h3>
            <p className={styles.itemText}>A short video on the ideas behind each part of the logo.</p>
          </div>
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
