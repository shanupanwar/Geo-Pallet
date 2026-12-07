import { Forklift, Hammer, MapPin, Package, Wrench } from "lucide-react";
import { Breadcrumbs, Eyebrow } from "@/components/Blocks";
import JsonLd from "@/components/JsonLd";
import SchemaForm, { type FormSchema } from "@/components/SchemaForm";
import careersSchema from "@/content/forms/careers.json";
import { breadcrumbLd, pageMetadata } from "@/lib/seo";
import { BUSINESS } from "@/lib/site";
import styles from "./careers.module.css";

export const metadata = pageMetadata({
  title: "Careers | Pallet Builder and Forklift Jobs in Surrey and Langley | Geo Pallet",
  description:
    "Work at Geo Pallet Ltd. in Surrey or Langley, BC: pallet builders and nailers, forklift operators, pallet repair and sorting, and yard helpers. Apply online any time.",
  path: "/careers/",
});

/**
 * Careers (owner, 2026-12-07): production and yard jobs only. No set openings: the page lists the jobs we hire for and
 * takes applications any time (form "Job application" → Apps Script, email + Sheet tab, optional resume to Drive).
 * Don't add pay, benefits or requirements unless the owner gives them.
 */
const JOBS = [
  { icon: Hammer, name: "Pallet builder / nailer", text: "Builds new wooden pallets, by hand and on our nailing line." },
  { icon: Forklift, name: "Forklift operator", text: "Moves lumber and finished pallets around the yard and loads trucks." },
  { icon: Wrench, name: "Pallet repair and sorting", text: "Sorts used pallets, repairs broken boards and grades them for reuse." },
  { icon: Package, name: "Yard helper / general labour", text: "Stacks pallets, keeps the yard clean and helps wherever the work is." },
];

export default function CareersPage() {
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Careers", path: "/careers/" },
  ];
  const [surrey, langley] = BUSINESS.locations;
  return (
    <>
      <section className={styles.head}>
        <div className="container">
          <Breadcrumbs items={crumbs} />
          <Eyebrow>Careers</Eyebrow>
          <h1 className={styles.title}>Work at Geo Pallet</h1>
          <p className={styles.intro}>
            We build, repair and deliver wooden pallets from our yards in Surrey and Langley. If you like hands-on work, we would
            like to hear from you.
          </p>
        </div>
      </section>

      <section className={styles.body}>
        <div className={`container ${styles.grid}`}>
          <div>
            <h2 className={styles.h2}>Jobs we hire for</h2>
            <ul className={styles.jobs}>
              {JOBS.map(({ icon: I, name, text }) => (
                <li key={name}>
                  <I strokeWidth={1.5} aria-hidden="true" />
                  <div>
                    <h3>{name}</h3>
                    <p>{text}</p>
                  </div>
                </li>
              ))}
            </ul>

            <h2 className={styles.h2}>Where you would work</h2>
            <ul className={styles.yards}>
              {[surrey, langley].map((l) => (
                <li key={l.id}>
                  <MapPin strokeWidth={1.5} aria-hidden="true" />
                  <div>
                    <strong>{l.label} yard</strong>
                    <span>
                      {l.street}, {l.city}
                    </span>
                  </div>
                </li>
              ))}
            </ul>

            <h2 className={styles.h2}>How hiring works</h2>
            <ol className={styles.steps}>
              <li>
                <span>01</span>Send the form. It takes about two minutes.
              </li>
              <li>
                <span>02</span>We keep your application and contact you when a position opens that fits.
              </li>
              <li>
                <span>03</span>Meet us at the yard.
              </li>
            </ol>

            <p className={styles.note}>
              Please apply with this form only. Our phone number and email are for sales and orders, not for jobs.
            </p>
          </div>

          <div className={styles.formWrap} id="apply">
            <h2 className={styles.formTitle}>Apply now</h2>
            <p className={styles.formSub}>No set openings: apply any time. A resume is optional.</p>
            <SchemaForm schema={careersSchema as FormSchema} idPrefix="careers" />
          </div>
        </div>
      </section>

      <JsonLd data={[breadcrumbLd(crumbs)]} />
    </>
  );
}
