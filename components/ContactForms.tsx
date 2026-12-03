"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BUSINESS } from "@/lib/site";
import contact from "@/content/forms/contact.json";
import appointment from "@/content/forms/yard-appointment.json";
import pickup from "@/content/forms/pallet-pickup.json";
import regular from "@/content/forms/regular-delivery.json";
import SchemaForm, { type FormSchema } from "./SchemaForm";
import styles from "./ContactForms.module.css";

/**
 * Contact page forms (owner, 2026-12-04: one place for all requests instead of forms on the Services page).
 * Tabs: Send a message, Yard appointment (drivers: pick up / drop off), Old pallet pickup, Regular deliveries.
 * The tab ids double as link targets, e.g. /contact-geo-pallet/#yard-appointment opens that tab (used by Services → Logistics).
 * All forms go through the Google Apps Script (email + one Sheet tab per form). If BUSINESS.bookingUrl is set,
 * a "Pick a time" link to the Google Calendar booking page shows on the yard appointment tab.
 */
export const REQUESTS = [
  {
    id: "message",
    label: "Send a message",
    schema: contact as FormSchema,
    intro: "Questions about pallets, prices or anything else. Our team will get back to you shortly.",
  },
  {
    id: "yard-appointment",
    label: "Yard appointment",
    schema: appointment as FormSchema,
    intro: "Drivers picking up or dropping off pallets: tell us when you'd like to come and our office will confirm the time.",
  },
  {
    id: "old-pallet-pickup",
    label: "Old pallet pickup",
    schema: pickup as FormSchema,
    intro: "Have used pallets? We buy and pick them up. Tell us where and how many.",
  },
  {
    id: "regular-deliveries",
    label: "Regular deliveries",
    schema: regular as FormSchema,
    intro: "Need pallets every week or every month? Tell us what and how often, and we'll set up a schedule.",
  },
] as const;

export default function ContactForms() {
  const [req, setReq] = useState<string>(REQUESTS[0].id);
  const current = REQUESTS.find((r) => r.id === req) ?? REQUESTS[0];

  // Open the tab named in the address (#yard-appointment …), on arrival and when the hash changes.
  useEffect(() => {
    const apply = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (REQUESTS.some((r) => r.id === id)) setReq(id);
    };
    const raf = requestAnimationFrame(apply);
    window.addEventListener("hashchange", apply);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("hashchange", apply);
    };
  }, []);

  return (
    <div className={styles.requests}>
      <div className={styles.tabs} role="tablist" aria-label="Choose what you need">
        {REQUESTS.map((r) => (
          <button
            key={r.id}
            type="button"
            role="tab"
            id={r.id}
            aria-selected={r.id === req}
            aria-controls="contact-panel"
            className={styles.tab}
            onClick={() => setReq(r.id)}
          >
            {r.label}
          </button>
        ))}
      </div>
      <div id="contact-panel" role="tabpanel" aria-labelledby={current.id} className={styles.panel}>
        <p className={styles.panelIntro}>{current.intro}</p>
        {current.id === "yard-appointment" && BUSINESS.bookingUrl ? (
          <p className={styles.booking}>
            Want a time right away?{" "}
            <a href={BUSINESS.bookingUrl} target="_blank" rel="noopener noreferrer">
              Pick a slot in our booking calendar →
            </a>
          </p>
        ) : null}
        <SchemaForm key={current.id} schema={current.schema} idPrefix={current.id === "message" ? "contact" : `cf-${current.id}`} />
        {current.id !== "message" ? (
          <p className={styles.note}>
            For a pallet order, use the <Link href="/#form">quote form</Link>.
          </p>
        ) : null}
      </div>
    </div>
  );
}
