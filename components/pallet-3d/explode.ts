import * as THREE from "three";
import { nailGeometry, steelMaterial } from "./nail";
import { dressWood } from "./wood";

/**
 * Turns a loaded pallet / crate / cribbing model into pieces that can come apart and go back together
 * (same idea as the Products page steps): the model is scaled to 2.4 units long, centred on the floor, gets real
 * pine grain, and its dot nails become real nails that point into the board they sit in.
 * `set(boards, nails)`: 0 = built, 1 = fully apart. Nails have their own value so they can be driven in last.
 */
export type Exploded = {
  group: THREE.Group;
  size: THREE.Vector3;
  counts: { boards: number; nails: number };
  set: (boards: number, nails: number) => void;
  /** Lower the lift so nothing rises above `maxTop` (model units) when fully apart. Returns the new top. */
  fitHeight: (maxTop: number) => number;
};

type Piece = { mesh: THREE.Mesh; home: THREE.Vector3; lift: THREE.Vector3; pull: THREE.Vector3 };

export function explodeModel(root: THREE.Object3D, renderer: THREE.WebGLRenderer, onTexture?: () => void, liftScale = 1, opts: { minLift?: number; out?: number; faces?: boolean } = {}): Exploded {
  const group = new THREE.Group();
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
  root.scale.multiplyScalar(2.4 / Math.max(size.x, size.z));
  root.updateMatrixWorld(true);
  box.setFromObject(root);
  const center = box.getCenter(new THREE.Vector3());
  root.position.x -= center.x;
  root.position.z -= center.z;
  root.position.y -= box.min.y;
  root.updateMatrixWorld(true);

  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) meshes.push(o);
  });
  meshes.forEach((m) => group.attach(m));
  group.updateMatrixWorld(true);
  box.setFromObject(group);
  box.getSize(size);

  const H = Math.max(size.y, 0.05);
  const raw = Math.min(7, Math.max(1.2, 1.6 / H));
  // tall products (cribbing, crates) hardly opened with the usual rule: give them a clear minimum lift and spread wider
  const tall = raw < 2;
  const spread = 1 + Math.max((raw - 1) * liftScale, opts.minLift ?? (tall ? 0.9 : 0)); // how far the layers float apart
  const out = opts.out ?? (tall ? 0.34 : 0.12); // how far pieces move outward
  const isDot = (m: THREE.Mesh) => /^cylinder/i.test(m.name);
  const wood = meshes.filter((m) => !isDot(m));
  const woodBoxes = wood.map((m) => new THREE.Box3().setFromObject(m));
  const nailLen = Math.max(size.x, size.z) * 0.05;
  const nailGeo = nailGeometry();
  const steel = steelMaterial();
  const headGeo = new THREE.CylinderGeometry(1, 1, 1, 20);
  const headR = Math.max(size.x, size.z) * 0.0032;
  const headT = headR * 0.18;
  const headMat = new THREE.MeshStandardMaterial({ color: 0x7e848b, metalness: 0.55, roughness: 0.45 });

  // how far wood continues from a point in a straight direction (so a nail never pokes out the other side)
  const woodDepth = (from: THREE.Vector3, dir: THREE.Vector3) => {
    const ax = Math.abs(dir.x) > 0.5 ? "x" : Math.abs(dir.y) > 0.5 ? "y" : "z";
    const sgn = dir[ax] > 0 ? 1 : -1;
    const pt = from.clone();
    let total = 0;
    for (let step = 0; step < 4; step++) {
      const b = woodBoxes.find((bx) => bx.containsPoint(pt));
      if (!b) break;
      const exit = sgn > 0 ? b.max[ax] - pt[ax] : pt[ax] - b.min[ax];
      total += exit + 0.0015;
      pt[ax] += sgn * (exit + 0.0015);
    }
    return total;
  };

  const normals = new Map<THREE.Mesh, THREE.Vector3>();
  const nailBoard = new Map<THREE.Mesh, number>();
  const nails = meshes.filter(isDot).map((d) => {
    const c = new THREE.Box3().setFromObject(d).getCenter(new THREE.Vector3());
    let bi = -1;
    let bd = Infinity;
    woodBoxes.forEach((b, i) => {
      const dd = b.distanceToPoint(c);
      if (dd < bd) {
        bd = dd;
        bi = i;
      }
    });
    const normal = new THREE.Vector3(0, 1, 0);
    const surface = c.clone();
    if (bi >= 0) {
      const b = woodBoxes[bi];
      const bs = b.getSize(new THREE.Vector3());
      const bc = b.getCenter(new THREE.Vector3());
      const nearFace = c.y > box.max.y - H * 0.2 || c.y < box.min.y + H * 0.2;
      const axis = nearFace || (bs.y <= bs.x && bs.y <= bs.z) ? "y" : bs.x <= bs.z ? "x" : "z";
      normal.set(0, 0, 0);
      normal[axis] = Math.sign(c[axis] - bc[axis]) || 1;
      surface[axis] = normal[axis] > 0 ? b.max[axis] : b.min[axis];
    }
    const depth = woodDepth(surface.clone().addScaledVector(normal, -0.002), normal.clone().negate());
    const len = depth > 0 ? Math.min(nailLen, depth * 0.88) : nailLen * 0.25;
    const m = new THREE.Mesh(nailGeo, steel);
    m.scale.setScalar(len);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
    m.position.copy(surface).addScaledVector(normal, -len);
    const head = new THREE.Mesh(headGeo, headMat);
    head.scale.set(headR / len, headT / len, headR / len);
    head.position.y = 1 + headT / 2 / len;
    m.add(head);
    group.remove(d);
    group.add(m);
    normals.set(m, normal);
    nailBoard.set(m, bi);
    return m;
  });

  dressWood(wood, renderer, onTexture);

  const tmp = new THREE.Vector3();
  const bs = new THREE.Vector3();
  const boardLift: THREE.Vector3[] = [];
  const pieces: Piece[] = [...wood, ...nails].map((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
    const pb = new THREE.Box3().setFromObject(m);
    pb.getCenter(tmp);
    pb.getSize(bs);
    const lift = new THREE.Vector3(tmp.x * out, (tmp.y - box.min.y) * (spread - 1), tmp.z * out);
    const wi = wood.indexOf(m);
    if (opts.faces && wi < 0) {
      // crates: a nail travels with the board it holds, so every board comes away cleanly
      const bi = nailBoard.get(m) ?? -1;
      if (bi >= 0 && boardLift[bi]) lift.copy(boardLift[bi]);
    } else if (opts.faces) {
      // crates (owner, 2026-12-18: the edge lid and floor boards stayed stuck to the side boards): every board also moves
      // away along its own face. Lid boards rise, side boards move outward, the floor stays low; corner posts move out
      // diagonally.
      const thin = Math.min(bs.x, bs.y, bs.z);
      const reach = Math.max(size.x, size.z);
      if (thin === bs.y) {
        if (tmp.y > box.min.y + H * 0.6) lift.y += H * 0.45;
        else if (tmp.y < box.min.y + H * 0.25) lift.y *= 0.3;
      } else if (thin === bs.z) {
        lift.z += Math.sign(tmp.z || 1) * reach * 0.09;
      } else {
        lift.x += Math.sign(tmp.x || 1) * reach * 0.09;
      }
      if (Math.abs(bs.x - bs.z) < Math.max(bs.x, bs.z) * 0.5 && bs.y > H * 0.6) {
        // upright corner post: out on both sides
        lift.x += Math.sign(tmp.x || 1) * reach * 0.06;
        lift.z += Math.sign(tmp.z || 1) * reach * 0.06;
      }
      boardLift[wi] = lift;
    }
    const n = normals.get(m);
    const pull = n ? n.clone().multiplyScalar(Math.max(H * 0.9, nailLen * 3)) : new THREE.Vector3();
    return { mesh: m, home: m.position.clone(), lift, pull };
  });

  const set = (boards: number, nailsK: number) => {
    pieces.forEach((p) => {
      p.mesh.position.copy(p.home).addScaledVector(p.lift, boards).addScaledVector(p.pull, nailsK);
    });
  };
  set(0, 0);

  const topWhenApart = () => {
    set(1, 1);
    group.updateMatrixWorld(true);
    const b = new THREE.Box3();
    pieces.forEach((p) => b.expandByObject(p.mesh));
    set(0, 0);
    return b.max.y;
  };
  const fitHeight = (maxTop: number) => {
    let top = topWhenApart();
    if (top > maxTop && top > size.y) {
      // scale every upward move by the same amount, so the layers keep their order and spacing look
      const k = Math.max(0.2, (maxTop - size.y) / (top - size.y));
      pieces.forEach((p) => {
        p.lift.y *= k;
        p.pull.y *= k;
      });
      top = topWhenApart();
    }
    return top;
  };

  return { group, size: size.clone(), counts: { boards: wood.length, nails: nails.length }, set, fitHeight };
}
