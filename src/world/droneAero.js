/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/droneAero.js (Module 6 of 10 — AERO-AI X1 "VALKYRIE"
 *           Stealth Unmanned Hypersonic Orbital-to-Atmospheric Spacecraft)
 * Purpose : Hyper-realistic next-generation Stealth Unmanned Aerospace Vehicle
 *           (inspired by SR-72 / B-21 / YF-23 / NGAD) engineered for Low Earth
 *           Orbit deployment, Mach-18 re-entry, and 8,848m Everest flight:
 *             • Equirectangular Environment Map mathematically locked to
 *               UNIFIED_SUN_DIR (+0.76, +0.27, -0.34) for 100% IMAX lighting match
 *             • Satin Pearl Ceramic Faceted Diamond-Chined Stealth Airframe
 *             • Flush Hexagonal RCC Heat-Shield Belly (1,800°C Blackbody Glow)
 *             • Cranked-Kite / Lambda Stealth Morphing Wings + Sawtooth Edges
 *             • Low-Observable 52°-Canted Diamond V-Tails & Split-Rudder Brakes
 *             • Twin 2D Trapezoidal Stealth Vectoring Nozzles + IR Beaver-Tail
 *             • Flush Sawtooth DSI Dorsal Air-Breathing Intakes & Active Airbrakes
 *             • IMAX Volumetric FBM Aerodynamic Vapor System (Top Gun: Maverick):
 *                 - ZERO anime speed-line sticks & ZERO flat circular discs!
 *                 - Streaked domain-warped FBM LERX over-wing condensation veil
 *                 - Turbulent Karman-vortex cold mist billowing off active airbrakes
 *                 - 360° camera-facing alpine snow-mist shear & wingtip vortices
 *           100% API-compatible with main.js, cameraDirector.js & spaceDataCenter.js
 *           and 100% WebGPU-safe (permanent pools using 0.0001 scale-fade).
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  positionLocal,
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

// Exact local copy of UNIFIED_SUN_DIR (+0.76, +0.27, -0.34) — zero cross-module cache risk!
const MASTER_SUN_VEC = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

// WGSL-Safe Descending Smoothstep (strictly ensures edge0 < edge1!)
const revSmoothstep = (low, high, x) => float(1.0).sub(smoothstep(low, high, x));

// ============================================================================
function aeroHash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function aeroNoise2D(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const a = aeroHash2D(ix, iy);
  const b = aeroHash2D(ix + 1, iy);
  const c = aeroHash2D(ix, iy + 1);
  const d = aeroHash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy * (1.0 - ux) + (d - b) * ux * uy;
}

function aeroFbm2D(xIn, yIn, octaves = 4) {
  let x = xIn;
  let y = yIn;
  let val = 0.0;
  let amp = 0.52;
  for (let i = 0; i < octaves; i++) {
    val += aeroNoise2D(x, y) * amp;
    const nx = x * 1.92 - y * 0.72 + 4.3;
    const ny = x * 0.72 + y * 1.92 + 7.1;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return val;
}

/**
 * Generates an HDR-style equirectangular Himalayan + Orbital reflection map
 * whose primary solar highlight is mathematically aligned to MASTER_SUN_VEC
 * (+0.76, +0.27, -0.34) so specular glints on Valkyrie's wings always match
 * the real sun and Mount Everest DEM shadows!
 */
export function createHimalayanEnvMap() {
  const w = 1024;
  const h = 512;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');

  // Stratospheric Cobalt Sky -> Alpine Horizon -> Deep Glacial Snow Bounce
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0.00, '#061128');
  bg.addColorStop(0.26, '#183768');
  bg.addColorStop(0.45, '#5b7ea8');
  bg.addColorStop(0.51, '#98b4d0');
  bg.addColorStop(0.60, '#4a688f');
  bg.addColorStop(0.80, '#223856');
  bg.addColorStop(1.00, '#0f1c30');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Exact Three.js Equirectangular UV projection of MASTER_SUN_VEC:
  //   u = 0.5 + atan2(z, x) / (2*PI), v = 0.5 - asin(y) / PI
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
  oppGlow.addColorStop(0.0, 'rgba(130, 184, 242, 0.36)');
  oppGlow.addColorStop(1.0, 'rgba(24, 55, 104, 0.0)');
  ctx.fillStyle = oppGlow;
  ctx.fillRect(0, 0, w, h);

  const snowBounce = ctx.createLinearGradient(0, h * 0.56, 0, h);
  snowBounce.addColorStop(0.0, 'rgba(156, 198, 238, 0.44)');
  snowBounce.addColorStop(0.5, 'rgba(84, 128, 178, 0.24)');
  snowBounce.addColorStop(1.0, 'rgba(18, 34, 58, 0.0)');
  ctx.fillStyle = snowBounce;
  ctx.fillRect(0, h * 0.56, w, h * 0.44);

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

/**
 * Generates Satin Pearl Ceramic upper fuselage albedo & bump textures with
 * subtle opal-ivory iridescence, low-observable sawtooth seams & micro-tile grid.
 */
function createAerospaceHullTextures() {
  const size = 512;
  const cvA = document.createElement('canvas');
  cvA.width = size;
  cvA.height = size;
  const ctxA = cvA.getContext('2d');

  const cvB = document.createElement('canvas');
  cvB.width = size;
  cvB.height = size;
  const ctxB = cvB.getContext('2d');

  const grad = ctxA.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0.00, '#e8eef5');
  grad.addColorStop(0.32, '#fbfdff');
  grad.addColorStop(0.66, '#f4f7fb');
  grad.addColorStop(1.00, '#d9e3ef');
  ctxA.fillStyle = grad;
  ctxA.fillRect(0, 0, size, size);

  const pearlSheen = ctxA.createLinearGradient(0, 0, size, size);
  pearlSheen.addColorStop(0.00, 'rgba(214, 240, 255, 0.22)');
  pearlSheen.addColorStop(0.45, 'rgba(255, 248, 240, 0.20)');
  pearlSheen.addColorStop(0.80, 'rgba(224, 242, 254, 0.18)');
  pearlSheen.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
  ctxA.fillStyle = pearlSheen;
  ctxA.fillRect(0, 0, size, size);

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  ctxA.strokeStyle = 'rgba(72, 94, 122, 0.13)';
  ctxA.lineWidth = 1;
  ctxB.strokeStyle = '#6c6c6c';
  ctxB.lineWidth = 1;
  for (let y = 32; y < size; y += 32) {
    ctxA.beginPath();
    ctxA.moveTo(0, y);
    ctxA.lineTo(size, y);
    ctxA.stroke();
    ctxB.beginPath();
    ctxB.moveTo(0, y);
    ctxB.lineTo(size, y);
    ctxB.stroke();
  }

  ctxA.fillStyle = 'rgba(28, 38, 54, 0.24)';
  ctxA.fillRect(0, 0, 54, size);
  ctxA.fillRect(size - 54, 0, 54, size);

  ctxA.strokeStyle = 'rgba(42, 58, 78, 0.36)';
  ctxA.lineWidth = 2;
  ctxB.strokeStyle = '#383838';
  ctxB.lineWidth = 3;

  const drawSawtoothSeam = (yPos) => {
    [ctxA, ctxB].forEach((ctx) => {
      ctx.beginPath();
      for (let x = 0; x <= size; x += 32) {
        const yOff = (x / 32) % 2 === 0 ? -9 : 9;
        if (x === 0) ctx.moveTo(x, yPos + yOff);
        else ctx.lineTo(x, yPos + yOff);
      }
      ctx.stroke();
    });
  };
  drawSawtoothSeam(112);
  drawSawtoothSeam(248);
  drawSawtoothSeam(376);

  [128, 256, 384].forEach((xPos) => {
    ctxA.beginPath();
    ctxA.moveTo(xPos, 0);
    ctxA.lineTo(xPos, size);
    ctxA.stroke();
    ctxB.beginPath();
    ctxB.moveTo(xPos, 0);
    ctxB.lineTo(xPos, size);
    ctxB.stroke();
  });

  ctxA.save();
  ctxA.fillStyle = 'rgba(44, 62, 86, 0.52)';
  ctxA.font = '700 15px monospace';
  ctxA.textAlign = 'center';
  ctxA.fillText('VALKYRIE X1 // PEARL CERAMIC', size * 0.5, 198);
  ctxA.restore();

  const albedoTex = new THREE.CanvasTexture(cvA);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = 8;
  albedoTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(cvB);
  bumpTex.anisotropy = 8;
  bumpTex.needsUpdate = true;

  return { albedoTex, bumpTex };
}

/**
 * Generates Hexagonal Reinforced Carbon-Carbon (RCC) Thermal Protection System
 * (TPS) heat-shield belly albedo, bump & incandescent stagnation emissive map.
 */
function createThermalTileTextures() {
  const size = 512;
  const cvA = document.createElement('canvas');
  cvA.width = size;
  cvA.height = size;
  const ctxA = cvA.getContext('2d');

  const cvB = document.createElement('canvas');
  cvB.width = size;
  cvB.height = size;
  const ctxB = cvB.getContext('2d');

  const cvE = document.createElement('canvas');
  cvE.width = size;
  cvE.height = size;
  const ctxE = cvE.getContext('2d');

  ctxA.fillStyle = '#111621';
  ctxA.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#909090';
  ctxB.fillRect(0, 0, size, size);
  ctxE.fillStyle = '#000000';
  ctxE.fillRect(0, 0, size, size);

  const hexR = 14;
  const dx = hexR * 1.732;
  const dy = hexR * 1.5;

  for (let row = -1; row < size / dy + 2; row++) {
    for (let col = -1; col < size / dx + 2; col++) {
      const cx = col * dx + (row % 2 === 0 ? 0 : dx * 0.5);
      const cy = row * dy;
      const vNorm = Math.max(0, Math.min(1, cy / size));
      const heatZone = Math.pow(vNorm, 1.35);

      const drawHex = (ctx, rScale) => {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2 + Math.PI / 6;
          const px = cx + Math.cos(a) * hexR * rScale;
          const py = cy + Math.sin(a) * hexR * rScale;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      };

      const shade = 20 + ((row * 7 + col * 13) % 11);
      ctxA.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 11})`;
      drawHex(ctxA, 0.90);
      ctxA.fill();
      ctxA.strokeStyle = '#070a10';
      ctxA.lineWidth = 1.6;
      ctxA.stroke();

      ctxB.fillStyle = '#c8c8c8';
      drawHex(ctxB, 0.88);
      ctxB.fill();
      ctxB.strokeStyle = '#202020';
      ctxB.lineWidth = 2.0;
      ctxB.stroke();

      const seamBright = Math.round(60 + heatZone * 195);
      const faceBright = Math.round(18 + heatZone * 165);
      ctxE.fillStyle = `rgb(${faceBright}, ${Math.round(faceBright * 0.72)}, ${Math.round(faceBright * 0.35)})`;
      drawHex(ctxE, 0.88);
      ctxE.fill();
      ctxE.strokeStyle = `rgb(${seamBright}, ${Math.round(seamBright * 0.82)}, ${Math.round(seamBright * 0.45)})`;
      ctxE.lineWidth = 2.2;
      ctxE.stroke();
    }
  }

  const albedoTex = new THREE.CanvasTexture(cvA);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.ClampToEdgeWrapping;
  albedoTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(cvB);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.ClampToEdgeWrapping;
  bumpTex.needsUpdate = true;

  const emissiveTex = new THREE.CanvasTexture(cvE);
  emissiveTex.colorSpace = THREE.SRGBColorSpace;
  emissiveTex.wrapS = THREE.RepeatWrapping;
  emissiveTex.wrapT = THREE.ClampToEdgeWrapping;
  emissiveTex.needsUpdate = true;

  return { albedoTex, bumpTex, emissiveTex };
}

function createCompressorFanTexture() {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');

  ctx.fillStyle = '#0c1320';
  ctx.fillRect(0, 0, size, size);

  const cx = size * 0.5;
  const cy = size * 0.5;
  const blades = 18;
  for (let i = 0; i < blades; i++) {
    const a = (i / blades) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? '#556882' : '#3a4a60';
    ctx.beginPath();
    ctx.moveTo(14, -5);
    ctx.lineTo(118, -14);
    ctx.lineTo(118, 6);
    ctx.lineTo(14, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(cx, cy, 22, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createPlasmaJetPlumeTex() {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 256;
  const ctx = cv.getContext('2d');

  // Smooth tip-to-throat gradient with ZERO wrap seam (ClampToEdgeWrapping!)
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.00, 'rgba(245, 253, 255, 1.0)');
  g.addColorStop(0.18, 'rgba(125, 211, 252, 0.88)');
  g.addColorStop(0.54, 'rgba(56, 189, 248, 0.42)');
  g.addColorStop(0.84, 'rgba(37, 99, 235, 0.14)');
  g.addColorStop(1.00, 'rgba(37, 99, 235, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * 3D Multi-Frequency Domain-Warped Gyroid Fluid Turbulence (C-infinity smooth,
 * zero voxel grid artifacts, ultra-fast WGSL compilation for 60–120 FPS!).
 */
function tslVolumetricGyroid3D(p) {
  const g1 = dot(sin(p), cos(vec3(p.y, p.z, p.x)));
  const p2 = p
    .mul(2.07)
    .add(vec3(g1.mul(0.82), g1.mul(-0.64), g1.mul(0.76)));
  const g2 = dot(sin(p2), cos(vec3(p2.y, p2.z, p2.x)));
  return clamp(g1.mul(0.56).add(g2.mul(0.44)).mul(0.34).add(0.5), 0.0, 1.0);
}

/**
 * IMAX 3D Raymarched Volumetric Methalox / Plasma Stealth Thruster Plume (WebGPU TSL):
 *   • True 12-step volumetric raymarching inside local 2D-nozzle bounding box
 *   • Analytical ray-box entry + BackSide exit (zero clipping even inside plume!)
 *   • Volumetric 3D Mach shock diamonds pulsing inside a supersonic shear layer
 *   • Beer-Lambert optical self-absorption -> ZERO flat bars & ZERO texture wrap cuts!
 */
function createTslVolumetricPlumeMaterial(uTime, uPower, uStretch, uCamLocal, isMobile = false) {
  if (isMobile) return { mat: null, isTsl: false };
  try {
    const boxMin = vec3(-0.44, -0.30, -4.75);
    const boxMax = vec3(0.44, 0.30, 0.06);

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

    // 7 smooth dithered volumetric steps -> crisp 3D Mach shock diamonds at nearly 2x Desktop FPS!
    const STEPS = 7;
    const ds = marchLen.div(float(STEPS));

    // Sub-pixel spatial dither eliminates any step-slicing artifacts completely
    const dither = fract(
      sin(dot(positionLocal.xy.add(vec2(positionLocal.z, uTime.mul(0.17))), vec2(12.9898, 78.233))).mul(
        43758.5453
      )
    );

    const plumeLen = float(1.10).add(uStretch.mul(2.45));
    const cWhiteHot = vec3(1.55, 1.50, 1.65);
    const cCyanCore = vec3(0.28, 0.92, 1.48);
    const cElectricBlue = vec3(0.10, 0.42, 1.18);
    const cIonViolet = vec3(0.42, 0.14, 0.72);

    let accCol = vec3(0.0, 0.0, 0.0);
    let trans = float(1.0);

    for (let i = 0; i < STEPS; i++) {
      const frac = float(i).add(float(0.20).add(dither.mul(0.60))).div(float(STEPS));
      const p = ro.add(rd.mul(tStart.add(marchLen.mul(frac))));

      const zDist = p.z.negate();
      const s = clamp(zDist.div(plumeLen), 0.0, 1.35);

      // Clean throat attachment & feathered aerodynamic tail dissipation (WGSL-safe!)
      const zMask = smoothstep(-0.03, 0.05, zDist).mul(revSmoothstep(0.52, 1.06, s));

      // 2D stealth nozzle ribbon expands via supersonic pressure waves -> turbulent cone
      const shockPinch = float(1.0).add(
        sin(s.mul(26.0)).mul(0.15).mul(max(float(0.0), float(1.0).sub(s)))
      );
      const rx = float(0.155).add(s.mul(0.16)).mul(shockPinch);
      const ry = float(0.068).add(s.mul(0.15)).mul(shockPinch);

      // High-Mach 3D swirling turbulence advecting rapidly aft (-Z)
      const flowP = vec3(
        p.x.mul(7.4),
        p.y.mul(9.2),
        p.z.mul(2.6).add(uTime.mul(36.0))
      );
      const turb = tslVolumetricGyroid3D(flowP);

      // Shear-layer turbulence grows downstream so exhaust throat stays razor-clean
      const shearWarp = turb.sub(0.5).mul(float(0.08).add(s.mul(0.42)));
      const rNorm = length(vec2(p.x.div(rx), p.y.div(ry))).add(shearWarp);

      // Soft radial core + outer turbulent mixing sheath (WGSL-safe!)
      const radialCore = exp(rNorm.mul(rNorm).mul(-2.35));
      const radialSheath = revSmoothstep(0.25, 1.38, rNorm).mul(turb);

      // Authentic Volumetric 3D Mach Shock Diamonds glowing along centerline
      const diamondCos = max(float(0.0001), cos(s.mul(27.0).sub(0.55)));
      const shockNode = pow(diamondCos, float(6.0)).mul(exp(s.mul(-2.35)));
      const shockCore = exp(rNorm.mul(rNorm).mul(-5.2)).mul(shockNode);

      const throatHeat = exp(s.mul(-6.5)).mul(radialCore);
      const baseDens = radialCore
        .mul(0.95)
        .add(radialSheath.mul(0.45))
        .add(shockCore.mul(1.25));
      const stepDens = max(float(0.0), baseDens.mul(zMask).mul(uPower).mul(2.85));

      // Physically-based Methalox / Ionized Plasma temperature gradient
      const temp = clamp(
        throatHeat
          .mul(0.95)
          .add(shockCore.mul(1.15))
          .add(radialCore.mul(max(float(0.0), float(1.0).sub(s.mul(0.88))).mul(0.72)))
          .add(turb.mul(0.18)),
        0.0,
        1.0
      );

      let emitCol = mix(cIonViolet, cElectricBlue, smoothstep(0.06, 0.36, temp));
      emitCol = mix(emitCol, cCyanCore, smoothstep(0.32, 0.70, temp));
      emitCol = mix(emitCol, cWhiteHot, smoothstep(0.68, 0.98, temp));

      // Beer-Lambert optical thickness & self-absorption accumulation
      const stepAlpha = float(1.0).sub(exp(stepDens.mul(ds).negate()));
      accCol = accCol.add(emitCol.mul(stepAlpha).mul(trans));
      trans = trans.mul(float(1.0).sub(stepAlpha));
    }

    const finalAlpha = clamp(float(1.0).sub(trans), 0.0, 0.94);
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
    console.warn('[droneAero] 3D Raymarched Volumetric Plume fallback active:', err);
    return { mat: null, isTsl: false };
  }
}

/**
 * Generates domain-warped Photorealistic Volumetric FBM Aerodynamic Vapor Wisps
 * (same photographic fidelity as real-fire textures, mapped to cold sunlit
 * alpine condensation mist with soft sunlit crest + cool blue-white under-shadow
 * and strict circular edge-safe fade -> ZERO flat discs or square edges!).
 */
function createTurbulentVaporWispTex(seedVal = 1.0, elongated = false) {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let py = 0; py < size; py++) {
    const v = py / (size - 1);
    const ny = v * 2.0 - 1.0;
    for (let px = 0; px < size; px++) {
      const u = px / (size - 1);
      const nx = u * 2.0 - 1.0;

      const sx = elongated ? 3.8 : 2.6;
      const sy = elongated ? 1.5 : 2.5;
      const wx = aeroFbm2D(nx * sx + seedVal * 3.1, ny * sy - seedVal * 2.3, 3) - 0.5;
      const wy = aeroFbm2D(nx * sx - seedVal * 1.7 + 4.8, ny * sy + seedVal * 3.9, 3) - 0.5;

      const qx = nx + wx * 0.68;
      const qy = ny + wy * 0.62;

      const widthEnv = elongated ? 0.44 + v * 0.38 : 0.78;
      const rad = Math.hypot(qx / Math.max(0.24, widthEnv), qy * (elongated ? 0.94 : 1.02));
      const baseMask = Math.max(0.0, 1.0 - Math.pow(rad, 1.50));

      const fbm1 = aeroFbm2D(qx * 3.4 + seedVal * 5.7, qy * 3.2 - seedVal * 2.9, 4);
      const fbm2 = aeroFbm2D(qx * 7.6 - seedVal * 2.1, qy * 7.2 + seedVal * 4.7, 3);
      const wispRidge = 1.0 - Math.abs(fbm2 * 2.0 - 1.0);

      const rawR = Math.hypot(nx, ny);
      const edgeT = Math.max(0.0, Math.min(1.0, (0.94 - rawR) / 0.46));
      const edgeSafe = edgeT * edgeT * (3.0 - 2.0 * edgeT);

      const dens = Math.max(
        0.0,
        Math.min(1.0, (baseMask * (0.42 + fbm1 * 0.68 + wispRidge * 0.24) - 0.22) / 0.72)
      ) * edgeSafe;

      // Subtle sunlit upper crest (warm white) -> cool alpine cobalt-white core
      const sunShade = Math.max(0.0, Math.min(1.0, 0.58 - ny * 0.28 + nx * 0.18 + (fbm2 - 0.5) * 0.24));
      const r = Math.round(212 + sunShade * 42);
      const g = Math.round(228 + sunShade * 27);
      const b = Math.round(244 + sunShade * 11);

      const idx = (py * size + px) * 4;
      d[idx] = r;
      d[idx + 1] = g;
      d[idx + 2] = b;
      d[idx + 3] = Math.round(Math.pow(dens, 1.08) * 218);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an anisotropic streaked LERX Over-Wing Adiabatic Condensation Veil
 * (fine streamwise vapor tendrils pulling smoothly back off swept leading edges,
 * like real F-22 / F/A-18 / B-21 transonic wing vapor in humid alpine air!).
 */
function createStreakedLerxVaporTex(seedVal = 2.4) {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let py = 0; py < size; py++) {
    const v = py / (size - 1); // 0 = leading edge (front), 1 = trailing edge (aft)
    for (let px = 0; px < size; px++) {
      const u = px / (size - 1); // 0..1 across wing span
      const nx = u * 2.0 - 1.0;

      // Swept tapered triangular envelope matching the cranked-kite wing chord
      const spanLimit = 0.28 + Math.pow(v, 0.65) * 0.68;
      const spanDist = Math.abs(nx) / Math.max(0.18, spanLimit);
      const spanEnv = Math.max(0.0, 1.0 - Math.pow(spanDist, 1.85));

      const leadFade = Math.max(0.0, Math.min(1.0, (v - 0.04) / 0.20));
      const trailFade = Math.max(0.0, Math.min(1.0, (0.96 - v) / 0.42));
      const chordEnv = leadFade * leadFade * trailFade;

      // High-frequency streamwise condensation streaks + soft cross-wing curl
      const warp = (aeroFbm2D(u * 4.5 + seedVal, v * 2.4 - seedVal, 3) - 0.5) * 0.24;
      const streaks = aeroFbm2D((u + warp) * 14.0 + seedVal * 2.1, v * 2.6 + seedVal, 4);
      const micro = aeroFbm2D((u - warp * 0.6) * 26.0, v * 5.2, 3);

      const edgeSafeX = Math.max(0.0, Math.min(1.0, (0.96 - Math.abs(nx)) / 0.22));
      const edgeSafeY = Math.max(0.0, Math.min(1.0, Math.min(v, 1.0 - v) / 0.14));

      const rawDens = spanEnv * chordEnv * (0.28 + streaks * 0.85 + micro * 0.22);
      const dens = Math.max(0.0, Math.min(1.0, (rawDens - 0.14) / 0.72)) * edgeSafeX * edgeSafeY;

      const idx = (py * size + px) * 4;
      d[idx] = 238;
      d[idx + 1] = 246;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(Math.pow(dens, 1.15) * 195);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 2. RADIAL-SOFT LAUNCH CLOUD RUSH PLANE (100% WEBGPU/WEBGL2 MOBILE-SAFE)
// ============================================================================
function createLaunchCloudRushPlane(w, h, tintHex, seedVal, fallbackGlowTex) {
  void seedVal;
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
// 3. PARAMETRIC STEALTH HYPERSONIC AEROSPACE GEOMETRY BUILDERS
//    Nose = +Z (+2.08) | 2D Stealth Nozzles = -Z (-1.58) | Dorsal = +Y
// ============================================================================
function createStealthChinedBodyGeo(isUpper) {
  const segsZ = 48;
  const segsR = 24;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segsZ; i++) {
    const t = i / segsZ;
    const z = -1.58 + t * 3.66;

    const noseSharp = Math.pow(Math.max(0.0, 1.0 - t), 0.82);
    const bodyFlare = 0.28 * Math.exp(-Math.pow((t - 0.34) / 0.24, 2.0));
    const tailPinch = 0.78 + 0.22 * Math.min(1.0, t / 0.20);
    let rx = (0.76 * noseSharp * tailPinch) + bodyFlare * (1.0 - Math.pow(t, 2.2));
    if (t > 0.96) rx *= Math.max(0.012, (1.0 - t) / 0.04);
    rx = Math.max(0.005, rx);

    const longEnv = Math.pow(Math.sin(Math.min(1.0, t * 0.96 + 0.04) * Math.PI), 0.78);
    const dorsalPeak = Math.max(
      0.004,
      longEnv * (0.215 + 0.055 * Math.exp(-Math.pow((t - 0.42) / 0.24, 2.0)))
    );
    const bellyDepth = Math.max(
      0.003,
      Math.pow(Math.sin(Math.min(1.0, t * 0.95 + 0.05) * Math.PI), 0.60) * 0.082
    );

    const chineY = -0.018 + (1.0 - t) * 0.018 - Math.pow(t, 2.4) * 0.032;

    for (let j = 0; j <= segsR; j++) {
      const u = j / segsR;
      const ang = isUpper ? u * Math.PI : Math.PI + u * Math.PI;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);

      const absC = Math.abs(ca);
      const vx = ca * rx;

      let vy;
      if (isUpper) {
        let facetH;
        if (absC > 0.46) {
          const k = (1.0 - absC) / 0.54;
          facetH = k * 0.52;
        } else {
          const k = (0.46 - absC) / 0.46;
          facetH = 0.52 + k * 0.48;
        }
        const engineHump =
          Math.exp(-Math.pow((absC - 0.36) / 0.14, 2.0)) *
          Math.exp(-Math.pow((t - 0.22) / 0.20, 2.0)) *
          0.048;
        vy = chineY + facetH * dorsalPeak + engineHump;
      } else {
        const flatSpan = Math.min(1.0, (1.0 - absC) / 0.26);
        const flatEase = Math.pow(Math.max(0.0, flatSpan), 0.72);
        const subtleKeel = (1.0 - absC) * 0.012 * Math.max(0, -sa);
        vy = chineY - flatEase * bellyDepth - subtleKeel;
      }

      positions.push(vx, vy, z);
      uvs.push(u, t);
    }
  }

  const rowLen = segsR + 1;
  for (let iz = 0; iz < segsZ; iz++) {
    for (let ir = 0; ir < segsR; ir++) {
      const p00 = iz * rowLen + ir;
      const p10 = (iz + 1) * rowLen + ir;
      const p01 = iz * rowLen + (ir + 1);
      const p11 = (iz + 1) * rowLen + (ir + 1);
      indices.push(p00, p01, p11, p00, p11, p10);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createStealthDiamondAirfoilGeo(stations, sideSign = 1) {
  const profile = [
    [0.00,  0.000],
    [0.26,  0.460],
    [0.54,  0.480],
    [1.00,  0.000],
    [0.54, -0.240],
    [0.26, -0.260],
    [0.00,  0.000]
  ];

  const numS = stations.length;
  const numP = profile.length;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let s = 0; s < numS; s++) {
    const st = stations[s];
    const vSpan = s / Math.max(1, numS - 1);
    for (let p = 0; p < numP; p++) {
      const cf = profile[p][0];
      const tf = profile[p][1];
      const vz = st.zLead - cf * st.chord;
      const vy = st.y + tf * st.thick;
      positions.push(st.x, vy, vz);
      uvs.push(p / (numP - 1), vSpan);
    }
  }

  for (let s = 0; s < numS - 1; s++) {
    for (let p = 0; p < numP - 1; p++) {
      const a = s * numP + p;
      const b = (s + 1) * numP + p;
      const c = s * numP + (p + 1);
      const d = (s + 1) * numP + (p + 1);
      if (sideSign > 0) {
        indices.push(a, b, d, a, d, c);
      } else {
        indices.push(a, c, d, a, d, b);
      }
    }
  }

  const capEnds = [
    { idx: 0, flip: sideSign < 0 },
    { idx: numS - 1, flip: sideSign > 0 }
  ];
  for (let ce = 0; ce < capEnds.length; ce++) {
    const stIdx = capEnds[ce].idx;
    const st = stations[stIdx];
    const centerIdx = positions.length / 3;
    positions.push(st.x, st.y, st.zLead - st.chord * 0.45);
    uvs.push(0.5, stIdx === 0 ? 0 : 1);

    const baseOff = stIdx * numP;
    for (let p = 0; p < numP - 1; p++) {
      const v0 = baseOff + p;
      const v1 = baseOff + p + 1;
      if (capEnds[ce].flip) {
        indices.push(centerIdx, v1, v0);
      } else {
        indices.push(centerIdx, v0, v1);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createStealth2DPlumeGeo(lengthZ, halfW, halfH) {
  const segsZ = 14;
  const segsR = 12;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segsZ; i++) {
    const t = i / segsZ;
    const z = -t * lengthZ;
    const wProfile = halfW * (0.84 + 0.24 * Math.sin(t * Math.PI * 0.72)) * Math.pow(1.0 - t, 0.74);
    const hProfile = halfH * (0.86 + 0.20 * Math.sin(t * Math.PI * 0.72)) * Math.pow(1.0 - t, 0.82);

    for (let j = 0; j <= segsR; j++) {
      const u = j / segsR;
      const a = u * Math.PI * 2.0;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.62) * Math.max(0.003, wProfile);
      const sy = Math.sign(sa) * Math.pow(Math.abs(sa), 0.68) * Math.max(0.002, hProfile);
      positions.push(sx, sy, z);
      uvs.push(u, t);
    }
  }

  const rowLen = segsR + 1;
  for (let iz = 0; iz < segsZ; iz++) {
    for (let ir = 0; ir < segsR; ir++) {
      const p00 = iz * rowLen + ir;
      const p10 = (iz + 1) * rowLen + ir;
      const p01 = iz * rowLen + (ir + 1);
      const p11 = (iz + 1) * rowLen + (ir + 1);
      indices.push(p00, p10, p11, p00, p11, p01);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 4. AERO-AI X1 "VALKYRIE" STEALTH UNMANNED ORBITAL SPACECRAFT FACTORY
// ============================================================================

export function createAeroDrone({ scene }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const envTex = createHimalayanEnvMap();
  scene.environment = envTex;

  const studioGroup = new THREE.Group();
  studioGroup.visible = true;
  scene.add(studioGroup);

  const glowTex = createSoftGlowTex();
  const hullTextures = createAerospaceHullTextures();
  const tpsTextures = createThermalTileTextures();
  const compressorTex = createCompressorFanTexture();
  const plasmaPlumeTex = createPlasmaJetPlumeTex();

  // Photorealistic Domain-Warped FBM Aerodynamic Vapor Textures (NO flat discs, NO anime lines!)
  const vaporWispTexA = createTurbulentVaporWispTex(1.7, false);
  const vaporWispTexB = createTurbulentVaporWispTex(5.3, true);
  const vaporWispTexC = createTurbulentVaporWispTex(9.1, false);
  const vaporWispTextures = [vaporWispTexA, vaporWispTexB, vaporWispTexC];
  const lerxVaporTexA = createStreakedLerxVaporTex(2.2);
  const lerxVaporTexB = createStreakedLerxVaporTex(7.6);

  const cloudRushPlanes = [];
  for (let cr = 0; cr < 5; cr++) {
    const cp = createLaunchCloudRushPlane(
      14 + cr * 2.5,
      8 + cr * 1.6,
      0xeef5fc,
      cr * 1.3 + 0.5,
      vaporWispTexA
    );
    studioGroup.add(cp);
    cloudRushPlanes.push(cp);
  }

  const droneRig = new THREE.Group();
  scene.add(droneRig);

  // --------------------------------------------------------------------------
  // 4A. Pearl Ceramic Aerospace Materials (Calibrated for Unified-Sun IMAX Rig)
  // --------------------------------------------------------------------------
  const matDorsalHull = new THREE.MeshPhysicalMaterial({
    color: 0xfcfdff,
    map: hullTextures.albedoTex,
    bumpMap: hullTextures.bumpTex,
    bumpScale: 0.007,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.94,
    clearcoatRoughness: 0.12,
    sheen: 0.42,
    sheenColor: new THREE.Color(0xdcf2ff),
    sheenRoughness: 0.32,
    envMapIntensity: 1.05
  });

  const matWingStealth = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5fa,
    map: hullTextures.albedoTex,
    bumpMap: hullTextures.bumpTex,
    bumpScale: 0.005,
    roughness: 0.24,
    metalness: 0.10,
    clearcoat: 0.90,
    clearcoatRoughness: 0.14,
    sheen: 0.38,
    sheenColor: new THREE.Color(0xe0f2fe),
    sheenRoughness: 0.34,
    envMapIntensity: 1.02
  });

  const matTpsBelly = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tpsTextures.albedoTex,
    bumpMap: tpsTextures.bumpTex,
    bumpScale: 0.014,
    emissive: new THREE.Color(0xff6b1a),
    emissiveMap: tpsTextures.emissiveTex,
    emissiveIntensity: 0.0,
    roughness: 0.52,
    metalness: 0.36,
    envMapIntensity: 0.72
  });

  const matRccLeadingEdge = new THREE.MeshStandardMaterial({
    color: 0x151b26,
    emissive: new THREE.Color(0xff7426),
    emissiveIntensity: 0.0,
    roughness: 0.44,
    metalness: 0.44,
    envMapIntensity: 0.78
  });

  const matTitaniumDark = new THREE.MeshStandardMaterial({
    color: 0x202a3b,
    roughness: 0.32,
    metalness: 0.84,
    envMapIntensity: 1.08
  });

  const matInconelNozzle = new THREE.MeshStandardMaterial({
    color: 0x2e2a32,
    roughness: 0.34,
    metalness: 0.90,
    envMapIntensity: 1.14
  });

  const matSensorCanopy = new THREE.MeshPhysicalMaterial({
    color: 0x050912,
    roughness: 0.05,
    metalness: 0.90,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
    envMapIntensity: 1.50
  });

  const matAiCyan = new THREE.MeshStandardMaterial({
    color: 0xd4f4ff,
    emissive: new THREE.Color(0x22d3ee),
    emissiveIntensity: 1.95,
    roughness: 0.16
  });

  const matCryoTeal = new THREE.MeshStandardMaterial({
    color: 0xccfbf1,
    emissive: new THREE.Color(0x2dd4bf),
    emissiveIntensity: 1.65,
    roughness: 0.18
  });

  const matNavPortRed = new THREE.MeshStandardMaterial({
    color: 0xffd6de,
    emissive: new THREE.Color(0xf43f5e),
    emissiveIntensity: 2.0,
    roughness: 0.20
  });

  const matNavStbdGreen = new THREE.MeshStandardMaterial({
    color: 0xd1fae5,
    emissive: new THREE.Color(0x10b981),
    emissiveIntensity: 2.0,
    roughness: 0.20
  });

  const matPlasmaCore = new THREE.MeshStandardMaterial({
    color: 0xd6f6ff,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.1
  });

  const matCompressorFan = new THREE.MeshStandardMaterial({
    map: compressorTex,
    roughness: 0.30,
    metalness: 0.82
  });

  const droneAiMats = [matAiCyan];
  const droneGlowSprites = [];

  function addHalo(parent, x, y, z, sx, sy, baseOp, colorHex) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color: colorHex,
        transparent: true,
        opacity: baseOp,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    sp.position.set(x, y, z);
    sp.scale.set(sx, sy, 1);
    parent.add(sp);
    droneGlowSprites.push({
      sprite: sp,
      baseOp,
      baseSx: sx,
      baseSy: sy,
      phase: Math.random() * 6.28
    });
  }

  // --------------------------------------------------------------------------
  // 4B. Faceted Stealth Diamond-Chined Lifting-Body + Flush Optical Spine
  // --------------------------------------------------------------------------
  const upperHullMesh = new THREE.Mesh(createStealthChinedBodyGeo(true), matDorsalHull);
  droneRig.add(upperHullMesh);

  const lowerBellyMesh = new THREE.Mesh(createStealthChinedBodyGeo(false), matTpsBelly);
  droneRig.add(lowerBellyMesh);

  const noseCapGeo = new THREE.ConeGeometry(0.14, 0.46, 4);
  noseCapGeo.rotateY(Math.PI / 4);
  noseCapGeo.rotateX(Math.PI / 2);
  noseCapGeo.scale(1.38, 0.40, 1.0);
  const noseCapMesh = new THREE.Mesh(noseCapGeo, matRccLeadingEdge);
  noseCapMesh.position.set(0, -0.044, 1.94);
  droneRig.add(noseCapMesh);

  const stealthVisorGeo = createStealthDiamondAirfoilGeo(
    [
      { x: -0.20, y: 0.088, zLead: 1.04, chord: 0.68, thick: 0.055 },
      { x:  0.00, y: 0.148, zLead: 1.38, chord: 1.06, thick: 0.088 },
      { x:  0.20, y: 0.088, zLead: 1.04, chord: 0.68, thick: 0.055 }
    ],
    1
  );
  droneRig.add(new THREE.Mesh(stealthVisorGeo, matSensorCanopy));

  const aiVisorCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.22, 0.100, 0.94),
    new THREE.Vector3(-0.12, 0.122, 1.24),
    new THREE.Vector3( 0.00, 0.136, 1.44),
    new THREE.Vector3( 0.12, 0.122, 1.24),
    new THREE.Vector3( 0.22, 0.100, 0.94)
  ]);
  droneRig.add(new THREE.Mesh(new THREE.TubeGeometry(aiVisorCurve, 24, 0.008, 6, false), matAiCyan));
  addHalo(droneRig, 0, 0.138, 1.46, 0.56, 0.16, 0.42, 0x22d3ee);

  const droneVisorSweep = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), matAiCyan);
  droneVisorSweep.userData.curve = aiVisorCurve;
  droneRig.add(droneVisorSweep);

  const cryoHousing = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.036, 0.82),
    matTitaniumDark
  );
  cryoHousing.position.set(0, 0.212, -0.06);
  droneRig.add(cryoHousing);

  const cryoGlass = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.024, 0.68),
    matSensorCanopy
  );
  cryoGlass.position.set(0, 0.228, -0.06);
  droneRig.add(cryoGlass);

  const cryoCoreRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.062, 0.008, 6, 6),
    matCryoTeal
  );
  cryoCoreRing.rotation.x = Math.PI / 2;
  cryoCoreRing.position.set(0, 0.240, -0.04);
  droneRig.add(cryoCoreRing);

  const cryoSpineBar = new THREE.Mesh(
    new THREE.BoxGeometry(0.014, 0.012, 0.58),
    matAiCyan
  );
  cryoSpineBar.position.set(0, 0.241, -0.06);
  droneRig.add(cryoSpineBar);

  // --------------------------------------------------------------------------
  // 4C. Stealth Cranked-Kite / Lambda Morphing Wings + Sawtooth Trailing Edges
  // --------------------------------------------------------------------------
  const morphWings = [];
  const controlElevons = [];
  const wingtipMarkers = [];

  [-1, 1].forEach((side) => {
    const strakeStations = [
      { x: side * 0.46, y: -0.008, zLead:  1.06, chord: 2.52, thick: 0.165 },
      { x: side * 0.78, y: -0.010, zLead:  0.48, chord: 1.72, thick: 0.115 },
      { x: side * 1.06, y: -0.006, zLead:  0.04, chord: 1.44, thick: 0.088 }
    ];
    droneRig.add(
      new THREE.Mesh(createStealthDiamondAirfoilGeo(strakeStations, side), matWingStealth)
    );

    const sawTabStations = [
      { x: side * 0.58, y: -0.010, zLead: -1.16, chord: 0.34, thick: 0.042 },
      { x: side * 0.78, y: -0.010, zLead: -1.10, chord: 0.18, thick: 0.032 },
      { x: side * 0.98, y: -0.008, zLead: -1.16, chord: 0.36, thick: 0.038 }
    ];
    droneRig.add(
      new THREE.Mesh(createStealthDiamondAirfoilGeo(sawTabStations, side), matRccLeadingEdge)
    );

    const strakeLeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.30, -0.022,  1.34),
      new THREE.Vector3(side * 0.68, -0.014,  0.64),
      new THREE.Vector3(side * 1.06, -0.006,  0.04)
    ]);
    droneRig.add(
      new THREE.Mesh(new THREE.TubeGeometry(strakeLeCurve, 14, 0.024, 4, false), matRccLeadingEdge)
    );

    const cuffGeo = new THREE.CylinderGeometry(0.14, 0.17, 0.055, 6);
    const hingeCuff = new THREE.Mesh(cuffGeo, matTitaniumDark);
    hingeCuff.position.set(side * 0.88, 0.006, -0.34);
    droneRig.add(hingeCuff);

    const wingPivot = new THREE.Group();
    wingPivot.position.set(side * 0.88, -0.002, -0.34);
    droneRig.add(wingPivot);

    const outerStations = [
      { x: 0.0,         y:  0.000, zLead:  0.40, chord: 1.08, thick: 0.074 },
      { x: side * 0.54, y:  0.012, zLead: -0.06, chord: 0.74, thick: 0.052 },
      { x: side * 1.02, y:  0.022, zLead: -0.46, chord: 0.56, thick: 0.034 },
      { x: side * 1.38, y:  0.030, zLead: -0.78, chord: 0.24, thick: 0.018 }
    ];
    wingPivot.add(
      new THREE.Mesh(createStealthDiamondAirfoilGeo(outerStations, side), matWingStealth)
    );

    const wingBellyPlate = new THREE.Mesh(
      new THREE.BoxGeometry(1.16, 0.010, 0.42),
      matTpsBelly
    );
    wingBellyPlate.position.set(side * 0.60, -0.012, -0.44);
    wingBellyPlate.rotation.y = side * 0.68;
    wingPivot.add(wingBellyPlate);

    const wingLeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0,          0.000,  0.40),
      new THREE.Vector3(side * 0.54,  0.012, -0.06),
      new THREE.Vector3(side * 1.02,  0.022, -0.46),
      new THREE.Vector3(side * 1.38,  0.030, -0.78)
    ]);
    wingPivot.add(
      new THREE.Mesh(new THREE.TubeGeometry(wingLeCurve, 14, 0.017, 4, false), matRccLeadingEdge)
    );

    const wingLedCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.16, 0.034, -0.02),
      new THREE.Vector3(side * 0.68, 0.038, -0.40),
      new THREE.Vector3(side * 1.24, 0.040, -0.78)
    ]);
    wingPivot.add(
      new THREE.Mesh(new THREE.TubeGeometry(wingLedCurve, 12, 0.0055, 4, false), matAiCyan)
    );

    const strobeMat = side > 0 ? matNavPortRed : matNavStbdGreen;
    const strobeColor = side > 0 ? 0xf43f5e : 0x10b981;
    const strobeMesh = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.014, 0.09), strobeMat);
    strobeMesh.position.set(side * 1.37, 0.032, -0.88);
    wingPivot.add(strobeMesh);
    addHalo(wingPivot, side * 1.39, 0.032, -0.90, 0.16, 0.13, 0.24, strobeColor);

    const tipMarker = new THREE.Object3D();
    tipMarker.position.set(side * 1.39, 0.030, -1.04);
    wingPivot.add(tipMarker);
    wingtipMarkers.push(tipMarker);

    const elevonPivot = new THREE.Group();
    elevonPivot.position.set(side * 0.56, 0.008, -0.80);
    elevonPivot.rotation.y = side * 0.66;
    const elevonMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.016, 0.15),
      matTitaniumDark
    );
    elevonMesh.position.set(0, 0, -0.07);
    elevonPivot.add(elevonMesh);
    wingPivot.add(elevonPivot);

    controlElevons.push({ pivot: elevonPivot, side });
    morphWings.push({ pivot: wingPivot, side });
  });

  // --------------------------------------------------------------------------
  // 4D. Low-Observable 52°-Canted Diamond Stealth V-Tails + Split Ruddervators
  // --------------------------------------------------------------------------
  const vTailRudders = [];
  [-1, 1].forEach((side) => {
    const tailAnchor = new THREE.Group();
    tailAnchor.position.set(side * 0.44, 0.095, -0.92);
    tailAnchor.rotation.z = -side * 0.91;
    droneRig.add(tailAnchor);

    const finStations = [
      { x: 0.0,         y: 0.000, zLead:  0.42, chord: 0.96, thick: 0.048 },
      { x: side * 0.34, y: 0.000, zLead:  0.08, chord: 0.66, thick: 0.034 },
      { x: side * 0.66, y: 0.000, zLead: -0.22, chord: 0.34, thick: 0.018 }
    ];
    tailAnchor.add(
      new THREE.Mesh(createStealthDiamondAirfoilGeo(finStations, side), matWingStealth)
    );

    const finLeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.0,         0.0,  0.42),
      new THREE.Vector3(side * 0.34, 0.0,  0.08),
      new THREE.Vector3(side * 0.66, 0.0, -0.22)
    ]);
    tailAnchor.add(
      new THREE.Mesh(new THREE.TubeGeometry(finLeCurve, 10, 0.014, 4, false), matRccLeadingEdge)
    );

    const rudPivot = new THREE.Group();
    rudPivot.position.set(side * 0.28, 0.0, -0.50);
    tailAnchor.add(rudPivot);

    const rudMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.016, 0.14),
      matTitaniumDark
    );
    rudMesh.position.set(0, 0, -0.07);
    rudPivot.add(rudMesh);

    vTailRudders.push({ pivot: rudPivot, side });
  });

  // --------------------------------------------------------------------------
  // 4E. Flush Sawtooth DSI Dorsal Air-Breathing Intakes (Turbofan / Scramjet)
  // --------------------------------------------------------------------------
  const dorsalIntakes = [];
  [-1, 1].forEach((side) => {
    const intakeGroup = new THREE.Group();
    intakeGroup.position.set(side * 0.29, 0.142, 0.14);
    intakeGroup.rotation.y = side * 0.08;
    droneRig.add(intakeGroup);

    const well = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.058, 0.42),
      matSensorCanopy
    );
    well.position.set(0, -0.014, -0.04);
    intakeGroup.add(well);

    const fanDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.086, 0.086, 0.022, 20),
      matCompressorFan
    );
    fanDisc.rotation.x = Math.PI / 2;
    fanDisc.position.set(0, -0.010, -0.18);
    intakeGroup.add(fanDisc);

    const intakeLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.008, 0.014),
      matAiCyan
    );
    intakeLed.position.set(0, 0.012, 0.14);
    intakeLed.scale.setScalar(0.0001);
    intakeGroup.add(intakeLed);

    const doorPivot = new THREE.Group();
    doorPivot.position.set(0, 0.018, -0.24);
    intakeGroup.add(doorPivot);

    const doorPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.21, 0.015, 0.42),
      matTitaniumDark
    );
    doorPlate.position.set(0, 0, 0.21);
    doorPivot.add(doorPlate);

    dorsalIntakes.push({ doorPivot, fanDisc, intakeLed, side, angle: 0 });
  });

  // --------------------------------------------------------------------------
  // 4F. Twin 2D Trapezoidal Stealth Thrust-Vectoring Nozzles + IR Beaver-Tail
  // --------------------------------------------------------------------------
  const plasmaThrusters = [];
  const outerPlumeGeo = createStealth2DPlumeGeo(3.65, 0.148, 0.068);
  const innerPlumeGeo = createStealth2DPlumeGeo(2.25, 0.092, 0.040);

  // Bounding volume box for Desktop WebGPU 3D Raymarched Volumetric Plume
  const volPlumeBoxGeo = new THREE.BoxGeometry(0.88, 0.60, 4.81);
  volPlumeBoxGeo.translate(0.0, 0.0, -2.345);
  const uPlumeTime = uniform(0.0);
  const uPlumePower = uniform(0.0);
  const uPlumeStretch = uniform(0.45);
  const tmpPlumeCamLocal = new THREE.Vector3();

  const beaverTailGeo = createStealthDiamondAirfoilGeo(
    [
      { x: -0.48, y: -0.024, zLead: -1.42, chord: 0.40, thick: 0.036 },
      { x:  0.00, y: -0.016, zLead: -1.46, chord: 0.50, thick: 0.044 },
      { x:  0.48, y: -0.024, zLead: -1.42, chord: 0.40, thick: 0.036 }
    ],
    1
  );
  droneRig.add(new THREE.Mesh(beaverTailGeo, matRccLeadingEdge));

  [-1, 1].forEach((side) => {
    const nozzleGroup = new THREE.Group();
    nozzleGroup.position.set(side * 0.24, 0.032, -1.52);
    droneRig.add(nozzleGroup);

    const sideWallL = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.125, 0.34),
      matInconelNozzle
    );
    sideWallL.position.set(-0.155, 0, -0.06);
    sideWallL.rotation.z = 0.22;
    nozzleGroup.add(sideWallL);

    const sideWallR = new THREE.Mesh(
      new THREE.BoxGeometry(0.036, 0.125, 0.34),
      matInconelNozzle
    );
    sideWallR.position.set(0.155, 0, -0.06);
    sideWallR.rotation.z = -0.22;
    nozzleGroup.add(sideWallR);

    const throatMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.072, 0.08),
      matPlasmaCore
    );
    throatMesh.position.set(0, 0, -0.04);
    nozzleGroup.add(throatMesh);

    const upperPaddle = new THREE.Group();
    upperPaddle.position.set(0, 0.058, 0.06);
    const upMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.29, 0.018, 0.30),
      matInconelNozzle
    );
    upMesh.position.set(0, 0, -0.15);
    upperPaddle.add(upMesh);
    nozzleGroup.add(upperPaddle);

    const lowerPaddle = new THREE.Group();
    lowerPaddle.position.set(0, -0.058, 0.06);
    const loMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.29, 0.018, 0.30),
      matInconelNozzle
    );
    loMesh.position.set(0, 0, -0.15);
    lowerPaddle.add(loMesh);
    nozzleGroup.add(lowerPaddle);

    const plumeRig = new THREE.Group();
    plumeRig.position.set(0, 0, -0.10);
    plumeRig.scale.setScalar(0.0001);
    nozzleGroup.add(plumeRig);

    // Desktop WebGPU: True 3D Raymarched Volumetric Methalox/Plasma Plume
    const uCamLocal = uniform(new THREE.Vector3(0, 0, 5));
    const volPlumeBundle = createTslVolumetricPlumeMaterial(
      uPlumeTime,
      uPlumePower,
      uPlumeStretch,
      uCamLocal,
      isMobile
    );
    let volPlumeMesh = null;
    if (volPlumeBundle.isTsl && volPlumeBundle.mat) {
      volPlumeMesh = new THREE.Mesh(volPlumeBoxGeo, volPlumeBundle.mat);
      volPlumeMesh.frustumCulled = false;
      volPlumeMesh.renderOrder = 4;
      volPlumeMesh.scale.setScalar(0.0001);
      plumeRig.add(volPlumeMesh);
    }

    const outerPlumeMat = new THREE.MeshBasicMaterial({
      map: plasmaPlumeTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const outerPlume = new THREE.Mesh(outerPlumeGeo, outerPlumeMat);
    outerPlume.renderOrder = 4;
    if (volPlumeMesh) outerPlume.scale.setScalar(0.0001);
    plumeRig.add(outerPlume);

    const innerPlumeMat = new THREE.MeshBasicMaterial({
      map: plasmaPlumeTex,
      color: 0xe6f8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const innerPlume = new THREE.Mesh(innerPlumeGeo, innerPlumeMat);
    innerPlume.renderOrder = 4;
    if (volPlumeMesh) innerPlume.scale.setScalar(0.0001);
    plumeRig.add(innerPlume);

    const exitHaloMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const exitHalo = new THREE.Sprite(exitHaloMat);
    exitHalo.position.set(0, 0, -0.14);
    exitHalo.scale.set(0.62, 0.30, 1);
    plumeRig.add(exitHalo);

    const machDiamonds = [];
    for (let m = 0; m < 3; m++) {
      const mdMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: m === 0 ? 0xf0fcff : 0x7dd3fc,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const mdSp = new THREE.Sprite(mdMat);
      const baseZ = -(0.52 + m * 0.68);
      const baseSize = 0.28 - m * 0.05;
      mdSp.position.set(0, 0, baseZ);
      mdSp.scale.set(baseSize * 1.45, baseSize * 0.62, 1);
      plumeRig.add(mdSp);
      machDiamonds.push({ sprite: mdSp, mat: mdMat, baseZ, baseSize });
    }

    plasmaThrusters.push({
      upperPaddle,
      lowerPaddle,
      plumeRig,
      volPlumeMesh,
      uCamLocal,
      outerPlumeMat,
      innerPlumeMat,
      exitHaloMat,
      machDiamonds
    });
  });

  const jetThrusterLight = new THREE.PointLight(0x38bdf8, 0.0, 9.5, 2.0);
  jetThrusterLight.position.set(0, 0.04, -2.15);
  droneRig.add(jetThrusterLight);

  // --------------------------------------------------------------------------
  // 4G. Active Stealth Aerodynamic Speedbrake System (Dorsal Clam-Shell Brake
  //     + Hydraulic Actuator Struts + Twin Inboard Wing Spoileron Airbrakes)
  // --------------------------------------------------------------------------
  const dorsalBrakeWell = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.024, 0.62),
    matSensorCanopy
  );
  dorsalBrakeWell.position.set(0.0, 0.178, -0.78);
  droneRig.add(dorsalBrakeWell);

  const brakeBayLedMat = new THREE.MeshStandardMaterial({
    color: 0xd0f4ff,
    emissive: new THREE.Color(0x38bdf8),
    emissiveIntensity: 0.0,
    roughness: 0.2
  });
  const brakeBayStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.010, 0.46),
    brakeBayLedMat
  );
  brakeBayStrip.position.set(0.0, 0.184, -0.76);
  droneRig.add(brakeBayStrip);

  const dorsalAirbrakePivot = new THREE.Group();
  dorsalAirbrakePivot.position.set(0.0, 0.194, -0.48);
  droneRig.add(dorsalAirbrakePivot);

  const dorsalBrakeGeo = createStealthDiamondAirfoilGeo(
    [
      { x: -0.20, y: 0.004, zLead:  0.00, chord: 0.58, thick: 0.024 },
      { x:  0.00, y: 0.016, zLead:  0.04, chord: 0.68, thick: 0.032 },
      { x:  0.20, y: 0.004, zLead:  0.00, chord: 0.58, thick: 0.024 }
    ],
    1
  );
  dorsalAirbrakePivot.add(new THREE.Mesh(dorsalBrakeGeo, matDorsalHull));

  const dorsalPistons = [];
  [-0.095, 0.095].forEach((px) => {
    const piston = new THREE.Mesh(
      new THREE.CylinderGeometry(0.011, 0.013, 0.36, 8),
      matInconelNozzle
    );
    piston.position.set(px, 0.188, -0.84);
    piston.rotation.x = 0.65;
    piston.scale.set(1.0, 0.001, 1.0);
    droneRig.add(piston);
    dorsalPistons.push(piston);
  });

  const wingAirbrakes = [];
  [-1, 1].forEach((side) => {
    const wbPivot = new THREE.Group();
    wbPivot.position.set(side * 0.78, 0.044, -0.52);
    wbPivot.rotation.y = side * 0.28;
    droneRig.add(wbPivot);

    const wbPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.016, 0.30),
      matWingStealth
    );
    wbPlate.position.set(0, 0, -0.15);
    wbPivot.add(wbPlate);

    const wbEdge = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.008, 0.014),
      brakeBayLedMat
    );
    wbEdge.position.set(0, -0.006, -0.29);
    wbPivot.add(wbEdge);

    wingAirbrakes.push({ pivot: wbPivot, side });
  });

  // --------------------------------------------------------------------------
  // 4H. IMAX VOLUMETRIC FBM AERODYNAMIC CONDENSATION & SNOW-MIST SHEAR
  //     (Replaces anime white lines & flat circular discs with real Top Gun:
  //     Maverick physics: streaked FBM LERX wing condensation veils, swirling
  //     airbrake Karman-vortex cold mist, and 360° camera-facing alpine spray!)
  // --------------------------------------------------------------------------
  const aeroImpactGroup = new THREE.Group();
  aeroImpactGroup.visible = true;
  aeroImpactGroup.scale.setScalar(0.0001);
  droneRig.add(aeroImpactGroup);

  // Layer 1: Dual-Layer Streaked FBM LERX Over-Wing Condensation Veils
  const wingVaporSheets = [];
  [-1, 1].forEach((side) => {
    for (let layer = 0; layer < 2; layer++) {
      const vMat = new THREE.MeshBasicMaterial({
        map: layer === 0 ? lerxVaporTexA : lerxVaporTexB,
        color: layer === 0 ? 0xf2f8ff : 0xdceeff,
        transparent: true,
        opacity: 0.0,
        blending: THREE.NormalBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const vMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.45 + layer * 0.25, 2.35 + layer * 0.35), vMat);
      vMesh.rotation.x = -Math.PI / 2 - 0.055 * (layer + 1);
      vMesh.rotation.z = -side * (0.44 + layer * 0.06);
      vMesh.position.set(
        side * (0.90 + layer * 0.12),
        0.092 + layer * 0.062,
        -0.36 - layer * 0.22
      );
      vMesh.renderOrder = 4;
      aeroImpactGroup.add(vMesh);
      wingVaporSheets.push({
        mesh: vMesh,
        mat: vMat,
        side,
        layer,
        baseY: 0.092 + layer * 0.062,
        baseZ: -0.36 - layer * 0.22
      });
    }
  });

  // Layer 2: 28 Swirling Volumetric FBM Mist Billows Rolling off Active Airbrakes & Chines
  const brakeMistCount = 28;
  const brakeMistPuffs = [];
  for (let bm = 0; bm < brakeMistCount; bm++) {
    const bmMat = new THREE.SpriteMaterial({
      map: vaporWispTextures[bm % vaporWispTextures.length],
      color: bm % 3 === 0 ? 0xdbeeff : 0xf4f9ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.NormalBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(bmMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    aeroImpactGroup.add(sp);

    // 0: dorsal airbrake wake, 1: port spoileron/LERX, 2: stbd spoileron/LERX, 3: chine vortex
    const lane = bm % 4;
    brakeMistPuffs.push({
      sprite: sp,
      mat: bmMat,
      lane,
      side: bm % 2 === 0 ? 1 : -1,
      phase: bm / brakeMistCount,
      jitterX: (aeroHash2D(bm, 2.7) - 0.5) * 0.9,
      jitterY: (aeroHash2D(bm, 6.1) - 0.5) * 0.8,
      speed: 2.3 + aeroHash2D(bm, 4.3) * 1.45,
      baseSz: 0.42 + aeroHash2D(bm, 8.9) * 0.48,
      rotSeed: aeroHash2D(bm, 5.5) * Math.PI * 2.0
    });
  }

  // Layer 3: 24 360° Camera-Facing Wing-Leading-Edge Snow-Mist Impact & Vortex Spray
  //          (Always faces camera cleanly during full 360° Fly-By pan — ZERO flat discs!)
  const snowShearCount = 24;
  const snowShearPuffs = [];
  for (let ss = 0; ss < snowShearCount; ss++) {
    const ssMat = new THREE.SpriteMaterial({
      map: vaporWispTextures[(ss + 1) % vaporWispTextures.length],
      color: ss % 2 === 0 ? 0xf6fbff : 0xdceeff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.NormalBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(ssMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    aeroImpactGroup.add(sp);

    const side = ss % 2 === 0 ? 1 : -1;
    const spanT = aeroHash2D(ss, 3.1);
    snowShearPuffs.push({
      sprite: sp,
      mat: ssMat,
      side,
      startX: side * (0.28 + spanT * 1.58),
      startY: -0.02 + aeroHash2D(ss, 7.3) * 0.14,
      startZ: 1.35 - spanT * 1.75,
      phase: ss / snowShearCount,
      speed: 2.6 + aeroHash2D(ss, 9.7) * 1.55,
      driftX: side * (0.22 + aeroHash2D(ss, 4.9) * 0.36),
      baseSz: 0.34 + aeroHash2D(ss, 1.9) * 0.44,
      rotSeed: aeroHash2D(ss, 6.4) * Math.PI * 2.0
    });
  }

  // Layer 4: 20 Silky Wingtip Condensation Vortex Wisps (Tight trailing swirl off both tips)
  const tipVortexCount = 20;
  const tipVortexPuffs = [];
  for (let tv = 0; tv < tipVortexCount; tv++) {
    const tvMat = new THREE.SpriteMaterial({
      map: vaporWispTexB,
      color: 0xeef7ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.NormalBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(tvMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    aeroImpactGroup.add(sp);

    tipVortexPuffs.push({
      sprite: sp,
      mat: tvMat,
      side: tv % 2 === 0 ? 1 : -1,
      phase: Math.floor(tv / 2) / (tipVortexCount / 2),
      speed: 2.8 + (tv % 3) * 0.25,
      rotSeed: tv * 1.3
    });
  }

  // --------------------------------------------------------------------------
  // 4I. Flush Stealth RCS Vernier Thrusters, IMAX-Balanced Local Lights & Pools
  // --------------------------------------------------------------------------
  const rcsPorts = [];
  const rcsPositions = [
    [-0.42,  0.04,  0.96],
    [ 0.42,  0.04,  0.96],
    [-0.86,  0.03, -0.58],
    [ 0.86,  0.03, -0.58]
  ];
  for (let rc = 0; rc < rcsPositions.length; rc++) {
    const rpMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xbcecff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const rpSp = new THREE.Sprite(rpMat);
    rpSp.position.set(rcsPositions[rc][0], rcsPositions[rc][1], rcsPositions[rc][2]);
    rpSp.scale.set(0.32, 0.32, 1);
    droneRig.add(rpSp);
    rcsPorts.push({ sprite: rpSp, mat: rpMat, phase: rc * 1.65 });
  }

  const droneAmbientLight = new THREE.PointLight(0x7cb2e8, 0.32, 5.8, 2.0);
  droneAmbientLight.position.set(0, -0.72, 0.10);
  droneRig.add(droneAmbientLight);

  const droneFrontLight = new THREE.PointLight(0x22d3ee, 0.46, 3.8, 2.0);
  droneFrontLight.position.set(0, 0.16, 1.56);
  droneRig.add(droneFrontLight);

  const droneTailLight = new THREE.PointLight(0x38bdf8, 0.40, 3.8, 2.0);
  droneTailLight.position.set(0, 0.10, -1.68);
  droneRig.add(droneTailLight);

  droneRig.traverse((obj) => {
    if (obj && obj.isMesh && !obj.isInstancedMesh && obj.material && !obj.material.transparent) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  // WebGPU-Safe Atmospheric Wingtip Vapor Contrail Pool (Uses wispy FBM vapor, NOT round orbs!)
  const trailGroup = new THREE.Group();
  trailGroup.visible = true;
  scene.add(trailGroup);

  const TRAIL_POOL_SIZE = 56;
  const trailSprites = [];
  let trailCursor = 0;
  let wingtipToggle = 0;

  for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
    const spMat = new THREE.SpriteMaterial({
      map: vaporWispTextures[i % vaporWispTextures.length],
      color: 0xe8f4ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.NormalBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(spMat);
    sp.visible = true;
    sp.position.set(0, -9999, 0);
    sp.scale.setScalar(0.0001);
    trailGroup.add(sp);
    trailSprites.push({
      sprite: sp,
      mat: spMat,
      life: 0.0,
      maxLife: 0.92,
      rotSeed: i * 1.17
    });
  }

  const droneSmoothPos = new THREE.Vector3(0.0, 125.0, 250.0);
  const droneSmoothLook = new THREE.Vector3(0.0, 123.5, 210.0);
  const droneLastTrailPos = droneSmoothPos.clone();
  const droneDummy = new THREE.Object3D();
  const tmpTrailSpawn = new THREE.Vector3();
  let droneSmoothBank = 0.0;
  let droneSmoothPitch = 0.08;
  let droneLastTrailDist = 0.0;
  let currentJetPower = 0.0;
  let currentPropBlend = 0.0;
  let currentAirbrake = 0.0;

  droneRig.position.copy(droneSmoothPos);
  droneRig.rotation.set(0.03, 0.12, 0);
  droneRig.scale.setScalar(0.88);

  // --------------------------------------------------------------------------
  // 4J. Aerospace Actuators: Variable-Sweep Stealth Wings, Active Airbrakes,
  //     IMAX Volumetric FBM Condensation / Snow-Mist Shear & Blackbody Heat
  // --------------------------------------------------------------------------
  function setSkidsRetract(retract01) {
    void retract01;
  }

  const tpsColorCool = new THREE.Color(0x6e1406);
  const tpsColorMid = new THREE.Color(0xd94814);
  const tpsColorPeak = new THREE.Color(0xffa95c);
  const tpsWorkingColor = new THREE.Color();

  function setPropulsionState(
    jetPower,
    propBlend,
    t,
    visFactor = 1.0,
    reentryHeat = 0.0,
    bankRad = 0.0,
    pitchRad = 0.0,
    airbrakeDeploy = 0.0,
    snowWindIntensity = 0.0
  ) {
    const jp = Math.max(0.0, Math.min(1.0, jetPower)) * visFactor;
    const pb = Math.max(0.0, Math.min(1.0, propBlend));
    const heat = Math.max(0.0, Math.min(1.0, reentryHeat)) * visFactor;
    const brake = Math.max(0.0, Math.min(1.0, airbrakeDeploy)) * visFactor;
    const aeroWind = Math.max(0.0, Math.min(1.0, snowWindIntensity)) * visFactor;

    currentJetPower = jp;
    currentPropBlend = pb;
    currentAirbrake = brake;

    const morphEase = pb * pb * (3.0 - 2.0 * pb);
    const brakeEase = brake * brake * (3.0 - 2.0 * brake);

    // 1. Variable-Sweep Cranked-Kite Stealth Wings
    for (let w = 0; w < morphWings.length; w++) {
      const mw = morphWings[w];
      mw.pivot.rotation.y = mw.side * (0.40 * (1.0 - morphEase) - 0.04 * morphEase);
    }

    // 2. Live Aerodynamic Control Surfaces + Split V-Tail Deceleration Braking
    for (let e = 0; e < controlElevons.length; e++) {
      const ev = controlElevons[e];
      const rollDeflect = bankRad * ev.side * 0.55;
      const pitchDeflect =
        pitchRad < -0.15
          ? Math.max(-0.42, pitchRad * 0.58)
          : (pitchRad - 0.10) * 0.42;
      const brakeTrim = -brakeEase * 0.14;
      ev.pivot.rotation.x = Math.max(-0.44, Math.min(0.36, rollDeflect + pitchDeflect + brakeTrim));
    }
    for (let v = 0; v < vTailRudders.length; v++) {
      const vr = vTailRudders[v];
      const splitBrake = vr.side * brakeEase * 0.36;
      vr.pivot.rotation.y = Math.max(-0.46, Math.min(0.46, bankRad * 0.44 + splitBrake));
    }

    // 2B. Active Stealth Dorsal Clamshell Airbrake + Twin Wing-Root Spoileron Airbrakes
    dorsalAirbrakePivot.rotation.x = -brakeEase * 0.84;
    brakeBayLedMat.emissiveIntensity = brakeEase * 1.45;
    for (let pi = 0; pi < dorsalPistons.length; pi++) {
      dorsalPistons[pi].scale.set(1.0, Math.max(0.001, brakeEase * 1.15), 1.0);
      dorsalPistons[pi].position.y = 0.184 + brakeEase * 0.135;
    }
    for (let wb = 0; wb < wingAirbrakes.length; wb++) {
      wingAirbrakes[wb].pivot.rotation.x = -brakeEase * 0.70;
    }

    // 3. Flush Sawtooth DSI Dorsal Air-Breathing Intakes
    for (let d = 0; d < dorsalIntakes.length; d++) {
      const di = dorsalIntakes[d];
      di.doorPivot.rotation.x = -morphEase * 0.44;
      di.angle += 0.34 * morphEase;
      di.fanDisc.rotation.z = di.angle * di.side;
      di.intakeLed.scale.setScalar(morphEase > 0.08 ? 1.0 : 0.0001);
    }

    // 3B. IMAX Volumetric FBM Condensation, Airbrake Vortex Wake & Snow-Mist Shear
    const effectiveFlow = Math.max(aeroWind, brakeEase * 0.94) * visFactor;
    if (effectiveFlow > 0.015 && pb > 0.12) {
      aeroImpactGroup.scale.setScalar(1.0);

      // Layer 1: Dual-Layer Streaked FBM Over-Wing LERX Condensation Veil
      const pullFactor = Math.min(1.0, brakeEase * 0.78 + Math.abs(bankRad) * 1.15 + aeroWind * 0.36);
      for (let vs = 0; vs < wingVaporSheets.length; vs++) {
        const sheet = wingVaporSheets[vs];
        const phaseOsc = Math.sin(t * (5.2 + sheet.layer * 2.1) + vs * 1.7);
        const driftZ = ((t * (1.8 + sheet.layer * 0.6) + vs * 0.37) % 1.0) - 0.5;
        sheet.mesh.position.set(
          sheet.side * (0.90 + sheet.layer * 0.12 + brakeEase * 0.06),
          sheet.baseY + brakeEase * 0.045 + phaseOsc * 0.012,
          sheet.baseZ - driftZ * 0.24
        );
        sheet.mesh.scale.set(
          0.88 + brakeEase * 0.24,
          0.90 + effectiveFlow * 0.26,
          1.0
        );
        const layerWeight = sheet.layer === 0 ? 0.36 : 0.24;
        sheet.mat.opacity = Math.min(0.40, pullFactor * layerWeight * (0.84 + 0.16 * phaseOsc) * pb * visFactor);
      }

      // Layer 2: 28 Turbulent Karman-Vortex Cold Mist Billows Rolling off Active Airbrakes
      const brakeWakeVis = Math.max(brakeEase, aeroWind * 0.34) * pb * visFactor;
      for (let bm = 0; bm < brakeMistCount; bm++) {
        const pf = brakeMistPuffs[bm];
        const life = (pf.phase + t * pf.speed) % 1.0;
        const easeOut = 1.0 - Math.pow(1.0 - life, 1.6);

        let ox = 0.0;
        let oy = 0.28 + brakeEase * 0.22;
        let oz = -0.68;
        if (pf.lane === 1) {
          ox = -0.82;
          oy = 0.12 + brakeEase * 0.16;
          oz = -0.62;
        } else if (pf.lane === 2) {
          ox = 0.82;
          oy = 0.12 + brakeEase * 0.16;
          oz = -0.62;
        } else if (pf.lane === 3) {
          ox = pf.side * 0.52;
          oy = 0.14;
          oz = 0.18;
        }

        const swirlAngle = t * 5.4 + bm * 1.1 + life * 4.5;
        const vortexRad = (0.08 + easeOut * 0.42) * (0.65 + brakeEase * 0.55);
        pf.sprite.position.set(
          ox + pf.jitterX * easeOut * 0.65 + Math.cos(swirlAngle) * vortexRad * 0.45,
          oy + life * (0.24 + brakeEase * 0.54) + Math.sin(swirlAngle) * vortexRad * 0.32,
          oz - life * (2.8 + brakeEase * 1.65)
        );
        const sz = pf.baseSz * (0.48 + life * 1.85) * (0.68 + brakeEase * 0.52);
        pf.sprite.scale.set(sz * 1.18, sz * 0.94, 1.0);
        pf.mat.rotation = pf.rotSeed + life * (pf.side * 1.85);

        const env = Math.sin(life * Math.PI) * Math.pow(1.0 - life, 0.55);
        pf.mat.opacity = Math.min(0.32, env * 0.28 * brakeWakeVis);
      }

      // Layer 3: 24 360° Camera-Facing Snow-Mist Leading-Edge Impact & Shear Billows
      const shearVis = Math.max(aeroWind * 0.85, brakeEase * 0.90) * pb * visFactor;
      for (let ss = 0; ss < snowShearCount; ss++) {
        const sn = snowShearPuffs[ss];
        const life = (sn.phase + t * sn.speed) % 1.0;
        const easeOut = 1.0 - Math.pow(1.0 - life, 1.5);
        const upwash = Math.sin(life * Math.PI) * (0.14 + brakeEase * 0.34);

        sn.sprite.position.set(
          sn.startX + sn.driftX * easeOut + Math.sin(t * 7.0 + ss) * 0.06 * life,
          sn.startY + upwash + life * 0.18,
          sn.startZ - life * 3.85
        );
        const sz = sn.baseSz * (0.42 + life * 1.72) * (0.72 + effectiveFlow * 0.45);
        sn.sprite.scale.set(sz * 1.24, sz * 0.90, 1.0);
        sn.mat.rotation = sn.rotSeed + life * (sn.side * 1.45);

        const env = Math.sin(life * Math.PI) * (1.0 - life * 0.35);
        sn.mat.opacity = Math.min(0.28, env * 0.24 * shearVis);
      }

      // Layer 4: 20 Silky Wingtip Condensation Vortex Wisps (Tight trailing spiral off tips)
      const tipVis = Math.min(1.0, (0.35 + brakeEase * 0.65 + Math.abs(bankRad) * 1.4)) * pb * visFactor;
      const tipXBase = 2.16 - (1.0 - morphEase) * 0.46;
      for (let tv = 0; tv < tipVortexCount; tv++) {
        const vp = tipVortexPuffs[tv];
        const life = (vp.phase + t * vp.speed) % 1.0;
        const spiralA = life * 8.5 + t * 6.0;
        const spiralR = 0.02 + life * 0.16;

        vp.sprite.position.set(
          vp.side * tipXBase + Math.cos(spiralA) * spiralR,
          0.028 + Math.sin(spiralA) * spiralR + life * 0.08,
          -1.26 - life * 3.4
        );
        const sz = 0.16 + life * 0.62;
        vp.sprite.scale.set(sz * 1.15, sz * 0.92, 1.0);
        vp.mat.rotation = vp.rotSeed + life * vp.side * 2.4;

        const env = Math.sin(life * Math.PI) * (1.0 - life * 0.45);
        vp.mat.opacity = Math.min(0.22, env * 0.20 * tipVis);
      }
    } else {
      aeroImpactGroup.scale.setScalar(0.0001);
      for (let vs = 0; vs < wingVaporSheets.length; vs++) wingVaporSheets[vs].mat.opacity = 0.0;
      for (let bm = 0; bm < brakeMistCount; bm++) {
        brakeMistPuffs[bm].sprite.scale.setScalar(0.0001);
        brakeMistPuffs[bm].mat.opacity = 0.0;
      }
      for (let ss = 0; ss < snowShearCount; ss++) {
        snowShearPuffs[ss].sprite.scale.setScalar(0.0001);
        snowShearPuffs[ss].mat.opacity = 0.0;
      }
      for (let tv = 0; tv < tipVortexCount; tv++) {
        tipVortexPuffs[tv].sprite.scale.setScalar(0.0001);
        tipVortexPuffs[tv].mat.opacity = 0.0;
      }
    }

    // 5. Twin 2D Trapezoidal Stealth Vectoring Nozzles & 3D Volumetric Raymarched Plumes
    const cruiseCore = pb * 0.30 * visFactor;
    const effectiveBurn = Math.max(jp, cruiseCore);
    matPlasmaCore.emissiveIntensity = (0.35 + effectiveBurn * 3.4) * visFactor;
    jetThrusterLight.intensity = jp * 2.4 + cruiseCore * 0.78;

    uPlumeTime.value = t;
    uPlumePower.value = effectiveBurn;

    const pitchVec = Math.max(-0.18, Math.min(0.18, (pitchRad - 0.14) * 0.42));
    const throttleOpen = effectiveBurn * 0.08;

    if (effectiveBurn > 0.01) {
      const harmonic = 0.94 + 0.06 * Math.sin(t * 26.0);
      const lenScale = (0.24 + jp * 1.18 + cruiseCore * 0.34) * harmonic;
      const wScale = 0.80 + jp * 0.24 + cruiseCore * 0.10;
      const hScale = 0.65 + jp * 0.42 + cruiseCore * 0.16;
      uPlumeStretch.value = Math.min(1.45, lenScale);

      for (let i = 0; i < plasmaThrusters.length; i++) {
        const pt = plasmaThrusters[i];
        pt.upperPaddle.rotation.x = pitchVec + throttleOpen;
        pt.lowerPaddle.rotation.x = pitchVec - throttleOpen;
        pt.plumeRig.rotation.x = pitchVec;

        if (pt.volPlumeMesh) {
          // Keep volumetric bounding box at exact unit scale so 3D raymarch math stays distortion-free
          pt.plumeRig.scale.setScalar(1.0);
          pt.volPlumeMesh.scale.setScalar(1.0);
          pt.outerPlumeMat.opacity = 0.0;
          pt.innerPlumeMat.opacity = 0.0;
          pt.exitHaloMat.opacity = (0.36 * jp + 0.18 * cruiseCore) * harmonic * visFactor;
          for (let m = 0; m < pt.machDiamonds.length; m++) {
            pt.machDiamonds[m].mat.opacity = 0.0;
          }
        } else {
          // Seamless Mobile Fallback (ClampToEdgeWrapping — zero mid-plume wrap seam!)
          pt.plumeRig.scale.set(wScale, hScale, lenScale);
          pt.outerPlumeMat.opacity = (0.54 * jp + 0.32 * cruiseCore) * visFactor;
          pt.innerPlumeMat.opacity = (0.68 * jp + 0.42 * cruiseCore) * visFactor;
          pt.exitHaloMat.opacity = (0.44 * jp + 0.22 * cruiseCore) * harmonic * visFactor;

          for (let m = 0; m < pt.machDiamonds.length; m++) {
            const md = pt.machDiamonds[m];
            const pulse = 0.88 + 0.12 * Math.sin(t * 22.0 + m * 1.9);
            md.sprite.position.z = md.baseZ * (0.42 + jp * 0.62 + cruiseCore * 0.18);
            const sc = md.baseSize * (0.52 + jp * 0.56 + cruiseCore * 0.20) * pulse;
            md.sprite.scale.set(sc * 1.45, sc * 0.62, 1);
            md.mat.opacity = (0.56 - m * 0.15) * (jp + cruiseCore * 0.45) * visFactor;
          }
        }
      }
    } else {
      for (let i = 0; i < plasmaThrusters.length; i++) {
        const pt = plasmaThrusters[i];
        pt.upperPaddle.rotation.x = 0.0;
        pt.lowerPaddle.rotation.x = 0.0;
        pt.plumeRig.scale.setScalar(0.0001);
        if (pt.volPlumeMesh) pt.volPlumeMesh.scale.setScalar(0.0001);
        pt.outerPlumeMat.opacity = 0.0;
        pt.innerPlumeMat.opacity = 0.0;
        pt.exitHaloMat.opacity = 0.0;
        for (let m = 0; m < pt.machDiamonds.length; m++) {
          pt.machDiamonds[m].mat.opacity = 0.0;
        }
      }
    }

    // 6. Subtle Cold-Gas RCS Vernier Micro-Puffs in Vacuum
    const rcsActive = (1.0 - pb) * (jp > 0.05 || heat > 0.05 ? 1.0 : 0.35) * visFactor;
    for (let rc = 0; rc < rcsPorts.length; rc++) {
      const rp = rcsPorts[rc];
      const puff = Math.pow(Math.max(0.0, Math.sin(t * 4.8 + rp.phase)), 8.0);
      rp.mat.opacity = puff * 0.24 * rcsActive;
      rp.sprite.scale.setScalar(0.22 + puff * 0.20);
    }

    // 7. Hexagonal RCC Heat-Shield Belly & Leading-Edge 1,800°C Blackbody Glow
    if (heat > 0.005) {
      if (heat < 0.52) {
        tpsWorkingColor.lerpColors(tpsColorCool, tpsColorMid, heat / 0.52);
      } else {
        tpsWorkingColor.lerpColors(tpsColorMid, tpsColorPeak, (heat - 0.52) / 0.48);
      }
      matTpsBelly.emissive.copy(tpsWorkingColor);
      matTpsBelly.emissiveIntensity = Math.pow(heat, 1.35) * 2.25;
      matRccLeadingEdge.emissive.copy(tpsWorkingColor);
      matRccLeadingEdge.emissiveIntensity = Math.pow(heat, 1.25) * 2.55;
    } else {
      matTpsBelly.emissiveIntensity = 0.0;
      matRccLeadingEdge.emissiveIntensity = 0.0;
    }
  }

  function syncVolumetricPlumeCameras(camPos) {
    if (!camPos || uPlumePower.value <= 0.01) return;
    droneRig.updateMatrixWorld(true);
    for (let i = 0; i < plasmaThrusters.length; i++) {
      const pt = plasmaThrusters[i];
      if (!pt.volPlumeMesh) continue;
      pt.volPlumeMesh.worldToLocal(tmpPlumeCamLocal.copy(camPos));
      pt.uCamLocal.value.copy(tmpPlumeCamLocal);
    }
  }

  function resetTrail() {
    droneLastTrailDist = 0;
    for (let i = 0; i < trailSprites.length; i++) {
      trailSprites[i].life = 0;
      trailSprites[i].sprite.position.set(0, -9999, 0);
      trailSprites[i].sprite.scale.setScalar(0.0001);
      trailSprites[i].mat.opacity = 0;
    }
  }

  function updateTrailPool({ dt, spawnActive, spawnInterval, camPos }) {
    if (spawnActive) {
      droneLastTrailDist += droneRig.position.distanceTo(droneLastTrailPos);
      droneLastTrailPos.copy(droneRig.position);

      if (droneLastTrailDist >= spawnInterval) {
        droneLastTrailDist = 0;

        const tipMarker = wingtipMarkers[wingtipToggle % wingtipMarkers.length];
        wingtipToggle++;
        tipMarker.getWorldPosition(tmpTrailSpawn);

        const slot = trailSprites[trailCursor];
        trailCursor = (trailCursor + 1) % TRAIL_POOL_SIZE;
        slot.life = 0.95;
        slot.maxLife = 0.95;
        slot.sprite.position.copy(tmpTrailSpawn);
        slot.mat.color.setHex(0xeaf5ff);
        slot.sprite.scale.setScalar(0.22);
      }
    } else {
      droneLastTrailPos.copy(droneRig.position);
      droneLastTrailDist = 0;
    }

    for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
      const slot = trailSprites[i];
      if (slot.life <= 0) continue;
      slot.life -= dt;
      if (slot.life <= 0) {
        slot.sprite.position.set(0, -9999, 0);
        slot.sprite.scale.setScalar(0.0001);
        slot.mat.opacity = 0;
        continue;
      }
      const age01 = 1.0 - slot.life / slot.maxLife;
      const distCam = camPos ? slot.sprite.position.distanceTo(camPos) : 12.0;
      const nearFade = Math.max(0, Math.min(1, (distCam - 3.4) / 4.2));
      const farFade = 1.0 - Math.max(0, Math.min(1, (distCam - 28.0) / 72.0));
      const lifeAlpha = Math.sin(age01 * Math.PI) * 0.16 * (1.0 - age01 * 0.35);
      slot.mat.opacity = lifeAlpha * nearFade * farFade;
      slot.mat.rotation = slot.rotSeed + age01 * 1.4;
      slot.sprite.scale.setScalar(0.20 + age01 * 0.56);
    }
  }

  function updateAmbientPulse({ t, chargeProgress = 1.0, isIdle = false, visFactor = 1.0 }) {
    if (droneVisorSweep && droneVisorSweep.userData.curve) {
      droneVisorSweep.userData.curve.getPointAt(
        0.5 + 0.44 * Math.sin(t * 2.4),
        droneVisorSweep.position
      );
    }
    const ledBreath = 0.72 + 0.28 * Math.sin(t * 3.0);
    const emissiveGoal = isIdle
      ? 0.85 + chargeProgress * (1.35 + ledBreath * 0.85)
      : 1.95 + ledBreath * 0.85;
    for (let am = 0; am < droneAiMats.length; am++) {
      droneAiMats[am].emissiveIntensity = emissiveGoal * visFactor;
    }
    matCryoTeal.emissiveIntensity = (1.1 + chargeProgress * 0.75 + ledBreath * 0.45) * visFactor;

    for (let gi = 0; gi < droneGlowSprites.length; gi++) {
      const gs = droneGlowSprites[gi];
      const pulseK = 0.74 + 0.26 * Math.sin(t * 3.2 + gs.phase);
      gs.sprite.material.opacity = gs.baseOp * pulseK * visFactor;
      const scK = (0.92 + pulseK * 0.20) * Math.max(0.001, visFactor);
      gs.sprite.scale.set(gs.baseSx * scK, gs.baseSy * scK, 1);
    }
    droneFrontLight.intensity = 0.46 * visFactor;
    droneTailLight.intensity = 0.40 * visFactor;
  }

  // --------------------------------------------------------------------------
  // 4K. Phase A1 — Space Data Center Launch Bay Idle Pose
  // --------------------------------------------------------------------------
  function updateIdlePose({ dt, t, idlePose, chargeProgress, camPos }) {
    studioGroup.visible = true;
    droneRig.visible = true;
    droneRig.scale.setScalar(0.88);
    setSkidsRetract(0.0);

    const isSpaceDock = Boolean(idlePose && idlePose.inSpace);
    const propBlend = isSpaceDock ? 0.0 : 1.0;
    const idleJetPreGlow = isSpaceDock ? chargeProgress * 0.16 : 0.0;

    setPropulsionState(idleJetPreGlow, propBlend, t, 1.0, 0.0, 0.0, 0.0);

    droneRig.rotation.order = 'YXZ';
    droneRig.position.copy(idlePose.dronePos);
    droneRig.rotation.set(idlePose.droneRotX, idlePose.droneRotY, idlePose.droneRotZ);
    syncVolumetricPlumeCameras(camPos);

    droneAmbientLight.color.setHex(isSpaceDock ? 0x38bdf8 : 0x8ab8e6);
    droneAmbientLight.intensity = isSpaceDock ? 0.44 : 0.32;

    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      cloudRushPlanes[rc].scale.setScalar(0.0001);
    }
    updateAmbientPulse({ t, chargeProgress, isIdle: true, visFactor: 1.0 });
    void dt;
  }

  // --------------------------------------------------------------------------
  // 4L. Phase A2 — Orbital Release -> Rear (-Z) Plasma Burn -> NASA High-AoA
  //                Re-Entry -> Low-G Aerobraking Flare -> Everest Approach
  // --------------------------------------------------------------------------
  function updateTakeoffPose({ dt, t, takeoffData, camPos }) {
    studioGroup.visible = true;
    droneRig.visible = true;
    droneRig.scale.setScalar(0.88);

    const jetPower =
      typeof takeoffData.jetPower === 'number' ? takeoffData.jetPower : 0.0;
    const propBlend =
      typeof takeoffData.propBlend === 'number' ? takeoffData.propBlend : 1.0;
    const reentryHeat =
      typeof takeoffData.reentryHeat === 'number' ? takeoffData.reentryHeat : 0.0;
    const airbrakeDeploy =
      typeof takeoffData.airbrakeDeploy === 'number' ? takeoffData.airbrakeDeploy : 0.0;
    const snowWindIntensity =
      typeof takeoffData.snowWindIntensity === 'number' ? takeoffData.snowWindIntensity : 0.0;

    setPropulsionState(
      jetPower,
      propBlend,
      t,
      1.0,
      reentryHeat,
      takeoffData.rollRad || 0.0,
      takeoffData.divePitchOffset || 0.0,
      airbrakeDeploy,
      snowWindIntensity
    );

    droneRig.position.copy(takeoffData.dronePos);
    setSkidsRetract(takeoffData.skidsRetract);

    if (takeoffData.useTangentAlign && takeoffData.droneLookTarget) {
      droneDummy.position.copy(takeoffData.dronePos);
      droneDummy.lookAt(takeoffData.droneLookTarget);
      if (typeof takeoffData.divePitchOffset === 'number') {
        droneDummy.rotateX(takeoffData.divePitchOffset);
      }
      if (typeof takeoffData.rollRad === 'number') {
        droneDummy.rotateZ(takeoffData.rollRad);
      }
      droneRig.quaternion.slerp(droneDummy.quaternion, 1 - Math.exp(-dt * 11.0));
    } else {
      droneRig.rotation.order = 'YXZ';
      droneDummy.position.copy(takeoffData.droneAnchorTarget || takeoffData.dronePos);
      if (takeoffData.droneLookTarget) {
        droneDummy.lookAt(takeoffData.droneLookTarget);
      }
      droneDummy.rotateX(0.14);

      droneRig.rotation.set(takeoffData.pitchRad || 0, takeoffData.yawRad || 0, takeoffData.rollRad || 0);
      if (takeoffData.alignK > 0.001) {
        droneRig.quaternion.slerp(droneDummy.quaternion, takeoffData.alignK);
      }
    }

    // Lock 3D Volumetric Thruster Raymarch camera coordinates to exact post-slerp world matrix
    syncVolumetricPlumeCameras(camPos);

    if (reentryHeat > 0.12) {
      droneAmbientLight.color.setHex(0xff7e30);
      droneAmbientLight.intensity = 0.42 + reentryHeat * 0.86;
    } else if (jetPower > 0.2) {
      droneAmbientLight.color.setHex(0x3894e8);
      droneAmbientLight.intensity = 0.36 + jetPower * 0.34;
    } else {
      droneAmbientLight.color.setHex(0x8ab8e6);
      droneAmbientLight.intensity = 0.32;
    }

    updateTrailPool({
      dt,
      spawnActive: propBlend > 0.65,
      spawnInterval: 0.24,
      camPos
    });

    const rushEnv = takeoffData.cloudRushEnv || 0.0;
    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      const rp = cloudRushPlanes[rc];
      if (rushEnv > 0.01) {
        rp.scale.setScalar(1.0);
        rp.position.set(
          takeoffData.dronePos.x + (rc - 2) * 2.4,
          takeoffData.dronePos.y - 4.0 + (rc - 2) * 1.2,
          takeoffData.dronePos.z - 6.0 - rc * 3.5
        );
        const opVal = rushEnv * Math.max(0.03, 0.16 - rc * 0.025);
        rp.userData.mat.opacity = opVal;
      } else {
        rp.scale.setScalar(0.0001);
      }
    }

    updateAmbientPulse({ t, chargeProgress: 1.0, isIdle: false, visFactor: 1.0 });
  }

  // --------------------------------------------------------------------------
  // 4M. Phase B — Everest Atmospheric Flight -> Aurora Dive -> Diamond Fusion
  // --------------------------------------------------------------------------
  function handoffToCinema(initialLook) {
    studioGroup.visible = true;
    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      cloudRushPlanes[rc].scale.setScalar(0.0001);
    }
    droneRig.visible = true;
    droneRig.scale.setScalar(0.88);
    droneSmoothPos.copy(droneRig.position);
    droneLastTrailPos.copy(droneRig.position);
    if (initialLook) droneSmoothLook.copy(initialLook);
    droneSmoothBank = 0.0;
    droneSmoothPitch = 0.14;
    setSkidsRetract(1.0);
    setPropulsionState(0.0, 1.0, 0.0, 1.0, 0.0, 0.0, 0.14);
    resetTrail();
  }

  function updateCinemaPose({
    dt,
    t,
    activeShot,
    showFlyingDrone,
    droneVisibleFactor = 1.0,
    droneWorldPos,
    droneLookTarget,
    droneScaleTarget,
    camPos,
    scrollVel,
    auroraEnv,
    airbrakeDeploy = 0.0,
    snowWindIntensity = 0.55
  }) {
    setSkidsRetract(1.0);
    const visFactor = showFlyingDrone ? Math.max(0, Math.min(1, droneVisibleFactor)) : 0.0;
    droneRig.visible = showFlyingDrone;

    if (auroraEnv > 0.25) {
      droneAmbientLight.color.setHex(0x5eead4);
      droneAmbientLight.intensity = 0.56 * visFactor;
    } else {
      droneAmbientLight.color.setHex(0x8ab8e6);
      droneAmbientLight.intensity = 0.34 * visFactor;
    }

    const jumpReset = droneSmoothPos.distanceTo(droneWorldPos) > 18.0;
    const dronePosLerp = jumpReset ? 1.0 : 1 - Math.exp(-dt * 8.2);
    droneSmoothPos.lerp(droneWorldPos, dronePosLerp);
    droneSmoothLook.lerp(droneLookTarget, jumpReset ? 1.0 : 1 - Math.exp(-dt * 7.5));

    const rawTurn = droneLookTarget.x - droneWorldPos.x;
    const targetBank = Math.max(-0.38, Math.min(0.38, -rawTurn * 0.16));
    const targetPitch =
      activeShot === 'impact' ? 0.22 : 0.08 + Math.min(0.08, scrollVel * 1.2);

    droneSmoothBank += (targetBank - droneSmoothBank) * (1 - Math.exp(-dt * 5.2));
    droneSmoothPitch += (targetPitch - droneSmoothPitch) * (1 - Math.exp(-dt * 5.2));

    const auroraBoost = activeShot === 'impact' ? 0.55 : 0.0;
    const dynamicBrake =
      activeShot === 'impact'
        ? 0.0
        : Math.max(airbrakeDeploy, Math.min(0.72, Math.abs(droneSmoothBank) * 1.55));
    const dynamicSnowWind =
      activeShot === 'impact'
        ? 0.0
        : Math.max(0.28, snowWindIntensity + dynamicBrake * 0.42);

    setPropulsionState(
      auroraBoost,
      1.0,
      t,
      visFactor,
      0.0,
      droneSmoothBank,
      droneSmoothPitch,
      dynamicBrake,
      dynamicSnowWind
    );

    droneRig.position.copy(droneSmoothPos);
    droneDummy.position.copy(droneSmoothPos);
    droneDummy.lookAt(droneSmoothLook);
    droneDummy.rotateX(droneSmoothPitch);
    droneDummy.rotateZ(droneSmoothBank);

    if (jumpReset) {
      droneRig.quaternion.copy(droneDummy.quaternion);
    } else {
      droneRig.quaternion.slerp(droneDummy.quaternion, 1 - Math.exp(-dt * 8.0));
    }

    droneRig.scale.setScalar(Math.max(0.0001, droneScaleTarget));
    syncVolumetricPlumeCameras(camPos);

    updateTrailPool({
      dt,
      spawnActive: visFactor > 0.35 && activeShot !== 'fpv',
      spawnInterval: 0.20,
      camPos
    });

    updateAmbientPulse({ t, chargeProgress: 1.0, isIdle: false, visFactor });
  }

  function getTelemetryState() {
    return {
      bank: droneSmoothBank,
      pitch: droneSmoothPitch,
      jetPower: currentJetPower,
      propBlend: currentPropBlend,
      airbrakeDeploy: currentAirbrake,
      position: droneRig.position,
      quaternion: droneRig.quaternion
    };
  }

  function dispose() {
    try {
      envTex.dispose();
      glowTex.dispose();
      hullTextures.albedoTex.dispose();
      hullTextures.bumpTex.dispose();
      tpsTextures.albedoTex.dispose();
      tpsTextures.bumpTex.dispose();
      tpsTextures.emissiveTex.dispose();
      compressorTex.dispose();
      plasmaPlumeTex.dispose();
      vaporWispTexA.dispose();
      vaporWispTexB.dispose();
      vaporWispTexC.dispose();
      lerxVaporTexA.dispose();
      lerxVaporTexB.dispose();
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
