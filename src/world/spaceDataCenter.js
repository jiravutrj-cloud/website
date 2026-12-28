/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 7B of 10 — 100% Complete Full Code)
 * Build   : BUILD 20:02 (?v=20261228-2355)
 * Features: 1. ZERO Galaxy / ZERO Moon — 100% Focus on Photorealistic IMAX 70mm Earth
 *              (770m Primary Earth + TSL NASA ISS Shader + Ocean Sun-Glint + Night
 *              City Lights + 3D Layered Cyclone Clouds + 2-Layer Silky Rayleigh Limb)
 *           2. Earth 8K (.glb) Integrity Guard & Zero-Whiteout Protection:
 *              • Rejects Blender Default Cube / Plane / Moon / Baked Atmosphere shells
 *              • Luma-to-Alpha GPU Cloud Shader + Bloom-Safe Luminance Cap (<= 0.90)
 *              • Cooperative yieldNextFrame() during mobile texture downscale (Zero Stutter)
 *           3. Hollywood IMAX Volumetric Cloud-Breach System (Stage 3 Uplink):
 *              • 5-6 Worley-FBM Volumetric Cloud Slabs + Upper Cirrus Deck
 *              • True 360° Radial Cavitation Tunnel + Internal Laser Multiple-Scattering
 *              • 2 Expanding Prandtl-Glauert Vapor Shockwave Discs + 18 3D Cloud Wall Billows
 *           4. Unified High-Energy TSL Plasma Lasers (OGS Uplink, Data Center Return
 *              Beam & All OISL Inter-Satellite Links including Dorsal Emerald Laser)
 *           5. Dynamic 7-Element IMAX Solar Optical Lens Flare with Earth Occlusion
 *           6. 3D Aerospace PBR AO/PAT Lab (19-Hex Honeycomb Mirror on Titanium Piezos,
 *              2-Axis PAT Gimbals, Coudé Optical Bridge, Sloped Roof) & Nadir-Pointing TDRS
 *           7. 2-Wave Priority NASA .GLB Parallel Loader + Draco Support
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
  exp,
  max,
  length
} from 'three/tsl';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

// ============================================================================
// 1. MASTER SPATIAL ANCHORS (LOCKED 1:1 WITH cameraDirector.js & everestWorld.js)
// ============================================================================
const TELEPORT_BASE = new THREE.Vector3(0.0, 14.5, 122.0);
const OGS_DOME_POS = new THREE.Vector3(-2.5, 14.5, 121.0);
const AO_PAT_LAB_POS = new THREE.Vector3(9.4, 14.5, 126.2);
const USER_HUB_POS = new THREE.Vector3(-42.0, 5.5, 166.0);
const OPT_EMITTER_POS = new THREE.Vector3(-2.5, 22.8, 121.0);

const GATEWAY_SAT_POS = new THREE.Vector3(-12.0, 152.0, 120.0);
const GATEWAY_RX_PORT = new THREE.Vector3(-12.0, 150.2, 120.0);
const GATEWAY_TX_PORT = new THREE.Vector3(-10.2, 152.5, 119.5);

const DATA_CENTER_POS = new THREE.Vector3(24.0, 162.0, 114.0);
// Snapped directly onto the metallic bus hull of gateway-core.glb (BUILD 19:92 fix)
const DATA_CENTER_RX_PORT = new THREE.Vector3(20.6, 161.1, 114.8);
const DATA_CENTER_DORSAL_PORT = new THREE.Vector3(22.4, 163.2, 113.8);
const DATA_CENTER_AFT_PORT = new THREE.Vector3(27.2, 162.4, 112.4);
// Exact Grazing Return Beam origin matching cameraDirector.js GRAZING_BEAM_START
const DATA_CENTER_TURRET = new THREE.Vector3(16.9, 161.2, 114.0);

// Relay Satellites positioned cleanly outside solar-wing occlusion cones
const RELAY_1_POS = new THREE.Vector3(64.0, 182.0, 96.0);
const RELAY_2_POS = new THREE.Vector3(-56.0, 178.0, 102.0);

const DIAMOND_ANCHOR = new THREE.Vector3(0.0, 14.2, -148.0);
const EARTH_CENTER = new THREE.Vector3(0.0, -262.0, 116.0);

// Unified Master Sun Direction (+0.76, +0.27, -0.34) & High-Angle ISS Orbital Earth Illumination
const MASTER_SUN_DIR = new THREE.Vector3(0.76, 0.27, -0.34).normalize();
const ORBITAL_EARTH_SUN_DIR = new THREE.Vector3(0.46, 0.78, 0.42).normalize();
const SUN_WORLD_DIST = 640.0;

// WGSL-Safe Descending Smoothstep (strictly enforces edge0 < edge1)
const tslRevSmooth = (lo, hi, x) => float(1.0).sub(smoothstep(lo, hi, x));

// ============================================================================
// 2. DETERMINISTIC MATH, NOISE & COOPERATIVE FRAME-YIELD HELPERS
// ============================================================================
function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
}

function smoother01(v) {
  const c = clamp01(v);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
}

function hash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise2D(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const a = hash2D(ix, iy);
  const b = hash2D(ix + 1, iy);
  const c = hash2D(ix, iy + 1);
  const d = hash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy * (1.0 - ux) + (d - b) * ux * uy;
}

function fbm2D(xIn, yIn, octaves = 4) {
  let x = xIn;
  let y = yIn;
  let v = 0.0;
  let amp = 0.52;
  for (let i = 0; i < octaves; i++) {
    v += noise2D(x, y) * amp;
    const nx = x * 1.93 - y * 0.68 + 3.7;
    const ny = x * 0.68 + y * 1.93 + 5.9;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return v;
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
  const a = hash2D(x0 + seed * 17.3, y0 + seed * 31.7);
  const b = hash2D(x1 + seed * 17.3, y0 + seed * 31.7);
  const c = hash2D(x0 + seed * 17.3, y1 + seed * 31.7);
  const d = hash2D(x1 + seed * 17.3, y1 + seed * 31.7);
  return a + (b - a) * ux + (c - a) * uy * (1.0 - ux) + (d - b) * ux * uy;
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

// ============================================================================
// 3. OPTICAL TEXTURES (ANAMORPHIC FLARE, 6-POINT STARBURST, HEX BOKEH, CLOUD)
// ============================================================================
function createAnamorphicStreakTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 64);

  const g = ctx.createLinearGradient(0, 32, 256, 32);
  g.addColorStop(0.00, 'rgba(125, 211, 252, 0.0)');
  g.addColorStop(0.22, 'rgba(125, 211, 252, 0.28)');
  g.addColorStop(0.46, 'rgba(232, 249, 255, 0.90)');
  g.addColorStop(0.50, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.54, 'rgba(232, 249, 255, 0.90)');
  g.addColorStop(0.78, 'rgba(125, 211, 252, 0.28)');
  g.addColorStop(1.00, 'rgba(125, 211, 252, 0.0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(128, 32, 124, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createStarburstTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  const core = ctx.createRadialGradient(128, 128, 2, 128, 128, 86);
  core.addColorStop(0.00, 'rgba(255, 254, 245, 1.0)');
  core.addColorStop(0.16, 'rgba(255, 236, 194, 0.80)');
  core.addColorStop(0.42, 'rgba(255, 198, 130, 0.26)');
  core.addColorStop(1.00, 'rgba(255, 180, 110, 0.0)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, s, s);

  // 6-Blade IMAX Cinema Aperture Diffraction Spikes
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((i * Math.PI) / 3.0 + Math.PI / 6.0);
    const rg = ctx.createLinearGradient(-122, 0, 122, 0);
    rg.addColorStop(0.00, 'rgba(255, 238, 200, 0.0)');
    rg.addColorStop(0.42, 'rgba(255, 242, 212, 0.34)');
    rg.addColorStop(0.50, 'rgba(255, 255, 250, 0.92)');
    rg.addColorStop(0.58, 'rgba(255, 242, 212, 0.34)');
    rg.addColorStop(1.00, 'rgba(255, 238, 200, 0.0)');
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

function createHexBokehTex() {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  ctx.save();
  ctx.translate(64, 64);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3.0 - Math.PI / 6.0;
    const x = Math.cos(a) * 52;
    const y = Math.sin(a) * 52;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();

  const grad = ctx.createRadialGradient(0, 0, 6, 0, 0, 54);
  grad.addColorStop(0.00, 'rgba(210, 238, 255, 0.16)');
  grad.addColorStop(0.74, 'rgba(180, 224, 255, 0.28)');
  grad.addColorStop(0.94, 'rgba(235, 248, 255, 0.56)');
  grad.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createChromaticRingTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  // Tasteful low-saturation IMAX optical halo ring (never cartoonish rainbow!)
  const g = ctx.createRadialGradient(128, 128, 68, 128, 128, 122);
  g.addColorStop(0.00, 'rgba(125, 211, 252, 0.0)');
  g.addColorStop(0.32, 'rgba(96, 165, 250, 0.14)');
  g.addColorStop(0.52, 'rgba(167, 243, 208, 0.18)');
  g.addColorStop(0.72, 'rgba(253, 224, 150, 0.18)');
  g.addColorStop(0.86, 'rgba(251, 146, 60, 0.11)');
  g.addColorStop(1.00, 'rgba(251, 146, 60, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSeamlessCumulusTex(size = 384) {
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
      cellPtsX[ci] = cx + 0.16 + hash2D(cx * 3.7 + 1.1, cy * 5.3 + 2.4) * 0.68;
      cellPtsY[ci] = cy + 0.16 + hash2D(cx * 7.1 + 4.2, cy * 2.9 + 6.7) * 0.68;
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

function createBillowPuffTex() {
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
      const n1 = fbm2D(nx * 2.8 + 4.1, ny * 2.8 - 2.3, 4);
      const n2 = noise2D(nx * 7.5 - 1.4, ny * 7.5 + 3.2);
      const puff = clamp01(radial * radial * (0.42 + n1 * 0.95 + n2 * 0.25) * 1.35);
      const shade = 216 + Math.round((0.5 - ny * 0.42 + n1 * 0.22) * 39);
      const idx = (y * s + x) * 4;
      d[idx] = Math.min(255, shade);
      d[idx + 1] = Math.min(255, shade + 4);
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(Math.pow(puff, 1.15) * 220);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 4. IMAX 70mm PHOTOREALISTIC EARTH MAPS & NASA ISS TSL SHADERS
// ============================================================================
function evalTrueGeographyLandHeight(lonDeg, latDeg, warpN) {
  const lon = lonDeg + warpN * 9.5;
  const lat = latDeg + warpN * 5.8;

  const blob = (cLon, cLat, rLon, rLat, weight = 1.0) => {
    const dLon = ((lon - cLon + 540.0) % 360.0) - 180.0;
    const dLat = lat - cLat;
    const d2 = (dLon * dLon) / (rLon * rLon) + (dLat * dLat) / (rLat * rLat);
    return weight * Math.exp(-d2 * 1.28);
  };

  let h = 0.0;
  // Eurasia + Himalayas + China + Siberia
  h = Math.max(h, blob(88, 52, 46, 20, 1.02));
  h = Math.max(h, blob(108, 34, 24, 14, 0.96));
  h = Math.max(h, blob(84, 31, 18, 9, 1.14)); // Tibetan Plateau / Himalayas
  // India & Southeast Asia / Thailand / Indochina / Maritime SE Asia
  h = Math.max(h, blob(78, 19, 10, 12, 0.88));
  h = Math.max(h, blob(101, 14, 7.5, 9.5, 0.86)); // Thailand / Indochina
  h = Math.max(h, blob(114, 0, 12, 6, 0.62)); // Borneo / Sumatra / Java
  // Middle East / Arabian Peninsula
  h = Math.max(h, blob(46, 24, 13, 11, 0.92));
  // Europe
  h = Math.max(h, blob(18, 51, 22, 11, 0.90));
  // Africa
  h = Math.max(h, blob(18, 12, 23, 16, 0.98));
  h = Math.max(h, blob(26, -14, 14, 18, 0.92));
  // Australia
  h = Math.max(h, blob(134, -25, 19, 11, 0.94));
  // North & South America
  h = Math.max(h, blob(-102, 44, 28, 18, 0.96));
  h = Math.max(h, blob(-62, -16, 17, 26, 0.94));
  // Greenland & Antarctica
  h = Math.max(h, blob(-42, 72, 14, 9, 0.86));
  if (lat < -68) h = Math.max(h, clamp01((-68 - lat) / 14.0) * 0.95);

  return h;
}

function createImaxEarthMaps(isMobile = false) {
  const w = isMobile ? 1024 : 1536;
  const h = isMobile ? 512 : 768;

  const albCv = document.createElement('canvas');
  albCv.width = w;
  albCv.height = h;
  const albCtx = albCv.getContext('2d');
  const albImg = albCtx.createImageData(w, h);
  const ad = albImg.data;

  const specCv = document.createElement('canvas');
  specCv.width = w;
  specCv.height = h;
  const specCtx = specCv.getContext('2d');
  const specImg = specCtx.createImageData(w, h);
  const sd = specImg.data;

  const cldCv = document.createElement('canvas');
  cldCv.width = w;
  cldCv.height = h;
  const cldCtx = cldCv.getContext('2d');
  const cldImg = cldCtx.createImageData(w, h);
  const cd = cldImg.data;

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const latDeg = 90.0 - v * 180.0;
    const absLat = Math.abs(latDeg);
    const polarT = clamp01((absLat - 72.0) / 14.0);

    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const lonDeg = u * 360.0 - 180.0;

      // Seamless spherical-periodic noise coordinates
      const ang = u * Math.PI * 2.0;
      const sx = Math.cos(ang) * 2.2;
      const sz = Math.sin(ang) * 2.2;
      const sy = (v - 0.5) * 4.4;

      const coastN = fbm2D(sx * 1.9 + sy * 0.7, sz * 1.9 - sy * 0.8, 4) - 0.48;
      const fineN = fbm2D(sx * 5.2 + 3.1, sz * 5.2 + sy * 4.6, 3);
      const landRaw = evalTrueGeographyLandHeight(lonDeg, latDeg, coastN) + coastN * 0.28 + (fineN - 0.5) * 0.14;
      const isLand = landRaw > 0.45;
      const shelfT = clamp01((landRaw - 0.34) / 0.12);

      let r, g, b;
      let oceanMask = 0;
      let nightCity = 0;

      if (!isLand) {
        // Rich NASA ISS Sapphire Ocean with turquoise shallow coral shelves
        oceanMask = 255;
        const depthT = clamp01((0.45 - landRaw) / 0.32);
        const deepR = 7 + fineN * 8;
        const deepG = 34 + fineN * 18;
        const deepB = 88 + fineN * 26;

        const shalR = 18 + fineN * 14;
        const shalG = 104 + fineN * 28;
        const shalB = 148 + fineN * 24;

        r = deepR * depthT + shalR * (1.0 - depthT) * (0.35 + shelfT * 0.65);
        g = deepG * depthT + shalG * (1.0 - depthT) * (0.35 + shelfT * 0.65);
        b = deepB * depthT + shalB * (1.0 - depthT) * (0.35 + shelfT * 0.65);
      } else {
        // Rich Continents: Tropical Emerald Rainforests, Golden Deserts, Alpine Snow
        const elev = clamp01((landRaw - 0.45) / 0.52);
        const desertBand =
          Math.exp(-Math.pow((absLat - 24.0) / 12.5, 2.0)) *
          clamp01(0.45 + (lonDeg > -18 && lonDeg < 66 ? 0.55 : 0.0) + (fineN - 0.42) * 0.9);
        const tropicVeg = Math.exp(-Math.pow(absLat / 26.0, 2.0)) * (1.0 - desertBand * 0.85);
        const highSnow = clamp01((elev - 0.66) / 0.24);

        const forestR = 32 + fineN * 26;
        const forestG = 78 + fineN * 36;
        const forestB = 38 + fineN * 20;

        const steppeR = 88 + fineN * 36;
        const steppeG = 98 + fineN * 30;
        const steppeB = 64 + fineN * 22;

        const sandR = 178 + fineN * 36;
        const sandG = 148 + fineN * 30;
        const sandB = 106 + fineN * 24;

        r = steppeR * (1.0 - tropicVeg) + forestR * tropicVeg;
        g = steppeG * (1.0 - tropicVeg) + forestG * tropicVeg;
        b = steppeB * (1.0 - tropicVeg) + forestB * tropicVeg;

        r = r * (1.0 - desertBand) + sandR * desertBand;
        g = g * (1.0 - desertBand) + sandG * desertBand;
        b = b * (1.0 - desertBand) + sandB * desertBand;

        r = r * (1.0 - highSnow) + 216 * highSnow;
        g = g * (1.0 - highSnow) + 224 * highSnow;
        b = b * (1.0 - highSnow) + 234 * highSnow;

        // Subtle golden night city clusters near populated coastal latitudes
        if (absLat < 56 && elev < 0.36 && desertBand < 0.55) {
          const cityCluster = hash2D(Math.floor(px * 0.42), Math.floor(py * 0.42));
          if (cityCluster > 0.86) {
            nightCity = Math.round(((cityCluster - 0.86) / 0.14) * 230);
          }
        }
      }

      // Polar ice caps (gentle, strictly above 72° so mid-latitudes stay vivid!)
      if (polarT > 0.01) {
        r = r * (1.0 - polarT) + 214 * polarT;
        g = g * (1.0 - polarT) + 224 * polarT;
        b = b * (1.0 - polarT) + 236 * polarT;
        oceanMask = Math.round(oceanMask * (1.0 - polarT));
      }

      const idx = (py * w + px) * 4;
      ad[idx] = Math.max(0, Math.min(255, Math.round(r)));
      ad[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      ad[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      ad[idx + 3] = 255;

      // Specular/Night packed texture: R = Ocean Mask, G = Night City Lights
      sd[idx] = oceanMask;
      sd[idx + 1] = nightCity;
      sd[idx + 2] = 0;
      sd[idx + 3] = 255;

      // Swirling Cyclonic Cloud Cover (clear oceans + crisp spiral weather systems)
      const swirlU = sx * 2.15 + Math.sin(sy * 2.6 + sz * 1.4) * 0.55;
      const swirlV = sz * 2.15 + Math.cos(sy * 2.4 - sx * 1.2) * 0.55;
      const cn1 = fbm2D(swirlU + 1.8, swirlV + sy * 1.6, 4);
      const cn2 = fbm2D(swirlU * 2.4 - 4.1, swirlV * 2.4 + sy * 2.9, 3);
      const bandBoost = Math.exp(-Math.pow((absLat - 46.0) / 18.0, 2.0)) * 0.10 + Math.exp(-Math.pow(absLat / 12.0, 2.0)) * 0.08;
      const cldDens = clamp01((cn1 * 0.68 + cn2 * 0.32 + bandBoost - 0.50) / 0.30);
      const cldVal = Math.round(Math.pow(cldDens, 1.15) * 255);

      cd[idx] = cldVal;
      cd[idx + 1] = cldVal;
      cd[idx + 2] = cldVal;
      cd[idx + 3] = cldVal;
    }
  }

  albCtx.putImageData(albImg, 0, 0);
  specCtx.putImageData(specImg, 0, 0);
  cldCtx.putImageData(cldImg, 0, 0);

  const albedoTex = new THREE.CanvasTexture(albCv);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.ClampToEdgeWrapping;
  albedoTex.anisotropy = 8;
  albedoTex.needsUpdate = true;

  const maskTex = new THREE.CanvasTexture(specCv);
  maskTex.colorSpace = THREE.NoColorSpace;
  maskTex.wrapS = THREE.RepeatWrapping;
  maskTex.wrapT = THREE.ClampToEdgeWrapping;
  maskTex.needsUpdate = true;

  const cloudTex = new THREE.CanvasTexture(cldCv);
  cloudTex.colorSpace = THREE.SRGBColorSpace;
  cloudTex.wrapS = THREE.RepeatWrapping;
  cloudTex.wrapT = THREE.ClampToEdgeWrapping;
  cloudTex.anisotropy = 8;
  cloudTex.needsUpdate = true;

  return { albedoTex, maskTex, cloudTex };
}

/**
 * TSL IMAX Procedural Earth Surface Shader (Fallback / Mobile Blue Marble)
 * Includes Ocean Sun-Glint, Twilight Terminator, Night City Lights & Soft Rayleigh Veil.
 * Strictly capped <= 0.90 luminance to stay crisp below Bloom threshold (0.96).
 */
function createTslImaxEarthMaterial({ albedoTex, maskTex, cloudTex, uSunDir }) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const H = normalize(L.add(V));

    const alb = texture(albedoTex, pUv).rgb;
    const msk = texture(maskTex, pUv);
    const oceanMask = msk.r;
    const nightCities = msk.g;
    // Slight UV offset simulates 3D cloud drop-shadows cast onto the ocean/continents below!
    const cloudShadow = texture(cloudTex, pUv.add(vec2(0.0028, -0.0018))).r;

    const ndlRaw = dot(N, L);
    const dayFactor = smoothstep(-0.18, 0.24, ndlRaw);
    const diffLit = clamp(ndlRaw.mul(0.82).add(0.24), 0.08, 1.0);
    const twilight = exp(ndlRaw.mul(ndlRaw).mul(-26.0)).mul(0.45);

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fres = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.2));

    // Specular Sun-Glint strictly on Ocean surface (never glossy on continents!)
    const ndh = max(float(0.0001), dot(N, H));
    const sunGlint = pow(ndh, float(46.0))
      .mul(oceanMask)
      .mul(dayFactor)
      .mul(float(1.0).sub(cloudShadow.mul(0.85)))
      .mul(0.44);

    // Rich NASA ISS ocean saturation boost + soft cloud shadow darkening
    const shadowMul = float(1.0).sub(cloudShadow.mul(0.32));
    const dayCol = alb.mul(diffLit).mul(shadowMul).mul(1.06);
    const twilightCol = vec3(0.92, 0.42, 0.14).mul(twilight).mul(0.42);
    const nightCol = vec3(0.015, 0.032, 0.075)
      .add(vec3(1.0, 0.74, 0.34).mul(nightCities).mul(0.85))
      .mul(float(1.0).sub(dayFactor));

    // Subtle atmospheric aerial scatter hugging the curved horizon limb
    const atmoVeil = vec3(0.16, 0.48, 0.92).mul(fres).mul(float(0.18).add(dayFactor.mul(0.48)));

    const finalRgb = clamp(
      dayCol
        .add(twilightCol)
        .add(nightCol)
        .add(vec3(0.92, 0.96, 1.0).mul(sunGlint))
        .add(atmoVeil),
      vec3(0.0),
      vec3(0.90)
    );

    const mat = new THREE.MeshBasicNodeMaterial({ fog: false });
    mat.colorNode = finalRgb;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshStandardMaterial({
        map: albedoTex,
        roughness: 0.72,
        metalness: 0.08,
        fog: false
      }),
      isTsl: false
    };
  }
}

/**
 * TSL NASA ISS Orbital Earth 8K Shader (applied directly onto earth_8k.glb Primary Mesh):
 *   • Fixes dark/muddy grazing sunlight by using high-angle ORBITAL_EARTH_SUN_DIR
 *   • Enhances deep sapphire ocean vibrancy & adds Ocean Specular Sun-Glint automatically
 *   • Suppresses any baked daytime coastlines/city lights so they glow ONLY on the night side
 *   • Caps final RGB at <= 0.90 (strictly below Bloom threshold 0.96 -> ZERO Whiteout!)
 */
function createTslGlbEarthSurfaceMaterial({ mapTex, nightTex, uSunDir }) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const H = normalize(L.add(V));

    const albRaw = texture(mapTex, pUv).rgb;
    const luma = dot(albRaw, vec3(0.2126, 0.7152, 0.0722));
    // Auto-detect ocean pixels (blue dominant & darker than bright snow/clouds)
    const blueDom = albRaw.b.sub(max(albRaw.r, albRaw.g));
    const oceanAuto = clamp(
      smoothstep(0.015, 0.14, blueDom).mul(tslRevSmooth(0.36, 0.62, luma)),
      0.0,
      1.0
    );

    // Rich NASA ISS color grading (vibrant sapphire ocean + natural crisp continents)
    const vibrant = mix(vec3(luma), albRaw, float(1.26));
    const sapphireBoost = mix(
      vibrant,
      vibrant.mul(vec3(0.76, 0.96, 1.32)).add(vec3(0.0, 0.025, 0.085)),
      oceanAuto.mul(0.85)
    );

    const ndlRaw = dot(N, L);
    const dayFactor = smoothstep(-0.16, 0.24, ndlRaw);
    const diffLit = clamp(ndlRaw.mul(0.78).add(0.28), 0.10, 1.0);
    const twilight = exp(ndlRaw.mul(ndlRaw).mul(-24.0)).mul(0.36);

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fres = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.4));
    const ndh = max(float(0.0001), dot(N, H));
    const sunGlint = pow(ndh, float(52.0)).mul(oceanAuto).mul(dayFactor).mul(0.38);

    const dayCol = sapphireBoost.mul(diffLit);
    const twilightCol = vec3(0.90, 0.44, 0.16).mul(twilight).mul(0.32);

    let nightCol = vec3(0.014, 0.032, 0.078).mul(float(1.0).sub(dayFactor));
    if (nightTex) {
      const nSample = texture(nightTex, pUv).rgb;
      const nLuma = dot(nSample, vec3(0.33, 0.34, 0.33));
      nightCol = nightCol.add(
        vec3(1.0, 0.76, 0.38).mul(smoothstep(0.18, 0.75, nLuma)).mul(float(1.0).sub(dayFactor)).mul(0.75)
      );
    }

    const atmoVeil = vec3(0.16, 0.50, 0.94).mul(fres).mul(float(0.16).add(dayFactor.mul(0.46)));
    const finalRgb = clamp(
      dayCol.add(twilightCol).add(nightCol).add(vec3(0.92, 0.96, 1.0).mul(sunGlint)).add(atmoVeil),
      vec3(0.0),
      vec3(0.90)
    );

    const mat = new THREE.MeshBasicNodeMaterial({ fog: false });
    mat.colorNode = finalRgb;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshStandardMaterial({
        map: mapTex,
        roughness: 0.75,
        metalness: 0.05,
        fog: false
      }),
      isTsl: false
    };
  }
}

/**
 * TSL Sunlit Orbital Cumulus Cloud Shader (works for BOTH procedural & GLB cloud shells):
 *   • Computes GPU transparency from `cldLuma * cld.a` so black backgrounds in B&W
 *     cloud textures become 100% transparent — revealing the sapphire ocean below!
 *   • Caps cloud luminance at <= 0.88 so sunlit clouds stay crisp white without Bloom whiteout!
 */
function createTslImaxCloudMaterial({ cloudTex, uSunDir, uVis }) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const L = normalize(uSunDir);
    const cld = texture(cloudTex, pUv);

    const cldLuma = dot(cld.rgb, vec3(0.299, 0.587, 0.114));
    const rawDens = cldLuma.mul(cld.a);
    const dens = smoothstep(0.10, 0.78, rawDens);

    const ndl = dot(N, L);
    const dayFactor = smoothstep(-0.14, 0.28, ndl);
    const litShade = clamp(ndl.mul(0.68).add(0.36), 0.12, 1.0);
    const twilight = exp(ndl.mul(ndl).mul(-24.0)).mul(0.32);

    const cloudCol = clamp(
      mix(vec3(0.14, 0.24, 0.42), vec3(0.88, 0.91, 0.95), dayFactor)
        .mul(litShade)
        .add(vec3(0.92, 0.56, 0.28).mul(twilight).mul(0.30)),
      vec3(0.0),
      vec3(0.88)
    );
    const finalAlpha = clamp(dens.mul(0.76).mul(uVis), 0.0, 0.78);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      fog: false
    });
    mat.colorNode = cloudCol;
    mat.opacityNode = finalAlpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshBasicMaterial({
        map: cloudTex,
        color: 0xe6f0fa,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        fog: false
      }),
      isTsl: false
    };
  }
}

/**
 * 2-Layer Silky NASA ISS Rayleigh Atmosphere Limb:
 *   • Inner Crisp Horizon (1.015x): Thin luminous cyan-sapphire airglow band
 *   • Outer Soft Cobalt Scattering Halo (1.036x): Fades smoothly to 0.0 into pitch-black space
 */
function buildImaxRayleighLimb(earthRadius, uSunDir) {
  const group = new THREE.Group();

  // Inner crisp Rayleigh airglow horizon (FrontSide grazing Fresnel)
  const innerGeo = new THREE.SphereGeometry(earthRadius * 1.015, 64, 48);
  let innerMat;
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const limb = pow(max(float(0.0001), float(1.0).sub(ndv)), float(4.2));
    const dayLit = smoothstep(-0.22, 0.35, dot(N, L));

    const col = mix(vec3(0.12, 0.48, 0.96), vec3(0.58, 0.86, 1.0), limb).mul(
      float(0.45).add(dayLit.mul(0.75))
    );
    const alpha = clamp(limb.mul(float(0.26).add(dayLit.mul(0.62))), 0.0, 0.82);

    innerMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      fog: false
    });
    innerMat.colorNode = col;
    innerMat.opacityNode = alpha;
  } catch (_) {
    innerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  innerMesh.renderOrder = 3;
  group.add(innerMesh);

  // Outer BackSide soft scattering veil fading cleanly to 0.0 at outer edge (ZERO hard edge!)
  const outerGeo = new THREE.SphereGeometry(earthRadius * 1.036, 64, 48);
  let outerMat;
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    // For BackSide sphere: ndv is 0 at extreme outer edge and rises toward inner planet edge
    const softOuter = pow(max(float(0.0001), ndv), float(2.8))
      .mul(tslRevSmooth(0.22, 0.56, ndv));
    const dayLit = smoothstep(-0.25, 0.38, dot(N.negate(), L));

    outerMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      fog: false
    });
    outerMat.colorNode = vec3(0.18, 0.56, 1.0).mul(float(0.42).add(dayLit.mul(0.85)));
    outerMat.opacityNode = clamp(softOuter.mul(float(0.40).add(dayLit.mul(0.75))), 0.0, 0.65);
  } catch (_) {
    outerMat = new THREE.MeshBasicMaterial({
      color: 0x1d4ed8,
      transparent: true,
      opacity: 0.14,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
  }
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  outerMesh.renderOrder = 3;
  group.add(outerMesh);

  return group;
}

// ============================================================================
// 5. ASTROPHYSICAL SUN + DYNAMIC 7-ELEMENT IMAX OPTICAL LENS FLARE SYSTEM
// ============================================================================
function buildFastAstrophysicalSun({ glowTex, streakTex, starburstTex, hexTex, ringTex }) {
  const root = new THREE.Group();
  const sunWorldPos = EARTH_CENTER.clone().addScaledVector(MASTER_SUN_DIR, SUN_WORLD_DIST);
  sunWorldPos.y = Math.max(210.0, sunWorldPos.y + 305.0);

  const sunGroup = new THREE.Group();
  sunGroup.position.copy(sunWorldPos);
  root.add(sunGroup);

  const uSunTime = uniform(0.0);
  let sunCoreMat;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const gran = sin(pUv.x.mul(44.0).add(uSunTime.mul(0.8)))
      .mul(cos(pUv.y.mul(36.0).sub(uSunTime.mul(0.6))))
      .mul(0.08)
      .add(0.92);
    const limb = mix(vec3(1.0, 0.68, 0.24), vec3(1.0, 0.99, 0.94), pow(max(float(0.0001), ndv), float(0.65)));
    sunCoreMat = new THREE.MeshBasicNodeMaterial({ fog: false });
    sunCoreMat.colorNode = limb.mul(gran).mul(2.4);
  } catch (_) {
    sunCoreMat = new THREE.MeshBasicMaterial({ color: 0xfff8e6, fog: false });
  }
  const sunSphere = new THREE.Mesh(new THREE.SphereGeometry(18.5, 32, 24), sunCoreMat);
  sunGroup.add(sunSphere);

  const coronaMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffd28a,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const coronaSprite = new THREE.Sprite(coronaMat);
  coronaSprite.scale.set(125.0, 125.0, 1.0);
  sunGroup.add(coronaSprite);

  const starMat = new THREE.SpriteMaterial({
    map: starburstTex,
    color: 0xfff4d6,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
    fog: false
  });
  const starSprite = new THREE.Sprite(starMat);
  starSprite.renderOrder = 12;
  root.add(starSprite);

  const anamorphicMat = new THREE.SpriteMaterial({
    map: streakTex,
    color: 0xffe4b8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    depthTest: false,
    fog: false
  });
  const anamorphicSprite = new THREE.Sprite(anamorphicMat);
  anamorphicSprite.renderOrder = 12;
  root.add(anamorphicSprite);

  // 5 Tasteful Optical Ghost Elements (Chromatic Ring + Soft Hexagonal Bokeh)
  const ghostSpecs = [
    { dist:  0.42, size: 10.5, tex: ringTex, col: 0xdbeafe, alpha: 0.22 },
    { dist:  0.18, size:  4.2, tex: hexTex,  col: 0x93c5fd, alpha: 0.24 },
    { dist: -0.26, size:  5.8, tex: hexTex,  col: 0xbae6fd, alpha: 0.20 },
    { dist: -0.58, size:  9.2, tex: ringTex, col: 0xfde68a, alpha: 0.16 },
    { dist: -0.92, size:  4.8, tex: hexTex,  col: 0x38bdf8, alpha: 0.18 }
  ];
  const ghosts = ghostSpecs.map((gs) => {
    const m = new THREE.SpriteMaterial({
      map: gs.tex,
      color: gs.col,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      fog: false
    });
    const sp = new THREE.Sprite(m);
    sp.renderOrder = 12;
    root.add(sp);
    return { sp, mat: m, spec: gs };
  });

  const tmpNdc = new THREE.Vector3();
  const tmpCamFwd = new THREE.Vector3();
  const tmpToSun = new THREE.Vector3();
  const tmpToEarth = new THREE.Vector3();
  const tmpWorldPt = new THREE.Vector3();
  let glareValue = 0.0;

  return {
    root,
    sunWorldPos,
    getGlare: () => glareValue,
    update(t, camera, spaceVis, earthCenter, earthRadius) {
      uSunTime.value = t;
      const vis = clamp01(spaceVis);
      root.visible = vis > 0.01;
      if (!root.visible || !camera) {
        glareValue = 0.0;
        return;
      }

      coronaMat.opacity = 0.72 * vis;

      // Check if Sun is in front of camera and not occluded by Earth sphere
      camera.getWorldDirection(tmpCamFwd);
      tmpToSun.subVectors(sunWorldPos, camera.position).normalize();
      const alignDot = tmpCamFwd.dot(tmpToSun);

      if (alignDot <= 0.15) {
        glareValue = 0.0;
        starMat.opacity = 0.0;
        anamorphicMat.opacity = 0.0;
        for (let i = 0; i < ghosts.length; i++) ghosts[i].mat.opacity = 0.0;
        return;
      }

      // Ray-sphere occlusion check against Earth
      tmpToEarth.subVectors(earthCenter, camera.position);
      const proj = tmpToEarth.dot(tmpToSun);
      let occFactor = 1.0;
      if (proj > 0.0) {
        const perpSq = tmpToEarth.lengthSq() - proj * proj;
        const rSq = earthRadius * earthRadius;
        if (perpSq < rSq * 0.96) {
          occFactor = 0.0;
        } else if (perpSq < rSq * 1.06) {
          occFactor = clamp01((perpSq - rSq * 0.96) / (rSq * 0.10));
        }
      }

      tmpNdc.copy(sunWorldPos).project(camera);
      const screenRad = Math.hypot(tmpNdc.x, tmpNdc.y);
      const onScreen = clamp01(1.0 - (screenRad - 0.15) / 1.15);
      const flareStr = clamp01(onScreen * occFactor * vis * Math.pow(alignDot, 2.2));
      glareValue = flareStr;

      if (flareStr <= 0.01) {
        starMat.opacity = 0.0;
        anamorphicMat.opacity = 0.0;
        for (let i = 0; i < ghosts.length; i++) ghosts[i].mat.opacity = 0.0;
        return;
      }

      const planeDist = 36.0;
      const placeAtNdc = (nx, ny, sp, sx, sy) => {
        tmpWorldPt.set(nx, ny, 0.5).unproject(camera);
        tmpWorldPt.sub(camera.position).normalize().multiplyScalar(planeDist).add(camera.position);
        sp.position.copy(tmpWorldPt);
        sp.scale.set(sx, sy, 1.0);
      };

      const shimmer = 0.94 + 0.06 * Math.sin(t * 9.5);
      placeAtNdc(tmpNdc.x, tmpNdc.y, starSprite, 14.5 * shimmer, 14.5 * shimmer);
      starMat.opacity = flareStr * 0.62;

      placeAtNdc(tmpNdc.x, tmpNdc.y, anamorphicSprite, 32.0 * shimmer, 2.4);
      anamorphicMat.opacity = flareStr * 0.54;

      for (let i = 0; i < ghosts.length; i++) {
        const g = ghosts[i];
        const gx = tmpNdc.x * g.spec.dist;
        const gy = tmpNdc.y * g.spec.dist;
        placeAtNdc(gx, gy, g.sp, g.spec.size, g.spec.size);
        g.mat.opacity = flareStr * g.spec.alpha;
      }
    }
  };
}

// ============================================================================
// 6. HIGH-ENERGY HOLLYWOOD IMAX LASER BUILDER (OGS UPLINK, OISL & DATA CENTER)
// ============================================================================
function buildHighEnergyUplinkLaser({
  startPos,
  endPos,
  glowTex,
  streakTex,
  coreColorHex = 0xe8fbff,
  sheathColorHex = 0x38bdf8,
  coreRadius = 0.20,
  sheathRadius = 0.78,
  withAirCone = false,
  collarCount = 5,
  packetSpeed = 1.15,
  isMobile = false
}) {
  const dirVec = new THREE.Vector3().subVectors(endPos, startPos);
  const totalLen = Math.max(0.1, dirVec.length());
  const midPt = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
  const normDir = dirVec.clone().normalize();
  const beamQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normDir);

  const group = new THREE.Group();
  group.visible = false;
  group.scale.setScalar(0.0001);

  const uTime = uniform(0.0);
  const uPower = uniform(0.0);
  const uSurge = uniform(0.0);
  const cCore = new THREE.Color(coreColorHex);
  const cSheath = new THREE.Color(sheathColorHex);

  // 1. Incandescent TSL HDR Plasma Core with High-Speed Energy Waves
  let coreMat;
  let coreIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fres = pow(max(float(0.0001), ndv), float(1.45));
    const endFade = smoothstep(0.0, 0.035, pUv.y).mul(tslRevSmooth(0.96, 1.0, pUv.y));

    const waveFast = pow(
      max(float(0.0001), sin(pUv.y.mul(56.0).sub(uTime.mul(36.0))).mul(0.5).add(0.5)),
      float(3.2)
    );
    const waveShock = pow(
      max(float(0.0001), sin(pUv.y.mul(16.0).sub(uTime.mul(18.0))).mul(0.5).add(0.5)),
      float(4.5)
    );

    const col = mix(
      vec3(cCore.r, cCore.g, cCore.b),
      vec3(1.0, 1.0, 1.0),
      clamp(fres.mul(0.75).add(waveFast.mul(0.45)), 0.0, 1.0)
    ).mul(float(2.65).add(waveFast.mul(1.25)).add(waveShock.mul(1.55)).add(uSurge.mul(1.15)));

    coreMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    coreMat.colorNode = col;
    coreMat.opacityNode = clamp(fres.mul(endFade).mul(uPower).mul(1.06), 0.0, 0.98);
    coreIsTsl = true;
  } catch (_) {
    coreMat = new THREE.MeshBasicMaterial({
      color: coreColorHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadius * 0.86, coreRadius * 1.10, totalLen, 14, 1, true),
    coreMat
  );
  coreMesh.position.copy(midPt);
  coreMesh.quaternion.copy(beamQuat);
  coreMesh.renderOrder = 6;
  coreMesh.frustumCulled = false;
  group.add(coreMesh);

  // 2. Volumetric Fresnel Helical Ionization Sheath (Zero Hard Cylinder Edge!)
  let sheathMat;
  let sheathIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const softEdge = pow(max(float(0.0001), ndv), float(2.85));
    const endFade = smoothstep(0.0, 0.04, pUv.y).mul(tslRevSmooth(0.95, 1.0, pUv.y));

    const helixA = sin(pUv.x.mul(18.8495).add(pUv.y.mul(44.0)).sub(uTime.mul(26.0))).mul(0.5).add(0.5);
    const helixB = sin(pUv.x.mul(-12.5663).add(pUv.y.mul(28.0)).sub(uTime.mul(19.0))).mul(0.5).add(0.5);
    const strands = pow(max(float(0.0001), helixA.mul(0.6).add(helixB.mul(0.4))), float(2.2));

    const sCol = mix(
      vec3(cSheath.r, cSheath.g, cSheath.b),
      vec3(0.84, 0.98, 1.0),
      strands
    ).mul(float(1.35).add(strands.mul(1.25)).add(uSurge.mul(0.82)));

    sheathMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    sheathMat.colorNode = sCol;
    sheathMat.opacityNode = clamp(
      softEdge.mul(float(0.28).add(strands.mul(0.46))).mul(endFade).mul(uPower),
      0.0,
      0.72
    );
    sheathIsTsl = true;
  } catch (_) {
    sheathMat = new THREE.MeshBasicMaterial({
      color: sheathColorHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const sheathMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(sheathRadius * 0.72, sheathRadius * 1.15, totalLen, 16, 1, true),
    sheathMat
  );
  sheathMesh.position.copy(midPt);
  sheathMesh.quaternion.copy(beamQuat);
  sheathMesh.renderOrder = 6;
  sheathMesh.frustumCulled = false;
  group.add(sheathMesh);

  // 3. Optional Atmospheric Rayleigh Air-Scattering Cone (vanishes cleanly in LEO vacuum!)
  let airConeMat = null;
  let airConeIsTsl = false;
  if (withAirCone) {
    const airEnd = new THREE.Vector3().lerpVectors(startPos, endPos, 0.56);
    const airMid = new THREE.Vector3().addVectors(startPos, airEnd).multiplyScalar(0.5);
    const airLen = startPos.distanceTo(airEnd);
    try {
      const pUv = uv();
      const N = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));
      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      const softRay = pow(max(float(0.0001), ndv), float(2.5));
      const vacuumFade = smoothstep(0.0, 0.14, pUv.y).mul(tslRevSmooth(0.58, 1.0, pUv.y));
      const turb = sin(pUv.y.mul(22.0).sub(uTime.mul(16.0))).mul(0.14).add(0.86);

      airConeMat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      airConeMat.colorNode = vec3(0.24, 0.78, 1.32).mul(turb).mul(float(1.0).add(uSurge.mul(0.60)));
      airConeMat.opacityNode = clamp(softRay.mul(vacuumFade).mul(uPower).mul(0.32), 0.0, 0.42);
      airConeIsTsl = true;
    } catch (_) {
      airConeMat = new THREE.MeshBasicMaterial({
        color: sheathColorHex,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      });
    }
    const airMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(sheathRadius * 3.0, sheathRadius * 1.35, airLen, 16, 1, true),
      airConeMat
    );
    airMesh.position.copy(airMid);
    airMesh.quaternion.copy(beamQuat);
    airMesh.renderOrder = 5;
    airMesh.frustumCulled = false;
    group.add(airMesh);
  }

  // 4. Compression Energy Collars racing along the laser shaft
  const actualCollars = isMobile ? Math.max(2, Math.floor(collarCount * 0.6)) : collarCount;
  const collarGeo = new THREE.TorusGeometry(sheathRadius * 1.16, 0.045, 8, 26);
  collarGeo.rotateX(Math.PI * 0.5);
  const collars = [];
  for (let c = 0; c < actualCollars; c++) {
    const cMat = new THREE.MeshBasicMaterial({
      color: c % 2 === 0 ? coreColorHex : sheathColorHex,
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
    collars.push({ mesh: m, mat: cMat, phase: c / actualCollars });
  }

  // 5. High-Speed Photonic Energy Packets
  const pktCount = isMobile ? 3 : 5;
  const packets = [];
  for (let i = 0; i < pktCount; i++) {
    const pMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: coreColorHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(pMat);
    sp.scale.setScalar(coreRadius * 5.2 + (i % 2) * 0.35);
    sp.renderOrder = 7;
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / pktCount });
  }

  // 6. Start & End Anamorphic Optical Glints
  const startGlintMat = new THREE.SpriteMaterial({
    map: streakTex,
    color: sheathColorHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const startGlint = new THREE.Sprite(startGlintMat);
  startGlint.position.copy(startPos);
  startGlint.scale.set(sheathRadius * 9.0, sheathRadius * 2.0, 1.0);
  startGlint.renderOrder = 7;
  group.add(startGlint);

  const endGlintMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: coreColorHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const endGlint = new THREE.Sprite(endGlintMat);
  endGlint.position.copy(endPos);
  endGlint.scale.setScalar(sheathRadius * 4.5);
  endGlint.renderOrder = 7;
  group.add(endGlint);

  return {
    group,
    update(t, powerVal, surgeVal = 0.0) {
      const p = clamp01(powerVal);
      const s = clamp01(surgeVal);
      const active = p > 0.008;
      group.visible = active;
      group.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) return;

      uTime.value = t;
      uPower.value = p;
      uSurge.value = s;

      const shimmer = 0.92 + 0.08 * Math.sin(t * 22.0);
      coreMesh.scale.set(1.0 + s * 0.30, 1.0, 1.0 + s * 0.30);
      sheathMesh.scale.set(1.0 + s * 0.42, 1.0, 1.0 + s * 0.42);

      if (!coreIsTsl) coreMat.opacity = p * 0.92 * shimmer;
      if (!sheathIsTsl) sheathMat.opacity = p * 0.34 * shimmer;
      if (airConeMat && !airConeIsTsl) airConeMat.opacity = p * 0.22 * shimmer;

      for (let c = 0; c < collars.length; c++) {
        const col = collars[c];
        const f = (col.phase + t * (packetSpeed * 0.78)) % 1.0;
        col.mesh.position.lerpVectors(startPos, endPos, f);
        const env = Math.sin(f * Math.PI);
        const rSc = 0.56 + f * 0.62 + s * 0.42;
        col.mesh.scale.set(rSc, 1.0, rSc);
        col.mat.opacity = p * env * (0.42 + s * 0.36);
      }

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        const f = (pk.phase + t * packetSpeed) % 1.0;
        pk.sp.position.lerpVectors(startPos, endPos, f);
        pk.mat.opacity = p * Math.sin(f * Math.PI) * (0.74 + s * 0.24);
      }

      startGlintMat.opacity = p * (0.64 + s * 0.28) * shimmer;
      endGlintMat.opacity = p * (0.58 + s * 0.26) * shimmer;
    }
  };
}

// ============================================================================
// 7. HOLLYWOOD IMAX STAGE 3 VOLUMETRIC CLOUD-BREACH SYSTEM (UPLINK ASCENT)
//    5-6 Stacked Worley-FBM Cloud Slabs + Upper Cirrus + 2 Shockwave Discs
//    + 18 Swirling 3D Cloud Wall Billows pushed radially outward 360°!
// ============================================================================
function buildHollywoodCloudBreachSystem({ cumulusTex, billowTex, glowTex, streakTex, isMobile = false }) {
  const breachCenter = new THREE.Vector3(-5.8, 57.5, 120.7);
  const root = new THREE.Group();
  root.position.copy(breachCenter);
  root.visible = false;
  root.scale.setScalar(0.0001);

  const uTime = uniform(0.0);
  const uBreach = uniform(0.0);
  const uBeamEnergy = uniform(0.0);
  const uDeckVis = uniform(0.0);

  // Align each cloud slab's center directly along the OGS -> Gateway uplink axis
  const upDir = new THREE.Vector3().subVectors(GATEWAY_RX_PORT, OPT_EMITTER_POS).normalize();
  const slopeXPerY = upDir.x / upDir.y;
  const slopeZPerY = upDir.z / upDir.y;

  const layerSpecs = isMobile
    ? [
        { dy:  16.5, span: 265, heightT: 1.00, uvScale: 3.4, holeMul: 1.32, rot: 0.7, dens: 0.50, isCirrus: true },
        { dy:   7.0, span: 245, heightT: 0.94, uvScale: 2.8, holeMul: 1.12, rot: 2.4, dens: 0.88, isCirrus: false },
        { dy:   0.0, span: 235, heightT: 0.52, uvScale: 2.5, holeMul: 1.00, rot: 1.2, dens: 0.96, isCirrus: false },
        { dy:  -7.0, span: 225, heightT: 0.08, uvScale: 2.3, holeMul: 0.88, rot: 0.3, dens: 0.88, isCirrus: false }
      ]
    : [
        { dy:  18.0, span: 280, heightT: 1.00, uvScale: 3.6, holeMul: 1.38, rot: 0.75, dens: 0.48, isCirrus: true },
        { dy:   8.4, span: 265, heightT: 1.00, uvScale: 3.1, holeMul: 1.20, rot: 4.10, dens: 0.86, isCirrus: false },
        { dy:   4.2, span: 255, heightT: 0.82, uvScale: 2.9, holeMul: 1.10, rot: 3.05, dens: 0.94, isCirrus: false },
        { dy:   0.0, span: 248, heightT: 0.54, uvScale: 2.6, holeMul: 1.02, rot: 2.00, dens: 0.98, isCirrus: false },
        { dy:  -4.2, span: 240, heightT: 0.26, uvScale: 2.4, holeMul: 0.94, rot: 1.05, dens: 0.94, isCirrus: false },
        { dy:  -8.4, span: 232, heightT: 0.00, uvScale: 2.2, holeMul: 0.86, rot: 0.15, dens: 0.86, isCirrus: false }
      ];

  const fallbackMats = [];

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

      const holeRad = float(0.010).add(uBreach.mul(float(0.118 * spec.holeMul)));
      const pushField = exp(max(float(0.0), r.sub(holeRad)).mul(-9.2)).mul(uBreach);
      const pushDist = pushField.mul(float(0.072 * spec.holeMul));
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

      const drift = vec2(uTime.mul(0.006), uTime.mul(-0.0045));
      const sampleUvA = dSwirl.mul(float(spec.uvScale)).add(vec2(0.5, 0.5)).add(drift);
      const sampleUvB = dSwirl
        .mul(float(spec.uvScale * 1.92))
        .add(vec2(0.37, 0.71))
        .sub(drift.mul(1.65));

      const cAVal = texture(cumulusTex, sampleUvA);
      const cBVal = texture(cumulusTex, sampleUvB);

      const edgeWarp = cAVal.g.sub(0.5).mul(0.032).add(cBVal.r.sub(0.5).mul(0.020));
      const rOrganic = r.add(edgeWarp);

      const cavityMask = smoothstep(holeRad.sub(0.014), holeRad.add(0.042), rOrganic);
      const horizonFade = tslRevSmooth(0.24, 0.48, r);

      const rimDist = rOrganic.sub(holeRad.add(0.032));
      const rimPileup = exp(rimDist.mul(rimDist).mul(-520.0)).mul(uBreach);

      const baseNoise = cAVal.r.mul(0.68).add(cBVal.g.mul(0.32));
      const thick = cAVal.b.mul(0.70).add(cBVal.r.mul(0.30));

      const cloudCut = spec.isCirrus
        ? smoothstep(0.38, 0.80, baseNoise.add(rimPileup.mul(0.42)))
        : smoothstep(0.24, 0.72, baseNoise.add(rimPileup.mul(0.55)));

      const camDist = length(cameraPosition.sub(positionWorld));
      const camSoft = smoothstep(3.0, 12.5, camDist);

      const undersideCol = vec3(0.24, 0.34, 0.48);
      const midShadowCol = vec3(0.58, 0.68, 0.82);
      const sunlitTopCol = vec3(0.96, 0.97, 0.99);

      const baseLit = mix(
        mix(undersideCol, midShadowCol, float(spec.heightT)),
        sunlitTopCol,
        clamp(float(spec.heightT * 0.72).add(float(1.0).sub(thick).mul(0.32)), 0.0, 1.0)
      );

      const sunFacing = clamp(dot(dir2, vec2(0.84, -0.54)).mul(0.5).add(0.5), 0.0, 1.0);
      const silverLining = vec3(1.0, 0.96, 0.88)
        .mul(pow(max(float(0.0001), sunFacing), float(2.4)))
        .mul(float(0.10 + spec.heightT * 0.16));

      const distFromEdge = max(float(0.0), rOrganic.sub(holeRad));
      const innerLaserGlow = exp(distFromEdge.mul(-16.0))
        .add(rimPileup.mul(0.65))
        .mul(uBeamEnergy);
      const laserScatterCol = mix(vec3(0.18, 0.74, 1.38), vec3(0.86, 0.98, 1.48), rimPileup)
        .mul(innerLaserGlow)
        .mul(float(0.55).add(float(1.0).sub(thick).mul(0.42)));

      const finalCol = baseLit.add(silverLining).add(laserScatterCol);
      const finalAlpha = clamp(
        cloudCut.mul(cavityMask).mul(horizonFade).mul(camSoft).mul(float(spec.dens)).mul(uDeckVis),
        0.0,
        spec.isCirrus ? 0.50 : 0.86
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
        color: spec.heightT > 0.5 ? 0xf4f9ff : 0x6b82a0,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false
      });
    }

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(spec.dy * slopeXPerY, spec.dy, spec.dy * slopeZPerY);
    mesh.renderOrder = 3;
    mesh.frustumCulled = false;
    root.add(mesh);
    if (!isTsl) fallbackMats.push({ mat, dens: spec.dens });
  }

  // 2 Expanding TSL Supersonic Vapor Shockwave Discs (Zero negative pow() -> WGSL safe!)
  const shockRings = [];
  for (let s = 0; s < 2; s++) {
    const sGeo = new THREE.PlaneGeometry(112.0, 112.0, 1, 1);
    sGeo.rotateX(-Math.PI * 0.5);
    const uRingRad = uniform(0.04);
    const uRingAlpha = uniform(0.0);
    let sMat;
    let sIsTsl = false;
    try {
      const pUv = uv();
      const d = pUv.sub(vec2(0.5, 0.5));
      const r = max(float(0.0001), length(d));
      const nTex = texture(cumulusTex, pUv.mul(3.4).add(vec2(uTime.mul(0.04), float(s * 0.37))));
      const rPerturb = r.add(nTex.g.sub(0.5).mul(0.026));
      const rDiff = rPerturb.sub(uRingRad);
      const band = exp(rDiff.mul(rDiff).mul(float(s === 0 ? -920.0 : -460.0)));
      const trail = smoothstep(uRingRad.sub(0.11), uRingRad, rPerturb).mul(
        tslRevSmooth(uRingRad, uRingRad.add(0.045), rPerturb)
      );
      const ringCol = mix(vec3(0.45, 0.88, 1.38), vec3(1.0, 1.0, 1.0), band);
      sMat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      sMat.colorNode = ringCol.mul(1.28);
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
    const sDy = s === 0 ? 2.0 : -3.4;
    const sMesh = new THREE.Mesh(sGeo, sMat);
    sMesh.position.set(sDy * slopeXPerY, sDy, sDy * slopeZPerY);
    sMesh.renderOrder = 5;
    sMesh.frustumCulled = false;
    root.add(sMesh);
    shockRings.push({ mesh: sMesh, mat: sMat, uRingRad, uRingAlpha, isTsl: sIsTsl, lag: s * 0.16 });
  }

  // 18 3D Volumetric Cloud Wall Billows pushed radially outward 360°
  const billowCount = isMobile ? 12 : 18;
  const wallBillows = [];
  for (let b = 0; b < billowCount; b++) {
    const ang = (b / billowCount) * Math.PI * 2.0 + hash2D(b, 2.1) * 0.26;
    const bMat = new THREE.SpriteMaterial({
      map: billowTex,
      color: b % 2 === 0 ? 0xe0f2fe : 0xf4f9ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(bMat);
    const baseY = (hash2D(b, 5.7) - 0.5) * 14.0;
    const baseSz = 15.0 + hash2D(b, 8.3) * 13.0;
    sp.scale.set(baseSz * 1.45, baseSz * 0.85, 1.0);
    sp.renderOrder = 4;
    root.add(sp);
    wallBillows.push({
      sp,
      mat: bMat,
      ang,
      baseY,
      baseSz,
      radBias: hash2D(b, 3.9) * 5.0,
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
  breachGlowSprite.scale.set(34.0, 22.0, 1.0);
  breachGlowSprite.renderOrder = 5;
  root.add(breachGlowSprite);

  const breachFlareMat = new THREE.SpriteMaterial({
    map: streakTex,
    color: 0xe0f8ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const breachFlareSprite = new THREE.Sprite(breachFlareMat);
  breachFlareSprite.scale.set(48.0, 8.0, 1.0);
  breachFlareSprite.renderOrder = 6;
  root.add(breachFlareSprite);

  return {
    root,
    update({ t, cameraPos, cloudBreach, uplinkPower, deckVis }) {
      const vis = clamp01(deckVis);
      const active = vis > 0.008;
      root.visible = active;
      root.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) return;

      const br = clamp01(cloudBreach);
      const beamEnergy = clamp01(uplinkPower * 0.75 + br * 0.65);
      const camY = cameraPos ? cameraPos.y : 25.0;

      uTime.value = t;
      uBreach.value = br;
      uBeamEnergy.value = beamEnergy;
      uDeckVis.value = vis;

      for (let i = 0; i < fallbackMats.length; i++) {
        fallbackMats[i].mat.opacity = vis * fallbackMats[i].dens * 0.48 * (1.0 - br * 0.28);
      }

      for (let s = 0; s < shockRings.length; s++) {
        const sr = shockRings[s];
        const localP = clamp01((br - sr.lag) / Math.max(0.15, 1.0 - sr.lag));
        const expandEase = 1.0 - Math.pow(1.0 - localP, 2.4);
        const radUv = 0.032 + expandEase * 0.44;
        const ringAlpha = Math.sin(localP * Math.PI) * vis * (s === 0 ? 0.88 : 0.64);
        sr.uRingRad.value = radUv;
        sr.uRingAlpha.value = ringAlpha;
        if (!sr.isTsl) {
          sr.mat.opacity = ringAlpha * 0.55;
          sr.mesh.scale.setScalar(0.18 + expandEase * 1.15);
        }
      }

      const ringRadiusBase = 7.5 + br * 22.0;
      for (let b = 0; b < wallBillows.length; b++) {
        const wb = wallBillows[b];
        const a = wb.ang + br * 0.45 * wb.swirlDir + t * 0.06 * wb.swirlDir;
        const rad = ringRadiusBase + wb.radBias * (0.65 + br * 0.65);
        const curlLift = br * 5.2 * (wb.baseY >= 0 ? 1.0 : -0.42);
        const localY = wb.baseY + curlLift;
        wb.sp.position.set(
          localY * slopeXPerY + Math.cos(a) * rad,
          localY,
          localY * slopeZPerY + Math.sin(a) * rad
        );
        const scGrow = 1.0 + br * 0.55;
        wb.sp.scale.set(wb.baseSz * 1.45 * scGrow, wb.baseSz * 0.85 * scGrow, 1.0);
        const distY = Math.abs(camY - (breachCenter.y + localY));
        const nearFade = clamp01((distY - 1.8) / 6.5);
        wb.mat.opacity = vis * (0.24 + br * 0.48) * (0.45 + 0.55 * nearFade);
      }

      const flashBell = Math.sin(br * Math.PI);
      const shimmer = 0.90 + 0.10 * Math.sin(t * 21.0);
      breachGlowMat.opacity = vis * (0.18 + flashBell * 0.44) * shimmer;
      breachGlowSprite.scale.set(24.0 + br * 22.0, 15.0 + br * 12.0, 1.0);
      breachFlareMat.opacity = vis * flashBell * 0.52 * shimmer;
      breachFlareSprite.scale.set(32.0 + br * 30.0, 4.8 + flashBell * 4.4, 1.0);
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
// 8. 3D AEROSPACE PBR GROUND COMPLEX (OGS DOME + AO/PAT LAB + COUDÉ BRIDGE)
// ============================================================================
function createOpticalBreadboardTex() {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, s, s);
  ctx.fillStyle = '#090f1d';
  for (let y = 8; y < s; y += 16) {
    for (let x = 8; x < s; x += 16) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 4);
  tex.needsUpdate = true;
  return tex;
}

function buildFallbackOgsObservatory() {
  const grp = new THREE.Group();

  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.80,
    metalness: 0.08
  });
  const domeMat = new THREE.MeshStandardMaterial({
    color: 0xe8eef6,
    roughness: 0.34,
    metalness: 0.36
  });
  const darkSteelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.38,
    metalness: 0.78
  });

  // Cylindrical Concrete Tower Base
  const baseTower = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.6, 5.2, 32), concreteMat);
  baseTower.position.y = 2.6;
  baseTower.castShadow = true;
  baseTower.receiveShadow = true;
  grp.add(baseTower);

  // Exterior Observation Catwalk Ring
  const catwalk = new THREE.Mesh(new THREE.CylinderGeometry(6.3, 6.3, 0.28, 32), darkSteelMat);
  catwalk.position.y = 5.2;
  grp.add(catwalk);

  // Hemispherical Clamshell Dome
  const domeShell = new THREE.Mesh(
    new THREE.SphereGeometry(5.15, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.52),
    domeMat
  );
  domeShell.position.y = 5.2;
  domeShell.castShadow = true;
  grp.add(domeShell);

  // Open Optical Aperture Slit & Internal Telescope Barrel
  const slitBox = new THREE.Mesh(new THREE.BoxGeometry(1.75, 4.4, 5.2), darkSteelMat);
  slitBox.position.set(0, 7.6, 1.4);
  grp.add(slitBox);

  const scopeTube = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 4.2, 20), darkSteelMat);
  scopeTube.position.set(0, 7.8, 0.3);
  scopeTube.rotation.x = -0.12;
  grp.add(scopeTube);

  const lensMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.65,
    roughness: 0.08,
    metalness: 0.85
  });
  const lensMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.14, 24), lensMat);
  lensMesh.position.set(0, 9.85, 0.05);
  grp.add(lensMesh);

  return grp;
}

/**
 * 3D Aerospace PBR AO/PAT Optical Laboratory integrated with the OGS Observatory
 * via a roofed Coudé Optical Bridge:
 *   • Sloped snow-shedding titanium roof + storm glass pavilion walls
 *   • M6 perforated optical breadboard table on vibration-isolation pneumatic legs
 *   • Symmetric 19-Element Hexagonal Dielectric Deformable Mirror Array mounted on
 *     19 Titanium Piezo Actuators (zero flat 2D emissive stickers!)
 *   • Left & Right 2-Axis Gimbal PAT Steering Mirrors with micrometer adjuster knobs
 *   • Active internal 1,550 nm optical test beam & warm-cool laboratory lighting
 */
function buildAerospaceAoPatLab(glowTex) {
  const labGroup = new THREE.Group();
  labGroup.position.copy(AO_PAT_LAB_POS);

  const breadboardTex = createOpticalBreadboardTex();

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.34,
    metalness: 0.82
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.72
  });
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xdbe6f2,
    roughness: 0.18,
    metalness: 0.94
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd9a74a,
    roughness: 0.28,
    metalness: 0.88
  });
  const glassWallMat = new THREE.MeshPhysicalMaterial({
    color: 0x9bd0f5,
    roughness: 0.08,
    metalness: 0.08,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false
  });

  // 1. Concrete Foundation Ring & Floor Deck
  const floorDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(4.65, 4.90, 0.45, 32),
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72, metalness: 0.18 })
  );
  floorDeck.position.y = 0.22;
  floorDeck.receiveShadow = true;
  labGroup.add(floorDeck);

  // 2. Curved Storm-Glass Pavilion Wall + 8 Structural Steel Mullions
  const glassCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(4.42, 4.42, 4.35, 32, 1, true),
    glassWallMat
  );
  glassCyl.position.y = 2.60;
  labGroup.add(glassCyl);

  const mullionGeo = new THREE.BoxGeometry(0.14, 4.45, 0.16);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2.0 + Math.PI / 8.0;
    const m = new THREE.Mesh(mullionGeo, titaniumMat);
    m.position.set(Math.cos(a) * 4.44, 2.62, Math.sin(a) * 4.44);
    m.rotation.y = -a;
    labGroup.add(m);
  }

  // 3. Sloped Conical Snow-Shedding Roof + Rim Collar + Telemetry Beacon
  const roofRing = new THREE.Mesh(new THREE.TorusGeometry(4.62, 0.14, 12, 36), titaniumMat);
  roofRing.rotation.x = Math.PI * 0.5;
  roofRing.position.y = 4.80;
  labGroup.add(roofRing);

  const slopedRoof = new THREE.Mesh(new THREE.ConeGeometry(5.12, 1.55, 32), roofMat);
  slopedRoof.position.y = 5.56;
  slopedRoof.castShadow = true;
  labGroup.add(slopedRoof);

  const roofBeaconMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const roofBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), roofBeaconMat);
  roofBeacon.position.y = 6.42;
  labGroup.add(roofBeacon);

  // 4. Roofed Coudé Optical Bridge connecting AO/PAT Lab directly into the OGS Dome Tower!
  const bridgeStart = new THREE.Vector3(-4.2, 2.4, -1.8);
  const bridgeEnd = new THREE.Vector3(
    OGS_DOME_POS.x - AO_PAT_LAB_POS.x + 4.4,
    2.4,
    OGS_DOME_POS.z - AO_PAT_LAB_POS.z + 1.5
  );
  const bridgeVec = new THREE.Vector3().subVectors(bridgeEnd, bridgeStart);
  const bridgeLen = Math.max(2.0, bridgeVec.length() + 1.4);
  const bridgeMid = new THREE.Vector3().addVectors(bridgeStart, bridgeEnd).multiplyScalar(0.5);
  const bridgeYaw = Math.atan2(bridgeVec.x, bridgeVec.z);

  const bridgeGroup = new THREE.Group();
  bridgeGroup.position.copy(bridgeMid);
  bridgeGroup.rotation.y = bridgeYaw;
  const bridgeFloor = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.24, bridgeLen), titaniumMat);
  bridgeFloor.position.y = -1.25;
  bridgeGroup.add(bridgeFloor);
  const bridgeRoof = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.26, bridgeLen), roofMat);
  bridgeRoof.position.y = 1.45;
  bridgeGroup.add(bridgeRoof);
  const bridgeGlassL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, bridgeLen - 0.3), glassWallMat);
  bridgeGlassL.position.x = -1.18;
  bridgeGroup.add(bridgeGlassL);
  const bridgeGlassR = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, bridgeLen - 0.3), glassWallMat);
  bridgeGlassR.position.x = 1.18;
  bridgeGroup.add(bridgeGlassR);
  labGroup.add(bridgeGroup);

  // 5. Optical Breadboard Table (M6 Grid) on 4 Pneumatic Vibration-Isolation Legs
  const tableTop = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 0.26, 2.9),
    new THREE.MeshStandardMaterial({
      map: breadboardTex,
      color: 0x94a3b8,
      roughness: 0.42,
      metalness: 0.72
    })
  );
  tableTop.position.set(0, 1.48, 0);
  tableTop.receiveShadow = true;
  labGroup.add(tableTop);

  const legGeo = new THREE.CylinderGeometry(0.15, 0.18, 1.05, 14);
  const legCoords = [
    [-2.3, 0.92, -1.05],
    [ 2.3, 0.92, -1.05],
    [-2.3, 0.92,  1.05],
    [ 2.3, 0.92,  1.05]
  ];
  for (let i = 0; i < legCoords.length; i++) {
    const leg = new THREE.Mesh(legGeo, titaniumMat);
    leg.position.set(legCoords[i][0], legCoords[i][1], legCoords[i][2]);
    labGroup.add(leg);
  }

  // 6. 19-Element Symmetric Honeycomb Dielectric Deformable Mirror Array + Piezo Actuators
  const dmRig = new THREE.Group();
  dmRig.position.set(0.0, 2.86, -0.58);
  labGroup.add(dmRig);

  const dmBackplate = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.58, 0.22, 24), titaniumMat);
  dmBackplate.rotation.x = Math.PI * 0.5;
  dmBackplate.position.z = -0.32;
  dmRig.add(dmBackplate);

  // Vertical Pedestal Support anchoring the Deformable Mirror Rig to the optical bench
  const dmPedestal = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.32, 0.36), titaniumMat);
  dmPedestal.position.set(0, -0.82, -0.32);
  dmRig.add(dmPedestal);

  const hexRadius = 0.255;
  const hexPitchX = hexRadius * 1.84;
  const hexPitchY = hexRadius * 1.59;
  const hexGeo = new THREE.CylinderGeometry(hexRadius, hexRadius, 0.065, 6);
  hexGeo.rotateX(Math.PI * 0.5);
  const piezoGeo = new THREE.CylinderGeometry(0.048, 0.056, 0.28, 10);
  piezoGeo.rotateX(Math.PI * 0.5);

  const hexMirrorMat = new THREE.MeshPhysicalMaterial({
    color: 0xbce6ff,
    emissive: 0x082f49,
    emissiveIntensity: 0.14,
    roughness: 0.08,
    metalness: 0.94,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05
  });

  // Exact Symmetric Axial Hex Coordinates (1 center + 6 ring-1 + 12 ring-2 = 19 mirrors)
  const hexSegments = [];
  for (let q = -2; q <= 2; q++) {
    const rMin = Math.max(-2, -q - 2);
    const rMax = Math.min(2, -q + 2);
    for (let r = rMin; r <= rMax; r++) {
      const hx = hexPitchX * (q + r * 0.5);
      const hy = hexPitchY * r;
      const segGroup = new THREE.Group();
      segGroup.position.set(hx, hy, 0.0);

      const mirrorMesh = new THREE.Mesh(hexGeo, hexMirrorMat);
      mirrorMesh.castShadow = true;
      segGroup.add(mirrorMesh);

      const piezoRod = new THREE.Mesh(piezoGeo, chromeMat);
      piezoRod.position.z = -0.17;
      segGroup.add(piezoRod);

      dmRig.add(segGroup);
      hexSegments.push({
        group: segGroup,
        phase: q * 0.95 + r * 1.35
      });
    }
  }

  // 7. Left & Right 2-Axis PAT Gimbal Steering Mirrors with Micrometer Knobs
  const buildPatGimbal = (xPos, yawAng) => {
    const gRoot = new THREE.Group();
    gRoot.position.set(xPos, 2.52, 0.45);
    gRoot.rotation.y = yawAng;

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.92, 14), titaniumMat);
    post.position.y = -0.52;
    gRoot.add(post);

    const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.058, 10, 28, Math.PI * 1.15), titaniumMat);
    yoke.rotation.z = Math.PI * 0.925;
    gRoot.add(yoke);

    const gimbalHead = new THREE.Group();
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.14, 24), titaniumMat);
    housing.rotation.x = Math.PI * 0.5;
    gimbalHead.add(housing);

    const mirrorFace = new THREE.Mesh(new THREE.CylinderGeometry(0.50, 0.50, 0.05, 24), chromeMat);
    mirrorFace.rotation.x = Math.PI * 0.5;
    mirrorFace.position.z = 0.06;
    gimbalHead.add(mirrorFace);

    // Brass micrometer adjuster knobs
    const knobA = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 10), brassMat);
    knobA.position.set(0.66, 0.0, 0.0);
    knobA.rotation.z = Math.PI * 0.5;
    gimbalHead.add(knobA);

    const knobB = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.18, 10), brassMat);
    knobB.position.set(0.0, 0.66, 0.0);
    gimbalHead.add(knobB);

    gRoot.add(gimbalHead);
    labGroup.add(gRoot);
    return gimbalHead;
  };

  const patMirrorLeft = buildPatGimbal(-1.95, 0.58);
  const patMirrorRight = buildPatGimbal(1.95, -0.58);

  // 8. Internal Optical Calibration Laser Beams connecting PAT Mirrors -> Deformable Mirror -> Coudé Bridge
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const makeLabBeam = (pA, pB, rad = 0.045) => {
    const dv = new THREE.Vector3().subVectors(pB, pA);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, dv.length(), 10, 1, true), beamMat);
    m.position.addVectors(pA, pB).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dv.clone().normalize());
    labGroup.add(m);
    return m;
  };
  makeLabBeam(new THREE.Vector3(1.95, 2.52, 0.45), new THREE.Vector3(0.0, 2.86, -0.52), 0.042);
  makeLabBeam(new THREE.Vector3(0.0, 2.86, -0.52), new THREE.Vector3(-1.95, 2.52, 0.45), 0.048);
  makeLabBeam(new THREE.Vector3(-1.95, 2.52, 0.45), bridgeEnd, 0.056);

  const dmGlintMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const dmGlint = new THREE.Sprite(dmGlintMat);
  dmGlint.position.set(0.0, 2.86, -0.42);
  dmGlint.scale.set(1.6, 1.6, 1.0);
  labGroup.add(dmGlint);

  // Crisp Interior Aerospace Lab Lighting so metallic mirrors & actuators shine cleanly in 3D
  const labLight = new THREE.PointLight(0xbce8ff, 3.2, 16.0, 1.5);
  labLight.position.set(0.0, 4.15, 1.65);
  labGroup.add(labLight);

  return {
    group: labGroup,
    update(t, aoPatPower) {
      const p = clamp01(aoPatPower);
      beamMat.opacity = p * 0.78;
      dmGlintMat.opacity = p * (0.55 + 0.20 * Math.sin(t * 14.0));
      labLight.intensity = 2.4 + p * 1.4;
      hexMirrorMat.emissiveIntensity = 0.10 + p * 0.24;

      // Subtle sub-micron Piezo wavefront correction actuation
      for (let i = 0; i < hexSegments.length; i++) {
        const hs = hexSegments[i];
        hs.group.position.z = Math.sin(t * 4.2 + hs.phase) * 0.032 * (0.25 + p * 0.75);
        hs.group.rotation.x = Math.cos(t * 3.1 + hs.phase) * 0.04 * p;
        hs.group.rotation.y = Math.sin(t * 2.7 + hs.phase) * 0.04 * p;
      }

      // Micro-radian PAT precision tracking gimballing
      patMirrorLeft.rotation.x = Math.sin(t * 2.1) * 0.07 * p;
      patMirrorLeft.rotation.y = Math.cos(t * 1.7) * 0.07 * p;
      patMirrorRight.rotation.x = -Math.sin(t * 2.3) * 0.07 * p;
      patMirrorRight.rotation.y = Math.cos(t * 1.9) * 0.07 * p;
    }
  };
}

// ============================================================================
// 9. FALLBACK NASA SPACECRAFT MODELS (NADIR TDRS, SPACE DATA CENTER, RELAYS)
// ============================================================================
function buildFallbackTdrsGateway() {
  const grp = new THREE.Group();

  const goldFoilMat = new THREE.MeshStandardMaterial({
    color: 0xd9a13b,
    roughness: 0.34,
    metalness: 0.86
  });
  const dishMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.36,
    metalness: 0.65,
    side: THREE.DoubleSide
  });
  const solarMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    emissive: 0x0b1f54,
    emissiveIntensity: 0.25,
    roughness: 0.24,
    metalness: 0.72
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.42,
    metalness: 0.82
  });

  // Hexagonal Spacecraft Bus
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 3.2, 6), goldFoilMat);
  grp.add(bus);

  // Underside Nadir Laser Optical Receiver Aperture pointing DOWN toward Earth (-Y)
  const rxCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 0.55, 18), darkMetal);
  rxCollar.position.y = -1.78;
  grp.add(rxCollar);
  const rxLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.54, 0.12, 18),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
  );
  rxLens.position.y = -2.02;
  grp.add(rxLens);

  // Dual Parabolic High-Gain Antennas oriented DOWNWARD (Nadir) facing Earth!
  const makeNadirDish = (xOffset) => {
    const dishRoot = new THREE.Group();
    dishRoot.position.set(xOffset, -0.35, 0.0);

    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, Math.abs(xOffset), 8), darkMetal);
    boom.rotation.z = Math.PI * 0.5;
    boom.position.x = -xOffset * 0.5;
    dishRoot.add(boom);

    // Inverted bowl opening downward toward Earth (-Y)
    const bowl = new THREE.Mesh(
      new THREE.SphereGeometry(2.35, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.34),
      dishMat
    );
    bowl.position.y = 1.65;
    dishRoot.add(bowl);

    // Feed Horn Tripod pointing down into the concave focus
    const feedTip = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.52, 10), goldFoilMat);
    feedTip.position.y = -0.78;
    dishRoot.add(feedTip);

    for (let s = 0; s < 3; s++) {
      const a = (s * Math.PI * 2.0) / 3.0;
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.82, 6), darkMetal);
      strut.position.set(Math.cos(a) * 0.72, -0.15, Math.sin(a) * 0.72);
      strut.lookAt(0, -0.78, 0);
      strut.rotateX(Math.PI * 0.5);
      dishRoot.add(strut);
    }

    // Subtle slight tilt toward Earth/OGS below
    dishRoot.rotation.z = xOffset > 0 ? 0.14 : -0.14;
    grp.add(dishRoot);
  };
  makeNadirDish(-4.4);
  makeNadirDish(4.4);

  // Dual Solar Array Wings
  const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 7.6), solarMat);
  wingL.position.set(0, 0.5, -5.2);
  grp.add(wingL);
  const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 7.6), solarMat);
  wingR.position.set(0, 0.5, 5.2);
  grp.add(wingR);

  return grp;
}

function buildFallbackSpaceDataCenter() {
  const grp = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xdbe5f2,
    roughness: 0.30,
    metalness: 0.78
  });
  const trussMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.42,
    metalness: 0.84
  });
  const solarMat = new THREE.MeshStandardMaterial({
    color: 0x172554,
    emissive: 0x0c1e4a,
    emissiveIntensity: 0.26,
    roughness: 0.22,
    metalness: 0.75
  });

  const coreHull = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 14.5, 20), hullMat);
  coreHull.rotation.z = Math.PI * 0.5;
  grp.add(coreHull);

  const hubNode = new THREE.Mesh(new THREE.SphereGeometry(2.6, 20, 16), trussMat);
  grp.add(hubNode);

  for (let side of [-1, 1]) {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.12, 16.0), solarMat);
    panel.position.set(side * 4.2, 0.0, side * 9.5);
    grp.add(panel);
  }

  return grp;
}

function buildFallbackRelaySat() {
  const grp = new THREE.Group();
  const bus = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 2.2, 2.8),
    new THREE.MeshStandardMaterial({ color: 0xd9a13b, roughness: 0.34, metalness: 0.85 })
  );
  grp.add(bus);
  const solar = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.1, 2.1),
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.25, metalness: 0.75 })
  );
  grp.add(solar);
  return grp;
}

// ============================================================================
// 10. TEXTURE PROBING, MOBILE DOWNSCALING & GLB NORMALIZATION HELPERS
// ============================================================================
function probeTextureStats(tex) {
  if (!tex || !tex.image) return null;
  try {
    const img = tex.image;
    const w = img.width || img.naturalWidth || 0;
    const h = img.height || img.naturalHeight || 0;
    if (w <= 0 || h <= 0) return null;

    const pSize = 48;
    const cv = document.createElement('canvas');
    cv.width = pSize;
    cv.height = pSize;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, pSize, pSize);
    const data = ctx.getImageData(0, 0, pSize, pSize).data;

    let minL = 255;
    let maxL = 0;
    let sumL = 0;
    let sumSat = 0;
    const n = pSize * pSize;
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const l = 0.299 * r + 0.587 * g + 0.114 * b;
      if (l < minL) minL = l;
      if (l > maxL) maxL = l;
      sumL += l;
      sumSat += Math.max(r, g, b) - Math.min(r, g, b);
    }
    const range = maxL - minL;
    const avgL = sumL / n;
    const avgSat = sumSat / n;
    return {
      avgL,
      range,
      avgSat,
      isBlankSolid: range < 14 && avgL > 180
    };
  } catch (_) {
    return null;
  }
}

function maybeDownscaleTexture(tex, maxDim = 2048) {
  if (!tex || !tex.image) return tex;
  try {
    const img = tex.image;
    const w = img.width || img.naturalWidth || 0;
    const h = img.height || img.naturalHeight || 0;
    if (w <= 0 || h <= 0 || Math.max(w, h) <= maxDim) return tex;

    const sc = maxDim / Math.max(w, h);
    const nw = Math.max(64, Math.round(w * sc));
    const nh = Math.max(64, Math.round(h * sc));
    const cv = document.createElement('canvas');
    cv.width = nw;
    cv.height = nh;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, 0, 0, nw, nh);

    const out = new THREE.CanvasTexture(cv);
    out.colorSpace = tex.colorSpace;
    out.wrapS = tex.wrapS;
    out.wrapT = tex.wrapT;
    out.flipY = tex.flipY;
    out.anisotropy = 4;
    out.needsUpdate = true;
    return out;
  } catch (_) {
    return tex;
  }
}

function normalizeGlbToTargetSize(root, targetSize, { centerOnBus = false } = {}) {
  root.updateMatrixWorld(true);
  const fullBox = new THREE.Box3().setFromObject(root);
  const fullSize = new THREE.Vector3();
  const fullCenter = new THREE.Vector3();
  fullBox.getSize(fullSize);
  fullBox.getCenter(fullCenter);
  const maxDim = Math.max(fullSize.x, fullSize.y, fullSize.z, 1e-4);
  const scale = targetSize / maxDim;

  // Optionally center on main central metallic bus rather than long asymmetric solar wings
  let anchorCenter = fullCenter.clone();
  if (centerOnBus) {
    const busBox = new THREE.Box3();
    let busFound = false;
    root.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      const n = String(obj.name || '').toLowerCase();
      if (/solar|wing|panel|array/i.test(n)) return;
      obj.geometry.computeBoundingBox();
      if (obj.geometry.boundingBox) {
        const b = obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld);
        busBox.union(b);
        busFound = true;
      }
    });
    if (busFound && !busBox.isEmpty()) {
      busBox.getCenter(anchorCenter);
    }
  }

  const wrapper = new THREE.Group();
  root.scale.multiplyScalar(scale);
  root.position.sub(anchorCenter.multiplyScalar(scale));
  wrapper.add(root);
  return wrapper;
}

// ============================================================================
// 11. MAIN SPACE DATA CENTER, IMAX EARTH & FSO TELECOM FACTORY
// ============================================================================
export function createSpaceDataCenter({ scene, camera, glowTex, state, onModelAttached = null }) {
  void camera;
  let isDisposed = false;

  const isMobile =
    (state && state.deviceTierInfo && state.deviceTierInfo.isMobile) ||
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const glbCfg = (typeof window !== 'undefined' && window.__COERJ_GLB_ASSETS) || {};
  const earthDiameter = Number(glbCfg.earthSize) || 770.0;
  const earthRadius = earthDiameter * 0.5;

  const streakTex = createAnamorphicStreakTex();
  const starburstTex = createStarburstTex();
  const hexBokehTex = createHexBokehTex();
  const chromaRingTex = createChromaticRingTex();
  const cumulusTex = createSeamlessCumulusTex(isMobile ? 256 : 384);
  const billowTex = createBillowPuffTex();

  // --------------------------------------------------------------------------
  // 11A. GROUND OBSERVATORY COMPLEX GROUP (HIMALAYAN PEAK)
  // --------------------------------------------------------------------------
  const groundGroup = new THREE.Group();
  groundGroup.visible = true;
  scene.add(groundGroup);

  // Embedded Concrete Foundation Pad beneath OGS Dome + AO/PAT Lab
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.78,
    metalness: 0.22
  });
  const mainPad = new THREE.Mesh(new THREE.CylinderGeometry(18.0, 19.6, 0.72, 48), padMat);
  mainPad.position.set(TELEPORT_BASE.x, TELEPORT_BASE.y - 0.36, TELEPORT_BASE.z);
  mainPad.receiveShadow = true;
  groundGroup.add(mainPad);

  // OGS Observatory Mount (holds fallback until ogs-observatory.glb swaps in)
  const ogsMount = new THREE.Group();
  ogsMount.position.copy(OGS_DOME_POS);
  ogsMount.rotation.y = typeof glbCfg.ogsRotY === 'number' ? glbCfg.ogsRotY : -1.52;
  groundGroup.add(ogsMount);

  const fallbackOgs = buildFallbackOgsObservatory();
  ogsMount.add(fallbackOgs);

  // 3D Aerospace PBR AO/PAT Optical Lab + Coudé Bridge
  const aoPatLab = buildAerospaceAoPatLab(glowTex);
  groundGroup.add(aoPatLab.group);

  // Medical Data User Hub on lower ridge + 1,550 nm Optical Fiber Backbone
  const hubGroup = new THREE.Group();
  hubGroup.position.copy(USER_HUB_POS);
  const hubBody = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 4.2, 6.8),
    new THREE.MeshStandardMaterial({ color: 0x263850, roughness: 0.45, metalness: 0.55 })
  );
  hubBody.position.y = 2.1;
  hubBody.castShadow = true;
  hubGroup.add(hubBody);
  const hubWindow = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 1.35, 7.0),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  hubWindow.position.y = 2.75;
  hubGroup.add(hubWindow);
  groundGroup.add(hubGroup);

  const fiberCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(USER_HUB_POS.x + 2.5, USER_HUB_POS.y + 1.2, USER_HUB_POS.z - 2.5),
    new THREE.Vector3(-26.0, 8.6, 152.0),
    new THREE.Vector3(-12.0, 11.4, 140.0),
    new THREE.Vector3(2.2, 13.8, 131.5),
    new THREE.Vector3(AO_PAT_LAB_POS.x - 1.2, AO_PAT_LAB_POS.y + 1.4, AO_PAT_LAB_POS.z + 2.6)
  ]);
  const fiberGeo = new THREE.TubeGeometry(fiberCurve, 64, 0.24, 10, false);
  const fiberMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const fiberMesh = new THREE.Mesh(fiberGeo, fiberMat);
  groundGroup.add(fiberMesh);

  const fiberPulses = [];
  for (let i = 0; i < 6; i++) {
    const pm = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xe0f8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(pm);
    sp.scale.setScalar(1.35);
    groundGroup.add(sp);
    fiberPulses.push({ sp, mat: pm, phase: i / 6 });
  }

  // Stage 3 Hollywood Volumetric Cloud-Breach System hovering over OGS
  const cloudBreachSystem = buildHollywoodCloudBreachSystem({
    cumulusTex,
    billowTex,
    glowTex,
    streakTex,
    isMobile
  });
  groundGroup.add(cloudBreachSystem.root);

  // --------------------------------------------------------------------------
  // 11B. LEO SPACE GROUP (ZERO GALAXY / ZERO MOON — 770m IMAX EARTH + FLEET)
  // --------------------------------------------------------------------------
  const spaceGroup = new THREE.Group();
  spaceGroup.visible = false;
  scene.add(spaceGroup);

  // Crisp Multi-Temperature 3D Pinpoint Starfield (StaticDrawUsage -> Zero CPU cost!)
  const starCount = isMobile ? 680 : 1450;
  const starGeo = new THREE.PlaneGeometry(1.15, 1.15);
  const starMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const starInst = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starInst.frustumCulled = false;
  starInst.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  const sDummy = new THREE.Object3D();
  const sColor = new THREE.Color();
  for (let i = 0; i < starCount; i++) {
    const th = hash2D(i, 1.3) * Math.PI * 2.0;
    const ph = Math.acos(2.0 * hash2D(i, 4.9) - 1.0);
    const rad = 520.0 + hash2D(i, 7.7) * 520.0;
    sDummy.position.set(
      Math.sin(ph) * Math.cos(th) * rad,
      140.0 + Math.cos(ph) * rad * 0.72,
      115.0 + Math.sin(ph) * Math.sin(th) * rad
    );
    sDummy.lookAt(0, 160, 115);
    const sz = 0.35 + Math.pow(hash2D(i, 9.1), 2.4) * 1.95;
    sDummy.scale.setScalar(sz);
    sDummy.updateMatrix();
    starInst.setMatrixAt(i, sDummy.matrix);

    const temp = hash2D(i, 3.3);
    if (temp < 0.28) sColor.setHex(0xbce0ff);
    else if (temp < 0.78) sColor.setHex(0xf8fbff);
    else sColor.setHex(0xffdfa8);
    starInst.setColorAt(i, sColor);
  }
  starInst.instanceMatrix.needsUpdate = true;
  if (starInst.instanceColor) starInst.instanceColor.needsUpdate = true;
  spaceGroup.add(starInst);

  // IMAX 70mm Earth Pivot (Tilted so Asia / Thailand / Europe / Africa face the orbital camera!)
  const earthTiltPivot = new THREE.Group();
  earthTiltPivot.position.copy(EARTH_CENTER);
  earthTiltPivot.rotation.set(0.68, -1.85, -0.24);
  spaceGroup.add(earthTiltPivot);

  const earthSpinGroup = new THREE.Group();
  earthTiltPivot.add(earthSpinGroup);

  const uEarthSunDir = uniform(ORBITAL_EARTH_SUN_DIR.clone());
  const uCloudVis = uniform(1.0);

  const procEarthMaps = createImaxEarthMaps(isMobile);
  const procEarthBundle = createTslImaxEarthMaterial({
    albedoTex: procEarthMaps.albedoTex,
    maskTex: procEarthMaps.maskTex,
    cloudTex: procEarthMaps.cloudTex,
    uSunDir: uEarthSunDir
  });
  const earthGeo = new THREE.SphereGeometry(earthRadius, isMobile ? 64 : 96, isMobile ? 48 : 64);
  const earthMesh = new THREE.Mesh(earthGeo, procEarthBundle.mat);
  earthMesh.renderOrder = 1;
  earthSpinGroup.add(earthMesh);

  const procCloudBundle = createTslImaxCloudMaterial({
    cloudTex: procEarthMaps.cloudTex,
    uSunDir: uEarthSunDir,
    uVis: uCloudVis
  });
  const earthCloudGeo = new THREE.SphereGeometry(earthRadius * 1.006, isMobile ? 48 : 64, isMobile ? 32 : 48);
  const earthCloudMesh = new THREE.Mesh(earthCloudGeo, procCloudBundle.mat);
  earthCloudMesh.renderOrder = 2;
  earthSpinGroup.add(earthCloudMesh);

  // 2-Layer Silky NASA Rayleigh Limb
  const rayleighLimb = buildImaxRayleighLimb(earthRadius, uEarthSunDir);
  earthTiltPivot.add(rayleighLimb);

  // Astrophysical Sun + Dynamic 7-Element Optical Lens Flare
  const solarSystem = buildFastAstrophysicalSun({
    glowTex,
    streakTex,
    starburstTex,
    hexTex: hexBokehTex,
    ringTex: chromaRingTex
  });
  spaceGroup.add(solarSystem.root);

  // TDRS Gateway Satellite Mount (Nadir Dish Orientation)
  const gatewayMount = new THREE.Group();
  gatewayMount.position.copy(GATEWAY_SAT_POS);
  spaceGroup.add(gatewayMount);
  const fallbackGateway = buildFallbackTdrsGateway();
  gatewayMount.add(fallbackGateway);

  // Space Data Center Core Mount
  const dataCenterMount = new THREE.Group();
  dataCenterMount.position.copy(DATA_CENTER_POS);
  spaceGroup.add(dataCenterMount);
  const fallbackDataCenter = buildFallbackSpaceDataCenter();
  dataCenterMount.add(fallbackDataCenter);

  // Dorsal Emerald Laser Port Reflection Glint on Data Center hull
  const dcDorsalGlintMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x34d399,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const dcDorsalGlintSprite = new THREE.Sprite(dcDorsalGlintMat);
  dcDorsalGlintSprite.position.copy(DATA_CENTER_DORSAL_PORT);
  dcDorsalGlintSprite.scale.setScalar(3.6);
  spaceGroup.add(dcDorsalGlintSprite);

  // Relay 1 & Relay 2 Mounts
  const relay1Mount = new THREE.Group();
  relay1Mount.position.copy(RELAY_1_POS);
  spaceGroup.add(relay1Mount);
  const fallbackRelay1 = buildFallbackRelaySat();
  relay1Mount.add(fallbackRelay1);

  const relay2Mount = new THREE.Group();
  relay2Mount.position.copy(RELAY_2_POS);
  spaceGroup.add(relay2Mount);
  const fallbackRelay2 = buildFallbackRelaySat();
  relay2Mount.add(fallbackRelay2);

  // Orbiting Fleet Satellites (GOES-R / Landsat 8)
  const orbitingDefs = [
    { rad: 68.0, yOff: 16.0, ang: 0.65, speed: 0.065, mount: new THREE.Group() },
    { rad: 82.0, yOff: -8.0, ang: 3.45, speed: -0.052, mount: new THREE.Group() }
  ];
  orbitingDefs.forEach((od) => {
    od.mount.add(buildFallbackRelaySat());
    spaceGroup.add(od.mount);
  });

  // --------------------------------------------------------------------------
  // 11C. UNIFIED HIGH-ENERGY LASER NETWORK (OGS UPLINK + OISL + DATA CENTER)
  // --------------------------------------------------------------------------
  // 1. PAT Green Acquisition Beacon (OGS -> TDRS Gateway)
  const beaconDir = new THREE.Vector3().subVectors(GATEWAY_RX_PORT, OPT_EMITTER_POS);
  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const beaconBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.10, 0.14, beaconDir.length(), 10, 1, true),
    beaconMat
  );
  beaconBeam.position.addVectors(OPT_EMITTER_POS, GATEWAY_RX_PORT).multiplyScalar(0.5);
  beaconBeam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), beaconDir.clone().normalize());
  scene.add(beaconBeam);

  // 2. High-Energy 1,550 nm FSO Uplink Laser (OGS -> TDRS Gateway with Air Cone)
  const uplinkBeam = buildHighEnergyUplinkLaser({
    startPos: OPT_EMITTER_POS,
    endPos: GATEWAY_RX_PORT,
    glowTex,
    streakTex,
    coreColorHex: 0xecfcff,
    sheathColorHex: 0x38bdf8,
    coreRadius: 0.22,
    sheathRadius: 0.84,
    withAirCone: true,
    collarCount: 5,
    packetSpeed: 1.25,
    isMobile
  });
  scene.add(uplinkBeam.group);

  // 3. High-Energy OISL Lasers (TDRS -> Data Center, Data Center -> Relay 1 & Dorsal Emerald -> Relay 2)
  const oislBeams = [
    buildHighEnergyUplinkLaser({
      startPos: GATEWAY_TX_PORT,
      endPos: DATA_CENTER_RX_PORT,
      glowTex,
      streakTex,
      coreColorHex: 0xe8fbff,
      sheathColorHex: 0x38bdf8,
      coreRadius: 0.18,
      sheathRadius: 0.68,
      withAirCone: false,
      collarCount: 4,
      packetSpeed: 1.10,
      isMobile
    }),
    buildHighEnergyUplinkLaser({
      startPos: DATA_CENTER_AFT_PORT,
      endPos: RELAY_1_POS,
      glowTex,
      streakTex,
      coreColorHex: 0xe0f7ff,
      sheathColorHex: 0x38bdf8,
      coreRadius: 0.16,
      sheathRadius: 0.60,
      withAirCone: false,
      collarCount: 3,
      packetSpeed: 0.95,
      isMobile
    }),
    buildHighEnergyUplinkLaser({
      startPos: DATA_CENTER_DORSAL_PORT,
      endPos: RELAY_2_POS,
      glowTex,
      streakTex,
      coreColorHex: 0xd1fae5,
      sheathColorHex: 0x10b981,
      coreRadius: 0.18,
      sheathRadius: 0.66,
      withAirCone: false,
      collarCount: 4,
      packetSpeed: 1.05,
      isMobile
    })
  ];
  oislBeams.forEach((b) => spaceGroup.add(b.group));

  // 4. High-Energy Data Center Return Laser (Exact 1:1 Power & Trajectory to Grazing Comet!)
  const returnEndPt = new THREE.Vector3().lerpVectors(DATA_CENTER_TURRET, DIAMOND_ANCHOR, 0.34);
  const returnBeam = buildHighEnergyUplinkLaser({
    startPos: DATA_CENTER_TURRET,
    endPos: returnEndPt,
    glowTex,
    streakTex,
    coreColorHex: 0xecfcff,
    sheathColorHex: 0x38bdf8,
    coreRadius: 0.22,
    sheathRadius: 0.84,
    withAirCone: false,
    collarCount: 5,
    packetSpeed: 1.25,
    isMobile
  });
  spaceGroup.add(returnBeam.group);

  // --------------------------------------------------------------------------
  // 11D. 2-WAVE PRIORITY NASA .GLB LOADER + EARTH 8K INTEGRITY GUARD
  // --------------------------------------------------------------------------
  const glbCloudMeshes = [];
  const gltfLoader = new GLTFLoader();
  try {
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.172.0/examples/jsm/libs/draco/gltf/');
    gltfLoader.setDRACOLoader(draco);
  } catch (_) {}

  const loadGlbAsync = (url) =>
    new Promise((resolve) => {
      if (!url) {
        resolve(null);
        return;
      }
      gltfLoader.load(
        url,
        (gltf) => resolve(gltf),
        undefined,
        (err) => {
          console.warn(`[spaceDataCenter] GLB notice (${url}):`, (err && err.message) || err);
          resolve(null);
        }
      );
    });

  /**
   * Validates earth_8k.glb strictly against Blender Cube/Plane/Moon/Atmosphere artifacts,
   * upgrades primary Earth to TSL NASA ISS Shader & clouds to GPU Luma-Alpha Shader,
   * and yields frames between mobile texture downscales for zero stutter!
   */
  async function attachAndUpgradeEarthGlb(gltf) {
    if (!gltf || !gltf.scene || isDisposed) return false;
    const root = gltf.scene;
    root.updateMatrixWorld(true);
    await yieldNextFrame();
    if (isDisposed) return false;

    const moonRe = /moon|luna|lunar|satellite|orbit|star|skybox|galaxy/i;
    const atmoRe = /atmo|atmosphere|halo|glow|fresnel|aura|rim|outer_shell/i;
    const cloudRe = /cloud|clouds|weather|cyclone/i;

    const meshEntries = [];
    root.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      const posAttr = obj.geometry.attributes && obj.geometry.attributes.position;
      const vertCount = posAttr ? posAttr.count : 0;
      obj.geometry.computeBoundingBox();
      if (!obj.geometry.boundingBox) return;

      const worldBox = obj.geometry.boundingBox.clone().applyMatrix4(obj.matrixWorld);
      const sz = new THREE.Vector3();
      const ct = new THREE.Vector3();
      worldBox.getSize(sz);
      worldBox.getCenter(ct);
      const diam = Math.max(sz.x, sz.y, sz.z);
      const minAx = Math.max(1e-5, Math.min(sz.x, sz.y, sz.z));
      const aspect = diam / minAx;

      const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
      const nameStr = `${obj.name || ''} ${(mat && mat.name) || ''}`;
      const hasColorTex = Boolean(mat && (mat.map || mat.alphaMap));

      meshEntries.push({
        obj,
        mat,
        center: ct,
        diam,
        aspect,
        vertCount,
        hasColorTex,
        isMoon: moonRe.test(nameStr),
        isAtmo: atmoRe.test(nameStr),
        isCloud: cloudRe.test(nameStr),
        isTransparentMat: Boolean(mat && (mat.transparent || mat.alphaMap || mat.opacity < 0.98))
      });
    });

    // Integrity Guard: strictly require true spherical geometry (>=120 verts, aspect <= 1.26) + texture
    const solidCandidates = meshEntries.filter(
      (e) => !e.isMoon && !e.isAtmo && e.vertCount >= 120 && e.aspect <= 1.26 && e.hasColorTex
    );
    if (solidCandidates.length === 0) {
      console.warn('[spaceDataCenter] earth_8k.glb failed sphere/texture guard -> keeping procedural IMAX Earth.');
      return false;
    }

    // Group concentric planet spheres and pick INNER non-cloud sphere as Primary Earth Surface
    const nonCloudSpheres = solidCandidates.filter((e) => !e.isCloud && !e.isTransparentMat);
    const pool = nonCloudSpheres.length > 0 ? nonCloudSpheres : solidCandidates;

    // Sort by diameter ascending inside the main planet cluster so inner Earth wins over outer cloud shell!
    pool.sort((a, b) => b.diam - a.diam);
    const largestDiam = pool[0].diam;
    const planetCluster = pool
      .filter((e) => e.diam >= largestDiam * 0.90)
      .sort((a, b) => a.diam - b.diam);

    const primary = planetCluster[0] || solidCandidates[0];
    const pCenter = primary.center;
    const pDiam = primary.diam;
    const maxTexDim = isMobile ? 1024 : 4096;

    // Verify primary surface texture is NOT a blank solid white sheet
    const primStats = primary.mat && primary.mat.map ? probeTextureStats(primary.mat.map) : null;
    if (primStats && primStats.isBlankSolid) {
      console.warn('[spaceDataCenter] earth_8k.glb primary map is blank solid -> keeping procedural IMAX Earth.');
      return false;
    }

    let attachedSurface = false;
    let attachedCloudCount = 0;

    for (let i = 0; i < meshEntries.length; i++) {
      const e = meshEntries[i];
      const dist = e.center.distanceTo(pCenter);
      const isOffCenter = dist > pDiam * 0.22;

      if (e.isMoon || e.isAtmo || isOffCenter || e.vertCount < 120 || e.aspect > 1.26 || !e.hasColorTex) {
        e.obj.visible = false;
        continue;
      }

      const isOuterShell = e.obj !== primary.obj && e.diam > pDiam * 1.001 && e.diam < pDiam * 1.08;
      const treatAsCloud = e.obj !== primary.obj && (e.isCloud || e.isTransparentMat || isOuterShell);

      if (treatAsCloud) {
        const cloudSrc = (e.mat && e.mat.alphaMap) || (e.mat && e.mat.map) || null;
        const cStats = cloudSrc ? probeTextureStats(cloudSrc) : null;
        if (cloudSrc && !(cStats && cStats.isBlankSolid)) {
          await yieldNextFrame();
          if (isDisposed) return false;
          const safeCloudTex = maybeDownscaleTexture(cloudSrc, isMobile ? 1024 : 2048);
          const cldBundle = createTslImaxCloudMaterial({
            cloudTex: safeCloudTex,
            uSunDir: uEarthSunDir,
            uVis: uCloudVis
          });
          e.obj.material = cldBundle.mat;
          e.obj.renderOrder = 2;
          e.obj.frustumCulled = false;
          glbCloudMeshes.push({ mesh: e.obj, bundle: cldBundle });
          attachedCloudCount++;
        } else {
          e.obj.visible = false;
        }
      } else if (e.obj === primary.obj) {
        const rawMap = (e.mat && e.mat.map) || null;
        const rawNight =
          e.mat && e.mat.emissiveMap && e.mat.emissiveMap !== rawMap ? e.mat.emissiveMap : null;
        if (rawMap) {
          await yieldNextFrame();
          if (isDisposed) return false;
          const safeAlb = maybeDownscaleTexture(rawMap, maxTexDim);
          await yieldNextFrame();
          if (isDisposed) return false;
          const safeNight = rawNight ? maybeDownscaleTexture(rawNight, isMobile ? 512 : 2048) : null;
          const surfBundle = createTslGlbEarthSurfaceMaterial({
            mapTex: safeAlb,
            nightTex: safeNight,
            uSunDir: uEarthSunDir
          });
          e.obj.material = surfBundle.mat;
          e.obj.renderOrder = 1;
          e.obj.frustumCulled = false;
          attachedSurface = true;
        } else {
          e.obj.visible = false;
        }
      } else {
        e.obj.visible = false;
      }
    }

    if (!attachedSurface) return false;

    const scale = earthDiameter / Math.max(1e-4, pDiam);
    const earthWrapper = new THREE.Group();
    root.scale.multiplyScalar(scale);
    root.position.sub(pCenter.clone().multiplyScalar(scale));
    earthWrapper.add(root);
    earthSpinGroup.add(earthWrapper);

    // Hide procedural fallback surface once true 8K Earth is live!
    earthMesh.visible = false;
    if (attachedCloudCount > 0) {
      earthCloudMesh.visible = false;
    }

    if (typeof onModelAttached === 'function') onModelAttached(earthWrapper);
    return true;
  }

  // Launch 2-Wave Parallel Asset Hydration (Wave 1: Hero OGS + TDRS + Space Data Center first!)
  (async () => {
    try {
      const wave1 = [
        // OGS Observatory Dome
        loadGlbAsync(glbCfg.ogs).then((gltf) => {
          if (!gltf || !gltf.scene || isDisposed) return;
          const wrap = normalizeGlbToTargetSize(gltf.scene, Number(glbCfg.ogsSize) || 13.5);
          // Align bottom of OGS model cleanly onto foundation pad (y = 0)
          const b = new THREE.Box3().setFromObject(wrap);
          wrap.position.y -= b.min.y;
          fallbackOgs.visible = false;
          ogsMount.add(wrap);
          if (typeof onModelAttached === 'function') onModelAttached(wrap);
        }),

        // NASA TDRS Gateway Satellite (Rotated Nadir so dual dishes point down toward Earth!)
        loadGlbAsync(glbCfg.gateway).then((gltf) => {
          if (!gltf || !gltf.scene || isDisposed) return;
          const wrap = normalizeGlbToTargetSize(gltf.scene, Number(glbCfg.gatewaySize) || 22.0);
          wrap.rotation.x = typeof glbCfg.gatewayRotX === 'number' ? glbCfg.gatewayRotX : 2.55;
          wrap.rotation.y = typeof glbCfg.gatewayRotY === 'number' ? glbCfg.gatewayRotY : 0.0;
          fallbackGateway.visible = false;
          gatewayMount.add(wrap);
          if (typeof onModelAttached === 'function') onModelAttached(wrap);
        }),

        // NASA Gateway Core Space Data Center (centerOnBus = true so lasers snap onto metallic hull!)
        loadGlbAsync(glbCfg.dataCenter).then((gltf) => {
          if (!gltf || !gltf.scene || isDisposed) return;
          const wrap = normalizeGlbToTargetSize(gltf.scene, Number(glbCfg.dataCenterSize) || 42.0, {
            centerOnBus: true
          });
          fallbackDataCenter.visible = false;
          dataCenterMount.add(wrap);
          if (typeof onModelAttached === 'function') onModelAttached(wrap);
        })
      ];

      await Promise.allSettled(wave1);
      if (isDisposed) return;

      // Wave 2: Earth 8K + Relay & Orbiting Fleet
      const orbList = Array.isArray(glbCfg.orbiting) ? glbCfg.orbiting : [];
      const wave2 = [
        loadGlbAsync(glbCfg.earth).then((gltf) => attachAndUpgradeEarthGlb(gltf)),

        loadGlbAsync(glbCfg.relay).then((gltf) => {
          if (!gltf || !gltf.scene || isDisposed) return;
          const rSize = Number(glbCfg.relaySize) || 16.5;
          const w1 = normalizeGlbToTargetSize(gltf.scene, rSize);
          fallbackRelay1.visible = false;
          relay1Mount.add(w1);
          if (typeof onModelAttached === 'function') onModelAttached(w1);

          const w2 = normalizeGlbToTargetSize(gltf.scene.clone(true), rSize * 0.92);
          fallbackRelay2.visible = false;
          relay2Mount.add(w2);
        }),

        ...orbitingDefs.map((od, idx) =>
          loadGlbAsync(orbList[idx % Math.max(1, orbList.length)]).then((gltf) => {
            if (!gltf || !gltf.scene || isDisposed) return;
            const w = normalizeGlbToTargetSize(gltf.scene, Number(glbCfg.orbitingSize) || 11.5);
            od.mount.children.forEach((c) => {
              c.visible = false;
            });
            od.mount.add(w);
          })
        )
      ];

      await Promise.allSettled(wave2);
    } catch (err) {
      console.warn('[spaceDataCenter] Wave GLB hydration notice:', err);
    }
  })();

  // --------------------------------------------------------------------------
  // 11E. PUBLIC LIFECYCLE CONTROLLERS (100% COMPATIBLE WITH src/main.js)
  // --------------------------------------------------------------------------
  const tmpFiberPt = new THREE.Vector3();

  function updateIdle({ dt, t, cameraPos, chargeProgress = 0.35 }) {
    void dt;
    groundGroup.visible = true;
    spaceGroup.visible = false;
    beaconBeam.visible = false;
    uplinkBeam.update(t, 0.0, 0.0);
    returnBeam.update(t, 0.0, 0.0);
    cloudBreachSystem.update({ t, cameraPos, cloudBreach: 0.0, uplinkPower: 0.0, deckVis: 0.0 });

    aoPatLab.update(t, chargeProgress * 0.65);
    fiberMat.opacity = 0.32 + 0.14 * Math.sin(t * 2.4);
    for (let i = 0; i < fiberPulses.length; i++) {
      const fp = fiberPulses[i];
      const u = (fp.phase + t * 0.25) % 1.0;
      fiberCurve.getPointAt(u, tmpFiberPt);
      fp.sp.position.copy(tmpFiberPt);
      fp.mat.opacity = 0.55 * Math.sin(u * Math.PI);
    }
  }

  function updateLaunch({
    dt,
    t,
    cameraPos,
    cloudBreach = 0.0,
    sonicShock = 0.0,
    spaceFade = 1.0,
    fiberPower = 0.0,
    aoPatPower = 0.0,
    beaconPower = 0.0,
    uplinkPower = 0.0,
    oislPower = 0.0,
    returnBeamPower = 0.0
  }) {
    void dt;
    const camY = cameraPos ? cameraPos.y : 20.0;

    // Show ground complex while below high orbit
    const showGround = camY < 118.0;
    groundGroup.visible = showGround;

    if (showGround) {
      aoPatLab.update(t, aoPatPower);
      const fPow = clamp01(fiberPower);
      fiberMat.opacity = fPow * 0.85;
      for (let i = 0; i < fiberPulses.length; i++) {
        const fp = fiberPulses[i];
        const u = (fp.phase + t * 0.52) % 1.0;
        fiberCurve.getPointAt(u, tmpFiberPt);
        fp.sp.position.copy(tmpFiberPt);
        fp.mat.opacity = fPow * Math.sin(u * Math.PI) * 0.92;
      }

      // Stage 3 Hollywood Volumetric Cloud-Breach Deck
      const deckVis =
        smoother01((uplinkPower + cloudBreach - 0.04) / 0.16) *
        (1.0 - smoother01((camY - 82.0) / 28.0));
      cloudBreachSystem.update({
        t,
        cameraPos,
        cloudBreach,
        uplinkPower,
        deckVis
      });
    } else {
      cloudBreachSystem.update({ t, cameraPos, cloudBreach: 0.0, uplinkPower: 0.0, deckVis: 0.0 });
    }

    // PAT Beacon & Stage 3 High-Energy Uplink Laser
    const bPow = clamp01(beaconPower);
    beaconBeam.visible = bPow > 0.01 && spaceFade > 0.02;
    beaconMat.opacity = bPow * spaceFade * (0.42 + 0.16 * Math.sin(t * 16.0));
    uplinkBeam.update(t, uplinkPower * spaceFade, sonicShock);

    // Space Group (Earth 8K, Starfield, Sun Lens Flare & NASA Fleet)
    const spaceVis = clamp01(smoother01((camY - 46.0) / 38.0) * spaceFade);
    spaceGroup.visible = spaceVis > 0.01;
    if (!spaceGroup.visible) return;

    // Gentle authentic Earth rotation + cloud drift
    earthSpinGroup.rotation.y = t * 0.011;
    earthCloudMesh.rotation.y = t * 0.0045;
    for (let c = 0; c < glbCloudMeshes.length; c++) {
      glbCloudMeshes[c].mesh.rotation.y = t * 0.004;
    }

    // Subtle spacecraft attitude stabilization
    gatewayMount.rotation.y = Math.sin(t * 0.22) * 0.06;
    dataCenterMount.rotation.z = Math.sin(t * 0.18) * 0.03;
    relay1Mount.rotation.y = t * 0.12;
    relay2Mount.rotation.y = -t * 0.14;

    for (let i = 0; i < orbitingDefs.length; i++) {
      const od = orbitingDefs[i];
      const a = od.ang + t * od.speed;
      od.mount.position.set(
        DATA_CENTER_POS.x + Math.cos(a) * od.rad,
        DATA_CENTER_POS.y + od.yOff + Math.sin(a * 1.4) * 5.0,
        DATA_CENTER_POS.z + Math.sin(a) * od.rad
      );
      od.mount.lookAt(DATA_CENTER_POS);
    }

    // High-Energy OISL Lasers & Space Data Center Return Laser
    const oPow = clamp01(oislPower) * spaceVis;
    for (let i = 0; i < oislBeams.length; i++) {
      oislBeams[i].update(t, oPow, 0.25);
    }
    dcDorsalGlintMat.opacity = oPow * (0.68 + 0.22 * Math.sin(t * 15.0));

    const rPow = clamp01(returnBeamPower) * spaceVis;
    returnBeam.update(t, rPow, rPow * 0.55);

    // Dynamic 7-Element IMAX Solar Optical Lens Flare
    solarSystem.update(t, camera, spaceVis, EARTH_CENTER, earthRadius);
  }

  function updateCinema() {
    groundGroup.visible = false;
    spaceGroup.visible = false;
    beaconBeam.visible = false;
    uplinkBeam.group.visible = false;
    returnBeam.group.visible = false;
  }

  function getSunGlare() {
    return spaceGroup.visible ? solarSystem.getGlare() : 0.0;
  }

  function dispose() {
    isDisposed = true;
    try {
      [streakTex, starburstTex, hexBokehTex, chromaRingTex, cumulusTex, billowTex].forEach((tx) => {
        if (tx) tx.dispose();
      });
      procEarthMaps.albedoTex.dispose();
      procEarthMaps.maskTex.dispose();
      procEarthMaps.cloudTex.dispose();
      cloudBreachSystem.dispose();

      [groundGroup, spaceGroup, beaconBeam, uplinkBeam.group].forEach((grp) => {
        if (!grp) return;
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
