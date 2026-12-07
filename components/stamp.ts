import * as THREE from "three";

/** Burned-in ISPM 15 mark (HT = heat treated), drawn once. Every text is measured and fitted inside its
 *  own box, so nothing ever touches the frame or the dividing lines. */
export function stampTexture() {
  const W = 1024;
  const H = 512;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const ink = "rgba(28, 14, 6, 0.96)";
  g.strokeStyle = ink;
  g.fillStyle = ink;
  g.lineJoin = "round";
  const pad = 22; // frame inset
  const line = 18; // frame thickness
  g.lineWidth = line;
  g.beginPath();
  g.roundRect(pad, pad, W - pad * 2, H - pad * 2, 26);
  g.stroke();
  // left box: HT, right box: two rows split by a thinner line
  const split = 372;
  g.beginPath();
  g.moveTo(split, pad);
  g.lineTo(split, H - pad);
  g.stroke();
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(split, H / 2);
  g.lineTo(W - pad, H / 2);
  g.stroke();
  g.textAlign = "center";
  g.textBaseline = "middle";
  /** Largest bold font (up to `max` px) whose text fits in w × h. */
  const fit = (text: string, cx: number, cy: number, w: number, h: number, max: number) => {
    let size = max;
    g.font = `800 ${size}px Arial, Helvetica, sans-serif`;
    while (size > 10 && (g.measureText(text).width > w || size * 0.74 > h)) {
      size -= 2;
      g.font = `800 ${size}px Arial, Helvetica, sans-serif`;
    }
    g.fillText(text, cx, cy + size * 0.04);
  };
  const inner = pad + line; // inside edge of the frame
  const gap = 34; // clear space between text and any line
  fit("HT", (inner + split) / 2, H / 2, split - inner - gap * 2, H - inner * 2 - gap * 2, 260);
  const rx = (split + W - inner) / 2;
  const rw = W - inner - split - gap * 2;
  const rh = H / 2 - inner - gap * 1.6;
  fit("GEO PALLET", rx, (inner + H / 2) / 2, rw, rh, 110);
  fit("ISPM 15", rx, (H / 2 + H - inner) / 2, rw, rh, 120);
  // light scorch texture so it reads as burned into the wood, without eating the letters
  g.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 1200; i++) {
    g.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.2})`;
    g.fillRect(Math.random() * W, Math.random() * H, 3, 3);
  }
  g.globalCompositeOperation = "source-over";
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}
