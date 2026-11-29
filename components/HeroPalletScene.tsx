"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * Homepage hero pallet (three.js), driven by `p` (0 → 1 while the hero scrolls past):
 * the assembled pallet comes apart layer by layer (nails lift out above it), turns while apart,
 * then goes back together into a finished pallet. Uses the owner's block pallet model.
 * Reports where each layer is on screen so the parent can point labels at it.
 */

export type LayerKey = "nails" | "deck" | "cross" | "blocks" | "bottom";
export type LayerPoints = Partial<Record<LayerKey, { x: number; y: number }>> & { apart: number; counts: Record<LayerKey, number> };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const range = (t: number, from: number, to: number) => smooth((t - from) / (to - from));

type Part = { mesh: THREE.Mesh; home: THREE.Vector3; apart: THREE.Vector3; layer: LayerKey; delay: number };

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

    const pallet = new THREE.Group();
    scene.add(pallet);
    const parts: Part[] = [];
    const size = new THREE.Vector3();
    const box = new THREE.Box3();
    let radius = 2;
    let ready = false;
    const tmp = new THREE.Vector3();
    const counts: Record<LayerKey, number> = { nails: 0, deck: 0, cross: 0, blocks: 0, bottom: 0 };

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      // on wide screens, shift the pallet a little left so the labels on the right have room
      if (w > 1024) camera.setViewOffset(w, h, w * 0.06, 0, w, h);
      else camera.clearViewOffset();
      camera.updateProjectionMatrix();
    };

    const render = (p: number) => {
      if (!ready) return;
      // 0–.14 assembled · .14–.42 comes apart · .42–.66 apart and turning · .66–.9 back together · .9–1 assembled
      const apartK = range(p, 0.14, 0.42) * (1 - range(p, 0.66, 0.9));
      parts.forEach((part) => {
        const k = part.layer === "nails" ? clamp(apartK * 1.15 - part.delay * 0.15) : apartK;
        part.mesh.position.copy(part.home).lerp(part.apart, smooth(k));
      });
      pallet.rotation.y = -0.5 + p * Math.PI * 1.1;

      const el1 = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(58, 22, range(p, 0.1, 0.4)) + 22 * range(p, 0.7, 1));
      const fit = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect * (camera.aspect < 0.8 ? 1.45 : 0.85));
      const d = fit * (1.05 + 0.45 * apartK);
      const target = new THREE.Vector3(0, size.y * (0.5 + 3.4 * apartK), 0);
      // (the layers rise up to ~6 pallet heights when apart)
      camera.position.set(0, target.y + d * Math.sin(el1), d * Math.cos(el1));
      camera.lookAt(target);
      renderer.render(scene, camera);

      const report = cb.current;
      if (report) {
        const out: LayerPoints = { apart: range(p, 0.3, 0.42) * (1 - range(p, 0.62, 0.72)), counts };
        (["nails", "deck", "cross", "blocks", "bottom"] as LayerKey[]).forEach((key) => {
          const ps = parts.filter((q) => q.layer === key);
          if (!ps.length) return;
          // the right-most piece of the layer on screen, so the label line reaches its edge
          let best: { x: number; y: number } | null = null;
          ps.forEach((q) => {
            q.mesh.getWorldPosition(tmp);
            const s = tmp.clone().project(camera);
            const pt = { x: (s.x * 0.5 + 0.5) * el.clientWidth, y: (-s.y * 0.5 + 0.5) * el.clientHeight };
            if (!best || pt.x > best.x) best = pt;
          });
          if (best) out[key] = best;
        });
        report(out);
      }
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

      // sort pieces into layers: nails, blocks (chunky), and boards below / above the blocks;
      // boards above split into cross boards (lower) and deck boards (top) at the biggest height gap
      const info = meshes.map((m) => {
        const b = new THREE.Box3().setFromObject(m);
        const s = b.getSize(new THREE.Vector3());
        const cc = b.getCenter(new THREE.Vector3());
        const dims = [s.x, s.y, s.z].sort((a, b2) => a - b2);
        return { m, cc, nail: /^cylinder/i.test(m.name), chunky: dims[2] / Math.max(dims[0], 1e-6) < 2.2 };
      });
      const blocks = info.filter((i) => !i.nail && i.chunky);
      const blockY = blocks.length ? blocks.reduce((a, i) => a + i.cc.y, 0) / blocks.length : H / 2;
      // boards above the blocks: cross boards run one way, deck boards the other way on top of them
      // (grouped by direction, because the model sits very slightly tilted)
      const above = info.filter((i) => !i.nail && !i.chunky && i.cc.y > blockY);
      const runsX = (i: (typeof info)[number]) => {
        const s3 = new THREE.Box3().setFromObject(i.m).getSize(new THREE.Vector3());
        return s3.x > s3.z;
      };
      const groupX = above.filter(runsX);
      const groupZ = above.filter((i) => !runsX(i));
      const avgY = (g: typeof above) => (g.length ? g.reduce((a, i) => a + i.cc.y, 0) / g.length : 0);
      const crossGroup = groupX.length && groupZ.length ? (avgY(groupX) < avgY(groupZ) ? groupX : groupZ) : [];
      const crossSet = new Set(crossGroup.map((i) => i.m));

      const lift: Record<LayerKey, number> = { bottom: 0, blocks: 1.7, cross: 3.4, deck: 5.1, nails: 6.3 };
      info.forEach((i, n) => {
        const layer: LayerKey = i.nail ? "nails" : i.chunky ? "blocks" : i.cc.y < blockY ? "bottom" : crossSet.has(i.m) ? "cross" : "deck";
        i.m.castShadow = true;
        i.m.receiveShadow = true;
        const home = i.m.position.clone();
        const spread = layer === "blocks" ? 0.18 : layer === "nails" ? 0.04 : 0.06;
        const apart = home.clone().add(new THREE.Vector3(i.cc.x * spread, lift[layer] * H * 0.9, i.cc.z * spread));
        parts.push({ mesh: i.m, home, apart, layer, delay: (n % 17) / 17 });
        counts[layer] += 1;
      });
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
