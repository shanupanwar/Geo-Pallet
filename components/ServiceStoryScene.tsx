"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { nailGeometry, steelMaterial } from "./nail";
import { stampTexture } from "./stamp";
import { dressWood } from "./wood";

/**
 * Services page 3D story (three.js), driven by `p` (0 → 1 while the section scrolls past).
 * One pallet goes through every service, like the reference site's homepage:
 * nailed together → stacked in stock → lifted by forklift forks → packed in a crate built to size →
 * heat treated (warm glow + ISPM 15 mark) → carries a heavy load → loaded onto our truck, which drives off →
 * a fresh pallet drops in at the end. The timeline lives in `T` (shared with the text in ServiceStory).
 */

export const T = {
  intro: [0, 0.06],
  make: [0.06, 0.18],
  stock: [0.18, 0.3],
  handle: [0.3, 0.42],
  pack: [0.42, 0.54],
  heat: [0.54, 0.66],
  heavy: [0.66, 0.76],
  ship: [0.76, 0.9],
  end: [0.9, 1],
} as const;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
const range = (t: number, from: number, to: number) => smooth((t - from) / (to - from));
/** 0 → 1 → 0 over [a, d], flat at 1 between b and c */
const bump = (t: number, a: number, b: number, c: number, d: number) => range(t, a, b) * (1 - range(t, c, d));

type Part = { mesh: THREE.Object3D; home: THREE.Vector3; apart: THREE.Vector3; nail: boolean; delay: number };

const DARK = 0x4a463f;
const GOLD = 0xd2b582;

export default function ServiceStoryScene({ model, p, className }: { model: string; p: number; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const draw = useRef<((p: number) => void) | null>(null);
  const latest = useRef(p);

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
    const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 400);
    scene.add(new THREE.HemisphereLight(0xfff1dc, 0x15120e, 1.2));
    const sun = new THREE.DirectionalLight(0xffe4bd, 2.6);
    sun.position.set(-4, 12, 7);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 0.5, far: 60 });
    sun.shadow.radius = 5;
    sun.shadow.bias = -0.0005;
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xd2b582, 0.7);
    rim.position.set(6, 4, -6);
    scene.add(rim);
    // warm light that comes up during heat treatment
    const heatLight = new THREE.PointLight(0xff7a2a, 0, 0, 1.6);
    scene.add(heatLight);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(200, 200), new THREE.ShadowMaterial({ opacity: 0.4 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const pallet = new THREE.Group();
    scene.add(pallet);
    const parts: Part[] = [];
    const size = new THREE.Vector3();
    let woodMats: THREE.MeshStandardMaterial[] = [];
    let ready = false;

    // everything else is built once the pallet's size is known
    const stack: THREE.Group[] = [];
    const forks = new THREE.Group();
    const crate = new THREE.Group();
    const walls: { pivot: THREE.Group; axis: "x" | "z"; sign: number }[] = [];
    let lid: THREE.Mesh | null = null;
    const crateDims = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: 0xf3ece0, transparent: true, opacity: 0 }));
    let stamp: THREE.Mesh | null = null;
    let load: THREE.Mesh | null = null;
    const truck = new THREE.Group();
    const cargo = new THREE.Group();
    let bedY = 1;
    let truckZ = -3;
    let crateH = 1;

    const pose = (p: number) => {
      const r = Math.hypot(size.x, size.z) / 2 + size.y * 0.3;
      // pull back for the stack, the crate and the truck
      const zoom =
        1 +
        0.45 * bump(p, 0.18, 0.21, 0.27, 0.3) +
        0.3 * bump(p, 0.42, 0.45, 0.51, 0.54) +
        0.2 * bump(p, 0.66, 0.69, 0.74, 0.77) +
        (camera.aspect < 0.8 ? 2.5 : 1.6) * bump(p, 0.75, 0.79, 0.87, 0.91) -
        0.12 * bump(p, 0.55, 0.59, 0.645, 0.67);
      const fit = r / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect * (camera.aspect < 0.8 ? 1.35 : 0.85));
      const d = fit * 1.35 * zoom;
      const az = THREE.MathUtils.degToRad(-28 + 18 * range(p, 0.06, 0.5) + 14 * range(p, 0.5, 0.9) - 4 * range(p, 0.9, 1) - 34 * bump(p, 0.55, 0.59, 0.645, 0.67));
      const elv = THREE.MathUtils.degToRad(24 - 10 * bump(p, 0.55, 0.59, 0.645, 0.67) + 8 * bump(p, 0.18, 0.21, 0.27, 0.3) + 6 * bump(p, 0.75, 0.79, 0.87, 0.91));
      const ty = size.y * 0.6 + size.y * 3 * bump(p, 0.18, 0.21, 0.27, 0.3) + crateH * 0.4 * bump(p, 0.42, 0.45, 0.51, 0.54) + size.y * 2 * bump(p, 0.66, 0.69, 0.74, 0.77);
      const tz = truckZ * 0.45 * bump(p, 0.75, 0.79, 0.87, 0.91);
      const target = new THREE.Vector3(0, ty, tz);
      camera.position.set(target.x + d * Math.cos(elv) * Math.sin(az), target.y + d * Math.sin(elv), target.z + d * Math.cos(elv) * Math.cos(az));
      camera.lookAt(target);
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      // on computers the pallet sits right of centre, leaving room for the text on the left
      camera.setViewOffset(w, h, w > 1024 ? -w * 0.12 : 0, w > 1024 ? 0 : -h * 0.06, w, h);
      camera.updateProjectionMatrix();
    };

    const resize = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const render = (p: number) => {
      if (!ready) return;
      const H = size.y;

      // 01 manufacturing: comes apart, then the boards close and the nails go in last
      const apartK = range(p, 0.065, 0.11) * (1 - range(p, 0.115, 0.15));
      const nailK = range(p, 0.065, 0.1) * (1 - range(p, 0.14, 0.175));
      parts.forEach((pt) => {
        const k = pt.nail ? clamp(nailK * 1.15 - pt.delay * 0.15) : apartK;
        pt.mesh.position.copy(pt.home).lerp(pt.apart, smooth(k));
      });

      // 02 stock: three more pallets drop onto it, then lift away
      stack.forEach((g, i) => {
        const inK = range(p, 0.19 + i * 0.02, 0.22 + i * 0.02);
        const outK = range(p, 0.265, 0.3);
        g.visible = inK > 0 && outK < 1;
        g.position.y = H * (i + 1) + (1 - inK) * H * 8 + outK * H * 14;
      });

      // 03 handling (and 07 loading): forks slide in under the deck and lift
      const f1In = bump(p, 0.31, 0.34, 0.39, 0.415);
      const f1Lift = bump(p, 0.34, 0.365, 0.37, 0.39);
      const shipIn = bump(p, 0.785, 0.805, 0.845, 0.86);
      const shipLift = range(p, 0.805, 0.82);
      const shipPush = range(p, 0.82, 0.845);
      const forkIn = Math.max(f1In, shipIn);
      forks.visible = forkIn > 0.001;
      const liftY = f1Lift * H * 1.6 + shipLift * (bedY + H * 0.15);
      forks.position.set(0, liftY, size.z * 2.2 * (1 - forkIn) + shipPush * truckZ);

      // 04 packaging: four walls fold up around the pallet, the lid comes down, sizes show; then it opens
      const wallK = range(p, 0.43, 0.47) * (1 - range(p, 0.51, 0.535));
      const lidK = range(p, 0.465, 0.49) * (1 - range(p, 0.505, 0.525));
      crate.visible = wallK > 0.001;
      walls.forEach((w) => {
        const a = (1 - wallK) * (Math.PI / 2) * w.sign;
        w.pivot.rotation.set(w.axis === "x" ? a : 0, 0, w.axis === "z" ? -a : 0);
      });
      if (lid) {
        lid.visible = lidK > 0.001;
        lid.position.y = crateH + H * 0.04 + (1 - lidK) * crateH * 1.5;
      }
      (crateDims.material as THREE.LineBasicMaterial).opacity = 0.8 * bump(p, 0.48, 0.49, 0.505, 0.515);

      // 05 heat treatment: the wood glows warm, the ISPM 15 mark burns in and stays
      const heatK = bump(p, 0.55, 0.59, 0.615, 0.65);
      woodMats.forEach((m) => {
        m.emissive.setHex(0xff5a1a);
        m.emissiveIntensity = heatK * 0.32;
      });
      heatLight.intensity = heatK * 40;
      heatLight.position.set(0, H * 3, size.z);
      if (stamp) (stamp.material as THREE.MeshBasicMaterial).opacity = range(p, 0.6, 0.625);

      // 06 heavy goods: a big load is set down on the deck
      const loadK = range(p, 0.67, 0.71);

      // 07 logistics: the truck backs in behind, forks move pallet + load onto the bed, the truck drives off
      const truckIn = range(p, 0.76, 0.79);
      const truckOut = range(p, 0.865, 0.9);
      truck.visible = truckIn > 0 && truckOut < 1;
      truck.position.set(-size.x * 9 * (1 - truckIn) - size.x * 12 * truckOut, 0, truckZ);
      const onTruck = p >= 0.845;
      cargo.visible = onTruck;

      // the main pallet: lifted by the forks, then (once on the truck) replaced by a fresh one dropping in at the end
      const dropIn = range(p, 0.9, 0.94);
      pallet.visible = !onTruck || dropIn > 0;
      if (onTruck) pallet.position.set(0, (1 - dropIn) * H * 10, 0);
      else pallet.position.set(0, liftY, shipPush * truckZ);
      if (load) {
        load.visible = loadK > 0 && !onTruck;
        load.position.set(pallet.position.x, pallet.position.y + H + (1 - loadK) * H * 9 + load.userData.h / 2, pallet.position.z);
      }

      pose(p);
      renderer.render(scene, camera);
    };

    const setup = (root: THREE.Object3D) => {
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(root);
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
      const boards = meshes.filter((m) => !/^cylinder/i.test(m.name));
      woodMats = dressWood(boards, renderer, () => alive && render(latest.current));
      box.setFromObject(pallet);
      box.getSize(size);
      const H = size.y;

      // swap the model's dot nails for real slim nails, and give every piece an "apart" spot
      const nailGeo = nailGeometry();
      const steel = steelMaterial();
      meshes.forEach((m, n) => {
        const b = new THREE.Box3().setFromObject(m);
        const cc = b.getCenter(new THREE.Vector3());
        const s = b.getSize(new THREE.Vector3());
        const nail = /^cylinder/i.test(m.name);
        let mesh: THREE.Object3D = m;
        if (nail) {
          const len = Math.max(H * 0.45, s.y * 8);
          const headUp = cc.y > H / 2;
          const nm = new THREE.Mesh(nailGeo, steel);
          nm.position.set(cc.x, headUp ? cc.y - len : cc.y + len, cc.z);
          if (!headUp) nm.rotation.x = Math.PI;
          nm.scale.setScalar(len);
          nm.castShadow = true;
          pallet.remove(m);
          pallet.add(nm);
          mesh = nm;
        }
        m.castShadow = true;
        m.receiveShadow = true;
        const home = mesh.position.clone();
        const lift = nail ? H * 3.4 : (cc.y / H) * H * 2.2;
        const apart = home.clone().add(new THREE.Vector3(cc.x * 0.06, lift, cc.z * 0.06));
        parts.push({ mesh, home, apart, nail, delay: (n % 17) / 17 });
      });

      // stock: three copies of the finished pallet
      for (let i = 0; i < 3; i++) {
        const g = pallet.clone(true);
        g.visible = false;
        scene.add(g);
        stack.push(g);
      }

      // forklift forks + carriage plate, coming from the front
      const forkMat = new THREE.MeshStandardMaterial({ color: 0x3a3733, metalness: 0.6, roughness: 0.45 });
      const tineLen = size.z * 1.05;
      const tineGeo = new THREE.BoxGeometry(size.x * 0.08, H * 0.12, tineLen);
      [-1, 1].forEach((s) => {
        const t = new THREE.Mesh(tineGeo, forkMat);
        t.position.set(s * size.x * 0.22, H * 0.42, 0);
        t.castShadow = true;
        forks.add(t);
      });
      const plate = new THREE.Mesh(new THREE.BoxGeometry(size.x * 0.6, H * 1.1, H * 0.1), forkMat);
      plate.position.set(0, H * 0.9, tineLen / 2 + H * 0.05);
      plate.castShadow = true;
      forks.add(plate);
      const goldEdge = new THREE.LineSegments(new THREE.EdgesGeometry(plate.geometry), new THREE.LineBasicMaterial({ color: GOLD }));
      goldEdge.position.copy(plate.position);
      forks.add(goldEdge);
      forks.visible = false;
      scene.add(forks);

      // crate: four wall panels hinged at the pallet's top edges, plus a lid
      crateH = size.x * 0.42;
      const t = H * 0.12;
      const crateMat = new THREE.MeshStandardMaterial({ color: 0xe9b779, roughness: 0.85 });
      const panel = (w: number, h: number, d: number) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), crateMat);
      const X = size.x / 2;
      const Z = size.z / 2;
      const sides: { axis: "x" | "z"; sign: number; at: THREE.Vector3; w: number }[] = [
        { axis: "x", sign: 1, at: new THREE.Vector3(0, H, Z), w: size.x },
        { axis: "x", sign: -1, at: new THREE.Vector3(0, H, -Z), w: size.x },
        { axis: "z", sign: 1, at: new THREE.Vector3(X, H, 0), w: size.z },
        { axis: "z", sign: -1, at: new THREE.Vector3(-X, H, 0), w: size.z },
      ];
      const crateBoards: THREE.Mesh[] = [];
      sides.forEach((sd) => {
        const pivot = new THREE.Group();
        pivot.position.copy(sd.at);
        const m = sd.axis === "x" ? panel(sd.w, crateH - H, t) : panel(t, crateH - H, sd.w);
        m.position.set(sd.axis === "z" ? -sd.sign * t / 2 : 0, (crateH - H) / 2, sd.axis === "x" ? -sd.sign * t / 2 : 0);
        m.castShadow = true;
        pivot.add(m);
        crate.add(pivot);
        walls.push({ pivot, axis: sd.axis, sign: sd.sign });
        crateBoards.push(m);
      });
      lid = panel(size.x, t, size.z);
      lid.castShadow = true;
      crate.add(lid);
      crate.visible = false;
      scene.add(crate);
      lid.position.y = crateH + H * 0.04;
      crate.updateMatrixWorld(true);
      dressWood([...crateBoards, lid], renderer);
      // size lines: length along the front, width along the right, height up the front-right corner
      const zf = Z + size.z * 0.22;
      const xr = X + size.x * 0.12;
      const tk = size.z * 0.03;
      const segs = [
        [-X, 0.003, zf, X, 0.003, zf],
        [-X, 0.003, zf - tk, -X, 0.003, zf + tk],
        [X, 0.003, zf - tk, X, 0.003, zf + tk],
        [xr, 0.003, -Z, xr, 0.003, Z],
        [xr - tk, 0.003, -Z, xr + tk, 0.003, -Z],
        [xr - tk, 0.003, Z, xr + tk, 0.003, Z],
        [xr, 0, zf, xr, crateH + t, zf],
        [xr - tk, crateH + t, zf, xr + tk, crateH + t, zf],
      ].flat();
      crateDims.geometry.setAttribute("position", new THREE.Float32BufferAttribute(segs, 3));
      scene.add(crateDims);

      // ISPM 15 mark on the outside face of an outer stringer (a board standing on edge), on a side the camera sees
      const v = new THREE.Vector3();
      const edgeBoards = boards
        .map((m) => {
          const b = new THREE.Box3().setFromObject(m);
          return { b, s: b.getSize(new THREE.Vector3()), c: b.getCenter(v.clone()) };
        })
        .filter((i) => i.s.y > 2 * Math.min(i.s.x, i.s.z));
      const alongX = edgeBoards.filter((i) => i.s.x > i.s.z);
      const pick = alongX.length ? alongX.sort((a, b) => b.c.z - a.c.z)[0] : edgeBoards.sort((a, b) => a.c.x - b.c.x)[0];
      if (pick) {
        const fh = pick.s.y * 0.86;
        const fw = Math.min(fh * 2.2, Math.max(pick.s.x, pick.s.z) * 0.3);
        stamp = new THREE.Mesh(
          new THREE.PlaneGeometry(fw, fw / 2),
          new THREE.MeshBasicMaterial({ map: stampTexture(), transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }),
        );
        if (alongX.length) stamp.position.set(pick.c.x + size.x * 0.12, pick.c.y, pick.b.max.z + 0.002);
        else {
          stamp.rotation.y = -Math.PI / 2;
          stamp.position.set(pick.b.min.x - 0.002, pick.c.y, pick.c.z + size.z * 0.12);
        }
        pallet.add(stamp);
      }

      // heavy load: a wrapped machine-sized box
      const lh = size.x * 0.36;
      load = new THREE.Mesh(new THREE.BoxGeometry(size.x * 0.86, lh, size.z * 0.86), new THREE.MeshStandardMaterial({ color: 0x8c8378, roughness: 0.55, metalness: 0.05 }));
      load.userData.h = lh;
      load.castShadow = true;
      load.receiveShadow = true;
      load.visible = false;
      const loadEdge = new THREE.LineSegments(new THREE.EdgesGeometry(load.geometry), new THREE.LineBasicMaterial({ color: 0x5a544c }));
      load.add(loadEdge);
      scene.add(load);

      // truck: flatbed + cab, dark with thin gold edges, parked behind the pallet
      bedY = H * 2.6;
      const bedL = size.x * 3.2;
      const bedW = size.z * 1.25;
      truckZ = -(size.z / 2 + bedW / 2 + size.z * 0.6);
      const dark = new THREE.MeshStandardMaterial({ color: DARK, roughness: 0.6, metalness: 0.3 });
      const edge = new THREE.LineBasicMaterial({ color: GOLD });
      const addBox = (w: number, h: number, d: number, x: number, y: number, z: number) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), dark);
        m.position.set(x, y, z);
        m.castShadow = true;
        m.receiveShadow = true;
        const e = new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry), edge);
        e.position.copy(m.position);
        truck.add(m, e);
      };
      addBox(bedL, H * 0.5, bedW, 0, bedY - H * 0.25, 0); // bed
      addBox(size.x * 0.9, bedY * 1.9, bedW, -bedL / 2 - size.x * 0.5, bedY * 0.95 + H * 0.2, 0); // cab
      const wheelGeo = new THREE.CylinderGeometry(H * 0.95, H * 0.95, H * 0.7, 24).rotateX(Math.PI / 2);
      [-bedL * 0.35, bedL * 0.3, bedL * 0.42, -bedL / 2 - size.x * 0.5].forEach((x) =>
        [-1, 1].forEach((s) => {
          const w = new THREE.Mesh(wheelGeo, dark);
          w.position.set(x, H * 0.95, s * (bedW / 2 - H * 0.2));
          w.castShadow = true;
          truck.add(w);
        }),
      );
      // what the truck carries away: a copy of the pallet with its load
      const cp = pallet.clone(true);
      cp.position.set(0, bedY, 0); // centred on the bed
      cargo.add(cp);
      const cl = load.clone();
      cl.visible = true;
      cl.position.set(0, bedY + H + lh / 2, 0);
      cargo.add(cl);
      truck.add(cargo);
      truck.visible = false;
      scene.add(truck);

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
