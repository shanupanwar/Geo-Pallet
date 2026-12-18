import styles from "./YardMaps.module.css";

export type Yard = { id: string; name: string; address: string; query: string; directions: string };

/**
 * One Google map per yard, side by side (owner, 2026-12-19: replaced our own drawn map so visitors can see the yards
 * clearly). Plain Google embeds, no API key; they load only when scrolled near.
 */
export default function YardMaps({ yards }: { yards: Yard[] }) {
  return (
    <div className={styles.grid}>
      {yards.map((y) => (
        <figure key={y.id} className={styles.card}>
          <iframe
            className={styles.map}
            title={`Map of the Geo Pallet ${y.name} yard`}
            src={`https://www.google.com/maps?q=${encodeURIComponent(y.query)}&z=14&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          {/* name only: the address and directions are in the left column and in Google's own box on the map */}
          <figcaption className={styles.caption}>{y.name} yard</figcaption>
        </figure>
      ))}
    </div>
  );
}
