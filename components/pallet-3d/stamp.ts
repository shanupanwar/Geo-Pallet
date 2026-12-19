import * as THREE from "three";
import { COMPANY } from "@/lib/site";

/** Canadian maple leaf outline in a 0..1 box (x across, y down). */
const LEAF: [number, number][] = [
  [0.5, 0], [0.43, 0.14], [0.35, 0.1], [0.39, 0.35], [0.28, 0.22], [0.25, 0.29], [0.11, 0.25], [0.16, 0.39], [0.09, 0.42],
  [0.27, 0.56], [0.22, 0.64], [0.47, 0.6], [0.475, 0.86], [0.525, 0.86], [0.53, 0.6], [0.78, 0.64], [0.73, 0.56], [0.91, 0.42],
  [0.84, 0.39], [0.89, 0.25], [0.75, 0.29], [0.72, 0.22], [0.61, 0.35], [0.65, 0.1], [0.57, 0.14],
];

/**
 * Our real ISPM 15 heat-treatment mark, as printed on our pallets (owner's stamp photo, 2026-12-09):
 * one box [IPPC wheat-ear symbol | CA-01102 over HT], then a second box [maple leaf, CMSA, 385]. Every text is measured and fitted inside its own
 * box, so nothing ever touches the frame or the dividing lines. Numbers come from COMPANY in lib/site.ts.
 */
export function stampTexture() {
  const W = 1024;
  const H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const ink = "rgba(28, 14, 6, 0.96)";
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineJoin = "round";
  g.lineCap = "round";
  const pad = 22; // frame inset
  const line = 16; // frame thickness
  const inner = pad + line / 2;
  // two separate boxes with a gap between them, like the real stamp (owner's HT Stamp.pdf, 2026-12-19):
  // [IPPC symbol | CA-01102 over HT]   [maple leaf, CMSA, 385]
  const s1 = 230; // dividing line inside the first box
  const s2 = 720; // middle of the gap between the boxes (leaf box a little wider, so the leaf and CMSA can be big)
  const boxGap = 44;
  const aRight = s2 - boxGap / 2;
  const bLeft = s2 + boxGap / 2;
  g.lineWidth = line;
  g.beginPath();
  g.roundRect(pad, pad, aRight - pad, H - pad * 2, 8);
  g.roundRect(bLeft, pad, W - pad - bLeft, H - pad * 2, 8);
  g.stroke();
  g.lineWidth = 12;
  g.beginPath();
  g.moveTo(s1, pad);
  g.lineTo(s1, H - pad);
  g.stroke();

  // 1. IPPC symbol, drawn like the official mark (owner's reference picture, 2026-12-19): a straight stem, the ear on its
  //    left as a ladder of grains sloping down into the stem, a short tail at the foot, and I P P C down its right side
  const stemX = 138;
  const earX = 80;
  const stemTop = 92;
  const stemBottom = 440;
  const earTop = 132;
  const step = 46;
  const rungs = 6;
  const drop = 30;
  const earBottom = earTop + step * (rungs - 1);
  g.lineWidth = 14;
  g.beginPath();
  g.moveTo(stemX, stemTop);
  g.lineTo(stemX, stemBottom);
  g.moveTo(earX, earTop);
  g.lineTo(earX, earBottom);
  for (let i = 0; i < rungs; i++) {
    const y = earTop + i * step;
    g.moveTo(earX, y);
    g.lineTo(stemX, y + drop);
  }
  // tail at the foot of the stem, rising to the right under the C
  g.moveTo(stemX, earBottom + drop + 26);
  g.lineTo(206, earBottom + drop - 8);
  g.stroke();
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "800 66px Arial, Helvetica, sans-serif";
  ["I", "P", "P", "C"].forEach((ch, i) => g.fillText(ch, 180 + i * 3, 124 + i * 72));

  g.textAlign = "center";
  g.textBaseline = "middle";
  /** Largest bold font (up to `max` px) whose text fits in w × h. */
  const fit = (text: string, x: number, y: number, w: number, h: number, max: number) => {
    let size = max;
    g.font = `800 ${size}px Arial, Helvetica, sans-serif`;
    while (size > 10 && (g.measureText(text).width > w || size * 0.74 > h)) {
      size -= 2;
      g.font = `800 ${size}px Arial, Helvetica, sans-serif`;
    }
    g.fillText(text, x, y + size * 0.04);
  };
  const gap = 30; // clear space between text and any line

  // 2. facility number over HT
  const mx = (s1 + aRight - line / 2) / 2;
  const mw = aRight - line / 2 - s1 - gap * 2;
  fit(COMPANY.cfiaNumber || "CA", mx, H * 0.33, mw, H * 0.3, 140);
  fit("HT", mx, H * 0.68, mw, H * 0.34, 190);

  // 3. agency: maple leaf, then CMSA and the agency number
  const rx = (bLeft + line / 2 + W - inner) / 2;
  const rw = W - inner - bLeft - line / 2 - gap * 2;
  const [agency = "", agencyNo = ""] = (COMPANY.htAgency || "").split(" ");
  // leaf as wide as the box allows, sitting right above CMSA (owner, 2026-12-19: bigger, no big gap)
  const lw = Math.min(210, rw + gap * 2 - 24);
  const lx = rx - lw / 2;
  const ly = 52;
  g.beginPath();
  LEAF.forEach(([x, y], i) => (i ? g.lineTo(lx + x * lw, ly + y * lw) : g.moveTo(lx + x * lw, ly + y * lw)));
  g.closePath();
  g.fill();
  const leafBottom = ly + lw * 0.86;
  if (agency) fit(agency, rx, leafBottom + 50, rw + 30, 74, 84);
  if (agencyNo) fit(agencyNo, rx, leafBottom + 150, rw, 90, 100);

  // light scorch texture so it reads as printed into the wood, without eating the letters
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.2})`;
    g.fillRect(Math.random() * W, Math.random() * H, 3, 3);
  }
  g.globalCompositeOperation = "source-over";
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
