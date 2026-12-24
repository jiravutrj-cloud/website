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

// Exact local copy of UNIFIED_SUN_DIR (+0.76, +0.27, -0.34) — zero cross-module cache risk!
const MASTER_SUN_VEC = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

// ============================================================================
// 1. UNIFIED-SUN EQUIRECTANGULAR ENV MAP & AEROSPACE PBR TEXTURES
// ============================================================================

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

  // Draw main solar specular disc & golden alpenglow aureole (wrap-safe)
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

  // Cool opposite sapphire skylight fill (-MASTER_SUN_VEC azimuth)
  const oppPx = ((sunU + 0.5) % 1.0) * w;
  const oppGlow = ctx.createRadialGradient(oppPx, h * 0.44, 16, oppPx, h * 0.44, 280);
  oppGlow.addColorStop(0.0, 'rgba(130, 184, 242, 0.36)');
  oppGlow.addColorStop(1.0, 'rgba(24, 55, 104, 0.0)');
  ctx.fillStyle = oppGlow;
  ctx.fillRect(0, 0, w, h);

  // Subtle upward glacial snow & Earthshine lower-hemisphere bounce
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

  // Satin Pearl Ceramic base gradient (warm ivory-pearl to cool porcelain sheen)
  const grad = ctxA.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0.00, '#e8eef5');
  grad.addColorStop(0.32, '#fbfdff');
  grad.addColorStop(0.66, '#f4f7fb');
  grad.addColorStop(1.00, '#d9e3ef');
  ctxA.fillStyle = grad;
  ctxA.fillRect(0, 0, size, size);

  // Subtle pearlescent opal sheen across dorsal curvature
  const pearlSheen = ctxA.createLinearGradient(0, 0, size, size);
  pearlSheen.addColorStop(0.00, 'rgba(214, 240, 255, 0.22)');
  pearlSheen.addColorStop(0.45, 'rgba(255, 248, 240, 0.20)');
  pearlSheen.addColorStop(0.80, 'rgba(224, 242, 254, 0.18)');
  pearlSheen.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
  ctxA.fillStyle = pearlSheen;
  ctxA.fillRect(0, 0, size, size);

  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, size, size);

  // Fine high-temp ceramic tile micro-seams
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

  // Contrast dark carbon-ceramic side-chine trim panels
  ctxA.fillStyle = 'rgba(28, 38, 54, 0.24)';
  ctxA.fillRect(0, 0, 54, size);
  ctxA.fillRect(size - 54, 0, 54, size);

  // Sawtooth stealth maintenance seams (crisp dark ceramic join lines)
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

  // Longitudinal chine panel lines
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

  // Clean aerospace ceramic stencil marking along dorsal spine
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
      const vNorm = Math.max(0, Math.min(1, cy / size)); // nose = high vNorm in belly UV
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

      // Stagnation heat concentrates toward the forward nose & tile seams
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

  // Vertical fade: t=0 (nozzle exit) -> bright cyan-white, t=1 (tail tip) -> transparent
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.00, 'rgba(240, 252, 255, 1.0)');
  g.addColorStop(0.22, 'rgba(125, 211, 252, 0.88)');
  g.addColorStop(0.58, 'rgba(56, 189, 248, 0.42)');
  g.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);

  // Subtle horizontal Mach diamond bands
  ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
  for (let y = 26; y < 210; y += 44) {
    ctx.fillRect(0, y, 128, 10);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createAeroWindStreakTexture() {
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 64, 256);

  const gVert = ctx.createLinearGradient(0, 0, 0, 256);
  gVert.addColorStop(0.00, 'rgba(230, 244, 255, 0.0)');
  gVert.addColorStop(0.24, 'rgba(235, 247, 255, 0.68)');
  gVert.addColorStop(0.65, 'rgba(220, 238, 255, 0.34)');
  gVert.addColorStop(1.00, 'rgba(220, 238, 255, 0.0)');
  ctx.fillStyle = gVert;
  ctx.fillRect(0, 0, 64, 256);

  ctx.globalCompositeOperation = 'destination-in';
  const gHoriz = ctx.createLinearGradient(0, 0, 64, 0);
  gHoriz.addColorStop(0.0, 'rgba(255,255,255,0.0)');
  gHoriz.addColorStop(0.5, 'rgba(255,255,255,1.0)');
  gHoriz.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = gHoriz;
  ctx.fillRect(0, 0, 64, 256);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createAeroVaporSheetTexture() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  const g = ctx.createRadialGradient(128, 118, 12, 128, 128, 116);
  g.addColorStop(0.00, 'rgba(244, 250, 255, 0.82)');
  g.addColorStop(0.42, 'rgba(224, 240, 255, 0.42)');
  g.addColorStop(0.78, 'rgba(204, 228, 250, 0.12)');
  g.addColorStop(1.00, 'rgba(204, 228, 250, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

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

  // --------------------------------------------------------------------------
  // 4I-B. NONG NAM 3D LIVING CRYSTAL SCREEN-BREAKTHROUGH SEQUENCE
  //       Spawns from the wind-sheared snow-mist hitting Valkyrie's open Pearl
  //       Ceramic airbrake -> tumbles straight at the camera lens -> SPLAT-
  //       PRESSES flat against the viewer's screen glass with 3D water jets &
  //       clinging refractive glass drops -> slides down smiling & dissolves!
  // --------------------------------------------------------------------------
  let nongNamCanvas = null;
  let nongNamCtx = null;
  const tmpNongWorld = new THREE.Vector3();
  const tmpNongProj = new THREE.Vector3();

  const nn = {
    active: false,
    elapsed: 0.0,
    duration: 7.4,
    splatFired: false,
    canvasDirty: false,
    originX: 0,
    originY: 0,
    splatX: 0,
    splatY: 0,
    curX: 0,
    curY: 0,
    curR: 24,
    tilt: 0,
    spin: 0,
    scaleX: 1,
    scaleY: 1,
    slideY: 0,
    slideVy: 0,
    trailAccum: 0,
    nodes: [],
    bubbles: [],
    mistSwirl: [],
    windDrops: [],
    glassDrops: [],
    glassTrails: [],
    rings: []
  };

  for (let ni = 0; ni < 18; ni++) nn.nodes.push({ rOff: 0, rVel: 0 });
  for (let bi = 0; bi < 5; bi++) {
    nn.bubbles.push({
      ang: (bi / 5) * Math.PI * 2,
      radFrac: 0.22 + (bi % 3) * 0.16,
      szFrac: 0.048 + (bi % 3) * 0.026,
      speed: 0.8 + bi * 0.24
    });
  }

  function ensureNongNamCanvas() {
    if (nongNamCanvas && nongNamCtx) return true;
    try {
      let cv = document.getElementById('nongNamCinemaStage');
      if (!cv) {
        cv = document.createElement('canvas');
        cv.id = 'nongNamCinemaStage';
        cv.style.cssText =
          'position:fixed;inset:0;width:100vw;height:100vh;z-index:64;pointer-events:none;display:block;';
        document.body.appendChild(cv);
      }
      nongNamCanvas = cv;
      nongNamCtx = cv.getContext('2d');
      return Boolean(nongNamCtx);
    } catch (_) {
      return false;
    }
  }

  function projectAirbrakeToScreen(camera) {
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    if (!camera) return { x: vw * 0.52, y: vh * 0.48 };
    try {
      dorsalAirbrakePivot.updateWorldMatrix(true, false);
      tmpNongWorld.set(0.0, 0.28, -0.45);
      dorsalAirbrakePivot.localToWorld(tmpNongWorld);
      tmpNongProj.copy(tmpNongWorld).project(camera);
      if (tmpNongProj.z > -1.0 && tmpNongProj.z < 1.0) {
        const sx = (tmpNongProj.x * 0.5 + 0.5) * vw;
        const sy = (-tmpNongProj.y * 0.5 + 0.5) * vh;
        if (Number.isFinite(sx) && Number.isFinite(sy)) {
          return {
            x: Math.max(vw * 0.14, Math.min(vw * 0.86, sx)),
            y: Math.max(vh * 0.18, Math.min(vh * 0.78, sy))
          };
        }
      }
    } catch (_) {}
    return { x: vw * 0.52, y: vh * 0.48 };
  }

  function jiggleNongNamNodes(power) {
    for (let i = 0; i < nn.nodes.length; i++) {
      nn.nodes[i].rVel += (Math.random() - 0.5) * power;
    }
  }

  function triggerNongNamGlassSplat(camera) {
    if (!ensureNongNamCanvas()) return;
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    const origin = projectAirbrakeToScreen(camera);

    nn.active = true;
    nn.elapsed = 0.0;
    nn.splatFired = false;
    nn.originX = origin.x;
    nn.originY = origin.y;
    nn.splatX = vw * (0.48 + (Math.random() - 0.5) * 0.08);
    nn.splatY = vh * 0.44;
    nn.curX = origin.x;
    nn.curY = origin.y;
    nn.curR = 12;
    nn.tilt = 0;
    nn.spin = 0;
    nn.scaleX = 1;
    nn.scaleY = 1;
    nn.slideY = 0;
    nn.slideVy = 0;
    nn.trailAccum = 0;

    nn.mistSwirl = [];
    nn.windDrops = [];
    nn.glassDrops = [];
    nn.glassTrails = [];
    nn.rings = [];
    for (let i = 0; i < nn.nodes.length; i++) {
      nn.nodes[i].rOff = 0;
      nn.nodes[i].rVel = 0;
    }

    // 56 snow-mist vortex ribbons coalescing off the Pearl Ceramic airbrake
    for (let m = 0; m < 56; m++) {
      nn.mistSwirl.push({
        ang: (m / 56) * Math.PI * 2 + Math.random() * 0.4,
        startRad: 48 + Math.random() * 145,
        spinSpd: 3.4 + Math.random() * 2.6,
        delay: Math.random() * 0.22,
        size: 1.8 + Math.random() * 3.0,
        isRibbon: m % 4 === 0
      });
    }
  }

  function resetNongNamFx() {
    nn.active = false;
    nn.elapsed = 0;
    nn.splatFired = false;
    nn.mistSwirl = [];
    nn.windDrops = [];
    nn.glassDrops = [];
    nn.glassTrails = [];
    nn.rings = [];
    if (nongNamCtx && nongNamCanvas) {
      nongNamCtx.setTransform(1, 0, 0, 1, 0, 0);
      nongNamCtx.clearRect(0, 0, nongNamCanvas.width, nongNamCanvas.height);
      nn.canvasDirty = false;
    }
  }

  function spawnNongNamSplatBurst(cx, cy, heroR) {
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;

    jiggleNongNamNodes(11.5);
    nn.rings.push({ x: cx, y: cy, r: heroR * 0.72, speed: 520, life: 0.56, maxLife: 0.56, lw: 3.4 });
    nn.rings.push({ x: cx, y: cy, r: heroR * 0.52, speed: 340, life: 0.72, maxLife: 0.72, lw: 2.0 });

    // 28 high-velocity radial water splash droplets flying out across the screen glass
    for (let w = 0; w < 28; w++) {
      const a = (w / 28) * Math.PI * 2 + (Math.random() - 0.5) * 0.22;
      const spd = 280 + Math.random() * 520;
      nn.windDrops.push({
        x: cx + Math.cos(a) * heroR * 0.55,
        y: cy + Math.sin(a) * heroR * 0.55,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 90,
        r: 3.0 + Math.random() * 5.2,
        life: 0.78 + Math.random() * 0.55,
        maxLife: 1.35
      });
    }

    // 18 clinging refractive glass water drops that stick & slide down the screen!
    for (let g = 0; g < 18; g++) {
      const a = (g / 18) * Math.PI * 2 + (Math.random() - 0.5) * 0.35;
      const dist = heroR * (1.05 + Math.random() * 1.45);
      const gx = Math.max(24, Math.min(vw - 24, cx + Math.cos(a) * dist));
      const gy = Math.max(36, Math.min(vh - 36, cy + Math.sin(a) * dist * 0.92));
      const gr = 5.5 + Math.random() * 11.5;
      nn.glassDrops.push({
        x: gx,
        y: gy,
        r: gr,
        vy: 0,
        cling: 0.35 + Math.random() * 1.10,
        slideSpd: 32 + gr * 4.2 + Math.random() * 30,
        wobblePh: Math.random() * Math.PI * 2,
        life: 3.4 + Math.random() * 1.4,
        maxLife: 4.8,
        trailAccum: 0
      });
    }
  }

  function updateNongNamScreenFx({ dt, t, camera, onImpact } = {}) {
    if (!nn.active) {
      if (nn.canvasDirty && nongNamCtx && nongNamCanvas) {
        nongNamCtx.setTransform(1, 0, 0, 1, 0, 0);
        nongNamCtx.clearRect(0, 0, nongNamCanvas.width, nongNamCanvas.height);
        nn.canvasDirty = false;
      }
      return;
    }
    if (!ensureNongNamCanvas()) return;

    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rw = Math.round(vw * dpr);
    const rh = Math.round(vh * dpr);
    if (nongNamCanvas.width !== rw || nongNamCanvas.height !== rh) {
      nongNamCanvas.width = rw;
      nongNamCanvas.height = rh;
    }

    const ctx = nongNamCtx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);
    nn.canvasDirty = true;

    const stepDt = Math.min(0.05, dt || 0.016);
    nn.elapsed += stepDt;
    const el = nn.elapsed;

    if (el >= nn.duration) {
      resetNongNamFx();
      return;
    }

    // Spring-physics update for Nong Nam's 18 liquid crystal surface nodes
    for (let ni = 0; ni < nn.nodes.length; ni++) {
      const nd = nn.nodes[ni];
      nd.rVel += (-nd.rOff * 34.0 - nd.rVel * 5.0) * stepDt;
      nd.rOff += nd.rVel * stepDt;
    }

    const heroSplatR = Math.max(76, Math.min(148, Math.min(vw, vh) * 0.175));
    let bodyAlpha = 1.0;
    let faceMood = 'happy'; // 'happy' | 'whoa' | 'splat' | 'grin'
    let glassContact = 0.0;

    // ------------------------------------------------------------------------
    // STAGE 1 (0.00s - 1.50s): Coalesce out of snow-mist right on the Airbrake!
    // ------------------------------------------------------------------------
    if (el < 1.50) {
      const anchor = projectAirbrakeToScreen(camera);
      nn.originX += (anchor.x - nn.originX) * Math.min(1, stepDt * 10.0);
      nn.originY += (anchor.y - nn.originY) * Math.min(1, stepDt * 10.0);
      nn.curX = nn.originX;
      nn.curY = nn.originY;

      const p1 = el / 1.50;
      const bodyRaw = Math.max(0, Math.min(1, (p1 - 0.36) / 0.64));
      bodyAlpha = 1.0 - Math.pow(1.0 - bodyRaw, 3.0);
      nn.curR = 10 + bodyAlpha * 24 + Math.sin(bodyRaw * Math.PI) * 5;
      nn.scaleX = 1.0 + Math.sin(t * 9.0) * 0.05;
      nn.scaleY = 1.0 - Math.sin(t * 9.0) * 0.05;
      nn.tilt = Math.sin(t * 6.5) * 0.14;
      faceMood = 'happy';

      // Swirling snow-mist ribbons spiraling inward onto Valkyrie's open airbrake
      const haloA = Math.sin(p1 * Math.PI) * 0.58;
      if (haloA > 0.01) {
        const hg = ctx.createRadialGradient(nn.curX, nn.curY, 2, nn.curX, nn.curY, 54 + p1 * 38);
        hg.addColorStop(0.0, `rgba(224, 247, 255, ${haloA.toFixed(3)})`);
        hg.addColorStop(0.5, `rgba(56, 189, 248, ${(haloA * 0.44).toFixed(3)})`);
        hg.addColorStop(1.0, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(nn.curX, nn.curY, 54 + p1 * 38, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let m = 0; m < nn.mistSwirl.length; m++) {
        const mp = nn.mistSwirl[m];
        const lp = Math.max(0, Math.min(1, (p1 - mp.delay) / Math.max(0.18, 0.88 - mp.delay)));
        if (lp <= 0 || lp >= 1) continue;
        const easeIn = 1.0 - Math.pow(1.0 - lp, 2.3);
        const rad = mp.startRad * (1.0 - easeIn);
        const ang = mp.ang + easeIn * mp.spinSpd * 2.2;
        const mx = nn.curX + Math.cos(ang) * rad;
        const my = nn.curY + Math.sin(ang) * rad;
        const ma = Math.sin(lp * Math.PI) * 0.92;

        ctx.save();
        ctx.globalAlpha = ma;
        if (mp.isRibbon) {
          const rx0 = nn.curX + Math.cos(ang - 0.18) * (rad + 18);
          const ry0 = nn.curY + Math.sin(ang - 0.18) * (rad + 18);
          const lg = ctx.createLinearGradient(mx, my, rx0, ry0);
          lg.addColorStop(0, '#f0f9ff');
          lg.addColorStop(0.5, '#38bdf8');
          lg.addColorStop(1, 'rgba(56,189,248,0)');
          ctx.strokeStyle = lg;
          ctx.lineWidth = mp.size;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(rx0, ry0);
          ctx.lineTo(mx, my);
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(224, 246, 255, 0.92)';
          ctx.beginPath();
          ctx.arc(mx, my, mp.size, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    // ------------------------------------------------------------------------
    // STAGE 2 (1.50s - 3.05s): Swept by Wind Shear -> Rockets Out of Screen!
    // ------------------------------------------------------------------------
    else if (el < 3.05) {
      const p2 = (el - 1.50) / 1.55;
      // Accelerating perspective approach toward the viewer's camera glass!
      const zDepth = Math.pow(p2, 1.65);
      const persp = 1.0 / Math.max(0.14, 1.08 - zDepth * 0.94);

      // Sweeping curved wind-gust arc before slamming dead-center onto the glass
      const gustArcX = Math.sin(p2 * Math.PI) * (vw * 0.16);
      const gustArcY = -Math.sin(p2 * Math.PI * 1.15) * (vh * 0.10);
      nn.curX = nn.originX + (nn.splatX - nn.originX) * Math.pow(p2, 1.15) + gustArcX;
      nn.curY = nn.originY + (nn.splatY - nn.originY) * Math.pow(p2, 1.15) + gustArcY;

      nn.curR = Math.min(heroSplatR * 1.04, 26 + (heroSplatR - 26) * Math.min(1.0, (persp - 0.92) / 5.4));
      nn.tilt = Math.sin(p2 * Math.PI * 3.0) * 0.42;
      nn.scaleX = 1.0 - p2 * 0.12;
      nn.scaleY = 1.0 + p2 * 0.14;
      faceMood = 'whoa';

      // Spawn rushing alpine wind-spray droplets behind tumbling Nong Nam
      if (Math.random() < 0.72) {
        nn.windDrops.push({
          x: nn.curX + (Math.random() - 0.5) * nn.curR * 0.9,
          y: nn.curY + (Math.random() - 0.5) * nn.curR * 0.9,
          vx: (nn.originX - nn.curX) * 0.65 + (Math.random() - 0.5) * 160,
          vy: (nn.originY - nn.curY) * 0.65 + (Math.random() - 0.5) * 160,
          r: 2.2 + p2 * 4.5,
          life: 0.45,
          maxLife: 0.45
        });
      }

      // Draw high-speed wind-shear streaks whipping around tumbling Nong Nam
      ctx.save();
      ctx.strokeStyle = `rgba(224, 246, 255, ${(0.28 + p2 * 0.34).toFixed(3)})`;
      ctx.lineCap = 'round';
      for (let ws = 0; ws < 8; ws++) {
        const wa = (ws / 8) * Math.PI * 2 + el * 1.8;
        const rIn = nn.curR * 1.15;
        const rOut = nn.curR * (1.75 + p2 * 1.45);
        ctx.lineWidth = 1.4 + p2 * 2.2;
        ctx.beginPath();
        ctx.moveTo(nn.curX + Math.cos(wa) * rIn, nn.curY + Math.sin(wa) * rIn);
        ctx.lineTo(nn.curX + Math.cos(wa) * rOut, nn.curY + Math.sin(wa) * rOut);
        ctx.stroke();
      }
      ctx.restore();
    }
    // ------------------------------------------------------------------------
    // STAGE 3 & 4 (3.05s - 7.40s): SPLAT ON SCREEN GLASS -> CHEEKY GRIN -> SLIDE!
    // ------------------------------------------------------------------------
    else {
      const sElapsed = el - 3.05;
      if (!nn.splatFired) {
        nn.splatFired = true;
        spawnNongNamSplatBurst(nn.splatX, nn.splatY, heroSplatR);
        if (typeof onImpact === 'function') {
          try { onImpact(); } catch (_) {}
        }
      }

      // Damped jelly-squash spring right against the inside of the glass!
      const jellyOsc = Math.exp(-sElapsed * 4.6) * Math.cos(sElapsed * 22.0);
      const flatPress = Math.exp(-sElapsed * 0.95);
      nn.scaleX = 1.16 + flatPress * 0.24 + jellyOsc * 0.28;
      nn.scaleY = 0.88 - flatPress * 0.12 - jellyOsc * 0.22;
      nn.tilt = Math.sin(sElapsed * 3.2) * 0.05;
      nn.curR = heroSplatR;
      glassContact = Math.max(0.0, 1.0 - Math.max(0, (sElapsed - 2.9) / 1.4));

      // Cling pressed flat for 1.55s, then slide smoothly down the glass leaving trails!
      if (sElapsed > 1.55) {
        const slideT = sElapsed - 1.55;
        nn.slideVy += (168 - nn.slideVy) * Math.min(1, stepDt * 1.6);
        const stepY = nn.slideVy * stepDt;
        nn.slideY += stepY;
        nn.scaleY += Math.min(0.26, nn.slideVy * 0.0014);
        nn.scaleX -= Math.min(0.14, nn.slideVy * 0.0008);

        nn.trailAccum += stepY;
        if (nn.trailAccum > 18) {
          nn.trailAccum = 0;
          nn.glassTrails.push({
            x: nn.curX + (Math.random() - 0.5) * heroSplatR * 0.72,
            y: nn.curY - heroSplatR * 0.55,
            r: 3.5 + Math.random() * 5.0,
            life: 2.2,
            maxLife: 2.2
          });
        }
        // Gentle dissolve into sparkling mist at the end of the slide
        if (slideT > 1.65) {
          bodyAlpha = Math.max(0.0, 1.0 - (slideT - 1.65) / 1.15);
        }
      }

      nn.curX = nn.splatX + Math.sin(sElapsed * 2.6) * (sElapsed > 1.55 ? 8.0 : 2.0);
      nn.curY = nn.splatY + nn.slideY;
      faceMood = sElapsed < 0.78 ? 'splat' : 'grin';
    }

    // ------------------------------------------------------------------------
    // RENDER GLASS IMPACT RINGS, WIND DROPS, TRAILS & CLINGING GLASS BEADS
    // ------------------------------------------------------------------------
    for (let ri = nn.rings.length - 1; ri >= 0; ri--) {
      const rg = nn.rings[ri];
      rg.life -= stepDt;
      if (rg.life <= 0) { nn.rings.splice(ri, 1); continue; }
      rg.r += rg.speed * stepDt;
      const ra = Math.max(0, rg.life / rg.maxLife);
      ctx.save();
      ctx.globalAlpha = ra * 0.65;
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = rg.lw * ra;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (let wi = nn.windDrops.length - 1; wi >= 0; wi--) {
      const wd = nn.windDrops[wi];
      wd.life -= stepDt;
      if (wd.life <= 0) { nn.windDrops.splice(wi, 1); continue; }
      wd.vy += 640 * stepDt;
      wd.vx *= Math.pow(0.92, stepDt * 10);
      wd.x += wd.vx * stepDt;
      wd.y += wd.vy * stepDt;
      const wa = Math.max(0, wd.life / wd.maxLife);
      const ang = Math.atan2(wd.vy, wd.vx);
      ctx.save();
      ctx.globalAlpha = wa;
      ctx.translate(wd.x, wd.y);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(125, 211, 252, 0.56)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.90)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(0, 0, wd.r * 1.55, wd.r * 0.82, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    for (let ti = nn.glassTrails.length - 1; ti >= 0; ti--) {
      const tr = nn.glassTrails[ti];
      tr.life -= stepDt;
      if (tr.life <= 0) { nn.glassTrails.splice(ti, 1); continue; }
      const ta = Math.max(0, tr.life / tr.maxLife);
      ctx.save();
      ctx.globalAlpha = ta * 0.58;
      ctx.fillStyle = 'rgba(186, 230, 253, 0.36)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.80)';
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    for (let gi = nn.glassDrops.length - 1; gi >= 0; gi--) {
      const gd = nn.glassDrops[gi];
      gd.life -= stepDt;
      if (gd.life <= 0 || gd.y - gd.r > vh + 20) { nn.glassDrops.splice(gi, 1); continue; }
      if (gd.cling > 0) {
        gd.cling -= stepDt;
      } else {
        gd.vy += (gd.slideSpd - gd.vy) * Math.min(1, stepDt * 1.8);
        const sy = gd.vy * stepDt;
        gd.y += sy;
        gd.x += Math.sin(t * 4.0 + gd.wobblePh) * 6.0 * stepDt;
        gd.trailAccum += sy;
        if (gd.trailAccum > Math.max(10, gd.r * 1.3)) {
          gd.trailAccum = 0;
          nn.glassTrails.push({
            x: gd.x + (Math.random() - 0.5) * 2.5,
            y: gd.y - gd.r * 0.8,
            r: Math.max(1.4, gd.r * 0.24),
            life: 1.8,
            maxLife: 1.8
          });
        }
      }
      const ga = Math.min(1, gd.life / 1.2);
      const stY = 1.0 + Math.min(0.45, gd.vy * 0.0045);
      const stX = 1.0 / Math.sqrt(stY);

      ctx.save();
      ctx.globalAlpha = ga;
      ctx.translate(gd.x, gd.y);
      ctx.scale(stX, stY);
      const dg = ctx.createRadialGradient(0, gd.r * 0.32, gd.r * 0.08, 0, 0, gd.r);
      dg.addColorStop(0.0, 'rgba(224, 246, 255, 0.52)');
      dg.addColorStop(0.58, 'rgba(56, 189, 248, 0.14)');
      dg.addColorStop(0.88, 'rgba(186, 230, 253, 0.44)');
      dg.addColorStop(1.0, 'rgba(255, 255, 255, 0.82)');
      ctx.fillStyle = dg;
      ctx.beginPath();
      ctx.arc(0, 0, gd.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.86)';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.beginPath();
      ctx.ellipse(-gd.r * 0.32, -gd.r * 0.34, gd.r * 0.28, gd.r * 0.15, -0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // ------------------------------------------------------------------------
    // RENDER NONG NAM 3D LIVING CRYSTAL WATER DROPLET (EXACT SIGNATURE LOOK!)
    // ------------------------------------------------------------------------
    if (bodyAlpha > 0.015) {
      const cx = nn.curX;
      const cy = nn.curY;
      const r = nn.curR;

      // Subtle frosted screen-glass condensation & refraction contact ring when splatted
      if (glassContact > 0.02) {
        const condR = r * 1.48;
        const cg = ctx.createRadialGradient(cx, cy, r * 0.45, cx, cy, condR);
        cg.addColorStop(0.0, `rgba(224, 246, 255, ${(glassContact * 0.24 * bodyAlpha).toFixed(3)})`);
        cg.addColorStop(0.65, `rgba(125, 211, 252, ${(glassContact * 0.16 * bodyAlpha).toFixed(3)})`);
        cg.addColorStop(1.0, 'rgba(125, 211, 252, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(cx, cy, condR * nn.scaleX * 0.92, condR * nn.scaleY * 0.92, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.save();
      ctx.globalAlpha = bodyAlpha;
      ctx.translate(cx, cy);
      ctx.rotate(nn.tilt);
      ctx.scale(nn.scaleX, nn.scaleY);

      const nCount = nn.nodes.length;
      const pts = [];
      for (let i = 0; i < nCount; i++) {
        const a = (i / nCount) * Math.PI * 2;
        const cosA = Math.cos(a);
        const sinA = Math.sin(a);
        // Signature Nong Nam organic teardrop crown bump at top (flattens slightly on glass splat!)
        const crownFactor = 1.0 - glassContact * 0.42;
        const crownBump = sinA < -0.55 ? Math.pow((-sinA - 0.55) / 0.45, 2) * (r * 0.26 * crownFactor) : 0;
        const surfWave = (Math.sin(a * 3 + t * 4.2) * 0.036 + Math.cos(a * 2 - t * 3.1) * 0.026) * r;
        const rMod = nn.nodes[i].rOff * r * 0.06;
        pts.push({
          x: cosA * (r * 1.04 + surfWave + rMod),
          y: sinA * (r * 0.96 + crownBump + surfWave + rMod)
        });
      }

      const traceNongContour = () => {
        ctx.beginPath();
        for (let k = 0; k < pts.length; k++) {
          const cur = pts[k];
          const nxt = pts[(k + 1) % pts.length];
          const mx = (cur.x + nxt.x) * 0.5;
          const my = (cur.y + nxt.y) * 0.5;
          if (k === 0) {
            const prev = pts[pts.length - 1];
            ctx.moveTo((prev.x + cur.x) * 0.5, (prev.y + cur.y) * 0.5);
          }
          ctx.quadraticCurveTo(cur.x, cur.y, mx, my);
        }
        ctx.closePath();
      };

      // Soft depth drop-shadow behind pressed crystal body (3D pop-out depth!)
      ctx.save();
      ctx.shadowColor = 'rgba(2, 18, 42, 0.36)';
      ctx.shadowBlur = Math.max(10, r * 0.28);
      ctx.shadowOffsetY = r * 0.12;
      traceNongContour();
      const bodyG = ctx.createRadialGradient(-r * 0.24, -r * 0.28, r * 0.08, 0, 0, r * 1.28);
      bodyG.addColorStop(0.00, 'rgba(240, 250, 255, 0.42)');
      bodyG.addColorStop(0.52, 'rgba(56, 189, 248, 0.20)');
      bodyG.addColorStop(0.84, 'rgba(14, 165, 233, 0.44)');
      bodyG.addColorStop(1.00, 'rgba(224, 246, 255, 0.88)');
      ctx.fillStyle = bodyG;
      ctx.fill();
      ctx.restore();

      // Internal Caustic Glow & Floating Micro-Bubbles
      ctx.save();
      traceNongContour();
      ctx.clip();

      const caustG = ctx.createRadialGradient(0, r * 0.62, r * 0.06, 0, r * 0.62, r * 0.88);
      caustG.addColorStop(0.0, 'rgba(94, 234, 212, 0.62)');
      caustG.addColorStop(1.0, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = caustG;
      ctx.fillRect(-r * 1.4, -r * 1.4, r * 2.8, r * 2.8);

      for (let bi = 0; bi < nn.bubbles.length; bi++) {
        const bb = nn.bubbles[bi];
        const ba = bb.ang + t * bb.speed;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.64)';
        ctx.beginPath();
        ctx.arc(Math.cos(ba) * r * bb.radFrac, Math.sin(ba * 1.15) * r * bb.radFrac * 0.85, r * bb.szFrac, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Crisp Crystal Meniscus Rim + Glossy Specular Highlights
      traceNongContour();
      ctx.strokeStyle = 'rgba(224, 247, 255, 0.90)';
      ctx.lineWidth = Math.max(1.6, r * 0.045);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, -r * 0.38, r * 0.25, r * 0.12, -0.56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath();
      ctx.arc(-r * 0.54, -r * 0.12, r * 0.065, 0, Math.PI * 2);
      ctx.fill();

      // Expressive Nong Nam Face (Rosy Cheeks + Mood-Reactive Eyes & Mouth)
      const fy = r * 0.08;
      const eyeSp = r * 0.27;

      // Signature Rosy Pink Cheeks (wider when squished flat against screen glass!)
      ctx.fillStyle = glassContact > 0.2 ? 'rgba(244, 114, 182, 0.44)' : 'rgba(244, 114, 182, 0.34)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.42, fy + r * 0.15, r * (0.15 + glassContact * 0.04), r * 0.085, 0, 0, Math.PI * 2);
      ctx.ellipse( r * 0.42, fy + r * 0.15, r * (0.15 + glassContact * 0.04), r * 0.085, 0, 0, Math.PI * 2);
      ctx.fill();

      const eyeCol = '#0c4a6e';
      ctx.strokeStyle = eyeCol;
      ctx.fillStyle = eyeCol;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      const lw = Math.max(2.0, r * 0.068);

      if (faceMood === 'splat') {
        // Cute squished "> <" impact eyes pressed right up against the glass!
        ctx.lineWidth = lw;
        // Left ">"
        ctx.beginPath();
        ctx.moveTo(-eyeSp - r * 0.09, fy - r * 0.08);
        ctx.lineTo(-eyeSp + r * 0.07, fy);
        ctx.lineTo(-eyeSp - r * 0.09, fy + r * 0.08);
        ctx.stroke();
        // Right "<"
        ctx.beginPath();
        ctx.moveTo(eyeSp + r * 0.09, fy - r * 0.08);
        ctx.lineTo(eyeSp - r * 0.07, fy);
        ctx.lineTo(eyeSp + r * 0.09, fy + r * 0.08);
        ctx.stroke();
        // Wavy squished 'w' mouth
        ctx.lineWidth = lw * 0.85;
        ctx.beginPath();
        ctx.arc(-r * 0.06, fy + r * 0.16, r * 0.06, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.arc( r * 0.06, fy + r * 0.16, r * 0.06, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
      } else if (faceMood === 'whoa') {
        // Wide sparkling surprised "O O" eyes while tumbling toward the viewer!
        ctx.beginPath();
        ctx.arc(-eyeSp, fy, r * 0.125, 0, Math.PI * 2);
        ctx.arc( eyeSp, fy, r * 0.125, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(-eyeSp - r * 0.04, fy - r * 0.045, r * 0.045, 0, Math.PI * 2);
        ctx.arc( eyeSp - r * 0.04, fy - r * 0.045, r * 0.045, 0, Math.PI * 2);
        ctx.fill();
        // Surprised tiny 'o' mouth
        ctx.fillStyle = '#0284c7';
        ctx.beginPath();
        ctx.ellipse(0, fy + r * 0.21, r * 0.085, r * 0.105, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Signature joyful "^ ^" happy curved eyes & cheerful smile!
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.arc(-eyeSp, fy + r * 0.04, r * 0.12, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc( eyeSp, fy + r * 0.04, r * 0.12, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
        // Happy open grin when pressed on glass, cute smile on airbrake
        if (faceMood === 'grin') {
          ctx.fillStyle = '#0284c7';
          ctx.beginPath();
          ctx.arc(0, fy + r * 0.14, r * 0.13, 0.06 * Math.PI, 0.94 * Math.PI);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.lineWidth = lw * 0.85;
          ctx.beginPath();
          ctx.arc(0, fy + r * 0.12, r * 0.12, 0.20 * Math.PI, 0.80 * Math.PI);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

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
      resetNongNamFx();
      if (nongNamCanvas && nongNamCanvas.parentNode) {
        nongNamCanvas.parentNode.removeChild(nongNamCanvas);
      }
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
    triggerNongNamGlassSplat,
    updateNongNamScreenFx,
    resetNongNamFx,
    resetTrail,
    handoffToCinema,
    updateIdlePose,
    updateTakeoffPose,
    updateCinemaPose,
    getTelemetryState,
    dispose
  };
}
