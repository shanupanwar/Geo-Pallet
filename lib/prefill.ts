/**
 * Carries a visitor's details from the short quote form to the detailed pallet form,
 * so they don't type their name, email and phone twice. Kept only for this browser tab.
 */
import type { FieldDef } from "@/components/forms/SchemaForm";

const KEY = "geo-quote-prefill";

/** `ref` = the quote request's reference number (e.g. "Q-1042"), so the detailed form is linked to it in the Sheet. */
export type Prefill = { name?: string; email?: string; phone?: string; company?: string; heat?: string; ref?: string };

/** Short-form pallet choice -> detailed form (only these types have one). */
const DETAILED: Record<string, string> = {
  "2 way pallet": "2 Way Pallet",
  "4 way pallet": "4 Way Pallet",
  "skid pallet": "Skid Pallet",
  "block pallet": "Block Pallet",
  "wing pallet": "Wing Pallet",
  "wood cribbing": "Cribbing",
};

/** Address of the detailed form for the pallet type chosen in the short form (null when it has none). */
export function detailedFormHref(pallet: string | undefined): string | null {
  const label = DETAILED[(pallet || "").trim().toLowerCase().replace(/-/g, " ")];
  return label ? `/pallet-inquiry-forms/?selected=${label.replace(/ /g, "+")}` : null;
}

export function savePrefill(p: Prefill) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* private browsing: just skip pre-filling */
  }
}

export function readPrefill(): Prefill | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Prefill) : null;
  } catch {
    return null;
  }
}

/** Turn saved details into starting values for a detailed form (matched by field type and label). */
export function prefillValues(fields: FieldDef[], p: Prefill | null): Record<string, string> {
  if (!p) return {};
  const v: Record<string, string> = {};
  for (const f of fields) {
    const label = (f.label || "").toLowerCase();
    if (f.type === "name" && p.name && f.parts?.length) {
      const [first, ...rest] = p.name.trim().split(/\s+/);
      v[`${f.id}.${f.parts[0].key}`] = first;
      if (f.parts[1]) v[`${f.id}.${f.parts[1].key}`] = rest.join(" ");
    } else if (f.type === "email" && p.email) v[f.id] = p.email;
    else if (f.type === "phone" && p.phone) v[f.id] = p.phone;
    else if (f.type === "select" && label.startsWith("company/individual") && p.company) v[f.id] = "Company";
    else if (f.type === "text" && label.startsWith("company name") && p.company) v[f.id] = p.company;
    else if (f.type === "select" && label.startsWith("heat treated") && p.heat && f.choices?.includes(p.heat)) v[f.id] = p.heat;
  }
  return v;
}

/* ---- Where to send the visitor back to from the detailed quote form (owner, 2026-12-01) ---- */
const RETURN_KEY = "geo-quote-return";

/** Remember the page the visitor came from (path inside the site, e.g. "/" or "/custom-pallets-british-columbia/#block"). */
export function saveReturn(path: string) {
  try {
    sessionStorage.setItem(RETURN_KEY, path);
  } catch {
    /* private browsing */
  }
}

/** The page to go back to: what was saved, else the previous page on this site, else the homepage. */
export function readReturn(basePath = ""): string {
  try {
    const saved = sessionStorage.getItem(RETURN_KEY);
    if (saved) return saved;
  } catch {
    /* ignore */
  }
  try {
    const ref = document.referrer ? new URL(document.referrer) : null;
    if (ref && ref.origin === window.location.origin) {
      let path = ref.pathname + ref.hash;
      if (basePath && path.startsWith(basePath)) path = path.slice(basePath.length) || "/";
      if (!path.startsWith("/pallet-inquiry-forms")) return path;
    }
  } catch {
    /* ignore */
  }
  return "/";
}

/** Short name for a return page, used in "Back to …". */
export function returnLabel(path: string): string {
  const p = path.split("#")[0];
  if (p === "/" || p === "") return "Home";
  if (p.startsWith("/custom-pallets-british-columbia")) return "Products";
  if (p.startsWith("/pallet-supplier-british-columbia")) return "Services";
  if (p.startsWith("/contact")) return "Contact";
  if (p.startsWith("/about")) return "About";
  if (p.startsWith("/blogs-geopallet") || p.startsWith("/category")) return "Blogs";
  return "previous page";
}
