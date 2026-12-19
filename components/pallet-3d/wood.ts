import * as THREE from "three";

/** Natural pine shades; each board gets one (with a little variation) so they don't look identical. */
const PINE = [0xe6b06f, 0xedbd82, 0xdea566, 0xe9b779, 0xe2ab6c, 0xf0c38b];

/** World size one copy of the wood picture covers: along the grain, and across it. */
const ALONG = 1.15;
const ACROSS = 0.76;

const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Gives every board real pine grain from a wood photo (public/textures/pallet-wood.jpg, the owner's
 * Pexels pine photo turned to grain only) instead of one picture stretched over the whole pallet:
 * the grain runs along each board's length, each board starts at a different spot in the photo and
 * has its own pine shade. Call after the meshes sit in their final (assembled) place.
 * Returns the new materials so the caller can fade them.
 */
export function dressWood(meshes: THREE.Mesh[], renderer: THREE.WebGLRenderer, onReady?: () => void): THREE.MeshStandardMaterial[] {
  const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
  // redraw once the picture has arrived (the scenes only redraw when scrolled)
  const tex = new THREE.TextureLoader().load(`${base}/textures/pallet-wood` + ".jpg", () => onReady?.());
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  const size = new THREE.Vector3();
  const axes = ["x", "y", "z"] as const;
  type Ax = (typeof axes)[number];

  return meshes.map((m, i) => {
    m.updateMatrixWorld(true);
    const g = m.geometry.clone();
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position;
    const nor = g.attributes.normal;
    const mw = m.matrixWorld;
    const nm = new THREE.Matrix3().getNormalMatrix(mw);
    new THREE.Box3().setFromObject(m).getSize(size);
    const long: Ax = size.x >= size.y && size.x >= size.z ? "x" : size.z >= size.y ? "z" : "y";
    // each board sits inside ONE copy of the wood picture, so the join between two copies never shows as a straight line
    // across a board (owner, 2026-12-19: "this line in the texture looks unreal" on the block pallet)
    const bmin = new THREE.Box3().setFromObject(m).min;
    const spanFor = (a: Ax, unit: number) => Math.max(unit, size[a] * 1.02);
    const startFor = (a: Ax, unit: number, seed: number) => {
      const span = spanFor(a, unit);
      return Math.floor(rand(seed) * 5) + rand(seed + 11) * Math.max(0, 1 - size[a] / span);
    };
    const uv = new Float32Array(pos.count * 2);
    for (let k = 0; k < pos.count; k++) {
      p.fromBufferAttribute(pos, k).applyMatrix4(mw);
      n.fromBufferAttribute(nor, k).applyMatrix3(nm);
      const ax: Ax = Math.abs(n.x) >= Math.abs(n.y) && Math.abs(n.x) >= Math.abs(n.z) ? "x" : Math.abs(n.y) >= Math.abs(n.z) ? "y" : "z";
      // grain along the board; on the cut ends, along the longer remaining side
      let uAx: Ax = long;
      if (uAx === ax) uAx = axes.filter((a) => a !== ax).sort((a, b) => size[b] - size[a])[0];
      const vAx = axes.find((a) => a !== ax && a !== uAx)!;
      uv[k * 2] = (p[uAx] - bmin[uAx]) / spanFor(uAx, ALONG) + startFor(uAx, ALONG, i + 1);
      uv[k * 2 + 1] = (p[vAx] - bmin[vAx]) / spanFor(vAx, ACROSS) + startFor(vAx, ACROSS, i + 7);
    }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    m.geometry = g;
    const shade = new THREE.Color(PINE[Math.floor(rand(i + 3) * PINE.length)]).multiplyScalar(0.94 + rand(i + 5) * 0.1);
    const mat = new THREE.MeshStandardMaterial({ map: tex, color: shade, roughness: 0.85, metalness: 0, bumpMap: tex, bumpScale: 0.5 });
    m.material = mat;
    return mat;
  });
}
