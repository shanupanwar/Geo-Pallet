// Removes the built-in pictures (textures) from 3D model files whose wood is painted by the website itself
// (components/pallet-3d/wood.ts gives every board its own pine grain, so the model's own picture is never shown).
// Each picture is ~250 KB that doesn't shrink in transfer, so this makes the homepage and Products 3D much lighter.
// The recycled Grade A/B models keep their pictures (they show their own worn wood).
//
//   node scripts/strip-glb-textures.mjs public/models/two-way-pallet.glb [more.glb …]
//
// After running it, bump the ?v= version in HeroShowcase.tsx, PackagingStory.tsx and MODEL_VERSION in ProcessScroller.tsx.
import fs from "node:fs";

for (const file of process.argv.slice(2)) {
  if (/recycled/i.test(file)) {
    console.log(`skip ${file} (recycled models keep their own wood picture)`);
    continue;
  }
  const buf = fs.readFileSync(file);
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error(`${file} is not a .glb file`);
  const jsonLen = buf.readUInt32LE(12);
  const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8").trim());
  const binStart = 20 + jsonLen + 8;
  const bin = buf.subarray(binStart, binStart + buf.readUInt32LE(20 + jsonLen));

  if (!json.images?.length) {
    console.log(`skip ${file} (no pictures inside)`);
    continue;
  }
  // buffer views used only by pictures
  const drop = new Set(json.images.map((i) => i.bufferView).filter((v) => v != null));
  delete json.images;
  delete json.textures;
  delete json.samplers;
  for (const m of json.materials || []) {
    if (m.pbrMetallicRoughness) {
      delete m.pbrMetallicRoughness.baseColorTexture;
      delete m.pbrMetallicRoughness.metallicRoughnessTexture;
    }
    delete m.normalTexture;
    delete m.occlusionTexture;
    delete m.emissiveTexture;
  }

  // rebuild the binary part with only the views that are still used, each on a 4-byte boundary
  const parts = [];
  const newIndex = new Map();
  const views = [];
  let offset = 0;
  json.bufferViews.forEach((v, i) => {
    if (drop.has(i)) return;
    const data = bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
    const pad = (4 - (offset % 4)) % 4;
    if (pad) parts.push(Buffer.alloc(pad));
    offset += pad;
    newIndex.set(i, views.length);
    views.push({ ...v, byteOffset: offset });
    parts.push(data);
    offset += data.length;
  });
  json.bufferViews = views;
  for (const a of json.accessors || []) {
    if (a.bufferView != null) a.bufferView = newIndex.get(a.bufferView);
    if (a.sparse) {
      a.sparse.indices.bufferView = newIndex.get(a.sparse.indices.bufferView);
      a.sparse.values.bufferView = newIndex.get(a.sparse.values.bufferView);
    }
  }
  const newBin = Buffer.concat(parts);
  const binPadded = Buffer.concat([newBin, Buffer.alloc((4 - (newBin.length % 4)) % 4)]);
  json.buffers = [{ byteLength: binPadded.length }];
  if (json.extensionsUsed) json.extensionsUsed = json.extensionsUsed.filter((e) => !/texture/i.test(e));
  if (json.extensionsRequired) json.extensionsRequired = json.extensionsRequired.filter((e) => !/texture/i.test(e));

  let text = Buffer.from(JSON.stringify(json), "utf8");
  text = Buffer.concat([text, Buffer.alloc((4 - (text.length % 4)) % 4, 0x20)]);
  const head = Buffer.alloc(12);
  head.writeUInt32LE(0x46546c67, 0);
  head.writeUInt32LE(2, 4);
  head.writeUInt32LE(12 + 8 + text.length + 8 + binPadded.length, 8);
  const jh = Buffer.alloc(8);
  jh.writeUInt32LE(text.length, 0);
  jh.writeUInt32LE(0x4e4f534a, 4);
  const bh = Buffer.alloc(8);
  bh.writeUInt32LE(binPadded.length, 0);
  bh.writeUInt32LE(0x004e4942, 4);
  const out = Buffer.concat([head, jh, text, bh, binPadded]);
  fs.writeFileSync(file, out);
  console.log(`${file}: ${(buf.length / 1024) | 0} KB → ${(out.length / 1024) | 0} KB`);
}
