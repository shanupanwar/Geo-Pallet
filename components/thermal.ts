import * as THREE from "three";

/**
 * Heat-camera look for the wood (warm orange-gold, owner's pick 2026-12-03). Used in step 05 "Heat Treatment &
 * Certification" on the Products page to show that the lumber ALREADY came heat-treated from the certified mill
 * (Geo Pallet does not heat wood in its yard; it only applies the ISPM 15 mark after assembly).
 * Add one overlay mesh per board with this material; `uMix` fades it in and out.
 */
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

// cold dark brown → red → orange → gold → almost white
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

export function thermalMaterial(span: number) {
  const uniforms = { uHeat: { value: 0.85 }, uMix: { value: 0 }, uSpan: { value: span } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: vert,
    fragmentShader: frag,
    transparent: true,
    depthFunc: THREE.LessEqualDepth,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  return { material, uniforms };
}
