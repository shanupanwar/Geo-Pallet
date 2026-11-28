// Builds the free "Pallet Buyer's Checklist" PDF from docs/guides/pallet-buyers-checklist.html
// using the Google Chrome installed on this Mac (run by hand after editing the guide; not part of the site build).
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const chrome = process.env.CHROME || "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const src = resolve("docs/guides/pallet-buyers-checklist.html");
const out = resolve("public/guides/geo-pallet-pallet-buyers-checklist.pdf");

execFileSync(chrome, [
  "--headless=new",
  "--disable-gpu",
  "--no-pdf-header-footer",
  "--virtual-time-budget=8000",
  "--allow-file-access-from-files",
  `--print-to-pdf=${out}`,
  `file://${src}`,
], { stdio: "inherit" });
console.log("Guide PDF written to", out);
