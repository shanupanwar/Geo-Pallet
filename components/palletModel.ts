import * as THREE from "three";
import { nailGeometry, steelMaterial } from "./nail";
import { dressWood } from "./wood";

/**
 * Puts a loaded pallet model into `group`: 2.4 units long, centred, standing on the floor, real pine grain
 * on every board (dressWood) and real slim nails in place of the model's dot nails.
 * Shared by the Services crate scene and the Products heat scene.
 */
export function preparePallet(root: THREE.Object3D, group: THREE.Group, renderer: THREE.WebGLRenderer, onTexture?: () => void) {
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = box.getSize(new THREE.Vector3());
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
  meshes.forEach((m) => group.attach(m));
  group.updateMatrixWorld(true);
  const isNail = (m: THREE.Mesh) => /^cylinder/i.test(m.name);
  const boards = meshes.filter((m) => !isNail(m));
  const woodMats = dressWood(boards, renderer, onTexture);
  box.setFromObject(group);
  box.getSize(size);
  const H = size.y;

  const nailGeo = nailGeometry();
  const steel = steelMaterial();
  meshes.filter(isNail).forEach((m) => {
    const b = new THREE.Box3().setFromObject(m);
    const cc = b.getCenter(new THREE.Vector3());
    const s = b.getSize(new THREE.Vector3());
    const len = Math.max(H * 0.45, s.y * 8);
    const headUp = cc.y > H / 2;
    const nm = new THREE.Mesh(nailGeo, steel);
    nm.position.set(cc.x, headUp ? cc.y - len : cc.y + len, cc.z);
    if (!headUp) nm.rotation.x = Math.PI;
    nm.scale.setScalar(len);
    group.remove(m);
    group.add(nm);
  });
  boards.forEach((m) => {
    m.castShadow = true;
    m.receiveShadow = true;
  });
  return { size: size.clone(), boards, woodMats };
}

/** Renderer, lights and shadow floor shared by the 3D scenes. */
export function makeStage(el: HTMLElement) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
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

  const resize = () => {
    const w = el.clientWidth || 1;
    const h = el.clientHeight || 1;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  };
  resize();

  const dispose = () => {
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) {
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
  return { renderer, scene, camera, resize, dispose };
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const smooth = (v: number) => {
  const x = clamp(v);
  return x * x * (3 - 2 * x);
};
export const range = (t: number, from: number, to: number) => smooth((t - from) / (to - from));
