```javascript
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
 *             • Faceted Diamond-Chined Stealth Lifting-Body Airframe (no chin pod!)
 *             • Satin Radar-Absorbent Titanium-Graphite Skin & Sawtooth Hatches
 *             • Flush Hexagonal RCC Heat-Shield Belly (1,800°C Blackbody Glow)
 *             • Cranked-Kite / Lambda Stealth Morphing Wings + Sawtooth Edges
 *             • Low-Observable 52°-Canted Diamond V-Tails & Split-Rudder Brakes
 *             • Twin 2D Trapezoidal Stealth Vectoring Nozzles + IR Beaver-Tail
 *             • Flush Sawtooth DSI Dorsal Air-Breathing Intakes & Active Airbrakes
 *             • Aerodynamic LERX Vapor, Wind-Shear & Snow-Mist Impact VFX
 *           100% API-compatible with main.js, cameraDirector.js & spaceDataCenter.js
 *           and 100% WebGPU-safe (permanent pools using 0.0001 scale-fade).
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
  vec2,
  float,
  length,
  smoothstep,
  dot,
  fract,
  floor,
  mix
} from 'three/tsl';
import { UNIFIED_SUN_DIR } from '../engine/renderer.js';

// Fallback solar vector strictly matching UNIFIED_SUN_DIR (+0.76, +0.27, -0.34)
const MASTER_SUN_VEC = (
  UNIFIED_SUN_DIR || new THREE.Vector3(0.76, 0.27, -0.34)
)
  .clone()
  .normalize();

// ============================================================================
// 1. UNIFIED-SUN EQUIRECTANGULAR ENV MAP & AEROSPACE PBR TEXTURES
// ============================================================================

/**
 * Generates an Equirectangular Reflection Map whose solar highlight, warm
 * Himalayan horizon band, opposite sapphire sky lobe, and lower-hemisphere
 * snow/Earthshine bounce align 1:1 with UNIFIED_SUN_DIR (+0.76, +0.27, -0.34).
 * Uses Three.js equirectUv convention:
 *   u = atan2(dir.z, dir.x) / (2π) + 0.5
 *   v = asin(dir.y) / π + 0.5   ->   canvas py = (1 - v) * height (flipY = true)
 */
export function createHimalayanEnvMap() {
  const width = 1024;
  const height = 512;
  const cv = document.createElement('canvas');
  cv.width = width;
  cv.height = height;
  const ctx = cv.getContext('2d');

  // 1. Stratospheric zenith -> crisp alpine horizon -> deep glacial ground base
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0.00, '#061128');
  bg.addColorStop(0.26, '#183768');
  bg.addColorStop(0.45, '#5478a8');
  bg.addColorStop(0.51, '#8eaed0');
  bg.addColorStop(0.60, '#3c577d');
  bg.addColorStop(0.80, '#1a2c47');
  bg.addColorStop(1.00, '#0a1426');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // 2. Exact Equirectangular pixel coordinates of MASTER_SUN_VEC
  const sunU = Math.atan2(MASTER_SUN_VEC.z, MASTER_SUN_VEC.x) / (Math.PI * 2.0) + 0.5;
  const sunV = Math.asin(Math.max(-1.0, Math.min(1.0, MASTER_SUN_VEC.y))) / Math.PI + 0.5;
  const sunPx = sunU * width;
  const sunPy = (1.0 - sunV) * height;

  // Opposite sky azimuth for cool sapphire counter-reflection on shaded stealth facets
  const oppU = (sunU + 0.5) % 1.0;
  const oppPx = oppU * width;

  // Seamless wrap-safe radial painter (draws at x, x - width, x + width)
  const drawWrappedRadial = (cx, cy, r0, r1, stops) => {
    for (let shift = -1; shift <= 1; shift++) {
      const x = cx + shift * width;
      if (x + r1 < 0 || x - r1 > width) continue;
      const g = ctx.createRadialGradient(x, cy, r0, x, cy, r1);
      for (let i = 0; i < stops.length; i++) {
        g.addColorStop(stops[i][0], stops[i][1]);
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
    }
  };

  // 3. Primary Solar Specular Corona & Golden Alpenglow Scatter (exact sun azimuth!)
  drawWrappedRadial(sunPx, sunPy, 6, 265, [
    [0.00, 'rgba(255, 246, 232, 0.98)'],
    [0.10, 'rgba(255, 224, 186, 0.88)'],
    [0.32, 'rgba(244, 174, 126, 0.54)'],
    [0.68, 'rgba(176, 132, 146, 0.18)'],
    [1.00, 'rgba(28, 58, 108, 0.00)']
  ]);

  // Crisp concentrated sun disc for razor metallic specular highlights on stealth chines
  drawWrappedRadial(sunPx, sunPy, 1, 34, [
    [0.00, 'rgba(255, 255, 250, 1.00)'],
    [0.38, 'rgba(255, 236, 206, 0.85)'],
    [1.00, 'rgba(255, 212, 168, 0.00)']
  ]);

  // 4. Opposite Sky Cool High-Altitude Sapphire Counter-Lobe (gives shadow facets depth)
  drawWrappedRadial(oppPx, height * 0.43, 18, 250, [
    [0.00, 'rgba(112, 166, 232, 0.44)'],
    [0.45, 'rgba(64, 114, 186, 0.24)'],
    [1.00, 'rgba(16, 36, 72, 0.00)']
  ]);

  // 5. Lower-Hemisphere Sunlit Snow & Rayleigh Earthshine Bounce
  drawWrappedRadial(sunPx, height * 0.68, 16, 280, [
    [0.00, 'rgba(182, 210, 238, 0.52)'],
    [0.45, 'rgba(108, 152, 202, 0.28)'],
    [1.00, 'rgba(20, 38, 66, 0.00)']
  ]);

  const snowFloor = ctx.createLinearGradient(0, height * 0.58, 0, height);
  snowFloor.addColorStop(0.0, 'rgba(136, 178, 218, 0.30)');
  snowFloor.addColorStop(0.55, 'rgba(72, 114, 162, 0.22)');
  snowFloor.addColorStop(1.0, 'rgba(16, 32, 56, 0.00)');
  ctx.fillStyle = snowFloor;
  ctx.fillRect(0, height * 0.58, width, height * 0.42);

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
 * Generates next-gen Stealth RAM (Radar-Absorbent Material) dorsal composite
 * skin textures: satin Arctic-Titanium stealth panels, dark graphite radar-edge
 * tape, sawtooth (chevron) maintenance hatches, and subtle aerospace stencils.
 */
function createAerospaceHullTextures() {
  const size = 1024;
  const cvA = document.createElement('canvas');
  cvA.width = size;
  cvA.height = size;
  const ctxA = cvA.getContext('2d');

  const cvB = document.createElement('canvas');
  cvB.width = size;
  cvB.height = size;
  const ctxB = cvB.getContext('2d');

  const gradA = ctxA.createLinearGradient(0, 0, 0, size);
  gradA.addColorStop(0.00, '#788496');
  gradA.addColorStop(0.22, '#9aa6b8');
  gradA.addColorStop(0.70, '#a8b4c4');
  gradA.addColorStop(1.00, '#6a7688');
  ctxA.fillStyle = gradA;
  ctxA.fillRect(0, 0, size, size);

  ctxB.fillStyle = '#848484';
  ctxB.fillRect(0, 0, size, size);

  const noseBand = ctxA.createLinearGradient(0, 0, 0, size * 0.16);
  noseBand.addColorStop(0.0, '#141923');
  noseBand.addColorStop(0.65, '#1f2836');
  noseBand.addColorStop(1.0, 'rgba(31, 40, 54, 0.0)');
  ctxA.fillStyle = noseBand;
  ctxA.fillRect(0, 0, size, size * 0.16);

  const tailBand = ctxA.createLinearGradient(0, size * 0.80, 0, size);
  tailBand.addColorStop(0.0, 'rgba(22, 30, 42, 0.0)');
  tailBand.addColorStop(0.45, '#1d2534');
  tailBand.addColorStop(1.0, '#111722');
  ctxA.fillStyle = tailBand;
  ctxA.fillRect(0, size * 0.80, size, size * 0.20);

  const edgeL = ctxA.createLinearGradient(0, 0, size * 0.13, 0);
  edgeL.addColorStop(0.0, '#171e2b');
  edgeL.addColorStop(0.65, '#2b3547');
  edgeL.addColorStop(1.0, 'rgba(43, 53, 71, 0.0)');
  ctxA.fillStyle = edgeL;
  ctxA.fillRect(0, 0, size * 0.13, size);

  const edgeR = ctxA.createLinearGradient(size * 0.87, 0, size, 0);
  edgeR.addColorStop(0.0, 'rgba(43, 53, 71, 0.0)');
  edgeR.addColorStop(0.35, '#2b3547');
  edgeR.addColorStop(1.0, '#171e2b');
  ctxA.fillStyle = edgeR;
  ctxA.fillRect(size * 0.87, 0, size * 0.13, size);

  ctxA.strokeStyle = 'rgba(22, 32, 48, 0.56)';
  ctxA.lineWidth = 2.4;
  ctxB.strokeStyle = '#363636';
  ctxB.lineWidth = 3.0;

  const sawRows = [0.18, 0.34, 0.52, 0.68, 0.82];
  for (let r = 0; r < sawRows.length; r++) {
    const baseY = sawRows[r] * size;
    const teeth = 16;
    const stepX = size / teeth;
    const ampY = 22;

    ctxA.beginPath();
    ctxB.beginPath();
    for (let t = 0; t <= teeth; t++) {
      const px = t * stepX;
      const py = baseY + (t % 2 === 0 ? -ampY : ampY);
      if (t === 0) {
        ctxA.moveTo(px, py);
        ctxB.moveTo(px, py);
      } else {
        ctxA.lineTo(px, py);
        ctxB.lineTo(px, py);
      }
    }
    ctxA.stroke();
    ctxB.stroke();
  }

  const hatches = [
    { x: 0.32, y: 0.43, w: 72, h: 110 },
    { x: 0.68, y: 0.43, w: 72, h: 110 },
    { x: 0.34, y: 0.60, w: 64, h: 92 },
    { x: 0.66, y: 0.60, w: 64, h: 92 }
  ];
  for (let h = 0; h < hatches.length; h++) {
    const ht = hatches[h];
    const cx = ht.x * size;
    const cy = ht.y * size;
    const drawDiamond = (ctx) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy - ht.h * 0.5);
      ctx.lineTo(cx + ht.w * 0.5, cy);
      ctx.lineTo(cx, cy + ht.h * 0.5);
      ctx.lineTo(cx - ht.w * 0.5, cy);
      ctx.closePath();
    };
    ctxA.fillStyle = 'rgba(34, 46, 66, 0.24)';
    drawDiamond(ctxA);
    ctxA.fill();
    ctxA.strokeStyle = 'rgba(20, 30, 46, 0.60)';
    ctxA.lineWidth = 2.0;
    ctxA.stroke();

    drawDiamond(ctxB);
    ctxB.strokeStyle = '#303030';
    ctxB.lineWidth = 2.5;
    ctxB.stroke();
  }

  ctxA.fillStyle = 'rgba(34, 211, 238, 0.65)';
  ctxA.fillRect(size * 0.448, size * 0.24, 3, size * 0.50);
  ctxA.fillRect(size * 0.550, size * 0.24, 3, size * 0.50);

  ctxA.save();
  ctxA.fillStyle = 'rgba(24, 38, 58, 0.72)';
  ctxA.font = '700 17px monospace';
  ctxA.textAlign = 'center';
  ctxA.fillText('VALKYRIE X1  //  STEALTH ORBITAL UAV', size * 0.5, size * 0.355);
  ctxA.font = '600 12px monospace';
  ctxA.fillStyle = 'rgba(14, 116, 144, 0.80)';
  ctxA.fillText('ORGAN CLOUD 2.0  •  LOW-OBSERVABLE CRYO CORE', size * 0.5, size * 0.382);
  ctxA.restore();

  const albedoTex = new THREE.CanvasTexture(cvA);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = 8;
  albedoTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(cvB);
  bumpTex.anisotropy = 4;
  bumpTex.needsUpdate = true;

  return { albedoTex, bumpTex };
}

/**
 * Generates authentic Reinforced Carbon-Carbon (RCC) Hexagonal TPS Heat-Shield
 * textures for the ventral belly & leading edges.
 */
function createThermalTileTextures() {
  const size = 1024;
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

  ctxA.fillStyle = '#090c12';
  ctxA.fillRect(0, 0, size, size);
  ctxB.fillStyle = '#181818';
  ctxB.fillRect(0, 0, size, size);
  ctxE.fillStyle = '#000000';
  ctxE.fillRect(0, 0, size, size);

  const hexR = 24;
  const hexW = hexR * Math.sqrt(3);
  const hexH = hexR * 1.5;

  function drawHex(ctx, cx, cy, rad) {
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (Math.PI / 3) * k - Math.PI / 6;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  for (let row = -1; row <= Math.ceil(size / hexH) + 1; row++) {
    for (let col = -1; col <= Math.ceil(size / hexW) + 1; col++) {
      const cx = col * hexW + (row % 2 === 0 ? 0 : hexW * 0.5);
      const cy = row * hexH;
      const seed = Math.sin(row * 31.7 + col * 57.3) * 43758.5453;
      const f = seed - Math.floor(seed);

      const v = Math.round(18 + f * 17);
      ctxA.fillStyle = `rgb(${v}, ${v + 3}, ${v + 9})`;
      drawHex(ctxA, cx, cy, hexR - 1.8);
      ctxA.fill();

      ctxA.strokeStyle = 'rgba(130, 152, 185, 0.14)';
      ctxA.lineWidth = 1.0;
      ctxA.stroke();

      const bv = Math.round(175 + f * 45);
      ctxB.fillStyle = `rgb(${bv}, ${bv}, ${bv})`;
      drawHex(ctxB, cx, cy, hexR - 2.2);
      ctxB.fill();

      const noseProx = Math.max(0.0, 1.0 - cy / (size * 0.85));
      const edgeProx = Math.pow(Math.abs((cx / size) - 0.5) * 2.0, 1.8);
      const heatZone = Math.min(1.0, noseProx * 0.78 + edgeProx * 0.52);

      if (heatZone > 0.08) {
        const er = Math.min(255, Math.round(255 * heatZone * (0.72 + f * 0.28)));
        const eg = Math.min(255, Math.round(132 * Math.pow(heatZone, 1.45)));
        const eb = Math.min(255, Math.round(36 * Math.pow(heatZone, 2.2)));
        ctxE.fillStyle = `rgb(${er}, ${eg}, ${eb})`;
        drawHex(ctxE, cx, cy, hexR - 1.2);
        ctxE.fill();

        ctxE.strokeStyle = `rgba(255, 198, 92, ${(heatZone * 0.75).toFixed(2)})`;
        ctxE.lineWidth = 2.0;
        ctxE.stroke();
      }
    }
  }

  const albedoTex = new THREE.CanvasTexture(cvA);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = 8;
  albedoTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(cvB);
  bumpTex.anisotropy = 4;
  bumpTex.needsUpdate = true;

  const emissiveTex = new THREE.CanvasTexture(cvE);
  emissiveTex.colorSpace = THREE.SRGBColorSpace;
  emissiveTex.needsUpdate = true;

  return { albedoTex, bumpTex, emissiveTex };
}

/**
 * Generates radial titanium turbofan compressor blade texture visible inside
 * the dorsal air-breathing intake ducts during Everest atmospheric flight.
 */
function createCompressorFanTexture() {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');

  ctx.fillStyle = '#090e18';
  ctx.fillRect(0, 0, size, size);

  ctx.translate(128, 128);
  const blades = 24;
  for (let i = 0; i < blades; i++) {
    ctx.rotate((Math.PI * 2) / blades);
    const g = ctx.createLinearGradient(0, -10, 0, -118);
    g.addColorStop(0.0, '#334155');
    g.addColorStop(0.6, '#64748b');
    g.addColorStop(1.0, '#1e293b');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-6, -18);
    ctx.lineTo(10, -116);
    ctx.lineTo(-4, -118);
    ctx.lineTo(-10, -20);
    ctx.closePath();
    ctx.fill();
  }

  const cg = ctx.createRadialGradient(0, 0, 4, 0, 0, 32);
  cg.addColorStop(0.0, '#94a3b8');
  cg.addColorStop(0.7, '#334155');
  cg.addColorStop(1.0, '#0f172a');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates supersonic Magnetoplasmadynamic (MPD) / Ion-Plasma jet exhaust texture.
 */
function createPlasmaJetPlumeTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);

  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0.00, 'rgba(245, 253, 255, 0.96)');
  g.addColorStop(0.14, 'rgba(130, 234, 255, 0.88)');
  g.addColorStop(0.42, 'rgba(38, 178, 255, 0.58)');
  g.addColorStop(0.74, 'rgba(72, 110, 248, 0.24)');
  g.addColorStop(1.00, 'rgba(30, 64, 175, 0.00)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 512);

  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 20; i++) {
    const x = (i / 20) * 256;
    const sg = ctx.createLinearGradient(0, 0, 0, 480);
    sg.addColorStop(0.00, 'rgba(255, 255, 255, 0.28)');
    sg.addColorStop(0.35, 'rgba(110, 232, 255, 0.16)');
    sg.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x, 0, 5 + (i % 3) * 4, 480);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an ultra-soft tapered aerodynamic wind-shear streamline texture.
 */
function createAeroWindStreakTexture() {
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 64, 256);

  const gVert = ctx.createLinearGradient(0, 0, 0, 256);
  gVert.addColorStop(0.00, 'rgba(232, 245, 255, 0.0)');
  gVert.addColorStop(0.22, 'rgba(240, 249, 255, 0.65)');
  gVert.addColorStop(0.55, 'rgba(220, 238, 255, 0.36)');
  gVert.addColorStop(1.00, 'rgba(204, 228, 250, 0.0)');
  ctx.fillStyle = gVert;
  ctx.fillRect(0, 0, 64, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const gHoriz = ctx.createLinearGradient(0, 0, 64, 0);
  gHoriz.addColorStop(0.00, 'rgba(255,255,255,0.0)');
  gHoriz.addColorStop(0.50, 'rgba(255,255,255,1.0)');
  gHoriz.addColorStop(1.00, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = gHoriz;
  ctx.fillRect(0, 0, 64, 256);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an organic low-pressure LERX wing condensation & blowing snow-mist
 * sheet texture that forms over stealth wings & airbrakes during deceleration.
 */
function createAeroVaporSheetTexture() {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const h2 = (x, y) => {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
  };
  const n2 = (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3.0 - 2.0 * fx);
    const uy = fy * fy * (3.0 - 2.0 * fy);
    const a = h2(ix, iy);
    const b = h2(ix + 1, iy);
    const c = h2(ix, iy + 1);
    const e = h2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy * (1.0 - ux) + (e - b) * ux * uy;
  };

  for (let py = 0; py < size; py++) {
    const v = py / (size - 1);
    const ny = v * 2.0 - 1.0;
    for (let px = 0; px < size; px++) {
      const u = px / (size - 1);
      const nx = u * 2.0 - 1.0;
      const r = Math.hypot(nx * 1.05, ny * 1.02);
      const env = Math.max(0.0, 1.0 - r);
      const softEnv = env * env * (3.0 - 2.0 * env);

      const wisp =
        n2(u * 4.5, v * 2.2) * 0.56 +
        n2(u * 9.2 + 3.1, v * 4.6 - 1.7) * 0.30 +
        n2(u * 18.0 - 2.4, v * 9.0 + 4.2) * 0.14;
      const dens = Math.max(0.0, Math.min(1.0, (wisp - 0.24) / 0.62));
      const leadFade = Math.min(1.0, v / 0.18);
      const tailFade = Math.pow(Math.max(0.0, 1.0 - v), 0.72);

      const idx = (py * size + px) * 4;
      d[idx] = 236;
      d[idx + 1] = 246;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(softEnv * dens * leadFade * tailFade * 205);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 2. TSL RADIAL-SOFT CLOUD RUSH PLANE (WEBGPU NATIVE WITH SAFE FALLBACK)
// ============================================================================
function tslHash21(p) {
  const q = fract(p.mul(vec2(123.34, 456.21)));
  const d = dot(q, q.add(45.32));
  const r = q.add(d);
  return fract(r.x.mul(r.y));
}

function tslValueNoise(p) {
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));
  const a = tslHash21(i);
  const b = tslHash21(i.add(vec2(1.0, 0.0)));
  const c = tslHash21(i.add(vec2(0.0, 1.0)));
  const d = tslHash21(i.add(vec2(1.0, 1.0)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

function createLaunchCloudRushPlane(w, h, tintHex, seedVal, fallbackGlowTex) {
  const uTime = uniform(0.0);
  const uOpacity = uniform(0.0);
  const uSeed = uniform(seedVal);
  const uColor = uniform(new THREE.Color(tintHex));

  let mat;
  let isTsl = false;
  try {
    const pUv = uv();
    const centered = pUv.sub(vec2(0.5, 0.5)).mul(vec2(1.0, 1.15));
    const radialFade = float(1.0).sub(smoothstep(0.06, 0.46, length(centered)));

    const flow1 = pUv.mul(3.6).add(vec2(uTime.mul(0.11).add(uSeed.mul(2.3)), uTime.mul(-0.03)));
    const flow2 = pUv.mul(7.1).add(vec2(uTime.mul(-0.07).add(uSeed), uTime.mul(0.04)));
    const n = tslValueNoise(flow1).mul(0.65).add(tslValueNoise(flow2).mul(0.35));

    const softMask = radialFade.mul(radialFade).mul(smoothstep(0.24, 0.78, n));
    const finalAlpha = softMask.mul(uOpacity);

    mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    mat.colorNode = uColor;
    mat.opacityNode = finalAlpha;
    isTsl = true;
  } catch (err) {
    console.warn('[droneAero] Cloud rush TSL fallback activated:', err);
    mat = new THREE.MeshBasicMaterial({
      map: fallbackGlowTex,
      color: tintHex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide
    });
  }

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.visible = true;
  mesh.scale.setScalar(0.0001);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  mesh.userData = { uTime, uOpacity, isTsl, mat };
  return mesh;
}

// ============================================================================
// 3. PARAMETRIC STEALTH HYPERSONIC AEROSPACE GEOMETRY BUILDERS
//    Nose = +Z (+2.08) | 2D Stealth Nozzles = -Z (-1.58) | Dorsal = +Y
// ============================================================================

/**
 * Builds a razor-sharp Faceted Diamond-Chined Stealth Lifting-Body fuselage
 * (SR-72 Darkstar / NGAD / B-21 Raider stealth cross-section).
 */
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

/**
 * Generates a sharp Supersonic Stealth Double-Wedge / Diamond Lofted Airfoil
 * with verified outward-facing normals for both Port (+X) & Starboard (-X).
 */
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

/**
 * Generates a flat 2D Rectangular-to-Diamond Supersonic Stealth Plasma Ribbon
 * exhaust plume extending strictly rearward along -Z.
 */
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
  const aeroStreakTex = createAeroWindStreakTexture();
  const aeroVaporTex = createAeroVaporSheetTexture();

  const cloudRushPlanes = [];
  for (let cr = 0; cr < 5; cr++) {
    const cp = createLaunchCloudRushPlane(
      14 + cr * 2.5,
      8 + cr * 1.6,
      0xeef5fc,
      cr * 1.3 + 0.5,
      glowTex
    );
    studioGroup.add(cp);
    cloudRushPlanes.push(cp);
  }

  const droneRig = new THREE.Group();
  scene.add(droneRig);

  // --------------------------------------------------------------------------
  // 4A. Stealth Aerospace Materials (Calibrated for Unified Single-Sun IMAX Rig)
  // --------------------------------------------------------------------------
  const matDorsalHull = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: hullTextures.albedoTex,
    bumpMap: hullTextures.bumpTex,
    bumpScale: 0.008,
    roughness: 0.34,
    metalness: 0.38,
    clearcoat: 0.44,
    clearcoatRoughness: 0.26,
    envMapIntensity: 0.92
  });

  const matWingStealth = new THREE.MeshPhysicalMaterial({
    color: 0x9aa7b8,
    bumpMap: hullTextures.bumpTex,
    bumpScale: 0.005,
    roughness: 0.36,
    metalness: 0.40,
    clearcoat: 0.40,
    clearcoatRoughness: 0.28,
    envMapIntensity: 0.90
  });

  // Reinforced Carbon-Carbon (RCC) Hexagonal Heat-Shield Belly (glows at 1,800°C!)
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
  //     (ZERO under-chin camera pods — completely flush stealth belly!)
  // --------------------------------------------------------------------------
  const upperHullMesh = new THREE.Mesh(createStealthChinedBodyGeo(true), matDorsalHull);
  droneRig.add(upperHullMesh);

  const lowerBellyMesh = new THREE.Mesh(createStealthChinedBodyGeo(false), matTpsBelly);
  droneRig.add(lowerBellyMesh);

  // Sharp Faceted 4-Sided Diamond RCC Stealth Nose Cone (+Z = +2.10)
  const noseCapGeo = new THREE.ConeGeometry(0.14, 0.46, 4);
  noseCapGeo.rotateY(Math.PI / 4);
  noseCapGeo.rotateX(Math.PI / 2);
  noseCapGeo.scale(1.38, 0.40, 1.0);
  const noseCapMesh = new THREE.Mesh(noseCapGeo, matRccLeadingEdge);
  noseCapMesh.position.set(0, -0.044, 1.94);
  droneRig.add(noseCapMesh);

  // Flush Angular Stealth Avionics Facet Window (Low-Observable Diamond — No Bubble!)
  const stealthVisorGeo = createStealthDiamondAirfoilGeo(
    [
      { x: -0.20, y: 0.088, zLead: 1.04, chord: 0.68, thick: 0.055 },
      { x:  0.00, y: 0.148, zLead: 1.38, chord: 1.06, thick: 0.088 },
      { x:  0.20, y: 0.088, zLead: 1.04, chord: 0.68, thick: 0.055 }
    ],
    1
  );
  droneRig.add(new THREE.Mesh(stealthVisorGeo, matSensorCanopy));

  // Razor-crisp Angular Stealth Cyan Neural Sensor Chevron integrated into dorsal nose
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

  // Flush Recessed Dorsal Cryo-Organ Preservation Core Spine (Faceted Diamond Frame)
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
  //     (YF-23 Black Widow II style canted stealth tails — deflect radar & act
  //     as symmetrical split-rudder decelerons during aerobraking flare!)
  // --------------------------------------------------------------------------
  const vTailRudders = [];
  [-1, 1].forEach((side) => {
    const tailAnchor = new THREE.Group();
    tailAnchor.position.set(side * 0.44, 0.095, -0.92);
    // Outward 52° low-observable cant angle (0.91 rad)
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

    // Active Split Ruddervator surface hinged along the trailing edge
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
  //     Sealed airtight in Low Earth Orbit; open smoothly over Mount Everest!
  // --------------------------------------------------------------------------
  const dorsalIntakes = [];
  [-1, 1].forEach((side) => {
    const intakeGroup = new THREE.Group();
    intakeGroup.position.set(side * 0.29, 0.142, 0.14);
    intakeGroup.rotation.y = side * 0.08;
    droneRig.add(intakeGroup);

    // Recessed matte stealth intake plenum
    const well = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.058, 0.42),
      matSensorCanopy
    );
    well.position.set(0, -0.014, -0.04);
    intakeGroup.add(well);

    // Spinning titanium compressor blade disc deep inside S-duct
    const fanDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(0.086, 0.086, 0.022, 20),
      matCompressorFan
    );
    fanDisc.rotation.x = Math.PI / 2;
    fanDisc.position.set(0, -0.010, -0.18);
    intakeGroup.add(fanDisc);

    // Subtle cyan airflow telemetry lip (WebGPU-safe scale-fade, no .visible toggle)
    const intakeLed = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.008, 0.014),
      matAiCyan
    );
    intakeLed.position.set(0, 0.012, 0.14);
    intakeLed.scale.setScalar(0.0001);
    intakeGroup.add(intakeLed);

    // Flush Sawtooth Orbital Seal Door hinged at aft end (opens up into airstream)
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
  //     + Flat 2D Supersonic Plasma Ribbon Plumes & Mach Shock Diamonds (-Z)
  // --------------------------------------------------------------------------
  const plasmaThrusters = [];
  const outerPlumeGeo = createStealth2DPlumeGeo(3.65, 0.148, 0.068);
  const innerPlumeGeo = createStealth2DPlumeGeo(2.25, 0.092, 0.040);

  // Central IR-Suppression Stealth Beaver-Tail deck protruding aft of nozzles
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

    // 2D Trapezoidal Stealth Inconel Shroud Sidewalls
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

    // Glowing recessed 2D plasma throat aperture
    const throatMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.072, 0.08),
      matPlasmaCore
    );
    throatMesh.position.set(0, 0, -0.04);
    nozzleGroup.add(throatMesh);

    // Articulated Upper & Lower 2D Thrust-Vectoring Sawtooth Paddles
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

    // Permanently mounted 2D Flat Plasma Ribbon Plume Rig extending strictly along -Z
    const plumeRig = new THREE.Group();
    plumeRig.position.set(0, 0, -0.10);
    plumeRig.scale.setScalar(0.0001);
    nozzleGroup.add(plumeRig);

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

    // 3 Supersonic Mach Shock Diamonds spaced down the -Z exhaust axis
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
  //     Pure Zero-Gravity Orbital Belly (NO Wheeled Landing Gear!)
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
  dorsalAirbrakePivot.add(new THREE.Mesh(dorsalBrakeGeo, matTitaniumDark));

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
      matTitaniumDark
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
  // 4H. Aerodynamic Airflow, LERX Wing Condensation & Blowing Snow-Mist Impact
  //     (Permanently Mounted WebGPU-Safe Pool — ZERO mid-flight .visible toggles!)
  // --------------------------------------------------------------------------
  const aeroImpactGroup = new THREE.Group();
  aeroImpactGroup.visible = true;
  aeroImpactGroup.scale.setScalar(0.0001);
  droneRig.add(aeroImpactGroup);

  const wingVaporSheets = [];
  [-1, 1].forEach((side) => {
    const vMat = new THREE.MeshBasicMaterial({
      map: aeroVaporTex,
      color: 0xeaf6ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.NormalBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const vMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 2.25), vMat);
    vMesh.rotation.x = -Math.PI / 2;
    vMesh.rotation.z = -side * 0.42;
    vMesh.position.set(side * 0.96, 0.125, -0.34);
    vMesh.renderOrder = 4;
    aeroImpactGroup.add(vMesh);
    wingVaporSheets.push({ mesh: vMesh, mat: vMat, side });
  });

  const brakeMistCount = 18;
  const brakeMistPuffs = [];
  for (let bm = 0; bm < brakeMistCount; bm++) {
    const bmMat = new THREE.SpriteMaterial({
      map: aeroVaporTex,
      color: bm % 3 === 0 ? 0xdbeeff : 0xf2f8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.NormalBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(bmMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    aeroImpactGroup.add(sp);
    brakeMistPuffs.push({
      sprite: sp,
      mat: bmMat,
      lane: bm % 3,
      phase: bm / brakeMistCount,
      jitterX: Math.sin(bm * 17.3) * 0.5,
      jitterY: Math.cos(bm * 23.1) * 0.5,
      speed: 2.1 + (bm % 5) * 0.34
    });
  }

  const windStreakCount = 34;
  const windStreakGeo = new THREE.PlaneGeometry(0.11, 2.35);
  windStreakGeo.rotateX(Math.PI / 2);
  const windStreakMat = new THREE.MeshBasicMaterial({
    map: aeroStreakTex,
    color: 0xe6f4ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const windStreakMesh = new THREE.InstancedMesh(windStreakGeo, windStreakMat, windStreakCount);
  windStreakMesh.frustumCulled = false;
  windStreakMesh.renderOrder = 4;
  aeroImpactGroup.add(windStreakMesh);

  const windSeeds = [];
  for (let wi = 0; wi < windStreakCount; wi++) {
    const s = wi % 2 === 0 ? 1 : -1;
    const spanFrac = (wi * 0.6180339) % 1.0;
    windSeeds.push({
      side: s,
      baseX: s * (0.24 + spanFrac * 1.92),
      baseY: -0.04 + ((wi * 0.381966) % 1.0) * 0.42,
      phase: (wi * 0.273) % 1.0,
      speed: 2.4 + (wi % 5) * 0.45,
      lenScale: 0.68 + (wi % 4) * 0.22
    });
  }
  const windDummy = new THREE.Object3D();

  const snowImpactCount = 46;
  const snowImpactGeo = new THREE.PlaneGeometry(0.28, 0.28);
  const snowImpactMat = new THREE.MeshBasicMaterial({
    map: aeroVaporTex,
    color: 0xf0f8ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.NormalBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const snowImpactMesh = new THREE.InstancedMesh(snowImpactGeo, snowImpactMat, snowImpactCount);
  snowImpactMesh.frustumCulled = false;
  snowImpactMesh.renderOrder = 4;
  aeroImpactGroup.add(snowImpactMesh);

  const snowSeeds = [];
  for (let si = 0; si < snowImpactCount; si++) {
    const s = si % 2 === 0 ? 1 : -1;
    const rNorm = (si * 0.754877) % 1.0;
    snowSeeds.push({
      side: s,
      xOff: s * (0.08 + rNorm * 1.85),
      yOff: -0.06 + ((si * 0.56984) % 1.0) * 0.34,
      phase: (si * 0.193) % 1.0,
      speed: 1.9 + (si % 6) * 0.32,
      size: 0.55 + (si % 4) * 0.32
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

  // Subtle local under-hull bounce light (restrained so it never flattens IMAX sun shadows!)
  const droneAmbientLight = new THREE.PointLight(0x7cb2e8, 0.32, 5.8, 2.0);
  droneAmbientLight.position.set(0, -0.72, 0.10);
  droneRig.add(droneAmbientLight);

  const droneFrontLight = new THREE.PointLight(0x22d3ee, 0.46, 3.8, 2.0);
  droneFrontLight.position.set(0, 0.16, 1.56);
  droneRig.add(droneFrontLight);

  const droneTailLight = new THREE.PointLight(0x38bdf8, 0.40, 3.8, 2.0);
  droneTailLight.position.set(0, 0.10, -1.68);
  droneRig.add(droneTailLight);

  // Only opaque structural airframe meshes cast & receive crisp 2048px shadows
  // (keeps transparent plasma plumes & aero vapor sheets artifact-free on WebGPU!)
  droneRig.traverse((obj) => {
    if (obj && obj.isMesh && !obj.isInstancedMesh && obj.material && !obj.material.transparent) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  // WebGPU-Safe Wake & Wingtip Contrail Pool (permanently mounted — zero .visible churn!)
  const trailGroup = new THREE.Group();
  trailGroup.visible = true;
  scene.add(trailGroup);

  const TRAIL_POOL_SIZE = 52;
  const trailSprites = [];
  let trailCursor = 0;
  let wingtipToggle = 0;

  for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
    const spMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xdceeff,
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
    trailSprites.push({ sprite: sp, mat: spMat, life: 0.0, maxLife: 0.85, isPlasma: false });
  }

  const droneSmoothPos = new THREE.Vector3(0.0, 125.0, 250.0);
  const droneSmoothLook = new THREE.Vector3(0.0, 123.5, 210.0);
  const droneLastTrailPos = droneSmoothPos.clone();
  const droneDummy = new THREE.Object3D();
  const tmpBackDir = new THREE.Vector3();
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
  //     Aerodynamic Airflow / Snow-Mist Impact & Blackbody TPS Heat
  // --------------------------------------------------------------------------
  function setSkidsRetract(retract01) {
    // Pure orbital magnetic-dock spacecraft (no wheeled landing gear)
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

    // 3. Flush Sawtooth DSI Dorsal Air-Breathing Intakes (WebGPU-safe scale-fade)
    for (let d = 0; d < dorsalIntakes.length; d++) {
      const di = dorsalIntakes[d];
      di.doorPivot.rotation.x = -morphEase * 0.44;
      di.angle += 0.34 * morphEase;
      di.fanDisc.rotation.z = di.angle * di.side;
      di.intakeLed.scale.setScalar(morphEase > 0.08 ? 1.0 : 0.0001);
    }

    // 3B. Aerodynamic Airflow, Over-Wing LERX Vapor & Snow-Mist Impact VFX
    const effectiveFlow = Math.max(aeroWind, brakeEase * 0.92) * visFactor;
    if (effectiveFlow > 0.015 && pb > 0.12) {
      aeroImpactGroup.scale.setScalar(1.0);

      const vaporAlpha = Math.min(
        0.46,
        (brakeEase * 0.30 + Math.abs(bankRad) * 0.35 + aeroWind * 0.18) * pb * visFactor
      );
      for (let vs = 0; vs < wingVaporSheets.length; vs++) {
        const sheet = wingVaporSheets[vs];
        const breath = 0.92 + 0.08 * Math.sin(t * 7.5 + vs * 2.1);
        sheet.mat.opacity = vaporAlpha * breath;
        sheet.mesh.scale.set(0.86 + brakeEase * 0.24, 0.82 + effectiveFlow * 0.28, 1.0);
      }

      const brakeWakeVis = Math.max(brakeEase, aeroWind * 0.42) * pb * visFactor;
      for (let bm = 0; bm < brakeMistCount; bm++) {
        const pf = brakeMistPuffs[bm];
        const life = (pf.phase + t * pf.speed) % 1.0;
        const originX = pf.lane === 0 ? 0.0 : pf.lane === 1 ? -0.82 : 0.82;
        const originY = pf.lane === 0 ? 0.32 + brakeEase * 0.18 : 0.14 + brakeEase * 0.14;
        const originZ = pf.lane === 0 ? -0.74 : -0.68;

        const expand = 0.14 + life * 0.85;
        pf.sprite.position.set(
          originX + pf.jitterX * expand,
          originY + life * (0.28 + brakeEase * 0.42) + pf.jitterY * expand * 0.45,
          originZ - life * (2.6 + brakeEase * 1.4)
        );
        const sz = (0.36 + life * 1.12) * (0.65 + brakeEase * 0.55);
        pf.sprite.scale.set(sz * 1.25, sz * 0.88, 1.0);
        const env = Math.sin(life * Math.PI) * (1.0 - life * 0.35);
        pf.mat.opacity = env * 0.30 * brakeWakeVis;
      }

      windStreakMat.opacity = Math.min(0.42, (0.14 + aeroWind * 0.20 + brakeEase * 0.18) * pb * visFactor);
      for (let wi = 0; wi < windStreakCount; wi++) {
        const ws = windSeeds[wi];
        const uCycle = (ws.phase + t * ws.speed) % 1.0;
        const zPos = 2.85 - uCycle * 6.4;

        const chineDeflect = Math.exp(-Math.pow((zPos - 0.6) / 1.4, 2.0)) * 0.24 * ws.side;
        const brakeUpwash =
          Math.abs(ws.baseX) < 1.15
            ? Math.exp(-Math.pow((zPos + 0.85) / 1.05, 2.0)) * (0.18 + brakeEase * 0.46)
            : 0.0;

        windDummy.position.set(
          ws.baseX + chineDeflect,
          ws.baseY + brakeUpwash,
          zPos
        );
        windDummy.rotation.set(brakeUpwash * 0.45, 0, 0);
        const fadeEnv = Math.sin(uCycle * Math.PI);
        windDummy.scale.set(
          0.75 + brakeEase * 0.35,
          1.0,
          Math.max(0.0001, ws.lenScale * fadeEnv * (0.85 + effectiveFlow * 0.45))
        );
        windDummy.updateMatrix();
        windStreakMesh.setMatrixAt(wi, windDummy.matrix);
      }
      windStreakMesh.instanceMatrix.needsUpdate = true;

      snowImpactMat.opacity = Math.min(0.46, (0.12 + aeroWind * 0.28 + brakeEase * 0.22) * pb * visFactor);
      for (let si = 0; si < snowImpactCount; si++) {
        const sn = snowSeeds[si];
        const uCycle = (sn.phase + t * sn.speed) % 1.0;
        const zPos = 2.6 - uCycle * 5.8;
        const hitZone = Math.exp(-Math.pow((zPos + 0.15) / 0.95, 2.0));
        const sprayX = sn.xOff + sn.side * hitZone * (0.28 + brakeEase * 0.32);
        const sprayY = sn.yOff + hitZone * (0.16 + brakeEase * 0.42) + (uCycle * uCycle * 0.18);

        windDummy.position.set(sprayX, sprayY, zPos);
        windDummy.rotation.set(0, 0, t * 2.2 + si);
        const lifeEnv = Math.sin(uCycle * Math.PI);
        const sc = sn.size * lifeEnv * (0.75 + hitZone * 0.75) * (0.65 + effectiveFlow * 0.55);
        windDummy.scale.setScalar(Math.max(0.0001, sc));
        windDummy.updateMatrix();
        snowImpactMesh.setMatrixAt(si, windDummy.matrix);
      }
      snowImpactMesh.instanceMatrix.needsUpdate = true;
    } else {
      aeroImpactGroup.scale.setScalar(0.0001);
      windStreakMat.opacity = 0.0;
      snowImpactMat.opacity = 0.0;
      for (let vs = 0; vs < wingVaporSheets.length; vs++) wingVaporSheets[vs].mat.opacity = 0.0;
      for (let bm = 0; bm < brakeMistCount; bm++) brakeMistPuffs[bm].mat.opacity = 0.0;
    }

    // 4. Photorealistic Blackbody Carbon-Carbon TPS Heat-Shield Glow (700°C -> 1,800°C)
    if (heat > 0.01) {
      if (heat < 0.55) {
        tpsWorkingColor.lerpColors(tpsColorCool, tpsColorMid, heat / 0.55);
      } else {
        tpsWorkingColor.lerpColors(tpsColorMid, tpsColorPeak, (heat - 0.55) / 0.45);
      }
      matTpsBelly.emissive.copy(tpsWorkingColor);
      matRccLeadingEdge.emissive.copy(tpsWorkingColor);
      matTpsBelly.emissiveIntensity = Math.pow(heat, 1.35) * 1.95;
      matRccLeadingEdge.emissiveIntensity = Math.pow(heat, 1.25) * 1.65;
    } else {
      matTpsBelly.emissiveIntensity = 0.0;
      matRccLeadingEdge.emissiveIntensity = 0.0;
    }

    // 5. Twin 2D Trapezoidal Stealth Vectoring Nozzles & Flat 2D Plasma Ribbon Plumes
    const cruiseCore = pb * 0.30 * visFactor;
    const effectiveBurn = Math.max(jp, cruiseCore);
    matPlasmaCore.emissiveIntensity = (0.35 + effectiveBurn * 3.4) * visFactor;
    jetThrusterLight.intensity = jp * 2.4 + cruiseCore * 0.78;

    const pitchVec = Math.max(-0.18, Math.min(0.18, (pitchRad - 0.14) * 0.42));
    const throttleOpen = effectiveBurn * 0.08;

    if (effectiveBurn > 0.01) {
      plasmaPlumeTex.offset.y = -(t * (2.6 + jp * 2.8)) % 1.0;
      const harmonic = 0.94 + 0.06 * Math.sin(t * 26.0);
      const lenScale = (0.24 + jp * 1.18 + cruiseCore * 0.34) * harmonic;
      const wScale = 0.80 + jp * 0.24 + cruiseCore * 0.10;
      const hScale = 0.65 + jp * 0.42 + cruiseCore * 0.16;

      for (let i = 0; i < plasmaThrusters.length; i++) {
        const pt = plasmaThrusters[i];
        pt.upperPaddle.rotation.x = pitchVec + throttleOpen;
        pt.lowerPaddle.rotation.x = pitchVec - throttleOpen;
        pt.plumeRig.rotation.x = pitchVec;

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
    } else {
      for (let i = 0; i < plasmaThrusters.length; i++) {
        const pt = plasmaThrusters[i];
        pt.upperPaddle.rotation.x = 0.0;
        pt.lowerPaddle.rotation.x = 0.0;
        pt.plumeRig.scale.setScalar(0.0001);
        pt.outerPlumeMat.opacity = 0.0;
        pt.innerPlumeMat.opacity = 0.0;
        pt.exitHaloMat.opacity = 0.0;
        for (let m = 0; m < pt.machDiamonds.length; m++) {
          pt.machDiamonds[m].mat.opacity = 0.0;
        }
      }
    }

    // 6. Subtle Cold-Gas RCS Vernier Micro-Puffs in Vacuum
    const rcsActive = (1.0 - morphEase) * (0.15 + jp * 0.35) * visFactor;
    for (let r = 0; r < rcsPorts.length; r++) {
      const rp = rcsPorts[r];
      const burst = Math.max(0, Math.sin(t * 5.2 + rp.phase) - 0.68) * 3.1;
      rp.mat.opacity = Math.min(0.32, rcsActive * burst);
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

  function updateTrailPool({ dt, spawnActive, spawnInterval, isPlasmaMode, camPos }) {
    if (spawnActive) {
      droneLastTrailDist += droneRig.position.distanceTo(droneLastTrailPos);
      droneLastTrailPos.copy(droneRig.position);

      if (droneLastTrailDist >= spawnInterval) {
        droneLastTrailDist = 0;

        if (isPlasmaMode) {
          const slot = trailSprites[trailCursor];
          trailCursor = (trailCursor + 1) % TRAIL_POOL_SIZE;
          slot.life = 0.58;
          slot.maxLife = 0.58;
          slot.isPlasma = true;

          tmpBackDir.set(0, 0, -1).applyQuaternion(droneRig.quaternion);
          tmpTrailSpawn.copy(droneRig.position).addScaledVector(tmpBackDir, 1.95);
          slot.sprite.position.set(
            tmpTrailSpawn.x + (Math.random() - 0.5) * 0.28,
            tmpTrailSpawn.y + (Math.random() - 0.5) * 0.14,
            tmpTrailSpawn.z + (Math.random() - 0.5) * 0.28
          );
          slot.mat.color.setHex(0x68d8ff);
          slot.sprite.scale.setScalar(0.44);
        } else {
          const tipMarker = wingtipMarkers[wingtipToggle % wingtipMarkers.length];
          wingtipToggle++;
          tipMarker.getWorldPosition(tmpTrailSpawn);

          const slot = trailSprites[trailCursor];
          trailCursor = (trailCursor + 1) % TRAIL_POOL_SIZE;
          slot.life = 0.88;
          slot.maxLife = 0.88;
          slot.isPlasma = false;
          slot.sprite.position.copy(tmpTrailSpawn);
          slot.mat.color.setHex(0xe2f0ff);
          slot.sprite.scale.setScalar(0.14);
        }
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
      const nearFade = Math.max(0, Math.min(1, (distCam - 3.2) / 4.2));
      const farFade = 1.0 - Math.max(0, Math.min(1, (distCam - 28.0) / 75.0));
      const lifeAlpha = Math.sin(age01 * Math.PI) * (slot.isPlasma ? 0.24 : 0.16);
      slot.mat.opacity = lifeAlpha * nearFade * farFade;
      slot.sprite.scale.setScalar(slot.isPlasma ? 0.26 + age01 * 0.64 : 0.12 + age01 * 0.34);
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
  function updateIdlePose({ dt, t, idlePose, chargeProgress }) {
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

    // Subtle Launch Bay floor bounce (keeps vacuum sunlight contrast crisp!)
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

    // Dual-Tone IMAX under-hull light:
    //   Re-Entry: incandescent plasma under-bounce -> Space: cool Earthshine -> Everest: snow bounce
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
      spawnActive: jetPower > 0.25,
      spawnInterval: 0.42,
      isPlasmaMode: true,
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
        if (rp.userData.isTsl) {
          rp.userData.uTime.value = t;
          rp.userData.uOpacity.value = opVal;
        } else {
          rp.userData.mat.opacity = opVal;
        }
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

    updateTrailPool({
      dt,
      spawnActive: visFactor > 0.35 && activeShot !== 'fpv',
      spawnInterval: 0.22,
      isPlasmaMode: false,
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
      aeroStreakTex.dispose();
      aeroVaporTex.dispose();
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
```
