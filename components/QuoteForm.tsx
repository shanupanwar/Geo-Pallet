"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import quoteSchema from "@/content/forms/quote.json";
import { detailedFormHref, savePrefill, saveReturn } from "@/lib/prefill";
import { BASE_PATH, withBase } from "@/lib/site";
import Icon from "./Icon";
import SchemaForm, { type FormSchema } from "./SchemaForm";

/** Current page path inside the site (without the /Geo-Pallet test prefix). */
const sitePath = () => window.location.pathname.slice(BASE_PATH.length) || "/";

/**
 * The short quote form. After sending, it offers the detailed pallet form for the chosen
 * pallet type, with the visitor's name, email and phone already filled in.
 * With `freeGuide` (homepage), the thank-you also offers the free Pallet Buyer's Checklist PDF as a small link.
 */
export const GUIDE_PDF = "/guides/geo-pallet-pallet-buyers-checklist.pdf";

/** What a sent quote request hands to the /thank-you/ page (sessionStorage, this browser tab only). */
const THANKS_KEY = "gp-thanks";
export type Sent = { pallet?: string; name?: string; email?: string; phone?: string; company?: string; heat?: string; from: string; freeGuide: boolean };
export function readSent(): Sent | null {
  try {
    const raw = sessionStorage.getItem(THANKS_KEY);
    return raw ? (JSON.parse(raw) as Sent) : null;
  } catch {
    return null;
  }
}

/** After sending: the offer to add exact specifications (pallets with a detailed form) and the free checklist PDF. */
export function QuoteNext({ v, freeGuide, from }: { v: Record<string, string | undefined>; freeGuide: boolean; from: string }) {
  const gift = (
    <p className="quote-gift">
      As a thank-you, here&rsquo;s our free{" "}
      <a href={withBase(GUIDE_PDF)} download>
        Pallet Buyer&rsquo;s Checklist (PDF)
      </a>
      .
    </p>
  );
  const href = detailedFormHref(v.pallet);
  // custom pallets, crates and recycled pallets have no detailed form: just say thanks
  if (!href) return freeGuide ? <div className="quote-next">{gift}</div> : null;
  return (
    <div className="quote-next">
      <p>
        <strong>Want an exact price?</strong> Add your pallet specifications (sizes, boards, stringers). Your contact details are
        already filled in.
      </p>
      <Link
        href={href}
        className="btn btn-gradient"
        onClick={() => {
          savePrefill({ name: v.name, email: v.email, phone: v.phone, company: v.company, heat: v.heat });
          saveReturn(from);
        }}
      >
        Add exact specifications <span className="btn-dot"><Icon name="arrowRight" /></span>
      </Link>
      {freeGuide ? gift : null}
    </div>
  );
}

export default function QuoteForm({
  idPrefix = "quote",
  compact = false,
  freeGuide = false,
}: {
  idPrefix?: string;
  compact?: boolean;
  freeGuide?: boolean;
}) {
  const schema = quoteSchema as FormSchema;
  const router = useRouter();
  const s = compact ? { ...schema, fields: schema.fields.map((f) => ({ ...f, width: "full" as const })) } : schema;
  // "Order Now" on the Products page links here as /?pallet=Crate#form: start with that product chosen
  const [preset, setPreset] = useState("");
  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get("pallet") || "";
    const choices = schema.fields.find((f) => f.id === "pallet")?.choices || [];
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from the address after loading
    if (choices.includes(want)) setPreset(want);
  }, [schema]);
  return (
    <SchemaForm
      key={preset}
      schema={s}
      idPrefix={idPrefix}
      initialValues={preset ? { pallet: preset } : undefined}
      // until the forms are connected, the offer still shows here; once sent, the visitor goes to /thank-you/
      next={(v) => <QuoteNext v={v} freeGuide={freeGuide} from={`${sitePath()}#form`} />}
      onSent={(v) => {
        const sent: Sent = { pallet: v.pallet, name: v.name, email: v.email, phone: v.phone, company: v.company, heat: v.heat, from: `${sitePath()}#form`, freeGuide };
        try {
          sessionStorage.setItem(THANKS_KEY, JSON.stringify(sent));
        } catch {
          /* private mode: the thank-you page then shows the plain message */
        }
        router.push("/thank-you/");
      }}
    />
  );
}
