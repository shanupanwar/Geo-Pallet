"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { makeStage, range, smooth } from "@/components/pallet-3d/palletModel";
import { explodeModel, type Exploded } from "@/components/pallet-3d/explode";

export type ShowState = { index: number; apart: number; shift: number; counts: { boards: number; nails: number } | null };

/** Seconds a product spends in the middle showing itself, and seconds the row takes to move one place. */
const CYCLE = 9.5;
const SHIFT = 1.4;
/** Distance between the middle product and its neighbours. */
const GAP = 3.7;
/** The row starts with the second product (4-way) in the middle: 2-way left, block right. */
const START = 1;

type Slot = { holder: THREE.Group; turn: THREE.Group; ex: Exploded };

/**
 * Homepage hero (owner, 2026-12-18): all products in one row, three on screen. The one in the middle shows
 * itself by itself (no scrolling): it comes apart, the nails pull out, it makes one full turn, goes back
 * together and the nails drive in. Then the row moves one place to the left and the next product does the same.
 */
export default function HeroShowcaseScene({
  files,
  className,
  onState,
}: {
  files: string[];
  className?: string;
  onState?: (s: ShowState) => void;
}) {
  const host = useRef<HTMLDivElement>(null);
  const cb = useRef(onState);
  useEffect(() => {
    cb.current = onState;
  }, [onState]);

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

    const place = () => {
      resize();
      // keep the three products in view on narrower windows
      const d = 8.2 / Math.min(1, camera.aspect / 2.6);
      const el1 = THREE.MathUtils.degToRad(22);
      camera.position.set(0, 0.5 + d * Math.sin(el1), d * Math.cos(el1));
      camera.lookAt(0, 0.55, 0);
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
                    const ex = explodeModel(g.scene, renderer);
                    // long side across the screen
                    if (ex.size.z > ex.size.x) ex.group.rotation.y = Math.PI / 2;
                    const turn = new THREE.Group();
                    turn.add(ex.group);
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
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!visible) return;
      // wait for the middle product before the show starts
      const per = CYCLE + SHIFT;
      const k0 = Math.floor(clock / per);
      if (slots[(START + k0) % N] && !still) clock += dt;
      const k = Math.floor(clock / per);
      const local = clock - k * per;
      const center = (START + k) % N;
      const shift = local > CYCLE ? smooth((local - CYCLE) / SHIFT) : 0;
      const t = Math.min(local, CYCLE);
      // .7–2.5 s comes apart (nails first) · 1.8–6.6 one full turn · 5.8–7.4 boards close · 7.3–8.5 nails drive in
      const boards = range(t, 0.9, 2.5) * (1 - range(t, 5.8, 7.4));
      const nails = range(t, 0.6, 2.0) * (1 - range(t, 7.3, 8.5));
      const spin = Math.PI * 2 * range(t, 1.8, 6.6);

      slots.forEach((s, i) => {
        if (!s) return;
        let pos = (((i - center) % N) + N) % N;
        if (pos > N / 2) pos -= N;
        pos -= shift;
        const a = Math.abs(pos);
        // only three on screen: past the side places a product slides quickly out of view
        s.holder.visible = a < 1.95;
        if (!s.holder.visible) return;
        s.holder.position.set(Math.sign(pos) * (a * GAP + Math.max(0, a - 1) * GAP * 1.1), 0, -Math.min(a, 1) * 1.2);
        s.holder.scale.setScalar(THREE.MathUtils.lerp(1, 0.7, Math.min(1, a)));
        // the side products face a little towards the middle
        const lean = -Math.max(-1, Math.min(1, pos)) * 0.32;
        if (i === center) {
          s.ex.set(boards, nails);
          s.turn.rotation.y = spin + lean;
        } else {
          s.ex.set(0, 0);
          s.turn.rotation.y = lean;
        }
      });
      renderer.render(scene, camera);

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
