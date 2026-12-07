"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BUSINESS } from "@/lib/site";
import contact from "@/content/forms/contact.json";
import SchemaForm, { type FormSchema } from "./SchemaForm";
import styles from "./ContactForms.module.css";

/**
 * Contact page form (owner's pick A, 2026-12-04: one simple form instead of four tabs). The visitor taps what it's
 * about (dropdown: General question / Yard appointment / Old pallet pickup; owner 2026-12-07, one column).
 * Ordering pallets is NOT here: that is the homepage quote form (linked under the form). Links like /contact-geo-pallet/#yard-appointment (Services → Logistics)
 * open the form with that topic already chosen. One form name ("Contact page") in the Apps Script.
 */
const TOPICS: Record<string, string> = {
  "yard-appointment": "Yard appointment",
  "old-pallet-pickup": "Old pallet pickup",
};

export default function ContactForms() {
  const [topic, setTopic] = useState("");

  // Choose the topic named in the address (#yard-appointment …), on arrival and when the hash changes.
  useEffect(() => {
    const apply = () => {
      const t = TOPICS[decodeURIComponent(location.hash.slice(1))];
      if (t) setTopic(t);
    };
    const raf = requestAnimationFrame(apply);
    window.addEventListener("hashchange", apply);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", apply);
    };
  }, []);

  return (
    <div className={styles.wrap}>
      {/* link targets for the topics (the page scrolls here, the topic is picked above) */}
      {Object.keys(TOPICS).map((id) => (
        <span key={id} id={id} className={styles.anchor} aria-hidden="true" />
      ))}
      <SchemaForm key={topic || "none"} schema={contact as FormSchema} idPrefix="contact" initialValues={{ topic: topic || "General question" }} />
      <p className={styles.booking}>
        Want to order pallets? Use our <Link href="/#form">quote form</Link>.
      </p>
      {BUSINESS.bookingUrl ? (
        <p className={styles.booking}>
          Drivers: want a time right away?{" "}
          <a href={BUSINESS.bookingUrl} target="_blank" rel="noopener noreferrer">
            Pick a slot in our booking calendar →
          </a>
        </p>
      ) : null}
    </div>
  );
}
