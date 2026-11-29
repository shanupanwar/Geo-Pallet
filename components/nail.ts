import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** A real-looking nail along +Y: point at 0, flat head at 1 (scale it to the nail length). */
export function nailGeometry() {
  const head = new THREE.CylinderGeometry(0.055, 0.055, 0.02, 16).translate(0, 0.99, 0);
  const shank = new THREE.CylinderGeometry(0.018, 0.018, 0.88, 8).translate(0, 0.54, 0);
  const point = new THREE.ConeGeometry(0.018, 0.1, 8).rotateX(Math.PI).translate(0, 0.05, 0);
  return mergeGeometries([head.toNonIndexed(), shank.toNonIndexed(), point.toNonIndexed()])!;
}

/** Bright steel for nails. */
export const steelMaterial = () => new THREE.MeshStandardMaterial({ color: 0xdfe2e6, metalness: 0.35, roughness: 0.38 });
