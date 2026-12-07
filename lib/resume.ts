/**
 * Careers form: checks that a resume is a real, text-based document that hiring software (ATS) can read
 * (owner, 2026-12-07: resume required, no photos or scans). Runs in the browser before sending.
 * It can't tell whether the experience written in it is true: that is checked in the interview.
 * Returns "" when the file is fine, otherwise a message for the visitor.
 */
const BAD_KIND = "Please upload your resume as a PDF or Word file (.pdf, .doc or .docx).";
const SCAN = "This PDF looks like a photo or scan with no readable text. Please upload a PDF or Word resume with real text.";

export async function checkResume(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (!/\.(pdf|docx?)$/.test(name)) return BAD_KIND;
  if (file.size < 2 * 1024) return "This file looks empty. Please upload your full resume.";
  const bytes = new Uint8Array(await file.arrayBuffer());
  const head = String.fromCharCode(...bytes.slice(0, 8));

  if (name.endsWith(".docx")) {
    // A Word file is a zip that contains word/document.xml (file names inside a zip are stored as plain text)
    return head.startsWith("PK") && latin1(bytes).includes("word/document.xml") ? "" : BAD_KIND;
  }
  if (name.endsWith(".doc")) {
    return bytes[0] === 0xd0 && bytes[1] === 0xcf && bytes[2] === 0x11 && bytes[3] === 0xe0 ? "" : BAD_KIND;
  }

  // PDF: must have fonts (= real text). A scanned or photographed resume has only pictures.
  if (!head.startsWith("%PDF")) return BAD_KIND;
  const raw = latin1(bytes);
  if (raw.includes("/Font") || / Tf\b/.test(raw)) return "";
  // Newer PDFs pack their objects into compressed streams: open a few and look again
  if (typeof DecompressionStream === "undefined") return "";
  let checked = 0;
  for (const m of raw.matchAll(/\/FlateDecode[\s\S]{0,400}?stream\r?\n/g)) {
    if (checked++ > 60) break;
    const start = (m.index ?? 0) + m[0].length;
    const end = raw.indexOf("endstream", start);
    if (end < 0) continue;
    const text = await inflate(bytes.slice(start, end));
    if (text && (text.includes("/Font") || / Tf\b/.test(text) || /\bTj\b|\bTJ\b/.test(text))) return "";
  }
  return SCAN;
}

function latin1(bytes: Uint8Array) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return s;
}

async function inflate(data: Uint8Array): Promise<string> {
  try {
    const stream = new Blob([data as BlobPart]).stream().pipeThrough(new DecompressionStream("deflate"));
    const out = new Uint8Array(await new Response(stream).arrayBuffer());
    return latin1(out.subarray(0, 400000));
  } catch {
    return "";
  }
}
