import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import ThanksNext from "@/components/ThanksNext";
import { pageMetadata } from "@/lib/seo";
import { BUSINESS } from "@/lib/site";

/**
 * Thank-you page after the short quote form (owner, 2026-12-09): its own address so quote requests can be counted later.
 * Never in Google (noindex) and not in the sitemap. No reply-time promise (owner: don't invent promises).
 */
export const metadata: Metadata = {
  ...pageMetadata({
    title: "Thank You | Geo Pallet",
    description: "Thanks for your pallet quote request. Our team will get back to you shortly.",
    path: "/thank-you/",
    noindex: true,
  }),
  other: { "geo-sitemap": "exclude" },
};

export default function ThankYouPage() {
  const phone = BUSINESS.phones[0];
  return (
    <section className="section" style={{ paddingTop: "var(--hero-top)" }}>
      <div className="container narrow center" style={{ paddingBottom: 80 }}>
        <CheckCircle2 strokeWidth={1.5} aria-hidden="true" style={{ width: 52, height: 52, color: "var(--gold)", margin: "0 auto 18px" }} />
        <h1 className="h-lg">Thank you, we&apos;ve received your request.</h1>
        <p className="lead">
          Our team will get back to you shortly. Need it sooner? Call <a href={`tel:${phone.tel}`}>{phone.label}</a> (Mon–Thu 7 am – 4 pm,
          Fri 7 am – 3 pm).
        </p>
        <ThanksNext />
        <div className="btn-row" style={{ justifyContent: "center", marginTop: 28 }}>
          <Link href="/" className="btn btn-ghost">Back to home</Link>
          <Link href="/blogs-geopallet/" className="btn btn-ghost">Browse pallet guides</Link>
        </div>
      </div>
    </section>
  );
}
