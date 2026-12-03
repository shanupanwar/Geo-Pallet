"use client";

import Link from "next/link";
import { useState } from "react";
import { BUSINESS } from "@/lib/site";
import appointment from "@/content/forms/yard-appointment.json";
import pickup from "@/content/forms/pallet-pickup.json";
import regular from "@/content/forms/regular-delivery.json";
import SchemaForm, { type FormSchema } from "./SchemaForm";
import styles from "./LogisticsDesk.module.css";

/**
 * Services → Logistics, "For drivers and customers" (owner, 2026-12-04): driver info (yards, hours, phone),
 * a delivery area check, and three request forms (yard appointment for pick up / drop off, old pallet pickup,
 * regular deliveries). Forms go through the same Google Apps Script as the quote form (email + Sheet tab per form).
 * If BUSINESS.bookingUrl is set, a "Pick a time" link to the Google Calendar booking page shows too.
 */
const REQUESTS = [
  { id: "appointment", label: "Yard appointment", schema: appointment as FormSchema },
  { id: "pickup", label: "Old pallet pickup", schema: pickup as FormSchema },
  { id: "regular", label: "Regular deliveries", schema: regular as FormSchema },
];

const directions = (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;

// Lower Mainland (Metro Vancouver + Fraser Valley): owner's delivery area. Washington border towns: "border areas", call to confirm.
const LOWER_MAINLAND = [
  "Vancouver", "Burnaby", "Richmond", "Surrey", "Delta", "Ladner", "Tsawwassen", "Langley", "Langley Township", "Aldergrove",
  "Cloverdale", "White Rock", "New Westminster", "Coquitlam", "Port Coquitlam", "Port Moody", "North Vancouver",
  "West Vancouver", "Maple Ridge", "Pitt Meadows", "Abbotsford", "Mission", "Chilliwack",
];
const WASHINGTON = ["Blaine", "Birch Bay", "Lynden", "Ferndale", "Bellingham", "Sumas", "Everson", "Point Roberts"];

function areaAnswer(input: string): { tone: "yes" | "maybe" | "no"; text: string } | null {
  const q = input.toLowerCase().replace(/,.*$/, "").replace(/\b(bc|b\.c\.|wa|washington|city of)\b/g, "").trim();
  if (q.length < 3) return null;
  const hit = (list: string[]) => list.find((t) => t.toLowerCase().startsWith(q) || q.startsWith(t.toLowerCase()));
  const lm = hit(LOWER_MAINLAND);
  if (lm) return { tone: "yes", text: `Yes, we deliver to ${lm}. The delivery price depends on distance and quantity and is shown in your quote.` };
  const wa = hit(WASHINGTON);
  if (wa) return { tone: "maybe", text: `${wa} is in the Washington border area we serve. Call us to confirm your address.` };
  return { tone: "no", text: "That place isn't on our list. Call us: we may still be able to deliver or arrange freight." };
}

export default function LogisticsDesk() {
  const [req, setReq] = useState(REQUESTS[0].id);
  const [town, setTown] = useState("");
  const answer = areaAnswer(town);
  const current = REQUESTS.find((r) => r.id === req)!;
  const phone = BUSINESS.phones[0];

  return (
    <div className={styles.desk}>
      <aside className={styles.info} aria-label="Yard information for drivers">
        <h3 className={styles.small}>Our yards</h3>
        <ul className={styles.yards}>
          {BUSINESS.locations.map((l) => (
            <li key={l.id}>
              <strong>{l.label}</strong>
              <span>
                {l.street}, {l.city}, {l.region} {l.postalCode}
              </span>
              <a href={directions(`Geo Pallet Ltd, ${l.street}, ${l.city}, BC ${l.postalCode}`)} target="_blank" rel="noopener noreferrer">
                Get directions →
              </a>
            </li>
          ))}
        </ul>

        <h3 className={styles.small}>Yard hours</h3>
        <dl className={styles.hours}>
          <dt>Monday to Thursday</dt>
          <dd>7:00 am – 4:00 pm</dd>
          <dt>Friday</dt>
          <dd>7:00 am – 3:00 pm</dd>
          <dt>Saturday and Sunday</dt>
          <dd>Closed</dd>
        </dl>
        <p className={styles.call}>
          Running late or need help on the way? Call <a href={`tel:${phone.tel}`}>{phone.label}</a>.
        </p>

        <h3 className={styles.small}>Do we deliver to you?</h3>
        <label className={styles.checkLabel} htmlFor="area-town">
          Type your city or town
        </label>
        <input
          id="area-town"
          className={styles.checkInput}
          type="text"
          list="area-towns"
          value={town}
          onChange={(e) => setTown(e.target.value)}
          placeholder="e.g. Abbotsford"
          autoComplete="address-level2"
        />
        <datalist id="area-towns">
          {[...LOWER_MAINLAND, ...WASHINGTON].map((t) => (
            <option key={t} value={t} />
          ))}
        </datalist>
        <p className={`${styles.answer} ${answer ? styles[answer.tone] : ""}`} aria-live="polite">
          {answer?.text ?? "We deliver across the Lower Mainland and to U.S. border areas in Washington."}
        </p>
      </aside>

      <div className={styles.requests}>
        <div className={styles.tabs} role="tablist" aria-label="Choose a request">
          {REQUESTS.map((r) => (
            <button
              key={r.id}
              type="button"
              role="tab"
              id={`req-${r.id}`}
              aria-selected={r.id === req}
              aria-controls="req-panel"
              className={styles.tab}
              onClick={() => setReq(r.id)}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div id="req-panel" role="tabpanel" aria-labelledby={`req-${req}`} className={styles.panel}>
          <p className={styles.panelIntro}>
            {req === "appointment"
              ? "Picking up or dropping off pallets? Tell us when you'd like to come and our office will confirm the time."
              : req === "pickup"
                ? "Have used pallets? We buy and pick them up. Tell us where and how many."
                : "Need pallets every week or every month? Tell us what and how often, and we'll set up a schedule."}
          </p>
          {req === "appointment" && BUSINESS.bookingUrl ? (
            <p className={styles.booking}>
              Want a time right away?{" "}
              <a href={BUSINESS.bookingUrl} target="_blank" rel="noopener noreferrer">
                Pick a slot in our booking calendar →
              </a>
            </p>
          ) : null}
          <SchemaForm key={current.id} schema={current.schema} idPrefix={`lg-${current.id}`} />
          <p className={styles.note}>
            For a pallet order, use the <Link href="/#form">quote form</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
