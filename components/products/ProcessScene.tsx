"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { nailGeometry, steelMaterial } from "@/components/pallet-3d/nail";
import { stampTexture } from "@/components/pallet-3d/stamp";
import { dressRecycled, dressWood } from "@/components/pallet-3d/wood";

/**
 * The six steps for one product as a real 3D sequence, driven by `t` (0 → 6 while the visitor
 * scrolls). Uses the product's own 3D model (public/models/*.glb, exported from the owner's Blender
 * files, every board / block / nail a separate piece):
 *  0–1 Consulting      the pallet floats apart as white outlines
 *  1–2 Planning        measurement lines on the floor (labels are placed by the parent)
 *  2–3 Manufacturing   the outlines turn into wood, the pieces close together, nails drop in
 *  3–4 Storage         three more of the same pallet settle onto it (a stack of four on the floor);
 *                      crates and cribbing get a second one set down beside it instead
 *  4–5 Heat Treatment & Certification  the camera moves to a side board as the ISPM 15 mark is burned in
 *  5–6 Quality control a blue sheet and outline appear under the pallet, a scan passes over it
 * The scene only redraws when `t` changes.
 */


const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const range = (t: number, from: number, to: number) => smooth((t - from) / (to - from));

type Part = { mesh: THREE.Mesh; home: THREE.Vector3; apart: THREE.Vector3; nail: boolean; lines?: THREE.LineSegments };
/** Points the parent puts the size labels next to: the middle of the front line and of the side line. */
export type DimPoints = { a: { x: number; y: number }; b: { x: number; y: number }; c: { x: number; y: number }; show: number };

export default function ProcessScene({
  model,
  t,
  className,
  onLabels,
  height = false,
}: {
  model: string;
  t: number;
  className?: string;
  onLabels?: (l: DimPoints) => void;
  /** also draw a height line (crates, cribbing) */
  height?: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const draw = useRef<((t: number) => void) | null>(null);
  const latest = useRef(t);
  const labelCb = useRef(onLabels);

  useEffect(() => {
    labelCb.current = onLabels;
  }, [onLabels]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    let alive = true;
    // phones and tablets (owner, 2026-12-08: the steps stuttered there): draw a little less sharp and with
    // lighter shadows, so every frame keeps up with the finger
    const light = window.matchMedia("(pointer: coarse), (max-width: 1024px)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, light ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = light ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute("aria-hidden", "true");
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 200);
    scene.add(new THREE.HemisphereLight(0xfff1dc, 0x15120e, 1.15));
    const sun = new THREE.DirectionalLight(0xffe4bd, 2.6);
    sun.position.set(-5, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.setScalar(light ? 1024 : 2048);
    Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 40 });
    sun.shadow.radius = 4;
    sun.shadow.bias = -0.0005;
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xd2b582, 0.8);
    rim.position.set(6, 4, -6);
    scene.add(rim);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.45 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const pallet = new THREE.Group();
    scene.add(pallet);
    const parts: Part[] = [];
    const woodMats = new Set<THREE.MeshStandardMaterial>();
    const nailMats = new Set<THREE.MeshStandardMaterial>();
    const lineMat = new THREE.LineBasicMaterial({ color: 0xf2efe8, transparent: true, opacity: 1 });
    const dimMat = new THREE.LineBasicMaterial({ color: 0xe8f2ff, transparent: true, opacity: 0 });
    const stack = new THREE.Group();
    scene.add(stack);
    const stackItems: { obj: THREE.Object3D; y: number }[] = [];
    let decal: THREE.Mesh | null = null;
    const decalPoint = new THREE.Vector3();
    let stampAz = 90; // which side the stamp is on: 90 = right side, 0 = front
    let stampSize = 0.24;
    let stampEl = 24; // camera height angle for the mark close-up (looks down when the mark is on top)
    let beside = false; // storage shows a second crate / cribbing next to the first instead of on top
    const dimA = new THREE.Vector3();
    const dimB = new THREE.Vector3();
    const dimC = new THREE.Vector3();
    const box = new THREE.Box3();
    const apartBox = new THREE.Box3();
    const size = new THREE.Vector3();
    let radius = 2;
    let apartFit = 1.25; // distance factor that fits the exploded view
    let ready = false;

    // quality control: blue sheet + outline under the pallet, and a scan plane
    const qcSheet = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x2f6fd1, transparent: true, opacity: 0 }));
    qcSheet.rotation.x = -Math.PI / 2;
    qcSheet.position.y = 0.002;
    const qcEdge = new THREE.LineLoop(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0x5b9cff, transparent: true, opacity: 0 }));
    const qcScan = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x7cb6ff, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
    qcScan.rotation.x = -Math.PI / 2;
    scene.add(qcSheet, qcEdge, qcScan);
    const dims = new THREE.LineSegments(new THREE.BufferGeometry(), dimMat);
    scene.add(dims);

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      // on wide screens, move the picture right so the step list on the left stays clear
      if (w > 1024) camera.setViewOffset(w, h, -w * 0.12, 0, w, h);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };

    const project = (v: THREE.Vector3) => {
      const p = v.clone().project(camera);
      return { x: (p.x * 0.5 + 0.5) * el.clientWidth, y: (-p.y * 0.5 + 0.5) * el.clientHeight };
    };

    // camera position for each step, as (angle around, angle above, distance × fit, look-at)
    const center = new THREE.Vector3();
    const shot = (k: number) => {
      const H = size.y;
      // straight on (square to the screen) for every step except the stamp close-up on the side
      const shots = [
        { az: 0, el: 28, d: apartFit * 1.3, at: apartBox.getCenter(new THREE.Vector3()) },
        { az: 0, el: 40, d: apartFit * 1.25, at: apartBox.getCenter(new THREE.Vector3()).setY(apartBox.getCenter(new THREE.Vector3()).y * 0.7) },
        { az: 0, el: 26, d: 1.4, at: new THREE.Vector3(0, H * 0.6, 0) },
        beside
          ? { az: 0, el: 30, d: 1.75, at: new THREE.Vector3(size.x * 0.55, H * 0.5, 0) }
          : { az: 0, el: 30, d: 1.5, at: new THREE.Vector3(0, H * (stackItems.length + 1) * 0.5, 0) },
        // close enough that the mark fills about a third of the screen width, whatever the product's size
        { az: stampAz, el: stampEl, d: (stampSize * 4.6) / fitDist(), at: decalPoint.clone() },
        { az: 0, el: 34, d: 1.45, at: new THREE.Vector3(0, H * 0.5, 0) },
      ];
      return shots[k];
    };
    // distance that fits a sphere of `radius` in view, widened on narrow screens
    const fitDist = () => radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect * 0.9);
    const camAt = (t: number) => {
      // each step's shot is held around its middle and blends into the next near the boundary
      const k = clamp(Math.floor(t), 0, 5);
      const f = t - k;
      const a = shot(k);
      const b = shot(Math.min(5, k + 1));
      // the mark close-up (step 05) is held longer so the stamp can be read
      const m = k < 5 ? range(f, k === 4 ? 0.9 : 0.72, 1) : 0;
      const az = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(a.az, b.az, m));
      const elv = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(a.el, b.el, m));
      // distance that fits a sphere of `radius` in view, widened on narrow screens
      const fit = fitDist();
      const d = THREE.MathUtils.lerp(a.d, b.d, m) * fit;
      const at = a.at.clone().lerp(b.at, m);
      const azFinal = az;
      camera.position.set(at.x + d * Math.cos(elv) * Math.sin(azFinal), at.y + d * Math.sin(elv), at.z + d * Math.cos(elv) * Math.cos(azFinal));
      camera.lookAt(at);
    };

    const render = (t: number) => {
      if (!ready) return;
      // explode → assemble
      const apart = 1 - range(t, 2.35, 2.85);
      const woodIn = range(t, 2.0, 2.35);
      const linesOut = 1 - woodIn;
      const nailsIn = range(t, 2.2, 2.4);
      const nailDrop = range(t, 2.72, 2.95);
      parts.forEach((p) => {
        if (p.nail) {
          p.mesh.visible = nailsIn > 0.01;
          p.mesh.position.copy(p.apart).lerp(p.home, nailDrop);
        } else {
          p.mesh.position.copy(p.apart).lerp(p.home, 1 - apart);
          p.mesh.visible = true;
        }
      });
      woodMats.forEach((m) => {
        m.opacity = woodIn;
        m.transparent = woodIn < 0.999;
        m.depthWrite = woodIn > 0.5;
      });
      nailMats.forEach((m) => {
        m.opacity = nailsIn;
        m.transparent = nailsIn < 0.999;
      });
      lineMat.opacity = linesOut * range(t, 0, 0.15);
      parts.forEach((p) => p.lines && (p.lines.visible = linesOut > 0.01));
      pallet.traverse((o) => {
        if (o instanceof THREE.Mesh && o !== decal) o.castShadow = woodIn > 0.5;
      });

      // planning: measurement lines on the floor
      dimMat.opacity = range(t, 1.0, 1.25) * (1 - range(t, 2.1, 2.35));

      // storage: three more pallets settle one by one onto it (resting flat, no gaps), or for crates and
      // cribbing a second one is set down beside it; then they lift away before the mark close-up
      stack.visible = t > 2.95 && t < 4.02;
      const away = range(t, 3.8, 4.0);
      stackItems.forEach((s, i) => {
        const k = range(t, 3.02 + i * 0.12, 3.2 + i * 0.12);
        s.obj.position.y = s.y + (1 - k) * size.y * 6 + away * size.y * (8 + i * 2);
        s.obj.visible = k > 0.001;
      });

      // customization: the stamp is burned in during the close-up
      if (decal) {
        const m = decal.material as THREE.MeshBasicMaterial;
        m.opacity = range(t, 4.06, 4.24);
        decal.visible = t > 4.04;
      }

      // quality control
      const q = range(t, 5.05, 5.35);
      (qcSheet.material as THREE.MeshBasicMaterial).opacity = q * 0.35;
      (qcEdge.material as THREE.LineBasicMaterial).opacity = q;
      const scan = clamp((t - 5.35) / 0.45);
      (qcScan.material as THREE.MeshBasicMaterial).opacity = scan > 0 && scan < 1 ? 0.28 : 0;
      qcScan.position.y = scan * size.y * 1.05;

      camAt(t);
      renderer.render(scene, camera);

      const cb = labelCb.current;
      if (cb) {
        cb({ a: project(dimA), b: project(dimB), c: project(dimC), show: dimMat.opacity });
      }
    };

    const setup = (root: THREE.Object3D) => {
      // fit the model: about 2.4 units across, centred, resting on the floor
      root.updateMatrixWorld(true);
      box.setFromObject(root);
      box.getSize(size);
      // long side facing the viewer (crates and some pallets are modelled the other way round)
      if (size.z > size.x * 1.1) {
        root.rotation.y += Math.PI / 2;
        root.updateMatrixWorld(true);
        box.setFromObject(root);
        box.getSize(size);
      }
      const s = 2.4 / Math.max(size.x, size.z);
      root.scale.multiplyScalar(s);
      root.updateMatrixWorld(true);
      box.setFromObject(root);
      box.getCenter(center);
      root.position.x -= center.x;
      root.position.z -= center.z;
      root.position.y -= box.min.y;
      root.updateMatrixWorld(true);

      const meshes: THREE.Mesh[] = [];
      root.traverse((o) => {
        if (o instanceof THREE.Mesh) meshes.push(o);
      });
      meshes.forEach((m) => pallet.attach(m)); // keep world placement, flatten under one group
      pallet.updateMatrixWorld(true);
      box.setFromObject(pallet);
      box.getSize(size);
      box.getCenter(center);
      radius = Math.sqrt(size.x * size.x + size.z * size.z) / 2 + size.y * 0.3;

      const H = Math.max(size.y, 0.05);
      const spread = clamp(1.6 / H, 1.2, 7); // how far layers float apart
      const tmp = new THREE.Vector3();

      // the model's nails are round dots: swap each for a real nail (head where the dot was, shank
      // going into the board it sits on), sized like a ~2½-inch pallet nail
      const isDot = (m: THREE.Mesh) => /^cylinder/i.test(m.name);
      const woodMeshes = meshes.filter((m) => !isDot(m));
      const woodBoxes = woodMeshes.map((m) => new THREE.Box3().setFromObject(m));
      const nailLen = Math.max(size.x, size.z) * 0.05;
      const nailGeo = nailGeometry();
      const headGeo = new THREE.CylinderGeometry(1, 1, 1, 20);
      // real proportions: a pallet nail head is about 9/32 in across, i.e. ~0.3 % of a 48-in pallet's length;
      // galvanised grey, set almost flush like a driven nail, so it reads as a neat dot on the wood
      const headR = Math.max(size.x, size.z) * 0.0032;
      const headT = headR * 0.18;
      const headMat = new THREE.MeshStandardMaterial({ color: 0x7e848b, metalness: 0.55, roughness: 0.45, transparent: true });
      nailMats.add(headMat);
      const steel = steelMaterial();
      steel.transparent = true;
      nailMats.add(steel);
      const nailNormal = new Map<THREE.Mesh, THREE.Vector3>();
      // how far wood continues from a point in a straight (axis) direction, through touching boards
      const woodDepth = (from: THREE.Vector3, dir: THREE.Vector3) => {
        const ax = Math.abs(dir.x) > 0.5 ? "x" : Math.abs(dir.y) > 0.5 ? "y" : "z";
        const sgn = dir[ax] > 0 ? 1 : -1;
        const pt = from.clone();
        let total = 0;
        for (let step = 0; step < 4; step++) {
          const b = woodBoxes.find((bx) => bx.containsPoint(pt));
          if (!b) break;
          const exit = sgn > 0 ? b.max[ax] - pt[ax] : pt[ax] - b.min[ax];
          total += exit;
          pt[ax] += sgn * (exit + 0.0015);
          total += 0.0015;
        }
        return total;
      };
      const nailMeshes = meshes.filter(isDot).map((d) => {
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
        const surface = c.clone(); // where the head sits: on the board's face
        if (bi >= 0) {
          // the board's thinnest direction is the face the nail goes in through
          const b = woodBoxes[bi];
          const bs = b.getSize(new THREE.Vector3());
          const bc = b.getCenter(new THREE.Vector3());
          // nails near the top or bottom of the pallet go straight down / up through the boards
          const nearFace = c.y > box.max.y - H * 0.2 || c.y < box.min.y + H * 0.2;
          const axis = nearFace || (bs.y <= bs.x && bs.y <= bs.z) ? "y" : bs.x <= bs.z ? "x" : "z";
          normal.set(0, 0, 0);
          normal[axis] = Math.sign(c[axis] - bc[axis]) || 1;
          surface[axis] = normal[axis] > 0 ? b.max[axis] : b.min[axis];
        }
        // never longer than the wood it goes into, so no point ever comes out the other side
        const depth = woodDepth(surface.clone().addScaledVector(normal, -0.002), normal.clone().negate());
        const len = depth > 0 ? Math.min(nailLen, depth * 0.88) : nailLen * 0.25;
        const m = new THREE.Mesh(nailGeo, steel);
        m.name = d.name;
        m.scale.setScalar(len);
        m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);
        m.position.copy(surface).addScaledVector(normal, -len);
        // a proper, visible head resting on the board (same size on every nail, like a real ~½-inch head)
        const head = new THREE.Mesh(headGeo, headMat);
        head.scale.set(headR / len, headT / len, headR / len);
        head.position.y = 1 + headT / 2 / len;
        head.castShadow = false;
        m.add(head);
        pallet.remove(d);
        pallet.add(m);
        nailNormal.set(m, normal);
        return m;
      });

      // real pine grain on every board; recycled grades keep their own worn photo, laid along each board
      if (!/recycled/i.test(model)) dressWood(woodMeshes, renderer, () => alive && render(latest.current));
      else dressRecycled(woodMeshes, renderer);

      [...woodMeshes, ...nailMeshes].forEach((m) => {
        const nail = nailNormal.has(m);
        m.castShadow = true;
        m.receiveShadow = true;
        if (!nail) {
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => {
            if (mat instanceof THREE.MeshStandardMaterial) woodMats.add(mat);
          });
        }
        new THREE.Box3().setFromObject(m).getCenter(tmp);
        const home = m.position.clone();
        const lift = (tmp.y - box.min.y) * (spread - 1);
        const out = new THREE.Vector3(tmp.x, 0, tmp.z).multiplyScalar(0.12);
        const apart = home.clone().add(new THREE.Vector3(out.x, lift, out.z));
        // nails start pulled out along their own direction and drive in during manufacturing
        if (nail) apart.addScaledVector(nailNormal.get(m)!, Math.max(H * 0.9, nailLen * 3));
        let lines: THREE.LineSegments | undefined;
        if (!nail) {
          lines = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry, 30), lineMat);
          m.add(lines);
        }
        parts.push({ mesh: m, home, apart, nail, lines });
      });

      // how big the exploded view is, so the camera can frame it
      parts.forEach((p) => p.mesh.position.copy(p.apart));
      pallet.updateMatrixWorld(true);
      apartBox.setFromObject(pallet);
      parts.forEach((p) => p.mesh.position.copy(p.home));
      pallet.updateMatrixWorld(true);
      const apartSize = apartBox.getSize(new THREE.Vector3());
      const apartRadius = apartSize.length() / 2;
      apartFit = Math.max(1, (apartRadius / radius) * 0.95);

      // measurement lines (length in front, width on the right), with end ticks
      const L = size.x / 2;
      const W = size.z / 2;
      // set well clear of the pallet so the lines and their labels never touch the wood
      const zf = box.max.z + size.z * 0.24;
      const xr = box.max.x + size.x * 0.2;
      const tk = size.z * 0.05;
      const pts = [
        [-L, zf, L, zf],
        [-L, zf - tk, -L, zf + tk],
        [L, zf - tk, L, zf + tk],
      ].flatMap(([x1, z1, x2, z2]) => [x1, 0.003, z1, x2, 0.003, z2]);
      const pts2 = [
        [xr, -W, xr, W],
        [xr - tk, -W, xr + tk, -W],
        [xr - tk, W, xr + tk, W],
      ].flatMap(([x1, z1, x2, z2]) => [x1, 0.003, z1, x2, 0.003, z2]);
      // height: an upright line beside the front-left corner (crates and cribbing)
      const xl = box.min.x - size.x * 0.12;
      const zc = box.max.z;
      const pts3 = height
        ? [
            [xl, 0, zc, xl, box.max.y, zc],
            [xl - tk, 0, zc, xl + tk, 0, zc],
            [xl - tk, box.max.y, zc, xl + tk, box.max.y, zc],
          ].flat()
        : [];
      dims.geometry.setAttribute("position", new THREE.Float32BufferAttribute([...pts, ...pts2, ...pts3], 3));
      dimA.set(0, 0, zf);
      dimB.set(xr, 0, 0);
      dimC.set(xl, box.max.y / 2, zc);

      // storage: copies of the assembled pallet that settle on top of it (no outlines)
      const copyOf = () => {
        const g = new THREE.Group();
        parts.forEach((p) => {
          // nails are copied with their heads; boards without their white outlines
          const c = p.nail ? p.mesh.clone(true) : new THREE.Mesh(p.mesh.geometry, p.mesh.material);
          c.position.copy(p.home);
          c.quaternion.copy(p.mesh.quaternion);
          c.scale.copy(p.mesh.scale);
          c.castShadow = true;
          c.receiveShadow = true;
          g.add(c);
        });
        return g;
      };
      // pallets: a stack of four; crates and cribbing are never stacked: a second one sits beside it on the floor
      beside = size.y > size.x * 0.5 || /crate|crib/i.test(model);
      const n = beside ? 1 : 3;
      for (let i = 0; i < n; i++) {
        const c = copyOf();
        const y = beside ? 0 : (i + 1) * size.y; // exactly on top of the one below
        c.position.set(beside ? size.x * 1.1 : 0, y, 0);
        stack.add(c);
        stackItems.push({ obj: c, y });
      }

      // where the stamp goes: on an outside side board (right side or front), the way pallets are
      // marked in real life; the biggest flat outer face that fits a stamp about 4–5 inches wide
      const ray = new THREE.Raycaster();
      const wood = parts.filter((p) => !p.nail).map((p) => p.mesh);
      const maxW = Math.max(size.x, size.z) * 0.1;
      let best = 0;
      let stampW = maxW;
      let side: "x" | "z" = "x";
      // pallets: look a little from above so the nail heads on top show next to the mark; crates and
      // cribbing: straight on, so the mark isn't shaded by the rail above it
      stampEl = beside ? 12 : 24;
      // the whole stamp must be in plain view from the close-up camera (not behind a post or brace)
      const seen = (c: THREE.Vector3, w: number, ax: "x" | "z", obj: THREE.Object3D) => {
        const out = ax === "x" ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
        const along = ax === "x" ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
        const elr = THREE.MathUtils.degToRad(stampEl);
        const toCam = out.clone().multiplyScalar(Math.cos(elr)).add(new THREE.Vector3(0, Math.sin(elr), 0)).normalize();
        const r = new THREE.Raycaster();
        for (const [du, dv] of [[0, 0], [-0.5, -0.25], [0.5, -0.25], [-0.5, 0.25], [0.5, 0.25]]) {
          const p = c.clone().addScaledVector(along, du * w).add(new THREE.Vector3(0, dv * w, 0)).addScaledVector(out, 0.002);
          r.set(p.clone().addScaledVector(toCam, 6), toCam.clone().negate());
          const h = r.intersectObjects(wood, false)[0];
          if (!h || h.object !== obj || h.distance < 6 - 0.01) return false;
        }
        return true;
      };
      (["x", "z"] as const).forEach((ax) => {
        const dir = ax === "x" ? new THREE.Vector3(-1, 0, 0) : new THREE.Vector3(0, 0, -1);
        const out = ax === "x" ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
        for (let iu = 0; iu <= 14; iu++) {
          for (let iv = 0; iv <= 8; iv++) {
            const u = ax === "x" ? box.min.z + (size.z * (iu + 0.5)) / 15 : box.min.x + (size.x * (iu + 0.5)) / 15;
            const y = box.min.y + (size.y * (iv + 0.5)) / 9;
            const origin = ax === "x" ? new THREE.Vector3(box.max.x + 5, y, u) : new THREE.Vector3(u, y, box.max.z + 5);
            ray.set(origin, dir);
            const hit = ray.intersectObjects(wood, false)[0];
            if (!hit?.face) continue;
            const n = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
            if (n.dot(out) < 0.9) continue; // only faces looking straight out
            if (hit.point[ax] < box.max[ax] - size[ax] * 0.12) continue; // only the outer boards
            const hb = new THREE.Box3().setFromObject(hit.object);
            const hs = hb.getSize(new THREE.Vector3());
            const faceH = hs.y;
            const faceL = ax === "x" ? hs.z : hs.x;
            const w = Math.min(maxW, faceH * 0.72 * 2, faceL * 0.45);
            const score = w + (ax === "x" ? 0.001 : 0); // a little preference for the long side
            const hc0 = hb.getCenter(new THREE.Vector3());
            const centre = new THREE.Vector3(ax === "x" ? hit.point.x : hc0.x, hc0.y, ax === "x" ? hc0.z : hit.point.z);
            if (score > best && seen(centre, w, ax, hit.object)) {
              best = score;
              stampW = w;
              side = ax;
              const hc = hb.getCenter(new THREE.Vector3());
              decalPoint.set(ax === "x" ? hit.point.x : hc.x, hc.y, ax === "x" ? hc.z : hit.point.z);
            }
          }
        }
      });
      // nothing suitable on the sides: on the top face of the widest top piece (never over a gap)
      let topAlongZ = false;
      if (best === 0) {
        let bestTop = 0;
        const down = new THREE.Vector3(0, -1, 0);
        for (let iz = 0; iz <= 8; iz++) {
          for (let ix = 0; ix <= 8; ix++) {
            const x = box.min.x + (size.x * (ix + 0.5)) / 9;
            const z = box.min.z + (size.z * (iz + 0.5)) / 9;
            ray.set(new THREE.Vector3(x, box.max.y + 5, z), down);
            const hit = ray.intersectObjects(wood, false)[0];
            if (!hit || hit.point.y < box.max.y - size.y * 0.05) continue;
            const hb = new THREE.Box3().setFromObject(hit.object);
            const hs = hb.getSize(new THREE.Vector3());
            const w = Math.min(maxW * 1.4, Math.max(hs.x, hs.z) * 0.45, Math.min(hs.x, hs.z) * 0.8 * 2);
            const score = w - Math.hypot(x, z) * 0.01; // biggest, then nearest the middle
            if (score > bestTop) {
              bestTop = score;
              stampW = w;
              topAlongZ = hs.z > hs.x;
              const hc = hb.getCenter(new THREE.Vector3());
              decalPoint.set(hc.x, hit.point.y, hc.z);
            }
          }
        }
        if (bestTop === 0) decalPoint.set(0, box.max.y, 0);
      }
      decal = new THREE.Mesh(
        new THREE.PlaneGeometry(stampW, stampW / 2),
        new THREE.MeshBasicMaterial({ map: stampTexture(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 }),
      );
      if (best === 0) {
        decal.rotation.set(-Math.PI / 2, 0, topAlongZ ? Math.PI / 2 : 0);
        decal.position.copy(decalPoint).setY(decalPoint.y + 0.003);
        stampAz = 0;
        stampEl = 62;
      } else if (side === "x") {
        decal.rotation.set(0, Math.PI / 2, 0);
        decal.position.copy(decalPoint).setX(decalPoint.x + 0.003);
        stampAz = 90;
      } else {
        decal.position.copy(decalPoint).setZ(decalPoint.z + 0.003);
        stampAz = 0;
      }
      stampSize = stampW;
      scene.add(decal);
      // camera angle for the close-up: start at the usual height, and go lower until nothing covers any part of the mark,
      // tested from the camera's real position (owner, 2026-12-19: the wing pallet's overhanging top boards hid the top of
      // the mark; the mark stays where it is, only the angle changes)
      if (best > 0) {
        const out = side === "x" ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 0, 1);
        const along = side === "x" ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
        const r = new THREE.Raycaster();
        const clear = (deg: number) => {
          const elr = THREE.MathUtils.degToRad(deg);
          const cam = decalPoint.clone()
            .addScaledVector(out, stampW * 4.6 * Math.cos(elr))
            .add(new THREE.Vector3(0, stampW * 4.6 * Math.sin(elr), 0));
          for (let iu = 0; iu <= 6; iu++) {
            for (let iv = 0; iv <= 3; iv++) {
              const p = decalPoint.clone()
                .addScaledVector(along, (iu / 6 - 0.5) * stampW * 0.96)
                .add(new THREE.Vector3(0, (iv / 3 - 0.5) * stampW * 0.48, 0))
                .addScaledVector(out, 0.004);
              const dir = p.clone().sub(cam);
              const len = dir.length();
              r.set(cam, dir.normalize());
              r.far = len - 0.002;
              if (r.intersectObjects(wood, false).length) return false;
            }
          }
          return true;
        };
        for (const deg of [stampEl, 18, 12, 6, 0, -4]) {
          if (deg > stampEl) continue;
          if (clear(deg)) {
            stampEl = deg;
            break;
          }
        }
      }

      // quality control sheet and outline, sized to the pallet
      const pad = 0.12;
      qcSheet.scale.set(size.x + pad * 2, size.z + pad * 2, 1);
      qcScan.scale.set(size.x + pad * 2, size.z + pad * 2, 1);
      const ex = size.x / 2 + pad;
      const ez = size.z / 2 + pad;
      qcEdge.geometry.setAttribute("position", new THREE.Float32BufferAttribute([-ex, 0.004, -ez, ex, 0.004, -ez, ex, 0.004, ez, -ex, 0.004, ez], 3));

      ready = true;
      warmUp();
      render(latest.current);
    };

    /**
     * Prepare everything that only appears later (nails, stacked copies, the ISPM 15 mark, see-through and solid
     * wood, shadows) once, right after loading. Otherwise the phone does this work the first time each part shows
     * up while scrolling, and the animation freezes for a second or two (owner, 2026-12-08). Nobody sees these
     * frames: the real frame is drawn straight after.
     */
    const warmUp = () => {
      render(latest.current); // materials in their real state for this spot first
      stack.visible = true;
      stackItems.forEach((s) => (s.obj.visible = true));
      if (decal) decal.visible = true;
      parts.forEach((p) => {
        p.mesh.visible = true;
        if (p.lines) p.lines.visible = true;
      });
      pallet.traverse((o) => {
        if (o instanceof THREE.Mesh) o.castShadow = true;
      });
      renderer.compile(scene, camera); // also parts that are off screen right now
      const mark = decal && (decal.material as THREE.MeshBasicMaterial).map;
      if (mark) renderer.initTexture(mark);
      renderer.render(scene, camera); // shadows
    };

    new GLTFLoader().load(
      model,
      (gltf) => {
        if (!alive) return;
        setup(gltf.scene);
      },
      undefined,
      () => {
        /* model failed to load: the step text still shows */
      },
    );

    resize();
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
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments || o instanceof THREE.LineLoop) {
          o.geometry.dispose();
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => {
            (m as THREE.MeshStandardMaterial).map?.dispose();
            m.dispose();
          });
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [model, height]);

  useEffect(() => {
    latest.current = t;
    draw.current?.(t);
  }, [t]);

  return <div ref={host} className={className} />;
}
