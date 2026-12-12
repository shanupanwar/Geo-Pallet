"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { makeStage, preparePallet, range } from "@/components/pallet-3d/palletModel";
import { dressWood } from "@/components/pallet-3d/wood";

/**
 * Services page, wood packaging, driven by `p` (0 → 1). One load, packed three ways (owner's pick, 2026-12-03):
 * 1) set down on a pallet, 2) the pallet slides away and a skid slides in under it,
 * 3) a crate is built around it on the skid, board by board like the reference site — wall rows from the
 * bottom up, cleats, lid — then the length / width / height lines are drawn.
 * `labels` are the three HTML size labels the scene positions. Timeline in `PACK_T` (shared with the text).
 */

export const PACK_T = { pallet: [0, 0.3], skid: [0.3, 0.48], crate: [0.48, 1.01] } as const;
const BUILD_FROM = 0.5;
const BUILD_TO = 0.84;

type Piece = { mesh: THREE.Mesh; home: THREE.Vector3; from: THREE.Vector3; t0: number; t1: number; tilt: THREE.Euler };

export default function PackagingScene({
  pallet: palletUrl,
  skid: skidUrl,
  p,
  className,
  labels,
}: {
  pallet: string;
  skid: string;
  p: number;
  className?: string;
  labels: React.RefObject<(HTMLElement | null)[]>;
}) {
  const host = useRef<HTMLDivElement>(null);
  const draw = useRef<((p: number) => void) | null>(null);
  const latest = useRef(p);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let stage: ReturnType<typeof makeStage>;
    try {
      stage = makeStage(el);
    } catch {
      return;
    }
    const { renderer, scene, camera, resize, dispose } = stage;
    let alive = true;
    let ready = false;

    const pallet = new THREE.Group();
    const skid = new THREE.Group();
    scene.add(pallet, skid);
    const ps = new THREE.Vector3(); // pallet size
    const ss = new THREE.Vector3(); // skid size
    const foot = new THREE.Vector3(); // crate footprint
    const pieces: Piece[] = [];
    const loads: { mesh: THREE.Mesh; x: number; z: number; h: number; t0: number }[] = [];
    let top = 1;
    const dimMat = new THREE.LineBasicMaterial({ color: 0xf3ece0, transparent: true, opacity: 0 });
    const dims = new THREE.LineSegments(new THREE.BufferGeometry(), dimMat);
    scene.add(dims);
    const anchors = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];

    const pose = (p: number) => {
      const r = Math.hypot(foot.x, foot.z) / 2 + top * 0.25;
      const fit = r / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect * (camera.aspect < 0.8 ? 1.3 : 0.85));
      const d = fit * (camera.aspect < 0.8 ? 1.85 : 1.28);
      const az = THREE.MathUtils.degToRad(-38 + 14 * range(p, 0, 1));
      const el1 = THREE.MathUtils.degToRad(26 - 4 * range(p, 0.2, 1));
      const target = new THREE.Vector3(0, top * 0.42, 0);
      camera.position.set(target.x + d * Math.cos(el1) * Math.sin(az), target.y + d * Math.sin(el1), target.z + d * Math.cos(el1) * Math.cos(az));
      camera.lookAt(target);
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      // computers: right of centre (text on the left); phones: a little higher (text at the bottom)
      camera.setViewOffset(w, h, w > 1024 ? -w * 0.1 : 0, w > 1024 ? 0 : -h * 0.02, w, h);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
    };

    const render = (p: number) => {
      if (!ready) return;
      // the pallet slides out to the left, the skid slides in from the right while the load is lifted
      const out = range(p, 0.3, 0.38);
      const inn = range(p, 0.34, 0.42);
      pallet.position.x = -foot.x * 4 * out;
      pallet.visible = out < 1;
      skid.position.x = foot.x * 4 * (1 - inn);
      skid.visible = inn > 0;
      const lift = range(p, 0.27, 0.31) * (1 - range(p, 0.42, 0.46));
      const base = p < 0.4 ? ps.y : ss.y;
      loads.forEach((l) => {
        const k = range(p, l.t0, l.t0 + 0.08);
        l.mesh.position.set(l.x, base + l.h / 2 + (1 - k) * top * 1.6 + lift * ps.y * 1.6, l.z);
        l.mesh.visible = k > 0;
      });
      pieces.forEach((pc) => {
        const k = range(p, pc.t0, pc.t1);
        pc.mesh.visible = k > 0;
        pc.mesh.position.lerpVectors(pc.from, pc.home, k);
        pc.mesh.rotation.set(pc.tilt.x * (1 - k), pc.tilt.y * (1 - k), pc.tilt.z * (1 - k));
      });
      const show = range(p, 0.86, 0.94);
      dimMat.opacity = 0.8 * show;
      pose(p);
      renderer.render(scene, camera);
      // size labels follow their lines
      const w = el.clientWidth;
      const h = el.clientHeight;
      anchors.forEach((a, i) => {
        const node = labels.current?.[i];
        if (!node) return;
        const s = a.clone().project(camera);
        node.style.transform = `translate(${(s.x * 0.5 + 0.5) * w}px, ${(-s.y * 0.5 + 0.5) * h}px) translate(-50%, -50%)`;
        node.style.opacity = String(show);
      });
    };

    const build = () => {
      const X = foot.x;
      const Z = foot.z;
      const H = ss.y; // the crate stands on the skid
      const CH = ps.x * 0.62; // crate wall height
      top = H + CH;
      const t = X * 0.022; // board thickness
      const rows = 5;
      const gap = CH * 0.02;
      const ph = (CH - gap * (rows - 1)) / rows;

      // the load: two cardboard boxes, sized to the pallet
      const boxMat = new THREE.MeshStandardMaterial({ color: 0xcfae7d, roughness: 0.9 });
      const edgeMat = new THREE.LineBasicMaterial({ color: 0x9a7d55 });
      [-1, 1].forEach((s, i) => {
        const bh = CH * 0.82;
        const m = new THREE.Mesh(new THREE.BoxGeometry(ps.x * 0.74, bh, ps.z * 0.38), boxMat);
        m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), edgeMat));
        m.castShadow = true;
        m.receiveShadow = true;
        m.visible = false;
        scene.add(m);
        loads.push({ mesh: m, x: 0, z: s * ps.z * 0.21, h: bh, t0: 0.02 + i * 0.05 });
      });

      const crate: THREE.Mesh[] = [];
      const add = (w: number, hh: number, d: number, pos: THREE.Vector3) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), new THREE.MeshStandardMaterial());
        m.position.copy(pos);
        m.castShadow = true;
        m.receiveShadow = true;
        scene.add(m);
        crate.push(m);
        return m;
      };
      const order: { m: THREE.Mesh; out: THREE.Vector3; group: number }[] = [];
      for (let r = 0; r < rows; r++) {
        const y = H + r * (ph + gap) + ph / 2;
        order.push({ m: add(X, ph, t, new THREE.Vector3(0, y, Z / 2 - t / 2)), out: new THREE.Vector3(0, 0, 1), group: r });
        order.push({ m: add(X, ph, t, new THREE.Vector3(0, y, -Z / 2 + t / 2)), out: new THREE.Vector3(0, 0, -1), group: r });
        order.push({ m: add(t, ph, Z - 2 * t, new THREE.Vector3(X / 2 - t / 2, y, 0)), out: new THREE.Vector3(1, 0, 0), group: r });
        order.push({ m: add(t, ph, Z - 2 * t, new THREE.Vector3(-X / 2 + t / 2, y, 0)), out: new THREE.Vector3(-1, 0, 0), group: r });
      }
      const cw = X * 0.07;
      const ct = t * 1.1;
      const cy = H + CH / 2;
      [-1, 0, 1].forEach((s) => {
        const xs = s * (X / 2 - cw / 2);
        order.push({ m: add(cw, CH, ct, new THREE.Vector3(xs, cy, Z / 2 + ct / 2)), out: new THREE.Vector3(0, 0, 1), group: rows });
        order.push({ m: add(cw, CH, ct, new THREE.Vector3(xs, cy, -Z / 2 - ct / 2)), out: new THREE.Vector3(0, 0, -1), group: rows });
        const zs = s * (Z / 2 - cw / 2);
        order.push({ m: add(ct, CH, cw, new THREE.Vector3(X / 2 + ct / 2, cy, zs)), out: new THREE.Vector3(1, 0, 0), group: rows });
        order.push({ m: add(ct, CH, cw, new THREE.Vector3(-X / 2 - ct / 2, cy, zs)), out: new THREE.Vector3(-1, 0, 0), group: rows });
      });
      const lids = 7;
      const lg = Z * 0.012;
      const ld = (Z - lg * (lids - 1)) / lids;
      for (let i = 0; i < lids; i++) {
        const z = -Z / 2 + ld / 2 + i * (ld + lg);
        order.push({ m: add(X, t, ld, new THREE.Vector3(0, top + t / 2, z)), out: new THREE.Vector3(0, 1, 0), group: rows + 1 });
      }
      [-1, 1].forEach((s) =>
        order.push({ m: add(cw, ct, Z, new THREE.Vector3(s * (X / 2 - cw * 1.2), top + t + ct / 2, 0)), out: new THREE.Vector3(0, 1, 0), group: rows + 2 }),
      );

      scene.updateMatrixWorld(true);
      dressWood(crate, renderer, () => alive && render(latest.current));

      const groups = rows + 3;
      const span = (BUILD_TO - BUILD_FROM) / groups;
      const count: Record<number, number> = {};
      order.forEach(({ m, out, group }) => {
        const n = (count[group] = (count[group] ?? 0) + 1) - 1;
        const t0 = BUILD_FROM + group * span + n * span * 0.12;
        const home = m.position.clone();
        const dist = out.y ? top * 0.9 : X * 0.9;
        const from = home.clone().addScaledVector(out, dist).add(new THREE.Vector3(0, out.y ? 0 : top * 0.35, 0));
        const tilt = new THREE.Euler(out.z * 0.35, out.y ? 0.25 : 0, -out.x * 0.35);
        m.visible = false;
        pieces.push({ mesh: m, home, from, t0, t1: Math.min(BUILD_TO + 0.02, t0 + span * 1.6), tilt });
      });

      // size lines: width along the front, length along the left side, height up the front-right corner
      const o = X * 0.16;
      const tk = X * 0.025;
      const zf = Z / 2 + o;
      const xl = -X / 2 - o;
      const xr = X / 2 + o;
      const segs = [
        [-X / 2, 0.003, zf, X / 2, 0.003, zf],
        [-X / 2, 0.003, zf - tk, -X / 2, 0.003, zf + tk],
        [X / 2, 0.003, zf - tk, X / 2, 0.003, zf + tk],
        [xl, 0.003, -Z / 2, xl, 0.003, Z / 2],
        [xl - tk, 0.003, -Z / 2, xl + tk, 0.003, -Z / 2],
        [xl - tk, 0.003, Z / 2, xl + tk, 0.003, Z / 2],
        [xr, 0, zf, xr, top + t, zf],
        [xr - tk, top + t, zf, xr + tk, top + t, zf],
      ].flat();
      dims.geometry.setAttribute("position", new THREE.Float32BufferAttribute(segs, 3));
      anchors[0].set(0, 0, zf + o * 0.55); // width
      anchors[1].set(xl - o * 0.6, 0, 0); // length
      anchors[2].set(xr + o * 0.7, top / 2, zf); // height
    };

    const load = (url: string) => new Promise<THREE.Object3D>((ok, fail) => new GLTFLoader().load(url, (g) => ok(g.scene), undefined, fail));
    Promise.all([load(palletUrl), load(skidUrl)])
      .then(([a, b]) => {
        if (!alive) return;
        const redraw = () => alive && render(latest.current);
        ps.copy(preparePallet(a, pallet, renderer, redraw).size);
        ss.copy(preparePallet(b, skid, renderer, redraw).size);
        // both run their long side front-to-back
        [
          [pallet, ps],
          [skid, ss],
        ].forEach(([g, s]) => {
          const v = s as THREE.Vector3;
          if (v.x > v.z) {
            (g as THREE.Group).rotation.y = Math.PI / 2;
            v.set(v.z, v.y, v.x);
          }
        });
        foot.set(Math.max(ps.x, ss.x), 0, Math.max(ps.z, ss.z));
        skid.visible = false;
        build();
        ready = true;
        render(latest.current);
      })
      .catch(() => {
        /* a model failed: the page text still shows */
      });

    draw.current = render;
    const ro = new ResizeObserver(() => {
      resize();
      render(latest.current);
    });
    ro.observe(el);
    return () => {
      alive = false;
      ro.disconnect();
      draw.current = null;
      dispose();
    };
  }, [palletUrl, skidUrl, labels]);

  useEffect(() => {
    latest.current = p;
    draw.current?.(p);
  }, [p]);

  return <div ref={host} className={className} />;
}
