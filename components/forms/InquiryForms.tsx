"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { carriedFiles, prefillValues, readPrefill, readReturn, returnLabel } from "@/lib/prefill";
import { BASE_PATH } from "@/lib/site";
import Dropdown from "./Dropdown";
import SchemaForm, { type FormSchema } from "./SchemaForm";
import formStyles from "./SchemaForm.module.css";
import styles from "@/app/pallet-inquiry-forms/inquiry.module.css";

/** The six pallet quotation forms. Each loads only when chosen, so the page stays light. */
const FORMS: Record<string, { label: string; load: () => Promise<{ default: unknown }> }> = {
  "2-way-pallet": { label: "2 Way Pallet", load: () => import("@/content/forms/2-way-pallet.json") },
  "4-way-pallet": { label: "4 Way Pallet", load: () => import("@/content/forms/4-way-pallet.json") },
  "skid-pallet": { label: "Skid Pallet", load: () => import("@/content/forms/skid-pallet.json") },
  "wing-pallet": { label: "Wing Pallet", load: () => import("@/content/forms/wing-pallet.json") },
  "block-pallet": { label: "Block Pallet", load: () => import("@/content/forms/block-pallet.json") },
  cribbing: { label: "Cribbing", load: () => import("@/content/forms/cribbing.json") },
};

/** Where "Back", "Cancel" and the thank-you button lead: the page the visitor came from (owner, 2026-12-01). */
function useReturnPath() {
  const [path, setPath] = useState("/");
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from this browser tab after loading
    setPath(readReturn(BASE_PATH));
  }, []);
  return path;
}

/** "← Back to Home" link shown at the top of the detailed quote page. */
export function ReturnLink({ className }: { className?: string }) {
  const path = useReturnPath();
  return (
    <Link href={path} className={className}>
      ← Back to {returnLabel(path)}
    </Link>
  );
}

/** "?selected=2+Way+Pallet" -> "2-way-pallet" (same rule as the old site; anything unknown -> 2-way). */
function toSlug(raw: string | null) {
  const slug = (raw || "").trim().toLowerCase().replace(/[\s_+]+/g, "-");
  return slug in FORMS ? slug : "2-way-pallet";
}

export default function InquiryForms() {
  const params = useSearchParams();
  const router = useRouter();
  const slug = toSlug(params.get("selected"));
  const [failedSlug, setFailedSlug] = useState("");
  const [loaded, setLoaded] = useState<{ slug: string; schema: FormSchema; initial: Record<string, string>; ref?: string } | null>(null);

  useEffect(() => {
    let live = true;
    FORMS[slug]
      .load()
      .then((m) => {
        const schema = m.default as FormSchema;
        if (!live) return;
        // details (and the quote's reference number) carried over from the short quote form sent in this browser tab
        const p = readPrefill();
        setLoaded({ slug, schema, initial: prefillValues(schema.fields, p), ref: p?.ref });
      })
      .catch(() => {
        if (live) setFailedSlug(slug); // e.g. the connection dropped: never leave "Loading…" forever
      });
    return () => {
      live = false;
    };
  }, [slug]);
  const back = useReturnPath();
  const failed = failedSlug === slug;
  const current = loaded && loaded.slug === slug ? loaded : null;
  const schema = current?.schema ?? null;

  return (
    <>
      <div className={`${styles.picker} ${formStyles.form} ${formStyles.dark}`}>
        <label htmlFor="pallet-type">Pallet Type</label>
        <Dropdown
          id="pallet-type"
          value={slug}
          options={Object.entries(FORMS).map(([k, v]) => ({ value: k, label: v.label }))}
          onChange={(v) => router.replace(`?selected=${encodeURIComponent(FORMS[v].label).replace(/%20/g, "+")}`, { scroll: false })}
        />
      </div>
      {schema ? (
        <SchemaForm
          key={slug}
          schema={schema}
          initialValues={current?.initial}
          initialFiles={carriedFiles()}
          variant="dark"
          idPrefix={`inq-${slug}`}
          linkRef={current?.ref}
          cancelHref={back}
          onCancel={() => router.push(back)}
          next={() => (
            <div className={styles.doneActions}>
              <Link href={back} className="btn">
                Back to {returnLabel(back)}
              </Link>
              <a href={`?selected=${encodeURIComponent(FORMS[slug].label).replace(/%20/g, "+")}`} className={styles.another}>
                Request another pallet type
              </a>
            </div>
          )}
        />
      ) : (
        <p className={styles.loading} role="status">
          {failed ? (
            <>
              The form didn&apos;t load. <button type="button" className={styles.retry} onClick={() => window.location.reload()}>Try again</button> or call{" "}
              <a href="tel:+16045844368">604 584 4368</a>.
            </>
          ) : (
            <>Loading the {FORMS[slug].label} form…</>
          )}
        </p>
      )}
    </>
  );
}
