import Link from "next/link";
import { Clock, FileText, Mail, Phone } from "lucide-react";
import { Eyebrow } from "@/components/Blocks";
import JsonLd from "@/components/JsonLd";
import { FAQ } from "@/content/data/faq";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { BUSINESS } from "@/lib/site";
import styles from "./contact.module.css";

export const metadata = pageMetadata({
  title: "Contact Geo Pallet Ltd. | 24/7 Support and Office Locations",
  description:
    "Contact Geo Pallet for all your pallet needs. Visit our Surrey office or contact our Langley team for custom pallets, repairs, and more.",
  path: "/contact-geo-pallet/",
});

const mapSrc = (q: string) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=14&output=embed`;

export default function ContactPage() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Contact", path: "/contact-geo-pallet/" }];
  const [surrey, langley] = BUSINESS.locations;
  return (
    <>
      <section className={styles.top}>
        <div className="container">
          <Eyebrow>Contact Us</Eyebrow>
          <h1 className="h-xl">Get in Touch</h1>
          <p className={styles.intro}>Call us any time, 24/7, send us an email, or visit one of our two yards.</p>

          <ul className={styles.actions}>
            <li>
              <a href={`tel:${BUSINESS.phones[0].tel}`}>
                <Phone strokeWidth={1.5} aria-hidden="true" />
                <strong>+1 (604) 584-4368</strong>
                <span>Call us, 24/7</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${BUSINESS.email}`}>
                <Mail strokeWidth={1.5} aria-hidden="true" />
                <strong>{BUSINESS.email}</strong>
                <span>Email us</span>
              </a>
            </li>
            <li>
              <Link href="/#form">
                <FileText strokeWidth={1.5} aria-hidden="true" />
                <strong>Get a quote →</strong>
                <span>Short form, about one minute</span>
              </Link>
            </li>
          </ul>

          <h2 id="locations-title" className={styles.h2}>Our Locations</h2>
          <div className={styles.offices}>
            {[
              { title: "Surrey", loc: surrey, q: `Geo Pallet Ltd, ${surrey.street}, Surrey, BC ${surrey.postalCode}` },
              { title: "Langley", loc: langley, q: `Geo Pallet Ltd, ${langley.street}, ${langley.city}, BC ${langley.postalCode}` },
            ].map((m) => (
              <div key={m.title} className={styles.office}>
                <iframe src={mapSrc(m.q)} title={`Map: Geo Pallet Ltd. ${m.title}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
                <div className={styles.officeText}>
                  <h3>{m.title}</h3>
                  <p>{m.loc.display.replace(/^\w+: /, "")}</p>
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(m.q)}`} target="_blank" rel="noopener noreferrer">
                    Directions →
                  </a>
                </div>
              </div>
            ))}
          </div>
          <p className={styles.hours}>
            <Clock strokeWidth={1.5} aria-hidden="true" />
            Office hours: Mon–Thu 7 am – 4 pm · Fri 7 am – 3 pm · Closed Sat &amp; Sun
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-title">
        <div className={`container ${styles.faqGrid}`}>
          <div className="reveal">
            <h2 id="faq-title" className="h-md">Frequently Asked Questions</h2>
            <p>Find quick answers to common questions about our pallet products, services, and support.</p>
          </div>
          <div className={styles.faq}>
            {FAQ.map((f) => (
              <details key={f.q}>
                <summary>
                  <h3>{f.q}</h3>
                </summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <JsonLd
        data={[
          breadcrumbLd(crumbs),
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          },
        ]}
      />
    </>
  );
}
