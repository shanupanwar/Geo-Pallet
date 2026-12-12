import { Check } from "lucide-react";
import { Breadcrumbs, Eyebrow } from "@/components/shared/Blocks";
import { Suspense } from "react";
import InquiryForms, { ReturnLink } from "@/components/forms/InquiryForms";
import JsonLd from "@/components/shared/JsonLd";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { BUSINESS } from "@/lib/site";
import styles from "./inquiry.module.css";

export const metadata = pageMetadata({
  title: "Pallet Quote Request Form | Geo Pallet Ltd.",
  description:
    "Request a quote for new or custom wooden pallets from Geo Pallet. Share your pallet type, size, quantity and delivery needs in British Columbia.",
  path: "/pallet-inquiry-forms/",
});

export default function InquiryPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Pallet Quote Request", path: "/pallet-inquiry-forms/" },
  ];
  return (
    <section className={styles.page}>
      <div className={`container ${styles.wrap}`}>
        <ReturnLink className={styles.back} />
        <Breadcrumbs items={crumbs} />
        <Eyebrow>Detailed quote</Eyebrow>
        <h1 className={styles.title}>Pallet Quote Request</h1>
        <p className={styles.intro}>
          Choose your pallet type and share the exact size, quantity and delivery details. The more we know, the more accurate your quote.
        </p>
        <ul className={styles.steps}>
          <li>
            <Check strokeWidth={2.2} aria-hidden="true" />
            One form for each pallet type
          </li>
          <li>
            <Check strokeWidth={2.2} aria-hidden="true" />
            Add drawings or photos
          </li>
          <li>
            <Check strokeWidth={2.2} aria-hidden="true" />
            Prefer to talk? Call <a href={`tel:${BUSINESS.phones[0].tel}`}>{BUSINESS.phones[0].label}</a>
          </li>
        </ul>
        <Suspense fallback={<p className={styles.loading}>Loading the form…</p>}>
          <InquiryForms />
        </Suspense>
      </div>
      <JsonLd data={breadcrumbLd(crumbs)} />
    </section>
  );
}
