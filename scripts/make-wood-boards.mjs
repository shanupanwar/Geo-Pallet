// Makes the long wood boards for the Products page "Our wood" picker (2026-12-18).
// The owner's catalog photos (public/textures/wood-*.jpg) are small, so each is turned so the grain runs along the
// board and joined with mirrored copies (book-matched, like real wood) into one sharp board. Douglas fir has no photo:
// its board is cut from the pine grain photo and coloured rosy tan.
// Run: node scripts/make-wood-boards.mjs
import sharp from "sharp";

const T = "public/textures";
async function fromPhoto(name) {
  const piece = await sharp(`${T}/wood-${name}.jpg`).rotate(90).toBuffer(); // 324 × 247, grain along the length
  const flipped = await sharp(piece).flop().toBuffer();
  const { width: w, height: h } = await sharp(piece).metadata();
  await sharp({ create: { width: w * 3, height: h, channels: 3, background: "#000" } })
    .composite([
      { input: piece, left: 0, top: 0 },
      { input: flipped, left: w, top: 0 },
      { input: piece, left: w * 2, top: 0 },
    ])
    .jpeg({ quality: 88 })
    .toFile(`${T}/board-${name}.jpg`);
}
for (const n of ["spf", "hem-fir", "hardwood"]) await fromPhoto(n);
// grey first in its own step (sharp would otherwise grey the colour again at the end), then colour it
const grey = await sharp(`${T}/pallet-wood.jpg`)
  .extract({ left: 200, top: 520, width: 1500, height: 380 })
  .resize({ width: 972, height: 247, fit: "cover" })
  .greyscale()
  .toColourspace("srgb")
  .toBuffer();
await sharp(grey)
  .tint({ r: 196, g: 128, b: 84 })
  .modulate({ brightness: 0.82, saturation: 1.15 })
  .jpeg({ quality: 88 })
  .toFile(`${T}/board-douglas-fir.jpg`);
console.log("boards made");
