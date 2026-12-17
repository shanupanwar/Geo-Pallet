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
  // smaller Fraser Valley and Metro Vancouver places (owner, 2026-12-17: Hope and nearby towns must say yes)
  "Hope", "Agassiz", "Harrison Hot Springs", "Harrison", "Harrison Mills", "Rosedale", "Yarrow", "Cultus Lake", "Lindell Beach",
  "Vedder Crossing", "Promontory", "Ryder Lake", "Popkum", "Bridal Falls", "Laidlaw", "Deroche", "Dewdney", "Lake Errock",
  "Hatzic", "Silverdale", "Stave Falls", "Haney", "Hammond", "Albion", "Whonnock", "Ruskin", "Bradner", "Mount Lehman",
  "Huntingdon", "Glen Valley", "Milner", "Otter", "Crescent Beach", "Ocean Park", "Sunnyside", "Panorama Ridge",
  "Queensborough", "Sapperton", "Burquitlam", "Maillardville", "Ioco", "Deep Cove", "Lynn Valley", "Lions Bay", "Horseshoe Bay",
  "Sea Island", "UBC",
];
// Washington border towns: we serve them, call to confirm.
const WASHINGTON = [
  "Blaine", "Birch Bay", "Lynden", "Ferndale", "Bellingham", "Sumas", "Everson", "Point Roberts", "Custer", "Nooksack",
  "Deming", "Maple Falls",
];
const REGIONS_YES = ["Lower Mainland", "Metro Vancouver", "Greater Vancouver", "Fraser Valley"];
// Just past the Lower Mainland: call to confirm.
const EDGE_BC = ["Squamish", "Britannia Beach", "Yale", "Sunshine Valley"];
// Other British Columbia places: no.
const BC_OTHER = [
  "Whistler", "Pemberton", "Lillooet", "Victoria", "Langford", "Colwood", "Saanich", "Sooke", "Sidney", "Nanaimo", "Duncan",
  "Ladysmith", "Parksville", "Qualicum Beach", "Port Alberni", "Tofino", "Ucluelet", "Courtenay", "Comox", "Campbell River",
  "Port Hardy", "Powell River", "Sechelt", "Gibsons", "Bowen Island", "Salt Spring Island", "Kelowna", "West Kelowna",
  "Lake Country", "Peachland", "Summerland", "Penticton", "Oliver", "Osoyoos", "Keremeos", "Princeton", "Merritt", "Kamloops",
  "Vernon", "Armstrong", "Salmon Arm", "Sicamous", "Revelstoke", "Golden", "Invermere", "Cranbrook", "Kimberley", "Fernie",
  "Creston", "Nelson", "Castlegar", "Trail", "Rossland", "Grand Forks", "Williams Lake", "Quesnel", "100 Mile House",
  "Prince George", "Vanderhoof", "Burns Lake", "Smithers", "Terrace", "Kitimat", "Prince Rupert", "Fort St John",
  "Dawson Creek", "Fort Nelson", "Haida Gwaii",
];
// Other Washington places: no.
const WA_OTHER = [
  "Seattle", "Tacoma", "Spokane", "Everett", "Mount Vernon", "Burlington", "Sedro-Woolley", "Anacortes", "Oak Harbor",
  "Stanwood", "Arlington", "Marysville", "Lynnwood", "Edmonds", "Bothell", "Shoreline", "Bellevue", "Redmond", "Kirkland",
  "Renton", "Auburn", "Federal Way", "Puyallup", "Olympia", "Bremerton", "Port Angeles", "Port Townsend", "Yakima",
  "Wenatchee", "Ellensburg", "Kennewick", "Richland", "Pasco", "Walla Walla", "Moses Lake", "Longview", "Friday Harbor",
];
// Big cities elsewhere in Canada: no (named with their province).
const CITY_OUT: [string, string][] = [
  ["Calgary", "Alberta"], ["Edmonton", "Alberta"], ["Red Deer", "Alberta"], ["Lethbridge", "Alberta"], ["Regina", "Saskatchewan"],
  ["Saskatoon", "Saskatchewan"], ["Winnipeg", "Manitoba"], ["Toronto", "Ontario"], ["Ottawa", "Ontario"], ["Mississauga", "Ontario"],
  ["Hamilton", "Ontario"], ["Montreal", "Quebec"], ["Quebec City", "Quebec"], ["Halifax", "Nova Scotia"], ["Whitehorse", "Yukon"],
];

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
// V0M = rural Fraser Valley (Agassiz, Harrison, Deroche, Dewdney); Hope is V0X 1L…, Rosedale V0X 1X… (rest of V0X is further east).
const LM_POSTAL =
  /^v(0m|1m|2[prstvwxyz]|3[abceghjklmnrstvwxyz]|4[abcegklmnprswxz]|5[a-z]|6[a-z]|7[a-z])$/;
const LM_POSTAL_FULL = /^v0x1[lx]/; // Hope, Rosedale
const EDGE_POSTAL: Record<string, string> = { v0x: "the Hope area and towns further east", v8b: "Squamish" };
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
/** How many letters differ between two words (added, removed, changed or two swapped letters). */
function distance(a: string, b: string) {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

const SORRY_TAIL = "We deliver across the Lower Mainland of BC and to Washington border towns.";

function areaAnswer(input: string): Answer {
  const q = norm(input);
  if (q.length < 2) return null;

  // Canadian postal code anywhere in what was typed, whole or partly typed ("V3S", "V3S 1", "Surrey, BC V3S 1A1")
  const pc = q.match(/(?:^|[^a-z0-9])([a-z]\d[a-z])\s?-?(\d(?:[a-z]\d?)?)?(?=$|[^a-z0-9])/);
  if (pc) {
    const fsa = pc[1];
    const full = fsa + (pc[2] ?? "");
    const YES = "The delivery price depends on distance and quantity and is shown in your quote.";
    if (!LM_POSTAL.test(fsa) && LM_POSTAL_FULL.test(full))
      return { tone: "yes", text: `Yes, that postal code is in our delivery area (Hope and Rosedale). ${YES}` };
    if (LM_POSTAL.test(fsa))
      return { tone: "yes", text: `Yes, ${fsa.toUpperCase()} is in our delivery area (Lower Mainland and Fraser Valley). ${YES}` };
    if (EDGE_POSTAL[fsa]) {
      if (fsa === "v0x" && full.length < 5) return null; // wait for the rest: Hope starts V0X 1L
      return { tone: "maybe", text: `${fsa.toUpperCase()} covers ${EDGE_POSTAL[fsa]}. Call us to check if we can deliver to your address.` };
    }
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
  if (/^\d+$/.test(q) || /^[a-z]\d$/.test(q)) return null; // still typing a number or the start of a postal code

  const parts = q.split(",").map((p) => p.trim());
  const inUS = parts.slice(1).some((p) => ["wa", "washington", "usa", "us"].includes(p)); // e.g. "Vancouver, WA" is not our Vancouver

  // Every place we know, with its answer. Longest names first, so "North Vancouver" wins over "Vancouver".
  const PRICE = "The delivery price depends on distance and quantity and is shown in your quote.";
  const places: { name: string; answer: (n: string) => NonNullable<Answer> }[] = [
    ...REGIONS_YES.map((name) => ({ name, answer: (n: string) => ({ tone: "yes" as const, text: `Yes, we deliver across the ${n}. ${PRICE}` }) })),
    ...(inUS ? [] : LOWER_MAINLAND).map((name) => ({ name, answer: (n: string) => ({ tone: "yes" as const, text: `Yes, we deliver to ${n}. ${PRICE}` }) })),
    ...WASHINGTON.map((name) => ({ name, answer: (n: string) => ({ tone: "maybe" as const, text: `${n} is in the Washington border area we serve. Call us to confirm your address.` }) })),
    ...EDGE_BC.map((name) => ({ name, answer: (n: string) => ({ tone: "maybe" as const, text: `${n} is just outside the Lower Mainland. Call us to check if we can deliver.` }) })),
    ...BC_OTHER.map((name) => ({ name, answer: (n: string) => ({ tone: "no" as const, text: `Sorry, we don't deliver to ${n}. ${SORRY_TAIL}` }) })),
    ...WA_OTHER.map((name) => ({ name, answer: (n: string) => ({ tone: "no" as const, text: `Sorry, we don't deliver to ${n}. In Washington we only deliver to towns near the border, such as Blaine, Lynden and Bellingham.` }) })),
    ...CITY_OUT.map(([name, prov]) => ({ name, answer: (n: string) => ({ tone: "no" as const, text: `Sorry, ${n} is in ${prov} and we don't deliver there. ${SORRY_TAIL}` }) })),
    ...OUTSIDE.map(([name]) => ({ name, answer: (n: string) => ({ tone: "no" as const, text: `Sorry, we don't deliver to ${n}. ${SORRY_TAIL}` }) })),
  ].sort((x, y) => y.name.length - x.name.length);

  // 1. Exact place name anywhere in what was typed
  const exact = places.find((p) => has(q, p.name));
  if (exact) return exact.answer(exact.name);
  // Province or state short codes ("Calgary, AB")
  const code = OUTSIDE.find(([, codes]) => codes.some((c) => parts.includes(c)));
  if (code) return { tone: "no", text: `Sorry, we don't deliver to ${code[0]}. ${SORRY_TAIL}` };

  // 2. Only the province or state given
  if (parts.every((p) => ["bc", "british columbia", "canada"].includes(p)))
    return { tone: "info", text: "In British Columbia we deliver across the Lower Mainland. Type your city or postal code to check." };
  if (parts.every((p) => ["wa", "washington", "washington state", "usa", "us", "united states"].includes(p)))
    return { tone: "info", text: "In Washington we deliver to towns near the border, such as Blaine, Lynden and Bellingham. Type your town or ZIP code to check." };

  // 3. Still typing the start of a name we know: wait
  const names = [...places.map((p) => p.name), "British Columbia", "Washington"];
  if (names.some((t) => norm(t).startsWith(q) && norm(t) !== q)) return null;

  // 4. Spelling mistakes ("Langly", "Kelowana", "Seatle", "Albrta"): the closest known place
  const typed = parts[0];
  const allowed = (len: number) => (len <= 4 ? 1 : len <= 8 ? 2 : 3);
  const near = places
    .map((p) => ({ p, d: distance(typed, norm(p.name)) }))
    .filter(({ p, d }) => d <= allowed(p.name.length) && d < typed.length / 2)
    .sort((x, y) => x.d - y.d)[0]?.p;
  if (near) {
    const a = near.answer(near.name);
    return { tone: a.tone, text: `Did you mean ${near.name}? ${a.text}` };
  }

  // 5. A place we don't know in Washington: only border towns
  if (inUS)
    return { tone: "no", text: "Sorry, we don't deliver there. In Washington we only deliver to towns near the border, such as Blaine, Lynden and Bellingham." };
  // 6. A place we don't know (a small town or a spelling we can't match): don't say no, ask for the postal code
  return {
    tone: "info",
    text: "We couldn't find that place. Try your postal code (for example V3S 1A1), or call us and we'll check for you.",
  };
}

export default function AreaCheck() {
  const [town, setTown] = useState("");
  const answer = areaAnswer(town);
  return (
    <div className={styles.check}>
      <h3 className={styles.title}>Check your delivery location</h3>
      <label className={styles.label} htmlFor="area-town">
        Enter your city, postal code or province
      </label>
      <input
        id="area-town"
        className={styles.input}
        type="text"
        value={town}
        onChange={(e) => setTown(e.target.value)}
        placeholder="e.g. Abbotsford, V3S 1A1 or BC"
        autoComplete="off"
      />
      <p className={`${styles.answer} ${answer ? styles[answer.tone] : ""}`} aria-live="polite">
        {answer?.text ?? "We deliver across the Lower Mainland of BC and to Washington border towns."}
      </p>
    </div>
  );
}
