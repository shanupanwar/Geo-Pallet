"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { makeStage, preparePallet, range } from "./palletModel";
import { stampTexture } from "./stamp";

/**
 * Products page, heat treatment (like the reference site's "approved for export" scene, in warm orange-gold
 * instead of purple — owner's pick, 2026-12-03), driven by `p` (0 → 1):
 * the pallet turns into a heat-camera picture, warms up from the core outwards to full heat, holds,
 * cools back to wood, and the ISPM 15 mark appears on the side. Timeline in `HEAT_T` (shared with the text).
 */

export const HEAT_T = { camOn: [0.08, 0.18], warm: [0.18, 0.55], hold: [0.55, 0.74], camOff: [0.74, 0.84], mark: [0.82, 0.9] } as const;

const vert = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormal;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vNormal = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

// heat-camera colours: cold dark brown → red → orange → gold → almost white
const frag = /* glsl */ `
  uniform float uHeat;
  uniform float uMix;
  uniform float uSpan;
  varying vec3 vWorld;
  varying vec3 vNormal;
  vec3 ramp(float t) {
    vec3 c0 = vec3(0.10, 0.05, 0.04);
    vec3 c1 = vec3(0.48, 0.10, 0.06);
    vec3 c2 = vec3(0.88, 0.33, 0.10);
    vec3 c3 = vec3(1.00, 0.70, 0.28);
    vec3 c4 = vec3(1.00, 0.95, 0.78);
    if (t < 0.25) return mix(c0, c1, t / 0.25);
    if (t < 0.5) return mix(c1, c2, (t - 0.25) / 0.25);
    if (t < 0.75) return mix(c2, c3, (t - 0.5) / 0.25);
    return mix(c3, c4, (t - 0.75) / 0.25);
  }
  void main() {
    float core = 1.0 - clamp(length(vWorld.xz) / uSpan, 0.0, 1.0);
    float n = sin(vWorld.x * 9.0 + vWorld.z * 4.0) * 0.5 + sin(vWorld.z * 13.0 - vWorld.y * 7.0) * 0.5;
    float t = clamp(uHeat * (0.62 + 0.5 * core) - 0.06 + 0.05 * n, 0.0, 1.0);
    float light = 0.6 + 0.4 * max(dot(normalize(vNormal), normalize(vec3(-0.4, 1.0, 0.6))), 0.0);
    gl_FragColor = vec4(ramp(t) * light, uMix);
  }
`;

export default function HeatScene({ model, p, className }: { model: string; p: number; className?: string }) {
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
    scene.add(pallet);
    const size = new THREE.Vector3();
    const uniforms = { uHeat: { value: 0 }, uMix: { value: 0 }, uSpan: { value: 1.4 } };
    const thermal = new THREE.ShaderMaterial({
      uniforms,
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthFunc: THREE.LessEqualDepth,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    let stamp: THREE.Mesh | null = null;

    const pose = (p: number) => {
      const r = Math.hypot(size.x, size.z) / 2 + size.y * 0.3;
      const fit = r / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) / Math.min(1, camera.aspect * (camera.aspect < 0.8 ? 1.3 : 0.85));
      const d = fit * 1.3 * (1 - 0.1 * range(p, 0.8, 1));
      // turns slowly, and ends looking at the side that carries the mark
      const az = THREE.MathUtils.degToRad(-10 - 40 * range(p, 0, 0.9));
      const el1 = THREE.MathUtils.degToRad(30 - 10 * range(p, 0.6, 1));
      const target = new THREE.Vector3(0, size.y * 0.5, 0);
      camera.position.set(d * Math.cos(el1) * Math.sin(az), target.y + d * Math.sin(el1), d * Math.cos(el1) * Math.cos(az));
      camera.lookAt(target);
      const w = el.clientWidth || 1;
      const h = el.clientHeight || 1;
      camera.setViewOffset(w, h, w > 1024 ? -w * 0.04 : 0, w > 1024 ? 0 : h * 0.04, w, h);
      camera.updateProjectionMatrix();
    };

    const render = (p: number) => {
      if (!ready) return;
      uniforms.uMix.value = range(p, ...HEAT_T.camOn) * (1 - range(p, ...HEAT_T.camOff));
      uniforms.uHeat.value = 0.12 + 0.88 * range(p, ...HEAT_T.warm);
      if (stamp) (stamp.material as THREE.MeshBasicMaterial).opacity = range(p, ...HEAT_T.mark);
      pose(p);
      renderer.render(scene, camera);
    };

    new GLTFLoader().load(
      model,
      (g) => {
        if (!alive) return;
        const info = preparePallet(g.scene, pallet, renderer, () => alive && render(latest.current));
        size.copy(info.size);
        uniforms.uSpan.value = Math.hypot(size.x, size.z) / 2;
        // heat-camera layer over every board (fades in and out)
        info.boards.forEach((b) => {
          const o = new THREE.Mesh(b.geometry, thermal);
          o.renderOrder = 1;
          b.add(o);
        });
        // ISPM 15 mark on the outside face of an outer stringer (a board standing on edge)
        const edge = info.boards
          .map((m) => {
            const bx = new THREE.Box3().setFromObject(m);
            return { bx, s: bx.getSize(new THREE.Vector3()), c: bx.getCenter(new THREE.Vector3()) };
          })
          .filter((i) => i.s.y > 2 * Math.min(i.s.x, i.s.z));
        const alongX = edge.filter((i) => i.s.x > i.s.z);
        const pick = alongX.length ? alongX.sort((a, b) => b.c.z - a.c.z)[0] : edge.sort((a, b) => a.c.x - b.c.x)[0];
        if (pick) {
          const fh = pick.s.y * 0.86;
          const fw = Math.min(fh * 2.2, Math.max(pick.s.x, pick.s.z) * 0.3);
          stamp = new THREE.Mesh(
            new THREE.PlaneGeometry(fw, fw / 2),
            new THREE.MeshBasicMaterial({ map: stampTexture(), transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 }),
          );
          stamp.renderOrder = 2;
          if (alongX.length) stamp.position.set(pick.c.x, pick.c.y, pick.bx.max.z + 0.002);
          else {
            stamp.rotation.y = -Math.PI / 2;
            stamp.position.set(pick.bx.min.x - 0.002, pick.c.y, pick.c.z + size.z * 0.1);
          }
          pallet.add(stamp);
        }
        ready = true;
        render(latest.current);
      },
      undefined,
      () => {
        /* model failed: the page text still shows */
      },
    );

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
  }, [model]);

  useEffect(() => {
    latest.current = p;
    draw.current?.(p);
  }, [p]);

  return <div ref={host} className={className} />;
}
