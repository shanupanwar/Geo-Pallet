"use client";

import { useState } from "react";
import styles from "./AreaCheck.module.css";

/**
 * Contact → Our Yards: "Do we deliver to you?" (owner, 2026-12-04). Understands a town, a province or state, or a
 * postal / ZIP code, and says no straight away when the place is outside our area (Lower Mainland of BC + Washington
 * border towns). No prices or promises, only the area.
 */

// Lower Mainland (Metro Vancouver + Fraser Valley) towns and neighbourhoods: yes.
const LOWER_MAINLAND = [
  "Vancouver", "North Vancouver", "West Vancouver", "Burnaby", "Richmond", "Steveston", "Surrey", "South Surrey", "Cloverdale",
  "Newton", "Guildford", "Fleetwood", "Whalley", "Port Kells", "Delta", "North Delta", "Ladner", "Tsawwassen", "Annacis Island",
  "Langley", "Langley Township", "Fort Langley", "Walnut Grove", "Murrayville", "Brookswood", "Willoughby", "Aldergrove",
  "White Rock", "New Westminster", "Coquitlam", "Port Coquitlam", "Port Moody", "Anmore", "Belcarra", "Maple Ridge",
  "Pitt Meadows", "Abbotsford", "Clearbrook", "Matsqui", "Mission", "Chilliwack", "Sardis",
];
// Washington border towns: we serve them, call to confirm.
const WASHINGTON = ["Blaine", "Birch Bay", "Lynden", "Ferndale", "Bellingham", "Sumas", "Everson", "Point Roberts"];
const REGIONS_YES = ["Lower Mainland", "Metro Vancouver", "Greater Vancouver", "Fraser Valley"];

// Provinces, territories and U.S. states we don't serve: no. (Short codes only count when typed on their own or after a comma.)
const OUTSIDE: [string, string[]][] = [
  ["Alberta", ["ab"]], ["Saskatchewan", ["sk"]], ["Manitoba", ["mb"]], ["Ontario", ["on"]], ["Quebec", ["qc"]],
  ["New Brunswick", ["nb"]], ["Nova Scotia", ["ns"]], ["Prince Edward Island", ["pe", "pei"]], ["Newfoundland and Labrador", ["nl"]],
  ["Newfoundland", []], ["Labrador", []], ["Yukon", ["yt"]], ["Northwest Territories", ["nt", "nwt"]], ["Nunavut", ["nu"]],
  ["Oregon", ["or"]], ["Idaho", ["id"]], ["California", ["ca"]], ["Montana", ["mt"]], ["Alaska", ["ak"]], ["Nevada", ["nv"]],
  ["Arizona", ["az"]], ["Utah", ["ut"]], ["Texas", ["tx"]], ["Colorado", ["co"]], ["New York", ["ny"]], ["Florida", ["fl"]],
  ["Illinois", ["il"]], ["Michigan", ["mi"]], ["Minnesota", ["mn"]], ["Wyoming", ["wy"]], ["Ohio", ["oh"]],
  ["Georgia", ["ga"]], ["Pennsylvania", ["pa"]], ["New Jersey", ["nj"]], ["North Carolina", ["nc"]], ["Virginia", ["va"]],
  ["Hawaii", ["hi"]], ["New Mexico", ["nm"]], ["North Dakota", ["nd"]], ["South Dakota", ["sd"]], ["Nebraska", ["ne"]],
  ["Kansas", ["ks"]], ["Oklahoma", ["ok"]], ["Missouri", ["mo"]], ["Iowa", ["ia"]], ["Wisconsin", ["wi"]], ["Indiana", ["in"]],
  ["Kentucky", ["ky"]], ["Tennessee", ["tn"]], ["Arkansas", ["ar"]], ["Louisiana", ["la"]], ["Mississippi", ["ms"]],
  ["Alabama", ["al"]], ["South Carolina", ["sc"]], ["West Virginia", ["wv"]], ["Maryland", ["md"]], ["Delaware", ["de"]],
  ["Massachusetts", ["ma"]], ["Connecticut", ["ct"]], ["Rhode Island", ["ri"]], ["Vermont", ["vt"]], ["New Hampshire", ["nh"]],
  ["Maine", ["me"]], ["Mexico", []], ["United Kingdom", ["uk"]], ["India", []],
];

// Canadian postal codes: Lower Mainland areas (first three characters). Other provinces start with another letter.
const LM_POSTAL =
  /^v(1m|2[prstvwxyz]|3[abceghjklmnrstvwxyz]|4[abcegklmnprwxz]|5[a-z]|6[a-z]|7[a-z])$/;
const PROVINCE_BY_LETTER: Record<string, string> = {
  a: "Newfoundland and Labrador", b: "Nova Scotia", c: "Prince Edward Island", e: "New Brunswick", g: "Quebec", h: "Quebec",
  j: "Quebec", k: "Ontario", l: "Ontario", m: "Ontario", n: "Ontario", p: "Ontario", r: "Manitoba", s: "Saskatchewan",
  t: "Alberta", x: "the Northwest Territories or Nunavut", y: "Yukon",
};
// U.S. ZIP codes of the Washington border towns we serve.
const WA_ZIPS: Record<string, string> = {
  "98225": "Bellingham", "98226": "Bellingham", "98227": "Bellingham", "98228": "Bellingham", "98229": "Bellingham",
  "98230": "Blaine", "98231": "Blaine", "98264": "Lynden", "98248": "Ferndale", "98295": "Sumas", "98247": "Everson", "98281": "Point Roberts",
};

type Answer = { tone: "yes" | "maybe" | "no" | "info"; text: string } | null;

const norm = (s: string) => s.toLowerCase().replace(/[.']/g, "").replace(/\s+/g, " ").trim();
const has = (text: string, name: string) => new RegExp(`(^|[^a-z])${norm(name)}([^a-z]|$)`).test(text);
/** How many letters differ between two words (added, removed or changed). */
function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cur = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
  }
  return row[b.length];
}

const SORRY_TAIL = "We deliver across the Lower Mainland of BC and to Washington border towns.";

function areaAnswer(input: string): Answer {
  const q = norm(input);
  if (q.length < 2) return null;

  // Canadian postal code (first three characters are enough)
  const pc = q.replace(/\s/g, "").match(/^([a-z]\d[a-z])(\d[a-z]\d)?$/);
  if (pc) {
    const fsa = pc[1];
    if (LM_POSTAL.test(fsa)) return { tone: "yes", text: `Yes, ${fsa.toUpperCase()} is in the Lower Mainland and we deliver there. The delivery price depends on distance and quantity and is shown in your quote.` };
    if (fsa[0] === "v") return { tone: "no", text: `Sorry, ${fsa.toUpperCase()} is outside the Lower Mainland, so we don't deliver there. ${SORRY_TAIL}` };
    const prov = PROVINCE_BY_LETTER[fsa[0]];
    return { tone: "no", text: `Sorry, that postal code is in ${prov ?? "another province"}. ${SORRY_TAIL}` };
  }
  // U.S. ZIP code
  const zip = q.match(/^(\d{5})(-\d{4})?$/);
  if (zip) {
    const town = WA_ZIPS[zip[1]];
    if (town) return { tone: "maybe", text: `${town} is in the Washington border area we serve. Call us to confirm your address.` };
    return { tone: "no", text: `Sorry, that ZIP code is outside our delivery area. ${SORRY_TAIL}` };
  }
  if (/^\d+$/.test(q)) return null; // still typing a number

  // Known towns (longest names first, so "North Vancouver" wins over "Vancouver")
  const byLength = (a: string, b: string) => b.length - a.length;
  const parts = q.split(",").map((p) => p.trim());
  const inUS = parts.slice(1).some((p) => ["wa", "washington", "usa", "us"].includes(p)); // e.g. "Vancouver, WA" is not our Vancouver
  const region = REGIONS_YES.find((t) => has(q, t));
  if (region) return { tone: "yes", text: `Yes, we deliver across the ${region}. The delivery price depends on distance and quantity and is shown in your quote.` };
  const lm = inUS ? undefined : [...LOWER_MAINLAND].sort(byLength).find((t) => has(q, t));
  if (lm) return { tone: "yes", text: `Yes, we deliver to ${lm}. The delivery price depends on distance and quantity and is shown in your quote.` };
  const wa = [...WASHINGTON].sort(byLength).find((t) => has(q, t));
  if (wa) return { tone: "maybe", text: `${wa} is in the Washington border area we serve. Call us to confirm your address.` };

  // Small typos ("Langly", "Abbotsfrod"): closest known town, 1 letter off for short names, 2 for longer ones
  const typed = parts[0];
  const near = (list: string[]) =>
    list
      .map((t) => ({ t, d: distance(typed, norm(t)) }))
      .filter(({ t, d }) => d <= (t.length >= 7 ? 2 : 1))
      .sort((x, y) => x.d - y.d)[0]?.t;
  const lmNear = inUS ? undefined : near(LOWER_MAINLAND);
  if (lmNear) return { tone: "yes", text: `Did you mean ${lmNear}? Yes, we deliver to ${lmNear}. The delivery price depends on distance and quantity and is shown in your quote.` };
  const waNear = near(WASHINGTON);
  if (waNear) return { tone: "maybe", text: `Did you mean ${waNear}? It is in the Washington border area we serve. Call us to confirm your address.` };

  // Provinces and states we don't serve (full name anywhere, short code alone or after a comma)
  const outside = OUTSIDE.find(([name, codes]) => has(q, name) || codes.some((c) => parts.includes(c)));
  if (outside) return { tone: "no", text: `Sorry, we don't deliver to ${outside[0]}. ${SORRY_TAIL}` };

  const all = [...LOWER_MAINLAND, ...WASHINGTON, ...REGIONS_YES, "British Columbia", "Washington", ...OUTSIDE.map(([n]) => n)];
  if (all.some((t) => norm(t).startsWith(q) && norm(t) !== q)) return null; // still typing a name we know

  // Only the province or state given
  if (parts.every((p) => ["bc", "british columbia", "canada"].includes(p)))
    return { tone: "info", text: "In British Columbia we deliver across the Lower Mainland. Type your city or postal code to check." };
  if (parts.every((p) => ["wa", "washington", "washington state", "usa", "us", "united states"].includes(p)))
    return { tone: "info", text: "In Washington we deliver to towns near the border, such as Blaine, Lynden and Bellingham. Type your town or ZIP code to check." };

  // Anything else (other BC towns such as Kelowna or Victoria, other Washington towns, other places): no
  return {
    tone: "no",
    text: `Sorry, we don't deliver there. ${SORRY_TAIL} If you are in one of those areas, check the spelling or call us.`,
  };
}

export default function AreaCheck() {
  const [town, setTown] = useState("");
  const answer = areaAnswer(town);
  return (
    <div className={styles.check}>
      <h3 className={styles.title}>Do we deliver to you?</h3>
      <label className={styles.label} htmlFor="area-town">
        Type your city, province or postal code
      </label>
      <input
        id="area-town"
        className={styles.input}
        type="text"
        list="area-towns"
        value={town}
        onChange={(e) => setTown(e.target.value)}
        placeholder="e.g. Abbotsford, Alberta or V3S"
        autoComplete="off"
      />
      <datalist id="area-towns">
        {[...LOWER_MAINLAND, ...WASHINGTON].map((t) => (
          <option key={t} value={t} />
        ))}
      </datalist>
      <p className={`${styles.answer} ${answer ? styles[answer.tone] : ""}`} aria-live="polite">
        {answer?.text ?? "We deliver across the Lower Mainland of BC and to Washington border towns."}
      </p>
    </div>
  );
}
