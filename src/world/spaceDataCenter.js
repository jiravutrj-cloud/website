/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6B — 100% Complete Full File)
 * Build   : BUILD 19:99 (NASA ISS Photorealistic TSL Earth 8K Overhaul)
 * Features: 1. Custom WebGPU TSL NASA ISS Photorealistic Shader applied DIRECTLY
 *              onto earth_8k.glb's 8K albedo & cloud maps:
 *                • Elevated orbital daylight sun (eliminates muddy dark grey cast!)
 *                • Vibrant sapphire Blue Marble oceans + live Ocean Sun-Glint
 *                • Sunlit crisp snow-white cyclone clouds (zero dirty grey smoke!)
 *                • True Night-Side City Lights only (kills weird daylight coast glow!)
 *                • Surface Rayleigh aerial perspective melting into 2-Layer Horizon
 *           2. Earth GLB Spherical & Texture Integrity Guard (rejects Blender cubes)
 *           3. Wave-1 Priority GLB Hydration (OGS + TDRS + Gateway-Core first)
 *           4. Enhanced 3D Aerospace AO/PAT Lab + Nadir TDRS Dishes
 *           5. Unified High-Energy 1,550 nm Optical Laser & Volumetric Cloud-Breach
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
  texture,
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

// Elevated ISS Orbital Daylight Sun Vector: illuminates Earth's top curvature vividly
// with vibrant sapphire oceans, sunlit white clouds & dramatic sunset terminator on the far limb
const ORBITAL_SUN_DIR = new THREE.Vector3(0.46, 0.82, -0.34).normalize();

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

function createOpticalBenchTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#1b2432';
  ctx.fillRect(0, 0, s, s);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
  ctx.lineWidth = 1;
  for (let y = 0; y < s; y += 3) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(s, y);
    ctx.stroke();
  }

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
// 3. NASA ISS 70mm PHOTOREALISTIC EARTH SHADERS (BOTH 8K GLB & FALLBACK)
//    + 2-LAYER SILKY RAYLEIGH HORIZON ATMOSPHERE + SDO SUN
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

        const vegR = 30 + detailNoise * 36;
        const vegG = 78 + detailNoise * 46;
        const vegB = 34 + detailNoise * 22;

        const desR = 204 + detailNoise * 38;
        const desG = 166 + detailNoise * 32;
        const desB = 112 + detailNoise * 24;

        let lR = vegR * (1.0 - desertBelt) + desR * desertBelt;
        let lG = vegG * (1.0 - desertBelt) + desG * desertBelt;
        let lB = vegB * (1.0 - desertBelt) + desB * desertBelt;

        lR = lR * (1.0 - polarSnow) + 242 * polarSnow;
        lG = lG * (1.0 - polarSnow) + 247 * polarSnow;
        lB = lB * (1.0 - polarSnow) + 252 * polarSnow;

        const oR = 6 + shallowShelf * 22;
        const oG = 32 + shallowShelf * 94;
        const oB = 92 + shallowShelf * 84;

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
        r = 6 + shallowShelf * 24 + oceanVar * 8;
        g = 32 + shallowShelf * 96 + oceanVar * 26;
        b = 92 + shallowShelf * 84 + oceanVar * 38;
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

      const cloudAlpha = clamp01((cldVal - 0.50) / 0.34);
      cD[idx] = 252;
      cD[idx + 1] = 254;
      cD[idx + 2] = 255;
      cD[idx + 3] = Math.round(Math.pow(cloudAlpha, 1.08) * 246);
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

/**
 * NASA ISS 70mm TSL Surface Shader for Procedural Fallback Earth
 */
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
    const dayFactor = smoothstep(-0.16, 0.24, ndl);
    const diffuse = pow(max(float(0.0001), ndl), float(0.84)).mul(stepSafeDay(ndl));

    const twilight = exp(ndl.mul(ndl).mul(-22.0));
    const twilightCol = vec3(0.95, 0.44, 0.14).mul(twilight).mul(0.22);

    const specPow = pow(max(float(0.0001), dot(N, H)), float(64.0));
    const sunGlint = vec3(1.0, 0.96, 0.88).mul(specPow).mul(oceanMask).mul(dayFactor).mul(0.36);

    const ndv = clamp(dot(N, V), 0.0, 1.0);
    const limbBlue = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.2));
    const atmoVeil = mix(vec3(0.08, 0.42, 0.96), vec3(0.52, 0.86, 1.0), limbBlue)
      .mul(limbBlue)
      .mul(float(0.18).add(dayFactor.mul(0.66)));

    const nightMask = float(1.0).sub(smoothstep(-0.22, 0.06, ndl));
    const cityGlow = vec3(1.0, 0.78, 0.42).mul(cityMask).mul(nightMask).mul(1.25);

    const litSurface = alb
      .mul(float(0.16).add(diffuse.mul(1.24)))
      .add(twilightCol)
      .add(sunGlint)
      .add(atmoVeil)
      .add(cityGlow);

    const mat = new THREE.MeshBasicNodeMaterial({ fog: false });
    mat.colorNode = litSurface;
    return { mat, isTsl: true };
  } catch (_) {
    const mat = new THREE.MeshStandardMaterial({
      map: albedoTex,
      emissiveMap: albedoTex,
      emissive: new THREE.Color(0x9ec5e8),
      emissiveIntensity: 0.34,
      roughness: 0.65,
      metalness: 0.04,
      fog: false
    });
    return { mat, isTsl: false };
  }
}

function stepSafeDay(ndlNode) {
  return smoothstep(-0.10, 0.08, ndlNode);
}

/**
 * NASA ISS 70mm TSL Photorealistic Shader applied DIRECTLY onto `earth_8k.glb`!
 *   • Fixes dark muddy grey-olive look caused by grazing 0.27 sun angle
 *   • Boosts sapphire Blue Marble ocean richness + realistic Ocean Sun-Glint
 *   • Restricts Night City Lights strictly to dark terminator side (kills daylight coast outline!)
 *   • Adds smooth Rayleigh surface aerial perspective melting seamlessly into the outer horizon
 */
function createTslGlbEarthSurfaceMaterial({ mapTex, nightTex = null, uSunDir }) {
  try {
    const pUv = uv();
    const rawAlb = texture(mapTex, pUv).rgb;
    const luma = dot(rawAlb, vec3(0.2126, 0.7152, 0.0722));

    // Vibrant NASA Blue Marble filmic saturation & sapphire ocean enrichment
    const satAlb = max(vec3(0.0), mix(vec3(luma), rawAlb, float(1.36)));
    const blueDominance = rawAlb.b.sub(max(rawAlb.r, rawAlb.g.mul(0.90)));
    const darkWater = float(1.0).sub(smoothstep(0.12, 0.34, luma));
    const oceanScore = clamp(
      smoothstep(-0.015, 0.095, blueDominance).mul(0.85).add(darkWater.mul(0.45)),
      0.0,
      1.0
    );

    const richOcean = satAlb
      .mul(vec3(0.68, 0.96, 1.44))
      .add(vec3(0.008, 0.046, 0.135));
    const crispLand = satAlb.mul(vec3(1.10, 1.06, 0.96));
    const gradedAlb = mix(crispLand, richOcean, oceanScore);

    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const H = normalize(L.add(V));

    const ndl = dot(N, L);
    const dayFactor = smoothstep(-0.16, 0.24, ndl);
    const diffuse = pow(max(float(0.0001), max(float(0.0), ndl)), float(0.82)).mul(
      smoothstep(-0.10, 0.08, ndl)
    );

    // Subtle golden-amber orbital twilight band along the terminator
    const twilight = exp(ndl.mul(ndl).mul(-20.0));
    const twilightCol = vec3(0.95, 0.42, 0.12).mul(twilight).mul(0.20);

    // Realistic sunlight sparkle gliding strictly over ocean waters
    const specPow = pow(max(float(0.0001), dot(N, H)), float(52.0));
    const sunGlint = vec3(1.0, 0.96, 0.88).mul(specPow).mul(oceanScore).mul(dayFactor).mul(0.38);

    // Surface Rayleigh aerial perspective haze (melts Earth curvature smoothly into outer limb!)
    const ndv = clamp(dot(N, V), 0.0, 1.0);
    const limb = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.2));
    const atmoVeil = mix(vec3(0.08, 0.42, 0.96), vec3(0.54, 0.88, 1.0), limb)
      .mul(limb)
      .mul(float(0.18).add(dayFactor.mul(0.72)));

    let finalCol = gradedAlb
      .mul(float(0.15).add(diffuse.mul(1.26)))
      .add(twilightCol)
      .add(sunGlint)
      .add(atmoVeil);

    // If GLB had a separate night city-lights texture, show it ONLY on the true night side!
    if (nightTex && nightTex !== mapTex) {
      const nightMask = float(1.0).sub(smoothstep(-0.20, 0.04, ndl));
      const nightSample = texture(nightTex, pUv).rgb;
      finalCol = finalCol.add(nightSample.mul(vec3(1.0, 0.80, 0.48)).mul(nightMask).mul(0.95));
    }

    const mat = new THREE.MeshBasicNodeMaterial({ fog: false });
    mat.colorNode = finalCol;
    return { mat, isTsl: true };
  } catch (_) {
    const mat = new THREE.MeshStandardMaterial({
      map: mapTex,
      emissiveMap: mapTex,
      emissive: new THREE.Color(0x6da6e8),
      emissiveIntensity: 0.48,
      roughness: 0.62,
      metalness: 0.04,
      fog: false
    });
    return { mat, isTsl: false };
  }
}

/**
 * NASA ISS 70mm Sunlit Cumulus Cloud Layer Shader (used for BOTH GLB 8K clouds & fallback clouds)
 * Renders crisp snow-white backlit cumulus cyclones instead of dirty dark grey smoke!
 */
function createTslImaxCloudMaterial({ cloudTex, uSunDir, uVis }) {
  try {
    const pUv = uv();
    const cld = texture(cloudTex, pUv);
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);

    const ndl = dot(N, L);
    const dayLit = float(0.24).add(smoothstep(-0.18, 0.36, ndl).mul(0.96));
    const twilight = exp(ndl.mul(ndl).mul(-20.0));
    const ndv = clamp(dot(N, V), 0.0, 1.0);
    const limbBlueTint = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.4)).mul(0.32);

    const cloudCol = mix(vec3(0.90, 0.95, 1.0), vec3(1.0, 0.995, 0.985), dayLit)
      .mul(dayLit)
      .add(vec3(0.30, 0.68, 1.0).mul(limbBlueTint).mul(dayLit))
      .add(vec3(0.98, 0.56, 0.24).mul(twilight).mul(0.26));

    // Crisp alpha curve eliminates grey smog haze while keeping bright swirling cloud arms!
    const cleanAlpha = smoothstep(0.06, 0.72, cld.a);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      fog: false
    });
    mat.colorNode = cloudCol;
    mat.opacityNode = cleanAlpha.mul(uVis).mul(0.92);
    return { mat, isTsl: true };
  } catch (_) {
    const mat = new THREE.MeshBasicMaterial({
      map: cloudTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    return { mat, isTsl: false };
  }
}

/**
 * 2-Layer Silky NASA ISS Rayleigh Horizon Atmosphere:
 *   • Inner Shell (1.012x): Razor-crisp bright azure-cyan atmospheric horizon arc
 *   • Outer Shell (1.044x): Ultra-soft deep-cobalt upper-stratosphere scatter fading smoothly to 0
 */
function buildImaxRayleighLimb(earthRadius, uSunDir, isMobile = false) {
  const group = new THREE.Group();
  const uVis = uniform(0.0);

  let innerMat;
  let outerMat;
  let isTsl = false;
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const sunDay = float(0.30).add(smoothstep(-0.22, 0.42, dot(N, L)).mul(0.70));

    // Inner bright azure-cyan horizon ring
    const innerRim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(4.2));
    const innerOuterFade = smoothstep(0.0, 0.22, ndv);
    const innerBand = innerRim.mul(innerOuterFade).mul(sunDay);

    innerMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    innerMat.colorNode = mix(vec3(0.08, 0.48, 1.0), vec3(0.62, 0.90, 1.0), innerRim).mul(1.18);
    innerMat.opacityNode = clamp(innerBand.mul(uVis).mul(1.38), 0.0, 0.72);

    // Outer dreamy deep-cobalt upper Rayleigh halo fading seamlessly into black space
    const outerGlow = pow(max(float(0.0001), ndv), float(2.85))
      .mul(smoothstep(0.0, 0.38, ndv))
      .mul(sunDay);

    outerMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    outerMat.colorNode = vec3(0.04, 0.28, 0.88).mul(1.12);
    outerMat.opacityNode = clamp(outerGlow.mul(uVis).mul(0.52), 0.0, 0.42);
    isTsl = true;
  } catch (_) {
    innerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    outerMat = new THREE.MeshBasicMaterial({
      color: 0x1d4ed8,
      transparent: true,
      opacity: 0.0,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }

  const segW = isMobile ? 48 : 64;
  const segH = isMobile ? 32 : 44;

  const innerMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.012, segW, segH),
    innerMat
  );
  innerMesh.renderOrder = 4;
  innerMesh.frustumCulled = false;
  group.add(innerMesh);

  const outerMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.044, segW, segH),
    outerMat
  );
  outerMesh.renderOrder = 3;
  outerMesh.frustumCulled = false;
  group.add(outerMesh);

  return {
    group,
    setOpacity(vis) {
      const v = clamp01(vis);
      uVis.value = v;
      if (!isTsl) {
        innerMat.opacity = v * 0.16;
        outerMat.opacity = v * 0.08;
      }
    },
    dispose() {
      innerMesh.geometry.dispose();
      outerMesh.geometry.dispose();
      innerMat.dispose();
      outerMat.dispose();
    }
  };
}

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
    update({ t, cameraPos, uplinkPower, cloudBreach, deckVis }) {
      const vis = clamp01(deckVis);
      const active = vis > 0.008;
      root.visible = active;
      root.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) return;

      const br = clamp01(cloudBreach);
      const beamEnergy = clamp01(uplinkPower);
      const camY = cameraPos ? cameraPos.y : 25.0;

      uTime.value = t;
      uBreach.value = br;
      uBeamEnergy.value = beamEnergy;
      uDeckVis.value = vis;

      for (let i = 0; i < layerFallbackMats.length; i++) {
        layerFallbackMats[i].mat.opacity =
          vis * layerFallbackMats[i].dens * 0.48 * (1.0 - br * 0.28);
      }

      for (let s = 0; s < shockRings.length; s++) {
        const sr = shockRings[s];
        const localP = clamp01((br - sr.lag) / Math.max(0.15, 1.0 - sr.lag));
        const expandEase = 1.0 - Math.pow(1.0 - localP, 2.4);
        const radUv = 0.035 + expandEase * 0.44;
        const ringAlpha = Math.sin(localP * Math.PI) * vis * beamEnergy * (s === 0 ? 0.90 : 0.66);
        sr.uRingRad.value = radUv;
        sr.uRingAlpha.value = ringAlpha;
        if (!sr.isTsl) {
          sr.mat.opacity = ringAlpha * 0.55;
          sr.mesh.scale.setScalar(0.18 + expandEase * 1.15);
        }
      }

      const ringRadiusBase = 7.5 + br * 23.0;
      for (let b = 0; b < wallBillows.length; b++) {
        const wb = wallBillows[b];
        const a = wb.ang + br * 0.45 * wb.swirlDir + t * 0.06 * wb.swirlDir;
        const rad = ringRadiusBase + wb.radBias * (0.65 + br * 0.65);
        const curlLift = br * 5.0 * (wb.baseY >= 0 ? 1.0 : -0.45);
        wb.sp.position.set(Math.cos(a) * rad, wb.baseY + curlLift, Math.sin(a) * rad);
        const scGrow = 1.0 + br * 0.58;
        wb.sp.scale.set(wb.baseSz * 1.45 * scGrow, wb.baseSz * 0.85 * scGrow, 1.0);
        const distY = Math.abs(camY - (breachCenter.y + wb.baseY));
        const nearFade = clamp01((distY - 1.8) / 6.5);
        wb.mat.opacity = vis * (0.24 + br * 0.52) * (0.45 + 0.55 * nearFade);
      }

      const flashBell = Math.sin(br * Math.PI);
      const shimmer = 0.90 + 0.10 * Math.sin(t * 19.0);
      breachGlowMat.opacity = vis * beamEnergy * (0.24 + flashBell * 0.54) * shimmer;
      breachGlowSprite.scale.set(28.0 + br * 26.0, 18.0 + br * 14.0, 1.0);
      breachFlareMat.opacity = vis * beamEnergy * flashBell * 0.68 * shimmer;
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

// ============================================================================
// 5. AEROSPACE 3D GROUND STATION (OGS + AO/PAT LAB) & FALLBACK NASA SPACECRAFT
// ============================================================================
function buildFallbackOgsObservatory(hullTex) {
  const grp = new THREE.Group();

  const concreteMat = new THREE.MeshStandardMaterial({
    map: hullTex,
    color: 0xd4dde8,
    roughness: 0.62,
    metalness: 0.18
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.78
  });

  // Cylindrical reinforced concrete drum base
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.7, 5.2, 24), concreteMat);
  drum.position.y = 2.6;
  grp.add(drum);

  // Exterior walkway collar
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.4, 0.36, 28), concreteMat);
  collar.position.y = 5.2;
  grp.add(collar);

  // Observatory rotating dome shell with open telescope slit facing -X / camera
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(4.35, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52),
    concreteMat
  );
  dome.position.y = 5.35;
  grp.add(dome);

  // Telescope shutter arch ribs & optical barrel pointing up toward TDRS
  const arch = new THREE.Mesh(new THREE.BoxGeometry(1.75, 4.4, 4.8), darkMetalMat);
  arch.position.set(0.0, 7.6, 0.0);
  grp.add(arch);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 3.6, 18), darkMetalMat);
  barrel.position.set(0.0, 8.0, 0.0);
  barrel.rotation.z = 0.075;
  grp.add(barrel);

  return grp;
}

/**
 * 3D Aerospace PBR Adaptive Optics & Pointing-Acquisition-Tracking (AO/PAT) Lab
 * connected seamlessly to the OGS Observatory via an enclosed Coudé Optical Bridge.
 */
function buildAerospaceAoPatLab({ benchTex, mirrorTex, hullTex, glowTex }) {
  const labGroup = new THREE.Group();

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.34,
    metalness: 0.84
  });
  const anodizedMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.42,
    metalness: 0.72
  });
  const hullMat = new THREE.MeshStandardMaterial({
    map: hullTex,
    color: 0xcbd5e1,
    roughness: 0.45,
    metalness: 0.42
  });
  const benchMat = new THREE.MeshStandardMaterial({
    map: benchTex,
    color: 0xdbeafe,
    roughness: 0.38,
    metalness: 0.68
  });
  const glassWallMat = new THREE.MeshPhysicalMaterial({
    color: 0xbfe3ff,
    roughness: 0.08,
    metalness: 0.08,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    side: THREE.DoubleSide
  });

  // Circular foundation deck & structural perimeter columns
  const baseSlab = new THREE.Mesh(new THREE.CylinderGeometry(4.85, 5.05, 0.48, 32), hullMat);
  baseSlab.position.y = 0.24;
  labGroup.add(baseSlab);

  const glassWall = new THREE.Mesh(
    new THREE.CylinderGeometry(4.65, 4.65, 3.85, 32, 1, true),
    glassWallMat
  );
  glassWall.position.y = 2.40;
  labGroup.add(glassWall);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2.0 + Math.PI / 8.0;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 3.92, 10), anodizedMat);
    col.position.set(Math.cos(a) * 4.68, 2.40, Math.sin(a) * 4.68);
    labGroup.add(col);
  }

  // Sloped alpine snow-shedding conical roof + top beacon mast
  const roofEave = new THREE.Mesh(new THREE.CylinderGeometry(5.15, 5.20, 0.26, 32), anodizedMat);
  roofEave.position.y = 4.38;
  labGroup.add(roofEave);

  const roofCone = new THREE.Mesh(new THREE.ConeGeometry(5.15, 1.55, 32), hullMat);
  roofCone.position.y = 5.25;
  labGroup.add(roofCone);

  const roofCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 0.42, 12), titaniumMat);
  roofCap.position.y = 6.08;
  labGroup.add(roofCap);

  // Enclosed Coudé Optical Bridge connecting AO/PAT Lab -> OGS Observatory Drum
  const bridgeDir = new THREE.Vector3()
    .subVectors(ANCHORS.OGS_DOME_POS, ANCHORS.AO_PAT_LAB_POS);
  const bridgeDist = bridgeDir.length();
  const bridgeMidLocal = bridgeDir.clone().multiplyScalar(0.5);
  const bridgeYaw = Math.atan2(bridgeDir.x, bridgeDir.z);

  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.set(bridgeMidLocal.x, 1.85, bridgeMidLocal.z);
  bridgeGroup.rotation.y = bridgeYaw;
  const bridgeLen = Math.max(3.5, bridgeDist - 6.6);

  const bridgeFloor = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.24, bridgeLen), hullMat);
  bridgeFloor.position.y = -1.25;
  bridgeGroup.add(bridgeFloor);

  const bridgeRoof = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.24, bridgeLen), hullMat);
  bridgeRoof.position.y = 1.25;
  bridgeGroup.add(bridgeRoof);

  const bridgeGlass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.28, bridgeLen), glassWallMat);
  bridgeGroup.add(bridgeGlass);
  labGroup.add(bridgeGroup);

  // Precision M6 Optical Bench with Pneumatic Vibration-Isolation Legs
  const benchTop = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.24, 3.2), benchMat);
  benchTop.position.set(0.0, 1.48, 0.0);
  labGroup.add(benchTop);

  const legOffsets = [
    [-2.3, -1.15],
    [2.3, -1.15],
    [-2.3, 1.15],
    [2.3, 1.15]
  ];
  for (let l = 0; l < legOffsets.length; l++) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 1.04, 12), titaniumMat);
    leg.position.set(legOffsets[l][0], 0.92, legOffsets[l][1]);
    labGroup.add(leg);
  }

  // 19-Segment Hexagonal Adaptive-Optics Deformable Mirror on Titanium Piezo Actuators
  const dmFrame = new THREE.Group();
  dmFrame.position.set(0.0, 2.66, -0.78);
  labGroup.add(dmFrame);

  const backplate = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.48, 0.24, 24), anodizedMat);
  backplate.rotation.x = Math.PI * 0.5;
  backplate.position.z = -0.26;
  dmFrame.add(backplate);

  const dmStand = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.18, 0.34), titaniumMat);
  dmStand.position.set(0.0, -0.58, -0.26);
  dmFrame.add(dmStand);

  const hexMirrorMat = new THREE.MeshStandardMaterial({
    map: mirrorTex,
    color: 0xd8ecff,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.28,
    roughness: 0.08,
    metalness: 0.94
  });
  const hexGeo = new THREE.CylinderGeometry(0.275, 0.275, 0.08, 6);
  hexGeo.rotateX(Math.PI * 0.5);
  hexGeo.rotateZ(Math.PI / 6.0);

  const piezoGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.26, 8);
  piezoGeo.rotateX(Math.PI * 0.5);

  const hexSegments = [];
  const hexR = 0.295;
  const hexCoords = [[0, 0]];
  for (let ring = 1; ring <= 2; ring++) {
    for (let q = -ring; q <= ring; q++) {
      for (let r = -ring; r <= ring; r++) {
        const s = -q - r;
        if (Math.max(Math.abs(q), Math.abs(r), Math.abs(s)) === ring) {
          hexCoords.push([q, r]);
        }
      }
    }
  }

  for (let h = 0; h < hexCoords.length; h++) {
    const [q, r] = hexCoords[h];
    const hx = hexR * Math.sqrt(3.0) * (q + r * 0.5);
    const hy = hexR * 1.5 * r;

    const piezo = new THREE.Mesh(piezoGeo, titaniumMat);
    piezo.position.set(hx, hy, -0.10);
    dmFrame.add(piezo);

    const seg = new THREE.Mesh(hexGeo, hexMirrorMat);
    seg.position.set(hx, hy, 0.04);
    dmFrame.add(seg);
    hexSegments.push({ mesh: seg, baseZ: 0.04, phase: h * 0.68 });
  }

  // Left & Right 2-Axis Precision PAT Gimbal Mirrors
  const buildPatGimbal = (xPos, yawRad) => {
    const g = new THREE.Group();
    g.position.set(xPos, 2.38, 0.62);
    g.rotation.y = yawRad;

    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.88, 12), titaniumMat);
    pedestal.position.y = -0.44;
    g.add(pedestal);

    const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.06, 10, 24, Math.PI), anodizedMat);
    yoke.rotation.z = Math.PI;
    g.add(yoke);

    const mirrorHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.58, 0.14, 24), titaniumMat);
    mirrorHousing.rotation.x = Math.PI * 0.5;
    g.add(mirrorHousing);

    const mirrorFace = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.04, 24), hexMirrorMat);
    mirrorFace.rotation.x = Math.PI * 0.5;
    mirrorFace.position.z = 0.07;
    g.add(mirrorFace);

    return { group: g, mirrorHousing };
  };

  const patLeft = buildPatGimbal(-1.95, 0.62);
  const patRight = buildPatGimbal(1.95, -0.62);
  labGroup.add(patLeft.group);
  labGroup.add(patRight.group);

  // Internal Bench Laser Paths (Right PAT -> DM Center -> Left PAT -> Coudé Bridge)
  const benchBeamMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const makeSegBeam = (a, b) => {
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, len, 10), benchBeamMat);
    m.position.addVectors(a, b).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    labGroup.add(m);
    return m;
  };
  const pR = new THREE.Vector3(1.95, 2.38, 0.62);
  const pC = new THREE.Vector3(0.0, 2.66, -0.72);
  const pL = new THREE.Vector3(-1.95, 2.38, 0.62);
  const pOut = bridgeDir.clone().setY(0).normalize().multiplyScalar(bridgeDist - 1.5);
  pOut.y = 2.38;
  makeSegBeam(pR, pC);
  makeSegBeam(pC, pL);
  makeSegBeam(pL, pOut);

  // Crisp Focal Glow at Deformable Mirror Center + Interior Lab Illumination
  const dmFocusMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const dmFocus = new THREE.Sprite(dmFocusMat);
  dmFocus.position.copy(pC).add(new THREE.Vector3(0, 0, 0.14));
  dmFocus.scale.set(1.65, 1.65, 1.0);
  labGroup.add(dmFocus);

  const labInteriorLight = new THREE.PointLight(0x93c5fd, 3.2, 16.0, 1.5);
  labInteriorLight.position.set(0.0, 3.7, 1.2);
  labGroup.add(labInteriorLight);

  return {
    labGroup,
    update(t, aoPow) {
      const p = clamp01(aoPow);
      benchBeamMat.opacity = p * (0.72 + 0.18 * Math.sin(t * 18.0));
      dmFocusMat.opacity = p * (0.75 + 0.20 * Math.sin(t * 22.0));
      hexMirrorMat.emissiveIntensity = 0.22 + p * 0.45;
      labInteriorLight.intensity = 2.6 + p * 2.4;

      if (p > 0.02) {
        for (let i = 0; i < hexSegments.length; i++) {
          const hs = hexSegments[i];
          hs.mesh.position.z = hs.baseZ + Math.sin(t * 9.5 + hs.phase) * 0.026 * p;
        }
        patLeft.group.rotation.y = 0.62 + Math.sin(t * 3.2) * 0.05 * p;
        patRight.group.rotation.y = -0.62 + Math.cos(t * 3.2) * 0.05 * p;
      }
    }
  };
}

/**
 * Fallback TDRS Relay Gateway with NADIR (Earth-Facing Downward) Parabolic Dishes
 * and Feed Horn Tripods so dishes point DOWN toward the ground optical laser!
 */
function buildFallbackTdrsGateway({ mliTex, solarTex, hullTex }) {
  const grp = new THREE.Group();

  const busMat = new THREE.MeshStandardMaterial({
    map: mliTex,
    color: 0xf4c56c,
    roughness: 0.36,
    metalness: 0.78
  });
  const dishMat = new THREE.MeshStandardMaterial({
    map: hullTex,
    color: 0xdbe6f2,
    roughness: 0.42,
    metalness: 0.48,
    side: THREE.DoubleSide
  });
  const solarMat = new THREE.MeshStandardMaterial({
    map: solarTex,
    color: 0x3b82f6,
    roughness: 0.28,
    metalness: 0.62
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.48,
    metalness: 0.80
  });

  // Hexagonal spacecraft bus
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.95, 3.8, 6), busMat);
  grp.add(bus);

  // Nadir bottom optical laser receiver aperture
  const nadirPort = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.84, 0.46, 16), darkMat);
  nadirPort.position.y = -2.05;
  grp.add(nadirPort);

  // Two parabolic single-access dishes pointing DOWNWARD (Nadir) toward Earth!
  const buildNadirDish = (sideSign) => {
    const arm = new THREE.Group();
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.8, 8), darkMat);
    boom.rotation.z = Math.PI * 0.5;
    boom.position.set(sideSign * 2.6, -0.35, 0.0);
    arm.add(boom);

    const dishPivot = new THREE.Group();
    dishPivot.position.set(sideSign * 4.55, -0.65, 0.0);
    // Open concave face points DOWNWARD (-Y) and slightly inward toward Earth / OGS
    dishPivot.rotation.x = Math.PI;
    dishPivot.rotation.z = sideSign * 0.28;

    const dishBowl = new THREE.Mesh(
      new THREE.SphereGeometry(2.35, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.36),
      dishMat
    );
    dishPivot.add(dishBowl);

    // Feed horn & 3 tripod struts hanging inside the concave Nadir bowl
    const feedHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.62, 10), busMat);
    feedHorn.position.y = 1.65;
    dishPivot.add(feedHorn);

    for (let s = 0; s < 3; s++) {
      const ang = (s / 3) * Math.PI * 2.0;
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.85, 6), darkMat);
      strut.position.set(Math.cos(ang) * 0.72, 1.82, Math.sin(ang) * 0.72);
      strut.lookAt(0, 1.55, 0);
      strut.rotateX(Math.PI * 0.5);
      dishPivot.add(strut);
    }

    arm.add(dishPivot);
    return arm;
  };

  grp.add(buildNadirDish(-1));
  grp.add(buildNadirDish(1));

  // Dual vertical solar wings
  for (let s = -1; s <= 1; s += 2) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(2.1, 6.2, 0.08), solarMat);
    wing.position.set(0.0, s * 5.2, 0.0);
    grp.add(wing);
  }

  return grp;
}

function buildFallbackSpaceDataCenter({ mliTex, solarTex, hullTex }) {
  const grp = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    map: hullTex,
    color: 0xe2e8f0,
    roughness: 0.36,
    metalness: 0.66
  });
  const goldMat = new THREE.MeshStandardMaterial({
    map: mliTex,
    color: 0xf4c56c,
    roughness: 0.34,
    metalness: 0.80
  });
  const solarMat = new THREE.MeshStandardMaterial({
    map: solarTex,
    color: 0x2563eb,
    roughness: 0.26,
    metalness: 0.68
  });

  const core = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 16.5, 16), hullMat);
  core.rotation.z = Math.PI * 0.5;
  grp.add(core);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 4.4, 16), goldMat);
  hub.position.x = -3.8;
  hub.rotation.z = Math.PI * 0.5;
  grp.add(hub);

  for (let s = -1; s <= 1; s += 2) {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 18.0, 0.12), solarMat);
    wing.position.set(-2.2, s * 11.2, 0.0);
    grp.add(wing);
  }
  return grp;
}

function buildFallbackRelaySat({ mliTex, solarTex }) {
  const grp = new THREE.Group();
  const bus = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2.4, 2.8),
    new THREE.MeshStandardMaterial({
      map: mliTex,
      color: 0xf0be60,
      roughness: 0.36,
      metalness: 0.78
    })
  );
  grp.add(bus);

  const wing = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 2.2, 0.08),
    new THREE.MeshStandardMaterial({
      map: solarTex,
      color: 0x3b82f6,
      roughness: 0.30,
      metalness: 0.64
    })
  );
  wing.position.x = 4.2;
  grp.add(wing);
  return grp;
}

// ============================================================================
// 6. EARTH GLB CLOUD ALPHA CONVERTER & TEXTURE MOBILE-SAFETY DOWNSCALER
// ============================================================================
function convertBAndWCloudTexToAlpha(srcTex, maxDim = 2048) {
  try {
    const img = srcTex && srcTex.image;
    if (!img || !img.width || !img.height) return srcTex;
    const scale = Math.min(1.0, maxDim / Math.max(img.width, img.height));
    const w = Math.max(64, Math.round(img.width * scale));
    const h = Math.max(64, Math.round(img.height * scale));

    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, w, h);
    const id = ctx.getImageData(0, 0, w, h);
    const d = id.data;

    let hasTransparency = false;
    for (let i = 3; i < d.length; i += 64) {
      if (d[i] < 245) {
        hasTransparency = true;
        break;
      }
    }

    if (!hasTransparency) {
      for (let i = 0; i < d.length; i += 4) {
        const luma = d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114;
        const a = clamp01((luma - 22.0) / 195.0);
        d[i] = 252;
        d[i + 1] = 254;
        d[i + 2] = 255;
        d[i + 3] = Math.round(Math.pow(a, 1.05) * 255);
      }
      ctx.putImageData(id, 0, 0);
    }

    const outTex = new THREE.CanvasTexture(cv);
    outTex.colorSpace = THREE.SRGBColorSpace;
    outTex.wrapS = srcTex.wrapS || THREE.RepeatWrapping;
    outTex.wrapT = srcTex.wrapT || THREE.ClampToEdgeWrapping;
    outTex.flipY = srcTex.flipY;
    outTex.needsUpdate = true;
    return outTex;
  } catch (_) {
    return srcTex;
  }
}

function maybeDownscaleTexture(srcTex, maxDim = 2048) {
  try {
    const img = srcTex && srcTex.image;
    if (!img || !img.width || !img.height || Math.max(img.width, img.height) <= maxDim) {
      return srcTex;
    }
    const scale = maxDim / Math.max(img.width, img.height);
    const w = Math.max(64, Math.round(img.width * scale));
    const h = Math.max(64, Math.round(img.height * scale));
    const cv = document.createElement('canvas');
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    const out = new THREE.CanvasTexture(cv);
    out.colorSpace = srcTex.colorSpace || THREE.SRGBColorSpace;
    out.wrapS = srcTex.wrapS || THREE.RepeatWrapping;
    out.wrapT = srcTex.wrapT || THREE.ClampToEdgeWrapping;
    out.flipY = srcTex.flipY;
    out.anisotropy = 4;
    out.needsUpdate = true;
    return out;
  } catch (_) {
    return srcTex;
  }
}

function normalizeAndCenterGlbModel(rootObj, targetMaxDim, centerOnBus = false) {
  rootObj.updateMatrixWorld(true);
  const fullBox = new THREE.Box3().setFromObject(rootObj);
  if (fullBox.isEmpty()) return rootObj;

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  fullBox.getSize(size);
  fullBox.getCenter(center);

  if (centerOnBus) {
    // Center around main bus core rather than outstretched solar wings
    let bestMesh = null;
    let bestScore = -1;
    const mBox = new THREE.Box3();
    const mSz = new THREE.Vector3();
    rootObj.traverse((child) => {
      if (!child.isMesh || !child.geometry) return;
      mBox.setFromObject(child);
      if (mBox.isEmpty()) return;
      mBox.getSize(mSz);
      const minAx = Math.max(0.001, Math.min(mSz.x, mSz.y, mSz.z));
      const maxAx = Math.max(mSz.x, mSz.y, mSz.z);
      const compactness = minAx / maxAx;
      const volScore = (mSz.x * mSz.y * mSz.z) * (0.2 + compactness);
      if (volScore > bestScore) {
        bestScore = volScore;
        bestMesh = child;
      }
    });
    if (bestMesh) {
      mBox.setFromObject(bestMesh);
      mBox.getCenter(center);
    }
  }

  const maxAxis = Math.max(0.001, size.x, size.y, size.z);
  const sc = targetMaxDim / maxAxis;
  const wrapper = new THREE.Group();
  rootObj.position.sub(center);
  wrapper.add(rootObj);
  wrapper.scale.setScalar(sc);
  return wrapper;
}

// ============================================================================
// 7. MAIN SPACE DATA CENTER, OGS TELEPORT & NASA ISS EARTH 8K FACTORY
// ============================================================================
export function createSpaceDataCenter({
  scene,
  camera,
  glowTex,
  state,
  onModelAttached = null
}) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let isDisposed = false;
  let lastSunGlare = 0.0;

  const glbCfg = (typeof window !== 'undefined' && window.__COERJ_GLB_ASSETS) || {};
  const earthDiameter = Number(glbCfg.earthSize) || 770.0;
  const earthRadius = earthDiameter * 0.5;

  // Shared Procedural Textures
  const beamSheathTex = createLaserBeamSheathTex();
  const flareTex = createAnamorphicApertureFlareTex();
  const sdoSunTex = createSdoSolarPhotosphereTex();
  const coronaTex = createSolarCoronaHaloTex();
  const laserGlareTex = createLaserOcularGlareTex();
  const hexBokehTex = createHexApertureBokehTex();
  const chromaRingTex = createChromaticHaloRingTex();
  const starburstTex = createStarburstFlareTex();
  const benchTex = createOpticalBenchTex();
  const mirrorTex = createDielectricMirrorTex();
  const mliMaps = createKaptonMliGoldMaps();
  const solarMaps = createSolarCellMaps();
  const hullMaps = createAerospaceHullMaps();
  const cumulusTex = createVolumetricCumulusTex(isMobile ? 256 : 384);
  const billowTex = createCloudWallBillowTex();

  // ==========================================================================
  // PART A: GROUND HIMALAYAN OGS OBSERVATORY, AO/PAT LAB & FIBER BACKBONE
  // ==========================================================================
  const groundGroup = new THREE.Group();
  scene.add(groundGroup);

  // Main reinforced dark concrete observatory pad (y = 14.5)
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x162032,
    roughness: 0.78,
    metalness: 0.24
  });
  const mainPad = new THREE.Mesh(new THREE.CylinderGeometry(17.4, 18.2, 0.75, 48), padMat);
  mainPad.position.set(ANCHORS.TELEPORT_BASE.x, ANCHORS.TELEPORT_BASE.y - 0.36, ANCHORS.TELEPORT_BASE.z);
  mainPad.receiveShadow = true;
  groundGroup.add(mainPad);

  // Medical User Hub Terminal at (-42, 5.5, 166)
  const userHubGroup = new THREE.Group();
  userHubGroup.position.copy(ANCHORS.USER_HUB_POS);
  const hubBody = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 3.8, 5.4),
    new THREE.MeshStandardMaterial({
      map: hullMaps.map,
      color: 0xcbd5e1,
      roughness: 0.45,
      metalness: 0.38
    })
  );
  hubBody.position.y = 1.9;
  userHubGroup.add(hubBody);
  const hubBand = new THREE.Mesh(
    new THREE.BoxGeometry(7.0, 0.55, 5.6),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  hubBand.position.y = 2.6;
  userHubGroup.add(hubBand);
  groundGroup.add(userHubGroup);

  // Glowing 1,550 nm Optical Fiber Backbone Trench (User Hub -> AO/PAT Lab)
  const fiberCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(ANCHORS.USER_HUB_POS.x + 3.0, ANCHORS.USER_HUB_POS.y + 0.5, ANCHORS.USER_HUB_POS.z - 2.2),
    new THREE.Vector3(-24.0, 9.2, 150.0),
    new THREE.Vector3(-8.0, 12.6, 138.0),
    new THREE.Vector3(ANCHORS.AO_PAT_LAB_POS.x - 1.5, ANCHORS.AO_PAT_LAB_POS.y + 0.35, ANCHORS.AO_PAT_LAB_POS.z + 3.5)
  ]);
  const fiberTubeMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const fiberTube = new THREE.Mesh(new THREE.TubeGeometry(fiberCurve, 44, 0.22, 8, false), fiberTubeMat);
  groundGroup.add(fiberTube);

  const fiberPulses = [];
  for (let fp = 0; fp < 6; fp++) {
    const spMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xe0f8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(spMat);
    sp.scale.setScalar(1.45);
    groundGroup.add(sp);
    fiberPulses.push({ sp, mat: spMat, phase: fp / 6 });
  }

  // OGS Observatory Mount (Fallback swapped automatically when ogs-observatory.glb loads)
  const ogsAnchor = new THREE.Group();
  ogsAnchor.position.copy(ANCHORS.OGS_DOME_POS);
  groundGroup.add(ogsAnchor);
  const fallbackOgs = buildFallbackOgsObservatory(hullMaps.map);
  ogsAnchor.add(fallbackOgs);

  // 3D Aerospace PBR AO/PAT Lab connected to OGS via enclosed Coudé Optical Bridge
  const aoPatLab = buildAerospaceAoPatLab({
    benchTex,
    mirrorTex,
    hullTex: hullMaps.map,
    glowTex
  });
  aoPatLab.labGroup.position.copy(ANCHORS.AO_PAT_LAB_POS);
  groundGroup.add(aoPatLab.labGroup);

  // Beacon Acquisition Laser (downward guide from Gateway -> OGS) & High-Energy Uplink Laser
  const beaconBeam = buildHighEnergyUplinkLaser({
    startPos: ANCHORS.GATEWAY_SAT_POS,
    endPos: ANCHORS.OPT_EMITTER_POS,
    beamSheathTex,
    glowTex,
    flareTex,
    isMobile,
    coreRadiusTop: 0.06,
    coreRadiusBot: 0.09,
    sheathRadiusTop: 0.22,
    sheathRadiusBot: 0.34,
    coreTintHex: 0x6ee7b7,
    sheathTintHex: 0x10b981,
    sheathHiHex: 0xa7f3d0,
    collarHexA: 0xa7f3d0,
    collarHexB: 0x34d399,
    flareStartHex: 0x6ee7b7,
    flareEndHex: 0x34d399,
    collarCount: 0,
    packetCount: 3,
    flareScale: 0.55,
    speedMul: 0.85,
    includeAirCone: false
  });
  groundGroup.add(beaconBeam.group);

  const uplinkBeam = buildHighEnergyUplinkLaser({
    startPos: ANCHORS.OPT_EMITTER_POS,
    endPos: ANCHORS.GATEWAY_SAT_POS,
    beamSheathTex,
    glowTex,
    flareTex,
    isMobile,
    coreRadiusTop: 0.17,
    coreRadiusBot: 0.23,
    sheathRadiusTop: 0.64,
    sheathRadiusBot: 0.98,
    flareScale: 1.05,
    speedMul: 1.05,
    includeAirCone: true
  });
  groundGroup.add(uplinkBeam.group);

  // Hollywood Volumetric Cloud-Breach Deck pierced during Stage 3 Uplink
  const uplinkCloudBreach = buildHollywoodCloudBreachSystem({
    startPos: ANCHORS.OPT_EMITTER_POS,
    endPos: ANCHORS.GATEWAY_SAT_POS,
    cumulusTex,
    billowTex,
    glowTex,
    flareTex,
    isMobile
  });
  groundGroup.add(uplinkCloudBreach.root);

  // ==========================================================================
  // PART B: ORBITAL SPACE THEATER — NASA ISS EARTH 8K, SDO SUN & NASA FLEET
  //         (ZERO MOON • ZERO GALAXY — PURE IMAX 70mm EARTH & SPACECRAFT FOCUS)
  // ==========================================================================
  const spaceGroup = new THREE.Group();
  spaceGroup.visible = false;
  spaceGroup.scale.setScalar(0.0001);
  scene.add(spaceGroup);

  // Pinpoint Multi-Temperature Starfield (Single InstancedMesh Draw Call — StaticDrawUsage)
  const starCount = isMobile ? 420 : 900;
  const starGeo = new THREE.PlaneGeometry(1.15, 1.15);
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
  const starDummy = new THREE.Object3D();
  const starCol = new THREE.Color();
  const starPalette = [0xffffff, 0xdbeafe, 0xfff4d6, 0xbae6fd, 0xfde68a];
  for (let i = 0; i < starCount; i++) {
    const th = spaceHash2D(i, 1.7) * Math.PI * 2.0;
    const ph = Math.acos(2.0 * spaceHash2D(i, 4.3) - 1.0);
    const rad = 480.0 + spaceHash2D(i, 7.9) * 320.0;
    starDummy.position.set(
      Math.sin(ph) * Math.cos(th) * rad,
      160.0 + Math.cos(ph) * rad * 0.72,
      110.0 + Math.sin(ph) * Math.sin(th) * rad
    );
    starDummy.lookAt(0, 160, 110);
    starDummy.scale.setScalar(0.32 + Math.pow(spaceHash2D(i, 9.1), 2.0) * 1.45);
    starDummy.updateMatrix();
    starInst.setMatrixAt(i, starDummy.matrix);
    starCol.setHex(starPalette[i % starPalette.length]);
    starInst.setColorAt(i, starCol);
  }
  starInst.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  starInst.instanceMatrix.needsUpdate = true;
  if (starInst.instanceColor) starInst.instanceColor.needsUpdate = true;
  spaceGroup.add(starInst);

  // Earth Anchor positioned cleanly below the LEO orbit (y = 152..162)
  const earthCenterPos = new THREE.Vector3(6.0, 140.0 - earthRadius - 12.0, 86.0);
  const earthAnchor = new THREE.Group();
  earthAnchor.position.copy(earthCenterPos);
  spaceGroup.add(earthAnchor);

  const uEarthSunDir = uniform(ORBITAL_SUN_DIR.clone());
  const uCloudVis = uniform(0.0);

  // Tilt pivot so Southeast Asia / Thailand / Europe / Africa face the orbital camera
  const earthTiltPivot = new THREE.Group();
  earthTiltPivot.rotation.set(0.46, -1.85, -0.22);
  earthAnchor.add(earthTiltPivot);

  // Procedural IMAX Blue Marble Fallback Earth (shown instantly & kept if earth_8k.glb fails)
  const imaxEarthMaps = createImaxEarthMaps(isMobile);
  const earthSurfaceBundle = createTslImaxEarthMaterial({
    albedoTex: imaxEarthMaps.albedoTex,
    dataTex: imaxEarthMaps.dataTex,
    uSunDir: uEarthSunDir
  });
  const earthSegW = isMobile ? 48 : 64;
  const earthSegH = isMobile ? 32 : 44;
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, earthSegW, earthSegH),
    earthSurfaceBundle.mat
  );
  earthMesh.frustumCulled = false;
  earthTiltPivot.add(earthMesh);

  // Procedural 3D Sunlit Cumulus Cyclone Cloud Layer
  const earthCloudBundle = createTslImaxCloudMaterial({
    cloudTex: imaxEarthMaps.cloudTex,
    uSunDir: uEarthSunDir,
    uVis: uCloudVis
  });
  const earthCloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.006, earthSegW, earthSegH),
    earthCloudBundle.mat
  );
  earthCloudMesh.frustumCulled = false;
  earthCloudMesh.renderOrder = 2;
  earthTiltPivot.add(earthCloudMesh);

  // Holder for real `assets/earth_8k.glb` (upgraded with NASA ISS TSL Shaders upon load)
  const earthGlbHolder = new THREE.Group();
  earthTiltPivot.add(earthGlbHolder);
  let glbCloudMeshes = [];
  let hasValidGlbEarth = false;

  // 2-Layer Silky NASA Rayleigh Horizon Atmosphere wrapping Earth cleanly
  const rayleighLimb = buildImaxRayleighLimb(earthRadius, uEarthSunDir, isMobile);
  earthAnchor.add(rayleighLimb.group);

  // Astrophysical SDO Sun + 7-Element Dynamic Optical Lens Flare (positioned clear of Skip button)
  const sunRig = buildFastAstrophysicalSun({
    radius: 10.6,
    sdoTex: sdoSunTex,
    coronaTex,
    laserGlareTex,
    hexBokehTex,
    chromaRingTex,
    starburstTex,
    isMobile
  });
  sunRig.sunGroup.position.set(228.0, 206.0, -34.0);
  spaceGroup.add(sunRig.sunGroup);
  spaceGroup.add(sunRig.flareRig);

  // Orbital Spacecraft Anchors
  const gatewayAnchor = new THREE.Group();
  gatewayAnchor.position.copy(ANCHORS.GATEWAY_SAT_POS);
  spaceGroup.add(gatewayAnchor);
  const fallbackGateway = buildFallbackTdrsGateway({
    mliTex: mliMaps.map,
    solarTex: solarMaps.map,
    hullTex: hullMaps.map
  });
  gatewayAnchor.add(fallbackGateway);

  const dataCenterAnchor = new THREE.Group();
  dataCenterAnchor.position.copy(ANCHORS.DATA_CENTER_POS);
  spaceGroup.add(dataCenterAnchor);
  const fallbackDataCenter = buildFallbackSpaceDataCenter({
    mliTex: mliMaps.map,
    solarTex: solarMaps.map,
    hullTex: hullMaps.map
  });
  dataCenterAnchor.add(fallbackDataCenter);

  const relay1Anchor = new THREE.Group();
  relay1Anchor.position.copy(ANCHORS.RELAY_1_POS);
  spaceGroup.add(relay1Anchor);
  const fallbackRelay1 = buildFallbackRelaySat({
    mliTex: mliMaps.map,
    solarTex: solarMaps.map
  });
  relay1Anchor.add(fallbackRelay1);

  const relay2Anchor = new THREE.Group();
  relay2Anchor.position.copy(ANCHORS.RELAY_2_POS);
  spaceGroup.add(relay2Anchor);
  const fallbackRelay2 = buildFallbackRelaySat({
    mliTex: mliMaps.map,
    solarTex: solarMaps.map
  });
  relay2Anchor.add(fallbackRelay2);

  // 2 Orbiting Earth-Observation Satellites (GOES-R & Landsat 8)
  const orbitingSats = [];
  for (let os = 0; os < 2; os++) {
    const satWrap = new THREE.Group();
    const fb = buildFallbackRelaySat({ mliTex: mliMaps.map, solarTex: solarMaps.map });
    fb.scale.setScalar(0.68);
    satWrap.add(fb);
    spaceGroup.add(satWrap);
    orbitingSats.push({
      group: satWrap,
      fallback: fb,
      radius: 56.0 + os * 18.0,
      speed: os === 0 ? 0.14 : -0.11,
      yOff: os === 0 ? 16.0 : -8.0,
      phase: os * 3.1 + 0.8
    });
  }

  // Unified High-Energy Optical Inter-Satellite Links (OISL) & Data Center Return Laser
  const oislBeams = [
    // 1. TDRS Gateway -> Space Data Center RX Port (Cyan-White)
    buildHighEnergyUplinkLaser({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.DATA_CENTER_RX_PORT,
      beamSheathTex,
      glowTex,
      flareTex,
      isMobile,
      coreRadiusTop: 0.13,
      coreRadiusBot: 0.13,
      sheathRadiusTop: 0.44,
      sheathRadiusBot: 0.44,
      collarCount: isMobile ? 2 : 3,
      packetCount: isMobile ? 3 : 5,
      collarRadius: 0.62,
      collarTube: 0.036,
      flareScale: 0.78,
      speedMul: 1.15,
      includeAirCone: false
    }),
    // 2. Space Data Center Dorsal Port -> Relay 1 (Emerald-Green High-Energy Beam!)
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
      flareEndHex: 0x34d399,
      collarCount: isMobile ? 2 : 3,
      packetCount: isMobile ? 3 : 5,
      collarRadius: 0.58,
      collarTube: 0.034,
      flareScale: 0.72,
      speedMul: 1.05,
      includeAirCone: false
    }),
    // 3. Space Data Center Aft Port -> Relay 2 (Sapphire-Cyan)
    buildHighEnergyUplinkLaser({
      startPos: ANCHORS.DATA_CENTER_AFT_PORT,
      endPos: ANCHORS.RELAY_2_POS,
      beamSheathTex,
      glowTex,
      flareTex,
      isMobile,
      coreRadiusTop: 0.11,
      coreRadiusBot: 0.11,
      sheathRadiusTop: 0.38,
      sheathRadiusBot: 0.38,
      collarCount: isMobile ? 2 : 3,
      packetCount: isMobile ? 2 : 4,
      collarRadius: 0.54,
      collarTube: 0.032,
      flareScale: 0.68,
      speedMul: 1.0,
      includeAirCone: false
    }),
    // 4. TDRS Gateway -> Relay 1 Backup Mesh Link
    buildHighEnergyUplinkLaser({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.RELAY_1_POS,
      beamSheathTex,
      glowTex,
      flareTex,
      isMobile,
      coreRadiusTop: 0.08,
      coreRadiusBot: 0.08,
      sheathRadiusTop: 0.28,
      sheathRadiusBot: 0.28,
      collarCount: 0,
      packetCount: 3,
      flareScale: 0.52,
      speedMul: 0.92,
      includeAirCone: false
    })
  ];
  oislBeams.forEach((b) => spaceGroup.add(b.group));

  // Space Data Center High-Energy Return Laser (identical power & design to Stage 3 Uplink!)
  const returnBeam = buildHighEnergyUplinkLaser({
    startPos: ANCHORS.DATA_CENTER_TURRET,
    endPos: ANCHORS.DIAMOND_ANCHOR,
    beamSheathTex,
    glowTex,
    flareTex,
    isMobile,
    coreRadiusTop: 0.17,
    coreRadiusBot: 0.22,
    sheathRadiusTop: 0.62,
    sheathRadiusBot: 0.96,
    collarCount: isMobile ? 3 : 5,
    packetCount: isMobile ? 4 : 7,
    collarRadius: 0.95,
    collarTube: 0.052,
    flareScale: 1.05,
    speedMul: 1.08,
    includeAirCone: false
  });
  spaceGroup.add(returnBeam.group);

  // ==========================================================================
  // PART C: 2-WAVE PRIORITY ASYNC NASA .GLB LOADER + EARTH 8K INTEGRITY GUARD
  // ==========================================================================
  const gltfLoader = new GLTFLoader();
  try {
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    gltfLoader.setDRACOLoader(dracoLoader);
  } catch (_) {}

  const loadGlb = (url) =>
    new Promise((resolve, reject) => {
      if (!url) {
        reject(new Error('Empty GLB URL'));
        return;
      }
      gltfLoader.load(url, resolve, undefined, reject);
    });

  function attachStandardSpacecraftGlb({
    gltf,
    anchorGroup,
    fallbackObj,
    targetSize,
    rotX = 0,
    rotY = 0,
    rotZ = 0,
    centerOnBus = false
  }) {
    if (!gltf || !gltf.scene || isDisposed) return null;
    const model = gltf.scene;
    model.traverse((obj) => {
      if (!obj.isMesh) return;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m) return;
        if (m.map && isMobile) m.map = maybeDownscaleTexture(m.map, 1024);
        if (typeof m.envMapIntensity === 'number') m.envMapIntensity = 1.45;
      });
    });

    const wrapped = normalizeAndCenterGlbModel(model, targetSize, centerOnBus);
    if (rotX) wrapped.rotation.x = rotX;
    if (rotY) wrapped.rotation.y = rotY;
    if (rotZ) wrapped.rotation.z = rotZ;

    if (fallbackObj) {
      fallbackObj.visible = false;
      fallbackObj.scale.setScalar(0.0001);
    }
    anchorGroup.add(wrapped);
    if (typeof onModelAttached === 'function') onModelAttached(wrapped);
    return wrapped;
  }

  /**
   * Earth GLB Integrity Guard + NASA ISS Photorealistic TSL Shader Upgrade:
   *   1. Rejects Blender default cubes / planes (<120 verts, non-spherical aspect, or untextured)
   *   2. Filters out any hidden Moon / off-center meshes and opaque baked atmosphere shells
   *   3. Applies `createTslGlbEarthSurfaceMaterial` directly onto the 8K albedo texture
   *   4. Converts any B&W cloud shell into bright sunlit cumulus clouds via `createTslImaxCloudMaterial`
   */
  function attachAndUpgradeEarthGlb(gltf) {
    if (!gltf || !gltf.scene || isDisposed) return false;
    const root = gltf.scene;
    root.updateMatrixWorld(true);

    const moonRe = /(moon|luna|lunar|satellite|orbit|star|skybox|galaxy)/i;
    const atmoRe = /(atmo|atmosphere|halo|glow|fresnel|aura|rim|outer_shell)/i;
    const cloudRe = /(cloud|weather|cyclone)/i;

    const meshEntries = [];
    const mBox = new THREE.Box3();
    const mSize = new THREE.Vector3();
    const mCenter = new THREE.Vector3();

    root.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      const posAttr = obj.geometry.attributes && obj.geometry.attributes.position;
      const vertCount = posAttr ? posAttr.count : 0;
      mBox.setFromObject(obj);
      if (mBox.isEmpty()) return;
      mBox.getSize(mSize);
      mBox.getCenter(mCenter);

      const maxAx = Math.max(0.0001, mSize.x, mSize.y, mSize.z);
      const minAx = Math.max(0.0001, Math.min(mSize.x, mSize.y, mSize.z));
      const aspect = maxAx / minAx;
      const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
      const nameAll = `${obj.name || ''} ${(obj.geometry && obj.geometry.name) || ''} ${(mat && mat.name) || ''}`;
      const hasColorTex = Boolean(mat && (mat.map || mat.emissiveMap));

      meshEntries.push({
        obj,
        mat,
        vertCount,
        diam: maxAx,
        aspect,
        center: mCenter.clone(),
        hasColorTex,
        isMoon: moonRe.test(nameAll),
        isAtmo: atmoRe.test(nameAll),
        isCloud: cloudRe.test(nameAll)
      });
    });

    // Only accept real textured spherical meshes (>=120 vertices, spherical aspect <=1.26)
    const validSpheres = meshEntries.filter(
      (e) => !e.isMoon && !e.isAtmo && e.vertCount >= 120 && e.aspect <= 1.26 && e.hasColorTex
    );
    if (validSpheres.length === 0) {
      console.warn(
        '[spaceDataCenter] Rejected invalid earth_8k.glb (cube/untextured/no sphere) -> keeping IMAX Blue Marble!'
      );
      return false;
    }

    // Prefer non-cloud primary Earth sphere with largest diameter
    validSpheres.sort((a, b) => {
      const sa = a.diam * (a.isCloud ? 0.85 : 1.25);
      const sb = b.diam * (b.isCloud ? 0.85 : 1.25);
      return sb - sa;
    });

    const primary = validSpheres[0];
    const pCenter = primary.center;
    const pDiam = primary.diam;
    const maxTexDim = isMobile ? 2048 : 4096;

    let attachedCloudCount = 0;
    const keepSet = new Set();

    for (let i = 0; i < meshEntries.length; i++) {
      const e = meshEntries[i];
      const dist = e.center.distanceTo(pCenter);
      const isOffCenter = dist > pDiam * 0.22;

      if (e.isMoon || e.isAtmo || isOffCenter || e.vertCount < 120 || e.aspect > 1.26 || !e.hasColorTex) {
        e.obj.visible = false;
        continue;
      }

      // Detect concentric outer cloud shell even if mesh wasn't named "cloud"
      const isConcentricOuterShell = e.obj !== primary.obj && e.diam > pDiam * 1.002 && e.diam < pDiam * 1.06;
      const treatAsCloud = e.isCloud || isConcentricOuterShell;

      if (treatAsCloud) {
        const rawCloudTex = (e.mat && (e.mat.map || e.mat.alphaMap)) || null;
        if (rawCloudTex) {
          const cleanCloudTex = convertBAndWCloudTexToAlpha(rawCloudTex, isMobile ? 1024 : 2048);
          const cldBundle = createTslImaxCloudMaterial({
            cloudTex: cleanCloudTex,
            uSunDir: uEarthSunDir,
            uVis: uCloudVis
          });
          e.obj.material = cldBundle.mat;
          e.obj.renderOrder = 2;
          e.obj.frustumCulled = false;
          glbCloudMeshes.push({ mesh: e.obj, bundle: cldBundle });
          attachedCloudCount++;
          keepSet.add(e.obj);
        } else {
          e.obj.visible = false;
        }
      } else {
        const rawMap = (e.mat && e.mat.map) || (e.mat && e.mat.emissiveMap) || null;
        const rawNight = e.mat && e.mat.emissiveMap && e.mat.emissiveMap !== rawMap ? e.mat.emissiveMap : null;
        if (rawMap) {
          const safeAlb = maybeDownscaleTexture(rawMap, maxTexDim);
          const safeNight = rawNight ? maybeDownscaleTexture(rawNight, isMobile ? 1024 : 2048) : null;
          const surfBundle = createTslGlbEarthSurfaceMaterial({
            mapTex: safeAlb,
            nightTex: safeNight,
            uSunDir: uEarthSunDir
          });
          e.obj.material = surfBundle.mat;
          e.obj.frustumCulled = false;
          keepSet.add(e.obj);
        } else {
          e.obj.visible = false;
        }
      }
    }

    if (keepSet.size === 0) return false;

    const sc = earthDiameter / pDiam;
    const holder = new THREE.Group();
    root.position.sub(pCenter);
    holder.add(root);
    holder.scale.setScalar(sc);
    earthGlbHolder.add(holder);

    // Hide fallback surface ONLY after valid textured 8K Earth sphere is attached!
    hasValidGlbEarth = true;
    earthMesh.visible = false;
    earthMesh.scale.setScalar(0.0001);

    // Keep crisp procedural cyclone clouds if the GLB had no cloud layer of its own
    if (attachedCloudCount > 0) {
      earthCloudMesh.visible = false;
      earthCloudMesh.scale.setScalar(0.0001);
    }

    if (typeof onModelAttached === 'function') onModelAttached(holder);
    return true;
  }

  // Launch 2-Wave Priority Async Hydration (Wave 1: OGS + TDRS + Space DC -> Wave 2: Relays + Earth 8K)
  (async () => {
    const ogsUrl = glbCfg.ogs || './assets/ogs-observatory.glb';
    const gwUrl =
      glbCfg.gateway ||
      encodeURI('./assets/Tracking and Data Relay Satellites (TDRS) (D).glb');
    const dcUrl = glbCfg.dataCenter || './assets/gateway-core.glb';
    const relayUrl = glbCfg.relay || './assets/GOES-R.glb';
    const orbitUrls = Array.isArray(glbCfg.orbiting)
      ? glbCfg.orbiting
      : ['./assets/GOES-R.glb', encodeURI('./assets/Landsat 8.glb')];
    const earthUrl = glbCfg.earth || './assets/earth_8k.glb';

    // Wave 1: High-priority foreground stations & spacecraft (loaded in parallel)
    const wave1 = await Promise.allSettled([
      loadGlb(ogsUrl).then((g) =>
        attachStandardSpacecraftGlb({
          gltf: g,
          anchorGroup: ogsAnchor,
          fallbackObj: fallbackOgs,
          targetSize: Number(glbCfg.ogsSize) || 13.5,
          rotY: typeof glbCfg.ogsRotY === 'number' ? glbCfg.ogsRotY : -1.52
        })
      ),
      loadGlb(gwUrl).then((g) =>
        attachStandardSpacecraftGlb({
          gltf: g,
          anchorGroup: gatewayAnchor,
          fallbackObj: fallbackGateway,
          targetSize: Number(glbCfg.gatewaySize) || 22.0,
          rotX: typeof glbCfg.gatewayRotX === 'number' ? glbCfg.gatewayRotX : 2.55,
          rotY: typeof glbCfg.gatewayRotY === 'number' ? glbCfg.gatewayRotY : 0.0
        })
      ),
      loadGlb(dcUrl).then((g) =>
        attachStandardSpacecraftGlb({
          gltf: g,
          anchorGroup: dataCenterAnchor,
          fallbackObj: fallbackDataCenter,
          targetSize: Number(glbCfg.dataCenterSize) || 42.0,
          centerOnBus: true
        })
      )
    ]);
    void wave1;
    if (isDisposed) return;
    await yieldNextFrame();

    // Wave 2: Secondary relays, orbiting satellites & 8K Earth GLB
    await Promise.allSettled([
      loadGlb(relayUrl).then((g) => {
        if (isDisposed) return;
        attachStandardSpacecraftGlb({
          gltf: g,
          anchorGroup: relay1Anchor,
          fallbackObj: fallbackRelay1,
          targetSize: Number(glbCfg.relaySize) || 16.5
        });
        const clone2 = g.scene.clone(true);
        attachStandardSpacecraftGlb({
          gltf: { scene: clone2 },
          anchorGroup: relay2Anchor,
          fallbackObj: fallbackRelay2,
          targetSize: Number(glbCfg.relaySize) || 16.5,
          rotY: Math.PI * 0.72
        });
      }),
      ...orbitingSats.map((os, idx) =>
        loadGlb(orbitUrls[idx % orbitUrls.length]).then((g) =>
          attachStandardSpacecraftGlb({
            gltf: g,
            anchorGroup: os.group,
            fallbackObj: os.fallback,
            targetSize: Number(glbCfg.orbitingSize) || 11.5
          })
        )
      ),
      loadGlb(earthUrl).then((g) => attachAndUpgradeEarthGlb(g))
    ]);
  })();

  // Pre-allocated scratch vectors for zero-GC updates
  const _camForward = new THREE.Vector3();
  const _earthWorldCenter = new THREE.Vector3();
  const _fiberPt = new THREE.Vector3();

  // ==========================================================================
  // PART D: PUBLIC LIFECYCLE CONTROLLERS (updateIdle / updateLaunch / updateCinema)
  // ==========================================================================
  function updateIdle({ dt, t, cameraPos, chargeProgress = 0.35 } = {}) {
    void dt;
    void cameraPos;
    groundGroup.visible = true;
    groundGroup.scale.setScalar(1.0);
    spaceGroup.visible = false;
    spaceGroup.scale.setScalar(0.0001);

    const p = clamp01(chargeProgress);
    fiberTubeMat.opacity = p * 0.35;
    for (let i = 0; i < fiberPulses.length; i++) {
      const fp = fiberPulses[i];
      const u = (fp.phase + t * 0.35) % 1.0;
      fiberCurve.getPointAt(u, _fiberPt);
      fp.sp.position.copy(_fiberPt);
      fp.mat.opacity = p * Math.sin(u * Math.PI) * 0.65;
    }

    aoPatLab.update(t, p * 0.65);
    beaconBeam.update(t, 0.0, 0.0);
    uplinkBeam.update(t, 0.0, 0.0);
    uplinkCloudBreach.update({ t, cameraPos, uplinkPower: 0.0, cloudBreach: 0.0, deckVis: 0.0 });
    lastSunGlare = 0.0;
  }

  function updateLaunch({
    dt,
    t,
    cameraPos,
    sonicShock = 0.0,
    cloudBreach = 0.0,
    spaceFade = 1.0,
    fiberPower = 0.0,
    aoPatPower = 0.0,
    beaconPower = 0.0,
    uplinkPower = 0.0,
    oislPower = 0.0,
    returnBeamPower = 0.0
  } = {}) {
    void dt;
    const camY = cameraPos ? cameraPos.y : 25.0;
    const sf = clamp01(spaceFade);

    // 1. Ground OGS, AO/PAT Lab, Fiber Backbone & Stage 3 Cloud-Breach Uplink
    const groundVis = clamp01(1.0 - (camY - 96.0) / 42.0);
    const keepGround = groundVis > 0.01 || uplinkPower > 0.01 || beaconPower > 0.01;
    groundGroup.visible = keepGround;
    groundGroup.scale.setScalar(keepGround ? 1.0 : 0.0001);

    if (keepGround) {
      const fp = clamp01(fiberPower);
      fiberTubeMat.opacity = fp * 0.72;
      for (let i = 0; i < fiberPulses.length; i++) {
        const pk = fiberPulses[i];
        const u = (pk.phase + t * 0.85) % 1.0;
        fiberCurve.getPointAt(u, _fiberPt);
        pk.sp.position.copy(_fiberPt);
        pk.mat.opacity = fp * Math.sin(u * Math.PI) * 0.92;
      }

      aoPatLab.update(t, aoPatPower);
      beaconBeam.update(t, beaconPower, 0.0);
      uplinkBeam.update(t, uplinkPower, sonicShock);

      const deckVis =
        clamp01(uplinkPower * 1.4) * clamp01(1.0 - (camY - 98.0) / 28.0);
      uplinkCloudBreach.update({
        t,
        cameraPos,
        uplinkPower,
        cloudBreach,
        deckVis
      });
    }

    // 2. Orbital Theater (NASA ISS Earth 8K + 2-Layer Rayleigh + SDO Sun + NASA Fleet)
    const altFadeIn = clamp01((camY - 46.0) / 36.0);
    const spaceVis = clamp01(Math.max(altFadeIn, oislPower, returnBeamPower) * sf);
    const showSpace = spaceVis > 0.008;
    spaceGroup.visible = showSpace;
    spaceGroup.scale.setScalar(showSpace ? 1.0 : 0.0001);

    if (!showSpace) {
      lastSunGlare = 0.0;
      return;
    }

    starMat.opacity = spaceVis * 0.92;
    uCloudVis.value = spaceVis;
    if (!earthCloudBundle.isTsl) earthCloudBundle.mat.opacity = spaceVis * 0.86;
    for (let gc = 0; gc < glbCloudMeshes.length; gc++) {
      const item = glbCloudMeshes[gc];
      if (!item.bundle.isTsl) item.bundle.mat.opacity = spaceVis * 0.86;
      item.mesh.rotation.y = t * 0.0042;
    }

    // Slow majestic planetary rotation
    earthTiltPivot.rotation.y = -1.85 + t * 0.0065;
    if (!hasValidGlbEarth) {
      earthCloudMesh.rotation.y = t * 0.0045;
    }
    rayleighLimb.setOpacity(spaceVis);

    // Subtle spacecraft station-keeping float
    gatewayAnchor.position.y = ANCHORS.GATEWAY_SAT_POS.y + Math.sin(t * 0.65) * 0.35;
    dataCenterAnchor.position.y = ANCHORS.DATA_CENTER_POS.y + Math.cos(t * 0.52) * 0.42;
    relay1Anchor.rotation.y = t * 0.14;
    relay2Anchor.rotation.y = -t * 0.12;

    for (let os = 0; os < orbitingSats.length; os++) {
      const sat = orbitingSats[os];
      const ang = sat.phase + t * sat.speed;
      sat.group.position.set(
        ANCHORS.DATA_CENTER_POS.x + Math.cos(ang) * sat.radius,
        ANCHORS.DATA_CENTER_POS.y + sat.yOff + Math.sin(ang * 1.5) * 4.0,
        ANCHORS.DATA_CENTER_POS.z + Math.sin(ang) * sat.radius
      );
      sat.group.rotation.y = -ang;
    }

    // Update OISL & Space Data Center High-Energy Return Laser
    const oPow = clamp01(oislPower) * sf;
    for (let i = 0; i < oislBeams.length; i++) {
      oislBeams[i].update(t, oPow, 0.0);
    }
    returnBeam.update(t, clamp01(returnBeamPower) * sf, returnBeamPower * 0.45);

    // Update SDO Sun & 7-Element Dynamic Optical Lens Flare with Earth horizon occlusion check
    if (camera) {
      camera.getWorldDirection(_camForward);
    } else {
      _camForward.set(0, 0, -1);
    }
    earthAnchor.getWorldPosition(_earthWorldCenter);
    lastSunGlare = sunRig.update({
      t,
      vis: spaceVis,
      cameraPos,
      camForward: _camForward,
      earthCenter: _earthWorldCenter,
      earthRadius
    });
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
      sdoSunTex.dispose();
      coronaTex.dispose();
      laserGlareTex.dispose();
      hexBokehTex.dispose();
      chromaRingTex.dispose();
      starburstTex.dispose();
      benchTex.dispose();
      mirrorTex.dispose();
      mliMaps.map.dispose();
      solarMaps.map.dispose();
      hullMaps.map.dispose();
      cumulusTex.dispose();
      billowTex.dispose();
      imaxEarthMaps.albedoTex.dispose();
      imaxEarthMaps.dataTex.dispose();
      imaxEarthMaps.cloudTex.dispose();
      rayleighLimb.dispose();
      sunRig.dispose();
      uplinkCloudBreach.dispose();
      [groundGroup, spaceGroup].forEach((grp) => {
        grp.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((m) => m && m.dispose && m.dispose());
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
