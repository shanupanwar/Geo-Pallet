"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { submitForm, warmUpForms, type FormField } from "@/lib/forms";
import { checkResume } from "@/lib/resume";
import { checkEmail, checkName, checkPhone, checkText, formatPhone, recordSend, tooManyRecent } from "@/lib/spam";
import { withBase } from "@/lib/site";
import styles from "./SchemaForm.module.css";
import Dropdown from "./Dropdown";
import InfoTip from "./InfoTip";

/**
 * One form engine for every form on the site. Each form is a data file in content/forms/*.json
 * (fields, show/hide rules, fold-out sections, helper pictures), so forms can be edited without code.
 */

type Rule = { fieldId: string; operator: "is" | "isnot" | ">" | "<" | "contains"; value: string };
type Logic = { actionType: "show" | "hide"; logicType: "all" | "any"; rules: Rule[] };

export type FieldDef = {
  id: string;
  type: "text" | "email" | "phone" | "number" | "select" | "radio" | "checkbox" | "textarea" | "name" | "section" | "hint" | "fileupload" | "html";
  label?: string;
  width?: "full" | "half" | "third";
  required?: boolean;
  placeholder?: string;
  choices?: string[];
  choiceLabels?: string[];
  min?: number;
  max?: number;
  instruction?: string;
  description?: string;
  /** small gold "i" after the label with this explanation (long quote forms) */
  info?: string;
  title?: string;
  collapsible?: "start" | "end";
  image?: string;
  alt?: string;
  showFor?: string[];
  html?: string;
  parts?: { key: string; placeholder: string; autocomplete?: string }[];
  autocomplete?: string;
  countryCodes?: string[];
  validate?: "fullName" | "resume";
  maxMb?: number;
  /** fileupload: how many files may be chosen (default 1) and which kinds (default: images, PDF, office and CAD files). */
  maxFiles?: number;
  accept?: string;
  /** fileupload: file types in words for the error message, e.g. "PDF, PNG or JPEG"; when set, only the extensions in `accept` pass */
  acceptLabel?: string;
  /** fileupload: put in front of each file name ("Drawing – plan.pdf") so the office can tell two upload boxes apart */
  filePrefix?: string;
  cssClass?: string;
  logic?: Logic;
};

export type FormSchema = { slug: string; label: string; submit: string; success?: string; fields: FieldDef[] };

/** Friendly "please fill this in" message based on the question (owner, 2026-12-01). */
function requiredMessage(f: FieldDef): string {
  const label = (f.label || "").replace(/[*:]/g, "").trim();
  if (["select", "radio", "checkbox"].includes(f.type)) return "Please choose an option.";
  if (label.endsWith("?")) return "Please answer this question.";
  if (/^message$/i.test(label)) return "Please write your message.";
  if (f.type === "email") return "Please enter your email address.";
  if (f.type === "phone") return "Please enter your phone number.";
  if (!label) return "Please fill in this field.";
  return `Please enter ${/^(full name|name|company name|company)$/i.test(label) ? "your " : "the "}${label.toLowerCase()}.`;
}

const DEFAULT_SUCCESS = "Thanks for contacting. Your request has been received. Our team will contact you shortly with details.";

function ruleMatches(rule: Rule, values: Record<string, string>) {
  const v = (values[rule.fieldId] ?? "").trim();
  switch (rule.operator) {
    case "is":
      return v === rule.value;
    case "isnot":
      return v !== rule.value;
    case ">":
      return parseFloat(v) > parseFloat(rule.value);
    case "<":
      return parseFloat(v) < parseFloat(rule.value);
    case "contains":
      return v.includes(rule.value);
    default:
      return true;
  }
}

/** Which fields are visible right now (rules + hidden sections + closed fold-outs). */
function visibility(fields: FieldDef[], values: Record<string, string>, open: Record<string, boolean>) {
  const byRule = (f: FieldDef) => {
    if (!f.logic) return true;
    const hits = f.logic.rules.map((r) => ruleMatches(r, values));
    const match = f.logic.logicType === "any" ? hits.some(Boolean) : hits.every(Boolean);
    return f.logic.actionType === "show" ? match : !match;
  };
  const shown: Record<string, boolean> = {};
  const inFold: Record<string, string | undefined> = {};
  let sectionHidden = false;
  let fold: string | null = null;
  for (const f of fields) {
    if (f.type === "section") {
      if (f.collapsible === "end") {
        fold = null;
        shown[f.id] = false;
        continue;
      }
      sectionHidden = !byRule(f);
      shown[f.id] = !sectionHidden;
      fold = f.collapsible === "start" ? f.id : null;
      continue;
    }
    inFold[f.id] = fold ?? undefined;
    shown[f.id] = !sectionHidden && byRule(f);
  }
  // A field is "active" (validated and sent) when its rules allow it; a closed fold-out only hides it visually.
  const active = { ...shown };
  const visible: Record<string, boolean> = {};
  for (const f of fields) visible[f.id] = shown[f.id] && (!inFold[f.id] || !!open[inFold[f.id] as string]);
  return { active, visible, inFold };
}

export default function SchemaForm({
  schema,
  variant = "dark",
  before,
  cancelHref,
  onCancel,
  idPrefix = schema.slug,
  initialValues,
  next,
  onSent,
  initialFiles,
  linkRef,
  instant = false,
}: {
  schema: FormSchema;
  variant?: "dark" | "light";
  before?: React.ReactNode;
  cancelHref?: string;
  /** Called instead of following cancelHref (e.g. go back to where the visitor came from). */
  onCancel?: () => void;
  idPrefix?: string;
  /** Values to start with, e.g. details carried over from the short quote form. */
  initialValues?: Record<string, string>;
  /** Extra content shown after sending (e.g. a button to the detailed form). Gets the values sent and, for a quote
   *  request, the reference number the office gave it. */
  next?: (values: Record<string, string>, ref?: string, pending?: boolean) => React.ReactNode;
  /** Called after a successful send (the thank-you still shows here). */
  onSent?: (values: Record<string, string>, ref?: string, files?: Record<string, File[]>) => void;
  /** Files to start with in the upload boxes, by box id (e.g. carried over from the short quote form). */
  initialFiles?: Record<string, File[]>;
  /** Reference of the quote request this form adds details to (links both in the Google Sheet). */
  linkRef?: string;
  /** Show the thank-you at once and send in the background (forms without uploads). If sending fails, the form comes
   *  back with everything still filled in and the error shown (owner, 2026-12-13: the wait felt too long). */
  instant?: boolean;
}) {
  const initial = useMemo(() => {
    const v: Record<string, string> = {};
    for (const f of schema.fields) {
      if (f.type === "select" && !f.placeholder && f.choices && f.id.match(/^\d+$/)) v[f.id] = f.choices[0]; // Gravity Forms pre-selects the first choice
      if (f.type === "phone" && f.countryCodes) v[`${f.id}.code`] = f.countryCodes[0];
    }
    return { ...v, ...initialValues };
  }, [schema, initialValues]);

  const [values, setValues] = useState<Record<string, string>>(initial);
  const [files, setFiles] = useState<Record<string, File[]>>(() => {
    // only boxes this form has, and only as many files as each allows
    const start: Record<string, File[]> = {};
    for (const f of schema.fields) if (f.type === "fileupload" && initialFiles?.[f.id]?.length) start[f.id] = initialFiles[f.id].slice(0, f.maxFiles || 1);
    return start;
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [focus, setFocus] = useState<string | null>(null);
  const [status, setStatus] = useState<{ kind: "idle" | "sending" | "done" | "error"; msg?: string; ref?: string; pending?: boolean }>({ kind: "idle" });
  const doneShown = useRef(false);
  const typoWarned = useRef(""); // email address the customer was already warned about
  const busy = useRef(false); // stops a fast double-click from sending the same form twice
  const started = useRef(0);
  useEffect(() => {
    started.current = Date.now();
  }, []);

  const { active, visible, inFold } = visibility(schema.fields, values, open);
  const set = (id: string, v: string) => {
    setValues((s) => ({ ...s, [id]: v }));
    if (errors[id]) setErrors((e) => ({ ...e, [id]: "" }));
  };
  const fid = (id: string) => `${idPrefix}-${id.replace(/\W/g, "_")}`;

  function validate(): Record<string, string> {
    const errs: Record<string, string> = {};
    for (const f of schema.fields) {
      if (!active[f.id] || ["section", "hint", "html"].includes(f.type)) continue;
      const v = (values[f.id] ?? "").trim();
      if (f.type === "name") {
        const parts = (f.parts || []).map((p) => (values[`${f.id}.${p.key}`] ?? "").trim());
        if (f.required && parts.some((p) => !p)) errs[f.id] = "Please enter your first and last name.";
        else {
          const bad = parts.map((p) => (p ? checkName(p) : "")).find(Boolean);
          if (bad) errs[f.id] = bad;
        }
        continue;
      }
      if (f.type === "fileupload") {
        const chosen = files[f.id] || [];
        const photosOnly = !!f.accept && !/pdf|doc|xls|dwg/i.test(f.accept);
        if (chosen.length > (f.maxFiles || 1)) errs[f.id] = `Please choose up to ${f.maxFiles || 1} ${photosOnly ? "photos" : "files"}.`;
        // a photos-only box (e.g. old pallet pickup) takes photos only
        else if (photosOnly && chosen.some((file) => !/\.(jpe?g|png|webp|heic|gif)$/i.test(file.name)))
          errs[f.id] = "Please add photos only (JPG, PNG or HEIC).";
        // a box limited to a few types (e.g. quote form: PDF, PNG or JPEG)
        else if (
          f.acceptLabel &&
          chosen.some((file) => {
            const ext = file.name.toLowerCase().match(/\.[a-z0-9]+$/)?.[0] ?? "";
            return !f.accept!.toLowerCase().split(",").includes(ext);
          })
        )
          errs[f.id] = `Please use ${f.acceptLabel} files only.`;
        // same file types the receiving script accepts (saveFiles_ in Code.gs)
        else if (chosen.some((file) => !/\.(pdf|jpe?g|png|gif|webp|heic|docx?|xlsx?|csv|dwg|dxf)$/i.test(file.name)))
          errs[f.id] = "Please use JPG, PNG, HEIC, PDF, Word, Excel or CAD (DWG/DXF) files.";
        else if (chosen.some((file) => file.size > (f.maxMb || 20) * 1024 * 1024)) errs[f.id] = `A file is too big. Max. file size: ${f.maxMb || 20} MB.`;
        else if (f.required && !chosen.length) errs[f.id] = f.validate === "resume" ? "Please add your resume." : "Please add a file.";
        continue;
      }
      if (f.required && !v) {
        errs[f.id] = requiredMessage(f);
        continue;
      }
      if (!v) continue;
      if (f.type === "email") {
        const c = checkEmail(v);
        if (!c.ok) errs[f.id] = c.error;
      }
      if (f.type === "phone") {
        const c = checkPhone(v);
        if (!c.ok) errs[f.id] = c.error;
      }
      if (f.validate === "fullName") errs[f.id] = checkName(v, { full: true });
      else if (f.type === "text" && /name/i.test(f.label || "") && !/company/i.test(f.label || "")) errs[f.id] = checkName(v);
      else if (f.type === "text") errs[f.id] = checkText(v, 200);
      if (f.type === "textarea") errs[f.id] = checkText(v, 2000);
      if (f.type === "number") {
        const n = Number(v);
        if (Number.isNaN(n)) errs[f.id] = "Please enter a valid number.";
        else if (f.min !== undefined && n < f.min) errs[f.id] = f.instruction || `Please enter a number greater than or equal to ${f.min}.`;
        else if (f.max !== undefined && n > f.max) errs[f.id] = f.instruction || `Please enter a number less than or equal to ${f.max}.`;
      }
      if (!errs[f.id]) delete errs[f.id];
    }
    // the receiving script takes at most 30 MB of files per message (MAX_TOTAL_FILE_MB in Code.gs)
    const uploads = schema.fields.filter((f) => f.type === "fileupload" && active[f.id]);
    const totalMb = uploads.flatMap((f) => files[f.id] || []).reduce((n, file) => n + file.size, 0) / 1024 / 1024;
    const lastUpload = uploads[uploads.length - 1];
    if (totalMb > 30 && lastUpload && !errs[lastUpload.id]) errs[lastUpload.id] = "These files are too big together (max. 30 MB). Please choose fewer or smaller files.";
    return errs;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;
    const fd = new FormData(e.currentTarget);
    if (fd.get("website")) return; // filled only by spam robots
    const errs = validate();
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      // open a closed fold-out that contains the problem, then focus it
      const fold = inFold[first];
      if (fold) setOpen((o) => ({ ...o, [fold]: true }));
      setTimeout(() => document.getElementById(fid(first))?.focus(), 50);
      return;
    }
    // A likely email typo (e.g. gmial.com) stops the first send so the customer can fix it; pressing send again
    // keeps the address as typed (owner, 2026-12-13: a wrong email means we can never reply).
    const typo = schema.fields.find((f) => {
      if (f.type !== "email" || !active[f.id]) return false;
      const c = checkEmail(values[f.id] ?? "");
      return c.ok && c.suggestion && typoWarned.current !== values[f.id];
    });
    if (typo) {
      typoWarned.current = values[typo.id];
      setErrors({ [typo.id]: "Please check your email address. Tap \"Use it\", or send again to keep it as typed." });
      setTimeout(() => document.getElementById(fid(typo.id))?.focus(), 50);
      return;
    }
    if (tooManyRecent()) {
      // job applicants are never sent to the sales phone/email (owner): they just wait an hour
      setStatus({
        kind: "error",
        msg: schema.label === "Job application"
          ? "You've sent several forms in the last hour. Please try again in an hour."
          : "You've sent several requests in the last hour. Please call 604 584 4368 or email sales@geopalletltd.com.",
      });
      return;
    }
    // Reasons a submission looks suspicious (sent along; never shown to the visitor).
    const flags: string[] = [];
    // a complete form sent within 3 seconds is usually a robot, but browser autofill can be that fast too:
    // send it anyway, marked for checking, so a real customer is never silently lost
    if (Date.now() - started.current < 3000) flags.push("Form was filled and sent within 3 seconds");
    for (const f of schema.fields) {
      if (!active[f.id]) continue;
      const v = (values[f.id] ?? "").trim();
      if (f.type === "phone" && v) {
        const c = checkPhone(v);
        if (c.ok && !c.local) flags.push(`Phone area code ${c.area} is outside BC / Washington`);
      }
      if (f.type === "email" && v) {
        const c = checkEmail(v);
        if (c.ok && c.junk) flags.push(`Email "${v}" looks like a placeholder`);
      }
    }
    const out: FormField[] = [];
    let section = "";
    for (const f of schema.fields) {
      if (!active[f.id]) continue;
      if (f.type === "section" && f.title && f.collapsible !== "end") section = f.title;
      if (["section", "hint", "html", "fileupload"].includes(f.type)) continue;
      let v = values[f.id] ?? "";
      if (f.type === "name") v = (f.parts || []).map((p) => values[`${f.id}.${p.key}`] ?? "").join(" ").trim();
      if (f.type === "phone") {
        const c = checkPhone(v);
        if (c.ok) v = formatPhone(c.digits);
        if (f.countryCodes) v = `${values[`${f.id}.code`] ?? ""} ${v}`.trim();
      }
      if (f.type === "email") v = v.trim().toLowerCase();
      if (!v.trim()) continue;
      const label = f.label && /^Length|Board Size|Lead Board|Middle Board/.test(f.label) && section ? `${section}: ${f.label}` : f.label || f.id;
      out.push({ label, value: v.replace(/\u00a0/g, " ").trim() }); // no hidden non-breaking spaces in the Sheet
    }
    busy.current = true;
    const uploads = schema.fields.some((f) => f.type === "fileupload" && active[f.id] && (files[f.id] || []).length);
    if (instant && !uploads) setStatus({ kind: "done", msg: schema.success || DEFAULT_SUCCESS, ref: linkRef, pending: !linkRef });
    else setStatus({ kind: "sending" });
    const r = await submitForm(
      schema.label,
      out,
      schema.fields
        .filter((f) => f.type === "fileupload" && active[f.id])
        .flatMap((f) => (files[f.id] || []).map((file) => (f.filePrefix ? new File([file], `${f.filePrefix} – ${file.name}`, { type: file.type }) : file))),
      flags,
      linkRef,
    );
    if (r.ok) {
      recordSend();
      setStatus({ kind: "done", msg: schema.success || DEFAULT_SUCCESS, ref: r.ref || linkRef });
      onSent?.(values, r.ref, files);
    }
    else if (r.notConnected && next) setStatus({ kind: "done", msg: r.error }); // until the forms API exists, still offer the next step
    else {
      doneShown.current = false;
      busy.current = false;
      setStatus({ kind: "error", msg: r.error });
    }
  }

  if (status.kind === "done") {
    return (
      <div
        ref={(el) => {
          // bring the thank-you message into view (long forms are scrolled down when sent)
          if (el && !doneShown.current) {
            doneShown.current = true;
            const top = el.getBoundingClientRect().top;
            if (top < 80 || top > window.innerHeight - 120) el.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }}
        className={`${styles.form} ${styles[variant]} ${styles.done}`}
        role="status"
      >
        <p>{status.msg}</p>
        {next ? next(values, status.ref, status.pending) : null}
      </div>
    );
  }

  return (
    <form className={`${styles.form} ${styles[variant]}`} onSubmit={onSubmit} onFocus={warmUpForms} noValidate>
      {before}
      <div className={styles.grid}>
        {schema.fields.map((f) => {
          if (!visible[f.id]) return null;
          const id = fid(f.id);
          const err = errors[f.id];
          const w = styles[f.width || "full"];
          const labelOnly = f.label ? (
            <label htmlFor={f.type === "name" ? `${id}-${f.parts?.[0]?.key}` : id} className={styles.label}>
              {f.label}
              {f.required ? <span className={styles.req} aria-hidden="true"> *</span> : null}
            </label>
          ) : null;
          // the "i" sits beside the label, not inside it, so screen readers don't read the explanation as the box's name
          const labelEl =
            f.label && f.info ? (
              <div className={styles.labelRow}>
                {labelOnly}
                <InfoTip text={f.info} label={f.label} />
              </div>
            ) : (
              labelOnly
            );
          const common = {
            id,
            name: f.id,
            "aria-invalid": err ? true : undefined,
            "aria-describedby": err ? `${id}-err` : f.instruction ? `${id}-help` : undefined,
            onFocus: () => setFocus(f.id),
            onBlur: () => setFocus((x) => (x === f.id ? null : x)),
          };

          if (f.type === "section") {
            if (f.collapsible === "start") {
              const isOpen = !!open[f.id];
              return (
                <button
                  key={f.id}
                  type="button"
                  className={`${styles.fold} ${styles.full}`}
                  aria-expanded={isOpen}
                  onClick={() => setOpen((o) => ({ ...o, [f.id]: !o[f.id] }))}
                >
                  {f.title}
                  <span className={styles.foldIcon} aria-hidden="true">{isOpen ? "−" : "+"}</span>
                </button>
              );
            }
            return (
              <div key={f.id} className={`${styles.section} ${styles.full}`}>
                {f.title && f.title !== "Section Break" ? <h3>{f.title}</h3> : null}
                {f.description ? <p>{f.description}</p> : null}
              </div>
            );
          }

          if (f.type === "hint") {
            // a drawing spot without a picture (block pallet form) showed as a broken image (owner, 2026-12-15)
            if (!f.image) return null;
            const show = !!focus && (f.showFor || []).includes(focus);
            return (
              <div key={f.id} className={`${styles.hint} ${styles.full} ${show ? styles.hintOn : ""}`} aria-hidden={!show}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={withBase(variant === "dark" ? (f.image || "").replace(/\.png$/i, "-dark.png") : f.image || "")} alt={f.alt || ""} loading="lazy" />
              </div>
            );
          }

          if (f.type === "html") {
            return <div key={f.id} className={`${styles.full} ${f.cssClass?.includes("form-note") ? styles.note : ""}`} dangerouslySetInnerHTML={{ __html: f.html || "" }} />;
          }

          let control: React.ReactNode;
          switch (f.type) {
            case "textarea":
              control = <textarea {...common} rows={5} placeholder={f.placeholder} value={values[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value)} />;
              break;
            case "select":
              control = (
                <Dropdown
                  id={id}
                  value={values[f.id] ?? ""}
                  placeholder={f.placeholder || "Select"}
                  options={(f.choices || []).map((c, i) => ({ value: c, label: f.choiceLabels?.[i] || c }))}
                  onChange={(v) => set(f.id, v)}
                  onFocus={common.onFocus}
                  onBlur={common.onBlur}
                  invalid={!!err}
                  describedBy={common["aria-describedby"]}
                />
              );
              break;
            case "radio":
              return (
                <fieldset key={f.id} className={`${styles.field} ${w} ${f.cssClass?.includes("choice-grid") ? styles.choiceGrid : ""} ${f.cssClass?.includes("choice-wrap") ? styles.choiceWrap : ""} ${f.cssClass?.includes("choice-two") ? styles.choiceTwo : ""}`} aria-describedby={err ? `${id}-err` : undefined}>
                  <legend className={styles.label}>
                    {f.label}
                    {f.required ? <span className={styles.req} aria-hidden="true"> *</span> : null}
                    {f.info ? <InfoTip text={f.info} label={f.label || ""} /> : null}
                  </legend>
                  <div className={styles.choices}>
                    {(f.choices || []).map((c, i) => (
                      <label key={c} className={styles.choice}>
                        <input
                          type="radio"
                          id={i === 0 ? id : undefined}
                          name={id}
                          value={c}
                          checked={values[f.id] === c}
                          onChange={() => set(f.id, c)}
                          onFocus={() => setFocus(f.id)}
                        />
                        {c}
                      </label>
                    ))}
                  </div>
                  {f.description ? <p className={styles.help}>{f.description}</p> : null}
                  {err ? <p id={`${id}-err`} className={styles.err}>{err}</p> : null}
                </fieldset>
              );
            case "name":
              return (
                <fieldset key={f.id} className={`${styles.field} ${w}`}>
                  <legend className={styles.label}>
                    {f.label}
                    {f.required ? <span className={styles.req} aria-hidden="true"> *</span> : null}
                  </legend>
                  <div className={styles.row}>
                    {(f.parts || []).map((p, i) => (
                      <input
                        key={p.key}
                        id={i === 0 ? id : `${id}-${p.key}`}
                        aria-label={p.placeholder}
                        placeholder={p.placeholder}
                        autoComplete={p.autocomplete}
                        value={values[`${f.id}.${p.key}`] ?? ""}
                        onChange={(e) => set(`${f.id}.${p.key}`, e.target.value)}
                      />
                    ))}
                  </div>
                  {err ? <p id={`${id}-err`} className={styles.err}>{err}</p> : null}
                </fieldset>
              );
            case "fileupload":
              control = (
                <input
                  {...common}
                  type="file"
                  accept={f.accept || "image/*,.pdf,.doc,.docx,.xls,.xlsx,.dwg,.dxf"}
                  multiple={(f.maxFiles || 1) > 1}
                  // files carried over from the short quote form show as chosen in the box
                  ref={(input) => {
                    const start = files[f.id];
                    if (input && start?.length && !input.files?.length) {
                      try {
                        const dt = new DataTransfer();
                        start.forEach((file) => dt.items.add(file));
                        input.files = dt.files;
                      } catch {
                        /* very old browser: the files are still sent */
                      }
                    }
                  }}
                  onChange={async (e) => {
                    const input = e.target;
                    const chosen = Array.from(input.files || []);
                    if (f.validate === "resume" && chosen.length) {
                      const problem = await checkResume(chosen[0]);
                      setErrors((s) => ({ ...s, [f.id]: problem }));
                      if (problem) {
                        input.value = "";
                        setFiles((s) => ({ ...s, [f.id]: [] }));
                        return;
                      }
                    }
                    setFiles((s) => ({ ...s, [f.id]: chosen }));
                  }}
                />
              );
              break;
            case "phone":
              control = f.countryCodes ? (
                <div className={styles.phone}>
                  <Dropdown
                    compact
                    className={styles.code}
                    ariaLabel="Country code"
                    value={values[`${f.id}.code`] ?? ""}
                    options={f.countryCodes.map((c) => ({ value: c, label: c }))}
                    onChange={(v) => set(`${f.id}.code`, v)}
                  />
                  <input {...common} type="tel" autoComplete="tel-national" placeholder={f.placeholder} value={values[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value)} />
                </div>
              ) : (
                <input {...common} type="tel" autoComplete="tel" placeholder={f.placeholder} value={values[f.id] ?? ""} onChange={(e) => set(f.id, e.target.value)} />
              );
              break;
            default:
              control = (
                <input
                  {...common}
                  type={f.type === "number" ? "number" : f.type === "email" ? "email" : "text"}
                  inputMode={f.type === "number" ? "decimal" : undefined}
                  min={f.min}
                  max={f.max}
                  step={f.type === "number" ? "any" : undefined}
                  placeholder={f.placeholder}
                  autoComplete={f.autocomplete}
                  value={values[f.id] ?? ""}
                  onChange={(e) => set(f.id, e.target.value)}
                />
              );
          }
          return (
            <div key={f.id} className={`${styles.field} ${w} ${f.cssClass?.includes("red-heading") ? styles.red : ""} ${f.cssClass?.includes("choice-grid") ? styles.choiceGrid : ""}`}>
              {labelEl}
              {control}
              {f.type === "email" && values[f.id] ? (() => {
                const c = checkEmail(values[f.id]);
                return c.ok && c.suggestion ? (
                  <p className={styles.help}>
                    Did you mean <strong>{c.suggestion}</strong>?{" "}
                    <button type="button" className={styles.linkBtn} onClick={() => set(f.id, c.suggestion as string)}>
                      Use it
                    </button>
                  </p>
                ) : null;
              })() : null}
              {f.description ? <p className={styles.help}>{f.description}</p> : null}
              {f.instruction && !err ? <p id={`${id}-help`} className={styles.help}>{f.instruction}</p> : null}
              {err ? <p id={`${id}-err`} className={styles.err}>{err}</p> : null}
            </div>
          );
        })}
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" className="sr-only" aria-hidden="true" />
      {status.kind === "error" ? <p className={styles.formErr} role="alert">{status.msg}</p> : null}
      {Object.values(errors).some(Boolean) ? (
        <p className={styles.formErr} role="alert">Please check the fields marked in red above.</p>
      ) : null}
      <div className={styles.actions}>
        <button type="submit" className={styles.submit} disabled={status.kind === "sending"}>
          {status.kind === "sending" ? "Sending…" : schema.submit}
        </button>
        {cancelHref || onCancel ? (
          <a
            href={withBase(cancelHref || "/")}
            className={styles.cancel}
            onClick={(e) => {
              if (onCancel) {
                e.preventDefault();
                onCancel();
              }
            }}
          >
            Cancel
          </a>
        ) : null}
      </div>
    </form>
  );
}
