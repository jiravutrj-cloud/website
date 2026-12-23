/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/everestWorld.js (Module 7 of 10 — Everest World & TSL Shaders)
 * Purpose : Builds the high-altitude Himalayan sky dome, 360° dual-tier horizon
 *           rings, world-locked glacier snowfield, 3 sculpted granite-snow peaks,
 *           zero-edge TSL volumetric clouds, auto-synced 3D IMAX quote planes,
 *           and WebGPU-safe instanced alpine snowfall + summit jet-stream plume.
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  attribute,
  uv,
  positionLocal,
  positionWorld,
  normalWorld,
  cameraPosition,
  vec2,
  vec3,
  float,
  mix,
  dot,
  length,
  normalize,
  smoothstep,
  clamp,
  sin,
  cos,
  abs,
  pow,
  exp,
  fract,
  floor,
  max,
  min
} from 'three/tsl';
import { IMAX_QUOTES, QUALITY_PROFILES } from '../config.js';

// ============================================================================
// 1. SHARED TSL PROCEDURAL NOISE HELPERS (WEBGPU + WEBGL2 ZERO-NaN SAFE)
// ============================================================================
function tslHash21(p) {
  const q = fract(p.mul(vec2(123.34, 456.21)));
  const d = dot(q, q.add(45.32));
  const r = q.add(d);
  return fract(r.x.mul(r.y));
}

function tslVNoise(p) {
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));
  const a = tslHash21(i);
  const b = tslHash21(i.add(vec2(1.0, 0.0)));
  const c = tslHash21(i.add(vec2(0.0, 1.0)));
  const d = tslHash21(i.add(vec2(1.0, 1.0)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

function tslRot2(p) {
  return vec2(
    p.x.mul(0.80).add(p.y.mul(0.60)),
    p.x.mul(-0.60).add(p.y.mul(0.80))
  );
}

function tslFbm3(pIn) {
  let p = pIn;
  let v = tslVNoise(p).mul(0.54);
  p = tslRot2(p).mul(2.06).add(vec2(11.7, 5.3));
  v = v.add(tslVNoise(p).mul(0.26));
  p = tslRot2(p).mul(2.06).add(vec2(11.7, 5.3));
  v = v.add(tslVNoise(p).mul(0.13));
  return v;
}

function tslRidged3(pIn) {
  let p = pIn;
  const n1 = float(1.0).sub(abs(tslVNoise(p).mul(2.0).sub(1.0)));
  let v = n1.mul(n1).mul(0.56);

  p = tslRot2(p).mul(2.14).add(vec2(7.1, 13.4));
  const n2 = float(1.0).sub(abs(tslVNoise(p).mul(2.0).sub(1.0)));
  v = v.add(n2.mul(n2).mul(0.26));

  p = tslRot2(p).mul(2.14).add(vec2(7.1, 13.4));
  const n3 = float(1.0).sub(abs(tslVNoise(p).mul(2.0).sub(1.0)));
  v = v.add(n3.mul(n3).mul(0.12));
  return v;
}

// ============================================================================
// 2. CPU HEIGHTFIELD NOISE & EVEREST TOPOGRAPHY EVALUATORS
// ============================================================================
function cpuHash21(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function cpuNoise(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = cpuHash21(ix, iy);
  const b = cpuHash21(ix + 1, iy);
  const c = cpuHash21(ix, iy + 1);
  const d = cpuHash21(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy * (1 - ux) + (d - b) * ux * uy;
}

function cpuRidged(xIn, yIn, oct) {
  let x = xIn;
  let y = yIn;
  let v = 0;
  let amp = 0.55;
  let freq = 1.0;
  for (let i = 0; i < oct; i++) {
    const n = 1.0 - Math.abs(cpuNoise(x * freq, y * freq) * 2.0 - 1.0);
    v += n * n * amp;
    const nx = x * 0.8 - y * 0.6 + 3.7;
    const ny = x * 0.6 + y * 0.8 + 5.1;
    x = nx;
    y = ny;
    freq *= 2.08;
    amp *= 0.48;
  }
  return v;
}

function evalKnifeEdgeSunsetHeight(x, z) {
  const spineCurveX = Math.sin((z - 16) * 0.085) * 2.4;
  const knifeRidge =
    17.5 *
    Math.exp(-Math.pow(Math.abs(x - spineCurveX) / 5.4, 1.35)) *
    Math.exp(-Math.pow((z - 22.0) / 21.0, 2.0));
  const cragR =
    11.2 *
    Math.exp(-Math.pow((x - 4.8) / 4.2, 2.0)) *
    Math.exp(-Math.pow((z - 24.0) / 10.0, 2.0));
  const leftDome =
    33.5 * Math.exp(-Math.pow(Math.hypot((x + 28.0) * 0.82, (z + 4.0) * 0.78) / 20.5, 1.68));
  const centerPyramid =
    37.5 * Math.exp(-Math.pow(Math.hypot((x + 11.0) * 0.90, (z + 22.0) * 0.85) / 19.0, 1.38));
  const midRightPeak =
    18.0 * Math.exp(-Math.pow(Math.hypot((x - 10.0) * 0.95, (z + 24.0) * 1.15) / 11.0, 1.45));
  const farRightRange =
    22.5 * Math.exp(-Math.pow(Math.hypot((x - 44.0) * 0.55, (z + 30.0) * 1.0) / 19.0, 1.5));
  const outerLeftPeak =
    27.0 * Math.exp(-Math.pow(Math.hypot((x + 68.0) * 0.72, (z - 4.0) * 0.85) / 22.0, 1.55));
  const outerRightPeak =
    25.0 * Math.exp(-Math.pow(Math.hypot((x - 74.0) * 0.70, (z - 2.0) * 0.82) / 23.0, 1.55));

  const baseH = Math.max(
    knifeRidge,
    cragR,
    leftDome,
    centerPyramid,
    midRightPeak,
    farRightRange,
    outerLeftPeak,
    outerRightPeak
  );
  const dm = Math.min(1.0, baseH / 9.5);
  const h =
    baseH +
    cpuRidged(x * 0.085, z * 0.085, 5) * (5.4 * dm) +
    cpuRidged(x * 0.24, z * 0.24, 3) * (1.6 * dm);
  const skirt = 1.0 - Math.max(0, Math.min(1, (Math.hypot(x * 0.72, z * 0.95) - 66.0) / 30.0));
  return h * skirt - 11.5;
}

function evalPanoramicTwilightHeight(x, z) {
  const passFloor =
    10.5 * Math.exp(-Math.pow(x / 18.0, 2.0)) * Math.exp(-Math.pow(z / 42.0, 2.0));
  const camp2Shoulder =
    22.8 * Math.exp(-Math.pow(Math.hypot((x + 12.5) * 0.85, (z - 5.5) * 0.92) / 14.5, 1.55));
  const leftMassif =
    38.5 * Math.exp(-Math.pow(Math.hypot((x + 36.0) * 0.78, (z + 8.0) * 0.76) / 24.0, 1.52));
  const farLeftPeak =
    31.0 * Math.exp(-Math.pow(Math.hypot((x + 76.0) * 0.68, (z - 4.0) * 0.80) / 25.0, 1.55));
  const rightNorthWall =
    40.5 * Math.exp(-Math.pow(Math.hypot((x - 32.0) * 0.80, (z + 12.0) * 0.78) / 23.5, 1.48));
  const farRightPeak =
    32.5 * Math.exp(-Math.pow(Math.hypot((x - 74.0) * 0.68, (z - 2.0) * 0.82) / 26.0, 1.55));
  const midSpur =
    18.8 * Math.exp(-Math.pow(Math.hypot((x - 14.0) * 0.95, (z - 18.0) * 0.95) / 13.0, 1.50));

  const baseH = Math.max(
    passFloor,
    camp2Shoulder,
    leftMassif,
    farLeftPeak,
    rightNorthWall,
    farRightPeak,
    midSpur
  );
  const dm = Math.min(1.0, baseH / 9.5);
  const h =
    baseH +
    cpuRidged(x * 0.082, z * 0.082, 5) * (5.6 * dm) +
    cpuRidged(x * 0.22, z * 0.22, 3) * (1.7 * dm);
  const skirt = 1.0 - Math.max(0, Math.min(1, (Math.hypot(x * 0.66, z * 0.92) - 70.0) / 32.0));
  return h * skirt - 11.5;
}

function evalEverestNorthFaceHeight(x, z) {
  const px = x + 3.5;
  const pz = z;
  const pyramidCore =
    37.5 * Math.exp(-Math.pow(Math.hypot(px * 0.92, pz * 0.96) / 23.5, 1.32));
  const northEastRidge =
    29.5 *
    Math.exp(-Math.pow(Math.abs(pz - px * 0.58) / 8.8, 1.45)) *
    Math.exp(-Math.pow((px - 14.0) / 24.0, 2.0));
  const westRidge =
    31.0 *
    Math.exp(-Math.pow(Math.abs(pz + px * 0.42) / 9.5, 1.45)) *
    Math.exp(-Math.pow((px + 22.0) / 26.0, 2.0));
  const camp3Shoulder =
    24.2 * Math.exp(-Math.pow(Math.hypot((x - 5.2) * 0.85, (z - 11.6) * 0.88) / 12.5, 1.55));
  const westShoulderPeak =
    34.5 * Math.exp(-Math.pow(Math.hypot((x + 54.0) * 0.74, (z - 12.0) * 0.82) / 24.5, 1.50));
  const eastFlankPeak =
    33.0 * Math.exp(-Math.pow(Math.hypot((x - 56.0) * 0.72, (z + 10.0) * 0.80) / 25.0, 1.50));
  const farLeft =
    26.5 * Math.exp(-Math.pow(Math.hypot((x + 86.0) * 0.68, (z + 6.0) * 0.84) / 24.0, 1.55));
  const farRight =
    27.0 * Math.exp(-Math.pow(Math.hypot((x - 86.0) * 0.68, (z - 4.0) * 0.84) / 24.0, 1.55));

  const baseH = Math.max(
    pyramidCore,
    northEastRidge,
    westRidge,
    camp3Shoulder,
    westShoulderPeak,
    eastFlankPeak,
    farLeft,
    farRight
  );
  const dm = Math.min(1.0, baseH / 9.5);
  const h =
    baseH +
    cpuRidged(x * 0.088, z * 0.088, 5) * (5.2 * dm) +
    cpuRidged(x * 0.25, z * 0.25, 3) * (1.8 * dm);
  const skirt = 1.0 - Math.max(0, Math.min(1, (Math.hypot(x * 0.68, z * 0.90) - 70.0) / 32.0));
  return h * skirt - 11.5;
}

// ============================================================================
// 3. SHARED 3D DEPTH-OCCLUDED IMAX QUOTE PLANE BUILDER (REUSED BY MODULE 8)
// ============================================================================

/**
 * Generates a crisp 2048px canvas-textured 3D IMAX quote plane floating behind peaks.
 * @param {{ line1: string, line2?: string, subLine?: string, width: number, height: number, position: number[] }} spec
 * @returns {THREE.Mesh}
 */
export function createImaxQuotePlane(spec) {
  const cv = document.createElement('canvas');
  cv.width = 2048;
  cv.height = 640;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 2048, 640);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(4, 12, 28, 0.78)';
  ctx.shadowBlur = 24;

  const fitText = (txt, y, maxPx, weight, color) => {
    let px = maxPx;
    ctx.font = `${weight} ${px}px Montserrat, Inter, sans-serif`;
    while (ctx.measureText(txt).width > 1900 && px > 36) {
      px -= 6;
      ctx.font = `${weight} ${px}px Montserrat, Inter, sans-serif`;
    }
    ctx.fillStyle = color;
    ctx.fillText(txt, 1024, y);
  };

  fitText(spec.line1, spec.line2 ? 198 : 280, spec.line2 ? 148 : 186, '600', '#ffffff');
  if (spec.line2) fitText(spec.line2, 362, 134, '500', 'rgba(232, 242, 255, 0.94)');
  if (spec.subLine) fitText(spec.subLine, 488, 44, '500', 'rgba(186, 230, 253, 0.88)');

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.0,
    depthTest: true,
    depthWrite: false
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.width, spec.height), mat);
  if (Array.isArray(spec.position)) {
    mesh.position.set(spec.position[0], spec.position[1], spec.position[2]);
  }
  mesh.visible = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return mesh;
}

// ============================================================================
// 4. TSL MATERIALS (SKY DOME, 360° HORIZON, GLACIER SNOWFIELD, TERRAIN & CLOUDS)
// ============================================================================
function createImaxSkyDome(shared) {
  const { uTime, uSunsetStrength, uCobaltStrength, uAuroraGlow, uDarken } = shared;
  const d = normalize(positionLocal);
  const h = clamp(d.y.mul(0.5).add(0.5), 0.0, 1.0);

  const topC = mix(vec3(0.020, 0.063, 0.168), vec3(0.022, 0.068, 0.230), uCobaltStrength);
  const midC = mix(vec3(0.078, 0.200, 0.400), vec3(0.075, 0.220, 0.540), uCobaltStrength);
  const horC = mix(vec3(0.490, 0.604, 0.722), vec3(0.540, 0.690, 0.850), uCobaltStrength);

  let col = mix(horC, midC, smoothstep(0.47, 0.65, h));
  col = mix(col, topC, smoothstep(0.62, 0.90, h));

  // Crisp thin-air horizon atmospheric scatter
  const horArg = d.y.sub(0.015).div(0.075);
  const horBand = exp(horArg.mul(horArg).negate());
  col = mix(col, vec3(0.84, 0.91, 0.98), horBand.mul(0.34).mul(float(1.0).sub(uDarken)));

  // Everest Sunset Peach Alpenglow (+X)
  const sb = d.y.sub(0.055).div(0.105);
  const sunsetBand = exp(sb.mul(sb).negate());
  const rightSide = smoothstep(-0.20, 0.72, d.x);
  col = mix(col, vec3(0.96, 0.68, 0.54), sunsetBand.mul(rightSide).mul(0.66).mul(uSunsetStrength));

  const sb2 = d.y.sub(0.030).div(0.048);
  col = col.add(
    vec3(0.99, 0.86, 0.72)
      .mul(exp(sb2.mul(sb2).negate()))
      .mul(smoothstep(0.05, 0.85, d.x))
      .mul(0.32)
      .mul(uSunsetStrength)
  );

  // High-altitude crisp solar scatter
  const sunDir = normalize(vec3(-0.62, 0.34, 0.70));
  const sunDot = max(float(0.0001), dot(d, sunDir));
  col = col.add(
    vec3(0.96, 0.98, 1.0)
      .mul(pow(sunDot, float(24.0)))
      .mul(0.38)
      .mul(float(1.0).sub(uSunsetStrength.mul(0.5)))
      .mul(float(1.0).sub(uDarken))
  );

  // Twilight Violet & Polar Aurora atmospheric glow
  const vb = d.y.sub(0.045).div(0.085);
  col = mix(col, vec3(0.294, 0.247, 0.455), exp(vb.mul(vb).negate()).mul(0.42).mul(uCobaltStrength));

  const ab = d.y.sub(0.08).div(0.18);
  col = mix(col, vec3(0.09, 0.34, 0.48), exp(ab.mul(ab).negate()).mul(uAuroraGlow).mul(0.55));

  // Cirrus high-altitude cloud wisps
  const skyUv = d.xz.div(abs(d.y).add(0.34));
  const c1 = tslFbm3(skyUv.mul(1.45).add(vec2(uTime.mul(0.018), uTime.mul(-0.008))));
  const c2 = tslFbm3(skyUv.mul(2.85).sub(vec2(uTime.mul(0.025), 0.0)));
  const wisp = smoothstep(0.42, 0.84, c1.mul(0.65).add(c2.mul(0.35)))
    .mul(smoothstep(0.36, 0.64, h))
    .mul(float(1.0).sub(smoothstep(0.72, 0.96, h)));
  const wispCol = mix(vec3(0.824, 0.886, 0.949), vec3(0.96, 0.80, 0.70), rightSide.mul(0.45).mul(uSunsetStrength));
  col = mix(col, wispCol, wisp.mul(0.24));

  // Obsidian deep-space blend
  col = mix(col, vec3(0.018, 0.032, 0.062), uDarken);

  const mat = new THREE.MeshBasicNodeMaterial({
    side: THREE.BackSide,
    depthWrite: false
  });
  mat.colorNode = col;

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(720, 44, 28), mat);
  mesh.renderOrder = -10;
  return mesh;
}

function createHimalayanTerrainMaterial(shared, { sunDirVec, fogHex, snowBias, rockDarkness, warmRimStrength }) {
  const { uSunsetStrength, uCobaltStrength, uAuroraGlow, uDarken } = shared;
  const uSunDir = uniform(sunDirVec.clone().normalize());
  const uFogColor = uniform(new THREE.Color(fogHex));
  const uSnowBias = uniform(snowBias);
  const uRockDark = uniform(rockDarkness);
  const uWarmRim = uniform(warmRimStrength);

  const wp = positionWorld;
  const cavity = attribute('aCavity', 'float');
  const V = normalize(cameraPosition.sub(wp));
  const viewDir = V.negate();
  const distCam = length(cameraPosition.sub(wp));

  // Sharp Alpine Granite Rock vs. Wind-Carved Snow Flutes
  const nBase = tslFbm3(wp.xz.mul(0.14));
  const rockDetail = tslRidged3(wp.xz.mul(0.34).add(vec2(wp.y.mul(0.16), wp.y.mul(-0.12))));
  const cragFine = tslRidged3(wp.xz.mul(0.85).add(vec2(wp.y.mul(0.42), wp.y.mul(0.42))));
  const strata = sin(wp.y.mul(2.15).add(nBase.mul(6.4))).mul(0.5).add(0.5);

  const nOrig = normalize(normalWorld);
  const bumpAmt = float(0.68).sub(clamp(nOrig.y, 0.0, 1.0).mul(0.32));
  const bumpVec = vec3(
    rockDetail.sub(0.5).mul(0.65).add(cragFine.sub(0.5).mul(0.32)),
    0.0,
    strata.sub(0.5).mul(0.52)
  );
  const N = normalize(nOrig.add(bumpVec.mul(bumpAmt)));

  // Deep Himalayan Slate-Granite & 8,400m Yellow Band
  const graniteDark = vec3(0.06, 0.085, 0.135);
  const graniteMid = vec3(0.18, 0.225, 0.305);
  let darkRock = mix(graniteDark, graniteMid, strata.mul(0.55).add(rockDetail.mul(0.45))).mul(uRockDark);
  const yb = wp.y.sub(21.5).div(2.2);
  const yellowBand = exp(yb.mul(yb).negate()).mul(0.26);
  darkRock = mix(darkRock, vec3(0.38, 0.35, 0.31), yellowBand);

  // Slope & Cavity Driven Snow Accumulation
  const slope = clamp(N.y, 0.0, 1.0);
  const snowAccum = slope
    .mul(0.92)
    .add(nBase.sub(0.48).mul(0.28))
    .add(cavity.sub(0.5).mul(0.42))
    .sub(cragFine.mul(0.16))
    .add(smoothstep(14.0, 32.0, wp.y).mul(0.08));
  const snowMask = smoothstep(
    float(0.58).sub(uSnowBias),
    float(0.84).sub(uSnowBias.mul(0.6)),
    snowAccum
  );

  const snowSun = mix(vec3(0.90, 0.94, 1.0), vec3(0.98, 0.88, 0.80), uWarmRim.mul(0.42));
  const snowShadow = vec3(0.17, 0.28, 0.46);
  const ndl = dot(N, uSunDir);
  const diff = smoothstep(-0.14, 0.88, ndl);
  const skyAmbient = mix(vec3(0.12, 0.20, 0.35), vec3(0.38, 0.52, 0.72), clamp(N.y.mul(0.5).add(0.5), 0.0, 1.0));

  const litSnow = mix(snowShadow, snowSun.mul(0.94), diff);
  const litRock = darkRock.mul(skyAmbient.mul(0.82).add(vec3(0.86, 0.90, 0.98).mul(max(ndl, float(0.0))).mul(1.05)));

  let col = mix(litRock, litSnow, snowMask);
  // Crevice Ambient Occlusion
  col = col.mul(mix(float(0.66), float(1.04), clamp(cavity.add(0.18), 0.0, 1.0)));

  // Polar Aurora Snow Reflection
  col = col.add(
    mix(vec3(0.14, 0.60, 0.68), vec3(0.36, 0.80, 0.96), nBase)
      .mul(uAuroraGlow)
      .mul(float(0.18).add(snowMask.mul(0.42)))
      .mul(float(0.45).add(slope.mul(0.55)))
  );

  // Fresnel Alpenglow Rim Light (NaN-safe pow)
  const fresBase = max(float(0.0001), float(1.0).sub(max(dot(N, V), float(0.0))));
  const fres = pow(fresBase, float(3.2));
  const rimCol = mix(
    vec3(0.42, 0.66, 0.94),
    vec3(1.0, 0.68, 0.52),
    uWarmRim.mul(smoothstep(-0.2, 0.8, N.x))
  );
  col = col.add(rimCol.mul(fres).mul(float(0.18).add(snowMask.mul(0.24))));

  // Seamless Glacier Valley Mist & Aerial Perspective Haze
  let aerialFog = mix(uFogColor, vec3(0.44, 0.58, 0.80), uCobaltStrength.mul(0.55));
  aerialFog = mix(aerialFog, vec3(0.92, 0.68, 0.58), smoothstep(-0.15, 0.78, viewDir.x).mul(0.46).mul(uSunsetStrength));
  aerialFog = mix(aerialFog, vec3(0.14, 0.44, 0.58), uAuroraGlow.mul(0.50));

  let glacierMist = mix(
    vec3(0.76, 0.84, 0.94),
    vec3(0.88, 0.78, 0.72),
    smoothstep(-0.1, 0.8, viewDir.x).mul(0.34).mul(uSunsetStrength)
  );
  glacierMist = mix(glacierMist, vec3(0.38, 0.72, 0.86), uAuroraGlow.mul(0.55));

  const lowMist = float(1.0).sub(smoothstep(-2.4, 5.2, wp.y)).mul(0.72);
  const distFog = smoothstep(72.0, 260.0, distCam).mul(0.74);
  col = mix(col, glacierMist, clamp(lowMist, 0.0, 0.78));
  col = mix(col, aerialFog, clamp(distFog, 0.0, 0.82));
  col = mix(col, vec3(0.018, 0.032, 0.062), smoothstep(0.18, 1.0, uDarken));

  const mat = new THREE.MeshBasicNodeMaterial();
  mat.colorNode = col;
  return mat;
}

function buildTerrainMeshFromEval(w, d, segX, segZ, evalFn, mat, worldPos) {
  const geo = new THREE.PlaneGeometry(w, d, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const cavityAttr = new Float32Array(pos.count);

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    const vy = evalFn(vx, vz);
    pos.setY(i, vy);
    const lap =
      (evalFn(vx - 0.85, vz) +
        evalFn(vx + 0.85, vz) +
        evalFn(vx, vz - 0.85) +
        evalFn(vx, vz + 0.85)) *
        0.25 -
      vy;
    cavityAttr[i] = Math.max(0, Math.min(1, 0.5 + lap * 0.32));
  }

  geo.setAttribute('aCavity', new THREE.BufferAttribute(cavityAttr, 1));
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(worldPos);
  mesh.frustumCulled = false;
  mesh.renderOrder = 0;
  return mesh;
}

function createInfiniteHimalayanHorizonRing(shared, { radius, baseY, peakScale, seedOff, hazeWeight, orderVal }) {
  const segU = 144;
  const segV = 12;
  const geo = new THREE.CylinderGeometry(radius, radius * 1.18, 86, segU, segV, true);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const vNorm = (vy + 43.0) / 86.0;
    const p1 = cpuRidged(Math.cos(ang) * 3.2 + seedOff, Math.sin(ang) * 3.2 - seedOff, 4);
    const p2 = cpuRidged(Math.cos(ang) * 7.8 - seedOff * 1.3, Math.sin(ang) * 7.8 + seedOff, 3);
    const peakH = (p1 * 0.68 + p2 * 0.32) * peakScale;
    const newY = baseY - 24.0 + vNorm * (26.0 + peakH);
    const radialPush = 1.0 + (1.0 - vNorm) * 0.24 + (p2 - 0.5) * 0.05 * (1.0 - vNorm);
    pos.setXYZ(i, vx * radialPush, newY, vz * radialPush);
  }
  geo.computeVertexNormals();

  const { uSunsetStrength, uCobaltStrength, uAuroraGlow, uDarken } = shared;
  const uHazeWeight = uniform(hazeWeight);

  const wp = positionWorld;
  const viewDir = normalize(wp.sub(cameraPosition));
  const ridgeTex = tslRidged3(vec2(uv().x.mul(22.0), wp.y.mul(0.09)));
  const snowBand = smoothstep(2.0, 26.0, wp.y).mul(smoothstep(0.24, 0.74, ridgeTex));

  const rockCol = mix(vec3(0.18, 0.27, 0.42), vec3(0.36, 0.48, 0.66), ridgeTex);
  let snowCol = mix(
    vec3(0.88, 0.94, 1.00),
    vec3(0.98, 0.84, 0.72),
    smoothstep(-0.1, 0.85, viewDir.x).mul(0.58).mul(uSunsetStrength)
  );
  snowCol = mix(snowCol, vec3(0.56, 0.88, 0.96), uAuroraGlow.mul(0.50));
  let col = mix(rockCol, snowCol, clamp(snowBand.mul(0.82).add(0.18), 0.0, 1.0));

  let skyHaze = mix(vec3(0.58, 0.70, 0.86), vec3(0.46, 0.62, 0.84), uCobaltStrength);
  skyHaze = mix(skyHaze, vec3(0.92, 0.68, 0.56), smoothstep(-0.18, 0.76, viewDir.x).mul(0.58).mul(uSunsetStrength));
  skyHaze = mix(skyHaze, vec3(0.20, 0.58, 0.74), uAuroraGlow.mul(0.52));

  const lowFog = float(1.0).sub(smoothstep(-6.0, 12.0, wp.y));
  col = mix(col, skyHaze, clamp(uHazeWeight.add(lowFog.mul(0.58)), 0.0, 0.92));

  const baseFade = smoothstep(-10.0, 2.0, wp.y);
  const auroraFade = float(1.0).sub(smoothstep(0.18, 0.88, uAuroraGlow).mul(0.78));
  const spaceFade = float(1.0).sub(smoothstep(0.08, 0.68, uDarken));
  const alpha = baseFade.mul(auroraFade).mul(spaceFade);

  const mat = new THREE.MeshBasicNodeMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false
  });
  mat.colorNode = col;
  mat.opacityNode = alpha;

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = orderVal;
  return mesh;
}

function createInfiniteGlacierSnowfield(shared) {
  const geo = new THREE.PlaneGeometry(1400, 1400, 80, 80);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i);
    pos.setY(i, (cpuNoise(vx * 0.014, vz * 0.014) - 0.5) * 0.75);
  }
  geo.computeVertexNormals();

  const { uTime, uSunsetStrength, uCobaltStrength, uAuroraGlow, uDarken } = shared;
  const wp = positionWorld;
  const wz = wp.xz;
  const viewDir = normalize(wp.sub(cameraPosition));
  const vRadial = clamp(length(positionLocal.xz).div(700.0), 0.0, 1.0);

  const basin = tslFbm3(wz.mul(0.016));
  const snowWaves = tslRidged3(wz.mul(vec2(0.11, 0.20)).add(vec2(basin.mul(2.1), basin.mul(-1.4))));
  const crevMacro = tslRidged3(wz.mul(0.048).add(vec2(basin.mul(2.3), basin.mul(-1.6))));
  const crevFine = tslRidged3(wz.mul(0.13).add(vec2(wz.y.mul(0.028), wz.x.mul(-0.022))));
  const detailFade = float(1.0).sub(smoothstep(0.14, 0.62, vRadial));

  const iceBase = clamp(crevMacro.mul(0.60).add(crevFine.mul(0.40).mul(detailFade)), 0.0001, 1.0);
  const iceStreak = pow(iceBase, float(2.5));

  const waveDX = tslRidged3(
    wz.add(vec2(1.6, 0.0)).mul(vec2(0.11, 0.20)).add(vec2(basin.mul(2.1), basin.mul(-1.4)))
  ).sub(snowWaves);
  const diff = clamp(
    float(0.56).add(waveDX.mul(1.55).mul(detailFade)).add(snowWaves.sub(0.45).mul(0.44)),
    0.0,
    1.0
  );

  const snowShadow = mix(vec3(0.46, 0.64, 0.88), vec3(0.36, 0.55, 0.82), uCobaltStrength);
  let snowLit = mix(vec3(0.96, 0.99, 1.00), vec3(0.92, 0.96, 1.00), uCobaltStrength);
  const sunSide = smoothstep(-0.15, 0.82, viewDir.x).mul(uSunsetStrength);
  snowLit = mix(snowLit, vec3(0.99, 0.90, 0.84), sunSide.mul(0.36));

  const snowCol = mix(snowShadow, snowLit, diff);
  const glacierIce = mix(vec3(0.24, 0.50, 0.82), vec3(0.56, 0.82, 0.98), diff.mul(0.60).add(0.30));
  let col = mix(snowCol, glacierIce, iceStreak.mul(0.62));

  // Smooth crystalline snow sheen
  const sheenNoise = max(float(0.0001), tslVNoise(wz.mul(0.52).add(vec2(0.3, -0.4))));
  const sheen = pow(sheenNoise, float(5.0)).mul(diff).mul(detailFade);
  col = col.add(vec3(0.94, 0.98, 1.0).mul(sheen).mul(0.32));

  const spindrift = tslFbm3(wz.mul(0.024).add(vec2(uTime.mul(0.022), uTime.mul(-0.009))));
  const driftCol = mix(vec3(0.94, 0.97, 1.0), vec3(0.98, 0.89, 0.82), sunSide.mul(0.35));
  col = mix(col, driftCol, smoothstep(0.54, 0.88, spindrift).mul(0.22));

  col = col.add(
    mix(vec3(0.14, 0.58, 0.68), vec3(0.36, 0.80, 0.96), snowWaves)
      .mul(uAuroraGlow)
      .mul(float(0.28).add(diff.mul(0.34)))
  );

  let horCol = mix(vec3(0.72, 0.82, 0.93), vec3(0.54, 0.68, 0.86), uCobaltStrength);
  horCol = mix(horCol, vec3(0.93, 0.76, 0.68), sunSide.mul(0.44));
  horCol = mix(horCol, vec3(0.20, 0.56, 0.72), uAuroraGlow.mul(0.52));
  col = mix(col, horCol, smoothstep(0.24, 0.84, vRadial));
  col = mix(col, vec3(0.018, 0.032, 0.062), smoothstep(0.28, 1.0, uDarken));

  const alpha = float(1.0)
    .sub(smoothstep(0.74, 1.0, vRadial))
    .mul(float(1.0).sub(smoothstep(0.22, 0.88, uDarken)));

  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthTest: true,
    depthWrite: false
  });
  mat.colorNode = col;
  mat.opacityNode = alpha;

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, -2.0, -50);
  mesh.frustumCulled = false;
  mesh.renderOrder = 1;
  return mesh;
}

/**
 * TSL Volumetric Alpine Cloud Plane — ZERO Rectangular Curtain Artifacts on All GPUs!
 * Uses squared radial + rectangular UV margin falloff so alpha reaches 0.0 strictly inside the quad.
 */
function createZeroEdgeTslCloudPlane(sharedTime, { w, h, op, tint, seed }) {
  const uOpacity = uniform(op);
  const uColor = uniform(new THREE.Color(tint));
  const uSeed = uniform(seed);

  const pUv = uv();
  const centered = pUv.sub(vec2(0.5, 0.5)).mul(vec2(1.0, 1.15));

  // Ascending smoothstep + 1.0 - ... (guaranteed zero hard edges on mobile Android & WebGPU)
  const radial = float(1.0).sub(smoothstep(0.05, 0.44, length(centered)));
  const edgeX = smoothstep(0.04, 0.22, pUv.x).mul(float(1.0).sub(smoothstep(0.78, 0.96, pUv.x)));
  const edgeY = smoothstep(0.04, 0.22, pUv.y).mul(float(1.0).sub(smoothstep(0.78, 0.96, pUv.y)));
  const softEnvelope = radial.mul(radial).mul(edgeX).mul(edgeY);

  const n = tslFbm3(
    pUv.mul(3.6).add(vec2(sharedTime.mul(0.07).add(uSeed.mul(3.1)), sharedTime.mul(-0.022).add(uSeed)))
  );
  const cloudDensity = smoothstep(0.26, 0.78, n);
  const alpha = softEnvelope.mul(cloudDensity).mul(uOpacity);

  const mat = new THREE.MeshBasicNodeMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  mat.colorNode = uColor;
  mat.opacityNode = alpha;

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  return mesh;
}

// ============================================================================
// 5. WEBGPU-SAFE VOLUMETRIC SUMMIT SNOW PLUME & INSTANCED ALPINE SNOWFALL
// ============================================================================

/**
 * Layered volumetric billboard sprite plume whipping off Everest 8,848.86m crest.
 * Avoids WebGPU 1px gl_PointSize cap and renders wispy atmospheric volume.
 */
function createVolumetricSummitPlume(glowTex) {
  const group = new THREE.Group();
  const summitWorldY = evalEverestNorthFaceHeight(-3.5, 0.0) - 1.5;
  const count = 110;
  const puffs = [];

  for (let i = 0; i < count; i++) {
    const mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xeef6ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    const sp = new THREE.Sprite(mat);
    group.add(sp);
    puffs.push({
      sprite: sp,
      mat,
      baseX: -3.5 + (Math.random() - 0.5) * 1.4,
      baseY: summitWorldY - 0.3 + Math.random() * 0.9,
      baseZ: -72.0 + (Math.random() - 0.5) * 1.6,
      phase: Math.random(),
      spreadSeed: Math.random() - 0.5,
      speed: 0.16 + Math.random() * 0.12
    });
  }

  function update(t, visible) {
    group.visible = visible;
    if (!visible) return;
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const life = (pf.phase + t * pf.speed) % 1.0;
      const spread = 0.8 + life * life * 11.2;
      pf.sprite.position.set(
        pf.baseX + life * 43.0 + Math.sin(life * 7.0 + pf.spreadSeed * 6.28) * 1.2,
        pf.baseY + life * 4.0 + Math.sin(life * Math.PI) * 2.1 + pf.spreadSeed * spread * 0.42,
        pf.baseZ + pf.spreadSeed * spread * 0.80
      );
      const sz = 1.6 + life * 6.4;
      pf.sprite.scale.set(sz * 1.35, sz * 0.85, 1);
      const fadeIn = Math.min(1, life / 0.14);
      const fadeOut = 1.0 - Math.max(0, (life - 0.42) / 0.58);
      pf.mat.opacity = fadeIn * fadeOut * 0.24;
    }
  }

  return { group, update };
}

/**
 * Single-draw-call WebGPU InstancedMesh Alpine Snowflakes (True 3D Perspective Scale).
 */
function createInstancedAlpineSnow(count) {
  const geo = new THREE.OctahedronGeometry(0.068, 0);
  const mat = new THREE.MeshBasicMaterial({
    color: 0xe6f3ff,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;

  const basePos = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    basePos[i * 3] = (Math.random() - 0.5) * 68;
    basePos[i * 3 + 1] = (Math.random() - 0.5) * 34;
    basePos[i * 3 + 2] = (Math.random() - 0.5) * 68;
    seeds[i] = Math.random();
  }

  const dummy = new THREE.Object3D();
  const wrap = (val, span) => ((((val % span) + span) % span) - span * 0.5);

  function update(t, camPos, opacity) {
    mesh.visible = opacity > 0.02;
    if (!mesh.visible) return;
    mat.opacity = opacity * 0.72;

    const cx = camPos ? camPos.x : 0;
    const cy = camPos ? camPos.y : 16;
    const cz = camPos ? camPos.z : 90;

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const px = basePos[i * 3] - t * (5.8 + s * 7.8);
      const py = basePos[i * 3 + 1] - t * (1.7 + s * 2.4);
      const pz = basePos[i * 3 + 2] + t * (9.2 + s * 10.5);

      const rx = wrap(px - cx + 34.0, 68.0);
      const ry = wrap(py - cy + 17.0, 34.0);
      const rz = wrap(pz - cz + 34.0, 68.0);

      const distSq = rx * rx + ry * ry + rz * rz;
      // Hide flakes closer than 2.4 units from camera lens so nothing pops into the glass
      const nearHide = distSq < 5.76 ? 0.0 : 0.65 + s * 0.95;

      dummy.position.set(cx + rx, cy + ry, cz + rz);
      dummy.rotation.set(t * (1.2 + s), t * (0.9 + s), 0);
      dummy.scale.setScalar(nearHide);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  return { mesh, update };
}

// ============================================================================
// 6. EVEREST WORLD FACTORY
// ============================================================================

/**
 * Builds the complete WebGPU Ultra Everest world and adds it to the scene.
 * @param {{ scene: THREE.Scene, glowTex: THREE.Texture, state: ReturnType<import('../config.js').createInitialState> }} params
 */
export function createEverestWorld({ scene, glowTex, state }) {
  const profile = state.ultra ? QUALITY_PROFILES.ultra : QUALITY_PROFILES.high;
  const himalayaGroup = new THREE.Group();
  scene.add(himalayaGroup);

  // Shared Atmosphere Uniforms (1 write updates Sky + Horizon + Glacier + All 3 Mountain Meshes!)
  const shared = {
    uTime: uniform(0.0),
    uSunsetStrength: uniform(1.0),
    uCobaltStrength: uniform(0.0),
    uAuroraGlow: uniform(0.0),
    uDarken: uniform(0.0)
  };

  // 1. TSL Stratospheric Sky Dome
  const skyDome = createImaxSkyDome(shared);
  himalayaGroup.add(skyDome);

  // 2. 360° Two-Tier Distant Himalayan Horizon Rings
  const horizonRingOuter = createInfiniteHimalayanHorizonRing(shared, {
    radius: 375,
    baseY: -2.0,
    peakScale: 46.0,
    seedOff: 5.3,
    hazeWeight: 0.65,
    orderVal: -3
  });
  himalayaGroup.add(horizonRingOuter);

  const horizonRingInner = createInfiniteHimalayanHorizonRing(shared, {
    radius: 235,
    baseY: -6.0,
    peakScale: 34.0,
    seedOff: 1.7,
    hazeWeight: 0.36,
    orderVal: -2
  });
  himalayaGroup.add(horizonRingInner);

  // 3. World-Locked Bright Everest Glacier Snowfield
  const glacierSnowMesh = createInfiniteGlacierSnowfield(shared);
  himalayaGroup.add(glacierSnowMesh);

  // 4. Three Sculpted Hero Mountain Massifs (200x156 WebGPU Ultra Mesh Density)
  const segX = profile.terrainSegmentsX;
  const segZ = profile.terrainSegmentsZ;

  const ridgeMesh = buildTerrainMeshFromEval(
    260,
    176,
    segX,
    segZ,
    evalKnifeEdgeSunsetHeight,
    createHimalayanTerrainMaterial(shared, {
      sunDirVec: new THREE.Vector3(0.64, 0.44, -0.62),
      fogHex: 0x6c84a2,
      snowBias: -0.05,
      rockDarkness: 0.92,
      warmRimStrength: 0.95
    }),
    new THREE.Vector3(0, -1.5, 65)
  );
  himalayaGroup.add(ridgeMesh);

  const panoramaMesh = buildTerrainMeshFromEval(
    284,
    180,
    segX,
    segZ,
    evalPanoramicTwilightHeight,
    createHimalayanTerrainMaterial(shared, {
      sunDirVec: new THREE.Vector3(-0.62, 0.54, 0.56),
      fogHex: 0x4c6e9c,
      snowBias: 0.02,
      rockDarkness: 0.88,
      warmRimStrength: 0.22
    }),
    new THREE.Vector3(0, -1.5, -6)
  );
  himalayaGroup.add(panoramaMesh);

  const everestMesh = buildTerrainMeshFromEval(
    272,
    186,
    segX,
    segZ,
    evalEverestNorthFaceHeight,
    createHimalayanTerrainMaterial(shared, {
      sunDirVec: new THREE.Vector3(-0.66, 0.52, 0.54),
      fogHex: 0x5576a0,
      snowBias: -0.08,
      rockDarkness: 0.96,
      warmRimStrength: 0.14
    }),
    new THREE.Vector3(0, -1.5, -72)
  );
  himalayaGroup.add(everestMesh);

  // 5. 3D Depth-Occluded IMAX Quote Planes (Synced with YEAR_SYNC)
  const ridgeTextMesh = createImaxQuotePlane(IMAX_QUOTES.ridge);
  himalayaGroup.add(ridgeTextMesh);

  const panoramaTextMesh = createImaxQuotePlane(IMAX_QUOTES.panorama);
  himalayaGroup.add(panoramaTextMesh);

  const inCloudTextMesh = createImaxQuotePlane(IMAX_QUOTES.everest);
  himalayaGroup.add(inCloudTextMesh);

  // 6. Zero-Edge TSL Volumetric Alpine Clouds
  const cloudPlanes = [];
  const cloudSpecs = [
    { x: -12, y:  6.2, z:  72, w: 48, h: 22, op: 0.56, tint: 0xdce6f2, seed: 0.4 },
    { x:  14, y:  5.2, z:  69, w: 50, h: 24, op: 0.52, tint: 0xe8d8dc, seed: 0.9 },
    { x:   0, y:  8.5, z:  56, w: 66, h: 22, op: 0.50, tint: 0xe2eaf2, seed: 1.5 },
    { x:   2, y: 19.5, z:  38, w: 66, h: 32, op: 0.48, tint: 0xd0e0f2, seed: 2.1 },
    { x: -16, y:  2.2, z:  14, w: 56, h: 26, op: 0.58, tint: 0xc8daf0, seed: 2.8 },
    { x:  16, y:  2.8, z:  12, w: 58, h: 28, op: 0.56, tint: 0xbcd0e8, seed: 3.3 },
    { x:  -2, y: 22.0, z: -34, w: 68, h: 32, op: 0.48, tint: 0xd4e4f6, seed: 5.1 },
    { x: -16, y:  3.2, z: -55, w: 46, h: 28, op: 0.52, tint: 0xd0e0f2, seed: 5.8 },
    { x:  21, y:  4.5, z: -58, w: 48, h: 28, op: 0.46, tint: 0xc4d6ea, seed: 7.1 },
    { x:  -2, y: 29.0, z: -96, w: 64, h: 30, op: 0.38, tint: 0xaadcee, seed: 8.4 }
  ];
  for (let c = 0; c < cloudSpecs.length; c++) {
    const cs = cloudSpecs[c];
    const cp = createZeroEdgeTslCloudPlane(shared.uTime, cs);
    cp.position.set(cs.x, cs.y, cs.z);
    himalayaGroup.add(cp);
    cloudPlanes.push(cp);
  }

  // 7. WebGPU-Safe Summit Jet-Stream Plume & Instanced Alpine Snowflakes
  const summitPlume = createVolumetricSummitPlume(glowTex);
  himalayaGroup.add(summitPlume.group);

  const alpineSnow = createInstancedAlpineSnow(state.ultra ? 520 : 280);
  himalayaGroup.add(alpineSnow.mesh);

  // --------------------------------------------------------------------------
  // 6A. Responsive Scaling & Per-Frame Update Controllers
  // --------------------------------------------------------------------------
  function syncResponsiveScale(aspect) {
    const textScale = aspect < 0.95 ? Math.max(0.56, Math.min(0.92, aspect * 1.12)) : 1.0;
    ridgeTextMesh.scale.setScalar(textScale);
    panoramaTextMesh.scale.setScalar(textScale);
    inCloudTextMesh.scale.setScalar(textScale);
  }

  function updateIdle({ t, cameraPos }) {
    himalayaGroup.visible = true;
    shared.uTime.value = t;
    shared.uSunsetStrength.value = 1.0;
    shared.uCobaltStrength.value = 0.0;
    shared.uAuroraGlow.value = 0.0;
    shared.uDarken.value = 0.0;

    skyDome.position.copy(cameraPos);
    horizonRingInner.visible = true;
    horizonRingInner.position.set(cameraPos.x, 0, cameraPos.z);
    horizonRingOuter.visible = true;
    horizonRingOuter.position.set(cameraPos.x, 0, cameraPos.z);
    glacierSnowMesh.visible = true;

    ridgeMesh.visible = true;
    panoramaMesh.visible = true;
    everestMesh.visible = true;

    ridgeTextMesh.visible = false;
    panoramaTextMesh.visible = false;
    inCloudTextMesh.visible = false;

    for (let i = 0; i < cloudPlanes.length; i++) {
      cloudPlanes[i].visible = true;
      cloudPlanes[i].lookAt(cameraPos.x * 0.35, cloudPlanes[i].position.y, cameraPos.z);
    }

    summitPlume.update(t, true);
    alpineSnow.update(t, cameraPos, 0.45);
  }

  function updateCinema({ t, p, cameraPos, sunsetStr, cobaltStr, auroraEnv, darkFactor }) {
    himalayaGroup.visible = true;
    shared.uTime.value = t;
    shared.uSunsetStrength.value = sunsetStr;
    shared.uCobaltStrength.value = cobaltStr;
    shared.uAuroraGlow.value = auroraEnv;
    shared.uDarken.value = darkFactor;

    skyDome.position.copy(cameraPos);

    const showMountains = p < 0.74;
    const showHorizon = showMountains && darkFactor < 0.75;

    horizonRingInner.visible = showHorizon;
    horizonRingInner.position.set(cameraPos.x, 0, cameraPos.z);
    horizonRingOuter.visible = showHorizon;
    horizonRingOuter.position.set(cameraPos.x, 0, cameraPos.z);

    glacierSnowMesh.visible = showMountains;
    ridgeMesh.visible = p < 0.44;
    panoramaMesh.visible = p > 0.06 && p < 0.68;
    everestMesh.visible = showMountains;

    const showClouds = p < 0.76;
    for (let i = 0; i < cloudPlanes.length; i++) {
      cloudPlanes[i].visible = showClouds;
      if (showClouds) {
        cloudPlanes[i].lookAt(cameraPos.x * 0.35, cloudPlanes[i].position.y, cameraPos.z);
      }
    }

    summitPlume.update(t, showMountains);

    const paraFade = 1.0 - Math.max(0, Math.min(1, (p - 0.66) / 0.08));
    alpineSnow.update(t, cameraPos, paraFade);

    // Director-paced 3D Typography Cues (zero overlap, zero clipping)
    const rtF =
      Math.max(0, Math.min(1, (p - 0.095) / 0.028)) *
      (1.0 - Math.max(0, Math.min(1, (p - 0.140) / 0.025)));
    ridgeTextMesh.material.opacity = 0.94 * rtF;
    ridgeTextMesh.visible = rtF > 0.02;

    const ptF =
      Math.max(0, Math.min(1, (p - 0.425) / 0.022)) *
      (1.0 - Math.max(0, Math.min(1, (p - 0.468) / 0.024)));
    panoramaTextMesh.material.opacity = 0.94 * ptF;
    panoramaTextMesh.visible = ptF > 0.02;

    const etF =
      Math.max(0, Math.min(1, (p - 0.492) / 0.026)) *
      (1.0 - Math.max(0, Math.min(1, (p - 0.558) / 0.026)));
    inCloudTextMesh.material.opacity = 0.94 * etF;
    inCloudTextMesh.visible = etF > 0.02;
  }

  function dispose() {
    try {
      himalayaGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      });
    } catch (_) {}
  }

  return {
    himalayaGroup,
    syncResponsiveScale,
    updateIdle,
    updateCinema,
    dispose
  };
}
