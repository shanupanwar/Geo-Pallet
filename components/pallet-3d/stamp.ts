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
 * [wheat-ear IPPC symbol] | CA-01102 over HT | maple leaf, CMSA, 385. Every text is measured and fitted inside its own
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
  g.lineWidth = line;
  g.beginPath();
  g.roundRect(pad, pad, W - pad * 2, H - pad * 2, 14);
  g.stroke();
  // three boxes: symbol | number + HT | agency
  const s1 = 230;
  const s2 = 760;
  g.lineWidth = 12;
  for (const x of [s1, s2]) {
    g.beginPath();
    g.moveTo(x, pad);
    g.lineTo(x, H - pad);
    g.stroke();
  }

  // 1. IPPC symbol: a wheat ear (stem + pairs of grains up the stem)
  const cx = (inner + s1) / 2;
  const top = 92;
  const bottom = H - 92;
  g.lineWidth = 11;
  g.beginPath();
  g.moveTo(cx, bottom);
  g.lineTo(cx, top);
  g.stroke();
  g.lineWidth = 9;
  const n = 6;
  for (let i = 0; i < n; i++) {
    const y = top + 22 + i * ((bottom - top - 120) / (n - 1));
    for (const dir of [-1, 1]) {
      g.beginPath();
      g.ellipse(cx + dir * 24, y + 10, 10, 26, dir * -0.55, 0, Math.PI * 2);
      g.fill();
    }
  }
  // small leaf at the foot of the stem
  g.beginPath();
  g.moveTo(cx, bottom - 40);
  g.quadraticCurveTo(cx + 46, bottom - 70, cx + 56, bottom - 118);
  g.stroke();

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
  const mx = (s1 + s2) / 2;
  const mw = s2 - s1 - gap * 2;
  fit(COMPANY.cfiaNumber || "CA", mx, H * 0.33, mw, H * 0.3, 140);
  fit("HT", mx, H * 0.68, mw, H * 0.34, 190);

  // 3. agency: maple leaf, then CMSA and the agency number
  const rx = (s2 + W - inner) / 2;
  const rw = W - inner - s2 - gap * 2;
  const [agency = "", agencyNo = ""] = (COMPANY.htAgency || "").split(" ");
  const lw = 130;
  const lx = rx - lw / 2;
  const ly = 62;
  g.beginPath();
  LEAF.forEach(([x, y], i) => (i ? g.lineTo(lx + x * lw, ly + y * lw) : g.moveTo(lx + x * lw, ly + y * lw)));
  g.closePath();
  g.fill();
  if (agency) fit(agency, rx, H * 0.6, rw, 70, 78);
  if (agencyNo) fit(agencyNo, rx, H * 0.8, rw, 80, 90);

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
