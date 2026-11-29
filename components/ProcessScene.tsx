"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

/**
 * The six steps for one product as a real 3D sequence, driven by `t` (0 → 6 while the visitor
 * scrolls). Uses the product's own 3D model (public/models/*.glb, exported from the owner's Blender
 * files, every board / block / nail a separate piece):
 *  0–1 Consulting      the pallet floats apart as white outlines
 *  1–2 Planning        measurement lines on the floor (labels are placed by the parent)
 *  2–3 Manufacturing   the outlines turn into wood, the pieces close together, nails drop in
 *  3–4 Storage         a stack of the same pallet builds up behind it
 *  4–5 Customization   the camera moves in on the side of the pallet as the HT stamp is burned in
 *  5–6 Quality control a blue sheet and outline appear under the pallet, a scan passes over it
 * The scene only redraws when `t` changes.
 */

type Labels = { a: { x: number; y: number }; b: { x: number; y: number }; show: number };

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const range = (t: number, from: number, to: number) => smooth((t - from) / (to - from));

/** Burned-in HT stamp, drawn once. */
function stampTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 512, 256);
  g.strokeStyle = "rgba(38, 20, 8, 0.88)";
  g.fillStyle = "rgba(38, 20, 8, 0.88)";
  g.lineWidth = 12;
  g.strokeRect(14, 14, 484, 228);
  g.beginPath();
  g.moveTo(190, 14);
  g.lineTo(190, 242);
  g.stroke();
  g.font = "800 150px Arial, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("HT", 102, 134);
  g.font = "800 50px Arial, sans-serif";
  g.fillText("GEO PALLET", 345, 88);
  g.fillText("ISPM-15", 345, 172);
  // scorch texture so it reads as burned into the wood
  for (let i = 0; i < 2600; i++) {
    g.fillStyle = `rgba(255, 255, 255, ${Math.random() * 0.5})`;
    g.globalCompositeOperation = "destination-out";
    g.fillRect(Math.random() * 512, Math.random() * 256, 2, 2);
  }
  g.globalCompositeOperation = "source-over";
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

type Part = { mesh: THREE.Mesh; home: THREE.Vector3; apart: THREE.Vector3; nail: boolean; lines?: THREE.LineSegments };

export default function ProcessScene({ model, t, className, onLabels }: { model: string; t: number; className?: string; onLabels?: (l: Labels) => void }) {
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute("aria-hidden", "true");
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.01, 200);
    scene.add(new THREE.HemisphereLight(0xfff1dc, 0x15120e, 1.15));
    const sun = new THREE.DirectionalLight(0xffe4bd, 2.6);
    sun.position.set(-5, 9, 6);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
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
      const shots = [
        { az: 38, el: 30, d: apartFit, at: apartBox.getCenter(new THREE.Vector3()) },
        { az: 30, el: 40, d: apartFit * 0.98, at: apartBox.getCenter(new THREE.Vector3()).setY(apartBox.getCenter(new THREE.Vector3()).y * 0.7) },
        { az: 42, el: 28, d: 1.05, at: new THREE.Vector3(0, H * 0.8, 0) },
        { az: 26, el: 22, d: 1.55, at: new THREE.Vector3(0, H * 1.2, -size.z * 0.55) },
        { az: 24, el: 58, d: 0.36, at: decalPoint.clone() },
        { az: 36, el: 34, d: 1.15, at: new THREE.Vector3(0, H * 0.5, 0) },
      ];
      return shots[k];
    };
    const camAt = (t: number) => {
      // each step's shot is held around its middle and blends into the next near the boundary
      const k = clamp(Math.floor(t), 0, 5);
      const f = t - k;
      const a = shot(k);
      const b = shot(Math.min(5, k + 1));
      const m = k < 5 ? range(f, 0.72, 1) : 0;
      const az = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(a.az, b.az, m));
      const elv = THREE.MathUtils.degToRad(THREE.MathUtils.lerp(a.el, b.el, m));
      // distance that fits a sphere of `radius` in view, widened on narrow screens
      const fit = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect * 0.9);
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

      // storage: pallets drop onto a stack behind
      stack.visible = t > 2.95;
      stackItems.forEach((s, i) => {
        const k = range(t, 3.05 + i * 0.16, 3.25 + i * 0.16);
        s.obj.position.y = s.y + (1 - k) * size.y * 8;
        s.obj.visible = k > 0.001;
      });

      // customization: the stamp is burned in during the close-up
      if (decal) {
        const m = decal.material as THREE.MeshBasicMaterial;
        m.opacity = range(t, 4.35, 4.65);
        decal.visible = t > 4.3;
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
        cb({
          a: project(new THREE.Vector3(0, 0, box.max.z + size.z * 0.22)),
          b: project(new THREE.Vector3(box.max.x + size.x * 0.12, 0, 0)),
          show: dimMat.opacity,
        });
      }
    };

    const setup = (root: THREE.Object3D) => {
      // fit the model: about 2.4 units across, centred, resting on the floor
      root.updateMatrixWorld(true);
      box.setFromObject(root);
      box.getSize(size);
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
      meshes.forEach((m) => {
        const nail = /^cylinder/i.test(m.name);
        m.castShadow = true;
        m.receiveShadow = true;
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((mat) => {
          if (mat instanceof THREE.MeshStandardMaterial) (nail ? nailMats : woodMats).add(mat);
        });
        new THREE.Box3().setFromObject(m).getCenter(tmp);
        const home = m.position.clone();
        const lift = (tmp.y - box.min.y) * (spread - 1);
        const out = new THREE.Vector3(tmp.x, 0, tmp.z).multiplyScalar(0.12);
        const apart = home.clone().add(new THREE.Vector3(out.x, lift, out.z));
        if (nail) apart.y += H * 0.9;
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
      const zf = box.max.z + size.z * 0.18;
      const xr = box.max.x + size.x * 0.08;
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
      dims.geometry.setAttribute("position", new THREE.Float32BufferAttribute([...pts, ...pts2], 3));

      // stack behind: copies of the assembled pallet (no outlines)
      const copyOf = () => {
        const g = new THREE.Group();
        parts.forEach((p) => {
          const c = new THREE.Mesh(p.mesh.geometry, p.mesh.material);
          c.position.copy(p.home);
          c.quaternion.copy(p.mesh.quaternion);
          c.scale.copy(p.mesh.scale);
          c.castShadow = true;
          c.receiveShadow = true;
          g.add(c);
        });
        return g;
      };
      const tall = size.y > size.x * 0.5; // crates and cribbing: fewer copies
      const n = tall ? 2 : 5;
      for (let i = 0; i < n; i++) {
        const c = copyOf();
        const y = i * size.y;
        c.position.set(size.x * 0.15, y, -size.z * 1.35);
        stack.add(c);
        stackItems.push({ obj: c, y });
      }

      // where the stamp goes: on top of the front-most top piece (deck board, lid or timber),
      // looking down from above, so it reads clearly on every model
      const ray = new THREE.Raycaster();
      const wood = parts.filter((p) => !p.nail).map((p) => p.mesh);
      let best = 0;
      let stampW = size.x * 0.2;
      let alongZ = false;
      for (let iz = 0; iz <= 10; iz++) {
        for (let ix = 0; ix <= 10; ix++) {
          const x = box.min.x + (size.x * (ix + 0.5)) / 11;
          const z = box.min.z + (size.z * (iz + 0.5)) / 11;
          ray.set(new THREE.Vector3(x, box.max.y + 5, z), new THREE.Vector3(0, -1, 0));
          const hit = ray.intersectObjects(wood, false)[0];
          if (!hit || hit.point.y < box.max.y - H * 0.15) continue; // only the top surface
          const hs = new THREE.Box3().setFromObject(hit.object).getSize(new THREE.Vector3());
          const long = Math.max(hs.x, hs.z);
          const short = Math.min(hs.x, hs.z);
          const w = Math.min(long * 0.6, short * 0.82 * 2, size.x * 0.22);
          const score = w + (z - box.min.z) / size.z * w * 0.6; // prefer pieces toward the front
          if (score > best) {
            best = score;
            stampW = w;
            alongZ = hs.z > hs.x;
            const hc = new THREE.Box3().setFromObject(hit.object).getCenter(new THREE.Vector3());
            decalPoint.set(alongZ ? hc.x : x, hit.point.y, alongZ ? z : hc.z);
          }
        }
      }
      if (best === 0) decalPoint.set(0, box.max.y, 0);
      decal = new THREE.Mesh(
        new THREE.PlaneGeometry(stampW, stampW / 2),
        new THREE.MeshBasicMaterial({ map: stampTexture(), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4 }),
      );
      decal.rotation.set(-Math.PI / 2, 0, alongZ ? Math.PI / 2 : 0);
      decal.position.copy(decalPoint).setY(decalPoint.y + 0.003);
      scene.add(decal);

      // quality control sheet and outline, sized to the pallet
      const pad = 0.12;
      qcSheet.scale.set(size.x + pad * 2, size.z + pad * 2, 1);
      qcScan.scale.set(size.x + pad * 2, size.z + pad * 2, 1);
      const ex = size.x / 2 + pad;
      const ez = size.z / 2 + pad;
      qcEdge.geometry.setAttribute("position", new THREE.Float32BufferAttribute([-ex, 0.004, -ez, ex, 0.004, -ez, ex, 0.004, ez, -ex, 0.004, ez], 3));

      ready = true;
      render(latest.current);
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
  }, [model]);

  useEffect(() => {
    latest.current = t;
    draw.current?.(t);
  }, [t]);

  return <div ref={host} className={className} />;
}
