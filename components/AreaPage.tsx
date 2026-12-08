import Image from "next/image";
import Link from "next/link";
import { Check, Clock, MapPin, Truck } from "lucide-react";
import { Breadcrumbs, Eyebrow } from "@/components/Blocks";
import JsonLd from "@/components/JsonLd";
import type { Area } from "@/content/data/areas";
import { breadcrumbLd } from "@/lib/seo";
import { BUSINESS, SITE_URL, absoluteUrl } from "@/lib/site";
import styles from "./AreaPage.module.css";

const P = "/custom-pallets-british-columbia/";
/** What we supply, each opening that product on the Products page. */
const PRODUCTS = [
  { name: "2-way and 4-way pallets", href: `${P}#4way` },
  { name: "Block pallets", href: `${P}#block` },
  { name: "Custom pallets", href: `${P}#custom` },
  { name: "Wooden skids", href: `${P}#skid` },
  { name: "Recycled Grade A and B pallets", href: `${P}#grade1` },
  { name: "Crates", href: `${P}#Crates` },
  { name: "Cribbing", href: `${P}#crib` },
  { name: "Pallet repair", href: "/pallet-supplier-british-columbia/#repair" },
];

/**
 * One city page (layout shared by every city in content/data/areas.ts): top with photo, what we supply, delivery from
 * the nearest yard, who in that city needs pallets, FAQ, one closing call to action.
 */
export default function AreaPage({ area }: { area: Area }) {
  const path = `/${area.slug}/`;
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/pallet-supplier-british-columbia/" },
    { name: area.city, path },
  ];
  const yard = BUSINESS.locations.find((l) => l.id === area.yard)!;
  const phone = BUSINESS.phones[0];

  return (
    <>
      <section className={styles.top}>
        <div className={`container ${styles.topGrid}`}>
          <div>
            <Breadcrumbs items={crumbs} />
            <Eyebrow icon={MapPin}>{`${area.city}, BC`}</Eyebrow>
            <h1 className={styles.title}>
              Wooden Pallets in <span>{area.city}, BC</span>
            </h1>
            <p className={styles.intro}>{area.intro}</p>
            <div className={styles.actions}>
              <Link href="/#form" className="btn">Get a Quote</Link>
              <a href={`tel:${phone.tel}`} className={styles.call}>{phone.label}</a>
            </div>
          </div>
          <div className={styles.photo}>
            <Image src={area.photo.src} alt={area.photo.alt} fill priority sizes="(max-width: 900px) 100vw, 560px" />
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className={`container ${styles.split}`}>
          <div>
            <h2 className={styles.h2}>What we supply in {area.city}</h2>
            <ul className={styles.products}>
              {PRODUCTS.map((p) => (
                <li key={p.name}>
                  <Check strokeWidth={2} aria-hidden="true" />
                  <Link href={p.href}>{p.name}</Link>
                </li>
              ))}
            </ul>
            <p className={styles.small}>
              Heat-treated pallets with the ISPM 15 mark are available on request. Custom sizes from 1 × 2 ft up to 8 × 30 ft.
            </p>
          </div>

          <div>
            <h2 className={styles.h2}>Delivery to {area.city}</h2>
            <p className={styles.lead}>{area.yardLine}</p>
            <ul className={styles.facts}>
              <li>
                <Clock strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <strong>In stock: 1–2 business days</strong>
                  <span>Custom pallets: about 1–2 weeks</span>
                </div>
              </li>
              <li>
                <Truck strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <strong>Our own trucks</strong>
                  <span>Price by distance and quantity, shown in your quote</span>
                </div>
              </li>
              <li>
                <MapPin strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <strong>Pick up at our {yard.label} yard</strong>
                  <span>
                    {yard.street}, {yard.city} · no minimum for pickup
                  </span>
                </div>
              </li>
            </ul>
            <p className={styles.small}>{BUSINESS.hoursText}</p>
          </div>
        </div>
      </section>

      <section className={styles.section}>
        <div className="container">
          <h2 className={styles.h2}>{area.localTitle}</h2>
          <ul className={styles.local}>
            {area.local.map((l) => (
              <li key={l.name}>
                <h3>{l.name}</h3>
                <p>{l.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className={styles.section}>
        <div className="container">
          <h2 className={styles.h2}>Questions from {area.city}</h2>
          <div className={styles.faq}>
            {area.faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className={styles.cta}>
        <div className={`container ${styles.ctaStrip}`}>
          <div>
            <h2 className={styles.ctaTitle}>
              Pallets for {area.city}. <span>Ready when you are.</span>
            </h2>
            <p className={styles.ctaSub}>Tell us your pallet size and quantity, and we&apos;ll get back to you with a quote.</p>
          </div>
          <div className={styles.actions}>
            <Link href="/#form" className="btn">Get a Quote</Link>
            <a href={`tel:${phone.tel}`} className={styles.call}>{phone.label}</a>
          </div>
        </div>
      </section>

      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: `Wooden pallets in ${area.city}, BC`,
            description: area.description,
            url: absoluteUrl(path),
            provider: { "@id": `${SITE_URL}/#business` },
            areaServed: { "@type": "City", name: `${area.city}, BC` },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: area.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ]}
      />
    </>
  );
}
