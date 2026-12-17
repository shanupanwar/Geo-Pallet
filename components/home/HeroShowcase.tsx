"use client";

import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import { useNo3D } from "@/components/pallet-3d/webgl";
import HeroLineup from "./HeroLineup";
import type { ShowState } from "./HeroShowcaseScene";
import styles from "./HeroShowcase.module.css";

const Scene = dynamic(() => import("./HeroShowcaseScene"), { ssr: false });

const V = "?v=2026-11-30d";
/** Order of the row: 2-way on the left, 4-way in the middle, block on the right at the start. */
const ITEMS = [
  { name: "2-Way Pallet", file: `/models/two-way-pallet.glb${V}` },
  { name: "4-Way Pallet", file: `/models/four-way-pallet.glb${V}` },
  { name: "Block Pallet", file: `/models/block-pallet.glb${V}` },
  { name: "Wing Pallet", file: `/models/wing-pallet.glb${V}` },
  { name: "Wooden Skid", file: `/models/wooden-skid.glb${V}` },
  { name: "Custom Pallet", file: `/models/custom-pallet.glb${V}` },
  { name: "Wooden Crate", file: `/models/wooden-crate.glb${V}` },
  { name: "Wood Cribbing", file: `/models/wood-cribbing.glb${V}` },
];
const FILES = ITEMS.map((i) => i.file);

/**
 * Homepage hero showcase (owner, 2026-12-18, TEST): three products on screen; the middle one comes apart, turns,
 * goes back together and is nailed, all by itself; then the row moves left and the next one does the same.
 * Devices without 3D get the still line-up instead.
 */
export default function HeroShowcase() {
  const no3d = useNo3D();
  const [s, setS] = useState<ShowState>({ index: 1, apart: 0, shift: 0, counts: null });
  const onState = useCallback((v: ShowState) => setS(v), []);
  if (no3d) return <HeroLineup />;

  const leaving = s.shift > 0 && s.shift < 0.5;
  const nameIndex = s.shift >= 0.5 ? (s.index + 1) % ITEMS.length : s.index;
  const nameOpacity = s.shift === 0 ? 1 : leaving ? 1 - s.shift * 2 : (s.shift - 0.5) * 2;
  const c = s.counts;

  return (
    <div className={styles.wrap}>
      <ul className="sr-only" aria-label="What we build">
        {ITEMS.map((i) => (
          <li key={i.name}>{i.name}</li>
        ))}
      </ul>
      <Scene files={FILES} className={styles.canvas} onState={onState} />
      <div className={styles.caption} aria-hidden="true">
        <p className={styles.name} style={{ opacity: nameOpacity }}>
          {ITEMS[nameIndex].name}
        </p>
        <p className={styles.counts} style={{ opacity: c ? s.apart : 0 }}>
          {c ? `${c.boards} pieces of wood${c.nails ? ` · ${c.nails} nails` : ""}` : " "}
        </p>
      </div>
    </div>
  );
}
