import Link from "next/link";
import { Eyebrow, Members, QuoteSection, Testimonials } from "@/components/shared/Blocks";
import AnnouncementCard from "@/components/home/AnnouncementCard";
import { CapacityLine, ReasonCards, ServiceCards, TrustStrip } from "@/components/home/HomeCards";
import { IndustryCards } from "@/components/services/Industries";
import Icon from "@/components/shared/Icon";
import JsonLd from "@/components/shared/JsonLd";
import HeroShowcase from "@/components/home/HeroShowcase";
import HeroPallet from "@/components/home/HeroPallet";
import ProductTiles from "@/components/home/ProductTiles";
import { breadcrumbLd, pageMetadata, yardsLd } from "@/lib/seo";
import { BUSINESS, COMPANY } from "@/lib/site";
import HideBarNearForm from "@/components/home/HideBarNearForm";
import styles from "./home.module.css";

// Google title and description approved 2026-11-26.
export const metadata = pageMetadata({
  title: "Wooden Pallets in BC | Custom & Heat-Treated | Geo Pallet",
  description:
    "Wooden pallet manufacturer in Surrey & Langley, BC. New, custom, ISPM 15 heat-treated and recycled pallets, skids and crates, delivered across the Lower Mainland.",
  path: "/",
  // share picture: the site default (BUSINESS.shareImage, a 3D pallet still)
});

export default function HomePage() {
  return (
    <div className={styles.home}>
      {/* 1. Hero: headline + the whole product family in one calm line-up (owner, 2026-12-18: Apple-style line-up) */}
      <section className={styles.hero} aria-labelledby="home-title">
        <div className={`container ${styles.heroText} ${styles.heroTop}`}>
          <p className={styles.pre}>Wooden pallet manufacturer in Surrey and Langley, BC</p>
          <h1 id="home-title" className={styles.h1}>High-Performance Wooden Pallets in British Columbia</h1>
        </div>
        <div className={styles.lineupWrap}>
          <HeroShowcase />
        </div>
        <div className={`container ${styles.heroText} ${styles.heroBottom}`}>
          <p className={styles.tagline}>New and custom pallets, built in Surrey and Langley since {COMPANY.foundedYear}</p>
          <p className={styles.heroLead}>
            Operating out of Surrey and Langley, we build new and custom solutions tailored to your needs. As a local wooden pallet
            company, we pay close attention to the details so that your freight stays safe across British Columbia.
          </p>
          <div className={styles.ctas}>
            <a href="#form" className="btn btn-gradient">
              Get a Quote <span className="btn-dot"><Icon name="arrowRight" /></span>
            </a>
            <a href="#products" className={styles.ghost}>
              View Products <Icon name="chevronDown" />
            </a>
          </div>
        </div>
      </section>

      {/* 1b. 3D custom pallet that comes apart and goes back together (was the hero 2026-11-30 → 2026-12-18) */}
      <HeroPallet />

      {/* 2. Trust strip */}
      <section className={styles.trustBand} aria-label="Geo Pallet in numbers">
        <div className="container">
          <TrustStrip />
          <CapacityLine />
        </div>
      </section>

      {/* 3. About */}
      <section className={styles.block} aria-labelledby="about-title">
        <div className={`container ${styles.section}`}>
          <header className={`${styles.header} reveal`}>
            <Eyebrow>About Us</Eyebrow>
            <h2 id="about-title" className={styles.h2}>Your Local Wooden Pallet Company in Surrey and Langley, BC</h2>
            <p className={styles.sub}>
              We deliver high-quality <strong>new pallets</strong> and <strong>custom wooden pallets</strong> designed to handle your
              specific load requirements. With yards in <strong>Surrey</strong> and <strong>Langley</strong>, our <strong>wooden pallet
              company</strong> focuses on the small details to ensure your freight moves safely across the Lower Mainland, BC and beyond.
            </p>
          </header>
          <Link href="/about/" className="btn btn-ghost">Our Story</Link>
        </div>
      </section>

      {/* 4. Products */}
      <section className={styles.block} id="products" aria-labelledby="products-title">
        <div className={`container ${styles.section}`}>
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Our Products</Eyebrow>
            <h2 id="products-title" className={styles.h2}>Explore Our Wooden Pallet Products</h2>
          </header>
          <ProductTiles />
        </div>
      </section>

      {/* 5. Services */}
      <section className={styles.block} aria-labelledby="services-title">
        <div className={`container ${styles.section}`}>
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Our Services</Eyebrow>
            <h2 id="services-title" className={styles.h2}>Pallet Services in British Columbia</h2>
            <p className={styles.sub}>
              We customize our work to best serve you, offering reliable wooden pallets in British Columbia, tailored to your supply chain.
            </p>
          </header>
          <ServiceCards />
        </div>
      </section>

      {/* Industries we serve (owner, 2026-12-18): one compact sliding row of the main industries with ← → arrows, same as the other page */}
      <section className={styles.block} aria-labelledby="industries-title">
        <div className={`container ${styles.section}`}>
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Industries</Eyebrow>
            <h2 id="industries-title" className={styles.h2}>Industries We Serve</h2>
            <p className={styles.sub}>Standard and custom pallets, skids, crates and cribbing, built to the size your business needs.</p>
          </header>
          <IndustryCards />
        </div>
      </section>

      {/* 6. Why choose us: centered heading, three reasons in one row */}
      <section className={styles.block} aria-labelledby="why-title">
        <div className={`container ${styles.section}`}>
          <header className={`${styles.header} reveal`}>
            <Eyebrow>Quality That Performs</Eyebrow>
            <h2 id="why-title" className={styles.h2}>Why Businesses Choose Geo Pallet</h2>
            <p className={styles.sub}>
              We build custom wooden pallets that give your business a competitive edge. Our clients rely on our pallet manufacturer
              expertise for consistent quality, durable skids, and dependable support across the Lower Mainland, BC and beyond.
            </p>
          </header>
          <ReasonCards />
        </div>
      </section>

      {/* 7. Reviews: text + gold Google rating left, Google reviews sliding upward right */}
      <Testimonials
        title="What Our Customers Say"
        intro="Customers drive our commitment to continuous improvement. Regular process reviews help us meet changing needs with consistent, high-quality pallets."
      />

      {/* 8. Short quote form (the detailed form is offered after sending) */}
      <QuoteSection title="Get a Free Pallet Quote" />

      {/* 9. Memberships */}
      <Members title="Industry Association Memberships" centered />

      {/* Announcement corner card (testing): slides in once per visitor */}
      <AnnouncementCard />

      {/* Phones: Call / Get a Quote bar (hidden while the quote form or footer is on screen) */}
      <HideBarNearForm />
      <nav className={styles.actionBar} aria-label="Quick contact">
        <a href={`tel:${BUSINESS.phones[0].tel}`}>
          <Icon name="phone" /> Call
        </a>
        <a href="#form" className={styles.actionPrimary}>
          Get a Quote <Icon name="arrowRight" />
        </a>
      </nav>

      <JsonLd
        data={[
          breadcrumbLd([{ name: "Home", path: "/" }]),
          ...yardsLd(),
        ]}
      />
    </div>
  );
}
