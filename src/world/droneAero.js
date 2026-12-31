/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/droneAero.js (Module 6 of 10 — Pure 1,550 nm Photonic
 *           Return Beam Comet & 5-Layer Atmospheric TSL Volumetric Physics)
 * Build   : BUILD 20:43 (?v=20261230-1600 — ECO-Only Fast Path: Disables 7-Step
 *           Raymarching in ECO, Trims Sparks/Trails & Marks beamPointLight ecoOptional;
 *           HIGH & ULTRA PC Remain 100% Untouched!)
 * Purpose : Renders the unbroken 29.25° Grazing 1,550 nm Optical Return Beam
 *           Comet with physically coherent atmospheric reactions at each layer:
 *             • Orbital Stage 5 & Layer 1 — EXOSPHERE (500 km):
 *                 Razor-sharp vacuum cyan-white 1,550 nm photonic lance
 *                 (minimal plasma heat in near-vacuum space)
 *             • Layer 2 — THERMOSPHERE (240 km):
 *                 Ionized emerald-cyan aurora resonance hugging the beam shaft
 *             • Layer 3 — MESOSPHERE (72 km):
 *                 TRUE METEORIC FRICTION IGNITION! WebGPU TSL 3D Raymarched
 *                 Volumetric Real-Fire Plasma (1,800°C amber-gold-crimson wake)
 *                 plus incandescent shock bow & ionized sparks
 *             • Layer 4 — STRATOSPHERE (28 km):
 *                 Smooth thermal cooling back into a sleek sapphire-cyan optical
 *                 lance above Mount Everest's peaks & Ozone band
 *             • Layer 5 — TROPOSPHERE (8.8 km):
 *                 Delicate parting cloud-deck mist trail surging with crystalline
 *                 brilliance straight into the Brilliant-Cut Diamond Heart!
 *           100% API-compatible with main.js, cameraDirector.js, everestWorld.js
 *           & spaceDataCenter.js, and 100% WebGPU/Mobile safe (scale 0.0001).
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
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
  abs,
  sin,
  cos,
  fract,
  normalize,
  smoothstep,
  clamp,
  pow,
  exp,
  max,
  min,
  length,
  step
} from 'three/tsl';

// Unified Master Sun Vector (+0.76, +0.27, -0.34) locked across all modules
const MASTER_SUN_VEC = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

// WGSL-Safe Descending Smoothstep (strictly enforces edge0 < edge1)
const revSmoothstep = (low, high, x) => float(1.0).sub(smoothstep(low, high, x));

// ============================================================================
// 1. DETERMINISTIC NOISE & PROCEDURAL ENVIRONMENT / GLOW / VAPOR TEXTURES
// ============================================================================
function photonHash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function photonNoise2D(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const a = photonHash2D(ix, iy);
  const b = photonHash2D(ix + 1, iy);
  const c = photonHash2D(ix, iy + 1);
  const d = photonHash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy * (1.0 - ux) + (d - b) * ux * uy;
}

function photonFbm2D(xIn, yIn, octaves = 4) {
  let x = xIn;
  let y = yIn;
  let val = 0.0;
  let amp = 0.52;
  for (let i = 0; i < octaves; i++) {
    val += photonNoise2D(x, y) * amp;
    const nx = x * 1.92 - y * 0.72 + 4.3;
    const ny = x * 0.72 + y * 1.92 + 7.1;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return val;
}

function clamp01(x) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(x) ? x : 0.0));
}

function smoother01(x) {
  const c = clamp01(x);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
}

/**
 * Generates an HDR-style equirectangular Himalayan + Orbital reflection map
 * aligned mathematically to MASTER_SUN_VEC (+0.76, +0.27, -0.34) so OGS
 * telescope mirrors, MLI gold foil, and Diamond Heart reflections stay unified.
 */
export function createHimalayanEnvMap() {
  const w = 1024;
  const h = 512;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');

  // Upper hemisphere: deep zenith sky -> bright alpine horizon
  // Lower hemisphere: luminous sunlit snowfield / Earthshine bounce (prevents pitch-black undersides)
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0.00, '#061128');
  bg.addColorStop(0.24, '#1b3d72');
  bg.addColorStop(0.44, '#6d95c2');
  bg.addColorStop(0.51, '#c8ddf2');
  bg.addColorStop(0.62, '#a7c3df');
  bg.addColorStop(0.80, '#85a6ca');
  bg.addColorStop(1.00, '#6a8cb5');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const sunLon = Math.atan2(MASTER_SUN_VEC.z, MASTER_SUN_VEC.x);
  const sunLat = Math.asin(Math.max(-1, Math.min(1, MASTER_SUN_VEC.y)));
  const sunU = (((0.5 + sunLon / (Math.PI * 2.0)) % 1.0) + 1.0) % 1.0;
  const sunV = 0.5 - sunLat / Math.PI;
  const sunPx = sunU * w;
  const sunPy = sunV * h;

  const drawSunAt = (cx, cy) => {
    const outerGlow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 240);
    outerGlow.addColorStop(0.00, 'rgba(255, 246, 232, 0.98)');
    outerGlow.addColorStop(0.14, 'rgba(255, 212, 168, 0.85)');
    outerGlow.addColorStop(0.42, 'rgba(242, 168, 122, 0.42)');
    outerGlow.addColorStop(1.00, 'rgba(30, 62, 114, 0.0)');
    ctx.fillStyle = outerGlow;
    ctx.fillRect(0, 0, w, h);
  };
  drawSunAt(sunPx, sunPy);
  if (sunPx < 250) drawSunAt(sunPx + w, sunPy);
  if (sunPx > w - 250) drawSunAt(sunPx - w, sunPy);

  const oppPx = ((sunU + 0.5) % 1.0) * w;
  const oppGlow = ctx.createRadialGradient(oppPx, h * 0.44, 16, oppPx, h * 0.44, 280);
  oppGlow.addColorStop(0.0, 'rgba(164, 206, 248, 0.44)');
  oppGlow.addColorStop(1.0, 'rgba(24, 55, 104, 0.0)');
  ctx.fillStyle = oppGlow;
  ctx.fillRect(0, 0, w, h);

  // Strong upward alpine snow-albedo bounce light illuminating dish undersides & steel catwalks
  const snowBounce = ctx.createLinearGradient(0, h * 0.52, 0, h);
  snowBounce.addColorStop(0.0, 'rgba(222, 238, 255, 0.62)');
  snowBounce.addColorStop(0.45, 'rgba(176, 208, 238, 0.44)');
  snowBounce.addColorStop(1.0, 'rgba(128, 164, 204, 0.28)');
  ctx.fillStyle = snowBounce;
  ctx.fillRect(0, h * 0.52, w, h * 0.48);

  const tex = new THREE.CanvasTexture(cv);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSoftGlowTex() {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.24, 'rgba(255, 255, 255, 0.65)');
  g.addColorStop(0.58, 'rgba(255, 255, 255, 0.16)');
  g.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAnamorphicLensFlareTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 128);

  // Razor-thin IMAX anamorphic horizontal optical streak
  const hGrad = ctx.createLinearGradient(0, 64, 256, 64);
  hGrad.addColorStop(0.00, 'rgba(56, 189, 248, 0.0)');
  hGrad.addColorStop(0.24, 'rgba(125, 211, 252, 0.22)');
  hGrad.addColorStop(0.46, 'rgba(224, 248, 255, 0.88)');
  hGrad.addColorStop(0.50, 'rgba(255, 255, 255, 1.0)');
  hGrad.addColorStop(0.54, 'rgba(224, 248, 255, 0.88)');
  hGrad.addColorStop(0.76, 'rgba(125, 211, 252, 0.22)');
  hGrad.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.ellipse(128, 64, 122, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Compact central optical focus
  const cGrad = ctx.createRadialGradient(128, 64, 1, 128, 64, 38);
  cGrad.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  cGrad.addColorStop(0.28, 'rgba(186, 230, 253, 0.62)');
  cGrad.addColorStop(0.68, 'rgba(56, 189, 248, 0.12)');
  cGrad.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = cGrad;
  ctx.fillRect(0, 0, 256, 128);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createTurbulentVaporWispTex(seedVal = 1.7) {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let py = 0; py < size; py++) {
    const ny = (py / (size - 1)) * 2.0 - 1.0;
    for (let px = 0; px < size; px++) {
      const nx = (px / (size - 1)) * 2.0 - 1.0;
      const wx = photonFbm2D(nx * 2.6 + seedVal * 3.1, ny * 2.5 - seedVal * 2.3, 3) - 0.5;
      const wy = photonFbm2D(nx * 2.6 - seedVal * 1.7 + 4.8, ny * 2.5 + seedVal * 3.9, 3) - 0.5;
      const qx = nx + wx * 0.65;
      const qy = ny + wy * 0.62;
      const rad = Math.hypot(qx / 0.78, qy);
      const baseMask = Math.max(0.0, 1.0 - Math.pow(rad, 1.5));
      const fbm1 = photonFbm2D(qx * 3.4 + seedVal * 5.7, qy * 3.2 - seedVal * 2.9, 4);

      const rawR = Math.hypot(nx, ny);
      const edgeT = Math.max(0.0, Math.min(1.0, (0.94 - rawR) / 0.46));
      const edgeSafe = edgeT * edgeT * (3.0 - 2.0 * edgeT);
      const dens =
        Math.max(0.0, Math.min(1.0, (baseMask * (0.45 + fbm1 * 0.72) - 0.20) / 0.72)) * edgeSafe;

    // Rigid torus phase rings disabled so the 1,550 nm photonic head stays pure silky plasma
    for (let r = 0; r < phaseRings.length; r++) {
      const pr = phaseRings[r];
      pr.mesh.visible = false;
      pr.mat.opacity = 0.0;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFallbackBeamTailTex() {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.18, 'rgba(186, 230, 253, 0.88)');
  g.addColorStop(0.52, 'rgba(56, 189, 248, 0.42)');
  g.addColorStop(0.84, 'rgba(16, 185, 129, 0.14)');
  g.addColorStop(1.00, 'rgba(16, 185, 129, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 2. WEBGPU TSL 3D RAYMARCHED VOLUMETRIC PHOTONIC & MESOSPHERIC REAL-FIRE WAKE
//    • Exosphere / Stratosphere / Troposphere (uFireMix = 0): Razor-sleek
//      1,550 nm Optical Laser Lance (never blocks Clear Optical Glass Titles!)
//    • Thermosphere (uAuroraMix = 1): Shimmering Emerald-Cyan Aurora Wake
//    • Mesosphere (uFireMix = 1): Blazing 1,800°C Ionized Plasma Real-Fire!
// ============================================================================
function tslVolumetricGyroid3D(p) {
  const g1 = dot(sin(p), cos(vec3(p.y, p.z, p.x)));
  const p2 = p
    .mul(2.06)
    .add(vec3(g1.mul(0.84), g1.mul(-0.66), g1.mul(0.76)));
  const g2 = dot(sin(p2), cos(vec3(p2.y, p2.z, p2.x)));
  return clamp(g1.mul(0.56).add(g2.mul(0.44)).mul(0.35).add(0.5), 0.0, 1.0);
}

function createTslPhotonicCometWakeMaterial({
  uTime,
  uPower,
  uFireMix,
  uAuroraMix,
  uOzoneMix,
  uCamLocal,
  isMobile = false
}) {
  if (isMobile) return { mat: null, isTsl: false };
  try {
    // Bounding box in local space: Head at z = +1.35, sweeping aft to z = -11.65
    const boxMin = vec3(-1.80, -1.80, -11.65);
    const boxMax = vec3( 1.80,  1.80,   1.35);

    const ro = uCamLocal;
    const rayVec = positionLocal.sub(ro);
    const tEnd = max(float(0.001), length(rayVec));
    const rd = rayVec.div(tEnd);

    const safeInv = (c) => {
      const sgn = step(float(0.0), c).mul(2.0).sub(1.0);
      return float(1.0).div(sgn.mul(max(abs(c), float(0.0001))));
    };
    const invRd = vec3(safeInv(rd.x), safeInv(rd.y), safeInv(rd.z));

    const t0 = boxMin.sub(ro).mul(invRd);
    const t1 = boxMax.sub(ro).mul(invRd);
    const tSmall = min(t0, t1);
    const tNear = max(max(tSmall.x, tSmall.y), tSmall.z);
    const tStart = max(float(0.0), tNear);
    const marchLen = max(float(0.0001), tEnd.sub(tStart));

    // 7 smooth dithered volumetric steps -> 60–120 FPS on Desktop & Apple Silicon
    const STEPS = 7;
    const ds = marchLen.div(float(STEPS));

    const dither = fract(
      sin(dot(positionLocal.xy.add(vec2(positionLocal.z, uTime.mul(0.15))), vec2(12.9898, 78.233))).mul(
        43758.5453
      )
    );

    const cOptWhite = vec3(1.66, 1.80, 1.96);
    const cOptCyan = vec3(0.20, 0.84, 1.52);
    const cOptDeep = vec3(0.05, 0.34, 1.08);
    const cEmerald = vec3(0.16, 1.28, 0.94);
    const cOzoneBlue = vec3(0.22, 0.62, 1.56);

    const cFireGold = vec3(1.86, 1.52, 0.94);
    const cFireAmber = vec3(1.48, 0.58, 0.06);
    const cFireCrimson = vec3(1.08, 0.14, 0.02);

    let accCol = vec3(0.0, 0.0, 0.0);
    let trans = float(1.0);

    for (let i = 0; i < STEPS; i++) {
      const frac = float(i).add(float(0.24).add(dither.mul(0.52))).div(float(STEPS));
      const p = ro.add(rd.mul(tStart.add(marchLen.mul(frac))));

      const zBehind = float(1.10).sub(p.z);
      const s = clamp(zBehind.div(12.0), 0.0, 1.25);
      const sSafe = max(float(0.0001), min(s, float(1.0)));

      const headMask = smoothstep(-0.28, 0.34, zBehind);
      const tailFade = revSmoothstep(0.28, 1.0, s);
      const boxSafe = revSmoothstep(1.36, 1.76, abs(p.x))
        .mul(revSmoothstep(1.36, 1.76, abs(p.y)))
        .mul(smoothstep(-11.4, -9.2, p.z));

      // Sleek focused 1,550 nm beam in vacuum/Stratosphere/Troposphere; expands into blazing plume in Mesosphere!
      const radMax = float(0.16)
        .add(pow(sSafe, float(0.74)).mul(mix(float(0.40), float(1.32), uFireMix)));

      const flowP = vec3(
        p.x.mul(3.1),
        p.y.mul(3.1),
        p.z.mul(1.22).add(uTime.mul(29.0))
      );
      const turb = tslVolumetricGyroid3D(flowP);
      const filaments = pow(max(float(0.0001), turb), float(1.34));

      // High-frequency 1,550 nm optical data burst wave packets
      const dataPulse = pow(
        max(float(0.0001), cos(sSafe.mul(26.0).sub(uTime.mul(17.5))).mul(0.5).add(0.5)),
        float(4.0)
      );

      const warpAmp = mix(float(0.09), float(0.48), uFireMix).mul(float(0.20).add(sSafe));
      const rNorm = length(vec2(p.x, p.y)).div(radMax).add(turb.sub(0.5).mul(warpAmp));

      const corePin = exp(rNorm.mul(rNorm).mul(-4.2)).mul(exp(sSafe.mul(-2.15)));
      const plasmaCurls = revSmoothstep(0.18, 1.12, rNorm)
        .mul(smoothstep(0.20, 0.85, filaments))
        .mul(mix(float(0.44), float(1.08), uFireMix));

      const stepDens = max(
        float(0.0),
        corePin
          .mul(1.52)
          .add(plasmaCurls.mul(0.82))
          .add(corePin.mul(dataPulse).mul(0.60))
          .mul(headMask)
          .mul(tailFade)
          .mul(boxSafe)
          .mul(uPower)
          .mul(1.38)
      );

      // Pure 1,550 nm Optical Laser + Thermosphere Aurora Emerald + Stratosphere Ozone Sapphire
      const optTemp = clamp(
        corePin.mul(1.05).add(dataPulse.mul(0.32)).add(float(1.0).sub(sSafe).mul(0.28)),
        0.0,
        1.0
      );
      const optEdge = mix(mix(cOptDeep, cOzoneBlue, uOzoneMix), cEmerald, uAuroraMix);
      const optMid = mix(mix(cOptCyan, cOzoneBlue, uOzoneMix.mul(0.45)), cEmerald, uAuroraMix.mul(0.58));
      let optCol = mix(optEdge, optMid, smoothstep(0.10, 0.50, optTemp));
      optCol = mix(optCol, cOptWhite, smoothstep(0.52, 0.92, optTemp));

      // 1,800°C Mesospheric Atmospheric Friction Real-Fire Plasma Palette
      const fireTemp = clamp(
        corePin.mul(1.14).add(filaments.mul(0.64)).add(float(1.0).sub(sSafe).mul(0.24)),
        0.0,
        1.0
      );
      let fireCol = mix(cFireCrimson, cFireAmber, smoothstep(0.14, 0.50, fireTemp));
      fireCol = mix(fireCol, cFireGold, smoothstep(0.52, 0.90, fireTemp));

      const emitCol = mix(optCol, fireCol, uFireMix);

      const stepAlpha = float(1.0).sub(exp(stepDens.mul(ds).negate()));
      accCol = accCol.add(emitCol.mul(stepAlpha).mul(trans));
      trans = trans.mul(float(1.0).sub(stepAlpha));
    }

    const finalAlpha = clamp(float(1.0).sub(trans), 0.0, 0.93);
    const finalCol = accCol.div(max(finalAlpha, float(0.001)));

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.NormalBlending,
      fog: false
    });
    mat.colorNode = finalCol;
    mat.opacityNode = finalAlpha;
    return { mat, isTsl: true };
  } catch (err) {
    console.warn('[droneAero] Photonic TSL Volumetric Wake fallback active:', err);
    return { mat: null, isTsl: false };
  }
}

/**
 * True View-Dependent Fresnel 1,550 nm Optical Lance Shader:
 *   • Eliminates hard translucent cylinder/cone silhouettes via `pow(|N·V|, 3.8)`
 *   • Adds HDR emission (>2.5) + light-speed optical modulation pulses
 */
function createTslFresnelLanceMaterial({ uTime, uPower, uColor }) {
  try {
    const pUv = uv();
    const axial = pUv.y;
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fresnel = pow(max(float(0.0001), ndv), float(3.8));
    const endFade = smoothstep(0.0, 0.14, axial).mul(revSmoothstep(0.84, 1.0, axial));

    const dataPulse = pow(
      max(float(0.0001), sin(axial.mul(28.0).add(uTime.mul(32.0))).mul(0.5).add(0.5)),
      float(4.0)
    );

    const hdrCol = mix(uColor, vec3(1.0, 1.0, 1.0), clamp(fresnel.mul(0.75).add(dataPulse.mul(0.35)), 0.0, 1.0))
      .mul(float(2.45).add(dataPulse.mul(1.25)));
    const alpha = clamp(
      fresnel.mul(float(0.68).add(dataPulse.mul(0.32))).mul(endFade).mul(uPower),
      0.0,
      0.95
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = hdrCol;
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshBasicMaterial({
        color: 0xd8f6ff,
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }),
      isTsl: false
    };
  }
}

/**
 * Soft Volumetric Fresnel Plasma Bow-Shock Veil (Layer 3 Mesosphere):
 *   • Replaces the flat round semi-sphere disc with a grazing rim plasma shock
 *     that stays feather-transparent at the center and glows along the shock arc!
 */
function createTslFresnelBowShockMaterial({ uTime, uPower, uColor }) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    // Soft grazing shock-arc rim + smooth aft feathering (ZERO circular disc edge!)
    const shockRim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(1.85));
    const noseFeather = smoothstep(0.04, 0.36, pUv.y).mul(revSmoothstep(0.58, 1.0, pUv.y));
    const shimmer = sin(pUv.x.mul(32.0).add(uTime.mul(18.0))).mul(0.22).add(0.78);

    const plasmaCol = mix(vec3(1.15, 0.28, 0.04), uColor.mul(2.1), clamp(shockRim.mul(1.25), 0.0, 1.0));
    const alpha = clamp(
      shockRim.mul(noseFeather).mul(shimmer).mul(uPower).mul(0.88),
      0.0,
      0.82
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = plasmaCol;
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshBasicMaterial({
        color: 0xff9b3d,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      isTsl: false
    };
  }
}

function createLaunchCloudRushPlane(w, h, tintHex, fallbackGlowTex) {
  const mat = new THREE.MeshBasicMaterial({
    map: fallbackGlowTex,
    color: tintHex,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.visible = true;
  mesh.scale.setScalar(0.0001);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  mesh.userData = { isTsl: false, mat };
  return mesh;
}

// ============================================================================
// 3. PURE 1,550 nm PHOTONIC RETURN BEAM COMET FACTORY (5-LAYER ATMOSPHERE)
//    Preserves 100% export name `createAeroDrone` & method API for zero breakage
// ============================================================================
export function createAeroDrone({ scene, state = null }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;
  const isEco = Boolean(state && state.qualityTier === 'eco');

  const envTex = createHimalayanEnvMap();
  scene.environment = envTex;

  const studioGroup = new THREE.Group();
  studioGroup.visible = true;
  scene.add(studioGroup);

  const glowTex = createSoftGlowTex();
  const flareTex = createAnamorphicLensFlareTex();
  const vaporWispTex = createTurbulentVaporWispTex(2.3);
  const fallbackTailTex = createFallbackBeamTailTex();

  // Stratospheric / Tropospheric Cloud-Breach Rush Mist Planes
  const cloudRushPlanes = [];
  for (let cr = 0; cr < 5; cr++) {
    const cp = createLaunchCloudRushPlane(14 + cr * 2.5, 8 + cr * 1.6, 0xeef5fc, vaporWispTex);
    studioGroup.add(cp);
    cloudRushPlanes.push(cp);
  }

  // Primary Return Photonic Comet Rig (Leading Photon Tip faces +Z)
  const droneRig = new THREE.Group();
  droneRig.scale.setScalar(0.0001);
  scene.add(droneRig);

  // --------------------------------------------------------------------------
  // 3A. Sleek Pure 1,550 nm Photonic Core, Fresnel Lance & Volumetric Bow Shock
  // --------------------------------------------------------------------------
  const uLanceTime = uniform(0.0);
  const uLancePower = uniform(0.0);
  const uLanceColor = uniform(new THREE.Color(0xd8f6ff));
  const uBowPower = uniform(0.0);
  const uBowColor = uniform(new THREE.Color(0xffb866));

  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const photonHeadCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 2), coreMat);
  photonHeadCore.scale.set(0.76, 0.76, 2.45);
  photonHeadCore.position.set(0, 0, 0.35);
  droneRig.add(photonHeadCore);

  // Fresnel-Soft HDR Leading Optical Laser Lance (ZERO plastic cone/cylinder edge!)
  const lanceBundle = createTslFresnelLanceMaterial({
    uTime: uLanceTime,
    uPower: uLancePower,
    uColor: uLanceColor
  });
  const lanceMat = lanceBundle.mat;
  const laserLance = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.24, 6.2, 18, 1, true),
    lanceMat
  );
  laserLance.rotation.x = Math.PI / 2;
  laserLance.position.set(0, 0, -2.45);
  droneRig.add(laserLance);

  // Mesosphere Atmospheric-Entry Fresnel Plasma Bow-Shock Veil (ZERO round flat disc!)
  const bowShockBundle = createTslFresnelBowShockMaterial({
    uTime: uLanceTime,
    uPower: uBowPower,
    uColor: uBowColor
  });
  const bowShockMat = bowShockBundle.mat;
  const bowShockCup = new THREE.Mesh(
    new THREE.SphereGeometry(0.76, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.48),
    bowShockMat
  );
  bowShockCup.rotation.x = Math.PI * 0.5;
  bowShockCup.position.set(0, 0, 0.14);
  bowShockCup.scale.setScalar(0.0001);
  bowShockCup.renderOrder = 5;
  droneRig.add(bowShockCup);

  // Crisp IMAX Horizontal Anamorphic Flare & Tight Optical Core Halo (ZERO bubble flare!)
  const anamorphicMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.74,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const anamorphicFlare = new THREE.Sprite(anamorphicMat);
  anamorphicFlare.position.set(0, 0, 0.45);
  anamorphicFlare.scale.set(3.4, 0.58, 1.0);
  anamorphicFlare.renderOrder = 5;
  droneRig.add(anamorphicFlare);

  const noseHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.44,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const noseHalo = new THREE.Sprite(noseHaloMat);
  noseHalo.position.set(0, 0, 0.40);
  noseHalo.scale.set(0.92, 0.92, 1.0);
  noseHalo.renderOrder = 5;
  droneRig.add(noseHalo);

  // --------------------------------------------------------------------------
  // 3B. WebGPU TSL 3D Raymarched Volumetric Photonic & Mesospheric Real-Fire Wake
  // --------------------------------------------------------------------------
  const uCometTime = uniform(0.0);
  const uCometPower = uniform(0.0);
  const uCometFireMix = uniform(0.0);
  const uCometAuroraMix = uniform(0.0);
  const uCometOzoneMix = uniform(0.0);
  const uCometCamLocal = uniform(new THREE.Vector3(0, 0, 5));

  const volWakeBundle = createTslPhotonicCometWakeMaterial({
    uTime: uCometTime,
    uPower: uCometPower,
    uFireMix: uCometFireMix,
    uAuroraMix: uCometAuroraMix,
    uOzoneMix: uCometOzoneMix,
    uCamLocal: uCometCamLocal,
    isMobile: isMobile || isEco
  });

  let volWakeMesh = null;
  if (volWakeBundle.isTsl && volWakeBundle.mat) {
    const wakeBox = new THREE.BoxGeometry(3.60, 3.60, 13.0);
    wakeBox.translate(0.0, 0.0, -5.15);
    volWakeMesh = new THREE.Mesh(wakeBox, volWakeBundle.mat);
    volWakeMesh.frustumCulled = false;
    volWakeMesh.renderOrder = 4;
    droneRig.add(volWakeMesh);
  }

  // Mobile / Fallback Layered Sleek Photonic Tail Cones
  let fallbackOuterMat = null;
  let fallbackInnerMat = null;
  if (!volWakeMesh) {
    fallbackOuterMat = new THREE.MeshBasicMaterial({
      map: fallbackTailTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.50,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const outerCone = new THREE.Mesh(new THREE.ConeGeometry(0.46, 8.6, 12, 1, true), fallbackOuterMat);
    outerCone.rotation.x = Math.PI / 2;
    outerCone.position.set(0, 0, -4.0);
    outerCone.renderOrder = 4;
    droneRig.add(outerCone);

    fallbackInnerMat = new THREE.MeshBasicMaterial({
      map: fallbackTailTex,
      color: 0xf0f9ff,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const innerCone = new THREE.Mesh(new THREE.ConeGeometry(0.20, 6.2, 10, 1, true), fallbackInnerMat);
    innerCone.rotation.x = Math.PI / 2;
    innerCone.position.set(0, 0, -2.7);
    innerCone.renderOrder = 4;
    droneRig.add(innerCone);
  }

  // --------------------------------------------------------------------------
  // 3C. Precision Compact Optical Phase Rings & Helical Photon Sparks
  // --------------------------------------------------------------------------
  const phaseRings = [];
  const ringGeo = new THREE.TorusGeometry(0.32, 0.011, 8, 28);
  for (let r = 0; r < 5; r++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: r % 2 === 0 ? 0x38bdf8 : 0x34d399,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const rMesh = new THREE.Mesh(ringGeo, rMat);
    rMesh.renderOrder = 4;
    droneRig.add(rMesh);
    phaseRings.push({ mesh: rMesh, mat: rMat, phase: r / 5 });
  }

  // Helical Swirling Photon / Plasma Sparks orbiting along the beam shaft
  const helixCount = isEco ? 8 : isMobile ? 14 : 26;
  const helixSparks = [];
  for (let h = 0; h < helixCount; h++) {
    const hMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: h % 3 === 0 ? 0x34d399 : 0x7dd3fc,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(hMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    droneRig.add(sp);
    helixSparks.push({
      sp,
      mat: hMat,
      phase: h / helixCount,
      strand: h % 2 === 0 ? 1 : -1,
      speed: 1.85 + (h % 4) * 0.25,
      baseSz: 0.16 + photonHash2D(h, 4.1) * 0.22
    });
  }

  // Delicate Tropospheric Cloud-Mist Wake (active in Layer 5 Troposphere)
  const snowMistCount = isEco ? 4 : isMobile ? 8 : 14;
  const snowMistPuffs = [];
  for (let sm = 0; sm < snowMistCount; sm++) {
    const smMat = new THREE.SpriteMaterial({
      map: vaporWispTex,
      color: 0xeaf5ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.NormalBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(smMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    droneRig.add(sp);
    snowMistPuffs.push({
      sp,
      mat: smMat,
      phase: sm / snowMistCount,
      ang: sm * 2.39996,
      speed: 2.2 + photonHash2D(sm, 7.3) * 1.1,
      baseSz: 0.34 + photonHash2D(sm, 2.9) * 0.36
    });
  }

  // Dynamic Light carried by the Photonic Return Beam
  // Marked ecoOptional so ECO mode skips PointLight evaluation across scene meshes
  const beamPointLight = new THREE.PointLight(0x38bdf8, 0.0, 26.0, 1.8);
  beamPointLight.position.set(16.9, 161.2, 114.0);
  beamPointLight.userData.ecoOptional = true;
  beamPointLight.visible = !isEco;
  scene.add(beamPointLight);

  // --------------------------------------------------------------------------
  // 3D. Persistent World-Space Sleek Photonic Contrail Pool (WebGPU-Safe)
  // --------------------------------------------------------------------------
  const trailGroup = new THREE.Group();
  trailGroup.visible = true;
  scene.add(trailGroup);

  const TRAIL_POOL_SIZE = isEco ? 16 : isMobile ? 32 : 56;
  const trailSprites = [];
  let trailCursor = 0;
  for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
    const spMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: i % 3 === 0 ? 0x34d399 : 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(spMat);
    sp.position.set(0, -9999, 0);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    trailGroup.add(sp);
    trailSprites.push({
      sprite: sp,
      mat: spMat,
      life: 0.0,
      maxLife: 0.72
    });
  }

  // Pre-allocated state & scratch vectors
  const smoothPos = new THREE.Vector3(16.9, 161.2, 114.0);
  const smoothLook = new THREE.Vector3(0.0, 14.2, -148.0);
  const lastTrailPos = smoothPos.clone();
  const alignDummy = new THREE.Object3D();
  const tmpCamLocal = new THREE.Vector3();

  // Smooth RGB Color Palette across the 5 Atmospheric Layers
  const colLaserCyan = new THREE.Color(0x38bdf8);
  const colLaserFlare = new THREE.Color(0xbae6fd);
  const colAuroraGreen = new THREE.Color(0x34d399);
  const colAuroraFlare = new THREE.Color(0xa7f3d0);
  const colOzoneBlue = new THREE.Color(0x60a5fa);
  const colFireOrange = new THREE.Color(0xff9234);
  const colFireFlare = new THREE.Color(0xffe2b0);
  const tmpPrimaryCol = new THREE.Color();
  const tmpFlareCol = new THREE.Color();

  let smoothBank = 0.0;
  let smoothPitch = 0.0;
  let lastTrailDist = 0.0;
  let currentPower = 0.0;
  let currentPropBlend = 0.0;

  // Reusable zero-GC telemetry return object
  const _telemScratch = {
    bank: 0.0,
    pitch: 0.0,
    jetPower: 0.0,
    propBlend: 0.0,
    airbrakeDeploy: 0.0,
    position: droneRig.position,
    quaternion: droneRig.quaternion
  };

  // --------------------------------------------------------------------------
  // 3E. INTERNAL ANIMATION & 5-LAYER ATMOSPHERIC VISUAL UPDATE HELPERS
  // --------------------------------------------------------------------------
  function syncVolumetricCamera(camPos) {
    if (!volWakeMesh || !camPos || !droneRig.visible || uCometPower.value <= 0.01) return;
    droneRig.updateMatrixWorld(false);
    volWakeMesh.worldToLocal(tmpCamLocal.copy(camPos));
    uCometCamLocal.value.copy(tmpCamLocal);
  }

  function updatePhotonicVisuals({
    t,
    power,
    fireMix = 0.0,
    auroraMix = 0.0,
    ozoneMix = 0.0,
    snowWind = 0.0
  }) {
    const p = clamp01(power);
    const fm = clamp01(fireMix);
    const am = clamp01(auroraMix);
    const om = clamp01(ozoneMix);
    const sw = clamp01(snowWind);

    currentPower = p;
    uCometTime.value = t;
    uCometPower.value = p;
    uCometFireMix.value = fm;
    uCometAuroraMix.value = am;
    uCometOzoneMix.value = om;

    const pulse = 0.90 + 0.10 * Math.sin(t * 24.0);
    photonHeadCore.rotation.z = t * 5.2;
    photonHeadCore.rotation.y = Math.sin(t * 3.4) * 0.30;

    // Smooth Atmospheric Palette Blend:
    //   Exosphere Cyan -> Thermosphere Emerald -> Mesosphere 1,800°C Fire -> Stratosphere Sapphire Ozone
    tmpPrimaryCol
      .copy(colLaserCyan)
      .lerp(colOzoneBlue, om * 0.65)
      .lerp(colAuroraGreen, am)
      .lerp(colFireOrange, fm);
    tmpFlareCol
      .copy(colLaserFlare)
      .lerp(colAuroraFlare, am)
      .lerp(colFireFlare, fm);

    coreMat.opacity = p * 0.96;
    uLanceTime.value = t;
    uLancePower.value = p * (0.82 + am * 0.16 + om * 0.10) * pulse;
    uLanceColor.value.copy(tmpFlareCol);
    if (!lanceBundle.isTsl) {
      lanceMat.opacity = p * (0.78 + am * 0.18 + om * 0.10) * pulse;
      lanceMat.color.copy(tmpFlareCol);
    }

    // Mesosphere Incandescent Fresnel Plasma Bow-Shock Veil (ONLY in Layer 3 Mesosphere!)
    if (fm > 0.04) {
      bowShockCup.scale.set(
        0.78 + fm * 0.62,
        0.78 + fm * 0.62,
        0.92 + fm * 0.72
      );
      uBowPower.value = p * fm * (0.72 + 0.18 * Math.sin(t * 26.0));
      uBowColor.value.copy(colFireOrange).lerp(colFireFlare, 0.42 + fm * 0.28);
      if (!bowShockBundle.isTsl) {
        bowShockMat.opacity = p * fm * (0.36 + 0.10 * Math.sin(t * 26.0));
        bowShockMat.color.copy(uBowColor.value);
      }
    } else {
      bowShockCup.scale.setScalar(0.0001);
      uBowPower.value = 0.0;
      if (!bowShockBundle.isTsl) bowShockMat.opacity = 0.0;
    }

    anamorphicMat.color.copy(tmpFlareCol);
    anamorphicMat.opacity = p * (0.64 + fm * 0.22 + am * 0.14) * pulse;
    const flareW = (3.35 + p * 1.45 + fm * 1.55 + am * 1.15) * pulse;
    const flareH = (0.48 + fm * 0.34 + am * 0.14) * pulse;
    anamorphicFlare.scale.set(flareW, flareH, 1.0);

    noseHaloMat.color.copy(tmpPrimaryCol);
    noseHaloMat.opacity = p * (0.38 + fm * 0.24) * pulse;
    noseHalo.scale.setScalar((0.86 + fm * 0.85 + am * 0.24) * pulse);

    // Precision Compact Optical Phase Rings (never obscure Clear Glass Layer Titles!)
    for (let r = 0; r < phaseRings.length; r++) {
      const pr = phaseRings[r];
      const u = (pr.phase + t * 1.85) % 1.0;
      pr.mesh.position.set(0, 0, 0.30 - u * 6.4);
      pr.mesh.rotation.z = t * (r % 2 === 0 ? 3.5 : -3.5) + r;
      const sc = 0.26 + u * (0.64 + fm * 0.50);
      pr.mesh.scale.setScalar(sc);
      pr.mat.color.copy(tmpPrimaryCol);
      pr.mat.opacity = p * Math.sin(u * Math.PI) * (0.28 + fm * 0.18);
    }

    // Tight Helical Photon Sparks (ignite into hot amber embers during Mesosphere!)
    for (let h = 0; h < helixCount; h++) {
      const hs = helixSparks[h];
      const u = (hs.phase + t * (hs.speed + fm * 0.85)) % 1.0;
      const ang = u * Math.PI * 5.6 * hs.strand + t * (6.8 + fm * 3.0);
      const rad = 0.12 + u * (0.46 + fm * 0.62);
      hs.sp.position.set(
        Math.cos(ang) * rad,
        Math.sin(ang) * rad,
        0.40 - u * (8.8 + fm * 2.4)
      );
      const env = Math.sin(u * Math.PI);
      const sz = p > 0.01 ? hs.baseSz * (0.65 + env * (0.70 + fm * 0.45)) : 0.0001;
      hs.sp.scale.setScalar(sz);
      hs.mat.color.copy(h % 3 === 0 ? tmpPrimaryCol : tmpFlareCol);
      hs.mat.opacity = p * env * (0.72 + fm * 0.18);
    }

    // Delicate Tropospheric Cloud-Mist Wake (Layer 5 Troposphere)
    const mistVis = sw * p * (1.0 - fm * 0.90);
    for (let sm = 0; sm < snowMistCount; sm++) {
      const pf = snowMistPuffs[sm];
      if (mistVis <= 0.01) {
        pf.sp.scale.setScalar(0.0001);
        pf.mat.opacity = 0.0;
        continue;
      }
      const u = (pf.phase + t * pf.speed) % 1.0;
      const rad = 0.18 + u * 0.95;
      pf.sp.position.set(
        Math.cos(pf.ang + u * 3.0) * rad,
        Math.sin(pf.ang + u * 3.0) * rad,
        -0.4 - u * 6.8
      );
      const sz = pf.baseSz * (0.50 + u * 1.45);
      pf.sp.scale.setScalar(sz);
      pf.mat.opacity = mistVis * Math.sin(u * Math.PI) * 0.18;
    }
  }

  function resetTrail() {
    lastTrailDist = 0.0;
    for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
      trailSprites[i].life = 0.0;
      trailSprites[i].sprite.position.set(0, -9999, 0);
      trailSprites[i].sprite.scale.setScalar(0.0001);
      trailSprites[i].mat.opacity = 0.0;
    }
  }

  function updateTrailPool({
    dt,
    spawnActive,
    spawnInterval,
    camPos,
    fireMix = 0.0,
    auroraMix = 0.0,
    ozoneMix = 0.0
  }) {
    if (spawnActive) {
      lastTrailDist += droneRig.position.distanceTo(lastTrailPos);
      lastTrailPos.copy(droneRig.position);

      if (lastTrailDist >= spawnInterval) {
        lastTrailDist = 0.0;
        const slot = trailSprites[trailCursor];
        trailCursor = (trailCursor + 1) % TRAIL_POOL_SIZE;
        slot.life = 0.72;
        slot.maxLife = 0.72;
        slot.sprite.position.copy(droneRig.position);
        tmpPrimaryCol
          .copy(colLaserCyan)
          .lerp(colOzoneBlue, ozoneMix * 0.65)
          .lerp(colAuroraGreen, auroraMix)
          .lerp(colFireOrange, fireMix);
        slot.mat.color.copy(tmpPrimaryCol);
        slot.sprite.scale.setScalar(0.40 + fireMix * 0.32);
      }
    } else {
      lastTrailPos.copy(droneRig.position);
      lastTrailDist = 0.0;
    }

    for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
      const slot = trailSprites[i];
      if (slot.life <= 0) continue;
      slot.life -= dt;
      if (slot.life <= 0) {
        slot.sprite.position.set(0, -9999, 0);
        slot.sprite.scale.setScalar(0.0001);
        slot.mat.opacity = 0.0;
        continue;
      }
      const age01 = 1.0 - slot.life / slot.maxLife;
      const distCam = camPos ? slot.sprite.position.distanceTo(camPos) : 12.0;
      const nearFade = Math.max(0, Math.min(1, (distCam - 2.8) / 4.2));
      slot.mat.opacity = Math.sin(age01 * Math.PI) * 0.30 * (1.0 - age01 * 0.45) * nearFade;
      slot.sprite.scale.setScalar(0.36 + age01 * 0.68);
    }
  }

  // --------------------------------------------------------------------------
  // 3F. PUBLIC LIFECYCLE CONTROLLERS (100% API-COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function setSkidsRetract(retract01) {
    void retract01;
  }

  function setPropulsionState(
    jetPower,
    propBlend,
    t,
    visFactor = 1.0,
    reentryHeat = 0.0
  ) {
    currentPropBlend = propBlend;
    updatePhotonicVisuals({
      t,
      power: Math.max(jetPower, propBlend * 0.85) * visFactor,
      fireMix: reentryHeat,
      auroraMix: 0.0,
      ozoneMix: 0.0,
      snowWind: 0.0
    });
  }

  function updateIdlePose({ dt, t, idlePose, chargeProgress, camPos }) {
    void dt;
    void t;
    void idlePose;
    void chargeProgress;
    void camPos;
    droneRig.visible = false;
    droneRig.scale.setScalar(0.0001);
    beamPointLight.intensity = 0.0;
    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      cloudRushPlanes[rc].visible = false;
      cloudRushPlanes[rc].scale.setScalar(0.0001);
    }
  }

  function updateTakeoffPose({ dt, t, takeoffData, camPos }) {
    const retPow =
      typeof takeoffData.returnBeamPower === 'number'
        ? takeoffData.returnBeamPower
        : Math.max(takeoffData.reentryHeat || 0.0, takeoffData.meteorTail || 0.0);
    const heat = typeof takeoffData.reentryHeat === 'number' ? takeoffData.reentryHeat : 0.0;
    const rushEnv = takeoffData.cloudRushEnv || 0.0;

    // Stay hidden during Ground Fiber -> AO/PAT -> FSO Uplink -> OISL stages
    if (retPow <= 0.02) {
      droneRig.visible = false;
      droneRig.scale.setScalar(0.0001);
      beamPointLight.intensity = 0.0;
      uCometPower.value = 0.0;
      updateTrailPool({ dt, spawnActive: false, spawnInterval: 0.35, camPos });
      for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
        cloudRushPlanes[rc].visible = false;
        cloudRushPlanes[rc].scale.setScalar(0.0001);
      }
      return;
    }

    // In LEO Vacuum / Exosphere (Stage 5), keep beam crisp 1,550 nm cyan-white
    // with only a subtle optical ignition warmth (full real-fire ignites in Layer 3 Mesosphere!)
    const vacuumLaunchShimmer = clamp01(heat * 0.35);

    droneRig.visible = true;
    droneRig.scale.setScalar(0.84 + retPow * 0.24);
    droneRig.position.copy(takeoffData.dronePos);
    if (beamPointLight.visible) {
      beamPointLight.position.copy(takeoffData.dronePos);
      beamPointLight.intensity = retPow * 1.8;
    }

    if (takeoffData.droneLookTarget) {
      alignDummy.position.copy(takeoffData.dronePos);
      alignDummy.lookAt(takeoffData.droneLookTarget);
      droneRig.quaternion.slerp(alignDummy.quaternion, 1.0 - Math.exp(-dt * 14.0));
    }

    updatePhotonicVisuals({
      t,
      power: retPow,
      fireMix: vacuumLaunchShimmer,
      auroraMix: 0.0,
      ozoneMix: 0.0,
      snowWind: 0.0
    });
    syncVolumetricCamera(camPos);

    updateTrailPool({
      dt,
      spawnActive: retPow > 0.25,
      spawnInterval: 0.32,
      camPos,
      fireMix: vacuumLaunchShimmer,
      auroraMix: 0.0,
      ozoneMix: 0.0
    });

    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      const rp = cloudRushPlanes[rc];
      if (rushEnv > 0.01) {
        rp.scale.setScalar(1.0);
        rp.position.set(
          takeoffData.dronePos.x + (rc - 2) * 2.4,
          takeoffData.dronePos.y - 4.0 + (rc - 2) * 1.2,
          takeoffData.dronePos.z - 6.0 - rc * 3.5
        );
        rp.userData.mat.opacity = rushEnv * Math.max(0.03, 0.16 - rc * 0.025);
      } else {
        rp.scale.setScalar(0.0001);
      }
    }
  }

  function handoffToCinema(initialLook) {
    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      cloudRushPlanes[rc].scale.setScalar(0.0001);
    }
    droneRig.scale.setScalar(0.96);
    smoothPos.copy(droneRig.position);
    lastTrailPos.copy(droneRig.position);
    if (initialLook) smoothLook.copy(initialLook);
    smoothBank = 0.0;
    smoothPitch = 0.0;
    // Keep existing trail sprites alive across the Stage 5 -> Exosphere handoff (zero contrail pop!)
  }

  function updateCinemaPose({
    dt,
    t,
    p = 0.0,
    activeShot,
    showFlyingDrone,
    droneVisibleFactor = 1.0,
    droneWorldPos,
    droneLookTarget,
    droneScaleTarget,
    camPos,
    scrollVel,
    auroraEnv = 0.0,
    snowWindIntensity = 0.0,
    thermoAurora = null,
    mesospherePlasma = null,
    stratoOzone = null,
    tropoCloud = null
  }) {
    const visFactor = showFlyingDrone ? clamp01(droneVisibleFactor) : 0.0;
    if (visFactor <= 0.005 || droneScaleTarget <= 0.005) {
      droneRig.visible = false;
      droneRig.scale.setScalar(0.0001);
      beamPointLight.intensity = 0.0;
      uCometPower.value = 0.0;
      bowShockCup.scale.setScalar(0.0001);
      updateTrailPool({ dt, spawnActive: false, spawnInterval: 0.25, camPos });
      return;
    }
    droneRig.visible = true;
    const pC = clamp01(p);

    // Compute 5-Layer physical envelopes automatically if caller does not pass them
    const thMix =
      thermoAurora !== null
        ? clamp01(thermoAurora)
        : smoother01((pC - 0.115) / 0.055) * (1.0 - smoother01((pC - 0.275) / 0.065));
    const fireMix =
      mesospherePlasma !== null
        ? clamp01(mesospherePlasma)
        : smoother01((pC - 0.265) / 0.045) * (1.0 - smoother01((pC - 0.415) / 0.055));
    const ozMix =
      stratoOzone !== null
        ? clamp01(stratoOzone)
        : smoother01((pC - 0.405) / 0.050) * (1.0 - smoother01((pC - 0.560) / 0.055));
    const trMix =
      tropoCloud !== null
        ? clamp01(tropoCloud)
        : smoother01((pC - 0.535) / 0.055) * (1.0 - smoother01((pC - 0.695) / 0.045));

    const jumpReset = smoothPos.distanceTo(droneWorldPos) > 18.0;
    const posLerp = jumpReset ? 1.0 : 1.0 - Math.exp(-dt * 10.5);
    smoothPos.lerp(droneWorldPos, posLerp);
    smoothLook.lerp(droneLookTarget, jumpReset ? 1.0 : 1.0 - Math.exp(-dt * 9.5));

    const rawTurn = droneLookTarget.x - droneWorldPos.x;
    const targetBank = Math.max(-0.32, Math.min(0.32, -rawTurn * 0.14));
    const targetPitch = activeShot === 'impact' ? 0.14 : 0.04 + Math.min(0.06, scrollVel * 1.1);
    smoothBank += (targetBank - smoothBank) * (1.0 - Math.exp(-dt * 5.8));
    smoothPitch += (targetPitch - smoothPitch) * (1.0 - Math.exp(-dt * 5.8));

    droneRig.position.copy(smoothPos);
    if (beamPointLight.visible) {
      beamPointLight.position.copy(smoothPos);
      beamPointLight.intensity = visFactor * (1.2 + fireMix * 1.4);
    }
    alignDummy.position.copy(smoothPos);
    alignDummy.lookAt(smoothLook);
    alignDummy.rotateZ(smoothBank);
    alignDummy.rotateX(smoothPitch);
    droneRig.quaternion.slerp(alignDummy.quaternion, 1.0 - Math.exp(-dt * 12.0));

    // Slight thermal expansion during Mesospheric Real-Fire & energy surge right before Diamond Impact!
    const layerScale =
      activeShot === 'impact' ? 1.16 : 0.94 + fireMix * 0.16;
    droneRig.scale.setScalar(Math.max(0.0001, droneScaleTarget * layerScale));

    const combinedAurora = Math.max(
      thMix * 0.92,
      auroraEnv || 0.0,
      activeShot === 'impact' ? 0.85 : 0.0
    );
    const mistStrength = Math.max(snowWindIntensity || 0.0, trMix * 0.85);

    updatePhotonicVisuals({
      t,
      power: visFactor,
      fireMix,
      auroraMix: combinedAurora,
      ozoneMix: ozMix,
      snowWind: activeShot === 'impact' ? 0.0 : mistStrength
    });
    syncVolumetricCamera(camPos);

    updateTrailPool({
      dt,
      spawnActive: visFactor > 0.25,
      spawnInterval: 0.22,
      camPos,
      fireMix,
      auroraMix: combinedAurora,
      ozoneMix: ozMix
    });
  }

  function getTelemetryState(outObj = null) {
    const target = outObj || _telemScratch;
    target.bank = smoothBank;
    target.pitch = smoothPitch;
    target.jetPower = currentPower;
    target.propBlend = currentPropBlend;
    target.airbrakeDeploy = 0.0;
    target.position = droneRig.position;
    target.quaternion = droneRig.quaternion;
    return target;
  }

  function dispose() {
    try {
      scene.remove(beamPointLight);
      envTex.dispose();
      glowTex.dispose();
      flareTex.dispose();
      vaporWispTex.dispose();
      fallbackTailTex.dispose();
      [droneRig, studioGroup, trailGroup].forEach((grp) => {
        grp.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) obj.material.dispose();
        });
      });
    } catch (_) {}
  }

  return {
    droneRig,
    studioGroup,
    envTex,
    glowTex,
    setSkidsRetract,
    setPropulsionState,
    resetTrail,
    handoffToCinema,
    updateIdlePose,
    updateTakeoffPose,
    updateCinemaPose,
    getTelemetryState,
    dispose
  };
}
