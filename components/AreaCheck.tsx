"use client";

import { useState } from "react";
import styles from "./AreaCheck.module.css";

/** Contact → Our Yards: "Do we deliver to you?" town check (owner, 2026-12-04). No prices or promises, only the area. */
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

export default function AreaCheck() {
  const [town, setTown] = useState("");
  const answer = areaAnswer(town);
  return (
    <div className={styles.check}>
      <h3 className={styles.title}>Do we deliver to you?</h3>
      <label className={styles.label} htmlFor="area-town">
        Type your city or town
      </label>
      <input
        id="area-town"
        className={styles.input}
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
    </div>
  );
}
