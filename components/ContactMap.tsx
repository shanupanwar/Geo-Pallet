"use client";

import { useState } from "react";
import styles from "./ContactMap.module.css";

export type MapPlace = { id: string; name: string; address: string; query: string };

const embed = (q: string) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=14&output=embed`;
const directions = (q: string) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;

/** Large map with buttons to switch between our yards; the chosen yard's address and a Directions link sit on the map. */
export default function ContactMap({ places }: { places: MapPlace[] }) {
  const [current, setCurrent] = useState(0);
  const p = places[current];
  return (
    <div>
      <div className={styles.wrap}>
        <iframe key={p.id} src={embed(p.query)} title={`Map: Geo Pallet Ltd. ${p.name}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        <div className={styles.switch} role="group" aria-label="Choose a location">
          {places.map((x, i) => (
            <button key={x.id} type="button" aria-pressed={i === current} className={i === current ? styles.on : undefined} onClick={() => setCurrent(i)}>
              {x.name}
            </button>
          ))}
        </div>
      </div>
      <div className={styles.card}>
        <div>
          <strong>{p.name} yard</strong>
          <span>{p.address}</span>
        </div>
        <a href={directions(p.query)} target="_blank" rel="noopener noreferrer">
          Directions →
        </a>
      </div>
    </div>
  );
}
