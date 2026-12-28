/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6B — 100% Complete Full File)
 * Build   : BUILD 19:94 (?v=20261228-2140)
 * Features: 1. 100% Complete Standalone Module (ALL texture, Earth, Sun,
 *              Rayleigh, Cloud-Breach & Laser builders included — ZERO missing refs)
 *           2. Hollywood IMAX Volumetric Cloud-Breach System (5 TSL Worley-FBM
 *              Cumulus Layers + Cirrus Veil + Radial Circular Cavitation +
 *              Supersonic Vapor Shockwaves + 18 Swirling 3D Cloud Wall Billows)
 *           3. Unified High-Energy 1,550 nm Optical Laser System for BOTH
 *              OGS Uplink AND all Space Data Center Beams (TSL HDR Plasma Core,
 *              Helical Fresnel Ionization Sheath, Racing Compression Collars)
 *           4. Photorealistic 8K PC Earth (hides fallback core cleanly once 8K
 *              surface attaches) + High-Contrast Continents Mobile Earth +
 *              Thin Crisp Sapphire IMAX Rayleigh Limb (ZERO milky white band!)
 *           5. Dynamic 7-Element IMAX Camera-Axis Solar Lens Flare (Starburst,
 *              Anamorphic Streak, Hexagonal Aperture Bokeh & Chromatic Halo
 *              with real-time Earth-Horizon Ray-Sphere Occlusion!)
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

// Seamless periodic grid noise for zero-seam volumetric cumulus cloud textures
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
// 2. PRE-BAKED PROCEDURAL TEXTURES (LASERS, SDO SUN, SPACECRAFT & IMAX EARTH)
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
  g.addColorStop(0.22, 'rgba(255,214,152,0.22)');
  g.addColorStop(0.47, 'rgba(255,244,218,0.88)');
  g.addColorStop(0.50, 'rgba(255,255,255,1.0)');
  g.addColorStop(0.53, 'rgba(255,244,218,0.88)');
  g.addColorStop(0.78, 'rgba(255,214,152,0.22)');
  g.addColorStop(1.0, 'rgba(255,196,120,0.0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(256, 32, 250, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// 6-Sided IMAX Aperture Hexagonal Bokeh Ghost for Dynamic Solar Lens Flare
function createHexApertureBokehTex() {
  const s = 192;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const cx = s * 0.5;
  const cy = s * 0.5;
  const r = s * 0.41;

  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2.0 + Math.PI / 6.0;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const fillG = ctx.createRadialGradient(cx, cy, r * 0.12, cx, cy, r);
  fillG.addColorStop(0.0, 'rgba(255,255,255,0.22)');
  fillG.addColorStop(0.72, 'rgba(255,255,255,0.34)');
  fillG.addColorStop(0.92, 'rgba(255,255,255,0.72)');
  fillG.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = fillG;
  ctx.fill();

  ctx.lineWidth = 2.6;
  ctx.strokeStyle = 'rgba(255,255,255,0.62)';
  ctx.stroke();
  ctx.restore();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Prismatic Chromatic Rainbow Lens Coating Halo Ring
function createChromaticHaloRingTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 56, 128, 128, 124);
  g.addColorStop(0.0, 'rgba(0,0,0,0.0)');
  g.addColorStop(0.56, 'rgba(56,189,248,0.0)');
  g.addColorStop(0.68, 'rgba(56,189,248,0.42)');
  g.addColorStop(0.76, 'rgba(134,239,172,0.44)');
  g.addColorStop(0.84, 'rgba(253,224,71,0.46)');
  g.addColorStop(0.92, 'rgba(251,113,133,0.38)');
  g.addColorStop(1.0, 'rgba(251,113,133,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// Crisp 6-Point Optical Aperture Diffraction Starburst
function createStarburstFlareTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  const core = ctx.createRadialGradient(128, 128, 2, 128, 128, 72);
  core.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  core.addColorStop(0.24, 'rgba(255,244,218,0.72)');
  core.addColorStop(0.58, 'rgba(255,212,152,0.18)');
  core.addColorStop(1.0, 'rgba(255,212,152,0.0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, s, s);

  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((i * Math.PI) / 3.0 + 0.14);
    const rg = ctx.createLinearGradient(-124, 0, 124, 0);
    rg.addColorStop(0.0, 'rgba(255,236,196,0.0)');
    rg.addColorStop(0.32, 'rgba(255,240,210,0.28)');
    rg.addColorStop(0.50, 'rgba(255,255,255,0.95)');
    rg.addColorStop(0.68, 'rgba(255,240,210,0.28)');
    rg.addColorStop(1.0, 'rgba(255,236,196,0.0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.ellipse(0, 0, 122, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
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
// 3. IMAX 70mm PHOTOREALISTIC EARTH (TRUE GEOGRAPHY, OCEAN GLINT, CLOUDS,
//    TWILIGHT TERMINATOR, NIGHT CITY LIGHTS, SILKY RAYLEIGH & SDO SUN)
// ============================================================================
function evalEarthContinentField(lonDeg, latDeg) {
  // Analytical elliptical geographic masses for realistic Asia, Thailand/SEA,
  // India, Arabia, Africa, Europe, Australia & Americas (zero random blobs!)
  const blobs = [
    // Eurasia & Siberia
    { lon: 78, lat: 54, rx: 56, ry: 22, w: 1.05 },
    // East Asia / China
    { lon: 108, lat: 34, rx: 24, ry: 17, w: 0.96 },
    // Himalayas & Tibetan Plateau
    { lon: 88, lat: 31, rx: 16, ry: 9, w: 1.15 },
    // India Subcontinent
    { lon: 78, lat: 19, rx: 9.5, ry: 13, w: 0.95 },
    // Thailand & Indochina Peninsula
    { lon: 101.5, lat: 14.5, rx: 6.5, ry: 10.5, w: 0.96 },
    // Malay Peninsula & Sumatra / Borneo / Java
    { lon: 102, lat: 2, rx: 5.0, ry: 7.5, w: 0.72 },
    { lon: 114, lat: 1, rx: 6.5, ry: 6.0, w: 0.74 },
    // Arabian Peninsula
    { lon: 46, lat: 23, rx: 11, ry: 10, w: 0.96 },
    // Europe
    { lon: 18, lat: 50, rx: 24, ry: 13, w: 0.92 },
    // Africa North & Sahara
    { lon: 16, lat: 20, rx: 27, ry: 16, w: 1.04 },
    // Africa South
    { lon: 25, lat: -14, rx: 15, ry: 21, w: 0.98 },
    // Australia
    { lon: 134, lat: -25, rx: 18, ry: 11, w: 0.96 },
    // North America
    { lon: -100, lat: 46, rx: 32, ry: 18, w: 1.00 },
    // Central & South America
    { lon: -62, lat: -14, rx: 17, ry: 26, w: 0.98 },
    // Greenland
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
  // Antarctica polar cap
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

  // Data Map: R = LandMask (0=Ocean, 1=Land), G = Night City Lights, B = Elevation/Mountain Relief
  const datCv = document.createElement('canvas');
  datCv.width = W;
  datCv.height = H;
  const datCtx = datCv.getContext('2d');
  const datImg = datCtx.createImageData(W, H);
  const dD = datImg.data;

  // Cloud Map: 3D Cyclone Spirals & Trade-Wind Cloud Bands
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

      // Seamless spherical-projected noise coordinates (zero vertical seam at +/-180 deg!)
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
        // Desert belt around Sahara / Arabia / Central Asia / Australia
        const desertBelt =
          Math.exp(-Math.pow((absLat - 24.0) / 13.0, 2.0)) *
          clamp01(0.45 + spaceNoise2D(sx * 3.5 + 1.1, sz * 3.5 + 2.7) * 0.9);
        const polarSnow = clamp01((absLat - 63.0) / 14.0 + (elevVal - 0.78) * 1.6);

        // Lush tropical forest (Thailand/SEA/Amazon/Congo) -> steppe -> golden desert -> snow peaks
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

        // Deep abyssal ISS navy ocean + vivid turquoise coastal shelves
        const oR = 4 + shallowShelf * 18;
        const oG = 20 + shallowShelf * 76;
        const oB = 56 + shallowShelf * 72;

        r = oR * (1.0 - landMask) + lR * landMask;
        g = oG * (1.0 - landMask) + lG * landMask;
        b = oB * (1.0 - landMask) + lB * landMask;

        // Realistic coastal & metropolitan night city lights clusters
        const popZone =
          Math.exp(-Math.pow((absLat - 28.0) / 22.0, 2.0)) * (1.0 - polarSnow * 0.95);
        const citySpark = Math.pow(
          Math.max(0.0, spaceNoise2D(sx * 28.0 + 4.1, sy * 28.0 + sz * 28.0) - 0.52) / 0.48,
          2.2
        );
        cityLight = clamp01(landMask * popZone * citySpark * 1.65);
      } else {
        // Deep photorealistic ISS cobalt-navy ocean + turquoise coral shelves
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

      // Global trade-wind cloud bands + cyclone spiral arms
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

    // Warm golden-amber sunset twilight belt right along the day/night terminator!
    const twilight = exp(ndl.mul(ndl).mul(-26.0));
    const twilightCol = vec3(0.95, 0.42, 0.14).mul(twilight).mul(0.24);

    // Crisp Tight ISS Ocean Sun-Glint (never washes out continents or oceans!)
    const specPow = pow(max(float(0.0001), dot(N, H)), float(135.0));
    const sunGlint = vec3(1.0, 0.95, 0.86).mul(specPow).mul(oceanMask).mul(dayFactor).mul(0.42);

    // Subtle delicate grazing blue haze (strictly thin at edges — zero milky wash!)
    const ndv = clamp(dot(N, V), 0.0, 1.0);
    const limbBlue = pow(max(float(0.0001), float(1.0).sub(ndv)), float(4.2));
    const atmoVeil = vec3(0.18, 0.56, 1.0).mul(limbBlue).mul(float(0.12).add(dayFactor.mul(0.26)));

    // Warm Golden City Lights glowing softly on the night hemisphere
    const nightMask = float(1.0).sub(smoothstep(-0.22, 0.08, ndl));
    const cityGlow = vec3(1.0, 0.78, 0.42).mul(cityMask).mul(nightMask).mul(1.35);

    // Crisp high-contrast orbital lighting preserving dark oceans & vibrant continents
    const litSurface = alb.mul(float(0.12).add(diffuse.mul(1.12))).add(twilightCol).add(sunGlint).add(atmoVeil).add(cityGlow);

    const mat = new THREE.MeshBasicNodeMaterial({
      fog: false
    });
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

/**
 * Thin Crisp Sapphire-Cyan Fresnel Rayleigh Atmosphere Shell (matches real ISS
 * 70mm photography — ZERO thick opaque white ring!):
 *   • Transparent across the Earth's center so 8K continents & oceans stay razor-clear
 *   • Thin deep-sapphire optical rim hugging the horizon and feathering into vacuum
 */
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

    // Tight high-power rim so atmospheric glow hugs the horizon cleanly without bloating white
    const innerRim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(5.2));
    const outerFeather = smoothstep(0.0, 0.24, ndv);
    const limbBand = innerRim.mul(outerFeather).mul(sunDay);

    const col = mix(vec3(0.07, 0.36, 0.94), vec3(0.46, 0.84, 1.0), innerRim).mul(1.08);
    mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = col;
    mat.opacityNode = clamp(limbBand.mul(uVis).mul(1.55), 0.0, 0.72);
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
    new THREE.SphereGeometry(earthRadius * 1.015, isMobile ? 48 : 64, isMobile ? 32 : 44),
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
      if (!isTsl) mat.opacity = v * 0.16;
    },
    dispose() {
      limbMesh.geometry.dispose();
      mat.dispose();
    }
  };
}

/**
 * Astrophysical Sun + Dynamic 7-Element IMAX Camera-Axis Optical Lens Flare Rig:
 *   • Starburst diffraction spikes + wide golden-cyan anamorphic streak at Sun
 *   • 6 internal lens ghost elements (Hexagonal Aperture Bokeh, Chromatic Rainbow
 *     Coating Ring, Warm Amber & Sapphire Discs) sweeping dynamically across the
 *     exact optical center of the lens whenever the camera pans past the Sun!
 *   • Real-time Ray-Sphere Earth-Horizon Occlusion: naturally dims behind Earth
 *     and sparks with an Eclipse Rim Flare right as the Sun clears the horizon!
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
    color: new THREE.Color(1.45, 1.38, 1.24),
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
  corona.scale.set(radius * 7.4, radius * 7.4, 1.0);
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
  anamorphic.scale.set(radius * 22.0, radius * 1.55, 1.0);
  sunGroup.add(anamorphic);

  // World-space Lens-Plane Optical Ghost Group (rendered over scene like real glass optics!)
  const flareRig = new THREE.Group();
  flareRig.visible = false;
  flareRig.scale.setScalar(0.0001);

  const ghostSpecs = isMobile
    ? [
        { t: 0.00, tex: starburstTex,  color: 0xfff3d6, scaleX: 11.5, scaleY: 11.5, op: 0.82 },
        { t: 0.00, tex: laserGlareTex, color: 0xffe2b0, scaleX: 28.0, scaleY:  2.2, op: 0.72 },
        { t: 0.56, tex: hexBokehTex,   color: 0x7dd3fc, scaleX:  2.4, scaleY:  2.4, op: 0.34 },
        { t: 1.18, tex: chromaRingTex, color: 0xffffff, scaleX:  7.2, scaleY:  7.2, op: 0.36 },
        { t: 1.72, tex: hexBokehTex,   color: 0xfde68a, scaleX:  3.6, scaleY:  3.6, op: 0.28 }
      ]
    : [
        { t: 0.00, tex: starburstTex,  color: 0xfff4da, scaleX: 12.5, scaleY: 12.5, op: 0.86 },
        { t: 0.00, tex: laserGlareTex, color: 0xffe4b8, scaleX: 34.0, scaleY:  2.1, op: 0.76 },
        { t: 0.38, tex: coronaTex,     color: 0xfdba74, scaleX:  3.2, scaleY:  3.2, op: 0.32 },
        { t: 0.74, tex: hexBokehTex,   color: 0x38bdf8, scaleX:  2.2, scaleY:  2.2, op: 0.38 },
        { t: 1.16, tex: chromaRingTex, color: 0xffffff, scaleX:  8.4, scaleY:  8.4, op: 0.42 },
        { t: 1.54, tex: hexBokehTex,   color: 0x2dd4bf, scaleX:  1.6, scaleY:  1.6, op: 0.36 },
        { t: 1.96, tex: hexBokehTex,   color: 0x60a5fa, scaleX:  4.6, scaleY:  4.6, op: 0.26 },
        { t: 2.34, tex: chromaRingTex, color: 0xfde68a, scaleX:  6.2, scaleY:  6.2, op: 0.24 }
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

  // Zero-GC scratch vectors for camera-axis projection & Earth occlusion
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

        // Ray-sphere Earth occlusion check (0.0 behind planet, diamond-ring boost at rim!)
        if (earthCenter && earthRadius > 1.0) {
          _camToEarth.subVectors(earthCenter, cameraPos);
          const proj = _camToEarth.dot(_camToSun);
          if (proj > 0.0 && proj < sunDist) {
            const perpDistSq = _camToEarth.lengthSq() - proj * proj;
            const perpDist = Math.sqrt(Math.max(0.0, perpDistSq));
            const clearBand = perpDist - earthRadius * 0.992;
            occl = clamp01((clearBand + 2.0) / 14.0);
            const rimProximity = Math.exp(-Math.pow((clearBand - 5.0) / 9.0, 2.0));
            horizonBoost = 1.0 + rimProximity * 0.35;
          }
        }

        const dotFwd = camForward.dot(_camToSun);
        // Smooth optical response as the Sun swings into the 65mm frame!
        const inView = clamp01((dotFwd - 0.36) / 0.56);
        align = inView * inView * (3.0 - 2.0 * inView) * occl;

        const flareStrength = v * align * horizonBoost;
        const flareOn = flareStrength > 0.01 && dotFwd > 0.34;
        flareRig.visible = flareOn;
        flareRig.scale.setScalar(flareOn ? 1.0 : 0.0001);

        if (flareOn) {
          const PLANE_DIST = 24.0;
          _planeCenter.copy(cameraPos).addScaledVector(camForward, PLANE_DIST);
          _sunOnPlane.copy(cameraPos).addScaledVector(_camToSun, PLANE_DIST / Math.max(0.32, dotFwd));
          _axisVec.subVectors(_planeCenter, _sunOnPlane);

          const pulse = 0.94 + 0.06 * Math.sin(t * 2.8);
          for (let i = 0; i < ghosts.length; i++) {
            const gh = ghosts[i];
            const gs = gh.spec;
            gh.sp.position.copy(_sunOnPlane).addScaledVector(_axisVec, gs.t);
            const scMul = (0.78 + flareStrength * 0.42) * pulse;
            gh.sp.scale.set(gs.scaleX * scMul, gs.scaleY * scMul, 1.0);
            gh.mat.opacity = clamp01(flareStrength * gs.op * pulse);
          }
        }
      } else {
        flareRig.visible = false;
        flareRig.scale.setScalar(0.0001);
      }

      const pulse = 0.96 + 0.04 * Math.sin(t * 2.1);
      coronaMat.opacity = v * (0.58 + align * 0.30) * occl * pulse;
      anamorphicMat.opacity = v * (0.24 + align * 0.62) * occl * pulse;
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

/**
 * Unified High-Energy 1,550 nm Optical Laser Builder — used for BOTH the OGS
 * Uplink AND all Space Data Center Beams (Return Plunge + OISL Mesh):
 *   • Incandescent TSL HDR Plasma Core with light-speed wave pulses
 *   • Volumetric Fresnel Helical Ionization Sheath (ZERO hard cylinder edges!)
 *   • Optional Atmospheric Rayleigh Air Cone (enabled ONLY on ground uplink)
 *   • Racing Photonic Compression Shock Collars, Energy Packets & Aperture Flares
 */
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

  // 1. Incandescent HDR Plasma Core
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

  // 2. Volumetric Fresnel Outer Ionization Sheath (ZERO hard edge!)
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

  // 3. Optional Atmospheric Rayleigh Scattering Cone (only for ground-to-orbit uplink!)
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

  // 4. Forward-Racing Photonic Compression Shock Collars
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

  // 5. High-Speed Energy Packets + Start/End Anamorphic Aperture Flares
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

/**
 * Hollywood IMAX 70mm Volumetric Cloud-Piercing & Radial Circular Dispersion System
 */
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

  // 2 Expanding TSL Supersonic Condensation Shockwave Discs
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

  // 18 Swirling 3D Cloud Wall Billows pushed radially outward around the circular vortex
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
  flareEnd.scale.set(glowRadius * flareScaleMul, glowRadius * (flareScaleMul * 0.24), 1.0);
  group.add(flareEnd);

  return {
    group,
    update(t, powVal) {
      const p = clamp01(powVal);
      const active = p > 0.008;
      group.visible = active;
      group.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) return;

      const shimmer = 0.92 + 0.08 * Math.sin(t * 14.0);
      coreMat.opacity = p * 0.94 * shimmer;
      glowMat.opacity = p * 0.30 * shimmer;

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        const f = (((pk.phase + t * 0.62 * speedSign) % 1.0) + 1.0) % 1.0;
        pk.sp.position.lerpVectors(startPos, endPos, f);
        pk.mat.opacity = p * Math.sin(f * Math.PI) * 0.70;
      }

      flareEndMat.opacity = p * 0.72 * shimmer;
    }
  };
}

// ============================================================================
// 5. GROUND SEGMENT & FALLBACK SPACECRAFT BUILDERS
// ============================================================================
function buildMedicalUserHub(hullMaps) {
  const grp = new THREE.Group();
  grp.position.copy(ANCHORS.USER_HUB_POS);

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(6.8, 7.6, 1.1, 24),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9, metalness: 0.1 })
  );
  pad.receiveShadow = true;
  grp.add(pad);

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 3.8, 6.4),
    new THREE.MeshStandardMaterial({
      map: hullMaps.map,
      color: 0x0f172a,
      roughness: 0.42,
      metalness: 0.65
    })
  );
  box.position.y = 2.45;
  box.castShadow = true;
  box.receiveShadow = true;
  grp.add(box);

  const bandMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.88
  });
  const band = new THREE.Mesh(new THREE.BoxGeometry(6.55, 0.72, 6.55), bandMat);
  band.position.y = 3.2;
  grp.add(band);

  return { grp, bandMat };
}

function buildAdaptiveOpticsLab(hullMaps, glowTex) {
  const grp = new THREE.Group();
  grp.position.copy(ANCHORS.AO_PAT_LAB_POS);

  const claddingMat = new THREE.MeshStandardMaterial({
    map: hullMaps.map,
    color: 0xe2e8f0,
    roughness: 0.42,
    metalness: 0.25
  });
  const roofMat = new THREE.MeshStandardMaterial({
    map: hullMaps.map,
    color: 0xcbd5e1,
    roughness: 0.36,
    metalness: 0.48
  });
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.36,
    metalness: 0.82
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    roughness: 0.10,
    metalness: 0.16,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.65, 4.95, 0.9, 32), frameMat);
  base.position.y = 0.45;
  base.receiveShadow = true;
  grp.add(base);

  const lowerDado = new THREE.Mesh(new THREE.CylinderGeometry(4.45, 4.55, 0.65, 32), claddingMat);
  lowerDado.position.y = 1.15;
  lowerDado.castShadow = true;
  lowerDado.receiveShadow = true;
  grp.add(lowerDado);

  const rearWall = new THREE.Mesh(
    new THREE.CylinderGeometry(4.36, 4.36, 3.65, 24, 1, false, Math.PI * 0.48, Math.PI * 1.04),
    claddingMat
  );
  rearWall.position.y = 3.15;
  rearWall.castShadow = true;
  rearWall.receiveShadow = true;
  grp.add(rearWall);

  const glassWall = new THREE.Mesh(
    new THREE.CylinderGeometry(4.26, 4.26, 3.55, 24, 1, true, -Math.PI * 0.48, Math.PI * 0.96),
    glassMat
  );
  glassWall.position.y = 3.10;
  grp.add(glassWall);

  for (let i = 0; i < 6; i++) {
    const ang = -Math.PI * 0.48 + (i / 5) * (Math.PI * 0.96);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 3.65, 8), frameMat);
    post.position.set(Math.sin(ang) * 4.28, 3.12, Math.cos(ang) * 4.28);
    grp.add(post);
  }

  const fasciaRing = new THREE.Mesh(new THREE.CylinderGeometry(4.92, 4.78, 0.46, 32), frameMat);
  fasciaRing.position.y = 5.05;
  fasciaRing.castShadow = true;
  grp.add(fasciaRing);

  const roofTrim = new THREE.Mesh(new THREE.TorusGeometry(4.84, 0.10, 10, 40), claddingMat);
  roofTrim.rotation.x = Math.PI * 0.5;
  roofTrim.position.y = 4.86;
  grp.add(roofTrim);

  const slopedRoof = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 4.96, 0.96, 32), roofMat);
  slopedRoof.position.y = 5.74;
  slopedRoof.castShadow = true;
  slopedRoof.receiveShadow = true;
  grp.add(slopedRoof);

  const roofCrown = new THREE.Mesh(new THREE.CylinderGeometry(2.10, 2.22, 0.28, 24), frameMat);
  roofCrown.position.y = 6.32;
  grp.add(roofCrown);

  const ceilingLight = new THREE.Mesh(
    new THREE.CylinderGeometry(3.85, 3.85, 0.08, 24),
    new THREE.MeshBasicMaterial({ color: 0xdbf3ff })
  );
  ceilingLight.position.y = 4.78;
  grp.add(ceilingLight);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 1.45, 8), frameMat);
  mast.position.set(0.6, 7.12, -0.4);
  grp.add(mast);
  const beaconOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  beaconOrb.position.set(0.6, 7.88, -0.4);
  grp.add(beaconOrb);

  // Enclosed Architectural Coudé Optical Bridge Joining AO Wing Directly into OGS Tower
  const dxOgs = ANCHORS.OGS_DOME_POS.x - ANCHORS.AO_PAT_LAB_POS.x;
  const dzOgs = ANCHORS.OGS_DOME_POS.z - ANCHORS.AO_PAT_LAB_POS.z;
  const bridgeLen = Math.hypot(dxOgs, dzOgs);
  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(dxOgs * 0.5, 0.0, dzOgs * 0.5);
  bridgeGroup.rotation.y = Math.atan2(dxOgs, dzOgs);
  grp.add(bridgeGroup);

  const spanZ = Math.max(8.0, bridgeLen - 2.6);

  const bridgePlinth = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.90, spanZ), frameMat);
  bridgePlinth.position.y = 0.45;
  bridgePlinth.receiveShadow = true;
  bridgeGroup.add(bridgePlinth);

  const bridgeDado = new THREE.Mesh(new THREE.BoxGeometry(3.15, 0.95, spanZ), claddingMat);
  bridgeDado.position.y = 1.32;
  bridgeDado.castShadow = true;
  bridgeDado.receiveShadow = true;
  bridgeGroup.add(bridgeDado);

  const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(2.92, 2.38, spanZ - 0.2), glassMat);
  bridgeGlass.position.y = 2.98;
  bridgeGroup.add(bridgeGlass);

  const bridgeRoofFascia = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.46, spanZ + 0.4), frameMat);
  bridgeRoofFascia.position.y = 4.40;
  bridgeRoofFascia.castShadow = true;
  bridgeGroup.add(bridgeRoofFascia);

  const bridgeRoofCap = new THREE.Mesh(new THREE.BoxGeometry(2.70, 0.44, spanZ + 0.2), roofMat);
  bridgeRoofCap.position.y = 4.82;
  bridgeRoofCap.castShadow = true;
  bridgeRoofCap.receiveShadow = true;
  bridgeGroup.add(bridgeRoofCap);

  for (let r = -2; r <= 2; r++) {
    const zOff = (r / 2.2) * (spanZ * 0.45);
    const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.9, 0.18), frameMat);
    ribL.position.set(-1.52, 2.55, zOff);
    bridgeGroup.add(ribL);
    const ribR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.9, 0.18), frameMat);
    ribR.position.set(1.52, 2.55, zOff);
    bridgeGroup.add(ribR);
  }

  // Interior Precision Optical Bench: 19-Hex Deformable Mirror (DM-19) & PAT Mirrors
  const dmGroup = new THREE.Group();
  dmGroup.position.set(0.0, 2.72, -0.45);
  dmGroup.rotation.y = 0.22;
  grp.add(dmGroup);

  const dmBackplate = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 3.1, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.45, metalness: 0.75 })
  );
  dmBackplate.position.z = -0.3;
  dmGroup.add(dmBackplate);

  const hexGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.14, 6);
  hexGeo.rotateX(Math.PI * 0.5);
  const hexMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.72,
    roughness: 0.12,
    metalness: 0.85
  });

  const hexCoords = [
    [0, 0],
    [1, 0], [-1, 0], [0.5, 0.866], [-0.5, 0.866], [0.5, -0.866], [-0.5, -0.866],
    [2, 0], [-2, 0], [1.5, 0.866], [-1.5, 0.866], [1.5, -0.866], [-1.5, -0.866],
    [1, 1.732], [-1, 1.732], [0, 1.732], [1, -1.732], [-1, -1.732], [0, -1.732]
  ];
  const hexTiles = [];
  for (let i = 0; i < hexCoords.length; i++) {
    const tile = new THREE.Mesh(hexGeo, hexMat);
    tile.position.set(hexCoords[i][0] * 0.72, hexCoords[i][1] * 0.72, 0.02);
    dmGroup.add(tile);
    hexTiles.push({ mesh: tile, baseZ: 0.02, phase: i * 0.45 });
  }

  const mirrorMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.90
  });
  const mLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.12, 20), mirrorMat);
  mLeft.rotation.z = Math.PI * 0.5;
  mLeft.rotation.y = 0.35;
  mLeft.position.set(-2.15, 2.45, 1.12);
  grp.add(mLeft);

  const mRight = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.12, 20), mirrorMat);
  mRight.rotation.z = Math.PI * 0.5;
  mRight.rotation.y = -0.35;
  mRight.position.set(2.15, 2.45, 1.12);
  grp.add(mRight);

  const calBeamMat = new THREE.MeshBasicMaterial({
    color: 0xa5f3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const calBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.3, 8), calBeamMat);
  calBeam.rotation.z = Math.PI * 0.5;
  calBeam.position.set(0.0, 2.45, 1.12);
  grp.add(calBeam);

  const aoGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const aoGlow = new THREE.Sprite(aoGlowMat);
  aoGlow.position.set(0.0, 2.65, 0.55);
  aoGlow.scale.set(4.5, 4.5, 1.0);
  grp.add(aoGlow);

  return {
    grp,
    update(t, pow) {
      const p = clamp01(pow);
      hexMat.emissiveIntensity = 0.28 + p * 1.15;
      calBeamMat.opacity = p * 0.90;
      aoGlowMat.opacity = p * 0.65;
      for (let i = 0; i < hexTiles.length; i++) {
        const ht = hexTiles[i];
        ht.mesh.position.z = ht.baseZ + Math.sin(t * 4.5 + ht.phase) * 0.09 * p;
        ht.mesh.rotation.x = Math.cos(t * 3.2 + ht.phase) * 0.08 * p;
        ht.mesh.rotation.y = Math.sin(t * 2.8 + ht.phase) * 0.08 * p;
      }
    }
  };
}

function buildHeroOgsObservatory(hullMaps) {
  const stationGroup = new THREE.Group();
  stationGroup.position.copy(ANCHORS.TELEPORT_BASE);

  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(18.0, 18.8, 1.2, 40),
    new THREE.MeshStandardMaterial({
      map: hullMaps.map,
      color: 0x334155,
      roughness: 0.78,
      metalness: 0.25
    })
  );
  deck.position.y = -0.55;
  deck.receiveShadow = true;
  stationGroup.add(deck);

  const rail = new THREE.Mesh(
    new THREE.TorusGeometry(17.6, 0.14, 8, 56),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.75 })
  );
  rail.rotation.x = Math.PI * 0.5;
  rail.position.y = 0.95;
  stationGroup.add(rail);

  const bunker = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 2.8, 4.4),
    new THREE.MeshStandardMaterial({
      map: hullMaps.map,
      color: 0x1e293b,
      roughness: 0.55,
      metalness: 0.45
    })
  );
  bunker.position.set(-9.5, 1.4, 5.2);
  bunker.castShadow = true;
  bunker.receiveShadow = true;
  stationGroup.add(bunker);

  const bunkerWin = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.75, 4.5),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  bunkerWin.position.set(-9.5, 1.85, 5.2);
  stationGroup.add(bunkerWin);

  const ogsGroup = new THREE.Group();
  ogsGroup.position.set(
    ANCHORS.OGS_DOME_POS.x - ANCHORS.TELEPORT_BASE.x,
    0.0,
    ANCHORS.OGS_DOME_POS.z - ANCHORS.TELEPORT_BASE.z
  );
  stationGroup.add(ogsGroup);

  const fallbackDomeGroup = new THREE.Group();
  fallbackDomeGroup.userData.isFallback = true;
  const domeMat = new THREE.MeshStandardMaterial({
    map: hullMaps.map,
    color: 0xe2e8f0,
    roughness: 0.36,
    metalness: 0.25
  });
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.2, 5.2, 28), domeMat);
  tower.position.y = 2.6;
  fallbackDomeGroup.add(tower);

  const hemi = new THREE.Mesh(
    new THREE.SphereGeometry(4.85, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
    domeMat
  );
  hemi.position.y = 5.1;
  fallbackDomeGroup.add(hemi);
  ogsGroup.add(fallbackDomeGroup);

  const shockMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const shockRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.16, 10, 48), shockMat);
  shockRing.rotation.x = Math.PI * 0.5;
  shockRing.position.set(
    ANCHORS.OPT_EMITTER_POS.x - ANCHORS.TELEPORT_BASE.x,
    8.4,
    ANCHORS.OPT_EMITTER_POS.z - ANCHORS.TELEPORT_BASE.z
  );
  shockRing.scale.setScalar(0.0001);
  stationGroup.add(shockRing);

  return { stationGroup, ogsGroup, shockRing, shockMat };
}

function buildFallbackGatewaySat(goldFoilMaps, solarMaps) {
  const sat = new THREE.Group();
  sat.position.copy(ANCHORS.GATEWAY_SAT_POS);

  const fb = new THREE.Group();
  fb.userData.isFallback = true;

  const bus = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 4.4, 8),
    new THREE.MeshStandardMaterial({
      map: goldFoilMaps.map,
      color: 0xf5c451,
      roughness: 0.34,
      metalness: 0.85
    })
  );
  fb.add(bus);

  const dishMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.32,
    metalness: 0.65,
    side: THREE.DoubleSide
  });
  const dishGeo = new THREE.SphereGeometry(2.4, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.38);
  const dishL = new THREE.Mesh(dishGeo, dishMat);
  dishL.position.set(-3.4, -2.0, 0);
  dishL.rotation.x = Math.PI;
  fb.add(dishL);

  const dishR = new THREE.Mesh(dishGeo, dishMat);
  dishR.position.set(3.4, -2.0, 0);
  dishR.rotation.x = Math.PI;
  fb.add(dishR);

  const solarMat = new THREE.MeshStandardMaterial({
    map: solarMaps.map,
    color: 0x3b82f6,
    roughness: 0.25,
    metalness: 0.65,
    side: THREE.DoubleSide
  });
  const wingGeo = new THREE.BoxGeometry(9.5, 0.12, 2.6);
  const wingL = new THREE.Mesh(wingGeo, solarMat);
  wingL.position.set(-7.6, 0.4, 0);
  fb.add(wingL);

  const wingR = new THREE.Mesh(wingGeo, solarMat);
  wingR.position.set(7.6, 0.4, 0);
  fb.add(wingR);

  sat.add(fb);
  return { sat };
}

function buildFallbackDataCenter(hullMaps, solarMaps) {
  const dcGroup = new THREE.Group();
  dcGroup.position.copy(ANCHORS.DATA_CENTER_POS);

  const fb = new THREE.Group();
  fb.userData.isFallback = true;

  const modMat = new THREE.MeshStandardMaterial({
    map: hullMaps.map,
    color: 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.72
  });
  const coreMod = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 16.0, 18), modMat);
  coreMod.rotation.z = Math.PI * 0.5;
  fb.add(coreMod);

  const crossMod = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 11.0, 14), modMat);
  crossMod.position.set(3.0, 0, 0);
  fb.add(crossMod);

  const solarMat = new THREE.MeshStandardMaterial({
    map: solarMaps.map,
    color: 0x2563eb,
    roughness: 0.22,
    metalness: 0.70,
    side: THREE.DoubleSide
  });
  const wingGeo = new THREE.BoxGeometry(4.2, 22.0, 0.16);
  const wingL = new THREE.Mesh(wingGeo, solarMat);
  wingL.position.set(-6.5, 0, 0);
  fb.add(wingL);

  const wingR = new THREE.Mesh(wingGeo, solarMat);
  wingR.position.set(8.5, 0, 0);
  fb.add(wingR);

  dcGroup.add(fb);
  return { dcGroup };
}

function buildFallbackRelaySat(pos, goldFoilMaps, solarMaps) {
  const mesh = new THREE.Group();
  mesh.position.copy(pos);

  const fb = new THREE.Group();
  fb.userData.isFallback = true;

  const bus = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2.4, 2.8),
    new THREE.MeshStandardMaterial({
      map: goldFoilMaps.map,
      color: 0xfbbf24,
      roughness: 0.35,
      metalness: 0.82
    })
  );
  fb.add(bus);

  const wing = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.1, 2.2),
    new THREE.MeshStandardMaterial({
      map: solarMaps.map,
      color: 0x38bdf8,
      roughness: 0.25,
      metalness: 0.65
    })
  );
  fb.add(wing);

  mesh.add(fb);
  return { mesh };
}

// ============================================================================
// 6. PARALLEL-FETCH .GLB HYDRATOR (NASA CONSTELLATION + PC 8K EARTH, ZERO GALAXY/MOON)
// ============================================================================
async function tryAttachOptionalGlbAssets({
  ogsHost,
  gatewayHost,
  dataCenterHost,
  relayHosts = [],
  earthHost = null,
  earthCoreMesh = null,
  earthCloudShadowMesh = null,
  earthCloudMesh = null,
  orbitingHosts = [],
  isMobile = false,
  isDisposedFn = () => false,
  onModelAttached = null
}) {
  const cfg = typeof window !== 'undefined' ? window.__COERJ_GLB_ASSETS : null;
  if (!cfg || typeof cfg !== 'object') return;

  const loader = new GLTFLoader();
  let draco = null;
  try {
    draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(draco);
  } catch (_) {}

  const loadSingleGlb = (url) => {
    if (!url) return Promise.resolve(null);
    return new Promise((resolve) => {
      loader.load(
        url,
        (gltf) => resolve(gltf && gltf.scene ? gltf.scene : null),
        undefined,
        () => resolve(null)
      );
    });
  };

  const computeBusCenterFast = (rootObj) => {
    rootObj.updateMatrixWorld(true);
    let sumX = 0;
    let sumY = 0;
    let sumZ = 0;
    let totalWeight = 0;
    const tmpBox = new THREE.Box3();
    const tmpSize = new THREE.Vector3();
    const tmpCen = new THREE.Vector3();

    rootObj.traverse((node) => {
      if (!node.isMesh || !node.geometry) return;
      if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
      const bb = node.geometry.boundingBox;
      if (!bb || bb.isEmpty()) return;
      tmpBox.copy(bb).applyMatrix4(node.matrixWorld);
      tmpBox.getSize(tmpSize);
      tmpBox.getCenter(tmpCen);
      const vol = Math.max(0.0001, tmpSize.x * tmpSize.y * tmpSize.z);
      sumX += tmpCen.x * vol;
      sumY += tmpCen.y * vol;
      sumZ += tmpCen.z * vol;
      totalWeight += vol;
    });

    if (totalWeight > 0) {
      return new THREE.Vector3(sumX / totalWeight, sumY / totalWeight, sumZ / totalWeight);
    }
    return new THREE.Box3().setFromObject(rootObj).getCenter(new THREE.Vector3());
  };

  const attachLoadedScene = ({
    protoScene,
    needsClone = false,
    host,
    targetSpan = 16.0,
    rotOffsetX = 0.0,
    rotOffsetY = 0.0,
    rotOffsetZ = 0.0,
    snapBottom = false,
    centerOnBus = false,
    kind = 'spacecraft'
  }) => {
    if (!protoScene || !host || isDisposedFn()) return;

    const model = needsClone ? protoScene.clone(true) : protoScene;
    model.updateMatrixWorld(true);

    let planetHasOwnClouds = false;
    let planetHasValidSurface = false;
    let planetSurfaceBox = null;
    if (kind === 'planet') {
      const planetMeshes = [];
      let anyTexturedSurface = false;
      model.traverse((node) => {
        if (!node.isMesh || !node.material) return;
        const m0 = Array.isArray(node.material) ? node.material[0] : node.material;
        const nm = `${node.name || ''} ${(node.parent && node.parent.name) || ''}`.toLowerCase();
        const isAtmoName = /atmo|halo|glow|rim|sky|scatter|aura|fresnel|outer/.test(nm);
        const isCloudName = /cloud|weather|storm/.test(nm);
        const wasTransparent = Boolean(
          m0.transparent ||
            (typeof m0.opacity === 'number' && m0.opacity < 0.99) ||
            m0.alphaMap ||
            m0.blending === THREE.AdditiveBlending
        );
        const hasMap = Boolean(m0.map);
        const isBackOrAdditive =
          m0.side === THREE.BackSide || m0.blending === THREE.AdditiveBlending;

        if (!isAtmoName && !isCloudName && !wasTransparent && hasMap) {
          anyTexturedSurface = true;
        }
        planetMeshes.push({
          node,
          isAtmoName,
          isCloudName,
          wasTransparent,
          hasMap,
          isBackOrAdditive
        });
      });

      const surfaceBox = new THREE.Box3();
      const tmpBox = new THREE.Box3();
      for (let pi = 0; pi < planetMeshes.length; pi++) {
        const pm = planetMeshes[pi];
        const mats = Array.isArray(pm.node.material) ? pm.node.material : [pm.node.material];

        const hideAsAtmo =
          pm.isAtmoName ||
          pm.isBackOrAdditive ||
          (pm.wasTransparent && !pm.hasMap) ||
          (!pm.hasMap && anyTexturedSurface);

        if (hideAsAtmo) {
          pm.node.visible = false;
          continue;
        }

        pm.node.frustumCulled = false;
        if (pm.isCloudName || (pm.wasTransparent && pm.hasMap)) {
          planetHasOwnClouds = true;
          pm.node.renderOrder = 3;
          mats.forEach((m) => {
            m.fog = false;
            m.transparent = true;
            m.depthWrite = false;
            if (typeof m.opacity === 'number') m.opacity = Math.min(m.opacity, 0.85);
            if (m.map) m.map.anisotropy = 8;
            if (m.map && m.emissive !== undefined) {
              m.emissiveMap = m.map;
              m.emissive = new THREE.Color(0xf4f9ff);
              m.emissiveIntensity = 0.14;
            }
            m.needsUpdate = true;
          });
        } else {
          planetHasValidSurface = true;
          pm.node.renderOrder = 1;
          mats.forEach((m) => {
            m.fog = false;
            m.transparent = false;
            m.depthWrite = true;
            if (m.color) m.color.setHex(0xffffff);
            if (m.map) m.map.anisotropy = 8;
            if (m.map && m.emissive !== undefined) {
              m.emissiveMap = m.map;
              m.emissive = new THREE.Color(0xeaf4ff);
              m.emissiveIntensity = 0.16;
            }
            if (typeof m.roughness === 'number') m.roughness = Math.max(0.74, m.roughness);
            if (typeof m.metalness === 'number') m.metalness = Math.min(0.04, m.metalness);
            m.needsUpdate = true;
          });
          tmpBox.setFromObject(pm.node);
          if (!tmpBox.isEmpty()) surfaceBox.union(tmpBox);
        }
      }
      if (!surfaceBox.isEmpty()) planetSurfaceBox = surfaceBox;
    }

    const rawBox = planetSurfaceBox || new THREE.Box3().setFromObject(model);
    if (rawBox.isEmpty()) return;

    const rawSize = rawBox.getSize(new THREE.Vector3());
    const maxDim = Math.max(0.001, rawSize.x, rawSize.y, rawSize.z);
    const scaleFactor = targetSpan / maxDim;

    const anchorCenter = centerOnBus
      ? computeBusCenterFast(model)
      : rawBox.getCenter(new THREE.Vector3());

    const wrapper = new THREE.Group();
    model.scale.setScalar(scaleFactor);
    model.position.set(
      -anchorCenter.x * scaleFactor,
      snapBottom ? -rawBox.min.y * scaleFactor : -anchorCenter.y * scaleFactor,
      -anchorCenter.z * scaleFactor
    );

    model.traverse((node) => {
      if (!node.isMesh) return;
      if (kind === 'ogs') {
        node.castShadow = !isMobile;
        node.receiveShadow = !isMobile;
      } else {
        node.castShadow = false;
        node.receiveShadow = false;
      }
      if (kind === 'spacecraft' && node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m) => {
          m.envMapIntensity =
            typeof m.envMapIntensity === 'number' ? Math.min(m.envMapIntensity, 0.34) : 0.34;
        });
      }
    });

    wrapper.add(model);
    wrapper.rotation.set(rotOffsetX, rotOffsetY, rotOffsetZ);

    host.children.forEach((ch) => {
      if (ch.userData && ch.userData.isFallback) {
        ch.visible = false;
        ch.scale.setScalar(0.0001);
      }
    });

    if (kind === 'planet') {
      // CRITICAL FIX: Hide procedural earthCoreMesh once real 8K PC Earth attaches
      // so the procedural sphere can NEVER swallow or wash out the 8K continents!
      if (earthCoreMesh && planetHasValidSurface) {
        earthCoreMesh.visible = false;
        earthCoreMesh.scale.setScalar(0.0001);
      }
      if (planetHasOwnClouds) {
        if (earthCloudShadowMesh) {
          earthCloudShadowMesh.visible = false;
          earthCloudShadowMesh.scale.setScalar(0.0001);
        }
        if (earthCloudMesh) {
          earthCloudMesh.visible = false;
          earthCloudMesh.scale.setScalar(0.0001);
        }
      }
    }

    host.add(wrapper);
    if (typeof onModelAttached === 'function') {
      try {
        onModelAttached(wrapper);
      } catch (_) {}
    }
  };

  const uniqueUrls = new Map();
  const enqueueFetch = (url) => {
    if (!url || uniqueUrls.has(url)) return;
    uniqueUrls.set(url, loadSingleGlb(url));
  };

  enqueueFetch(cfg.ogs);
  enqueueFetch(cfg.gateway);
  enqueueFetch(cfg.dataCenter);
  if (!isMobile) enqueueFetch(cfg.earth);
  enqueueFetch(cfg.relay);
  if (Array.isArray(cfg.orbiting)) {
    cfg.orbiting.forEach((u) => enqueueFetch(u));
  }

  const orderedSpecs = [
    {
      url: cfg.ogs,
      needsClone: false,
      host: ogsHost,
      targetSpan: cfg.ogsSize || 13.5,
      rotOffsetY: typeof cfg.ogsRotY === 'number' ? cfg.ogsRotY : Math.PI - 0.35,
      snapBottom: true,
      kind: 'ogs'
    },
    {
      url: cfg.gateway,
      needsClone: false,
      host: gatewayHost,
      targetSpan: cfg.gatewaySize || 22.0,
      rotOffsetX: typeof cfg.gatewayRotX === 'number' ? cfg.gatewayRotX : Math.PI - 0.16,
      rotOffsetY: typeof cfg.gatewayRotY === 'number' ? cfg.gatewayRotY : 0.42,
      kind: 'spacecraft'
    },
    {
      url: cfg.dataCenter,
      needsClone: false,
      host: dataCenterHost,
      targetSpan: cfg.dataCenterSize || 42.0,
      rotOffsetY: 0.0,
      centerOnBus: true,
      kind: 'spacecraft'
    }
  ];

  if (!isMobile && cfg.earth) {
    orderedSpecs.push({
      url: cfg.earth,
      needsClone: false,
      host: earthHost,
      targetSpan: Math.max(770.0, cfg.earthSize || 0),
      rotOffsetY: -1.55,
      kind: 'planet'
    });
  }

  relayHosts.forEach((rh, idx) => {
    orderedSpecs.push({
      url: cfg.relay,
      needsClone: idx > 0,
      host: rh,
      targetSpan: cfg.relaySize || 16.5,
      rotOffsetY: idx === 0 ? 0.65 : -0.75,
      centerOnBus: true,
      kind: 'spacecraft'
    });
  });

  if (Array.isArray(cfg.orbiting) && cfg.orbiting.length > 0) {
    orbitingHosts.forEach((oh, idx) => {
      orderedSpecs.push({
        url: cfg.orbiting[idx % cfg.orbiting.length],
        needsClone: idx > 0,
        host: oh,
        targetSpan: cfg.orbitingSize || 11.5,
        rotOffsetY: idx * 1.2,
        centerOnBus: true,
        kind: 'spacecraft'
      });
    });
  }

  for (let i = 0; i < orderedSpecs.length; i++) {
    if (isDisposedFn()) break;
    const spec = orderedSpecs[i];
    if (!spec.url || !uniqueUrls.has(spec.url)) continue;
    try {
      const protoScene = await uniqueUrls.get(spec.url);
      if (isDisposedFn()) break;
      await yieldNextFrame();
      attachLoadedScene({ ...spec, protoScene });
      await yieldNextFrame();
    } catch (_) {}
  }

  uniqueUrls.clear();
  if (draco && typeof draco.dispose === 'function') {
    try {
      draco.dispose();
    } catch (_) {}
  }
}

// ============================================================================
// 7. MAIN SPACE DATA CENTER, HOLLYWOOD CLOUD-BREACH & IMAX EARTH FACTORY
// ============================================================================
export function createSpaceDataCenter({
  scene,
  camera = null,
  glowTex,
  state,
  onModelAttached = null
}) {
  void state;
  let disposed = false;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const beamSheathTex = createLaserBeamSheathTex();
  const flareTex = createAnamorphicApertureFlareTex();
  const sdoSunTex = createSdoSolarPhotosphereTex();
  const coronaHaloTex = createSolarCoronaHaloTex();
  const laserGlareTex = createLaserOcularGlareTex();
  const hexBokehTex = createHexApertureBokehTex();
  const chromaRingTex = createChromaticHaloRingTex();
  const starburstTex = createStarburstFlareTex();
  const goldFoilMaps = createKaptonMliGoldMaps();
  const solarMaps = createSolarCellMaps();
  const hullMaps = createAerospaceHullMaps();
  const earthMaps = createImaxEarthMaps(isMobile);
  const cumulusTex = createVolumetricCumulusTex(isMobile ? 256 : 384);
  const cloudBillowTex = createCloudWallBillowTex();

  const groundGroup = new THREE.Group();
  groundGroup.visible = true;
  scene.add(groundGroup);

  const spaceGroup = new THREE.Group();
  spaceGroup.visible = false;
  spaceGroup.scale.setScalar(0.0001);
  scene.add(spaceGroup);

  // --------------------------------------------------------------------------
  // 7A. GROUND SEGMENT: MEDICAL HUB, UNIFIED OGS + ROOFED AO/PAT WING & FIBER
  // --------------------------------------------------------------------------
  const userHub = buildMedicalUserHub(hullMaps);
  groundGroup.add(userHub.grp);

  const heroOgs = buildHeroOgsObservatory(hullMaps);
  groundGroup.add(heroOgs.stationGroup);

  const aoLab = buildAdaptiveOpticsLab(hullMaps, glowTex);
  groundGroup.add(aoLab.grp);

  const outerFiberCurve = new THREE.CatmullRomCurve3([
    ANCHORS.USER_HUB_POS.clone().add(new THREE.Vector3(2.8, 1.4, -2.0)),
    new THREE.Vector3(-25.0, 9.2, 152.0),
    new THREE.Vector3(-12.0, 12.2, 141.5),
    new THREE.Vector3(-2.5, 13.6, 139.8)
  ]);
  const deckFiberCurve = new THREE.CatmullRomCurve3([
    ANCHORS.AO_PAT_LAB_POS.clone().add(new THREE.Vector3(-2.4, 2.35, -1.0)),
    new THREE.Vector3(3.4, 16.85, 123.6),
    ANCHORS.OGS_DOME_POS.clone().add(new THREE.Vector3(3.6, 2.35, 0.8))
  ]);

  const fiberMat = new THREE.MeshBasicMaterial({
    color: 0xbef2ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const outerFiberMesh = new THREE.Mesh(
    new THREE.TubeGeometry(outerFiberCurve, 32, 0.24, 8, false),
    fiberMat
  );
  const deckFiberMesh = new THREE.Mesh(
    new THREE.TubeGeometry(deckFiberCurve, 20, 0.16, 8, false),
    fiberMat
  );
  groundGroup.add(outerFiberMesh);
  groundGroup.add(deckFiberMesh);

  const fiberPackets = [];
  const pktCount = isMobile ? 6 : 10;
  for (let i = 0; i < pktCount; i++) {
    const pMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xe0f8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(pMat);
    const isDeck = i >= pktCount - 3;
    sp.scale.setScalar(isDeck ? 1.05 : 1.45);
    groundGroup.add(sp);
    fiberPackets.push({ sp, mat: pMat, phase: i / pktCount, isDeck });
  }

  // --------------------------------------------------------------------------
  // 7B. ORBITAL SEGMENT: IMAX 70mm 770m PHOTOREALISTIC EARTH + SILKY RAYLEIGH + SUN
  // --------------------------------------------------------------------------
  const uOrbitalSunDir = uniform(ORBITAL_SUN_DIR.clone());
  const uCloudVis = uniform(0.0);

  const earthGroup = new THREE.Group();
  earthGroup.position.set(0.0, -276.0, 4.0);
  earthGroup.visible = false;
  earthGroup.scale.setScalar(0.0001);
  spaceGroup.add(earthGroup);

  // Tilt Earth to present Asia, Thailand/SEA, India, Arabia & Europe/Africa
  // right across the sunlit orbital horizon (NOT empty mid-Pacific!)
  const earthTiltPivot = new THREE.Group();
  earthTiltPivot.rotation.set(0.78, 0.45, 0.16);
  earthGroup.add(earthTiltPivot);

  const earthRadius = 385.0;
  const earthSegW = isMobile ? 56 : 72;
  const earthSegH = isMobile ? 36 : 48;

  const earthMatBundle = createTslImaxEarthMaterial({
    albedoTex: earthMaps.albedoTex,
    dataTex: earthMaps.dataTex,
    uSunDir: uOrbitalSunDir
  });
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, earthSegW, earthSegH),
    earthMatBundle.mat
  );
  earthMesh.renderOrder = 1;
  earthMesh.frustumCulled = false;
  earthTiltPivot.add(earthMesh);

  const earthCloudShadowMat = new THREE.MeshBasicMaterial({
    map: earthMaps.cloudTex,
    color: 0x020612,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    fog: false
  });
  const earthCloudShadowMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.003, isMobile ? 44 : 56, isMobile ? 28 : 36),
    earthCloudShadowMat
  );
  earthCloudShadowMesh.renderOrder = 2;
  earthCloudShadowMesh.frustumCulled = false;
  earthTiltPivot.add(earthCloudShadowMesh);

  const earthCloudBundle = createTslImaxCloudMaterial({
    cloudTex: earthMaps.cloudTex,
    uSunDir: uOrbitalSunDir,
    uVis: uCloudVis
  });
  const earthCloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.007, isMobile ? 48 : 64, isMobile ? 32 : 40),
    earthCloudBundle.mat
  );
  earthCloudMesh.renderOrder = 3;
  earthCloudMesh.frustumCulled = false;
  earthTiltPivot.add(earthCloudMesh);

  const rayleighLimb = buildImaxRayleighLimb(earthRadius, uOrbitalSunDir, isMobile);
  earthGroup.add(rayleighLimb.group);

  const cloudScatterMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const cloudScatterSprite = new THREE.Sprite(cloudScatterMat);
  cloudScatterSprite.position.set(12.0, earthRadius * 0.996, 36.0);
  cloudScatterSprite.scale.set(104.0, 52.0, 1.0);
  earthGroup.add(cloudScatterSprite);

  const realEarthGlbHost = new THREE.Group();
  earthTiltPivot.add(realEarthGlbHost);

  const astroSun = buildFastAstrophysicalSun({
    radius: 10.2,
    sdoTex: sdoSunTex,
    coronaTex: coronaHaloTex,
    laserGlareTex,
    hexBokehTex,
    chromaRingTex,
    starburstTex,
    isMobile
  });
  astroSun.sunGroup.position.set(175.0, 96.0, -148.0);
  spaceGroup.add(astroSun.sunGroup);
  spaceGroup.add(astroSun.flareRig);

  const tdrsGlintMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const tdrsGlintSprite = new THREE.Sprite(tdrsGlintMat);
  tdrsGlintSprite.position.copy(ANCHORS.GATEWAY_SAT_POS).add(new THREE.Vector3(0.0, -2.1, 0.8));
  tdrsGlintSprite.scale.set(9.0, 2.4, 1.0);
  spaceGroup.add(tdrsGlintSprite);

  const dcPortGlintMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const dcPortGlintSprite = new THREE.Sprite(dcPortGlintMat);
  dcPortGlintSprite.position.copy(ANCHORS.DATA_CENTER_RX_PORT);
  dcPortGlintSprite.scale.set(9.0, 2.4, 1.0);
  spaceGroup.add(dcPortGlintSprite);

  const dcDorsalGlintMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0x34d399,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const dcDorsalGlintSprite = new THREE.Sprite(dcDorsalGlintMat);
  dcDorsalGlintSprite.position.copy(ANCHORS.DATA_CENTER_DORSAL_PORT);
  dcDorsalGlintSprite.scale.set(8.5, 2.2, 1.0);
  spaceGroup.add(dcDorsalGlintSprite);

  // --------------------------------------------------------------------------
  // 7C. CLEAN DEEP-SPACE PINPOINT STARFIELD (ZERO GALAXY / ZERO MOON)
  // --------------------------------------------------------------------------
  const starCount = isMobile ? 600 : 1200;
  const starGeo = new THREE.PlaneGeometry(0.88, 0.88);
  const starMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const starInst = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starInst.frustumCulled = false;
  starInst.renderOrder = -30;
  const starDummy = new THREE.Object3D();
  const starCol = new THREE.Color();
  for (let i = 0; i < starCount; i++) {
    const th = spaceHash2D(i, 1.7) * Math.PI * 2.0;
    const ph = Math.acos(2.0 * spaceHash2D(i, 4.3) - 1.0);
    const rad = 480.0 + spaceHash2D(i, 8.9) * 360.0;
    starDummy.position.set(
      Math.sin(ph) * Math.cos(th) * rad,
      Math.cos(ph) * rad + 150.0,
      Math.sin(ph) * Math.sin(th) * rad
    );
    starDummy.lookAt(0, 155, 115);
    starDummy.scale.setScalar(0.32 + Math.pow(spaceHash2D(i, 6.2), 2.3) * 1.65);
    starDummy.updateMatrix();
    starInst.setMatrixAt(i, starDummy.matrix);

    const tintR = spaceHash2D(i, 9.7);
    if (tintR < 0.30) starCol.setRGB(0.76, 0.88, 1.0);
    else if (tintR < 0.78) starCol.setRGB(0.96, 0.98, 1.0);
    else starCol.setRGB(1.0, 0.91, 0.78);
    starInst.setColorAt(i, starCol);
  }
  starInst.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  starInst.instanceMatrix.needsUpdate = true;
  if (starInst.instanceColor) starInst.instanceColor.needsUpdate = true;
  spaceGroup.add(starInst);

  // --------------------------------------------------------------------------
  // 7D. NASA SPACECRAFT CONSTELLATION, CLOUD-BREACH & HIGH-ENERGY LASERS
  // --------------------------------------------------------------------------
  const gatewaySat = buildFallbackGatewaySat(goldFoilMaps, solarMaps);
  spaceGroup.add(gatewaySat.sat);

  const orbitalDataCenter = buildFallbackDataCenter(hullMaps, solarMaps);
  spaceGroup.add(orbitalDataCenter.dcGroup);

  const relayNodes = [
    buildFallbackRelaySat(ANCHORS.RELAY_1_POS, goldFoilMaps, solarMaps),
    buildFallbackRelaySat(ANCHORS.RELAY_2_POS, goldFoilMaps, solarMaps)
  ];
  relayNodes.forEach((rn) => spaceGroup.add(rn.mesh));

  const orbitingSats = [];
  const orbitRingSpecs = [
    { radius: 414.0, speed: 0.034, phase: 0.25, tiltX: 0.22, tiltZ: 0.14 },
    { radius: 424.0, speed: -0.029, phase: 1.85, tiltX: -0.18, tiltZ: 0.26 }
  ];
  for (let oi = 0; oi < orbitRingSpecs.length; oi++) {
    const spec = orbitRingSpecs[oi];
    const ringPivot = new THREE.Group();
    ringPivot.rotation.set(spec.tiltX, 0.0, spec.tiltZ);
    earthGroup.add(ringPivot);

    const satNode = buildFallbackRelaySat(
      new THREE.Vector3(0, spec.radius, 0),
      goldFoilMaps,
      solarMaps
    ).mesh;
    ringPivot.add(satNode);
    orbitingSats.push({ satNode, radius: spec.radius, speed: spec.speed, phase: spec.phase });
  }

  const patBeaconBeam = createLaserLinkBeam({
    startPos: ANCHORS.OPT_EMITTER_POS.clone().add(new THREE.Vector3(1.15, 0.0, 0.4)),
    endPos: ANCHORS.GATEWAY_SAT_POS.clone().add(new THREE.Vector3(1.4, -1.8, 0.4)),
    coreRadius: 0.045,
    glowRadius: 0.15,
    coreHex: 0xecfdf5,
    glowHex: 0x10b981,
    speedSign: 1.0,
    packetCount: isMobile ? 2 : 3,
    packetScaleMul: 1.9,
    flareScaleMul: 8.5,
    beamSheathTex,
    glowTex,
    flareTex
  });
  groundGroup.add(patBeaconBeam.group);

  const uplinkEndPos = ANCHORS.GATEWAY_SAT_POS.clone().add(new THREE.Vector3(0.0, -2.0, 0.0));
  const uplinkBeam = buildHighEnergyUplinkLaser({
    startPos: ANCHORS.OPT_EMITTER_POS,
    endPos: uplinkEndPos,
    beamSheathTex,
    glowTex,
    flareTex,
    isMobile
  });
  groundGroup.add(uplinkBeam.group);

  const cloudBreachSystem = buildHollywoodCloudBreachSystem({
    startPos: ANCHORS.OPT_EMITTER_POS,
    endPos: uplinkEndPos,
    cumulusTex,
    billowTex: cloudBillowTex,
    glowTex,
    flareTex,
    isMobile
  });
  groundGroup.add(cloudBreachSystem.root);

  const oislBeams = [
    // 1. Gateway TDRS -> Space Data Center RX Port (High-Energy Cyan-White Laser)
    buildHighEnergyUplinkLaser({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.DATA_CENTER_RX_PORT,
      beamSheathTex,
      glowTex,
      flareTex,
      isMobile,
      coreRadiusTop: 0.13,
      coreRadiusBot: 0.14,
      sheathRadiusTop: 0.46,
      sheathRadiusBot: 0.52,
      collarCount: isMobile ? 2 : 3,
      packetCount: isMobile ? 2 : 4,
      collarRadius: 0.62,
      collarTube: 0.036,
      flareScale: 0.78,
      speedMul: 1.05,
      includeAirCone: false
    }),
    // 2. Space Data Center Dorsal Port -> Relay 1 (High-Energy Emerald-Cyan Laser)
    buildHighEnergyUplinkLaser({
      startPos: ANCHORS.DATA_CENTER_DORSAL_PORT,
      endPos: ANCHORS.RELAY_1_POS,
      beamSheathTex,
      glowTex,
      flareTex,
      isMobile,
      coreRadiusTop: 0.11,
      coreRadiusBot: 0.13,
      sheathRadiusTop: 0.38,
      sheathRadiusBot: 0.46,
      coreTintHex: 0xa7f3d0,
      sheathTintHex: 0x10b981,
      sheathHiHex: 0x6ee7b7,
      collarHexA: 0xecfdf5,
      collarHexB: 0x2dd4bf,
      flareStartHex: 0x6ee7b7,
      flareEndHex: 0x2dd4bf,
      collarCount: isMobile ? 2 : 3,
      packetCount: isMobile ? 2 : 3,
      collarRadius: 0.52,
      collarTube: 0.030,
      flareScale: 0.72,
      speedMul: 0.95,
      includeAirCone: false
    }),
    // 3. Space Data Center Aft Port -> Relay 2 (High-Energy Cyan-White Laser)
    buildHighEnergyUplinkLaser({
      startPos: ANCHORS.DATA_CENTER_AFT_PORT,
      endPos: ANCHORS.RELAY_2_POS,
      beamSheathTex,
      glowTex,
      flareTex,
      isMobile,
      coreRadiusTop: 0.11,
      coreRadiusBot: 0.13,
      sheathRadiusTop: 0.38,
      sheathRadiusBot: 0.46,
      collarCount: isMobile ? 2 : 3,
      packetCount: isMobile ? 2 : 3,
      collarRadius: 0.52,
      collarTube: 0.030,
      flareScale: 0.72,
      speedMul: 0.92,
      includeAirCone: false
    }),
    // 4. Gateway TDRS -> Relay 1 (Sleek High-Energy Inter-Satellite Relay)
    buildHighEnergyUplinkLaser({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.RELAY_1_POS,
      beamSheathTex,
      glowTex,
      flareTex,
      isMobile,
      coreRadiusTop: 0.08,
      coreRadiusBot: 0.09,
      sheathRadiusTop: 0.28,
      sheathRadiusBot: 0.32,
      collarCount: 0,
      packetCount: 2,
      flareScale: 0.60,
      speedMul: 0.85,
      includeAirCone: false
    })
  ];
  oislBeams.forEach((b) => spaceGroup.add(b.group));

  // 5. Space Data Center Turret -> Earth / Diamond Heart (EXACT SAME High-Energy
  //    Laser System as Uplink, locked 1:1 collinear with cameraDirector GRAZING_BEAM_START!)
  const returnEndPt = new THREE.Vector3().lerpVectors(
    ANCHORS.DATA_CENTER_TURRET,
    ANCHORS.DIAMOND_ANCHOR,
    0.42
  );
  const returnBeam = buildHighEnergyUplinkLaser({
    startPos: ANCHORS.DATA_CENTER_TURRET,
    endPos: returnEndPt,
    beamSheathTex,
    glowTex,
    flareTex,
    isMobile,
    coreRadiusTop: 0.16,
    coreRadiusBot: 0.21,
    sheathRadiusTop: 0.56,
    sheathRadiusBot: 0.86,
    collarCount: isMobile ? 3 : 5,
    packetCount: isMobile ? 4 : 6,
    collarRadius: 0.86,
    collarTube: 0.048,
    flareScale: 0.94,
    speedMul: 1.08,
    includeAirCone: false
  });
  spaceGroup.add(returnBeam.group);

  tryAttachOptionalGlbAssets({
    ogsHost: heroOgs.ogsGroup,
    gatewayHost: gatewaySat.sat,
    dataCenterHost: orbitalDataCenter.dcGroup,
    relayHosts: relayNodes.map((rn) => rn.mesh),
    earthHost: realEarthGlbHost,
    earthCoreMesh: earthMesh,
    earthCloudShadowMesh,
    earthCloudMesh,
    orbitingHosts: orbitingSats.map((os) => os.satNode),
    isMobile,
    isDisposedFn: () => disposed,
    onModelAttached
  });

  const tmpFiberPos = new THREE.Vector3();
  const tmpCamForward = new THREE.Vector3();
  const tmpEarthWorldPos = new THREE.Vector3();
  const constellationFocusPos = new THREE.Vector3(10.0, 158.0, 116.0);
  let currentSunGlare = 0.0;

  // --------------------------------------------------------------------------
  // 7E. PUBLIC LIFECYCLE CONTROLLERS (100% COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function updateIdle({ dt, t, cameraPos, chargeProgress }) {
    void dt;
    void cameraPos;
    groundGroup.visible = true;
    spaceGroup.visible = false;
    groundGroup.scale.setScalar(1.0);
    spaceGroup.scale.setScalar(0.0001);
    currentSunGlare = 0.0;
    tdrsGlintMat.opacity = 0.0;
    dcPortGlintMat.opacity = 0.0;
    dcDorsalGlintMat.opacity = 0.0;
    cloudScatterMat.opacity = 0.0;
    uCloudVis.value = 0.0;
    earthCloudShadowMat.opacity = 0.0;
    fiberMat.opacity = 0.0;
    outerFiberMesh.visible = false;
    deckFiberMesh.visible = false;
    aoLab.update(t || 0.0, clamp01(chargeProgress || 0.0) * 0.5);
    patBeaconBeam.update(t || 0.0, 0.0);
    uplinkBeam.update(t || 0.0, 0.0, 0.0);
    cloudBreachSystem.update({
      t: t || 0.0,
      camY: 26.0,
      uplinkPow: 0.0,
      cloudBreach: 0.0,
      spaceFade: 0.55
    });
  }

  function updateLaunch({
    dt,
    t,
    cameraPos,
    dronePos,
    droneQuat,
    velDir,
    clampRetract = 0.0,
    plungeProgress = 0.0,
    reentryHeat = 0.0,
    meteorTail = 0.0,
    sonicShock = 0.0,
    reentryBackdrop = 0.0,
    snowWindIntensity = 0.0,
    cloudBreach = 0.0,
    spaceFade = 1.0,
    fiberPower = 0.0,
    aoPatPower = 0.0,
    modPower = 0.0,
    beaconPower = 0.0,
    uplinkPower = 0.0,
    oislPower = 0.0,
    returnBeamPower = 0.0
  }) {
    void dt;
    void dronePos;
    void droneQuat;
    void velDir;
    void clampRetract;
    void plungeProgress;
    void reentryHeat;
    void meteorTail;
    void sonicShock;
    void reentryBackdrop;
    void snowWindIntensity;

    const sf = clamp01(spaceFade);
    const fPow = clamp01(fiberPower);
    const aoPow = clamp01(Math.max(aoPatPower, modPower));
    const bPow = clamp01(beaconPower);
    const uPow = clamp01(uplinkPower);
    const oPow = clamp01(oislPower);
    const retPow = clamp01(returnBeamPower);
    const brPow = clamp01(cloudBreach);
    const camY = cameraPos ? cameraPos.y : 25.0;

    const active = sf > 0.008;
    groundGroup.visible = active;
    spaceGroup.visible = active;
    groundGroup.scale.setScalar(active ? 1.0 : 0.0001);
    spaceGroup.scale.setScalar(active ? 1.0 : 0.0001);

    const fiberActive = fPow > 0.01;
    fiberMat.opacity = fPow * 0.90;
    outerFiberMesh.visible = fiberActive;
    deckFiberMesh.visible = fiberActive;
    outerFiberMesh.scale.setScalar(fiberActive ? 1.0 : 0.0001);
    deckFiberMesh.scale.setScalar(fiberActive ? 1.0 : 0.0001);
    for (let i = 0; i < fiberPackets.length; i++) {
      const fp = fiberPackets[i];
      fp.sp.visible = fiberActive;
      if (fiberActive) {
        const frac = (fp.phase + t * 0.42) % 1.0;
        (fp.isDeck ? deckFiberCurve : outerFiberCurve).getPointAt(frac, tmpFiberPos);
        fp.sp.position.copy(tmpFiberPos);
        fp.mat.opacity = fPow * Math.sin(frac * Math.PI) * 0.95;
      } else {
        fp.mat.opacity = 0.0;
      }
    }
    aoLab.update(t, aoPow);

    const shockPhase = clamp01((uPow - 0.05) / 0.85);
    if (shockPhase > 0.01 && shockPhase < 0.98 && camY < 80.0) {
      heroOgs.shockRing.visible = true;
      heroOgs.shockRing.scale.setScalar(0.8 + shockPhase * 6.5);
      heroOgs.shockMat.opacity = Math.sin(shockPhase * Math.PI) * 0.28;
    } else {
      heroOgs.shockRing.visible = false;
      heroOgs.shockRing.scale.setScalar(0.0001);
      heroOgs.shockMat.opacity = 0.0;
    }

    const earthVis = clamp01((camY - 98.0) / 26.0) * sf;
    const earthOn = earthVis > 0.008;
    earthGroup.visible = earthOn;
    earthGroup.scale.setScalar(earthOn ? 1.0 : 0.0001);
    earthGroup.position.y = -324.0 + earthVis * 48.0;

    uCloudVis.value = earthVis;
    if (!earthCloudBundle.isTsl) {
      earthCloudBundle.mat.opacity = earthVis * 0.86;
    }
    earthCloudShadowMat.opacity = earthVis * 0.26;
    rayleighLimb.setOpacity(earthVis);

    if (earthOn) {
      const rotY = 0.55 + t * 0.0052;
      earthMesh.rotation.y = rotY;
      earthCloudMesh.rotation.y = rotY + 0.015 + t * 0.0018;
      earthCloudShadowMesh.rotation.y = earthCloudMesh.rotation.y - 0.009;
      earthCloudShadowMesh.rotation.x = -0.005;
      if (realEarthGlbHost.children.length > 0) {
        realEarthGlbHost.rotation.y = t * 0.0052;
      }

      if (camera && typeof camera.getWorldDirection === 'function') {
        camera.getWorldDirection(tmpCamForward);
      } else if (cameraPos) {
        tmpCamForward.subVectors(constellationFocusPos, cameraPos).normalize();
      } else {
        tmpCamForward.set(0, 0, -1);
      }
      earthGroup.getWorldPosition(tmpEarthWorldPos);

      currentSunGlare = astroSun.update({
        t,
        vis: earthVis,
        cameraPos,
        camForward: tmpCamForward,
        earthCenter: tmpEarthWorldPos,
        earthRadius
      });

      const scatterPulse = 0.88 + 0.12 * Math.sin(t * 2.4);
      cloudScatterMat.opacity = clamp01(earthVis * retPow * 0.28 * scatterPulse);

      for (let oi = 0; oi < orbitingSats.length; oi++) {
        const os = orbitingSats[oi];
        const ang = os.phase + t * os.speed;
        os.satNode.position.set(Math.sin(ang) * os.radius, Math.cos(ang) * os.radius, 0.0);
        os.satNode.lookAt(0, 0, 0);
      }
    } else {
      currentSunGlare = 0.0;
      cloudScatterMat.opacity = 0.0;
      astroSun.update({
        t,
        vis: 0.0,
        cameraPos: null,
        camForward: null,
        earthCenter: null,
        earthRadius: 0
      });
    }

      astroSun.sunGroup.getWorldPosition(tmpSunWorldPos);
      let sunLookAlign = 0.35;
      if (cameraPos) {
        tmpCamToSun.subVectors(tmpSunWorldPos, cameraPos).normalize();
        tmpCamToStation.subVectors(constellationFocusPos, cameraPos).normalize();
        const rawDot = tmpCamToSun.dot(tmpCamToStation);
        sunLookAlign = clamp01((rawDot - 0.18) / 0.76);
      }

      currentSunGlare = earthVis * sunLookAlign;
      astroSun.update({ t, vis: earthVis, glareAlign: sunLookAlign });

      const scatterPulse = 0.88 + 0.12 * Math.sin(t * 2.4);
      cloudScatterMat.opacity = clamp01(earthVis * retPow * 0.28 * scatterPulse);

      for (let oi = 0; oi < orbitingSats.length; oi++) {
        const os = orbitingSats[oi];
        const ang = os.phase + t * os.speed;
        os.satNode.position.set(Math.sin(ang) * os.radius, Math.cos(ang) * os.radius, 0.0);
        os.satNode.lookAt(0, 0, 0);
      }
    } else {
      currentSunGlare = 0.0;
      cloudScatterMat.opacity = 0.0;
      astroSun.update({ t, vis: 0.0, glareAlign: 0.0 });
    }

    const glintPulse = 0.90 + 0.10 * Math.sin(t * 11.0);
    tdrsGlintMat.opacity = Math.max(uPow, oPow * 0.75) * sf * 0.78 * glintPulse;
    dcPortGlintMat.opacity = Math.max(oPow, retPow) * sf * 0.82 * glintPulse;
    dcDorsalGlintMat.opacity = oPow * sf * 0.80 * glintPulse;

    const starVis = clamp01((camY - 56.0) / 30.0) * sf;
    starInst.visible = starVis > 0.01;
    starInst.scale.setScalar(starVis > 0.01 ? 1.0 : 0.0001);
    starMat.opacity = starVis * 0.92;

    gatewaySat.sat.rotation.y = Math.sin(t * 0.25) * 0.04;
    orbitalDataCenter.dcGroup.rotation.z = Math.sin(t * 0.18) * 0.02;

    patBeaconBeam.update(t, bPow * sf);
    uplinkBeam.update(t, uPow * sf, brPow);
    cloudBreachSystem.update({
      t,
      camY,
      uplinkPow: uPow,
      cloudBreach: brPow,
      spaceFade: sf
    });
    for (let i = 0; i < oislBeams.length; i++) {
      oislBeams[i].update(t, oPow * sf, oPow * 0.25);
    }
    returnBeam.update(t, retPow * sf, clamp01(retPow * 0.72));
  }
    returnBeam.update(t, retPow * sf);
  }

  function updateCinema() {
    spaceGroup.visible = false;
    groundGroup.visible = false;
    spaceGroup.scale.setScalar(0.0001);
    groundGroup.scale.setScalar(0.0001);
    currentSunGlare = 0.0;
    tdrsGlintMat.opacity = 0.0;
    dcPortGlintMat.opacity = 0.0;
    dcDorsalGlintMat.opacity = 0.0;
    cloudScatterMat.opacity = 0.0;
    uCloudVis.value = 0.0;
    earthCloudShadowMat.opacity = 0.0;
  }

  function getSunGlare() {
    return currentSunGlare;
  }

  function dispose() {
    disposed = true;
    try {
      astroSun.dispose();
      rayleighLimb.dispose();
      cloudBreachSystem.dispose();
      [
        beamSheathTex,
        flareTex,
        sdoSunTex,
        coronaHaloTex,
        laserGlareTex,
        hexBokehTex,
        chromaRingTex,
        starburstTex,
        cumulusTex,
        cloudBillowTex,
        goldFoilMaps.map,
        solarMaps.map,
        hullMaps.map,
        earthMaps.albedoTex,
        earthMaps.dataTex,
        earthMaps.cloudTex
      ].forEach((tx) => {
        if (tx && typeof tx.dispose === 'function') tx.dispose();
      });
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
    spaceGroup,
    groundGroup,
    getSunGlare,
    updateIdle,
    updateLaunch,
    updateCinema,
    dispose
  };
}
