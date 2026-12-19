/**
 * Geo Pallet – website forms receiver (Google Apps Script)
 * =======================================================
 * Receives every form from the website (quote, pallet inquiry forms with drawings, contact,
 * newsletter), then:
 *   1. checks it again on the server (bots can skip the website's own checks),
 *   2. emails it to you (Reply goes straight to the customer),
 *   3. saves uploaded files to a private Google Drive folder,
 *   4. adds a row to this Google Sheet (one tab per form),
 *   5. sends the customer a short "we received your request" email.
 *
 * Quote request + detailed pallet form (owner, 2026-12-13): every quote request gets a reference number
 * (e.g. Q-1213-482, made by the website so the customer sees it at once). If they then add exact
 * specifications in a detailed pallet form, that form sends the same number and its details are added to the
 * SAME row in the "Quote request" tab, in extra columns to the right (no second row, no link, contact details
 * not repeated). A detailed form sent on its own (e.g. from "Order Now" on the Products page) goes to one tab
 * called "Long detailed submission", with its full details and a "Pallet type" column.
 *
 * NO SECRETS IN THIS FILE. Private settings live in Project Settings → Script properties:
 *   NOTIFY_EMAIL      (required) who receives the requests, e.g. office@geopalletltd.com
 *   SALES_EMAIL       (recommended) who receives the SALES forms only (short quote form + detailed pallet forms),
 *                     e.g. sales@geopalletltd.com. Everything else (contact, careers, newsletter) goes to NOTIFY_EMAIL.
 *                     If empty, sales forms also go to NOTIFY_EMAIL. (owner, 2026-12-19)
 *   NOTIFY_CC         (optional) extra people to copy, comma-separated
 *   TURNSTILE_SECRET  (optional for testing, required before go-live) Cloudflare Turnstile secret key
 *   AUTO_REPLY        (optional) "off" to stop the customer confirmation email (default: on)
 *
 * One-time setup: see docs/FORMS-SETUP.md. In short: paste this file, add NOTIFY_EMAIL,
 * run "setup" once (approve the permissions), then Deploy → Web app → Execute as: Me,
 * Who has access: Anyone. Paste the Web app address (…/exec) into the website settings.
 *
 * After changing this file: Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy.
 * (The address stays the same.)
 */

// ---------- Settings that are safe to keep here ----------
const BUSINESS_NAME = "Geo Pallet Ltd.";
const BUSINESS_PHONE = "604 584 4368";
const SENDER_NAME = "Geo Pallet Website";
const UPLOAD_FOLDER_NAME = "Geo Pallet – Website uploads";
const MAX_FIELDS = 80; // a real form never has more
const MAX_VALUE_LENGTH = 3000; // characters per answer
const MAX_FILES = 5;
const MAX_FILE_MB = 20; // per file (same as the website)
const MAX_TOTAL_FILE_MB = 30; // all files together
const ATTACH_IF_UNDER_MB = 10; // smaller uploads are also attached to the email
const MAX_PER_EMAIL_PER_HOUR = 5; // same customer email (short quote + long forms fit)
const MAX_TOTAL_PER_10_MIN = 40; // whole website, protects your daily Gmail limit
const QUOTE_FORM = "Quote request";
const DETAILED_FORMS = ["2 Way Pallet", "4 Way Pallet", "Block Pallet", "Skid Pallet", "Wing Pallet", "Cribbing"];
const FIRST_REF = 1001; // only used if the website sends no reference: Q-1001, Q-1002, …
const CONTACT_LABEL = /name|phone|e-?mail|company|individual/i; // contact questions, already in the quote row
const JOB_FORM = "Job application"; // email with the resume attached + its own Sheet (owner, 2026-12-13)
const LONG_TAB = "Long detailed submission"; // owner, 2026-12-19 (was "Long spec form")
const CONTACT_FORM = "Contact page";
const NEWSLETTER_FORM = "Newsletter sign-up";
// Sales forms (owner, 2026-12-19): only these are emailed to SALES_EMAIL
const SALES_FORMS = [QUOTE_FORM].concat(DETAILED_FORMS);
// Careers Sheet: one tab per job (owner, 2026-12-19); the same names as "Which job?" on the website
const JOB_TABS = ["Pallet builder / nailer", "Forklift operator", "Pallet repair and sorting", "Material preparation", "Other"];
// Four separate Google Sheets (owner, 2026-12-13): quotes = the Sheet this script belongs to; the other three are made
// automatically the first time they are needed, next to it in Drive.
const OTHER_BOOKS = {
  contact: { prop: "SHEET_CONTACT_ID", name: "Geo Pallet – How can we help (Contact page)" },
  newsletter: { prop: "SHEET_NEWSLETTER_ID", name: "Geo Pallet – Newsletter subscribers" },
  jobs: { prop: "SHEET_JOBS_ID", name: "Geo Pallet – Careers (Job applications)" },
};
// Uploads go into their own sub-folder inside "Geo Pallet – Website uploads" (owner, 2026-12-13: nothing mixed)
const QUOTE_FILES = "Quote drawings and photos";
const PICKUP_FILES = "Old pallet photos";
const RESUME_FILES = "Resumes"; // detailed forms sent without a quote request first
const SAME_AS_QUOTE = [/heat/i, /how many|quantity/i, /how often|duration/i]; // skipped when the answer matches the quote row
const ALLOWED_FORMS = [
  "Quote request",
  "Contact page",
  "Contact form page",
  "Newsletter sign-up",
  "2 Way Pallet",
  "4 Way Pallet",
  "Block Pallet",
  "Skid Pallet",
  "Wing Pallet",
  "Cribbing",
  "Job application",
];

// ---------- Web endpoints ----------

/** Opening the address in a browser shows this; handy to confirm the deployment works. */
function doGet() {
  return json_({ ok: true, message: "Geo Pallet forms endpoint is running." });
}

/** The website sends every form here as JSON (sent as text/plain so browsers allow it). */
function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) || "";
    if (!raw || raw.length > (MAX_TOTAL_FILE_MB * 1.4 + 1) * 1024 * 1024) return fail_("Request too large or empty.");

    let data;
    try {
      data = JSON.parse(raw);
    } catch (err) {
      return fail_("Invalid request.");
    }

    // 1. Shape and size checks
    const form = String(data.form || "");
    if (ALLOWED_FORMS.indexOf(form) === -1) return fail_("Unknown form.");
    if (data.website) return json_({ ok: true }); // hidden bot trap was filled: pretend success, do nothing
    const fields = Array.isArray(data.fields) ? data.fields : [];
    if (!fields.length || fields.length > MAX_FIELDS) return fail_("Invalid form.");
    const clean = [];
    for (const f of fields) {
      const label = String((f && f.label) || "").slice(0, 200).trim();
      const value = String((f && f.value) || "").trim();
      if (!label || !value) continue;
      if (value.length > MAX_VALUE_LENGTH) return fail_("An answer is too long.");
      clean.push({ label: label, value: value });
    }
    if (!clean.length) return fail_("The form is empty.");

    // 2. Human check (Cloudflare Turnstile), required once TURNSTILE_SECRET is set
    const props = PropertiesService.getScriptProperties();
    const secret = props.getProperty("TURNSTILE_SECRET");
    if (secret && !turnstileOk_(secret, String(data.turnstileToken || ""))) {
      return fail_("Please complete the human check and try again.");
    }

    // 3. Server-side re-checks (same rules as the website)
    const flags = (Array.isArray(data.flags) ? data.flags : []).map(String).slice(0, 10);
    const email = findValue_(clean, /e-?mail/i);
    if (!email || !isEmail_(email)) return fail_("Please enter a valid email address.");
    const phone = findValue_(clean, /phone/i);
    if (phone && !phoneOk_(phone)) return fail_("Please enter a valid phone number.");
    for (const f of clean) {
      if (/https?:\/\/|www\.|<a\s|\[url/i.test(f.value) && !/e-?mail/i.test(f.label)) return fail_("Links are not allowed in the form.");
    }
    if (/^(test|asdf|qwerty|abc)@|@(example|test)\./i.test(email)) flags.push("Email looks like a placeholder");

    // 4. Rate limits
    const cache = CacheService.getScriptCache();
    const emailKey = "e:" + email.toLowerCase();
    const perEmail = Number(cache.get(emailKey) || 0);
    if (perEmail >= MAX_PER_EMAIL_PER_HOUR) return fail_("You've sent several requests in the last hour. Please call " + BUSINESS_PHONE + ".");
    const globalKey = "g:" + Math.floor(Date.now() / 600000);
    const total = Number(cache.get(globalKey) || 0);
    if (total >= MAX_TOTAL_PER_10_MIN) return fail_("We're receiving many requests right now. Please call " + BUSINESS_PHONE + ".");
    cache.put(emailKey, String(perEmail + 1), 3600);
    cache.put(globalKey, String(total + 1), 700);

    // 5. Reference number: new for a quote request; a detailed form opened from one carries it to be linked
    let ref = "";
    let quote = null;
    const asked = String(data.ref || "").trim();
    const refOk = /^Q-\d{4}-\d{3}$|^Q-\d{1,8}$/.test(asked);
    if (form === QUOTE_FORM) {
      ref = refOk ? asked : nextRef_(); // the website makes the number so it shows at once
      clean.unshift({ label: "Reference", value: ref });
    } else if (DETAILED_FORMS.indexOf(form) !== -1 && refOk) {
      quote = findQuoteRow_(asked, email); // only joins the quote row when the same email sent it
      if (!quote) clean.unshift({ label: "Reference", value: asked + " (quote not found for this email)" });
    }

    // 6. Files → private Drive folder
    const files = saveFiles_(Array.isArray(data.files) ? data.files : [], form, email, clientFolderName_(clean, email));
    if (files.error) return fail_(files.error);

    // 7. Email to you (always the full details), row in the sheet, confirmation to the customer
    const suspicious = flags.length > 0;
    const page = String(data.page || "").slice(0, 300);
    notifyOwner_(props, form, clean, files.saved, flags, page, email, quote);
    const merged = quote ? addToQuoteRow_(quote, form, clean, files.saved) : false;
    if (!merged) {
      if (DETAILED_FORMS.indexOf(form) !== -1) logRow_(book_(), LONG_TAB, [{ label: "Pallet type", value: form }].concat(clean), files.saved, flags, page);
      else if (form === CONTACT_FORM) {
        // "How can we help?" Sheet: one tab per topic (the tab name says the topic, so no topic column)
        const topic = findValue_(clean, /what is it about/i) || "Other";
        logRow_(otherBook_("contact"), topic, clean.filter(function (f) { return !/what is it about/i.test(f.label); }), files.saved, flags, page);
      } else if (form === NEWSLETTER_FORM) logRow_(otherBook_("newsletter"), "Subscribers", clean, files.saved, flags, page);
      else if (form === JOB_FORM) {
        // Careers Sheet: one tab per job (the tab name says the job, so no job column)
        const job = findValue_(clean, /^which job\?/i) || "Other";
        logRow_(otherBook_("jobs"), tabName_(job), clean.filter(function (f) { return !/^which job\?/i.test(f.label); }), files.saved, flags, page);
      }
      else logRow_(book_(), form, clean, files.saved, flags, page);
    }
    if (!suspicious && props.getProperty("AUTO_REPLY") !== "off") confirmCustomer_(form, clean, email);

    return json_(ref ? { ok: true, ref: ref } : { ok: true });
  } catch (err) {
    console.error(err);
    return fail_("Sorry, something went wrong. Please call " + BUSINESS_PHONE + ".");
  }
}

// ---------- One-time setup (run from the editor) ----------

/**
 * Run once from the editor (select "setup" → Run). Google asks you to approve the permissions
 * (send email, save files to Drive, edit this sheet). It then creates the uploads folder and sends
 * a test email to NOTIFY_EMAIL.
 */
function setup() {
  const props = PropertiesService.getScriptProperties();
  const to = props.getProperty("NOTIFY_EMAIL");
  if (!to) throw new Error("Add NOTIFY_EMAIL in Project Settings → Script properties first.");
  props.setProperty("SHEET_ID", SpreadsheetApp.getActiveSpreadsheet().getId());
  const folder = uploadFolder_();
  [QUOTE_FILES, PICKUP_FILES, RESUME_FILES].forEach(subFolder_);
  const contact = otherBook_("contact");
  ["Yard appointment", "Old pallet pickup"].forEach(function (t) {
    if (!contact.getSheetByName(t)) contact.insertSheet(t);
  });
  const newsletter = otherBook_("newsletter");
  const jobs = otherBook_("jobs");
  JOB_TABS.forEach(function (t) {
    if (!jobs.getSheetByName(tabName_(t))) jobs.insertSheet(tabName_(t));
  });
  const sales = props.getProperty("SALES_EMAIL") || to;
  const link = function (url, text) { return '<a href="' + url + '">' + esc_(text) + "</a>"; };
  MailApp.sendEmail({
    to: to,
    subject: "Geo Pallet website forms are set up ✔",
    htmlBody:
      "<p>Sales forms (short quote form + detailed pallet forms) are emailed to <b>" + esc_(sales) + "</b>.<br>" +
      "Everything else (contact page, careers, newsletter) is emailed to <b>" + esc_(to) + "</b>.</p>" +
      "<p><b>Your four Google Sheets</b><br>" +
      link(book_().getUrl(), "Sales (Quote request + Long detailed submission)") + "<br>" +
      link(contact.getUrl(), "How can we help (General question, Yard appointment, Old pallet pickup)") + "<br>" +
      link(newsletter.getUrl(), "Newsletter subscribers") + "<br>" +
      link(jobs.getUrl(), "Careers (one tab per job)") + "</p>" +
      "<p><b>Uploads</b>: " + link(folder.getUrl(), UPLOAD_FOLDER_NAME) + " (folders: " + QUOTE_FILES + ", " + PICKUP_FILES + ", " + RESUME_FILES + ")</p>" +
      "<p>Next step: Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).</p>" +
      "<p>Emails you can still send today: " + MailApp.getRemainingDailyQuota() + "</p>",
    name: SENDER_NAME,
  });
  console.log("Setup done. Test email sent to " + to + ".");
}

/** Optional: run from the editor to send yourself a sample request without the website. */
function sendTestRequest() {
  const fake = {
    postData: {
      contents: JSON.stringify({
        form: "Quote request",
        page: "/ (test from the editor)",
        fields: [
          { label: "Full name", value: "Test Customer" },
          { label: "Email address", value: PropertiesService.getScriptProperties().getProperty("NOTIFY_EMAIL") },
          { label: "Phone number", value: "CA +1 (604) 812-3456" },
          { label: "Company name", value: "Test Company" },
          { label: "What type of pallets do you need?", value: "4-way pallet" },
          { label: "Heat-treated pallets", value: "Yes" },
          { label: "Estimated quantity", value: "100-500" },
          { label: "Delivery location", value: "Lower Mainland, B.C." },
        ],
        flags: [],
      }),
    },
  };
  console.log(doPost(fake).getContent());
}

// ---------- Helpers ----------

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function fail_(error) {
  return json_({ ok: false, error: error });
}

function esc_(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function findValue_(fields, re) {
  const f = fields.find(function (x) {
    return re.test(x.label);
  });
  return f ? f.value : "";
}

function customerName_(fields) {
  const f = fields.find(function (x) {
    return /name/i.test(x.label) && !/company|business/i.test(x.label);
  });
  return f ? f.value : "";
}

function isEmail_(s) {
  return /^[^\s@<>()]+@[^\s@<>()]+\.[a-z]{2,}$/i.test(s) && s.length <= 254;
}

/** North American number: 10 digits after the optional +1, real area code, no 555-01xx. */
function phoneOk_(s) {
  let d = String(s).replace(/\D/g, "");
  if (d.length === 11 && d[0] === "1") d = d.slice(1);
  if (d.length !== 10) return false;
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(d)) return false;
  if (/^\d{3}555/.test(d)) return false;
  if (/^(\d)\1{9}$/.test(d)) return false;
  return true;
}

function turnstileOk_(secret, token) {
  if (!token) return false;
  try {
    const res = UrlFetchApp.fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "post",
      payload: { secret: secret, response: token },
      muteHttpExceptions: true,
    });
    return JSON.parse(res.getContentText()).success === true;
  } catch (err) {
    console.error(err);
    return false;
  }
}

function uploadFolder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("UPLOAD_FOLDER_ID");
  if (id) {
    try {
      return DriveApp.getFolderById(id);
    } catch (err) {
      // folder was deleted: make a new one below
    }
  }
  const folder = DriveApp.createFolder(UPLOAD_FOLDER_NAME); // private: only you can open it
  props.setProperty("UPLOAD_FOLDER_ID", folder.getId());
  return folder;
}

/** files: [{ name, type, data (base64) }] → saved privately in Drive. */
/** A sub-folder of the uploads folder, made when first needed. */
function subFolder_(name) {
  const main = uploadFolder_();
  const found = main.getFoldersByName(name);
  return found.hasNext() ? found.next() : main.createFolder(name);
}

/**
 * One folder per customer (owner, 2026-12-15: "how do we tell two clients' files apart?"):
 * "<Company> – <Name> (<email>)", or "<Name> (<email>)" without a company. The email keeps a customer's later
 * sends in the same folder.
 */
/**
 * One Drive folder per customer, named after the COMPANY (owner, 2026-12-19: company "Clara" → folder "Clara"), so every
 * drawing and photo from that company lands together. No company given → the person's name; neither → the email.
 */
function clientFolderName_(fields, email) {
  const company = findValue_(fields, /^company( name)?$/i);
  const who = company || customerName_(fields) || email || "Unknown";
  return String(who).replace(/[\\/:*?"<>|]/g, "_").trim().slice(0, 150) || "Unknown";
}

/** A sub-folder inside `parent`, made when first needed. */
function childFolder_(parent, name) {
  const found = parent.getFoldersByName(name);
  return found.hasNext() ? found.next() : parent.createFolder(name);
}

/**
 * Saves the files privately in Drive:
 *   Geo Pallet – Website uploads / <Quote drawings and photos | Old pallet photos | Resumes> / <customer> /
 * and for quotes, inside the customer's folder: "Engineered drawings" and "Photos" (the website names each file
 * "Drawing – …" or "Photo – …").
 */
function saveFiles_(list, form, email, client) {
  if (!list.length) return { saved: [] };
  if (list.length > MAX_FILES) return { error: "Too many files." };
  const allowed = /\.(pdf|jpe?g|png|gif|webp|heic|docx?|xlsx?|csv|dwg|dxf)$/i;
  let total = 0;
  const blobs = [];
  for (const f of list) {
    const name = String((f && f.name) || "file").replace(/[\\/:*?"<>|]/g, "_").slice(0, 120);
    if (!allowed.test(name)) return { error: "This file type isn't allowed: " + name };
    const bytes = Utilities.base64Decode(String((f && f.data) || ""));
    const mb = bytes.length / 1024 / 1024;
    if (mb > MAX_FILE_MB) return { error: "The file is too big: " + name };
    total += mb;
    blobs.push(Utilities.newBlob(bytes, String(f.type || "application/octet-stream"), name));
  }
  if (total > MAX_TOTAL_FILE_MB) return { error: "The files are too big together." };
  const kind = subFolder_(form === CONTACT_FORM ? PICKUP_FILES : form === JOB_FORM ? RESUME_FILES : QUOTE_FILES);
  const customer = childFolder_(kind, client || email);
  const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HHmm");
  const saved = blobs.map(function (b) {
    const name = b.getName();
    let folder = customer;
    let plain = name;
    if (/^Drawing – /.test(name)) {
      folder = childFolder_(customer, "Engineered drawings");
      plain = name.replace(/^Drawing – /, "");
    } else if (/^Photo – /.test(name)) {
      folder = childFolder_(customer, "Photos");
      plain = name.replace(/^Photo – /, "");
    }
    const file = folder.createFile(b).setName(stamp + " – " + form + " – " + plain);
    return { name: b.getName(), url: file.getUrl(), blob: b, mb: b.getBytes().length / 1024 / 1024 };
  });
  return { saved: saved };
}

function notifyOwner_(props, form, fields, files, flags, page, email, quote) {
  const name = customerName_(fields) || email;
  const pallet = findValue_(fields, /type of pallets/i);
  const qty = findValue_(fields, /quantity/i);
  // Contact page topic (General question / Yard appointment / Old pallet pickup) or the job applied for
  const topic = findValue_(fields, /what is it about|which job/i);
  const detail = [pallet, qty ? "(" + qty + ")" : ""].filter(String).join(" ");
  const what = form === "Job application" ? "job application" : /request|sign-up/i.test(form) ? form.toLowerCase() : /contact/i.test(form) ? "contact message" : form + " inquiry";
  // e.g. "New contact message – Yard appointment – Ann Lee", so Gmail can sort them by topic
  const subject = (flags.length ? "[Check] " : "") + "New " + what + (topic ? " – " + topic : "") + " – " + name + (detail ? " – " + detail : "");

  let rows = fields
    .map(function (f) {
      return (
        '<tr><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#666;vertical-align:top;width:40%">' + esc_(f.label) +
        '</td><td style="padding:8px 12px;border-bottom:1px solid #eee;color:#111;white-space:pre-wrap"><b>' + esc_(f.value) + "</b></td></tr>"
      );
    })
    .join("");
  if (files.length) {
    rows +=
      '<tr><td style="padding:8px 12px;color:#666;vertical-align:top">Uploaded files</td><td style="padding:8px 12px">' +
      files.map(function (f) { return '<a href="' + esc_(f.url) + '">' + esc_(f.name) + "</a>"; }).join("<br>") +
      "</td></tr>";
  }
  const warn = flags.length
    ? '<div style="background:#fff4e5;border:1px solid #f0b46c;border-radius:8px;padding:12px 14px;margin:0 0 16px">' +
      "<b>Please check before replying.</b> This request looked unusual:<br>• " + flags.map(esc_).join("<br>• ") +
      "<br><small>No confirmation email was sent to the customer.</small></div>"
    : "";
  const html =
    '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:640px">' +
    warn +
    '<h2 style="margin:0 0 4px;font-size:18px">New ' + esc_(form) + "</h2>" +
    '<p style="margin:0 0 16px;color:#666">From the website page ' + esc_(page || "/") + " · Press Reply to answer the customer.</p>" +
    (quote ? '<p style="margin:0 0 16px">These are the exact specifications for quote request <b>' + esc_(quote.ref) + "</b> (same customer).</p>" : "") +
    '<table style="border-collapse:collapse;width:100%">' + rows + "</table></div>";
  const text =
    (flags.length ? "PLEASE CHECK: " + flags.join("; ") + "\n\n" : "") +
    fields.map(function (f) { return f.label + ": " + f.value; }).join("\n") +
    (files.length ? "\n\nFiles:\n" + files.map(function (f) { return f.name + " " + f.url; }).join("\n") : "");

  const totalMb = files.reduce(function (s, f) { return s + f.mb; }, 0);
  // sales forms go to the sales inbox, everything else to the office (owner, 2026-12-19)
  const salesTo = SALES_FORMS.indexOf(form) !== -1 ? props.getProperty("SALES_EMAIL") : "";
  const msg = {
    to: salesTo || props.getProperty("NOTIFY_EMAIL"),
    subject: subject.slice(0, 240),
    htmlBody: html,
    body: text,
    replyTo: email,
    name: SENDER_NAME,
  };
  const cc = props.getProperty("NOTIFY_CC");
  if (cc) msg.cc = cc;
  if (files.length && totalMb <= ATTACH_IF_UNDER_MB) msg.attachments = files.map(function (f) { return f.blob; });
  MailApp.sendEmail(msg);
}

function confirmCustomer_(form, fields, email) {
  if (MailApp.getRemainingDailyQuota() < 10) return; // keep the last emails for your own notifications
  const first = (customerName_(fields).split(/\s+/)[0] || "").replace(/[^\p{L}'-]/gu, "");
  const newsletter = form === "Newsletter sign-up";
  const job = form === "Job application";
  const subject = newsletter
    ? "You're subscribed to Geo Pallet updates"
    : job
      ? "We received your application – " + BUSINESS_NAME
      : "We received your request – " + BUSINESS_NAME;
  const intro = newsletter
    ? "Thanks for subscribing. We'll send you occasional news and updates from " + BUSINESS_NAME + "."
    : job
      ? "Thanks for applying to " + BUSINESS_NAME + ". We've received your application and will contact you when a position opens that fits."
      : "Thanks for contacting " + BUSINESS_NAME + ". We've received your request and our team will contact you shortly with details.";
  const summary = newsletter
    ? ""
    : '<table style="border-collapse:collapse;margin-top:12px">' +
      fields
        .map(function (f) {
          return '<tr><td style="padding:4px 12px 4px 0;color:#666">' + esc_(f.label) + '</td><td style="padding:4px 0"><b>' + esc_(f.value) + "</b></td></tr>";
        })
        .join("") +
      "</table>";
  MailApp.sendEmail({
    to: email,
    subject: subject,
    htmlBody:
      '<div style="font-family:Arial,sans-serif;font-size:14px;max-width:600px;color:#111">' +
      "<p>Hi" + (first ? " " + esc_(first) : "") + ",</p><p>" + esc_(intro) + "</p>" +
      (summary ? "<p style=\"margin-bottom:0\">Here's a copy of what you sent:</p>" + summary : "") +
      "<p>Need it sooner? Call us at <b>" + BUSINESS_PHONE + "</b>.</p>" +
      "<p>— The " + BUSINESS_NAME + " team</p></div>",
    name: BUSINESS_NAME,
  });
}

/** Adds a row to a tab of the given Sheet; new questions get their own column automatically. */
function logRow_(book, tab, fields, files, flags, page) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const tabName = tab.slice(0, 90);
    const sheet = book.getSheetByName(tabName) || book.insertSheet(tabName);
    const base = ["Received", "Check?", "Page"];
    let header = sheet.getLastRow() ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String) : [];
    if (!header.length) header = base.slice();
    const labels = fields.map(function (f) { return f.label; }).concat(files.length ? ["Uploaded files"] : []);
    labels.forEach(function (l) {
      if (header.indexOf(l) === -1) header.push(l);
    });
    sheet.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight("bold");
    sheet.setFrozenRows(1);
    const row = header.map(function (h) {
      if (h === "Received") return new Date();
      if (h === "Check?") return flags.join("; ");
      if (h === "Page") return page;
      if (h === "Uploaded files") return files.map(function (f) { return f.url; }).join("\n");
      const f = fields.find(function (x) { return x.label === h; });
      // a leading = + - @ would make Sheets treat the answer as a formula
      return f ? (/^[=+\-@]/.test(f.value) ? "'" + f.value : f.value) : "";
    });
    sheet.appendRow(row);
  } finally {
    lock.releaseLock();
  }
}

// ---------- Quote reference numbers ----------

/** The contact or newsletter Sheet; made the first time it is needed, in the same Drive folder as the quotes Sheet. */
function otherBook_(kind) {
  const props = PropertiesService.getScriptProperties();
  const spec = OTHER_BOOKS[kind];
  const id = props.getProperty(spec.prop);
  if (id) {
    try {
      return SpreadsheetApp.openById(id);
    } catch (err) {
      // deleted: make a new one below
    }
  }
  const book = SpreadsheetApp.create(spec.name);
  props.setProperty(spec.prop, book.getId());
  try {
    const parents = DriveApp.getFileById(book_().getId()).getParents();
    if (parents.hasNext()) DriveApp.getFileById(book.getId()).moveTo(parents.next());
  } catch (err) {
    // stays in My Drive
  }
  const first = book.getSheets()[0];
  first.setName(kind === "newsletter" ? "Subscribers" : kind === "jobs" ? tabName_(JOB_TABS[0]) : "General question");
  return book;
}

/** A safe Sheet tab name: "Pallet builder / nailer" → "Pallet builder & nailer" (no slashes or other odd marks). */
function tabName_(s) {
  return String(s).replace(/\s*\/\s*/g, " & ").replace(/[\\?*\[\]:]/g, " ").replace(/\s+/g, " ").trim().slice(0, 90) || "Other";
}

/** The quotes Sheet (the one this script belongs to). */
function book_() {
  const id = PropertiesService.getScriptProperties().getProperty("SHEET_ID");
  return id ? SpreadsheetApp.openById(id) : SpreadsheetApp.getActiveSpreadsheet();
}

/** Next quote reference: Q-1001, Q-1002, … (kept in Script properties as NEXT_REF; never repeats). */
function nextRef_() {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const props = PropertiesService.getScriptProperties();
    const n = Math.max(Number(props.getProperty("NEXT_REF")) || FIRST_REF, FIRST_REF);
    props.setProperty("NEXT_REF", String(n + 1));
    return "Q-" + n;
  } finally {
    lock.releaseLock();
  }
}

/** The "Quote request" row with this reference, only if it was sent with the same email. */
function findQuoteRow_(ref, email) {
  const sheet = book_().getSheetByName(QUOTE_FORM);
  if (!sheet || sheet.getLastRow() < 2) return null;
  const values = sheet.getDataRange().getValues();
  const header = values[0].map(String);
  const refCol = header.indexOf("Reference");
  const mailCol = header.findIndex(function (h) { return /e-?mail/i.test(h); });
  if (refCol === -1 || mailCol === -1) return null;
  for (let r = values.length - 1; r >= 1; r--) {
    if (String(values[r][refCol]) === ref) {
      return String(values[r][mailCol]).trim().toLowerCase() === email.trim().toLowerCase() ? { sheet: sheet, row: r + 1, ref: ref } : null;
    }
  }
  return null;
}

/**
 * Adds a detailed form's answers to the customer's row in "Quote request" (owner, 2026-12-13: one row per
 * customer, extra columns to the right, no link). Contact details are already in the row and are skipped; so are
 * heat treatment / quantity / how often when the answer is the same as in the quote. If the row already has a
 * detailed form (a second pallet type), returns false and the caller writes it to the "Long detailed submission" tab.
 */
function addToQuoteRow_(quote, form, fields, files) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sheet = quote.sheet;
    let header = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0].map(String);
    const current = sheet.getRange(quote.row, 1, 1, header.length).getValues()[0];
    const at = function (h) { return header.indexOf(h); };
    if (at("Detailed form") !== -1 && String(current[at("Detailed form")])) return false;

    const quoteValue = function (re) {
      for (let c = 0; c < header.length; c++) if (re.test(header[c]) && header[c] !== "Detailed form") return String(current[c]).trim().toLowerCase();
      return null;
    };
    const add = [{ label: "Detailed form", value: form + " (" + Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd HH:mm") + ")" }];
    fields.forEach(function (f) {
      if (f.label === "Reference" || CONTACT_LABEL.test(f.label)) return;
      const same = SAME_AS_QUOTE.find(function (re) { return re.test(f.label); });
      if (same && quoteValue(same) === f.value.trim().toLowerCase()) return;
      add.push(f);
    });
    if (files.length) add.push({ label: "Spec files", value: files.map(function (f) { return f.url; }).join("\n") });

    add.forEach(function (f) {
      if (at(f.label) === -1) header.push(f.label);
    });
    sheet.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight("bold");
    add.forEach(function (f) {
      const v = /^[=+\-@]/.test(f.value) ? "'" + f.value : f.value;
      sheet.getRange(quote.row, at(f.label) + 1).setValue(v);
    });
    return true;
  } finally {
    lock.releaseLock();
  }
}
