import * as THREE from "three";

/**
 * Shared 3D building blocks for the pallet models (three.js). Everything is built from boxes sized
 * in real inches (scaled by S), with a wood-grain texture drawn in code, so no model files are needed.
 */

export const S = 0.1; // scene units per inch

export type Finish = "new" | "light" | "aged" | "weathered";

const TONES: Record<Finish, string[]> = {
  new: ["#d9b98a", "#d3b07c", "#dcc095", "#cfa974", "#d6b583"],
  light: ["#d2b388", "#cbab7e", "#d6ba92", "#c6a577", "#cfb085"],
  aged: ["#c4a27a", "#b8976d", "#c9a983", "#b18f66", "#bf9f78"],
  weathered: ["#9c8b76", "#8f7f6b", "#a69480", "#857563", "#998771"],
};

export function woodTexture(seed: number, finish: Finish = "new") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 64;
  const g = c.getContext("2d")!;
  const tones = TONES[finish];
  g.fillStyle = tones[seed % tones.length];
  g.fillRect(0, 0, c.width, c.height);
  let r = seed * 9301 + 49297;
  const rand = () => (r = (r * 9301 + 49297) % 233280) / 233280;
  const grain = finish === "weathered" ? "70, 60, 50" : "120, 80, 40";
  for (let i = 0; i < 46; i++) {
    const y = rand() * c.height;
    g.strokeStyle = `rgba(${grain}, ${0.06 + rand() * 0.12})`;
    g.lineWidth = 0.6 + rand() * 1.4;
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= c.width; x += 32) g.lineTo(x, y + Math.sin(x / (40 + rand() * 60) + seed) * (1 + rand() * 2.5));
    g.stroke();
  }
  for (let k = 0; k < 2; k++) {
    if (rand() < 0.45) continue;
    const x = rand() * c.width;
    const y = 12 + rand() * (c.height - 24);
    const grd = g.createRadialGradient(x, y, 0, x, y, 7);
    grd.addColorStop(0, "rgba(90, 55, 25, 0.75)");
    grd.addColorStop(1, "rgba(90, 55, 25, 0)");
    g.fillStyle = grd;
    g.beginPath();
    g.ellipse(x, y, 9, 5, 0, 0, Math.PI * 2);
    g.fill();
  }
  if (finish !== "new") {
    // scuffs and dark marks on used wood
    for (let k = 0; k < (finish === "weathered" ? 14 : 6); k++) {
      g.fillStyle = `rgba(40, 32, 25, ${0.05 + rand() * 0.12})`;
      g.fillRect(rand() * c.width, rand() * c.height, 10 + rand() * 50, 2 + rand() * 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** One piece of lumber, w × h × d in inches. Grain runs along X unless `grainAlongX` is false. */
export function board(w: number, h: number, d: number, seed: number, grainAlongX = true, finish: Finish = "new") {
  const tex = woodTexture(seed, finish);
  if (!grainAlongX) tex.rotation = Math.PI / 2;
  tex.center.set(0.5, 0.5);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: finish === "new" ? 0.82 : 0.9, metalness: 0 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w * S, h * S, d * S), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function put(group: THREE.Group, mesh: THREE.Mesh, x: number, y: number, z: number) {
  mesh.position.set(x * S, y * S, z * S);
  group.add(mesh);
  return mesh;
}

const spread = (count: number, span: number, size: number) =>
  Array.from({ length: count }, (_, i) => -span / 2 + size / 2 + (i * (span - size)) / Math.max(1, count - 1));

const nailMat = () => new THREE.MeshStandardMaterial({ color: 0x5b5b5b, roughness: 0.5, metalness: 0.6 });

function nails(group: THREE.Group, xs: number[], zs: number[], y: number) {
  const geo = new THREE.CylinderGeometry(0.035, 0.035, 0.01, 10);
  const mat = nailMat();
  xs.forEach((x) =>
    zs.forEach((z) =>
      [-1.4, 1.4].forEach((dx) => {
        const n = new THREE.Mesh(geo, mat);
        n.position.set((x + dx) * S, y * S + 0.005, z * S);
        group.add(n);
      }),
    ),
  );
}

type StringerOpts = {
  length?: number;
  width?: number;
  stringers?: number;
  top?: number;
  bottom?: number;
  notched?: boolean;
  inset?: number; // wing pallets: stringers set in from the deck edge
  stringerH?: number;
  stringerW?: number;
  finish?: Finish;
  /** board indexes (top deck) replaced with fresh lumber, for repaired recycled pallets */
  repaired?: number[];
};

/** Stringer-style pallet (2-way, 4-way when notched, wing when inset, skid when bottom = 0). */
export function stringerPallet(o: StringerOpts = {}) {
  const L = o.length ?? 48;
  const W = o.width ?? 40;
  const T = 0.625;
  const DW = 5.5;
  const SH = o.stringerH ?? 3.5;
  const SW = o.stringerW ?? 1.5;
  const finish = o.finish ?? "new";
  const bottom = o.bottom ?? 5;
  const base = bottom > 0 ? T : 0;
  const g = new THREE.Group();
  const inset = o.inset ?? 0;
  const zs = spread(o.stringers ?? 3, W - inset * 2, SW);

  zs.forEach((z, i) => {
    if (o.notched) {
      // top rail plus three feet leaves two 9" notches for forklift tines from the sides
      const railH = SH * 0.45;
      put(g, board(L, railH, SW, 10 + i, true, finish), 0, base + SH - railH / 2, z);
      const footL = (L - 2 * 9) / 3;
      [-(L / 2 - footL / 2), 0, L / 2 - footL / 2].forEach((x, k) =>
        put(g, board(footL, SH - railH, SW, 13 + i + k, true, finish), x, base + (SH - railH) / 2, z),
      );
    } else {
      put(g, board(L, SH, SW, 10 + i, true, finish), 0, base + SH / 2, z);
    }
  });

  const topXs = spread(o.top ?? 7, L, DW);
  topXs.forEach((x, i) => {
    const fresh = o.repaired?.includes(i);
    put(g, board(DW, T, W, 20 + i, false, fresh ? "new" : finish), x, base + SH + T / 2, 0);
  });
  spread(bottom, L, DW).forEach((x, i) => put(g, board(DW, T, W, 40 + i, false, finish), x, T / 2, 0));
  nails(g, topXs, zs, base + SH + T);
  return g;
}

/** Block pallet: 9 blocks, stringer boards on top of them, deck boards, and bottom boards. */
export function blockPallet(finish: Finish = "new") {
  const L = 48;
  const W = 40;
  const T = 0.75;
  const B = 5.5;
  const BH = 3.75;
  const g = new THREE.Group();
  const xs = spread(3, L, B);
  const zs = spread(3, W, B);
  zs.forEach((z, i) => put(g, board(L, T, B, 60 + i, true, finish), 0, T / 2, z)); // bottom boards
  xs.forEach((x, i) => zs.forEach((z, j) => put(g, board(B, BH, B, 70 + i * 3 + j, true, finish), x, T + BH / 2, z)));
  zs.forEach((z, i) => put(g, board(L, T, B, 80 + i, true, finish), 0, T + BH + T / 2, z)); // stringer boards
  const topXs = spread(7, L, 5.5);
  topXs.forEach((x, i) => put(g, board(5.5, T, W, 90 + i, false, finish), x, T * 2 + BH + T / 2, 0));
  nails(g, topXs, zs, T * 3 + BH);
  return g;
}

/** Wood cribbing: a crib tower of 6" × 6" timbers stacked in crossing layers. */
export function cribbing() {
  const g = new THREE.Group();
  const len = 36;
  const t = 5.5;
  for (let layer = 0; layer < 6; layer++) {
    const y = t / 2 + layer * t;
    [-12, 12].forEach((o, k) => {
      if (layer % 2 === 0) put(g, board(len, t, t, 100 + layer * 2 + k), 0, y, o);
      else put(g, board(t, t, len, 100 + layer * 2 + k, false), o, y, 0);
    });
  }
  return g;
}

/** Wooden crate on a skid base: slatted walls with corner cleats and a slatted lid. */
export function crate() {
  const g = new THREE.Group();
  const L = 48;
  const W = 40;
  const H = 34;
  const T = 0.75;
  // skid base
  spread(3, W - 4, 3.5).forEach((z, i) => put(g, board(L, 3.5, 3.5, 120 + i), 0, 1.75, z));
  put(g, board(L, T, W, 124, true), 0, 3.5 + T / 2, 0);
  const y0 = 3.5 + T;
  const slat = 5.5;
  const rows = Math.floor(H / (slat + 1));
  for (let r = 0; r < rows; r++) {
    const y = y0 + slat / 2 + r * (slat + 1);
    put(g, board(L, slat, T, 130 + r), 0, y, W / 2 - T / 2);
    put(g, board(L, slat, T, 140 + r), 0, y, -W / 2 + T / 2);
    put(g, board(T, slat, W - 2 * T, 150 + r, false), L / 2 - T / 2, y, 0);
    put(g, board(T, slat, W - 2 * T, 160 + r, false), -L / 2 + T / 2, y, 0);
  }
  const wallH = rows * (slat + 1);
  // corner cleats
  [
    [L / 2 + T / 2, W / 2 + T / 2],
    [-L / 2 - T / 2, W / 2 + T / 2],
    [L / 2 + T / 2, -W / 2 - T / 2],
    [-L / 2 - T / 2, -W / 2 - T / 2],
  ].forEach(([x, z], i) => put(g, board(T, wallH, 3.5, 170 + i, false), x, y0 + wallH / 2, z));
  // lid slats, slightly raised to show it is a lid
  spread(8, L, 5.5).forEach((x, i) => put(g, board(5.5, T, W + 1.5, 180 + i, false), x, y0 + wallH + T / 2 + 0.2, 0));
  return g;
}

export type ModelKind =
  | "custom"
  | "stringer"
  | "twoway"
  | "fourway"
  | "block"
  | "wing"
  | "skid"
  | "crib"
  | "crate"
  | "recycled"
  | "gradeA"
  | "gradeB";

/** Build the 3D model for one product type. */
export function buildModel(kind: ModelKind): THREE.Group {
  switch (kind) {
    case "custom":
      return stringerPallet({ length: 60, width: 36, stringers: 4, top: 9, bottom: 5 });
    case "stringer":
    case "twoway":
      return stringerPallet();
    case "fourway":
      return stringerPallet({ notched: true });
    case "block":
      return blockPallet();
    case "wing":
      return stringerPallet({ inset: 4, top: 7, bottom: 5 });
    case "skid":
      return stringerPallet({ bottom: 0, stringerH: 3.5, stringerW: 3.5, top: 7 });
    case "crib":
      return cribbing();
    case "crate":
      return crate();
    case "recycled":
      return stringerPallet({ finish: "aged", repaired: [2, 5] });
    case "gradeA":
      return stringerPallet({ finish: "light", repaired: [3] });
    case "gradeB":
      return stringerPallet({ finish: "weathered", repaired: [1, 4, 5] });
    default:
      return stringerPallet();
  }
}

/** Free a model's geometry, textures and materials. */
export function disposeModel(root: THREE.Object3D) {
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      const m = o.material as THREE.MeshStandardMaterial;
      m.map?.dispose();
      m.dispose();
    }
  });
}
