"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Homepage hero pallet (three.js), driven by `p` (0 → 1 while the hero scrolls past):
 * the assembled pallet comes apart layer by layer (nails lift out above it), turns while apart,
 * then goes back together into a finished pallet. Uses the owner's block pallet model.
 * Reports where each layer is on screen so the parent can point labels at it.
 */

export type LayerKey = "nails" | "deck" | "cross" | "stringers" | "blocks" | "bottom";
type Pt = { x: number; y: number };
/** Label anchors are fixed screen points (they do not follow the turning pallet). */
export type LayerPoints = Partial<Record<LayerKey, Pt>> & {
  apart: number;
  counts: Record<LayerKey, number>;
  /** measurement lines shown while the pallet stands straight (start and end) */
  dims: { a: Pt; b: Pt; show: number };
};
const ORDER: LayerKey[] = ["bottom", "blocks", "stringers", "cross", "deck", "nails"];

/** A real-looking nail along +Y: flat head on top, round shank, sharp point. Length 1. */
function nailGeometry() {
  const head = new THREE.CylinderGeometry(0.09, 0.09, 0.03, 20).translate(0, 0.985, 0);
  const shank = new THREE.CylinderGeometry(0.032, 0.032, 0.86, 12).translate(0, 0.54, 0);
  const point = new THREE.ConeGeometry(0.032, 0.11, 12).rotateX(Math.PI).translate(0, 0.055, 0);
  return mergeGeometries([head.toNonIndexed(), shank.toNonIndexed(), point.toNonIndexed()])!;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const range = (t: number, from: number, to: number) => smooth((t - from) / (to - from));

type Part = { mesh: THREE.Mesh; home: THREE.Vector3; apart: THREE.Vector3; layer: LayerKey; delay: number; nailScale?: number };

export default function HeroPalletScene({ model, p, className, onLayers }: { model: string; p: number; className?: string; onLayers?: (l: LayerPoints) => void }) {
  const host = useRef<HTMLDivElement>(null);
  const draw = useRef<((p: number) => void) | null>(null);
  const latest = useRef(p);
  const cb = useRef(onLayers);

  useEffect(() => {
    cb.current = onLayers;
  }, [onLayers]);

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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute("aria-hidden", "true");
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 200);
    scene.add(new THREE.HemisphereLight(0xfff1dc, 0x15120e, 1.2));
    const sun = new THREE.DirectionalLight(0xffe4bd, 2.6);
    sun.position.set(-4, 10, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 0.5, far: 40 });
    sun.shadow.radius = 5;
    sun.shadow.bias = -0.0005;
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xd2b582, 0.7);
    rim.position.set(6, 4, -6);
    scene.add(rim);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.4 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    // measurement lines on the floor (front = length, right side = width), shown while the pallet is straight
    const dimMat = new THREE.LineBasicMaterial({ color: 0xf3ece0, transparent: true, opacity: 0 });
    const dims = new THREE.LineSegments(new THREE.BufferGeometry(), dimMat);
    scene.add(dims);
    const dimA = new THREE.Vector3();
    const dimB = new THREE.Vector3();
    let liftTop = 1;

    const pallet = new THREE.Group();
    scene.add(pallet);
    const parts: Part[] = [];
    const size = new THREE.Vector3();
    const box = new THREE.Box3();
    let radius = 2;
    let ready = false;
    const counts: Record<LayerKey, number> = { nails: 0, deck: 0, cross: 0, stringers: 0, blocks: 0, bottom: 0 };
    const layerY: Partial<Record<LayerKey, number>> = {};

    // camera for a given scroll point (also used to place the fixed label anchors)
    const pose = (p: number, apartK: number) => {
      const el1 = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(58, 22, range(p, 0.1, 0.4)) + 36 * range(p, 0.7, 1));
      const fit = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect * (camera.aspect < 0.8 ? 1.45 : 0.85));
      const d = fit * (1.3 + 0.15 * apartK);
      const target = new THREE.Vector3(0, size.y * 0.5 + apartK * liftTop * 0.5, 0);
      camera.position.set(0, target.y + d * Math.sin(el1), d * Math.cos(el1));
      camera.lookAt(target);
      // apart: shift a little left so the labels on the right have room; straight: sit a little lower, under the text
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      camera.setViewOffset(w, h, (w > 1024 ? w * 0.06 : 0) * apartK, -h * (w > 1024 ? 0.09 : 0.02) * (1 - apartK), w, h);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld(true);
    };
    const toScreen = (v: THREE.Vector3): Pt => {
      const s = v.clone().project(camera);
      return { x: (s.x * 0.5 + 0.5) * el.clientWidth, y: (-s.y * 0.5 + 0.5) * el.clientHeight };
    };

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      // on wide screens, shift the pallet a little left so the labels on the right have room
      camera.updateProjectionMatrix();
    };

    const render = (p: number) => {
      if (!ready) return;
      // 0–.14 straight and assembled · .14–.42 comes apart · .42–.66 apart and turning · .66–.9 back together · .9–1 straight again
      const apartK = range(p, 0.14, 0.42) * (1 - range(p, 0.66, 0.9));
      parts.forEach((part) => {
        const k = part.layer === "nails" ? clamp(apartK * 1.15 - part.delay * 0.15) : apartK;
        part.mesh.position.copy(part.home).lerp(part.apart, smooth(k));
        if (part.nailScale) part.mesh.scale.setScalar(part.nailScale * (1 + 1.6 * smooth(k)));
      });
      // starts square to the screen, makes one full turn while apart, ends square again
      pallet.rotation.y = Math.PI * 2 * range(p, 0.12, 0.92);
      dimMat.opacity = 0.75 * ((1 - range(p, 0.06, 0.13)) + range(p, 0.93, 0.99));

      // fixed label anchors: taken from the "fully apart" camera, at the widest reach of the turning pallet
      const report = cb.current;
      let anchors: Partial<Record<LayerKey, Pt>> = {};
      if (report) {
        pose(0.54, 1);
        ORDER.forEach((key) => {
          if (layerY[key] !== undefined) anchors[key] = toScreen(new THREE.Vector3(radius * 0.92, layerY[key]!, 0));
        });
      }
      pose(p, apartK);
      renderer.render(scene, camera);

      if (report) {
        report({
          ...anchors,
          apart: range(p, 0.3, 0.42) * (1 - range(p, 0.62, 0.72)),
          counts,
          dims: { a: toScreen(dimA), b: toScreen(dimB), show: dimMat.opacity / 0.75 },
        });
      }
      anchors = {};
    };

    const setup = (root: THREE.Object3D) => {
      root.updateMatrixWorld(true);
      box.setFromObject(root);
      box.getSize(size);
      root.scale.multiplyScalar(2.4 / Math.max(size.x, size.z));
      root.updateMatrixWorld(true);
      box.setFromObject(root);
      const c = box.getCenter(new THREE.Vector3());
      root.position.x -= c.x;
      root.position.z -= c.z;
      root.position.y -= box.min.y;
      root.updateMatrixWorld(true);
      const meshes: THREE.Mesh[] = [];
      root.traverse((o) => {
        if (o instanceof THREE.Mesh) meshes.push(o);
      });
      meshes.forEach((m) => pallet.attach(m));
      pallet.updateMatrixWorld(true);
      box.setFromObject(pallet);
      box.getSize(size);
      radius = Math.sqrt(size.x * size.x + size.z * size.z) / 2 + size.y * 0.3;
      const H = size.y;

      // sort pieces into layers: nails, blocks (chunky), stringers (boards standing on edge),
      // bottom boards (below the middle layer), and boards on top (deck; a lower set running the other way = cross boards)
      const info = meshes.map((m) => {
        const b = new THREE.Box3().setFromObject(m);
        const s = b.getSize(new THREE.Vector3());
        const cc = b.getCenter(new THREE.Vector3());
        const dims3 = [s.x, s.y, s.z].sort((a, b2) => a - b2);
        const nail = /^cylinder/i.test(m.name);
        const chunky = !nail && dims3[2] / Math.max(dims3[0], 1e-6) < 2.2;
        const onEdge = !nail && !chunky && s.y > 2 * Math.min(s.x, s.z);
        return { m, cc, s, nail, chunky, onEdge };
      });
      const middle = info.filter((i) => i.chunky || i.onEdge);
      const midY = middle.length ? middle.reduce((a, i) => a + i.cc.y, 0) / middle.length : H / 2;
      const above = info.filter((i) => !i.nail && !i.chunky && !i.onEdge && i.cc.y > midY);
      const groupX = above.filter((i) => i.s.x > i.s.z);
      const groupZ = above.filter((i) => i.s.x <= i.s.z);
      const avgY = (g: typeof above) => (g.length ? g.reduce((a, i) => a + i.cc.y, 0) / g.length : 0);
      const crossGroup = groupX.length && groupZ.length ? (avgY(groupX) < avgY(groupZ) ? groupX : groupZ) : [];
      const crossSet = new Set(crossGroup.map((i) => i.m));
      const layerOf = (i: (typeof info)[number]): LayerKey =>
        i.nail ? "nails" : i.chunky ? "blocks" : i.onEdge ? "stringers" : i.cc.y < midY ? "bottom" : crossSet.has(i.m) ? "cross" : "deck";
      info.forEach((i) => (counts[layerOf(i)] += 1));

      // each layer that exists gets its own height when apart, bottom stays on the floor
      const lift: Partial<Record<LayerKey, number>> = {};
      let level = 0;
      ORDER.forEach((key) => {
        if (!counts[key]) return;
        lift[key] = level * (key === "nails" ? 2.6 : 2.4) * H;
        level += 1;
      });
      liftTop = (lift.nails ?? lift.deck ?? H) + H;

      const nailGeo = nailGeometry();
      const steel = new THREE.MeshStandardMaterial({ color: 0xdfe2e6, metalness: 0.35, roughness: 0.38 });
      const sums: Partial<Record<LayerKey, { y: number; n: number }>> = {};
      info.forEach((i, n) => {
        const layer = layerOf(i);
        let mesh = i.m;
        let nailScale: number | undefined;
        if (layer === "nails") {
          // swap the round dot for a real nail: head where the dot was, shank going into the wood
          const len = Math.max(H * 0.45, i.s.y * 8);
          nailScale = len;
          mesh = new THREE.Mesh(nailGeo, steel);
          mesh.name = i.m.name;
          const headUp = i.cc.y > H / 2;
          mesh.position.set(i.cc.x, headUp ? i.cc.y - len : i.cc.y + len, i.cc.z);
          if (!headUp) mesh.rotation.x = Math.PI;
          mesh.scale.setScalar(len);
          pallet.remove(i.m);
          pallet.add(mesh);
        }
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        const home = mesh.position.clone();
        const spread = layer === "blocks" ? 0.18 : layer === "nails" ? 0.04 : 0.06;
        const apart = home.clone().add(new THREE.Vector3(i.cc.x * spread, lift[layer] ?? 0, i.cc.z * spread));
        // nails all rise to one level above the boards, whether they came from the top or the bottom
        if (nailScale) apart.y = (lift.nails ?? 0) + (mesh.rotation.x ? nailScale * 2.6 : 0);
        parts.push({ mesh, home, apart, layer, delay: (n % 17) / 17, nailScale });
        const sm = (sums[layer] ??= { y: 0, n: 0 });
        sm.y += nailScale ? (lift.nails ?? 0) + nailScale * 1.3 : i.cc.y + (lift[layer] ?? 0);
        sm.n += 1;
      });
      ORDER.forEach((key) => {
        const sm = sums[key];
        if (sm) layerY[key] = sm.y / sm.n;
      });

      // measurement lines with end ticks, and where their labels go
      const L = size.x / 2;
      const W = size.z / 2;
      const zf = box.max.z + size.z * 0.12;
      const xr = box.max.x + size.x * 0.08;
      const tk = size.z * 0.03;
      const pts = [
        [-L, zf, L, zf],
        [-L, zf - tk, -L, zf + tk],
        [L, zf - tk, L, zf + tk],
        [xr, -W, xr, W],
        [xr - tk, -W, xr + tk, -W],
        [xr - tk, W, xr + tk, W],
      ].flatMap(([x1, z1, x2, z2]) => [x1, 0.003, z1, x2, 0.003, z2]);
      dims.geometry.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
      dimA.set(0, 0, zf + size.z * 0.07);
      dimB.set(xr + size.x * 0.1, 0, 0);
      ready = true;
      render(latest.current);
    };

    new GLTFLoader().load(
      model,
      (g) => {
        if (alive) setup(g.scene);
      },
      undefined,
      () => {
        /* model failed: the page text still shows */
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
        if (o instanceof THREE.Mesh) {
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
  }, [model]);

  useEffect(() => {
    latest.current = p;
    draw.current?.(p);
  }, [p]);

  return <div ref={host} className={className} />;
}
