"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * A 3D 48" x 40" stringer pallet drawn in the browser with three.js.
 *
 * `progress` (0 → 1, usually from scrolling) drives the camera: it starts looking straight down on
 * the deck, then swings round to a three-quarter view. Measurement labels (48″ / 40″) fade in
 * during the middle of the move, and cartons drop onto the deck near the end when `withLoad` is on.
 * The scene only redraws when progress changes or the window resizes, so it costs nothing at rest.
 */

// Real dimensions in inches (standard GMA pallet), scaled down for the scene.
const S = 0.1;
const LENGTH = 48; // stringer length
const WIDTH = 40; // deck board length
const DECK_T = 0.625;
const DECK_W = 5.5;
const STRINGER_W = 1.5;
const STRINGER_H = 3.5;

function woodTexture(seed: number) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 64;
  const g = c.getContext("2d")!;
  // base tone varies a little per board, like real lumber
  const tones = ["#d9b98a", "#d3b07c", "#dcc095", "#cfa974", "#d6b583"];
  g.fillStyle = tones[seed % tones.length];
  g.fillRect(0, 0, c.width, c.height);
  let r = seed * 9301 + 49297;
  const rand = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  // long grain lines
  for (let i = 0; i < 46; i++) {
    const y = rand() * c.height;
    g.strokeStyle = `rgba(120, 80, 40, ${0.06 + rand() * 0.12})`;
    g.lineWidth = 0.6 + rand() * 1.4;
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= c.width; x += 32) g.lineTo(x, y + Math.sin(x / (40 + rand() * 60) + seed) * (1 + rand() * 2.5));
    g.stroke();
  }
  // a few knots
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
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function board(w: number, h: number, d: number, seed: number, grainAlongX: boolean) {
  const tex = woodTexture(seed);
  if (!grainAlongX) tex.rotation = Math.PI / 2;
  tex.center.set(0.5, 0.5);
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82, metalness: 0 });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w * S, h * S, d * S), mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function buildPallet() {
  const pallet = new THREE.Group();
  // stringers run along X (48"), deck boards run along Z (40")
  const stringerZ = [-(WIDTH / 2 - STRINGER_W / 2), 0, WIDTH / 2 - STRINGER_W / 2];
  stringerZ.forEach((z, i) => {
    const s = board(LENGTH, STRINGER_H, STRINGER_W, 10 + i, true);
    s.position.set(0, (DECK_T + STRINGER_H / 2) * S, z * S);
    pallet.add(s);
  });
  // 7 top deck boards spread over 48"
  const topCount = 7;
  for (let i = 0; i < topCount; i++) {
    const x = -LENGTH / 2 + DECK_W / 2 + (i * (LENGTH - DECK_W)) / (topCount - 1);
    const b = board(DECK_W, DECK_T, WIDTH, 20 + i, false);
    b.position.set(x * S, (DECK_T + STRINGER_H + DECK_T / 2) * S, 0);
    pallet.add(b);
  }
  // 5 bottom deck boards
  const bottomCount = 5;
  for (let i = 0; i < bottomCount; i++) {
    const x = -LENGTH / 2 + DECK_W / 2 + (i * (LENGTH - DECK_W)) / (bottomCount - 1);
    const b = board(DECK_W, DECK_T, WIDTH, 40 + i, false);
    b.position.set(x * S, (DECK_T / 2) * S, 0);
    pallet.add(b);
  }
  // nail heads on the top deck, where boards cross the stringers
  const nailMat = new THREE.MeshStandardMaterial({ color: 0x5b5b5b, roughness: 0.5, metalness: 0.6 });
  const nailGeo = new THREE.CylinderGeometry(0.035, 0.035, 0.01, 10);
  const topY = (DECK_T * 2 + STRINGER_H) * S + 0.005;
  for (let i = 0; i < topCount; i++) {
    const x = -LENGTH / 2 + DECK_W / 2 + (i * (LENGTH - DECK_W)) / (topCount - 1);
    stringerZ.forEach((z) => {
      [-1.4, 1.4].forEach((dx) => {
        const n = new THREE.Mesh(nailGeo, nailMat);
        n.position.set((x + dx) * S, topY, z * S);
        pallet.add(n);
      });
    });
  }
  return pallet;
}

function buildLoad() {
  const load = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xc8a36a, roughness: 0.95 });
  const tape = new THREE.MeshStandardMaterial({ color: 0xa8844f, roughness: 0.9 });
  const deckTop = (DECK_T * 2 + STRINGER_H) * S;
  const boxes: { mesh: THREE.Group; restY: number; delay: number }[] = [];
  // 2 x 2 bottom layer + 2 on top, cartons ~22" x 18" x 14"
  const spots = [
    [-11.5, 0, -9.5, 0],
    [11.5, 0, -9.5, 0.08],
    [-11.5, 0, 9.5, 0.16],
    [11.5, 0, 9.5, 0.24],
    [-6, 1, 0, 0.34],
    [8, 1, 0, 0.44],
  ];
  spots.forEach(([x, layer, z, delay]) => {
    const g = new THREE.Group();
    const w = 22.5;
    const h = 14;
    const d = 18.5;
    const box = new THREE.Mesh(new THREE.BoxGeometry(w * S, h * S, d * S), mat);
    box.castShadow = true;
    box.receiveShadow = true;
    const strip = new THREE.Mesh(new THREE.BoxGeometry(w * S * 1.002, 0.02, 2.2 * S), tape);
    strip.position.y = (h / 2) * S + 0.005;
    g.add(box, strip);
    const restY = deckTop + (h / 2 + layer * h) * S;
    g.position.set(x * S, restY, z * S);
    load.add(g);
    boxes.push({ mesh: g, restY, delay });
  });
  return { load, boxes };
}

type Props = {
  progress: number;
  withLoad?: boolean;
  className?: string;
  /** Called with the on-screen positions of the measurement labels (in px, relative to the canvas). */
  onLabels?: (labels: { length: { x: number; y: number }; width: { x: number; y: number }; show: number }) => void;
};

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

export default function PalletScene({ progress, withLoad = false, className, onLabels }: Props) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ render: (p: number) => void } | null>(null);
  const latest = useRef(progress);
  const labelCb = useRef(onLabels);

  useEffect(() => {
    labelCb.current = onLabels;
  }, [onLabels]);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return; // no 3D support on this device: the page text still shows, just without the pallet
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    el.appendChild(renderer.domElement);
    renderer.domElement.setAttribute("aria-hidden", "true");

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);

    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x1a1712, 1.1));
    const sun = new THREE.DirectionalLight(0xffe7c2, 2.6);
    sun.position.set(-4, 9, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -6;
    sun.shadow.camera.right = 6;
    sun.shadow.camera.top = 6;
    sun.shadow.camera.bottom = -6;
    sun.shadow.radius = 6;
    sun.shadow.bias = -0.0004;
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xd2b582, 0.9);
    rim.position.set(6, 3, -6);
    scene.add(rim);

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.45 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const pallet = buildPallet();
    scene.add(pallet);
    const { load, boxes } = buildLoad();
    load.visible = withLoad;
    scene.add(load);

    const palletH = (DECK_T * 2 + STRINGER_H) * S;
    const target = new THREE.Vector3(0, palletH / 2, 0); // moved up while the cartons land
    const lengthAnchor = new THREE.Vector3(0, 0, (WIDTH / 2 + 4) * S);
    const widthAnchor = new THREE.Vector3((LENGTH / 2 + 4) * S, 0, 0);
    const tmp = new THREE.Vector3();

    const size = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const render = (p: number) => {
      const t = ease(clamp(p / 0.7));
      // top-down → three-quarter view
      const polar = THREE.MathUtils.lerp(0.02, 1.02, t); // angle from straight above
      const azimuth = THREE.MathUtils.lerp(Math.PI / 2, Math.PI / 4.2, t);
      const narrow = camera.aspect < 0.9;
      const loadIn = withLoad ? ease(clamp((p - 0.6) / 0.3)) : 0;
      target.y = THREE.MathUtils.lerp(palletH / 2, palletH + 1.3, loadIn);
      const dist = (narrow ? 26 : 17) + loadIn * 4;
      camera.position.set(
        target.x + dist * Math.sin(polar) * Math.cos(azimuth),
        target.y + dist * Math.cos(polar),
        target.z + dist * Math.sin(polar) * Math.sin(azimuth),
      );
      camera.up.set(0, 1, 0);
      if (polar < 0.05) camera.up.set(-1, 0, 0);
      camera.lookAt(target);
      pallet.rotation.y = THREE.MathUtils.lerp(0, -0.18, t);
      load.rotation.y = pallet.rotation.y;

      if (withLoad) {
        boxes.forEach(({ mesh, restY, delay }) => {
          const k = ease(clamp((p - 0.6 - delay * 0.45) / 0.15)); // last carton lands by ~95% of the scroll
          mesh.position.y = restY + (1 - k) * 3.5;
          mesh.visible = k > 0.001;
        });
      }

      renderer.render(scene, camera);

      const cb = labelCb.current;
      if (cb) {
        const w = el.clientWidth;
        const h = el.clientHeight;
        const project = (v: THREE.Vector3) => {
          tmp.copy(v).applyMatrix4(pallet.matrixWorld).project(camera);
          return { x: (tmp.x * 0.5 + 0.5) * w, y: (-tmp.y * 0.5 + 0.5) * h };
        };
        pallet.updateMatrixWorld();
        cb({ length: project(lengthAnchor), width: project(widthAnchor), show: clamp((p - 0.3) / 0.15) * (1 - clamp((p - 0.62) / 0.1)) });
      }
    };

    size();
    render(latest.current);
    api.current = { render };

    const ro = new ResizeObserver(() => {
      size();
      render(latest.current);
    });
    ro.observe(el);

    return () => {
      ro.disconnect();
      api.current = null;
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          const m = o.material as THREE.MeshStandardMaterial;
          m.map?.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [withLoad]);

  useEffect(() => {
    latest.current = progress;
    api.current?.render(progress);
  }, [progress]);

  return <div ref={host} className={className} />;
}
