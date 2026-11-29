"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { buildModel, disposeModel, type ModelKind } from "@/lib/pallet3d";

/**
 * 3D viewer for one product type ("Choose your pallet"). Shows the chosen model at a three-quarter
 * angle; it turns slowly while on screen and can be dragged to turn it. Switching products drops the
 * new model in with a short turn. It stays still for visitors who turn off motion, and draws nothing
 * while scrolled out of view.
 */
export default function ProductModel({ kind, className, label }: { kind: ModelKind; className?: string; label: string }) {
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<{ show: (k: ModelKind) => void } | null>(null);
  const first = useRef(kind);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.style.touchAction = "pan-y";
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x1a1712, 1.1));
    const sun = new THREE.DirectionalLight(0xffe7c2, 2.5);
    sun.position.set(-4, 9, 5);
    sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6 });
    sun.shadow.radius = 5;
    sun.shadow.bias = -0.0004;
    scene.add(sun);
    const rim = new THREE.DirectionalLight(0xd2b582, 0.9);
    rim.position.set(6, 3, -6);
    scene.add(rim);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.4 }));
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const holder = new THREE.Group();
    scene.add(holder);
    let model: THREE.Group | null = null;
    let fitRadius = 3;
    const center = new THREE.Vector3();

    let angle = -0.6;
    let drop = 0; // 1 → 0 while a new model settles in
    let visible = false;
    let dragging = false;
    let lastX = 0;
    let frame = 0;
    let last = performance.now();

    const size = () => {
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };

    const draw = () => {
      holder.rotation.y = angle - drop * 1.2;
      holder.position.y = drop * drop * 1.6;
      const fov = THREE.MathUtils.degToRad(camera.fov);
      const fitH = fitRadius / Math.sin(fov / 2);
      const fitW = fitH / Math.min(1, camera.aspect);
      const dist = Math.max(fitH, fitW) * 0.9;
      camera.position.set(center.x + dist * 0.62, center.y + dist * 0.55, center.z + dist * 0.56);
      camera.lookAt(center);
      renderer.render(scene, camera);
    };

    const loop = (now: number) => {
      frame = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let moving = false;
      if (drop > 0) {
        drop = Math.max(0, drop - dt * 2.2);
        moving = true;
      }
      if (!still && !dragging && visible) {
        angle += dt * 0.25;
        moving = true;
      }
      draw();
      if (moving && visible) frame = requestAnimationFrame(loop);
    };
    const kick = () => {
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(loop);
      }
    };

    const show = (k: ModelKind) => {
      if (model) {
        holder.remove(model);
        disposeModel(model);
      }
      model = buildModel(k);
      // sit the model on the floor, centred
      const box = new THREE.Box3().setFromObject(model);
      const c = box.getCenter(new THREE.Vector3());
      model.position.set(-c.x, -box.min.y, -c.z);
      holder.add(model);
      const sphere = new THREE.Box3().setFromObject(model).getBoundingSphere(new THREE.Sphere());
      fitRadius = sphere.radius;
      center.set(0, sphere.center.y * 0.8, 0);
      drop = still ? 0 : 1;
      draw();
      kick();
    };

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      renderer.domElement.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      angle += (e.clientX - lastX) * 0.01;
      lastX = e.clientX;
      draw();
    };
    const onUp = () => {
      dragging = false;
      kick();
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointermove", onMove);
    renderer.domElement.addEventListener("pointerup", onUp);
    renderer.domElement.addEventListener("pointercancel", onUp);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) kick();
    });
    io.observe(el);
    const ro = new ResizeObserver(() => {
      size();
      draw();
    });
    ro.observe(el);

    size();
    show(first.current);
    api.current = { show };

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      ro.disconnect();
      api.current = null;
      disposeModel(scene);
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  useEffect(() => {
    if (kind === first.current) return;
    first.current = kind;
    api.current?.show(kind);
  }, [kind]);

  return <div ref={host} className={className} role="img" aria-label={label} />;
}
