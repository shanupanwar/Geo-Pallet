"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { makeStage, range, smooth } from "@/components/pallet-3d/palletModel";
import { explodeModel, type Exploded } from "@/components/pallet-3d/explode";

export type ShowState = { index: number; apart: number; shift: number; counts: { boards: number; nails: number } | null };

/** Seconds a product spends in the middle showing itself, and seconds the row takes to move one place. */
const CYCLE = 7.4;
const SHIFT = 1.1;
/** Where products stand: distance from the middle for place 1 and place 2 (five on screen). */
const X1 = 3.2;
const X2 = 5.45;
/** Size in each place: middle, next to it, outer. */
const S0 = 1;
const S1 = 0.76;
const S2 = 0.55;
/** The row starts with 2-way on the far left, then 4-way, block (in the middle), wing, skid (owner). */
const START = 2;
/** How much taller the stage is than the closed products need: the extra room above lets tall products open fully
 *  upward at full size (owner: never make them smaller to open). Must match the canvas height in the CSS. */
const ROOM = 1.5;
/** Where the camera aims: higher than the products so they stand low in the stage, with the room above them. */
const LOOK_Y = 1.25;

type Slot = { holder: THREE.Group; turn: THREE.Group; ex: Exploded };

const lerp = THREE.MathUtils.lerp;
/** Distance from the middle for a (fractional) place; past place 2 a product slides quickly out of view. */
const xAt = (a: number) => (a <= 1 ? a * X1 : a <= 2 ? lerp(X1, X2, a - 1) : X2 + (a - 2) * 5);
const sizeAt = (a: number) => (a <= 1 ? lerp(S0, S1, a) : a <= 2 ? lerp(S1, S2, a - 1) : S2);

/** Soft round shadow picture, put flat under every product so it clearly stands on the floor. */
function contactShadow() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, "rgba(0,0,0,0.85)");
  r.addColorStop(0.55, "rgba(0,0,0,0.45)");
  r.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** The floor: warm dark ground that is lit in the middle and fades into the black page at the edges. */
function floorTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  const g = c.getContext("2d")!;
  const r = g.createRadialGradient(256, 256, 0, 256, 256, 256);
  r.addColorStop(0, "rgba(58,48,36,1)");
  r.addColorStop(0.45, "rgba(30,25,19,0.9)");
  r.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = r;
  g.fillRect(0, 0, 512, 512);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Homepage hero (owner, 2026-12-18): all products in one row, three on screen. The one in the middle shows
 * itself by itself (no scrolling): it comes apart, the nails pull out, it makes one full turn, goes back
 * together and the nails drive in. Then the row moves one place to the left and the next product does the same.
 */
export default function HeroShowcaseScene({
  files,
  className,
  onState,
  onReady,
  onSlow,
}: {
  files: string[];
  className?: string;
  onState?: (s: ShowState) => void;
  /** called once the middle product is drawn, so the page can fade the 3D in over the still picture */
  onReady?: () => void;
  /** called if the device draws too slowly; the page then removes the 3D and keeps the still picture */
  onSlow?: () => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const cb = useRef(onState);
  const readyCb = useRef(onReady);
  const slowCb = useRef(onSlow);
  useEffect(() => {
    cb.current = onState;
    readyCb.current = onReady;
    slowCb.current = onSlow;
  }, [onState, onReady, onSlow]);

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
    const N = files.length;
    const slots: (Slot | null)[] = files.map(() => null);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // a visible floor everything stands on: lit ground, a thin gold horizon line far behind, soft shadows
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 11),
      new THREE.MeshBasicMaterial({ map: floorTexture(), transparent: true, depthWrite: false }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.004, -0.6);
    ground.renderOrder = -2;
    scene.add(ground);
    scene.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material instanceof THREE.ShadowMaterial) o.material.opacity = 0.6;
    });
    const shadowTex = contactShadow();
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, opacity: 0.9 });

    const place = () => {
      resize();
      // keep the five products in view on narrower windows
      // a long lens (narrow view, far away) so the products at the sides look exactly as straight as the middle one,
      // with no wide-angle bending at the edges
      // the stage is ROOM times taller than the products need, so tall products (crate, cribbing, custom pallet) can
      // open fully upward at full size; the wider view keeps the products exactly as big as before (owner, 2026-12-18)
      camera.fov = 2 * THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(6.5)) * ROOM));
      const d = (6.5 * Math.tan(THREE.MathUtils.degToRad(15))) / Math.tan(THREE.MathUtils.degToRad(6.5)) / Math.min(1, (camera.aspect * ROOM) / (camera.aspect < 1.3 ? 2 : 3.1)); // phones: the middle product fills the width
      const el1 = THREE.MathUtils.degToRad(20);
      camera.position.set(0, 0.5 + d * Math.sin(el1), d * Math.cos(el1));
      camera.lookAt(0, LOOK_Y, 0);
      camera.updateProjectionMatrix();
    };
    place();

    // the first three products load first, the rest after them
    const base = process.env.NEXT_PUBLIC_BASE_PATH || "";
    const order = [START, START - 1, START + 1, ...files.map((_, i) => i).filter((i) => Math.abs(i - START) > 1)];
    const loader = new GLTFLoader();
    order.reduce(
      (chain, i) =>
        chain.then(
          () =>
            new Promise<void>((done) => {
              if (!alive) return done();
              loader.load(
                `${base}${files[i]}`,
                (g) => {
                  if (alive) {
                    // cribbing is a stack of layers: it needs a bigger lift and spread to read as "opening" (owner, 2026-12-18)
                    const crib = /cribbing/.test(files[i]);
                    const crate = /crate/.test(files[i]);
                    const ex = explodeModel(g.scene, renderer, undefined, 0.6, crib ? { minLift: 1.2, out: 0.4 } : crate ? { faces: true } : {});
                    // long side across the screen
                    if (ex.size.z > ex.size.x) ex.group.rotation.y = Math.PI / 2;
                    // tall products (crate, cribbing) a little smaller so the row looks even, not top-heavy
                    const fit = 2.4 / Math.max(ex.size.x, ex.size.z, ex.size.y * 1.9);
                    ex.group.scale.setScalar(fit);
                    const turn = new THREE.Group();
                    turn.add(ex.group);
                    // soft shadow right under it, a little wider than the product
                    const foot = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), shadowMat);
                    foot.rotation.x = -Math.PI / 2;
                    foot.position.y = 0.002;
                    foot.scale.set(Math.max(ex.size.x, ex.size.z) * fit * 1.15, Math.max(ex.size.x, ex.size.z) * fit * 0.85, 1);
                    foot.renderOrder = -1;
                    turn.add(foot);
                    const holder = new THREE.Group();
                    holder.add(turn);
                    holder.visible = false;
                    scene.add(holder);
                    slots[i] = { holder, turn, ex };
                  }
                  done();
                },
                undefined,
                () => done(),
              );
            }),
        ),
      Promise.resolve(),
    );

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);
    const ro = new ResizeObserver(place);
    ro.observe(el);

    let clock = 0;
    let last = performance.now();
    let raf = 0;
    let sent = "";
    // speed check: after the 3D appears, time its frames; if most take over 50 ms (under 20 a second) it would
    // stutter and slow the whole page, so it stops and the still picture stays
    let readyAt = 0;
    const frames: number[] = [];
    let wasVisible = false;
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const raw = now - last;
      const dt = Math.min(0.1, raw / 1000);
      last = now;
      if (!visible) {
        wasVisible = false;
        return;
      }
      if (readyAt && wasVisible && frames.length < 60 && now - readyAt > 300) {
        frames.push(raw);
        if (frames.length === 60) {
          const median = [...frames].sort((a, b) => a - b)[30];
          if (median > 50) {
            alive = false;
            cancelAnimationFrame(raf);
            slowCb.current?.();
            return;
          }
        }
      }
      wasVisible = true;
      // wait for the middle product before the show starts, and give the fade-in time before it moves
      const per = CYCLE + SHIFT;
      const k0 = Math.floor(clock / per);
      if (slots[(START + k0) % N] && !still && readyAt && now - readyAt > 900) clock += dt;
      const k = Math.floor(clock / per);
      const local = clock - k * per;
      const center = (START + k) % N;
      const shift = local > CYCLE ? smooth((local - CYCLE) / SHIFT) : 0;
      const t = Math.min(local, CYCLE);
      // .5–1.6 s nails pull out · .7–2 s comes apart · 1.4–5.2 one full turn · 4.6–5.8 boards close · 5.7–6.6 nails drive in
      const boards = range(t, 0.7, 2.0) * (1 - range(t, 4.6, 5.8));
      const nails = range(t, 0.5, 1.6) * (1 - range(t, 5.7, 6.6));
      const spin = Math.PI * 2 * range(t, 1.4, 5.2);

      slots.forEach((s, i) => {
        if (!s) return;
        let pos = (((i - center) % N) + N) % N;
        if (pos > N / 2) pos -= N;
        pos -= shift;
        const a = Math.abs(pos);
        // five on screen; past the outer places a product slides quickly out of view
        s.holder.visible = a < 2.9;
        if (!s.holder.visible) return;
        s.holder.position.set(Math.sign(pos) * xAt(a), 0, 0);
        s.holder.scale.setScalar(sizeAt(a));
        // every product faces the same way, square to the screen, on one straight floor line
        if (i === center) {
          s.ex.set(boards, nails);
          s.turn.rotation.y = spin;
        } else {
          s.ex.set(0, 0);
          s.turn.rotation.y = 0;
        }
      });
      renderer.render(scene, camera);
      if (!readyAt && slots[START]) {
        readyAt = now;
        readyCb.current?.();
      }

      const c = slots[center];
      const state: ShowState = {
        index: center,
        apart: Math.round(range(t, 1.6, 2.6) * (1 - range(t, 5.4, 6.2)) * 20) / 20,
        shift: Math.round(shift * 20) / 20,
        counts: c ? c.ex.counts : null,
      };
      const key = `${state.index}|${state.apart}|${state.shift}|${!!state.counts}`;
      if (key !== sent) {
        sent = key;
        cb.current?.(state);
      }
    };
    raf = requestAnimationFrame(tick);

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      dispose();
    };
  }, [files]);

  return <div ref={host} className={className} />;
}
