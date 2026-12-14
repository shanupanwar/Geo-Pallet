"use client";

import { Download, FileDown } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import quoteSchema from "@/content/forms/quote.json";
import { carryFiles, detailedFormHref, newQuoteRef, savePrefill, saveReturn } from "@/lib/prefill";
import { BASE_PATH, withBase } from "@/lib/site";
import Icon from "@/components/shared/Icon";
import SchemaForm, { type FormSchema } from "./SchemaForm";

/** Current page path inside the site (without the /Geo-Pallet test prefix). */
const sitePath = () => window.location.pathname.slice(BASE_PATH.length) || "/";

/**
 * The short quote form. After sending, it offers the detailed pallet form for the chosen
 * pallet type, with the visitor's name, email and phone already filled in.
 * With `freeGuide` (homepage), the thank-you also offers the free Pallet Buyer's Checklist PDF as a small link.
 */
export const GUIDE_PDF = "/guides/geo-pallet-pallet-buyers-checklist.pdf";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
  }
}

/** After sending: the reference number, the offer to add exact specifications (always) and the free toolkit PDF. */
export function QuoteNext({ v, freeGuide, from, quoteRef, pending = false }: { v: Record<string, string | undefined>; freeGuide: boolean; from: string; quoteRef?: string; pending?: boolean }) {
  // thank-you gift: a clear framed row with the free checklist (a link, not a second button: one main action)
  const gift = (
    <a className="quote-gift" href={withBase(GUIDE_PDF)} download aria-label="Download the free Pallet Buyer's Toolkit (PDF)">
      <FileDown className="quote-gift-icon" aria-hidden="true" strokeWidth={1.6} />
      <span>
        <span className="quote-gift-kicker">A thank-you from us</span>
        <strong>Pallet Buyer&rsquo;s Toolkit</strong>
        <span className="quote-gift-text">Free PDF: spec sheet, receiving checklist, cost worksheet and export guide.</span>
      </span>
      {/* download icon only, no word, no button (owner, 2026-12-13); the whole box downloads */}
      <Download className="quote-gift-dl" strokeWidth={1.8} aria-hidden="true" />
    </a>
  );
  const refLine = quoteRef ? (
    <p className="quote-ref">
      Your reference number: <strong>{quoteRef}</strong>
    </p>
  ) : pending ? (
    <p className="quote-ref" aria-live="polite">
      Your reference number is on its way…
    </p>
  ) : null;
  // the detailed form is always offered (owner, 2026-12-13): the matching form when the pallet has one, otherwise the
  // form page with its style picker (custom pallets, crates, recycled, "Not sure")
  const exact = detailedFormHref(v.pallet);
  const href = exact || "/pallet-inquiry-forms/";
  return (
    <div className="quote-next">
      {refLine}
      <p>
        <strong>Want an exact price?</strong>{" "}
        {exact
          ? "Add your pallet specifications (sizes, boards, stringers)."
          : "Choose the pallet style closest to yours and add your sizes, or upload a drawing or photo."}{" "}
        Your contact details are already filled in.
      </p>
      <Link
        href={href}
        className="btn btn-gradient"
        onClick={() => {
          savePrefill({ name: v.name, email: v.email, phone: v.phone, company: v.company, heat: v.heat, qty: v.qty, often: v.often, ref: quoteRef });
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
  const s = compact ? { ...schema, fields: schema.fields.map((f) => ({ ...f, width: "full" as const })) } : schema;
  // "Order Now" on the Products page links here as /?pallet=Crate#form: start with that product chosen
  const [preset, setPreset] = useState("");
  const [quoteRef] = useState(newQuoteRef); // shown the moment the quote is sent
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
      // the thank-you, reference number and the offer to add exact specifications show right here (owner, 2026-12-12)
      instant
      linkRef={quoteRef}
      next={(v, ref, pending) => <QuoteNext v={v} freeGuide={freeGuide} from={`${sitePath()}#form`} quoteRef={ref} pending={pending} />}
      onSent={(_v, _ref, files) => {
        // drawings and photos go along to the detailed form if the visitor adds exact specifications
        carryFiles(files || {});
        // reports the quote request to Google Analytics / Tag Manager once one is installed (none yet)
        window.gtag?.("event", "generate_lead", { form: "quote" });
        window.dataLayer?.push({ event: "quote_submitted" });
      }}
    />
  );
}
