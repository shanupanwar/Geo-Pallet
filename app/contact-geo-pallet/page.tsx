import { Clock, Mail, Phone } from "lucide-react";
import { Eyebrow } from "@/components/Blocks";
import ContactMap from "@/components/ContactMap";
import JsonLd from "@/components/JsonLd";
import SchemaForm, { type FormSchema } from "@/components/SchemaForm";
import contactSchema from "@/content/forms/contact.json";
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


export default function ContactPage() {
  const crumbs = [{ name: "Home", path: "/" }, { name: "Contact", path: "/contact-geo-pallet/" }];
  const [surrey, langley] = BUSINESS.locations;
  return (
    <>
      <section className={styles.top}>
        <div className={`container ${styles.topGrid}`}>
          <div className={styles.info}>
            <Eyebrow>Contact Us</Eyebrow>
            <h1 className="h-xl">Get in Touch</h1>
            <p className={styles.intro}>Call us any time, 24/7, email us, visit our Surrey or Langley yard, or send us a message.</p>
            <ul className={styles.list}>
              <li>
                <Phone strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <a href={`tel:${BUSINESS.phones[0].tel}`}>+1 (604) 584-4368</a>
                  <span>Call us, 24/7</span>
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
                  <strong>Mon–Thu 7 am – 4 pm · Fri 7 am – 3 pm</strong>
                  <span>Office hours, closed Sat &amp; Sun</span>
                </div>
              </li>
            </ul>
            <ContactMap
              places={[
                { id: "surrey", name: "Surrey", address: `${surrey.street}, ${surrey.city}, BC ${surrey.postalCode}`, query: `Geo Pallet Ltd, ${surrey.street}, Surrey, BC ${surrey.postalCode}` },
                { id: "langley", name: "Langley", address: `${langley.street}, ${langley.city}, BC ${langley.postalCode}`, query: `Geo Pallet Ltd, ${langley.street}, ${langley.city}, BC ${langley.postalCode}` },
              ]}
            />
          </div>
          <div className={styles.formWrap}>
            <h2 className={styles.formTitle}>Send us a message</h2>
            <p className={styles.formSub}>Our team will get back to you shortly.</p>
            <SchemaForm schema={contactSchema as FormSchema} idPrefix="contact" />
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
