"use client";

import { useEffect, useState } from "react";
import { QuoteNext, readSent, type Sent } from "./QuoteForm";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: Record<string, unknown>[];
  }
}

/**
 * On the /thank-you/ page: the same next step the form used to show (add exact specifications, free checklist), read
 * from what the visitor just sent. Also reports the quote request to Google Analytics / Tag Manager once one is
 * installed (nothing is installed yet, so this does nothing for now).
 */
export default function ThanksNext() {
  const [sent, setSent] = useState<Sent | null>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => setSent(readSent()));
    window.gtag?.("event", "generate_lead", { form: "quote" });
    window.dataLayer?.push({ event: "quote_submitted" });
    return () => cancelAnimationFrame(id);
  }, []);
  if (!sent) return null;
  return (
    <div style={{ marginTop: 28, textAlign: "left" }}>
      <QuoteNext v={{ pallet: sent.pallet, name: sent.name, email: sent.email, phone: sent.phone, company: sent.company, heat: sent.heat }} freeGuide={sent.freeGuide} from={sent.from} />
    </div>
  );
}
