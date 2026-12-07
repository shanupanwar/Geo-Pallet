import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Eyebrow } from "@/components/Blocks";
import YardsMap, { type Yard } from "@/components/YardsMap";
import JsonLd from "@/components/JsonLd";
import AreaCheck from "@/components/AreaCheck";
import ContactForms from "@/components/ContactForms";
import { FAQ } from "@/content/data/faq";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { BUSINESS } from "@/lib/site";
import styles from "./contact.module.css";

export const metadata = pageMetadata({
  title: "Contact Geo Pallet Ltd. | Surrey and Langley Pallet Yards",
  description:
    "Contact Geo Pallet for all your pallet needs. Visit our Surrey office or contact our Langley team for custom pallets, repairs, and more.",
  path: "/contact-geo-pallet/",
});


const [SURREY, LANGLEY] = BUSINESS.locations;
const directions = (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
const YARDS: Yard[] = [
  {
    id: "surrey",
    name: "Surrey",
    address: `${SURREY.street}, ${SURREY.city}, BC ${SURREY.postalCode}`,
    at: [49.207, -122.89],
    label: "left",
    directions: directions(`Geo Pallet Ltd, ${SURREY.street}, Surrey, BC ${SURREY.postalCode}`),
  },
  {
    id: "langley",
    name: "Langley",
    address: `${LANGLEY.street}, ${LANGLEY.city}, BC ${LANGLEY.postalCode}`,
    at: [49.162, -122.51],
    directions: directions(`Geo Pallet Ltd, ${LANGLEY.street}, ${LANGLEY.city}, BC ${LANGLEY.postalCode}`),
  },
];

export default function ContactPage() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Contact", path: "/contact-geo-pallet/" }];
  return (
    <>
      <section className={styles.top}>
        <div className={`container ${styles.topGrid}`}>
          <div className={styles.info}>
            <Eyebrow>Contact Us</Eyebrow>
            <h1 className="h-xl">Get in Touch</h1>
            <p className={styles.intro}>Call or email us during office hours, visit our Surrey or Langley yard, or send us a request below.</p>
            <ul className={styles.list}>
              <li>
                <Phone strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <a href={`tel:${BUSINESS.phones[0].tel}`}>+1 (604) 584-4368</a>
                  <span>Call us during office hours</span>
                </div>
              </li>
              <li>
                <Mail strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <a href={`mailto:${BUSINESS.email}`}>{BUSINESS.email}</a>
                  <span>Email us</span>
                </div>
              </li>
              <li>
                <Clock strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <strong>Mon–Thu 7 am – 4 pm<span className={styles.dot}> · </span><br className={styles.br} />Fri 7 am – 3 pm</strong>
                  <span>Office hours, closed Sat &amp; Sun</span>
                </div>
              </li>
              <li>
                <MapPin strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <a href="#yards">Surrey · Langley</a>
                  <span>Two yards in the Lower Mainland</span>
                </div>
              </li>
            </ul>
          </div>
          <div className={styles.formWrap}>
            <h2 className={styles.formTitle}>How can we help?</h2>
            <p className={styles.formSub}>Questions, yard appointments for drivers, or old pallets you want picked up or sold. Our team will get back to you shortly.</p>
            <ContactForms />
          </div>
        </div>
      </section>

      <section className={styles.yards} id="yards" aria-labelledby="yards-title">
        <div className={`container ${styles.yardsGrid}`}>
          <YardsMap yards={YARDS} />
          <div>
            <h2 id="yards-title" className={styles.yardsTitle}>Our Yards</h2>
            <p className={styles.yardsIntro}>Pick up from either yard, or we deliver across the Lower Mainland and to U.S. border areas.</p>
            <ul className={styles.yardList}>
              {YARDS.map((y) => (
                <li key={y.id}>
                  <strong>{y.name} yard</strong>
                  <span>{y.address}</span>
                  <a href={y.directions} target="_blank" rel="noopener noreferrer">
                    Get directions →
                  </a>
                </li>
              ))}
            </ul>
            <AreaCheck />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="faq-title">
        <div className={`container ${styles.faqWrap}`}>
          <header className={styles.faqHead}>
            <h2 id="faq-title" className="h-md">Frequently Asked Questions</h2>
            <p>Quick answers about our pallets, delivery and quotes.</p>
          </header>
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
