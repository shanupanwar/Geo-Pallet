import styles from "./YardsMap.module.css";

/**
 * Our own dark-and-gold drawing of the Lower Mainland (no Google embed): Fraser River, Highway 1, coast,
 * U.S. border and a gold pin per yard. Points are real latitude/longitude, projected to the drawing.
 */
type LatLng = [number, number];
export type Yard = { id: string; name: string; address: string; at: LatLng; directions: string; label?: "left" | "top" };

const W = 1000;
const H = 595;
const WEST = -123.2;
const EAST = -122.3;
const NORTH = 49.32;
const SOUTH = 48.97;

const pt = ([lat, lng]: LatLng) => [((lng - WEST) / (EAST - WEST)) * W, ((NORTH - lat) / (NORTH - SOUTH)) * H] as const;
const line = (pts: LatLng[]) => pts.map((p, i) => `${i ? "L" : "M"}${pt(p)[0].toFixed(1)} ${pt(p)[1].toFixed(1)}`).join(" ");

const FRASER: LatLng[] = [
  [49.122, -123.2], [49.14, -123.1], [49.165, -122.98], [49.2, -122.91], [49.222, -122.85], [49.218, -122.8],
  [49.205, -122.72], [49.19, -122.65], [49.175, -122.58], [49.168, -122.5], [49.15, -122.4], [49.13, -122.3], [49.12, -122.25],
];
const HWY1: LatLng[] = [
  [49.278, -123.3], [49.26, -123.04], [49.25, -122.95], [49.22, -122.81], [49.19, -122.74], [49.165, -122.66],
  [49.14, -122.55], [49.115, -122.45], [49.07, -122.33], [49.05, -122.25],
];
// Land edge on the west and south (sea is drawn outside it).
const COAST: LatLng[] = [
  [49.32, -123.2], [49.12, -123.2], [49.09, -123.08], [49.075, -122.96], [49.05, -122.88], [49.025, -122.81], [49.0, -122.76],
];
const BORDER: LatLng[] = [[49.0, -122.76], [49.0, -122.25]];

const TOWNS: { name: string; at: LatLng }[] = [
  { name: "Vancouver", at: [49.29, -123.12] },
  { name: "Surrey", at: [49.12, -122.83] },
  { name: "Langley", at: [49.09, -122.62] },
  { name: "White Rock", at: [49.035, -122.8] },
  { name: "Abbotsford", at: [49.06, -122.37] },
];

export default function YardsMap({ yards }: { yards: Yard[] }) {
  const sea = `${line(COAST)} L0 ${H} L0 0 Z`;
  const south = `M${pt([49.0, -122.76])[0]} ${pt([49.0, -122.76])[1]} L${W} ${pt([49.0, -122.25])[1]} L${W} ${H} L${pt([49.0, -122.76])[0]} ${H} Z`;
  const river = pt([49.232, -122.66]);
  const hwy = pt([49.15, -122.6]);
  const usa = pt([48.985, -122.5]);
  return (
    <svg className={styles.map} viewBox={`0 0 ${W} ${H}`} role="img" aria-labelledby="yards-map-title">
      <title id="yards-map-title">Map of the Lower Mainland showing the Geo Pallet yards in Surrey and Langley</title>
      <rect width={W} height={H} className={styles.land} />
      <path d={sea} className={styles.sea} />
      <path d={south} className={styles.usa} />
      <path d={line(FRASER)} className={styles.river} />
      <path d={line(HWY1)} className={styles.road} />
      <path d={line(BORDER)} className={styles.border} />
      <text x={river[0]} y={river[1]} className={styles.riverLabel}>Fraser River</text>
      <text x={hwy[0]} y={hwy[1] + 30} className={styles.roadLabel}>Hwy 1</text>
      <text x={usa[0]} y={usa[1] + 16} className={styles.usaLabel}>WASHINGTON, USA</text>
      {TOWNS.map((t) => {
        const [x, y] = pt(t.at);
        return (
          <text key={t.name} x={x} y={y} className={`${styles.town} ${t.name === "Abbotsford" ? styles.wideOnly : ""}`} textAnchor="middle">
            {t.name}
          </text>
        );
      })}
      {yards.map((y) => {
        const [x, py] = pt(y.at);
        return (
          <a key={y.id} href={y.directions} target="_blank" rel="noopener noreferrer" aria-label={`Directions to the ${y.name} yard`}>
            <circle cx={x} cy={py} r={22} className={styles.halo} />
            <circle cx={x} cy={py} r={9} className={styles.pin} />
            {y.label === "left" ? (
              <text x={x - 32} y={py + 7} className={styles.pinLabel} textAnchor="end">
                {y.name} yard
              </text>
            ) : (
              <text x={x} y={py - 34} className={styles.pinLabel} textAnchor="middle">
                {y.name} yard
              </text>
            )}
          </a>
        );
      })}
    </svg>
  );
}
