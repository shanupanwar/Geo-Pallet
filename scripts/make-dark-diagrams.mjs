/**
 * Makes dark-page versions of the quote-form diagrams (owner, 2026-11-30: no white boxes behind them).
 * The red "selected part" stays as it is; the faint outline of the rest of the pallet becomes light grey
 * so it shows on black. Writes <name>-dark.png next to each original. Run: node scripts/make-dark-diagrams.mjs
 */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const forms = fs.readdirSync("content/forms").filter((f) => f.endsWith(".json"));
const images = new Set();
for (const f of forms) {
  const d = JSON.parse(fs.readFileSync(path.join("content/forms", f), "utf8"));
  for (const x of d.fields || []) if (x.type === "hint" && x.image) images.add(x.image);
}
let n = 0;
for (const src of images) {
  const file = path.join("public", src);
  const out = file.replace(/\.png$/i, "-dark.png");
  if (!fs.existsSync(file)) continue;
  const { data, info } = await sharp(file).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let i = 0; i < data.length; i += 4) {
    const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
    if (a < 8) continue;
    const red = r - Math.max(g, b) > 90; // the highlighted part
    if (!red) {
      data[i] = 214;
      data[i + 1] = 206;
      data[i + 2] = 196;
      data[i + 3] = Math.min(255, Math.round(a * 1.6));
    }
  }
  await sharp(data, { raw: info }).resize({ width: 900, withoutEnlargement: true }).png({ compressionLevel: 9, palette: true }).toFile(out);
  n++;
}
console.log(`Dark diagrams: ${n} made.`);
