/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6B — 100% Complete Full File)
 * Build   : BUILD 19:98 (?v=20261228-2255)
 * Features: 1. Earth GLB Spherical & Texture Integrity Guard: rejects accidental
 *              Blender Default Cubes / untextured planes so ZERO white wall can
 *              ever slice through Space Data Center, guaranteeing vivid 770m
 *              IMAX Earth + Swirling Cyclone Clouds!
 *           2. Wave-1 Priority GLB Hydration (OGS + TDRS + Gateway-Core first)
 *           3. Enhanced AO/PAT Lab Key Illumination + Nadir TDRS Dishes
 *           4. Restrained Hollywood IMAX 7-Element Solar Lens Flare
 *           5. Unified High-Energy 1,550 nm Optical Laser & Volumetric Cloud-Breach
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
  texture,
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
  normalize,
  smoothstep,
  clamp,
  pow,
  max,
  min,
  exp,
  length
} from 'three/tsl';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

// Exact 3D Spatial Anchors locked 1:1 with cameraDirector.js & everestWorld.js
const ANCHORS = Object.freeze({
  TELEPORT_BASE: new THREE.Vector3(0.0, 14.5, 122.0),
  OGS_DOME_POS: new THREE.Vector3(-2.5, 14.5, 121.0),
  OPT_EMITTER_POS: new THREE.Vector3(-2.5, 22.8, 121.0),
  AO_PAT_LAB_POS: new THREE.Vector3(9.4, 14.5, 126.2),
  USER_HUB_POS: new THREE.Vector3(-42.0, 5.5, 166.0),
  GATEWAY_SAT_POS: new THREE.Vector3(-12.0, 152.0, 120.0),
  DATA_CENTER_POS: new THREE.Vector3(24.0, 162.0, 114.0),
  DATA_CENTER_TURRET: new THREE.Vector3(16.9, 161.2, 114.0),
  DATA_CENTER_RX_PORT: new THREE.Vector3(21.2, 162.0, 114.2),
  DATA_CENTER_DORSAL_PORT: new THREE.Vector3(23.4, 162.8, 113.8),
  DATA_CENTER_AFT_PORT: new THREE.Vector3(26.6, 161.5, 112.6),
  RELAY_1_POS: new THREE.Vector3(-34.0, 174.0, 92.0),
  RELAY_2_POS: new THREE.Vector3(62.0, 172.0, 106.0),
  DIAMOND_ANCHOR: new THREE.Vector3(0.0, 14.2, -148.0)
});

// Elevated IMAX Orbital Sun Vector casting crisp daylight + twilight terminator across Earth
const ORBITAL_SUN_DIR = new THREE.Vector3(0.58, 0.72, -0.38).normalize();

// ============================================================================
// 1. DETERMINISTIC MATH, NOISE & VOLUMETRIC CLOUD TEXTURE GENERATORS
// ============================================================================
function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
}

function yieldNextFrame() {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

function spaceHash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function spaceNoise2D(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const a = spaceHash2D(ix, iy);
  const b = spaceHash2D(ix + 1, iy);
  const c = spaceHash2D(ix, iy + 1);
  const d = spaceHash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy * (1.0 - ux) + (d - b) * ux * uy;
}

function spaceFbm2D(xIn, yIn, octaves = 4) {
  let x = xIn;
  let y = yIn;
  let val = 0.0;
  let amp = 0.52;
  for (let i = 0; i < octaves; i++) {
    val += spaceNoise2D(x, y) * amp;
    const nx = x * 1.94 - y * 0.68 + 3.1;
    const ny = x * 0.68 + y * 1.94 + 5.7;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return val;
}

function tileableNoise2D(u, v, period, seed = 0.0) {
  const x = u * period;
  const y = v * period;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const x0 = ((ix % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y0 = ((iy % period) + period) % period;
  const y1 = (y0 + 1) % period;
  const a = spaceHash2D(x0 + seed * 17.3, y0 + seed * 31.7);
  const b = spaceHash2D(x1 + seed * 17.3, y0 + seed * 31.7);
  const c = spaceHash2D(x0 + seed * 17.3, y1 + seed * 31.7);
  const d = spaceHash2D(x1 + seed * 17.3, y1 + seed * 31.7);
  return a + (b - a) * ux + (c - a) * uy * (1.0 - ux) + (d - b) * ux * uy;
}

function createVolumetricCumulusTex(size = 384) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const cellN = 8;
  const cellPtsX = new Float32Array(cellN * cellN);
  const cellPtsY = new Float32Array(cellN * cellN);
  for (let cy = 0; cy < cellN; cy++) {
    for (let cx = 0; cx < cellN; cx++) {
      const ci = cy * cellN + cx;
      cellPtsX[ci] = cx + 0.16 + spaceHash2D(cx * 3.7 + 1.1, cy * 5.3 + 2.4) * 0.68;
      cellPtsY[ci] = cy + 0.16 + spaceHash2D(cx * 7.1 + 4.2, cy * 2.9 + 6.7) * 0.68;
    }
  }

  for (let py = 0; py < size; py++) {
    const v = py / size;
    const wy = v * cellN;
    const baseCy = Math.floor(wy);
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const wx = u * cellN;
      const baseCx = Math.floor(wx);

      let minDistSq = 4.0;
      for (let oy = -1; oy <= 1; oy++) {
        const cy = ((baseCy + oy) % cellN + cellN) % cellN;
        for (let ox = -1; ox <= 1; ox++) {
          const cx = ((baseCx + ox) % cellN + cellN) % cellN;
          const ci = cy * cellN + cx;
          const dx = baseCx + ox + (cellPtsX[ci] - cx) - wx;
          const dy = baseCy + oy + (cellPtsY[ci] - cy) - wy;
          const dSq = dx * dx + dy * dy;
          if (dSq < minDistSq) minDistSq = dSq;
        }
      }
      const worleyBillow = clamp01(1.0 - Math.sqrt(minDistSq) * 0.92);

      const f1 = tileableNoise2D(u, v, 5, 1.0);
      const f2 = tileableNoise2D(u, v, 11, 2.0);
      const f3 = tileableNoise2D(u, v, 23, 3.0);
      const f4 = tileableNoise2D(u, v, 47, 4.0);

      const macroFbm = f1 * 0.50 + f2 * 0.30 + f3 * 0.14 + f4 * 0.06;
      const fineWisps = f2 * 0.35 + f3 * 0.40 + f4 * 0.25;
      const density = clamp01(macroFbm * 0.62 + worleyBillow * 0.46 - 0.14);
      const thickness = clamp01(Math.pow(density, 1.25) * 0.78 + worleyBillow * 0.32);

      const idx = (py * size + px) * 4;
      d[idx] = Math.round(density * 255);
      d[idx + 1] = Math.round(fineWisps * 255);
      d[idx + 2] = Math.round(thickness * 255);
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createCloudWallBillowTex() {
  const s = 192;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(s, s);
  const d = img.data;
  for (let y = 0; y < s; y++) {
    const ny = (y / (s - 1)) * 2.0 - 1.0;
    for (let x = 0; x < s; x++) {
      const nx = (x / (s - 1)) * 2.0 - 1.0;
      const r = Math.hypot(nx, ny);
      const radial = Math.max(0.0, 1.0 - r);
      const n1 = spaceFbm2D(nx * 2.8 + 4.1, ny * 2.8 - 2.3, 4);
      const n2 = spaceNoise2D(nx * 7.5 - 1.4, ny * 7.5 + 3.2);
      const puff = clamp01(radial * radial * (0.42 + n1 * 0.95 + n2 * 0.25) * 1.35);
      const shade = 216 + Math.round((0.5 - ny * 0.42 + n1 * 0.22) * 39);
      const idx = (y * s + x) * 4;
      d[idx] = Math.min(255, shade);
      d[idx + 1] = Math.min(255, shade + 4);
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(Math.pow(puff, 1.15) * 215);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 2. PRE-BAKED PROCEDURAL TEXTURES (LASERS, SDO SUN, SPACECRAFT & AO BENCH)
// ============================================================================
function createLaserBeamSheathTex() {
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, 'rgba(255,255,255,0.0)');
  g.addColorStop(0.06, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.50, 'rgba(255,255,255,1.0)');
  g.addColorStop(0.94, 'rgba(255,255,255,0.95)');
  g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 256);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createAnamorphicApertureFlareTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 64);

  const hg = ctx.createLinearGradient(0, 32, 256, 32);
  hg.addColorStop(0.0, 'rgba(125,211,252,0.0)');
  hg.addColorStop(0.25, 'rgba(125,211,252,0.32)');
  hg.addColorStop(0.46, 'rgba(224,248,255,0.92)');
  hg.addColorStop(0.50, 'rgba(255,255,255,1.0)');
  hg.addColorStop(0.54, 'rgba(224,248,255,0.92)');
  hg.addColorStop(0.75, 'rgba(125,211,252,0.32)');
  hg.addColorStop(1.0, 'rgba(125,211,252,0.0)');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.ellipse(128, 32, 124, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const rg = ctx.createRadialGradient(128, 32, 1, 128, 32, 26);
  rg.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  rg.addColorStop(0.35, 'rgba(186,230,253,0.65)');
  rg.addColorStop(1.0, 'rgba(56,189,248,0.0)');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 256, 64);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSdoSolarPhotosphereTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(s, s);
  const d = img.data;
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const u = (x / s) * 8.0;
      const v = (y / s) * 4.0;
      const gran = spaceFbm2D(u * 2.2, v * 2.2, 4);
      const flare = Math.pow(Math.max(0.0, spaceNoise2D(u * 5.0 + 3.1, v * 5.0 - 1.7)), 2.2);
      const idx = (y * s + x) * 4;
      d[idx] = Math.min(255, Math.round(252 + flare * 3));
      d[idx + 1] = Math.min(255, Math.round(218 + gran * 32 + flare * 12));
      d[idx + 2] = Math.min(255, Math.round(142 + gran * 68 + flare * 38));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createSolarCoronaHaloTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  g.addColorStop(0.0, 'rgba(255,252,240,1.0)');
  g.addColorStop(0.18, 'rgba(255,232,184,0.88)');
  g.addColorStop(0.42, 'rgba(255,178,96,0.34)');
  g.addColorStop(0.72, 'rgba(234,112,42,0.09)');
  g.addColorStop(1.0, 'rgba(234,112,42,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLaserOcularGlareTex() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 32, 512, 32);
  g.addColorStop(0.0, 'rgba(255,196,120,0.0)');
  g.addColorStop(0.22, 'rgba(255,214,152,0.20)');
  g.addColorStop(0.47, 'rgba(255,244,218,0.84)');
  g.addColorStop(0.50, 'rgba(255,255,255,1.0)');
  g.addColorStop(0.53, 'rgba(255,244,218,0.84)');
  g.addColorStop(0.78, 'rgba(255,214,152,0.20)');
  g.addColorStop(1.0, 'rgba(255,196,120,0.0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(256, 32, 250, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Soft Translucent Optical Aperture Bokeh (restrained cinema glass look — no sharp cartoon polygons!)
function createHexApertureBokehTex() {
  const s = 192;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const cx = s * 0.5;
  const cy = s * 0.5;
  const r = s * 0.39;

  ctx.save();
  ctx.filter = 'blur(4px)';
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2.0 + Math.PI / 6.0;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const fillG = ctx.createRadialGradient(cx, cy, r * 0.15, cx, cy, r);
  fillG.addColorStop(0.0, 'rgba(255,255,255,0.12)');
  fillG.addColorStop(0.76, 'rgba(255,255,255,0.22)');
  fillG.addColorStop(0.95, 'rgba(255,255,255,0.38)');
  fillG.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = fillG;
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Subtle Anti-Reflective Optical Lens Coating Ring (delicate cinema tint, NOT neon RGB!)
function createChromaticHaloRingTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 66, 128, 128, 124);
  g.addColorStop(0.0, 'rgba(0,0,0,0.0)');
  g.addColorStop(0.62, 'rgba(125,211,252,0.0)');
  g.addColorStop(0.75, 'rgba(125,211,252,0.18)');
  g.addColorStop(0.84, 'rgba(253,230,138,0.16)');
  g.addColorStop(0.92, 'rgba(253,186,116,0.12)');
  g.addColorStop(1.0, 'rgba(253,186,116,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createStarburstFlareTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  const core = ctx.createRadialGradient(128, 128, 2, 128, 128, 68);
  core.addColorStop(0.0, 'rgba(255,255,255,0.95)');
  core.addColorStop(0.24, 'rgba(255,244,218,0.58)');
  core.addColorStop(0.58, 'rgba(255,212,152,0.14)');
  core.addColorStop(1.0, 'rgba(255,212,152,0.0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, s, s);

  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((i * Math.PI) / 3.0 + 0.14);
    const rg = ctx.createLinearGradient(-118, 0, 118, 0);
    rg.addColorStop(0.0, 'rgba(255,236,196,0.0)');
    rg.addColorStop(0.36, 'rgba(255,240,210,0.22)');
    rg.addColorStop(0.50, 'rgba(255,255,255,0.82)');
    rg.addColorStop(0.64, 'rgba(255,240,210,0.22)');
    rg.addColorStop(1.0, 'rgba(255,236,196,0.0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(0, 0, 118, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Precision Dark-Anodized M6 Optical Breadboard Table Texture (real aerospace lab detail!)
function createOpticalBenchTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#1b2432';
  ctx.fillRect(0, 0, s, s);

  // Fine brushed steel horizontal sheen lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 1;
  for (let y = 0; y < s; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(s, y);
    ctx.stroke();
  }

  // M6 tapped mounting hole matrix (16x16 grid with chamfered rim)
  for (let gy = 8; gy < s; gy += 16) {
    for (let gx = 8; gx < s; gx += 16) {
      ctx.fillStyle = 'rgba(148, 163, 184, 0.24)';
      ctx.beginPath();
      ctx.arc(gx, gy, 3.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#070b12';
      ctx.beginPath();
      ctx.arc(gx, gy, 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Precision Dielectric Hex Mirror Coating Texture (subtle concentric polishing micro-rings)
function createDielectricMirrorTex() {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, s, s);
  g.addColorStop(0.0, '#cfe8ff');
  g.addColorStop(0.38, '#7aa7d6');
  g.addColorStop(0.65, '#3b6496');
  g.addColorStop(1.0, '#9bd0f8');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 1;
  for (let r = 14; r < 60; r += 10) {
    ctx.beginPath();
    ctx.arc(64, 64, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createKaptonMliGoldMaps() {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(s, s);
  const d = img.data;
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const crinkle = spaceFbm2D(x * 0.16, y * 0.16, 3);
      const idx = (y * s + x) * 4;
      d[idx] = Math.round(196 + crinkle * 56);
      d[idx + 1] = Math.round(142 + crinkle * 58);
      d[idx + 2] = Math.round(44 + crinkle * 34);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;
  return { map };
}

function createSolarCellMaps() {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#0c1f44';
  ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = 'rgba(148, 197, 255, 0.36)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= s; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(s, i);
    ctx.stroke();
  }
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;
  return { map };
}

function createAerospaceHullMaps() {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#dce4ee';
  ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = 'rgba(100, 116, 139, 0.25)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= s; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(s, i);
    ctx.stroke();
  }
  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.needsUpdate = true;
  return { map };
}

// ============================================================================
// 3. IMAX 70mm PHOTOREALISTIC EARTH, THIN SAPPHIRE RAYLEIGH & SDO SUN
// ============================================================================
function evalEarthContinentField(lonDeg, latDeg) {
  const blobs = [
    { lon: 78, lat: 54, rx: 56, ry: 22, w: 1.05 },
    { lon: 108, lat: 34, rx: 24, ry: 17, w: 0.96 },
    { lon: 88, lat: 31, rx: 16, ry: 9, w: 1.15 },
    { lon: 78, lat: 19, rx: 9.5, ry: 13, w: 0.95 },
    { lon: 101.5, lat: 14.5, rx: 6.5, ry: 10.5, w: 0.96 },
    { lon: 102, lat: 2, rx: 5.0, ry: 7.5, w: 0.72 },
    { lon: 114, lat: 1, rx: 6.5, ry: 6.0, w: 0.74 },
    { lon: 46, lat: 23, rx: 11, ry: 10, w: 0.96 },
    { lon: 18, lat: 50, rx: 24, ry: 13, w: 0.92 },
    { lon: 16, lat: 20, rx: 27, ry: 16, w: 1.04 },
    { lon: 25, lat: -14, rx: 15, ry: 21, w: 0.98 },
    { lon: 134, lat: -25, rx: 18, ry: 11, w: 0.96 },
    { lon: -100, lat: 46, rx: 32, ry: 18, w: 1.00 },
    { lon: -62, lat: -14, rx: 17, ry: 26, w: 0.98 },
    { lon: -42, lat: 72, rx: 14, ry: 9, w: 0.88 }
  ];

  let acc = 0.0;
  for (let i = 0; i < blobs.length; i++) {
    const b = blobs[i];
    let dLon = lonDeg - b.lon;
    if (dLon > 180) dLon -= 360;
    if (dLon < -180) dLon += 360;
    const dLat = latDeg - b.lat;
    const distSq = (dLon / b.rx) * (dLon / b.rx) + (dLat / b.ry) * (dLat / b.ry);
    if (distSq < 2.8) {
      acc = Math.max(acc, b.w * Math.exp(-distSq * 1.15));
    }
  }
  if (latDeg < -66.0) {
    acc = Math.max(acc, clamp01((-66.0 - latDeg) / 14.0));
  }
  return acc;
}

function createImaxEarthMaps(isMobile = false) {
  const W = isMobile ? 1024 : 1536;
  const H = isMobile ? 512 : 768;

  const albCv = document.createElement('canvas');
  albCv.width = W;
  albCv.height = H;
  const albCtx = albCv.getContext('2d');
  const albImg = albCtx.createImageData(W, H);
  const aD = albImg.data;

  const datCv = document.createElement('canvas');
  datCv.width = W;
  datCv.height = H;
  const datCtx = datCv.getContext('2d');
  const datImg = datCtx.createImageData(W, H);
  const dD = datImg.data;

  const cldCv = document.createElement('canvas');
  cldCv.width = W;
  cldCv.height = H;
  const cldCtx = cldCv.getContext('2d');
  const cldImg = cldCtx.createImageData(W, H);
  const cD = cldImg.data;

  const cyclones = [
    { lon: 122, lat: 18, rad: 16, dir: 1 },
    { lon: 84, lat: -14, rad: 18, dir: -1 },
    { lon: 42, lat: 46, rad: 22, dir: 1 },
    { lon: -48, lat: 32, rad: 20, dir: 1 },
    { lon: 158, lat: -36, rad: 24, dir: -1 }
  ];

  for (let py = 0; py < H; py++) {
    const v = py / (H - 1);
    const latDeg = 90.0 - v * 180.0;
    const absLat = Math.abs(latDeg);
    const latRad = (latDeg * Math.PI) / 180.0;
    const cosLat = Math.max(0.12, Math.cos(latRad));

    for (let px = 0; px < W; px++) {
      const u = px / (W - 1);
      const lonDeg = u * 360.0 - 180.0;
      const lonRad = (lonDeg * Math.PI) / 180.0;

      const sx = Math.cos(lonRad) * cosLat;
      const sy = Math.sin(latRad);
      const sz = Math.sin(lonRad) * cosLat;

      const coastNoise =
        spaceFbm2D(sx * 4.2 + sz * 1.9 + 2.1, sy * 4.2 - sz * 2.4 + 4.3, 4) - 0.5;
      const detailNoise = spaceFbm2D(sx * 12.5 - 3.7, sy * 12.5 + sz * 8.2, 3);

      const rawCont = evalEarthContinentField(lonDeg, latDeg) + coastNoise * 0.34;
      const landMask = clamp01((rawCont - 0.44) / 0.08);
      const shallowShelf = clamp01((rawCont - 0.33) / 0.13) * (1.0 - landMask);

      let r = 0;
      let g = 0;
      let b = 0;
      let cityLight = 0.0;
      let elevVal = 0.0;

      if (landMask > 0.02) {
        elevVal = clamp01((rawCont - 0.46) * 2.2 + detailNoise * 0.35);
        const desertBelt =
          Math.exp(-Math.pow((absLat - 24.0) / 13.0, 2.0)) *
          clamp01(0.45 + spaceNoise2D(sx * 3.5 + 1.1, sz * 3.5 + 2.7) * 0.9);
        const polarSnow = clamp01((absLat - 63.0) / 14.0 + (elevVal - 0.78) * 1.6);

        const vegR = 26 + detailNoise * 34;
        const vegG = 68 + detailNoise * 44;
        const vegB = 32 + detailNoise * 22;

        const desR = 186 + detailNoise * 40;
        const desG = 148 + detailNoise * 32;
        const desB = 98 + detailNoise * 24;

        let lR = vegR * (1.0 - desertBelt) + desR * desertBelt;
        let lG = vegG * (1.0 - desertBelt) + desG * desertBelt;
        let lB = vegB * (1.0 - desertBelt) + desB * desertBelt;

        lR = lR * (1.0 - polarSnow) + 236 * polarSnow;
        lG = lG * (1.0 - polarSnow) + 242 * polarSnow;
        lB = lB * (1.0 - polarSnow) + 248 * polarSnow;

        const oR = 4 + shallowShelf * 18;
        const oG = 20 + shallowShelf * 76;
        const oB = 56 + shallowShelf * 72;

        r = oR * (1.0 - landMask) + lR * landMask;
        g = oG * (1.0 - landMask) + lG * landMask;
        b = oB * (1.0 - landMask) + lB * landMask;

        const popZone =
          Math.exp(-Math.pow((absLat - 28.0) / 22.0, 2.0)) * (1.0 - polarSnow * 0.95);
        const citySpark = Math.pow(
          Math.max(0.0, spaceNoise2D(sx * 28.0 + 4.1, sy * 28.0 + sz * 28.0) - 0.52) / 0.48,
          2.2
        );
        cityLight = clamp01(landMask * popZone * citySpark * 1.65);
      } else {
        const oceanVar = detailNoise * 0.14;
        r = 4 + shallowShelf * 20 + oceanVar * 7;
        g = 19 + shallowShelf * 82 + oceanVar * 22;
        b = 54 + shallowShelf * 76 + oceanVar * 32;
      }

      const idx = (py * W + px) * 4;
      aD[idx] = Math.min(255, Math.round(r));
      aD[idx + 1] = Math.min(255, Math.round(g));
      aD[idx + 2] = Math.min(255, Math.round(b));
      aD[idx + 3] = 255;

      dD[idx] = Math.round(landMask * 255);
      dD[idx + 1] = Math.round(cityLight * 255);
      dD[idx + 2] = Math.round(elevVal * 255);
      dD[idx + 3] = 255;

      let cldVal =
        spaceFbm2D(sx * 5.2 + sy * 1.6 + 6.4, sy * 6.8 + sz * 4.8 - 2.2, 4) * 0.72 +
        spaceNoise2D(sx * 14.0, sy * 14.0 + sz * 11.0) * 0.28;
      const itczBoost = Math.exp(-Math.pow(latDeg / 14.0, 2.0)) * 0.12;
      const stormBelt = Math.exp(-Math.pow((absLat - 48.0) / 14.0, 2.0)) * 0.14;
      cldVal += itczBoost + stormBelt;

      for (let c = 0; c < cyclones.length; c++) {
        const cy = cyclones[c];
        let dxC = lonDeg - cy.lon;
        if (dxC > 180) dxC -= 360;
        if (dxC < -180) dxC += 360;
        const dyC = latDeg - cy.lat;
        const rC = Math.hypot(dxC, dyC);
        if (rC < cy.rad) {
          const ang = Math.atan2(dyC, dxC) + (1.0 - rC / cy.rad) * 3.8 * cy.dir;
          const arm = Math.sin(ang * 2.0) * 0.5 + 0.5;
          const eye = clamp01((rC - 1.4) / 3.2);
          cldVal += (1.0 - rC / cy.rad) * (0.24 + arm * 0.36) * eye;
        }
      }

      const cloudAlpha = clamp01((cldVal - 0.52) / 0.34);
      cD[idx] = 248;
      cD[idx + 1] = 251;
      cD[idx + 2] = 255;
      cD[idx + 3] = Math.round(Math.pow(cloudAlpha, 1.15) * 238);
    }
  }

  albCtx.putImageData(albImg, 0, 0);
  datCtx.putImageData(datImg, 0, 0);
  cldCtx.putImageData(cldImg, 0, 0);

  const albedoTex = new THREE.CanvasTexture(albCv);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.anisotropy = isMobile ? 4 : 8;
  albedoTex.needsUpdate = true;

  const dataTex = new THREE.CanvasTexture(datCv);
  dataTex.colorSpace = THREE.NoColorSpace;
  dataTex.wrapS = THREE.RepeatWrapping;
  dataTex.needsUpdate = true;

  const cloudTex = new THREE.CanvasTexture(cldCv);
  cloudTex.colorSpace = THREE.SRGBColorSpace;
  cloudTex.wrapS = THREE.RepeatWrapping;
  cloudTex.anisotropy = isMobile ? 4 : 8;
  cloudTex.needsUpdate = true;

  return { albedoTex, dataTex, cloudTex };
}

function createTslImaxEarthMaterial({ albedoTex, dataTex, uSunDir }) {
  try {
    const pUv = uv();
    const alb = texture(albedoTex, pUv).rgb;
    const dat = texture(dataTex, pUv);
    const landMask = dat.r;
    const cityMask = dat.g;
    const oceanMask = float(1.0).sub(landMask);

    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const H = normalize(L.add(V));

    const ndl = dot(N, L);
    const dayFactor = smoothstep(-0.14, 0.22, ndl);
    const diffuse = max(float(0.0), ndl);

    const twilight = exp(ndl.mul(ndl).mul(-26.0));
    const twilightCol = vec3(0.95, 0.42, 0.14).mul(twilight).mul(0.24);

    const specPow = pow(max(float(0.0001), dot(N, H)), float(135.0));
    const sunGlint = vec3(1.0, 0.95, 0.86).mul(specPow).mul(oceanMask).mul(dayFactor).mul(0.42);

    const ndv = clamp(dot(N, V), 0.0, 1.0);
    const limbBlue = pow(max(float(0.0001), float(1.0).sub(ndv)), float(4.2));
    const atmoVeil = vec3(0.18, 0.56, 1.0).mul(limbBlue).mul(float(0.12).add(dayFactor.mul(0.26)));

    const nightMask = float(1.0).sub(smoothstep(-0.22, 0.08, ndl));
    const cityGlow = vec3(1.0, 0.78, 0.42).mul(cityMask).mul(nightMask).mul(1.35);

    const litSurface = alb.mul(float(0.12).add(diffuse.mul(1.12))).add(twilightCol).add(sunGlint).add(atmoVeil).add(cityGlow);

    const mat = new THREE.MeshBasicNodeMaterial({ fog: false });
    mat.colorNode = litSurface;
    return { mat, isTsl: true };
  } catch (_) {
    const mat = new THREE.MeshStandardMaterial({
      map: albedoTex,
      emissiveMap: albedoTex,
      emissive: new THREE.Color(0x9ec5e8),
      emissiveIntensity: 0.26,
      roughness: 0.68,
      metalness: 0.05,
      fog: false
    });
    return { mat, isTsl: false };
  }
}

function createTslImaxCloudMaterial({ cloudTex, uSunDir, uVis }) {
  try {
    const pUv = uv();
    const cld = texture(cloudTex, pUv);
    const N = normalize(normalWorld);
    const L = normalize(uSunDir);
    const ndl = dot(N, L);
    const dayLit = float(0.18).add(smoothstep(-0.18, 0.35, ndl).mul(0.95));
    const twilight = exp(ndl.mul(ndl).mul(-22.0));

    const cloudCol = mix(vec3(0.84, 0.91, 1.0), vec3(1.0, 0.99, 0.97), dayLit)
      .mul(dayLit)
      .add(vec3(0.95, 0.52, 0.24).mul(twilight).mul(0.25));

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      fog: false
    });
    mat.colorNode = cloudCol;
    mat.opacityNode = cld.a.mul(uVis).mul(0.88);
    return { mat, isTsl: true };
  } catch (_) {
    const mat = new THREE.MeshBasicMaterial({
      map: cloudTex,
      color: 0xf4f9ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    return { mat, isTsl: false };
  }
}

function buildImaxRayleighLimb(earthRadius, uSunDir, isMobile = false) {
  const group = new THREE.Group();
  const uVis = uniform(0.0);

  let mat;
  let isTsl = false;
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const sunDay = float(0.28).add(smoothstep(-0.25, 0.42, dot(N, L)).mul(0.72));

    const innerRim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(5.4));
    const outerFeather = smoothstep(0.0, 0.24, ndv);
    const limbBand = innerRim.mul(outerFeather).mul(sunDay);

    const col = mix(vec3(0.06, 0.34, 0.92), vec3(0.42, 0.80, 1.0), innerRim).mul(1.04);
    mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = col;
    mat.opacityNode = clamp(limbBand.mul(uVis).mul(1.42), 0.0, 0.65);
    isTsl = true;
  } catch (_) {
    mat = new THREE.MeshBasicMaterial({
      color: 0x2563eb,
      transparent: true,
      opacity: 0.0,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }

  const limbMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.014, isMobile ? 48 : 64, isMobile ? 32 : 44),
    mat
  );
  limbMesh.renderOrder = 4;
  limbMesh.frustumCulled = false;
  group.add(limbMesh);

  return {
    group,
    setOpacity(vis) {
      const v = clamp01(vis);
      uVis.value = v;
      if (!isTsl) mat.opacity = v * 0.14;
    },
    dispose() {
      limbMesh.geometry.dispose();
      mat.dispose();
    }
  };
}

/**
 * Restrained Hollywood IMAX 7-Element Camera-Axis Solar Lens Flare Rig:
 *   • Clean 6-point diffraction starburst + warm Panavision anamorphic streak
 *   • Subtle translucent glass bokeh & delicate coating halo (NO garish neon rainbows!)
 */
function buildFastAstrophysicalSun({
  radius = 10.2,
  sdoTex,
  coronaTex,
  laserGlareTex,
  hexBokehTex,
  chromaRingTex,
  starburstTex,
  isMobile = false
}) {
  const sunGroup = new THREE.Group();

  const photosphereMat = new THREE.MeshBasicMaterial({
    map: sdoTex,
    color: new THREE.Color(1.42, 1.35, 1.22),
    transparent: true,
    opacity: 0.0,
    fog: false
  });
  const photosphere = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 20), photosphereMat);
  sunGroup.add(photosphere);

  const coronaMat = new THREE.SpriteMaterial({
    map: coronaTex,
    color: 0xffd79b,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const corona = new THREE.Sprite(coronaMat);
  corona.scale.set(radius * 7.2, radius * 7.2, 1.0);
  sunGroup.add(corona);

  const anamorphicMat = new THREE.SpriteMaterial({
    map: laserGlareTex,
    color: 0xffe4b8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const anamorphic = new THREE.Sprite(anamorphicMat);
  anamorphic.scale.set(radius * 21.0, radius * 1.45, 1.0);
  sunGroup.add(anamorphic);

  const flareRig = new THREE.Group();
  flareRig.visible = false;
  flareRig.scale.setScalar(0.0001);

  const ghostSpecs = isMobile
    ? [
        { t: 0.00, tex: starburstTex,  color: 0xfff3d6, scaleX: 10.5, scaleY: 10.5, op: 0.62 },
        { t: 0.00, tex: laserGlareTex, color: 0xffe2b0, scaleX: 25.0, scaleY:  1.9, op: 0.56 },
        { t: 0.62, tex: hexBokehTex,   color: 0x93c5fd, scaleX:  2.2, scaleY:  2.2, op: 0.16 },
        { t: 1.24, tex: chromaRingTex, color: 0xfff4e0, scaleX:  6.2, scaleY:  6.2, op: 0.14 },
        { t: 1.78, tex: hexBokehTex,   color: 0xfde68a, scaleX:  3.0, scaleY:  3.0, op: 0.12 }
      ]
    : [
        { t: 0.00, tex: starburstTex,  color: 0xfff4da, scaleX: 11.2, scaleY: 11.2, op: 0.66 },
        { t: 0.00, tex: laserGlareTex, color: 0xffe4b8, scaleX: 30.0, scaleY:  1.8, op: 0.60 },
        { t: 0.40, tex: coronaTex,     color: 0xfdba74, scaleX:  2.8, scaleY:  2.8, op: 0.18 },
        { t: 0.78, tex: hexBokehTex,   color: 0x7dd3fc, scaleX:  2.0, scaleY:  2.0, op: 0.16 },
        { t: 1.20, tex: chromaRingTex, color: 0xfff5e4, scaleX:  7.4, scaleY:  7.4, op: 0.16 },
        { t: 1.62, tex: hexBokehTex,   color: 0x93c5fd, scaleX:  1.5, scaleY:  1.5, op: 0.14 },
        { t: 2.02, tex: hexBokehTex,   color: 0xfde68a, scaleX:  3.6, scaleY:  3.6, op: 0.11 }
      ];

  const ghosts = [];
  for (let i = 0; i < ghostSpecs.length; i++) {
    const gs = ghostSpecs[i];
    const gMat = new THREE.SpriteMaterial({
      map: gs.tex,
      color: gs.color,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthTest: false,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(gMat);
    sp.renderOrder = 20 + i;
    sp.frustumCulled = false;
    flareRig.add(sp);
    ghosts.push({ sp, mat: gMat, spec: gs });
  }

  const _sunPos = new THREE.Vector3();
  const _camToSun = new THREE.Vector3();
  const _camToEarth = new THREE.Vector3();
  const _planeCenter = new THREE.Vector3();
  const _sunOnPlane = new THREE.Vector3();
  const _axisVec = new THREE.Vector3();

  return {
    sunGroup,
    flareRig,
    update({ t, vis, cameraPos, camForward, earthCenter, earthRadius }) {
      const v = clamp01(vis);
      const on = v > 0.008;
      sunGroup.visible = on;
      sunGroup.scale.setScalar(on ? 1.0 : 0.0001);
      if (!on) {
        flareRig.visible = false;
        flareRig.scale.setScalar(0.0001);
        return 0.0;
      }

      photosphere.rotation.y = t * 0.035;
      photosphereMat.opacity = v;

      let align = 0.0;
      let occl = 1.0;
      let horizonBoost = 1.0;

      if (cameraPos && camForward) {
        sunGroup.getWorldPosition(_sunPos);
        _camToSun.subVectors(_sunPos, cameraPos);
        const sunDist = Math.max(1.0, _camToSun.length());
        _camToSun.divideScalar(sunDist);

        if (earthCenter && earthRadius > 1.0) {
          _camToEarth.subVectors(earthCenter, cameraPos);
          const proj = _camToEarth.dot(_camToSun);
          if (proj > 0.0 && proj < sunDist) {
            const perpDistSq = _camToEarth.lengthSq() - proj * proj;
            const perpDist = Math.sqrt(Math.max(0.0, perpDistSq));
            const clearBand = perpDist - earthRadius * 0.992;
            occl = clamp01((clearBand + 2.0) / 14.0);
            const rimProximity = Math.exp(-Math.pow((clearBand - 5.0) / 9.0, 2.0));
            horizonBoost = 1.0 + rimProximity * 0.30;
          }
        }

        const dotFwd = camForward.dot(_camToSun);
        const inView = clamp01((dotFwd - 0.42) / 0.52);
        align = inView * inView * (3.0 - 2.0 * inView) * occl;

        const flareStrength = v * align * horizonBoost;
        const flareOn = flareStrength > 0.01 && dotFwd > 0.40;
        flareRig.visible = flareOn;
        flareRig.scale.setScalar(flareOn ? 1.0 : 0.0001);

        if (flareOn) {
          const PLANE_DIST = 24.0;
          _planeCenter.copy(cameraPos).addScaledVector(camForward, PLANE_DIST);
          _sunOnPlane.copy(cameraPos).addScaledVector(_camToSun, PLANE_DIST / Math.max(0.35, dotFwd));
          _axisVec.subVectors(_planeCenter, _sunOnPlane);

          const pulse = 0.95 + 0.05 * Math.sin(t * 2.6);
          for (let i = 0; i < ghosts.length; i++) {
            const gh = ghosts[i];
            const gs = gh.spec;
            gh.sp.position.copy(_sunOnPlane).addScaledVector(_axisVec, gs.t);
            const scMul = (0.82 + flareStrength * 0.32) * pulse;
            gh.sp.scale.set(gs.scaleX * scMul, gs.scaleY * scMul, 1.0);
            gh.mat.opacity = clamp01(flareStrength * gs.op * pulse);
          }
        }
      } else {
        flareRig.visible = false;
        flareRig.scale.setScalar(0.0001);
      }

      const pulse = 0.96 + 0.04 * Math.sin(t * 2.1);
      coronaMat.opacity = v * (0.54 + align * 0.26) * occl * pulse;
      anamorphicMat.opacity = v * (0.22 + align * 0.54) * occl * pulse;
      return v * align;
    },
    dispose() {
      photosphere.geometry.dispose();
      photosphereMat.dispose();
      coronaMat.dispose();
      anamorphicMat.dispose();
      ghosts.forEach((g) => g.mat.dispose());
    }
  };
}

// ============================================================================
// 4. UNIFIED HIGH-ENERGY OPTICAL LASER SYSTEM & HOLLYWOOD CLOUD-BREACH
// ============================================================================
const tslRevSmooth = (lo, hi, x) => float(1.0).sub(smoothstep(lo, hi, x));

function buildHighEnergyUplinkLaser({
  startPos,
  endPos,
  beamSheathTex,
  glowTex,
  flareTex,
  isMobile = false,
  coreRadiusTop = 0.17,
  coreRadiusBot = 0.22,
  sheathRadiusTop = 0.62,
  sheathRadiusBot = 0.96,
  coreTintHex = 0x93ebff,
  sheathTintHex = 0x148fff,
  sheathHiHex = 0xadf5ff,
  collarHexA = 0xe0f8ff,
  collarHexB = 0x38bdf8,
  flareStartHex = 0xbae6fd,
  flareEndHex = 0x38bdf8,
  collarCount: collarCountOverride = null,
  packetCount: packetCountOverride = null,
  collarRadius = 0.95,
  collarTube = 0.055,
  flareScale = 1.0,
  speedMul = 1.0,
  includeAirCone = true
}) {
  const group = new THREE.Group();
  const dirVec = new THREE.Vector3().subVectors(endPos, startPos);
  const totalLen = Math.max(0.1, dirVec.length());
  const midPt = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
  const normDir = dirVec.clone().normalize();
  const beamQuat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    normDir
  );

  const uTime = uniform(0.0);
  const uPower = uniform(0.0);
  const uSurge = uniform(0.0);

  const cCoreTint = new THREE.Color(coreTintHex);
  const cSheathLo = new THREE.Color(sheathTintHex);
  const cSheathHi = new THREE.Color(sheathHiHex);

  let coreMat;
  let coreIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fres = pow(max(float(0.0001), ndv), float(1.45));
    const endFade = smoothstep(0.0, 0.025, pUv.y).mul(tslRevSmooth(0.97, 1.0, pUv.y));

    const waveFast = pow(
      max(float(0.0001), sin(pUv.y.mul(52.0).sub(uTime.mul(36.0 * speedMul))).mul(0.5).add(0.5)),
      float(3.2)
    );
    const waveShock = pow(
      max(float(0.0001), sin(pUv.y.mul(16.0).sub(uTime.mul(18.0 * speedMul))).mul(0.5).add(0.5)),
      float(4.5)
    );

    const coreCol = mix(
      vec3(cCoreTint.r, cCoreTint.g, cCoreTint.b),
      vec3(1.0, 1.0, 1.0),
      clamp(fres.mul(0.75).add(waveFast.mul(0.45)), 0.0, 1.0)
    ).mul(float(2.85).add(waveFast.mul(1.25)).add(waveShock.mul(1.65)).add(uSurge.mul(1.10)));

    coreMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    coreMat.colorNode = coreCol;
    coreMat.opacityNode = clamp(fres.mul(endFade).mul(uPower).mul(1.12), 0.0, 0.99);
    coreIsTsl = true;
  } catch (_) {
    coreMat = new THREE.MeshBasicMaterial({
      map: beamSheathTex,
      color: cCoreTint.clone().multiplyScalar(2.6),
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadiusTop, coreRadiusBot, totalLen, 14, 1, true),
    coreMat
  );
  coreMesh.position.copy(midPt);
  coreMesh.quaternion.copy(beamQuat);
  coreMesh.renderOrder = 6;
  group.add(coreMesh);

  let sheathMat;
  let sheathIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const softEdge = pow(max(float(0.0001), ndv), float(2.85));
    const endFade = smoothstep(0.0, 0.035, pUv.y).mul(tslRevSmooth(0.96, 1.0, pUv.y));

    const helixA = sin(pUv.x.mul(18.8495).add(pUv.y.mul(44.0)).sub(uTime.mul(26.0 * speedMul)))
      .mul(0.5)
      .add(0.5);
    const helixB = sin(pUv.x.mul(-12.5663).add(pUv.y.mul(28.0)).sub(uTime.mul(19.0 * speedMul)))
      .mul(0.5)
      .add(0.5);
    const energyStrands = pow(max(float(0.0001), helixA.mul(0.6).add(helixB.mul(0.4))), float(2.2));

    const sheathCol = mix(
      vec3(cSheathLo.r, cSheathLo.g, cSheathLo.b),
      vec3(cSheathHi.r, cSheathHi.g, cSheathHi.b),
      energyStrands
    ).mul(float(1.45).add(energyStrands.mul(1.35)).add(uSurge.mul(0.85)));

    sheathMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    sheathMat.colorNode = sheathCol;
    sheathMat.opacityNode = clamp(
      softEdge.mul(float(0.32).add(energyStrands.mul(0.52))).mul(endFade).mul(uPower),
      0.0,
      0.78
    );
    sheathIsTsl = true;
  } catch (_) {
    sheathMat = new THREE.MeshBasicMaterial({
      map: beamSheathTex,
      color: sheathTintHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const sheathMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(sheathRadiusTop, sheathRadiusBot, totalLen, 16, 1, true),
    sheathMat
  );
  sheathMesh.position.copy(midPt);
  sheathMesh.quaternion.copy(beamQuat);
  sheathMesh.renderOrder = 6;
  group.add(sheathMesh);

  let airConeMat = null;
  let airConeIsTsl = false;
  if (includeAirCone) {
    const airTopFrac = 0.44;
    const airEndPt = new THREE.Vector3().lerpVectors(startPos, endPos, airTopFrac);
    const airMidPt = new THREE.Vector3().addVectors(startPos, airEndPt).multiplyScalar(0.5);
    const airLen = startPos.distanceTo(airEndPt);

    try {
      const pUv = uv();
      const N = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));
      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      const softRayleigh = pow(max(float(0.0001), ndv), float(2.5));
      const altDensity = smoothstep(0.0, 0.08, pUv.y).mul(tslRevSmooth(0.45, 1.0, pUv.y));
      const turbPulse = sin(pUv.y.mul(22.0).sub(uTime.mul(14.0))).mul(0.14).add(0.86);

      airConeMat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      airConeMat.colorNode = vec3(0.24, 0.76, 1.25).mul(turbPulse).mul(float(1.0).add(uSurge.mul(0.55)));
      airConeMat.opacityNode = clamp(softRayleigh.mul(altDensity).mul(uPower).mul(0.32), 0.0, 0.42);
      airConeIsTsl = true;
    } catch (_) {
      airConeMat = new THREE.MeshBasicMaterial({
        map: beamSheathTex,
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      });
    }
    const airConeMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(1.15, 2.55, airLen, 16, 1, true),
      airConeMat
    );
    airConeMesh.position.copy(airMidPt);
    airConeMesh.quaternion.copy(beamQuat);
    airConeMesh.renderOrder = 5;
    group.add(airConeMesh);
  }

  const collarCount =
    collarCountOverride !== null ? collarCountOverride : isMobile ? 3 : 5;
  const collarGeo = collarCount > 0 ? new THREE.TorusGeometry(collarRadius, collarTube, 8, 28) : null;
  if (collarGeo) collarGeo.rotateX(Math.PI * 0.5);
  const collars = [];
  for (let c = 0; c < collarCount; c++) {
    const cMat = new THREE.MeshBasicMaterial({
      color: c % 2 === 0 ? collarHexA : collarHexB,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const m = new THREE.Mesh(collarGeo, cMat);
    m.quaternion.copy(beamQuat);
    m.renderOrder = 7;
    group.add(m);
    collars.push({ mesh: m, mat: cMat, phase: c / collarCount });
  }

  const pktCount =
    packetCountOverride !== null ? packetCountOverride : isMobile ? 4 : 7;
  const packets = [];
  for (let i = 0; i < pktCount; i++) {
    const pMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: collarHexA,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(pMat);
    sp.scale.setScalar((1.05 + (i % 3) * 0.36) * Math.max(0.55, flareScale));
    sp.renderOrder = 7;
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / Math.max(1, pktCount) });
  }

  const flareStartMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: flareStartHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const flareStart = new THREE.Sprite(flareStartMat);
  flareStart.position.copy(startPos);
  flareStart.scale.set(11.0 * flareScale, 2.6 * flareScale, 1.0);
  flareStart.renderOrder = 7;
  group.add(flareStart);

  const flareEndMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: flareEndHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const flareEnd = new THREE.Sprite(flareEndMat);
  flareEnd.position.copy(endPos);
  flareEnd.scale.set(9.5 * flareScale, 2.2 * flareScale, 1.0);
  flareEnd.renderOrder = 7;
  group.add(flareEnd);

  return {
    group,
    update(t, powVal, surgeVal = 0.0) {
      const p = clamp01(powVal);
      const s = clamp01(surgeVal);
      const active = p > 0.008;
      group.visible = active;
      group.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) return;

      uTime.value = t;
      uPower.value = p;
      uSurge.value = s;

      const shimmer = 0.92 + 0.08 * Math.sin(t * 22.0);
      const widthPulse = 1.0 + s * 0.34;
      coreMesh.scale.set(widthPulse, 1.0, widthPulse);
      sheathMesh.scale.set(1.0 + s * 0.48, 1.0, 1.0 + s * 0.48);

      if (!coreIsTsl) coreMat.opacity = p * 0.96 * shimmer;
      if (!sheathIsTsl) sheathMat.opacity = p * 0.36 * shimmer;
      if (airConeMat && !airConeIsTsl) airConeMat.opacity = p * 0.22 * shimmer;

      for (let c = 0; c < collars.length; c++) {
        const col = collars[c];
        const f = (col.phase + t * 0.92 * speedMul) % 1.0;
        col.mesh.position.lerpVectors(startPos, endPos, f);
        const env = Math.sin(f * Math.PI);
        const radSc = 0.55 + (1.0 - f) * 0.65 + s * 0.45;
        col.mesh.scale.set(radSc, 1.0, radSc);
        col.mat.opacity = p * env * (0.42 + s * 0.36);
      }

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        const f = (pk.phase + t * 1.15 * speedMul) % 1.0;
        pk.sp.position.lerpVectors(startPos, endPos, f);
        pk.mat.opacity = p * Math.sin(f * Math.PI) * (0.76 + s * 0.22);
      }

      flareStartMat.opacity = p * (0.76 + s * 0.22) * shimmer;
      flareEndMat.opacity = p * 0.74 * shimmer;
    }
  };
}

function buildHollywoodCloudBreachSystem({
  startPos,
  endPos,
  cumulusTex,
  billowTex,
  glowTex,
  flareTex,
  isMobile = false
}) {
  const CLOUD_DECK_Y = 56.0;
  const fracAtCloud = clamp01(
    (CLOUD_DECK_Y - startPos.y) / Math.max(1.0, endPos.y - startPos.y)
  );
  const breachCenter = new THREE.Vector3().lerpVectors(startPos, endPos, fracAtCloud);

  const root = new THREE.Group();
  root.position.copy(breachCenter);
  root.visible = false;
  root.scale.setScalar(0.0001);

  const uTime = uniform(0.0);
  const uBreach = uniform(0.0);
  const uBeamEnergy = uniform(0.0);
  const uDeckVis = uniform(0.0);

  const layerSpecs = isMobile
    ? [
        { dy: -7.5, span: 230, heightT: 0.05, uvScale: 2.3, holeMul: 0.90, rot: 0.2, dens: 0.90, isCirrus: false },
        { dy:  0.0, span: 245, heightT: 0.52, uvScale: 2.6, holeMul: 1.00, rot: 1.4, dens: 0.96, isCirrus: false },
        { dy:  7.8, span: 255, heightT: 0.96, uvScale: 2.9, holeMul: 1.12, rot: 2.6, dens: 0.88, isCirrus: false },
        { dy: 19.0, span: 280, heightT: 1.00, uvScale: 3.6, holeMul: 1.38, rot: 0.9, dens: 0.52, isCirrus: true }
      ]
    : [
        { dy: -8.6, span: 245, heightT: 0.00, uvScale: 2.2, holeMul: 0.86, rot: 0.15, dens: 0.88, isCirrus: false },
        { dy: -4.1, span: 255, heightT: 0.28, uvScale: 2.5, holeMul: 0.94, rot: 1.10, dens: 0.94, isCirrus: false },
        { dy:  0.4, span: 265, heightT: 0.56, uvScale: 2.7, holeMul: 1.02, rot: 2.15, dens: 0.98, isCirrus: false },
        { dy:  4.9, span: 270, heightT: 0.84, uvScale: 3.0, holeMul: 1.12, rot: 3.25, dens: 0.92, isCirrus: false },
        { dy:  9.4, span: 275, heightT: 1.00, uvScale: 3.2, holeMul: 1.22, rot: 4.30, dens: 0.82, isCirrus: false },
        { dy: 19.5, span: 295, heightT: 1.00, uvScale: 3.8, holeMul: 1.42, rot: 0.80, dens: 0.50, isCirrus: true }
      ];

  const layerFallbackMats = [];

  for (let i = 0; i < layerSpecs.length; i++) {
    const spec = layerSpecs[i];
    const geo = new THREE.PlaneGeometry(spec.span, spec.span, 1, 1);
    geo.rotateX(-Math.PI * 0.5);

    let mat;
    let isTsl = false;
    try {
      const pUv = uv();
      const d = pUv.sub(vec2(0.5, 0.5));
      const r = max(float(0.0001), length(d));
      const dir2 = d.div(r);

      const holeRad = float(0.004).add(uBreach.mul(float(0.092 * spec.holeMul)));
      const pushField = exp(max(float(0.0), r.sub(holeRad)).mul(-9.5)).mul(uBreach);
      const pushDist = pushField.mul(float(0.068 * spec.holeMul));
      const dPushed = d.sub(dir2.mul(pushDist));

      const swirlAng = uBreach
        .mul(float(spec.isCirrus ? 0.35 : 0.72))
        .mul(exp(r.mul(-6.8)))
        .add(float(spec.rot));
      const cA = cos(swirlAng);
      const sA = sin(swirlAng);
      const dSwirl = vec2(
        dPushed.x.mul(cA).sub(dPushed.y.mul(sA)),
        dPushed.x.mul(sA).add(dPushed.y.mul(cA))
      );

      const drift = vec2(uTime.mul(0.0065), uTime.mul(-0.0042));
      const sampleUvA = dSwirl.mul(float(spec.uvScale)).add(vec2(0.5, 0.5)).add(drift);
      const sampleUvB = dSwirl
        .mul(float(spec.uvScale * 1.92))
        .add(vec2(0.37, 0.71))
        .sub(drift.mul(1.65));

      const cAVal = texture(cumulusTex, sampleUvA);
      const cBVal = texture(cumulusTex, sampleUvB);

      const edgeWarp = cAVal.g
        .sub(0.5)
        .mul(0.034)
        .add(cBVal.r.sub(0.5).mul(0.022));
      const rOrganic = r.add(edgeWarp);

      const cavityMask = smoothstep(holeRad.sub(0.015), holeRad.add(0.044), rOrganic);
      const horizonFade = tslRevSmooth(0.24, 0.48, r);

      const rimDist = rOrganic.sub(holeRad.add(0.034));
      const rimPileup = exp(rimDist.mul(rimDist).mul(-520.0)).mul(uBreach);

      const baseNoise = cAVal.r.mul(0.68).add(cBVal.g.mul(0.32));
      const thick = cAVal.b.mul(0.70).add(cBVal.r.mul(0.30));

      const cloudCut = spec.isCirrus
        ? smoothstep(0.38, 0.80, baseNoise.add(rimPileup.mul(0.45)))
        : smoothstep(0.24, 0.72, baseNoise.add(rimPileup.mul(0.58)));

      const camDist = length(cameraPosition.sub(positionWorld));
      const camSoft = smoothstep(2.4, 11.0, camDist);

      const undersideCol = vec3(0.24, 0.34, 0.49);
      const midShadowCol = vec3(0.54, 0.67, 0.83);
      const sunlitTopCol = vec3(0.98, 0.96, 0.93);

      const baseLit = mix(
        mix(undersideCol, midShadowCol, float(spec.heightT)),
        sunlitTopCol,
        clamp(float(spec.heightT * 0.72).add(float(1.0).sub(thick).mul(0.42)), 0.0, 1.0)
      );

      const sunFacing = clamp(dot(dir2, vec2(0.84, -0.54)).mul(0.5).add(0.5), 0.0, 1.0);
      const silverLining = vec3(1.0, 0.94, 0.84)
        .mul(pow(max(float(0.0001), sunFacing), float(2.2)))
        .mul(float(0.10 + spec.heightT * 0.22));

      const distFromEdge = max(float(0.0), rOrganic.sub(holeRad));
      const innerLaserGlow = exp(distFromEdge.mul(-15.5))
        .add(rimPileup.mul(0.75))
        .mul(uBeamEnergy);
      const laserScatterCol = mix(vec3(0.26, 0.78, 1.38), vec3(0.92, 0.98, 1.45), rimPileup)
        .mul(innerLaserGlow)
        .mul(float(0.72).add(float(1.0).sub(thick).mul(0.55)));

      const finalCol = baseLit.add(silverLining).add(laserScatterCol);
      const finalAlpha = clamp(
        cloudCut
          .mul(cavityMask)
          .mul(horizonFade)
          .mul(camSoft)
          .mul(float(spec.dens))
          .mul(uDeckVis),
        0.0,
        spec.isCirrus ? 0.56 : 0.86
      );

      mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false
      });
      mat.colorNode = finalCol;
      mat.opacityNode = finalAlpha;
      isTsl = true;
    } catch (_) {
      mat = new THREE.MeshBasicMaterial({
        map: billowTex,
        color: spec.heightT > 0.5 ? 0xf1f7ff : 0x6c88ab,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false
      });
    }

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = spec.dy;
    mesh.renderOrder = 3;
    mesh.frustumCulled = false;
    root.add(mesh);
    if (!isTsl) layerFallbackMats.push({ mat, dens: spec.dens });
  }

  const shockRings = [];
  for (let s = 0; s < 2; s++) {
    const sGeo = new THREE.PlaneGeometry(116.0, 116.0, 1, 1);
    sGeo.rotateX(-Math.PI * 0.5);
    const uRingRad = uniform(0.05);
    const uRingAlpha = uniform(0.0);
    let sMat;
    let sIsTsl = false;
    try {
      const pUv = uv();
      const d = pUv.sub(vec2(0.5, 0.5));
      const r = max(float(0.0001), length(d));
      const nTex = texture(cumulusTex, pUv.mul(3.4).add(vec2(uTime.mul(0.04), float(s * 0.37))));
      const rPerturb = r.add(nTex.g.sub(0.5).mul(0.028));
      const rDiff = rPerturb.sub(uRingRad);
      const band = exp(rDiff.mul(rDiff).mul(float(s === 0 ? -950.0 : -480.0)));
      const trail = smoothstep(uRingRad.sub(0.11), uRingRad, rPerturb).mul(
        tslRevSmooth(uRingRad, uRingRad.add(0.045), rPerturb)
      );
      const ringCol = mix(vec3(0.45, 0.88, 1.32), vec3(1.0, 1.0, 1.0), band);
      sMat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      sMat.colorNode = ringCol.mul(1.25);
      sMat.opacityNode = clamp(
        band.mul(0.85).add(trail.mul(0.35)).mul(float(0.55).add(nTex.r.mul(0.65))).mul(uRingAlpha),
        0.0,
        0.88
      );
      sIsTsl = true;
    } catch (_) {
      sMat = new THREE.MeshBasicMaterial({
        map: glowTex,
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false
      });
    }
    const sMesh = new THREE.Mesh(sGeo, sMat);
    sMesh.position.y = s === 0 ? -0.8 : 4.2;
    sMesh.renderOrder = 5;
    sMesh.frustumCulled = false;
    root.add(sMesh);
    shockRings.push({ mesh: sMesh, mat: sMat, uRingRad, uRingAlpha, isTsl: sIsTsl, lag: s * 0.16 });
  }

  const billowCount = isMobile ? 12 : 18;
  const wallBillows = [];
  for (let b = 0; b < billowCount; b++) {
    const ang = (b / billowCount) * Math.PI * 2.0 + spaceHash2D(b, 2.1) * 0.26;
    const isLit = b % 2 === 0;
    const bMat = new THREE.SpriteMaterial({
      map: billowTex,
      color: isLit ? 0xcbeeff : 0xe8f4ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(bMat);
    const baseY = (spaceHash2D(b, 5.7) - 0.5) * 14.0;
    const baseSz = 16.0 + spaceHash2D(b, 8.3) * 14.0;
    sp.scale.set(baseSz * 1.45, baseSz * 0.85, 1.0);
    sp.renderOrder = 4;
    root.add(sp);
    wallBillows.push({
      sp,
      mat: bMat,
      ang,
      baseY,
      baseSz,
      radBias: spaceHash2D(b, 3.9) * 5.5,
      swirlDir: b % 2 === 0 ? 1.0 : -1.0
    });
  }

  const breachGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const breachGlowSprite = new THREE.Sprite(breachGlowMat);
  breachGlowSprite.position.set(0.0, 0.5, 0.0);
  breachGlowSprite.scale.set(34.0, 22.0, 1.0);
  breachGlowSprite.renderOrder = 5;
  root.add(breachGlowSprite);

  const breachFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xe0f8ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const breachFlareSprite = new THREE.Sprite(breachFlareMat);
  breachFlareSprite.position.set(0.0, 1.2, 0.0);
  breachFlareSprite.scale.set(48.0, 8.5, 1.0);
  breachFlareSprite.renderOrder = 6;
  root.add(breachFlareSprite);

  return {
    root,
    breachCenter,
    update({ t, camY, uplinkPow, cloudBreach, spaceFade }) {
      const altFadeOut = 1.0 - clamp01((camY - 104.0) / 28.0);
      const vis = clamp01(altFadeOut * spaceFade);
      const active = vis > 0.008;

      root.visible = active;
      root.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) return;

      const br = clamp01(cloudBreach);
      const up = clamp01(uplinkPow);
      const beamEnergy = clamp01(up * (0.45 + br * 0.85));

      uTime.value = t;
      uBreach.value = br;
      uBeamEnergy.value = beamEnergy;
      uDeckVis.value = vis;

      for (let i = 0; i < layerFallbackMats.length; i++) {
        layerFallbackMats[i].mat.opacity = vis * layerFallbackMats[i].dens * 0.45 * (1.0 - br * 0.35);
      }

      for (let s = 0; s < shockRings.length; s++) {
        const sr = shockRings[s];
        const localP = clamp01((br - sr.lag) / Math.max(0.15, 1.0 - sr.lag));
        const expandEase = 1.0 - Math.pow(1.0 - localP, 2.4);
        const radUv = 0.035 + expandEase * 0.43;
        const ringAlpha = Math.sin(localP * Math.PI) * vis * up * (s === 0 ? 0.85 : 0.62);
        sr.uRingRad.value = radUv;
        sr.uRingAlpha.value = ringAlpha;
        if (!sr.isTsl) {
          sr.mat.opacity = ringAlpha * 0.55;
          sr.mesh.scale.setScalar(0.18 + expandEase * 1.15);
        }
      }

      const ringRadiusBase = 7.5 + br * 23.5;
      for (let b = 0; b < wallBillows.length; b++) {
        const wb = wallBillows[b];
        const a = wb.ang + br * 0.42 * wb.swirlDir + t * 0.06 * wb.swirlDir;
        const rad = ringRadiusBase + wb.radBias * (0.65 + br * 0.65);
        const curlLift = br * 5.2 * (wb.baseY >= 0 ? 1.0 : -0.45);
        wb.sp.position.set(Math.cos(a) * rad, wb.baseY + curlLift, Math.sin(a) * rad);
        const scGrow = 1.0 + br * 0.55;
        wb.sp.scale.set(wb.baseSz * 1.45 * scGrow, wb.baseSz * 0.85 * scGrow, 1.0);
        const distY = Math.abs(camY - (CLOUD_DECK_Y + wb.baseY + curlLift));
        const nearFade = clamp01((distY - 1.5) / 6.0);
        wb.mat.opacity = vis * (0.20 + br * 0.42) * (0.45 + 0.55 * nearFade);
      }

      const flashBell = Math.sin(clamp01(br) * Math.PI);
      const shimmer = 0.90 + 0.10 * Math.sin(t * 19.0);
      breachGlowMat.opacity = vis * up * (0.24 + flashBell * 0.62) * shimmer;
      breachGlowSprite.scale.set(28.0 + br * 26.0, 18.0 + br * 14.0, 1.0);
      breachFlareMat.opacity = vis * up * flashBell * 0.72 * shimmer;
      breachFlareSprite.scale.set(36.0 + br * 38.0, 5.5 + flashBell * 5.5, 1.0);
    },
    dispose() {
      root.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    }
  };
}

function createLaserLinkBeam({
  startPos,
  endPos,
  coreRadius = 0.08,
  glowRadius = 0.26,
  coreHex = 0xffffff,
  glowHex = 0x38bdf8,
  speedSign = 1.0,
  packetCount = 3,
  packetScaleMul = 1.8,
  flareScaleMul = 8.0,
  beamSheathTex,
  glowTex,
  flareTex
}) {
  const group = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(endPos, startPos);
  const len = Math.max(0.01, dir.length());
  const mid = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );

  const hdrCoreColor = new THREE.Color(coreHex).multiplyScalar(2.2);
  const coreMat = new THREE.MeshBasicMaterial({
    map: beamSheathTex,
    color: hdrCoreColor,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadius, coreRadius, len, 10, 1, true),
    coreMat
  );
  coreMesh.position.copy(mid);
  coreMesh.quaternion.copy(quat);
  group.add(coreMesh);

  const glowMat = new THREE.MeshBasicMaterial({
    map: beamSheathTex,
    color: glowHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const glowMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(glowRadius, glowRadius, len, 10, 1, true),
    glowMat
  );
  glowMesh.position.copy(mid);
  glowMesh.quaternion.copy(quat);
  group.add(glowMesh);

  const packets = [];
  for (let i = 0; i < packetCount; i++) {
    const pMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: coreHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(pMat);
    sp.scale.setScalar(Math.max(0.55, glowRadius * packetScaleMul));
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / Math.max(1, packetCount) });
  }

  const flareEndMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: glowHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const flareEnd = new THREE.Sprite(flareEndMat);
  flareEnd.position.copy(endPos);
  flareEnd.scale.set(
    Math.max(2.6, glowRadius * flareScaleMul),
    Math.max(0.75, glowRadius * flareScaleMul * 0.24),
    1.0
  );
  group.add(flareEnd);

  return {
    group,
    update(t, powVal) {
      const p = clamp01(powVal);
      const active = p > 0.008;
      group.visible = active;
      group.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) return;

      const shimmer = 0.92 + 0.08 * Math.sin(t * 20.0);
      coreMat.opacity = p * 0.94 * shimmer;
      glowMat.opacity = p * 0.34 * shimmer;
      flareEndMat.opacity = p * 0.68 * shimmer;

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        const u = (((pk.phase + t * 0.95 * speedSign) % 1.0) + 1.0) % 1.0;
        pk.sp.position.lerpVectors(startPos, endPos, u);
        pk.mat.opacity = p * Math.sin(u * Math.PI) * 0.78;
      }
    }
  };
}

// ============================================================================
// 5. PHOTOREALISTIC 3D AEROSPACE AO/PAT LAB INTEGRATED WITH OGS OBSERVATORY
//    (Roofed Alpine Architecture + Coudé Optical Bridge + M6 Breadboard +
//     19 Beveled Dielectric Hex Mirrors on Piezo Rods + 2-Axis Gimbal PAT)
// ============================================================================
function buildAerospaceAoPatLab({ benchTex, mirrorTex, glowTex, beamSheathTex, hullTex }) {
  const labGroup = new THREE.Group();
  labGroup.position.copy(ANCHORS.AO_PAT_LAB_POS);

  // Shared Aerospace PBR Materials (realistic reflections, ZERO flat 2D emissive stickers!)
  const anodizedMat = new THREE.MeshStandardMaterial({
    color: 0x1c2430,
    roughness: 0.34,
    metalness: 0.84
  });
  const brushedSteelMat = new THREE.MeshStandardMaterial({
    color: 0xb8c4d4,
    roughness: 0.28,
    metalness: 0.88
  });
  const titaniumRoofMat = new THREE.MeshStandardMaterial({
    map: hullTex,
    color: 0xdce5f0,
    roughness: 0.42,
    metalness: 0.32
  });
  const brassMicrometerMat = new THREE.MeshStandardMaterial({
    color: 0xc99c4a,
    roughness: 0.28,
    metalness: 0.90
  });
  const benchTopMat = new THREE.MeshStandardMaterial({
    map: benchTex,
    color: 0xe2e8f0,
    roughness: 0.40,
    metalness: 0.72
  });
  const dielectricHexMat = new THREE.MeshStandardMaterial({
    map: mirrorTex,
    color: 0xc8e4ff,
    roughness: 0.08,
    metalness: 0.92,
    envMapIntensity: 1.65
  });
  const patMirrorGlassMat = new THREE.MeshStandardMaterial({
    map: mirrorTex,
    color: 0xe6f4ff,
    roughness: 0.05,
    metalness: 0.95,
    envMapIntensity: 1.85
  });

  // --------------------------------------------------------------------------
  // 5A. Integrated Snow-Shedding Alpine Pavilion, Floor, Walls & Sloped Roof
  // --------------------------------------------------------------------------
  const floorPlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(4.35, 4.60, 0.56, 36),
    anodizedMat
  );
  floorPlinth.position.y = 0.28;
  floorPlinth.receiveShadow = true;
  labGroup.add(floorPlinth);

  const floorDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(4.15, 4.15, 0.08, 36),
    new THREE.MeshStandardMaterial({ color: 0x263345, roughness: 0.52, metalness: 0.35 })
  );
  floorDeck.position.y = 0.58;
  floorDeck.receiveShadow = true;
  labGroup.add(floorDeck);

  // Curved Panoramic Observation Glass Wall (subtle dark architectural glaze)
  const glassWallMat = new THREE.MeshStandardMaterial({
    color: 0x7cb8e4,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.22,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const glassShell = new THREE.Mesh(
    new THREE.CylinderGeometry(4.18, 4.18, 4.45, 36, 1, true, -Math.PI * 0.65, Math.PI * 1.48),
    glassWallMat
  );
  glassShell.position.y = 2.82;
  labGroup.add(glassShell);

  // Insulated Storm-Proof Rear Cladding Wall (facing back alpine wind)
  const rearWall = new THREE.Mesh(
    new THREE.CylinderGeometry(4.22, 4.22, 4.50, 24, 1, true, Math.PI * 0.82, Math.PI * 0.56),
    titaniumRoofMat
  );
  rearWall.position.y = 2.82;
  labGroup.add(rearWall);

  // Structural Mullion Columns & Upper Ring Beam
  for (let m = 0; m < 6; m++) {
    const a = -Math.PI * 0.60 + (m / 5) * Math.PI * 1.38;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 4.55, 10), anodizedMat);
    col.position.set(Math.sin(a) * 4.18, 2.82, Math.cos(a) * 4.18);
    labGroup.add(col);
  }
  const upperRing = new THREE.Mesh(new THREE.TorusGeometry(4.20, 0.14, 12, 44), anodizedMat);
  upperRing.rotation.x = Math.PI * 0.5;
  upperRing.position.y = 5.06;
  labGroup.add(upperRing);

  // Sloped Snow-Shedding Titanium Roof + Eave Overhang + Weather Anemometer Mast
  const roofCap = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 4.88, 1.48, 36),
    titaniumRoofMat
  );
  roofCap.position.y = 5.82;
  roofCap.castShadow = true;
  labGroup.add(roofCap);

  const roofRim = new THREE.Mesh(new THREE.TorusGeometry(4.86, 0.10, 10, 44), anodizedMat);
  roofRim.rotation.x = Math.PI * 0.5;
  roofRim.position.y = 5.10;
  labGroup.add(roofRim);

  // Roof Weather Sensor Mast
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.55, 8), brushedSteelMat);
  mast.position.set(0.65, 7.25, -0.45);
  labGroup.add(mast);
  const beaconCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  beaconCap.position.set(0.65, 8.05, -0.45);
  labGroup.add(beaconCap);

  // Subtle Warm-Cool Cleanroom Interior Ceiling Downlight Ring
  const ceilingLightMat = new THREE.MeshBasicMaterial({
    color: 0xdff2ff,
    transparent: true,
    opacity: 0.65
  });
  const ceilingRing = new THREE.Mesh(new THREE.TorusGeometry(2.65, 0.045, 8, 36), ceilingLightMat);
  ceilingRing.rotation.x = Math.PI * 0.5;
  ceilingRing.position.y = 4.94;
  labGroup.add(ceilingRing);

  // Interior Lab Key PointLight (illuminates metallic bench, gimbals & 19-hex mirrors clearly)
  const labInteriorLight = new THREE.PointLight(0xdff2ff, 3.2, 16.0, 1.5);
  labInteriorLight.position.set(0.5, 4.3, 1.9);
  labGroup.add(labInteriorLight);

  // --------------------------------------------------------------------------
  // 5B. Enclosed Roofed Coudé Optical Bridge Connecting AO Lab -> OGS Tower
  // --------------------------------------------------------------------------
  const ogsLocalDelta = new THREE.Vector3().subVectors(ANCHORS.OGS_DOME_POS, ANCHORS.AO_PAT_LAB_POS);
  const bridgeLen = ogsLocalDelta.length();
  const bridgeDir = ogsLocalDelta.clone().normalize();
  const bridgeQuat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 0, -1),
    bridgeDir
  );

  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.copy(ogsLocalDelta).multiplyScalar(0.5);
  bridgeGroup.quaternion.copy(bridgeQuat);

  const bridgeFloor = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.34, bridgeLen - 2.2), anodizedMat);
  bridgeFloor.position.y = 0.56;
  bridgeGroup.add(bridgeFloor);

  const bridgeRoof = new THREE.Mesh(new THREE.BoxGeometry(2.68, 0.38, bridgeLen - 1.8), titaniumRoofMat);
  bridgeRoof.position.y = 4.25;
  bridgeGroup.add(bridgeRoof);

  const bridgeSideGlass = new THREE.Mesh(
    new THREE.BoxGeometry(2.26, 3.35, bridgeLen - 2.6),
    glassWallMat
  );
  bridgeSideGlass.position.y = 2.40;
  bridgeGroup.add(bridgeSideGlass);

  // Brushed-steel optical vacuum tube running cleanly inside the enclosed bridge
  const coudeTube = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, bridgeLen - 2.4, 14),
    brushedSteelMat
  );
  coudeTube.rotation.x = Math.PI * 0.5;
  coudeTube.position.y = 2.08;
  bridgeGroup.add(coudeTube);

  for (let fr = -2; fr <= 2; fr++) {
    const rib = new THREE.Mesh(new THREE.BoxGeometry(2.44, 3.65, 0.14), anodizedMat);
    rib.position.set(0, 2.42, fr * 1.9);
    bridgeGroup.add(rib);
  }
  labGroup.add(bridgeGroup);

  // --------------------------------------------------------------------------
  // 5C. Precision M6 Optical Breadboard Table + Vibration Isolation Legs
  // --------------------------------------------------------------------------
  const benchY = 1.64;
  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 2.75), benchTopMat);
  benchTop.position.set(0.0, benchY, 0.05);
  benchTop.castShadow = true;
  benchTop.receiveShadow = true;
  labGroup.add(benchTop);

  // Steel edge chassis bevel around optical table
  const benchTrim = new THREE.Mesh(new THREE.BoxGeometry(5.68, 0.12, 2.83), brushedSteelMat);
  benchTrim.position.set(0.0, benchY - 0.08, 0.05);
  labGroup.add(benchTrim);

  // 4 Pneumatic Isolation Legs with Chrome Pistons
  const legOffsets = [
    [-2.25, -0.95],
    [ 2.25, -0.95],
    [-2.25,  1.05],
    [ 2.25,  1.05]
  ];
  for (let i = 0; i < legOffsets.length; i++) {
    const [lx, lz] = legOffsets[i];
    const outerLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.72, 12), anodizedMat);
    outerLeg.position.set(lx, 0.96, lz);
    labGroup.add(outerLeg);
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 0.36, 12), brushedSteelMat);
    piston.position.set(lx, 1.44, lz);
    labGroup.add(piston);
  }

  // --------------------------------------------------------------------------
  // 5D. 19-Element Beveled Hexagonal Deformable Mirror (DM-19) on Piezo Rods
  // --------------------------------------------------------------------------
  const dmPivot = new THREE.Group();
  dmPivot.position.set(0.0, 2.95, -0.78);
  labGroup.add(dmPivot);

  // Heavy Machined Circular Optical Backplate & Stanchion Pedestals
  const dmHousing = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.86, 0.36, 36), anodizedMat);
  dmHousing.rotation.x = Math.PI * 0.5;
  dmHousing.position.z = -0.34;
  dmPivot.add(dmHousing);

  const dmBezel = new THREE.Mesh(new THREE.TorusGeometry(1.80, 0.075, 12, 40), brushedSteelMat);
  dmBezel.position.z = -0.15;
  dmPivot.add(dmBezel);

  // Twin vertical stanchion posts bolting DM-19 to the M6 optical table
  for (let s = -1; s <= 1; s += 2) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.45, 0.32), anodizedMat);
    post.position.set(s * 1.15, -0.68, -0.34);
    dmPivot.add(post);
    const flange = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.10, 0.56), brushedSteelMat);
    flange.position.set(s * 1.15, -1.25, -0.34);
    dmPivot.add(flange);
  }

  const hexRadius = 0.305;
  const hexFaceGeo = new THREE.CylinderGeometry(hexRadius * 0.93, hexRadius * 0.97, 0.055, 6);
  hexFaceGeo.rotateX(Math.PI * 0.5);
  const hexBackGeo = new THREE.CylinderGeometry(hexRadius * 0.96, hexRadius * 0.96, 0.07, 6);
  hexBackGeo.rotateX(Math.PI * 0.5);
  const piezoRodGeo = new THREE.CylinderGeometry(0.042, 0.042, 0.26, 8);
  piezoRodGeo.rotateX(Math.PI * 0.5);

  const hexMirrors = [];
  const hexCoords = [];
  for (let q = -2; q <= 2; q++) {
    for (let r = -2; r <= 2; r++) {
      if (Math.abs(q + r) <= 2) hexCoords.push([q, r]);
    }
  }
  const pitch = hexRadius * 1.84;
  for (let i = 0; i < hexCoords.length; i++) {
    const [q, r] = hexCoords[i];
    const hx = pitch * (Math.sqrt(3) * 0.5 * q);
    const hy = pitch * (r + q * 0.5);

    const segGroup = new THREE.Group();
    segGroup.position.set(hx, hy, 0.02);

    const backPlate = new THREE.Mesh(hexBackGeo, anodizedMat);
    backPlate.position.z = -0.04;
    segGroup.add(backPlate);

    const mirrorFace = new THREE.Mesh(hexFaceGeo, dielectricHexMat);
    mirrorFace.position.z = 0.015;
    segGroup.add(mirrorFace);

    const rod = new THREE.Mesh(piezoRodGeo, brushedSteelMat);
    rod.position.z = -0.18;
    segGroup.add(rod);

    dmPivot.add(segGroup);
    hexMirrors.push({ group: segGroup, baseZ: 0.02, phase: i * 0.62 });
  }

  // --------------------------------------------------------------------------
  // 5E. Dual 2-Axis Gimbal PAT Steering Mirrors (Left & Right) + Collimator
  // --------------------------------------------------------------------------
  const buildPatGimbal = (posX, posZ, yawRad) => {
    const root = new THREE.Group();
    root.position.set(posX, benchY + 0.11, posZ);
    root.rotation.y = yawRad;

    // Clamped Optical Rail Base
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.12, 0.68), anodizedMat);
    base.position.y = 0.06;
    root.add(base);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.52, 12), brushedSteelMat);
    stem.position.y = 0.36;
    root.add(stem);

    // U-Shaped Gimbal Yoke
    const yokeBot = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.10, 0.16), anodizedMat);
    yokeBot.position.y = 0.62;
    root.add(yokeBot);

    for (let s = -1; s <= 1; s += 2) {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.92, 0.16), anodizedMat);
      arm.position.set(s * 0.54, 1.06, 0);
      root.add(arm);
      const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.14, 12), brassMicrometerMat);
      knob.rotation.z = Math.PI * 0.5;
      knob.position.set(s * 0.65, 1.20, 0);
      root.add(knob);
    }

    // Precision Gimbal Mirror Assembly
    const mirrorHead = new THREE.Group();
    mirrorHead.position.y = 1.20;
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.12, 28), anodizedMat);
    housing.rotation.x = Math.PI * 0.5;
    mirrorHead.add(housing);

    const retainer = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.032, 10, 32), brushedSteelMat);
    retainer.position.z = 0.055;
    mirrorHead.add(retainer);

    const glassDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.035, 28), patMirrorGlassMat);
    glassDisk.rotation.x = Math.PI * 0.5;
    glassDisk.position.z = 0.05;
    mirrorHead.add(glassDisk);

    root.add(mirrorHead);
    labGroup.add(root);
    return { root, mirrorHead };
  };

  const patLeft = buildPatGimbal(-1.95, 0.58, 0.72);
  const patRight = buildPatGimbal(1.95, 0.58, -0.72);

  // Wavefront Sensor Collimator Tube & Laser Telemetry Rack on the right side of the bench
  const rack = new THREE.Mesh(new THREE.BoxGeometry(0.82, 1.12, 0.72), anodizedMat);
  rack.position.set(2.32, benchY + 0.66, -0.68);
  labGroup.add(rack);
  const ledStrip = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.05, 0.04),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  ledStrip.position.set(2.32, benchY + 1.04, -0.31);
  labGroup.add(ledStrip);

  // --------------------------------------------------------------------------
  // 5F. Internal Focused 1,550 nm Optical Alignment Beam Path (Bench -> Bridge)
  // --------------------------------------------------------------------------
  const pCollimator = new THREE.Vector3(2.25, 2.95, -0.30);
  const pRightMirror = new THREE.Vector3(1.95, 2.95, 0.58);
  const pDmCenter = new THREE.Vector3(0.0, 2.95, -0.70);
  const pLeftMirror = new THREE.Vector3(-1.95, 2.95, 0.58);
  const pBridgeExit = ogsLocalDelta.clone().multiplyScalar(0.92).setY(2.08);

  const internalBeamMat = new THREE.MeshBasicMaterial({
    map: beamSheathTex,
    color: 0x9be8ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const addSegmentBeam = (a, b, radius = 0.042) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, len, 10, 1, true), internalBeamMat);
    m.position.addVectors(a, b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    labGroup.add(m);
  };
  addSegmentBeam(pCollimator, pRightMirror, 0.036);
  addSegmentBeam(pRightMirror, pDmCenter, 0.044);
  addSegmentBeam(pDmCenter, pLeftMirror, 0.048);
  addSegmentBeam(pLeftMirror, pBridgeExit, 0.068);

  // Subtle focused laser reflection spots on the 3 mirror surfaces
  const spotMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const spotPoints = [pRightMirror, pDmCenter, pLeftMirror];
  const spots = spotPoints.map((pt, idx) => {
    const sp = new THREE.Sprite(spotMat);
    sp.position.copy(pt);
    sp.scale.setScalar(idx === 1 ? 0.95 : 0.65);
    labGroup.add(sp);
    return sp;
  });

  return {
    labGroup,
    update(t, aoPow) {
      const p = clamp01(aoPow);
      const shimmer = 0.88 + 0.12 * Math.sin(t * 16.0);

      // Live Piezo-Actuator Micro-Tip/Tilt Wavefront Correction across all 19 hex mirrors
      for (let i = 0; i < hexMirrors.length; i++) {
        const hm = hexMirrors[i];
        const stroke = (0.014 + p * 0.036) * Math.sin(t * 4.2 + hm.phase);
        hm.group.position.z = hm.baseZ + stroke;
        hm.group.rotation.x = Math.sin(t * 3.1 + hm.phase) * (0.02 + p * 0.05);
        hm.group.rotation.y = Math.cos(t * 2.7 + hm.phase) * (0.02 + p * 0.05);
      }

      // Fine PAT Gimbal micro-tracking
      patLeft.mirrorHead.rotation.x = Math.sin(t * 2.4) * (0.03 + p * 0.06);
      patRight.mirrorHead.rotation.x = Math.cos(t * 2.1) * (0.03 + p * 0.06);

      internalBeamMat.opacity = (0.14 + p * 0.72) * shimmer;
      spotMat.opacity = (0.20 + p * 0.68) * shimmer;
      labInteriorLight.intensity = 2.9 + p * 1.4;
    }
  };
}

// ============================================================================
// 6. AUTHENTIC FALLBACK SPACECRAFT (OGS, TDRS WITH FEED HORNS, GATEWAY, RELAY)
// ============================================================================
function buildFallbackOgsObservatory({ hullTex }) {
  const g = new THREE.Group();
  const whiteMat = new THREE.MeshStandardMaterial({
    map: hullTex,
    color: 0xe8eef6,
    roughness: 0.44,
    metalness: 0.22
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.72
  });

  const tower = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.6, 5.2, 24), whiteMat);
  tower.position.y = 2.6;
  g.add(tower);

  const catwalk = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.25, 28), whiteMat);
  catwalk.position.y = 5.2;
  g.add(catwalk);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(4.35, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.54),
    whiteMat
  );
  dome.position.y = 5.2;
  g.add(dome);

  const slit = new THREE.Mesh(new THREE.BoxGeometry(1.4, 3.8, 4.8), darkMat);
  slit.position.set(0, 7.6, 1.4);
  g.add(slit);

  const opticsBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.85, 2.8, 18), darkMat);
  opticsBarrel.position.set(0, 8.2, 0.2);
  g.add(opticsBarrel);

  return g;
}

function buildFallbackTdrsGateway({ goldTex, solarTex, hullTex }) {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    map: goldTex,
    color: 0xf4c452,
    roughness: 0.32,
    metalness: 0.86
  });
  const solarMat = new THREE.MeshStandardMaterial({
    map: solarTex,
    color: 0x1c3a6e,
    roughness: 0.26,
    metalness: 0.55
  });
  const dishMat = new THREE.MeshStandardMaterial({
    map: hullTex,
    color: 0xdbe6f2,
    roughness: 0.36,
    metalness: 0.62,
    side: THREE.DoubleSide
  });
  const strutMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.42,
    metalness: 0.80
  });

  // Hexagonal MLI Gold Spacecraft Bus
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.3, 3.8, 6), goldMat);
  g.add(bus);

  // Nadir Optical Laser Receiver Aperture (bottom of bus facing Earth OGS)
  const nadirPort = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.72, 20), strutMat);
  nadirPort.position.set(0, -2.05, 0);
  g.add(nadirPort);
  const nadirLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.72, 0.72, 0.14, 20),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
  );
  nadirLens.position.set(0, -2.42, 0);
  g.add(nadirLens);

  // Twin Parabolic High-Gain Dish Antennas tilted DOWNWARD facing Earth (Nadir)
  for (let side = -1; side <= 1; side += 2) {
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.2, 8), strutMat);
    boom.rotation.z = Math.PI * 0.5;
    boom.position.set(side * 3.8, -0.35, 0.2);
    g.add(boom);

    const dishGrp = new THREE.Group();
    dishGrp.position.set(side * 6.0, -0.35, 0.55);
    // Flip parabolic dish mouth & feed-horn tripod DOWNWARD toward Earth (+ slight inward cant)
    dishGrp.rotation.x = Math.PI * 0.88;
    dishGrp.rotation.y = side * -0.18;

    const dishCup = new THREE.Mesh(
      new THREE.SphereGeometry(2.6, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.38),
      dishMat
    );
    dishCup.rotation.x = Math.PI;
    dishCup.position.y = 2.6;
    dishGrp.add(dishCup);

    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.42, 0.08, 8, 28), strutMat);
    rim.rotation.x = Math.PI * 0.5;
    rim.position.y = 1.65;
    dishGrp.add(rim);

    // Feed Horn Receiver & 3 Tripod Struts (now pointing downward toward Earth!)
    const feedHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.6, 10), goldMat);
    feedHorn.position.y = 2.45;
    dishGrp.add(feedHorn);
    for (let st = 0; st < 3; st++) {
      const a = (st / 3) * Math.PI * 2.0;
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.15, 6), strutMat);
      leg.position.set(Math.cos(a) * 0.95, 1.85, Math.sin(a) * 0.95);
      leg.lookAt(0, 2.55, 0);
      leg.rotateX(Math.PI * 0.5);
      dishGrp.add(leg);
    }

    g.add(dishGrp);
  }

  // Dual Solar Array Wings
  for (let side = -1; side <= 1; side += 2) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(2.4, 7.6, 0.12), solarMat);
    panel.position.set(0, side * 6.2, -0.2);
    g.add(panel);
  }

  return g;
}

function buildFallbackSpaceDataCenter({ goldTex, solarTex, hullTex }) {
  const g = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    map: hullTex,
    color: 0xdbe5f2,
    roughness: 0.36,
    metalness: 0.58
  });
  const solarMat = new THREE.MeshStandardMaterial({
    map: solarTex,
    color: 0x163264,
    roughness: 0.24,
    metalness: 0.60
  });
  const goldMat = new THREE.MeshStandardMaterial({
    map: goldTex,
    color: 0xeab308,
    roughness: 0.34,
    metalness: 0.86
  });

  const core = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 16.0, 20), hullMat);
  core.rotation.z = Math.PI * 0.5;
  g.add(core);

  const node = new THREE.Mesh(new THREE.SphereGeometry(2.7, 18, 14), goldMat);
  node.position.x = -5.5;
  g.add(node);

  for (let s = -1; s <= 1; s += 2) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(3.8, 17.0, 0.16), solarMat);
    wing.position.set(-2.5, s * 10.8, 0);
    g.add(wing);
  }
  return g;
}

function buildFallbackRelaySat({ goldTex, solarTex }) {
  const g = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    map: goldTex,
    color: 0xf4c452,
    roughness: 0.34,
    metalness: 0.85
  });
  const solarMat = new THREE.MeshStandardMaterial({
    map: solarTex,
    color: 0x183468,
    roughness: 0.26,
    metalness: 0.58
  });
  g.add(new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 2.6), goldMat));
  const wing = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.1, 2.2), solarMat);
  g.add(wing);
  return g;
}

// ============================================================================
// 7. PARALLEL INDEPENDENT GLB LOADER + PRIMARY-EARTH MOON-STRIPPING GUARD
// ============================================================================
function downscaleCanvasTexIfMobile(tex, maxDim = 2048) {
  if (!tex || !tex.image) return;
  const img = tex.image;
  const w = img.naturalWidth || img.width || 0;
  const h = img.naturalHeight || img.height || 0;
  if (w <= maxDim && h <= maxDim) return;

  try {
    const scale = maxDim / Math.max(w, h);
    const nw = Math.max(64, Math.round((w * scale) / 2) * 2);
    const nh = Math.max(64, Math.round((h * scale) / 2) * 2);
    const cv = document.createElement('canvas');
    cv.width = nw;
    cv.height = nh;
    const ctx = cv.getContext('2d');
    ctx.drawImage(img, 0, 0, nw, nh);
    tex.image = cv;
    tex.needsUpdate = true;
  } catch (_) {}
}

/**
 * Inspects an Earth GLB texture to detect:
 *   • Whether it is a grayscale/achromatic Cloud Map (black sky + white clouds)
 *   • Whether its alpha channel is solid opaque (causing a dark grey veil over Earth!)
 * When an opaque black-and-white cloud map is detected, converts luminance directly
 * into smooth alpha transparency with sunlit white clouds so the sapphire oceans &
 * continents underneath shine clearly at IMAX quality.
 */
function inspectEarthTextureAndFixCloudAlpha(tex, forceCloudAlpha = false, isMobile = false) {
  const result = { isGrayscale: false, hadOpaqueAlpha: false, convertedToCloudAlpha: false };
  if (!tex || !tex.image) return result;
  const img = tex.image;
  const w = img.naturalWidth || img.width || 0;
  const h = img.naturalHeight || img.height || 0;
  if (w < 8 || h < 8) return result;

  try {
    // 1. Fast 96x48 probe to measure chroma saturation & alpha presence
    const pW = 96;
    const pH = 48;
    const pCv = document.createElement('canvas');
    pCv.width = pW;
    pCv.height = pH;
    const pCtx = pCv.getContext('2d', { willReadFrequently: true });
    pCtx.drawImage(img, 0, 0, pW, pH);
    const pData = pCtx.getImageData(0, 0, pW, pH).data;

    let satSum = 0.0;
    let darkCount = 0;
    let brightCount = 0;
    let minAlpha = 255;
    const totalPx = pW * pH;
    for (let i = 0; i < totalPx; i++) {
      const o = i * 4;
      const r = pData[o];
      const g = pData[o + 1];
      const b = pData[o + 2];
      const a = pData[o + 3];
      if (a < minAlpha) minAlpha = a;
      const mx = Math.max(r, g, b);
      const mn = Math.min(r, g, b);
      satSum += mx - mn;
      if (mx < 42) darkCount++;
      if (mx > 165) brightCount++;
    }

    const avgSat = satSum / totalPx;
    result.isGrayscale = avgSat < 14.5;
    result.hadOpaqueAlpha = minAlpha >= 246;

    // 2. If this is a Cloud Layer (by name/shell OR grayscale dark+white cloud map) with opaque alpha,
    //    bake luminance -> smooth alpha channel so black areas become 100% transparent!
    const looksLikeOpaqueBAndWClouds =
      result.hadOpaqueAlpha &&
      (forceCloudAlpha || (result.isGrayscale && darkCount > totalPx * 0.14 && brightCount > totalPx * 0.04));

    if (looksLikeOpaqueBAndWClouds) {
      const maxDim = isMobile ? 1024 : 2048;
      const sc = Math.min(1.0, maxDim / Math.max(w, h));
      const nw = Math.max(64, Math.round((w * sc) / 2) * 2);
      const nh = Math.max(64, Math.round((h * sc) / 2) * 2);
      const outCv = document.createElement('canvas');
      outCv.width = nw;
      outCv.height = nh;
      const outCtx = outCv.getContext('2d', { willReadFrequently: true });
      outCtx.drawImage(img, 0, 0, nw, nh);
      const outImg = outCtx.getImageData(0, 0, nw, nh);
      const d = outImg.data;
      for (let i = 0; i < d.length; i += 4) {
        const luma = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        const alpha01 = clamp01((luma - 22.0) / 188.0);
        const softAlpha = Math.pow(alpha01, 1.15);
        d[i] = 248;
        d[i + 1] = 251;
        d[i + 2] = 255;
        d[i + 3] = Math.round(softAlpha * 238);
      }
      outCtx.putImageData(outImg, 0, 0);
      tex.image = outCv;
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      result.convertedToCloudAlpha = true;
    }
  } catch (_) {}

  return result;
}

function createSharedGltfLoader() {
  const loader = new GLTFLoader();
  try {
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    draco.setDecoderConfig({ type: 'js' });
    loader.setDRACOLoader(draco);
  } catch (_) {}
  return loader;
}

async function attachExternalGlb({
  loader,
  url,
  hostGroup,
  fallbackObj,
  targetSize,
  rotX = 0,
  rotY = 0,
  rotZ = 0,
  anchorBottom = false,
  centerOnBus = false,
  isEarthModel = false,
  isMobile = false,
  isDisposedFn = () => false,
  onAttached = null
}) {
  if (!url || !hostGroup) return null;

  try {
    const gltf = await loader.loadAsync(url);
    if (isDisposedFn()) return null;
    await yieldNextFrame();
    if (isDisposedFn()) return null;

    const root = gltf.scene || (gltf.scenes && gltf.scenes[0]);
    if (!root) return null;

    root.updateMatrixWorld(true);

    // ------------------------------------------------------------------------
    // SPECIAL EARTH 8K DEFENSE-IN-DEPTH (works on BOTH cleaned & raw GLB):
    //   1. Strips any hidden Moon / Luna / Skybox / Baked Atmosphere spheres
    //   2. Measures bounding box STRICTLY on the Primary Earth Sphere (never
    //      corrupted by off-center Moons or invisible helper nodes!)
    //   3. Preserves transparent cloud layers & downscales >2048px on mobile
    // ------------------------------------------------------------------------
    if (isEarthModel) {
      const moonRe = /(moon|luna|lunar|satellite|orbit|star|skybox|space|galaxy)/i;
      const atmoRe = /(atmo|atmosphere|halo|glow|fresnel|aura|outer_shell|rim)/i;
      const cloudRe = /(cloud|clouds|weather|cyclone)/i;

      const meshStats = [];
      root.traverse((node) => {
        if (!node.isMesh || !node.geometry) return;
        const matName = Array.isArray(node.material)
          ? node.material.map((m) => (m && m.name) || '').join(' ')
          : (node.material && node.material.name) || '';
        const combinedName = `${node.name || ''} ${matName}`;

        if (moonRe.test(combinedName) || atmoRe.test(combinedName)) {
          node.visible = false;
          return;
        }

        const b = new THREE.Box3().setFromObject(node);
        if (b.isEmpty()) return;
        const sz = new THREE.Vector3();
        const ct = new THREE.Vector3();
        b.getSize(sz);
        b.getCenter(ct);
        const diam = Math.max(sz.x, sz.y, sz.z);
        const minAxis = Math.max(1e-5, Math.min(sz.x, sz.y, sz.z));
        const posAttr = node.geometry.attributes && node.geometry.attributes.position;
        const vertCount = posAttr ? posAttr.count : 0;

        // STRICT SPHERICAL INTEGRITY GUARD:
        // Instantly rejects Blender Default Cubes (24 verts), flat planes (4 verts),
        // or elongated non-spherical geometry so a giant white box can NEVER cut through space!
        if (diam <= 1e-5 || vertCount < 120 || diam / minAxis > 1.28) {
          node.visible = false;
          return;
        }

        meshStats.push({
          node,
          center: ct,
          diam,
          isCloud: cloudRe.test(combinedName)
        });
      });

      if (meshStats.length === 0) {
        console.warn('[spaceDataCenter] earth_8k.glb contained no valid spherical Earth mesh -> keeping vivid IMAX Blue Marble Earth + Cyclones.');
        return null;
      }

      // Primary Earth = largest non-cloud sphere (or largest sphere overall)
      const nonClouds = meshStats.filter((m) => !m.isCloud);
      const pool = nonClouds.length > 0 ? nonClouds : meshStats;
      pool.sort((a, b) => b.diam - a.diam);
      const primary = pool[0];

      // Collect concentric Earth/Cloud meshes (hiding any stray off-center Moon meshes)
      const concentricKept = [];
      for (let i = 0; i < meshStats.length; i++) {
        const ms = meshStats[i];
        const distFromEarth = ms.center.distanceTo(primary.center);
        if (distFromEarth > primary.diam * 0.25) {
          ms.node.visible = false;
          continue;
        }
        concentricKept.push(ms);
      }

      if (concentricKept.length === 0) return null;

      // Sort concentric shells smallest -> largest:
      //   • Innermost core sphere = true Earth Surface
      //   • Any slightly larger outer shell (1.0015x..1.08x) = Cloud Layer (even if unnamed!)
      concentricKept.sort((a, b) => a.diam - b.diam);
      const innerSurface = concentricKept[0];
      let hasColoredEarthSurface = false;

      for (let i = 0; i < concentricKept.length; i++) {
        const ms = concentricKept[i];
        ms.node.frustumCulled = false;

        const isOuterConcentricShell =
          concentricKept.length >= 2 && ms.diam > innerSurface.diam * 1.0015;
        let treatAsCloud = ms.isCloud || isOuterConcentricShell;

        const mats = Array.isArray(ms.node.material) ? ms.node.material : [ms.node.material];
        for (let k = 0; k < mats.length; k++) {
          const m = mats[k];
          if (!m) continue;
          m.fog = false;

          const probe = inspectEarthTextureAndFixCloudAlpha(m.map, treatAsCloud, isMobile);
          if (probe.convertedToCloudAlpha || (probe.isGrayscale && probe.hadOpaqueAlpha)) {
            treatAsCloud = true;
          }

          if (isMobile) {
            downscaleCanvasTexIfMobile(m.map, 2048);
            downscaleCanvasTexIfMobile(m.normalMap, 1024);
            downscaleCanvasTexIfMobile(m.roughnessMap, 1024);
            downscaleCanvasTexIfMobile(m.emissiveMap, 1024);
          }

          if (treatAsCloud) {
            m.transparent = true;
            m.depthWrite = false;
            m.opacity = probe.convertedToCloudAlpha ? 0.90 : 0.78;
            if (!probe.convertedToCloudAlpha && probe.hadOpaqueAlpha) {
              // Fallback if CORS/bitmap prevented canvas pixel rewrite: Additive clears black!
              m.blending = THREE.AdditiveBlending;
            }
            if ('roughness' in m) m.roughness = 0.94;
            if ('metalness' in m) m.metalness = 0.0;
            if (m.emissiveMap) m.emissiveMap = null;
            if (m.emissive) m.emissive.setHex(0x1e293b);
            if ('emissiveIntensity' in m) m.emissiveIntensity = 0.22;
            ms.node.renderOrder = 2;
          } else {
            if (!probe.isGrayscale && m.map) {
              hasColoredEarthSurface = true;
            }
            m.transparent = false;
            m.depthWrite = true;
            if ('roughness' in m) m.roughness = Math.max(0.42, m.roughness || 0.65);
            if ('metalness' in m) m.metalness = Math.min(0.15, m.metalness || 0.06);
            // Rich daylight + blue Earth-shine fill so oceans & continents stay vibrant 360°
            if (m.map && !m.emissiveMap) {
              m.emissiveMap = m.map;
              m.emissive = new THREE.Color(0x4b7cb8);
              m.emissiveIntensity = 0.34;
            }
          }
          m.needsUpdate = true;
        }
      }

      // Reject untextured / broken GLB exports that have neither a colored Earth surface nor valid clouds
      const hasAnyValidMap = concentricKept.some((ms) => {
        const mats = Array.isArray(ms.node.material) ? ms.node.material : [ms.node.material];
        return mats.some((m) => Boolean(m && m.map));
      });
      if (!hasAnyValidMap) {
        console.warn('[spaceDataCenter] earth_8k.glb has no surface texture -> keeping vivid IMAX Blue Marble Earth + Cyclones.');
        return null;
      }

      // Scale strictly to the inner Earth surface diameter (or primary if cloud-only)
      const refEarth = hasColoredEarthSurface ? innerSurface : concentricKept[0];
      const sc = (hasColoredEarthSurface ? targetSize : targetSize * 1.007) / refEarth.diam;
      const wrapper = new THREE.Group();
      root.scale.setScalar(sc);
      root.position.set(
        -refEarth.center.x * sc,
        -refEarth.center.y * sc,
        -refEarth.center.z * sc
      );
      wrapper.rotation.set(rotX, rotY, rotZ);
      wrapper.add(root);
      hostGroup.add(wrapper);

      // If the GLB contains a true colored Earth surface, hide both procedural fallbacks.
      // If the GLB only had a grayscale cloud shell, keep our vivid Blue Marble `earthMesh`
      // visible underneath and float the crisp 8K GLB clouds right on top!
      if (Array.isArray(fallbackObj)) {
        if (hasColoredEarthSurface) {
          fallbackObj.forEach((f) => {
            if (f) f.visible = false;
          });
        } else {
          if (fallbackObj[0]) fallbackObj[0].visible = true;
          if (fallbackObj[1]) fallbackObj[1].visible = false;
        }
      } else if (fallbackObj && hasColoredEarthSurface) {
        fallbackObj.visible = false;
      }
      if (typeof onAttached === 'function') onAttached(wrapper);
      return wrapper;
    }

    // ------------------------------------------------------------------------
    // STANDARD SPACECRAFT / OBSERVATORY GLB NORMALIZATION
    // ------------------------------------------------------------------------
    const box = new THREE.Box3();
    if (centerOnBus) {
      // Find largest structural bus mesh so wide solar panels do not offset docking ports
      let bestMesh = null;
      let bestVol = 0;
      root.traverse((n) => {
        if (!n.isMesh || !n.geometry) return;
        const mb = new THREE.Box3().setFromObject(n);
        const s = new THREE.Vector3();
        mb.getSize(s);
        const vol = s.x * s.y * s.z;
        if (vol > bestVol) {
          bestVol = vol;
          bestMesh = n;
        }
      });
      box.setFromObject(root);
      const busCenter = new THREE.Vector3();
      if (bestMesh) {
        new THREE.Box3().setFromObject(bestMesh).getCenter(busCenter);
      } else {
        box.getCenter(busCenter);
      }
      const size = new THREE.Vector3();
      box.getSize(size);
      const maxDim = Math.max(1e-4, size.x, size.y, size.z);
      const sc = targetSize / maxDim;

      const wrapper = new THREE.Group();
      root.scale.setScalar(sc);
      root.position.set(-busCenter.x * sc, -busCenter.y * sc, -busCenter.z * sc);
      wrapper.rotation.set(rotX, rotY, rotZ);
      wrapper.add(root);
      hostGroup.add(wrapper);
      if (fallbackObj) fallbackObj.visible = false;
      if (typeof onAttached === 'function') onAttached(wrapper);
      return wrapper;
    }

    box.setFromObject(root);
    if (box.isEmpty()) return null;
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);
    const maxDim = Math.max(1e-4, size.x, size.y, size.z);
    const sc = targetSize / maxDim;

    const wrapper = new THREE.Group();
    root.scale.setScalar(sc);
    root.position.set(
      -center.x * sc,
      anchorBottom ? -box.min.y * sc : -center.y * sc,
      -center.z * sc
    );
    wrapper.rotation.set(rotX, rotY, rotZ);
    wrapper.add(root);

    hostGroup.add(wrapper);
    if (fallbackObj) fallbackObj.visible = false;
    if (typeof onAttached === 'function') onAttached(wrapper);
    return wrapper;
  } catch (err) {
    console.warn(`[spaceDataCenter] GLB fallback kept for ${url}:`, err);
    return null;
  }
}

// ============================================================================
// 8. MAIN SPACE DATA CENTER, 770m EARTH, INTEGRATED OGS & CLOUD-BREACH FACTORY
// ============================================================================
export function createSpaceDataCenter({ scene, camera, glowTex, state, onModelAttached = null }) {
  void camera;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let isDisposed = false;
  let lastSunGlare = 0.0;

  // Shared Procedural Textures
  const beamSheathTex = createLaserBeamSheathTex();
  const flareTex = createAnamorphicApertureFlareTex();
  const sdoTex = createSdoSolarPhotosphereTex();
  const coronaTex = createSolarCoronaHaloTex();
  const laserGlareTex = createLaserOcularGlareTex();
  const hexBokehTex = createHexApertureBokehTex();
  const chromaRingTex = createChromaticHaloRingTex();
  const starburstTex = createStarburstFlareTex();
  const benchTex = createOpticalBenchTex();
  const mirrorTex = createDielectricMirrorTex();
  const goldMaps = createKaptonMliGoldMaps();
  const solarMaps = createSolarCellMaps();
  const hullMaps = createAerospaceHullMaps();
  const cumulusTex = createVolumetricCumulusTex(isMobile ? 256 : 384);
  const billowTex = createCloudWallBillowTex();

  // ==========================================================================
  // PART A: ALPINE OGS OBSERVATORY GROUND COMPLEX + INTEGRATED AO/PAT LAB
  // ==========================================================================
  const groundGroup = new THREE.Group();
  scene.add(groundGroup);

  // Concrete & Dark Basalt Observatory Foundation Deck
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.78,
    metalness: 0.16
  });
  const padRimMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.55,
    metalness: 0.45
  });
  const mainDeck = new THREE.Mesh(new THREE.CylinderGeometry(17.8, 19.6, 1.8, 44), padMat);
  mainDeck.position.set(ANCHORS.TELEPORT_BASE.x, ANCHORS.TELEPORT_BASE.y - 0.92, ANCHORS.TELEPORT_BASE.z);
  mainDeck.receiveShadow = true;
  groundGroup.add(mainDeck);

  const deckRail = new THREE.Mesh(new THREE.TorusGeometry(17.5, 0.18, 10, 56), padRimMat);
  deckRail.rotation.x = Math.PI * 0.5;
  deckRail.position.set(ANCHORS.TELEPORT_BASE.x, ANCHORS.TELEPORT_BASE.y + 0.18, ANCHORS.TELEPORT_BASE.z);
  groundGroup.add(deckRail);

  // OGS Observatory Host + Procedural Fallback
  const ogsHost = new THREE.Group();
  ogsHost.position.copy(ANCHORS.OGS_DOME_POS);
  groundGroup.add(ogsHost);
  const ogsFallback = buildFallbackOgsObservatory({ hullTex: hullMaps.map });
  ogsHost.add(ogsFallback);

  // Photorealistic 3D Aerospace AO/PAT Lab Integrated with OGS via Coudé Optical Bridge
  const aoLab = buildAerospaceAoPatLab({
    benchTex,
    mirrorTex,
    glowTex,
    beamSheathTex,
    hullTex: hullMaps.map
  });
  groundGroup.add(aoLab.labGroup);

  // Remote Medical User Hub & Exterior Optical Fiber Backbone (terminates cleanly at deck edge!)
  const userHub = new THREE.Group();
  userHub.position.copy(ANCHORS.USER_HUB_POS);
  const hubBody = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 3.8, 5.4),
    new THREE.MeshStandardMaterial({ map: hullMaps.map, color: 0xe2eaf4, roughness: 0.42, metalness: 0.25 })
  );
  hubBody.position.y = 1.9;
  userHub.add(hubBody);
  const hubWindow = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.1, 5.48),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  hubWindow.position.y = 2.2;
  userHub.add(hubWindow);
  groundGroup.add(userHub);

  // Outer 1,550 nm Fiber Backbone terminates into the outer concrete retaining rim (ZERO floor piercing!)
  const outerFiberCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(ANCHORS.USER_HUB_POS.x + 2.8, ANCHORS.USER_HUB_POS.y + 1.0, ANCHORS.USER_HUB_POS.z - 1.5),
    new THREE.Vector3(-24.0, 9.4, 151.0),
    new THREE.Vector3(-8.0, 12.6, 141.0),
    new THREE.Vector3(6.8, 13.8, 138.6)
  ]);
  const fiberTubeMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const outerFiberMesh = new THREE.Mesh(
    new THREE.TubeGeometry(outerFiberCurve, 44, 0.24, 8, false),
    fiberTubeMat
  );
  groundGroup.add(outerFiberMesh);

  // Stage 3 High-Energy 1,550 nm Uplink Laser (OGS Optical Emitter -> Gateway Satellite)
  const uplinkBeam = buildHighEnergyUplinkLaser({
    startPos: ANCHORS.OPT_EMITTER_POS,
    endPos: ANCHORS.GATEWAY_SAT_POS,
    beamSheathTex,
    glowTex,
    flareTex,
    isMobile,
    includeAirCone: true
  });
  groundGroup.add(uplinkBeam.group);

  // Stage 3 Hollywood IMAX Volumetric Cloud-Breach Deck (Circular 360° Dispersion!)
  const cloudBreachSystem = buildHollywoodCloudBreachSystem({
    startPos: ANCHORS.OPT_EMITTER_POS,
    endPos: ANCHORS.GATEWAY_SAT_POS,
    cumulusTex,
    billowTex,
    glowTex,
    flareTex,
    isMobile
  });
  groundGroup.add(cloudBreachSystem.root);

  // ==========================================================================
  // PART B: ORBITAL SPACE THEATER — 770m IMAX EARTH, SDO SUN & NASA CONSTELLATION
  // ==========================================================================
  const spaceGroup = new THREE.Group();
  spaceGroup.visible = false;
  spaceGroup.scale.setScalar(0.0001);
  scene.add(spaceGroup);

  const manifest = (typeof window !== 'undefined' && window.__COERJ_GLB_ASSETS) || {};
  const earthDiam = Number(manifest.earthSize) || 770.0;
  const earthRadius = earthDiam * 0.5;
  const earthCenter = new THREE.Vector3(4.0, 152.0 - earthRadius - 29.0, 6.0);

  const earthPivot = new THREE.Group();
  earthPivot.position.copy(earthCenter);
  // Tilt Earth so Asia / Thailand / India / Europe / Indian Ocean continents greet the orbital camera vividly
  earthPivot.rotation.set(0.42, -1.52, -0.14);
  spaceGroup.add(earthPivot);

  const uOrbitalSunDir = uniform(ORBITAL_SUN_DIR.clone());
  const uCloudVis = uniform(0.0);

  // High-Resolution Procedural IMAX Earth Fallback (active immediately until earth_8k.glb finishes)
  const earthMaps = createImaxEarthMaps(isMobile);
  const earthTsl = createTslImaxEarthMaterial({
    albedoTex: earthMaps.albedoTex,
    dataTex: earthMaps.dataTex,
    uSunDir: uOrbitalSunDir
  });
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, isMobile ? 48 : 72, isMobile ? 32 : 48),
    earthTsl.mat
  );
  earthMesh.frustumCulled = false;
  earthPivot.add(earthMesh);

  const cloudTsl = createTslImaxCloudMaterial({
    cloudTex: earthMaps.cloudTex,
    uSunDir: uOrbitalSunDir,
    uVis: uCloudVis
  });
  const earthCloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.0055, isMobile ? 44 : 64, isMobile ? 28 : 42),
    cloudTsl.mat
  );
  earthCloudMesh.frustumCulled = false;
  earthPivot.add(earthCloudMesh);

  // Dedicated Host for Cleaned `assets/earth_8k.glb` (attached identically centered at 0,0,0)
  const earthGlbHost = new THREE.Group();
  earthPivot.add(earthGlbHost);

  // Crisp Thin Sapphire Rayleigh Limb Atmosphere
  const rayleighLimb = buildImaxRayleighLimb(earthRadius, uOrbitalSunDir, isMobile);
  rayleighLimb.group.position.copy(earthCenter);
  spaceGroup.add(rayleighLimb.group);

  // Astrophysical SDO Sun & Restrained 7-Element IMAX Solar Lens Flare Rig
  const sunRig = buildFastAstrophysicalSun({
    radius: 10.2,
    sdoTex,
    coronaTex,
    laserGlareTex,
    hexBokehTex,
    chromaRingTex,
    starburstTex,
    isMobile
  });
  sunRig.sunGroup.position.set(148.0, 212.0, -210.0);
  spaceGroup.add(sunRig.sunGroup);
  spaceGroup.add(sunRig.flareRig);

  // Crisp Deep-Space Pinpoint Starfield (Single-Draw InstancedMesh, StaticDrawUsage)
  const starCount = isMobile ? 420 : 840;
  const starGeo = new THREE.PlaneGeometry(1.15, 1.15);
  const starMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xf1f7ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const starInst = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starInst.frustumCulled = false;
  starInst.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  const starDummy = new THREE.Object3D();
  for (let i = 0; i < starCount; i++) {
    const th = spaceHash2D(i, 1.9) * Math.PI * 2.0;
    const ph = Math.acos(2.0 * spaceHash2D(i, 4.7) - 1.0);
    const rad = 520.0 + spaceHash2D(i, 8.3) * 340.0;
    starDummy.position.set(
      Math.sin(ph) * Math.cos(th) * rad,
      160.0 + Math.cos(ph) * rad * 0.85,
      100.0 + Math.sin(ph) * Math.sin(th) * rad
    );
    starDummy.lookAt(10, 160, 115);
    starDummy.scale.setScalar(0.35 + Math.pow(spaceHash2D(i, 6.1), 2.2) * 1.45);
    starDummy.updateMatrix();
    starInst.setMatrixAt(i, starDummy.matrix);
  }
  starInst.instanceMatrix.needsUpdate = true;
  spaceGroup.add(starInst);

  // Spacecraft Hosts + Authentic PBR Fallbacks
  const gatewayHost = new THREE.Group();
  gatewayHost.position.copy(ANCHORS.GATEWAY_SAT_POS);
  spaceGroup.add(gatewayHost);
  const gatewayFallback = buildFallbackTdrsGateway({
    goldTex: goldMaps.map,
    solarTex: solarMaps.map,
    hullTex: hullMaps.map
  });
  gatewayHost.add(gatewayFallback);

  const dataCenterHost = new THREE.Group();
  dataCenterHost.position.copy(ANCHORS.DATA_CENTER_POS);
  spaceGroup.add(dataCenterHost);
  const dataCenterFallback = buildFallbackSpaceDataCenter({
    goldTex: goldMaps.map,
    solarTex: solarMaps.map,
    hullTex: hullMaps.map
  });
  dataCenterHost.add(dataCenterFallback);

  const relay1Host = new THREE.Group();
  relay1Host.position.copy(ANCHORS.RELAY_1_POS);
  spaceGroup.add(relay1Host);
  const relay1Fallback = buildFallbackRelaySat({ goldTex: goldMaps.map, solarTex: solarMaps.map });
  relay1Host.add(relay1Fallback);

  const relay2Host = new THREE.Group();
  relay2Host.position.copy(ANCHORS.RELAY_2_POS);
  spaceGroup.add(relay2Host);
  const relay2Fallback = buildFallbackRelaySat({ goldTex: goldMaps.map, solarTex: solarMaps.map });
  relay2Host.add(relay2Fallback);

  // Orbiting Patrol Satellite
  const patrolHost = new THREE.Group();
  patrolHost.position.set(-48.0, 168.0, 138.0);
  spaceGroup.add(patrolHost);
  const patrolFallback = buildFallbackRelaySat({ goldTex: goldMaps.map, solarTex: solarMaps.map });
  patrolFallback.scale.setScalar(0.75);
  patrolHost.add(patrolFallback);

  // PAT Acquisition Beacon Beam (Gateway -> OGS)
  const beaconBeam = createLaserLinkBeam({
    startPos: ANCHORS.GATEWAY_SAT_POS,
    endPos: ANCHORS.OPT_EMITTER_POS,
    coreRadius: 0.055,
    glowRadius: 0.22,
    coreHex: 0xa7f3d0,
    glowHex: 0x10b981,
    speedSign: -1.0,
    packetCount: 3,
    beamSheathTex,
    glowTex,
    flareTex
  });
  groundGroup.add(beaconBeam.group);

  // ALL Space Data Center OISL Inter-Satellite Lasers upgraded to Unified High-Energy System!
  const oislBeams = [
    buildHighEnergyUplinkLaser({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.DATA_CENTER_RX_PORT,
      beamSheathTex,
      glowTex,
      flareTex,
      isMobile,
      coreRadiusTop: 0.14,
      coreRadiusBot: 0.14,
      sheathRadiusTop: 0.48,
      sheathRadiusBot: 0.48,
      collarCount: isMobile ? 2 : 3,
      collarRadius: 0.62,
      collarTube: 0.036,
      flareScale: 0.72,
      includeAirCone: false
    }),
    buildHighEnergyUplinkLaser({
      startPos: ANCHORS.DATA_CENTER_DORSAL_PORT,
      endPos: ANCHORS.RELAY_1_POS,
      beamSheathTex,
      glowTex,
      flareTex,
      isMobile,
      coreRadiusTop: 0.12,
      coreRadiusBot: 0.12,
      sheathRadiusTop: 0.42,
      sheathRadiusBot: 0.42,
      coreTintHex: 0xa7f3d0,
      sheathTintHex: 0x10b981,
      sheathHiHex: 0x6ee7b7,
      collarHexA: 0xd1fae5,
      collarHexB: 0x34d399,
      flareStartHex: 0x6ee7b7,
      flareEndHex: 0x10b981,
      collarCount: isMobile ? 2 : 3,
      collarRadius: 0.54,
      collarTube: 0.032,
      flareScale: 0.64,
      includeAirCone: false
    }),
    buildHighEnergyUplinkLaser({
      startPos: ANCHORS.DATA_CENTER_AFT_PORT,
      endPos: ANCHORS.RELAY_2_POS,
      beamSheathTex,
      glowTex,
      flareTex,
      isMobile,
      coreRadiusTop: 0.12,
      coreRadiusBot: 0.12,
      sheathRadiusTop: 0.42,
      sheathRadiusBot: 0.42,
      collarCount: isMobile ? 2 : 3,
      collarRadius: 0.54,
      collarTube: 0.032,
      flareScale: 0.64,
      includeAirCone: false
    })
  ];
  oislBeams.forEach((b) => spaceGroup.add(b.group));

  // Emerald Dorsal Aperture Optical Glint locked directly onto Data Center Hull
  const dcDorsalGlintMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0x6ee7b7,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const dcDorsalGlintSprite = new THREE.Sprite(dcDorsalGlintMat);
  dcDorsalGlintSprite.position.copy(ANCHORS.DATA_CENTER_DORSAL_PORT);
  dcDorsalGlintSprite.scale.set(6.4, 1.5, 1.0);
  spaceGroup.add(dcDorsalGlintSprite);

  // High-Energy Data Center Return Laser (1:1 identical power & shader to Stage 3 Uplink Laser!)
  const returnEndPreview = new THREE.Vector3().lerpVectors(
    ANCHORS.DATA_CENTER_TURRET,
    ANCHORS.DIAMOND_ANCHOR,
    0.58
  );
  const returnBeam = buildHighEnergyUplinkLaser({
    startPos: ANCHORS.DATA_CENTER_TURRET,
    endPos: returnEndPreview,
    beamSheathTex,
    glowTex,
    flareTex,
    isMobile,
    coreRadiusTop: 0.17,
    coreRadiusBot: 0.22,
    sheathRadiusTop: 0.62,
    sheathRadiusBot: 0.96,
    collarCount: isMobile ? 3 : 5,
    collarRadius: 0.95,
    collarTube: 0.055,
    flareScale: 1.0,
    includeAirCone: false
  });
  spaceGroup.add(returnBeam.group);

  // ==========================================================================
  // PART C: TWO-WAVE PRIORITIZED ASYNC GLB HYDRATION
  //   • Wave 1 (Immediate Hero Assets): OGS + TDRS Gateway + Space Data Center
  //     load first so tdrs.glb is guaranteed ready before Stage 3 (00:31)!
  //   • Wave 2 (Orbital Wingmen & 8K Earth): GOES-R + Landsat-8 + Earth 8K
  // ==========================================================================
  const gltfLoader = createSharedGltfLoader();
  const isDispFn = () => isDisposed;

  (async () => {
    const wave1 = [];
    if (manifest.ogs) {
      wave1.push(
        attachExternalGlb({
          loader: gltfLoader,
          url: manifest.ogs,
          hostGroup: ogsHost,
          fallbackObj: ogsFallback,
          targetSize: Number(manifest.ogsSize) || 13.5,
          rotY: Number(manifest.ogsRotY) || 0,
          anchorBottom: true,
          isMobile,
          isDisposedFn: isDispFn,
          onAttached: onModelAttached
        })
      );
    }
    if (manifest.gateway) {
      wave1.push(
        attachExternalGlb({
          loader: gltfLoader,
          url: manifest.gateway,
          hostGroup: gatewayHost,
          fallbackObj: gatewayFallback,
          targetSize: Number(manifest.gatewaySize) || 22.0,
          rotX: Number(manifest.gatewayRotX) || 0,
          rotY: Number(manifest.gatewayRotY) || 0,
          isMobile,
          isDisposedFn: isDispFn,
          onAttached: onModelAttached
        })
      );
    }
    if (manifest.dataCenter) {
      wave1.push(
        attachExternalGlb({
          loader: gltfLoader,
          url: manifest.dataCenter,
          hostGroup: dataCenterHost,
          fallbackObj: dataCenterFallback,
          targetSize: Number(manifest.dataCenterSize) || 42.0,
          centerOnBus: true,
          isMobile,
          isDisposedFn: isDispFn,
          onAttached: onModelAttached
        })
      );
    }

    await Promise.allSettled(wave1);
    if (isDisposed) return;

    const wave2 = [];
    if (manifest.relay) {
      wave2.push(
        attachExternalGlb({
          loader: gltfLoader,
          url: manifest.relay,
          hostGroup: relay1Host,
          fallbackObj: relay1Fallback,
          targetSize: Number(manifest.relaySize) || 16.5,
          isMobile,
          isDisposedFn: isDispFn,
          onAttached: onModelAttached
        }),
        attachExternalGlb({
          loader: gltfLoader,
          url: manifest.relay,
          hostGroup: relay2Host,
          fallbackObj: relay2Fallback,
          targetSize: Number(manifest.relaySize) || 16.5,
          rotY: Math.PI * 0.65,
          isMobile,
          isDisposedFn: isDispFn,
          onAttached: onModelAttached
        })
      );
    }
    if (Array.isArray(manifest.orbiting) && manifest.orbiting[0]) {
      wave2.push(
        attachExternalGlb({
          loader: gltfLoader,
          url: manifest.orbiting[0],
          hostGroup: patrolHost,
          fallbackObj: patrolFallback,
          targetSize: Number(manifest.orbitingSize) || 11.5,
          isMobile,
          isDisposedFn: isDispFn,
          onAttached: onModelAttached
        })
      );
    }
    if (manifest.earth) {
      wave2.push(
        attachExternalGlb({
          loader: gltfLoader,
          url: manifest.earth,
          hostGroup: earthGlbHost,
          fallbackObj: [earthMesh, earthCloudMesh],
          targetSize: earthDiam,
          isEarthModel: true,
          isMobile,
          isDisposedFn: isDispFn,
          onAttached: onModelAttached
        })
      );
    }
    await Promise.allSettled(wave2);
  })().catch(() => {});

  // Pre-allocated camera direction scratch vector (zero GC)
  const _camForward = new THREE.Vector3();

  // ==========================================================================
  // PART D: LIFECYCLE CONTROLLERS (updateIdle, updateLaunch, updateCinema)
  // ==========================================================================
  function updateIdle({ dt, t, cameraPos, chargeProgress = 0.35 }) {
    void dt;
    void cameraPos;
    groundGroup.visible = true;
    groundGroup.scale.setScalar(1.0);
    spaceGroup.visible = false;
    spaceGroup.scale.setScalar(0.0001);

    aoLab.update(t, chargeProgress * 0.5);
    fiberTubeMat.opacity = 0.24;
    beaconBeam.update(t, 0.0);
    uplinkBeam.update(t, 0.0, 0.0);
    cloudBreachSystem.update({ t, camY: 22.0, uplinkPow: 0.0, cloudBreach: 0.0, spaceFade: 0.0 });
    lastSunGlare = 0.0;
  }

  function updateLaunch(params) {
    const t = params.t || 0.0;
    const cameraPos = params.cameraPos || null;
    const camY = cameraPos ? cameraPos.y : 25.0;

    const spaceFade = clamp01(params.spaceFade ?? 1.0);
    const fiberPower = clamp01(params.fiberPower || 0.0);
    const aoPatPower = clamp01(params.aoPatPower || params.modPower || 0.0);
    const beaconPower = clamp01(params.beaconPower || 0.0);
    const uplinkPower = clamp01(params.uplinkPower || 0.0);
    const oislPower = clamp01(params.oislPower || 0.0);
    const returnBeamPower = clamp01(params.returnBeamPower || 0.0);
    const cloudBreach = clamp01(params.cloudBreach || 0.0);
    const sonicShock = clamp01(params.sonicShock || 0.0);

    // Ground complex stays visible while camera is near Everest / ascending through clouds
    const groundVis = spaceFade > 0.02 && camY < 138.0;
    groundGroup.visible = groundVis;
    groundGroup.scale.setScalar(groundVis ? 1.0 : 0.0001);

    if (groundVis) {
      aoLab.update(t, aoPatPower);
      fiberTubeMat.opacity = fiberPower * (0.72 + 0.16 * Math.sin(t * 14.0));
      beaconBeam.update(t, beaconPower);
      uplinkBeam.update(t, uplinkPower, Math.max(sonicShock, cloudBreach * 0.75));
      cloudBreachSystem.update({
        t,
        camY,
        uplinkPow: uplinkPower,
        cloudBreach,
        spaceFade
      });
    }

    // Space Constellation, 770m Earth & SDO Sun fade in smoothly as camera clears the cloud deck
    const spaceVis = clamp01((camY - 52.0) / 36.0) * spaceFade;
    const spaceOn = spaceVis > 0.008;
    spaceGroup.visible = spaceOn;
    spaceGroup.scale.setScalar(spaceOn ? 1.0 : 0.0001);

    if (spaceOn) {
      earthPivot.rotation.y = -1.52 + t * 0.0042;
      earthCloudMesh.rotation.y = t * 0.0018;
      uCloudVis.value = spaceVis;
      if (!cloudTsl.isTsl) cloudTsl.mat.opacity = spaceVis * 0.68;

      rayleighLimb.setOpacity(spaceVis);
      starMat.opacity = spaceVis * 0.88;

      // Subtle zero-gravity attitude drift for realism
      gatewayHost.rotation.z = Math.sin(t * 0.35) * 0.03;
      dataCenterHost.rotation.x = Math.cos(t * 0.28) * 0.022;
      patrolHost.position.set(
        -48.0 + Math.cos(t * 0.14) * 14.0,
        168.0 + Math.sin(t * 0.18) * 4.5,
        138.0 + Math.sin(t * 0.14) * 14.0
      );
      patrolHost.rotation.y = t * 0.16;

      for (let i = 0; i < oislBeams.length; i++) {
        oislBeams[i].update(t, oislPower * spaceVis, 0.0);
      }
      dcDorsalGlintMat.opacity = oislPower * spaceVis * (0.78 + 0.14 * Math.sin(t * 15.0));

      returnBeam.update(t, returnBeamPower * spaceVis, (params.reentryHeat || 0.0) * 0.75);

      if (cameraPos && scene && camera) {
        camera.getWorldDirection(_camForward);
        lastSunGlare = sunRig.update({
          t,
          vis: spaceVis,
          cameraPos,
          camForward: _camForward,
          earthCenter,
          earthRadius
        });
      } else {
        lastSunGlare = sunRig.update({ t, vis: spaceVis });
      }
    } else {
      lastSunGlare = 0.0;
    }
  }

  function updateCinema() {
    groundGroup.visible = false;
    groundGroup.scale.setScalar(0.0001);
    spaceGroup.visible = false;
    spaceGroup.scale.setScalar(0.0001);
    lastSunGlare = 0.0;
  }

  function getSunGlare() {
    return lastSunGlare;
  }

  function dispose() {
    isDisposed = true;
    try {
      beamSheathTex.dispose();
      flareTex.dispose();
      sdoTex.dispose();
      coronaTex.dispose();
      laserGlareTex.dispose();
      hexBokehTex.dispose();
      chromaRingTex.dispose();
      starburstTex.dispose();
      benchTex.dispose();
      mirrorTex.dispose();
      goldMaps.map.dispose();
      solarMaps.map.dispose();
      hullMaps.map.dispose();
      cumulusTex.dispose();
      billowTex.dispose();
      earthMaps.albedoTex.dispose();
      earthMaps.dataTex.dispose();
      earthMaps.cloudTex.dispose();
      rayleighLimb.dispose();
      sunRig.dispose();
      cloudBreachSystem.dispose();
      [groundGroup, spaceGroup].forEach((grp) => {
        grp.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
      });
    } catch (_) {}
  }

  return {
    groundGroup,
    spaceGroup,
    updateIdle,
    updateLaunch,
    updateCinema,
    getSunGlare,
    dispose
  };
}
