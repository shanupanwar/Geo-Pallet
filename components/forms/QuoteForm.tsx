"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import quoteSchema from "@/content/forms/quote.json";
import { carryFiles, detailedFormHref, newQuoteRef, savePrefill, saveReturn } from "@/lib/prefill";
import { BASE_PATH } from "@/lib/site";
import Icon from "@/components/shared/Icon";
import SchemaForm, { type FormSchema } from "./SchemaForm";

/** Current page path inside the site (without the /Geo-Pallet test prefix). */
const sitePath = () => window.location.pathname.slice(BASE_PATH.length) || "/";

/**
 * The short quote form. After sending, it offers the detailed pallet form for the chosen
 * pallet type, with the visitor's name, email and phone already filled in.
 * (The free toolkit PDF in the thank-you was removed by the owner, 2026-12-19.)
 */

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
  }
}

/** After sending: the reference number and the offer to add exact specifications (always). */
export function QuoteNext({ v, from, quoteRef, pending = false }: { v: Record<string, string | undefined>; from: string; quoteRef?: string; pending?: boolean }) {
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
    </div>
  );
}

export default function QuoteForm({
  idPrefix = "quote",
  compact = false,
}: {
  idPrefix?: string;
  compact?: boolean;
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
      next={(v, ref, pending) => <QuoteNext v={v} from={`${sitePath()}#form`} quoteRef={ref} pending={pending} />}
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
