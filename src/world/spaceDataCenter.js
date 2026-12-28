/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6B — Pure 1,550 nm FSO Space
 *           Telecom, NASA 3D Constellation, IMAX 70mm Photorealistic 770m
 *           Earth with Ocean Sun-Glint, 3D Cloud Shadows, Twilight Terminator,
 *           Night City Lights & Silky Fresnel Rayleigh Limb — ZERO Galaxy/Moon)
 * Build   : BUILD 19:92 (?v=20261228-2045)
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
  vec3,
  float,
  mix,
  dot,
  abs,
  normalize,
  smoothstep,
  clamp,
  pow,
  max,
  exp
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
// 1. DETERMINISTIC MATH & ASYNC FRAME-YIELD HELPERS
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

// ============================================================================
// 2. PRE-BAKED PROCEDURAL TEXTURES (LASERS, SDO SUN, SPACECRAFT & IMAX EARTH)
// ============================================================================
function createLaserBeamSheathTex() {
  const w = 64;
  const h = 256;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  const vGrad = ctx.createLinearGradient(0, 0, 0, h);
  vGrad.addColorStop(0.00, 'rgba(255, 255, 255, 0.0)');
  vGrad.addColorStop(0.05, 'rgba(255, 255, 255, 0.96)');
  vGrad.addColorStop(0.50, 'rgba(255, 255, 255, 1.0)');
  vGrad.addColorStop(0.95, 'rgba(255, 255, 255, 0.96)');
  vGrad.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = vGrad;
  ctx.fillRect(0, 0, w, h);

  for (let y = 0; y < h; y += 6) {
    const bandAlpha = 0.08 + 0.10 * (0.5 + 0.5 * Math.sin((y / h) * Math.PI * 16.0));
    ctx.fillStyle = 'rgba(210, 246, 255, ' + bandAlpha.toFixed(3) + ')';
    ctx.fillRect(0, y, w, 2);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createAnamorphicApertureFlareTex() {
  const w = 256;
  const h = 128;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  const hGrad = ctx.createLinearGradient(0, 64, w, 64);
  hGrad.addColorStop(0.00, 'rgba(56, 189, 248, 0.0)');
  hGrad.addColorStop(0.22, 'rgba(125, 211, 252, 0.24)');
  hGrad.addColorStop(0.45, 'rgba(224, 248, 255, 0.88)');
  hGrad.addColorStop(0.50, 'rgba(255, 255, 255, 1.0)');
  hGrad.addColorStop(0.55, 'rgba(224, 248, 255, 0.88)');
  hGrad.addColorStop(0.78, 'rgba(125, 211, 252, 0.24)');
  hGrad.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.ellipse(128, 64, 124, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const cGrad = ctx.createRadialGradient(128, 64, 1, 128, 64, 34);
  cGrad.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  cGrad.addColorStop(0.24, 'rgba(204, 242, 255, 0.68)');
  cGrad.addColorStop(0.65, 'rgba(56, 189, 248, 0.14)');
  cGrad.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = cGrad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSdoSolarPhotosphereTex() {
  const w = 512;
  const h = 256;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  const spots = [
    { u: 0.26, v: 0.44, r: 0.024 },
    { u: 0.29, v: 0.46, r: 0.015 },
    { u: 0.64, v: 0.56, r: 0.020 },
    { u: 0.67, v: 0.53, r: 0.012 }
  ];

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const lat = (v - 0.5) * Math.PI;
    const cosLat = Math.max(0.2, Math.cos(lat));
    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const lon = u * Math.PI * 2.0;

      const sx = Math.cos(lon) * cosLat;
      const sy = Math.sin(lat);
      const sz = Math.sin(lon) * cosLat;

      const granA = spaceFbm2D(sx * 9.5 + sz * 4.2 + 2.1, sy * 9.5 + sz * 5.1 - 1.4, 4);
      const granB = spaceNoise2D(sx * 24.0 - sz * 12.0, sy * 24.0 + sx * 8.0);
      let temp = 0.72 + granA * 0.24 + (granB - 0.5) * 0.14;

      for (let s = 0; s < spots.length; s++) {
        const sp = spots[s];
        const du = Math.min(Math.abs(u - sp.u), 1.0 - Math.abs(u - sp.u));
        const dv = v - sp.v;
        const dist = Math.hypot(du * 1.6, dv);
        if (dist < sp.r * 2.6) {
          const pen = clamp01(1.0 - dist / (sp.r * 2.6));
          const umb = clamp01(1.0 - dist / sp.r);
          temp -= pen * 0.22 + umb * 0.44;
        }
      }

      temp = clamp01(temp);
      const idx = (py * w + px) * 4;
      d[idx] = Math.round(clamp01(0.86 + temp * 0.14) * 255);
      d[idx + 1] = Math.round(clamp01(0.64 + temp * 0.34) * 255);
      d[idx + 2] = Math.round(clamp01(0.32 + Math.pow(temp, 1.7) * 0.62) * 255);
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createSolarCoronaHaloTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const cx = s * 0.5;
  const cy = s * 0.5;
  ctx.clearRect(0, 0, s, s);

  const g = ctx.createRadialGradient(cx, cy, s * 0.08, cx, cy, s * 0.49);
  g.addColorStop(0.00, 'rgba(255, 253, 246, 0.96)');
  g.addColorStop(0.16, 'rgba(255, 242, 214, 0.64)');
  g.addColorStop(0.36, 'rgba(255, 214, 154, 0.24)');
  g.addColorStop(0.66, 'rgba(245, 168, 92, 0.06)');
  g.addColorStop(1.00, 'rgba(220, 120, 50, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createLaserOcularGlareTex() {
  const w = 512;
  const h = 128;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  const streak = ctx.createLinearGradient(0, 64, w, 64);
  streak.addColorStop(0.00, 'rgba(255, 210, 145, 0.0)');
  streak.addColorStop(0.18, 'rgba(255, 224, 176, 0.16)');
  streak.addColorStop(0.42, 'rgba(255, 246, 228, 0.72)');
  streak.addColorStop(0.50, 'rgba(255, 255, 255, 0.98)');
  streak.addColorStop(0.58, 'rgba(255, 246, 228, 0.72)');
  streak.addColorStop(0.82, 'rgba(255, 224, 176, 0.16)');
  streak.addColorStop(1.00, 'rgba(255, 210, 145, 0.0)');
  ctx.fillStyle = streak;
  ctx.beginPath();
  ctx.ellipse(256, 64, 250, 4.0, 0, 0, Math.PI * 2);
  ctx.fill();

  const halo = ctx.createRadialGradient(256, 64, 2, 256, 64, 58);
  halo.addColorStop(0.00, 'rgba(255, 255, 255, 0.95)');
  halo.addColorStop(0.28, 'rgba(255, 236, 198, 0.40)');
  halo.addColorStop(0.68, 'rgba(255, 196, 128, 0.08)');
  halo.addColorStop(1.00, 'rgba(255, 170, 90, 0.0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createKaptonMliGoldMaps() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(s, s);
  const d = img.data;

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const crinkle = spaceFbm2D(x * 0.11, y * 0.11, 3);
      const ridge = 1.0 - Math.abs(spaceNoise2D(x * 0.24 + 2.1, y * 0.24 - 1.3) * 2.0 - 1.0);
      const v = clamp01(0.45 + crinkle * 0.35 + ridge * 0.24);
      const idx = (y * s + x) * 4;
      d[idx] = Math.round((0.76 + v * 0.24) * 255);
      d[idx + 1] = Math.round((0.52 + v * 0.34) * 255);
      d[idx + 2] = Math.round((0.12 + v * 0.18) * 255);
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
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');

  ctx.fillStyle = '#0e1b38';
  ctx.fillRect(0, 0, s, s);

  const cols = 8;
  const rows = 16;
  const cw = s / cols;
  const ch = s / rows;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const jitter = (spaceHash2D(c * 3.1, r * 5.7) - 0.5) * 18;
      const b = Math.max(46, Math.min(115, Math.round(78 + jitter)));
      const g = Math.max(24, Math.min(72, Math.round(42 + jitter * 0.5)));
      ctx.fillStyle = 'rgb(18, ' + g + ', ' + b + ')';
      ctx.fillRect(c * cw + 1, r * ch + 1, cw - 2, ch - 2);
    }
  }

  ctx.strokeStyle = 'rgba(186, 218, 255, 0.32)';
  ctx.lineWidth = 1;
  for (let c = 0; c <= cols; c++) {
    ctx.beginPath();
    ctx.moveTo(c * cw, 0);
    ctx.lineTo(c * cw, s);
    ctx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * ch);
    ctx.lineTo(s, r * ch);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 4;
  map.needsUpdate = true;
  return { map };
}

function createAerospaceHullMaps() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, s, s);

  for (let y = 0; y < s; y += 32) {
    for (let x = 0; x < s; x += 64) {
      const shade = Math.round(192 + (spaceHash2D(x * 0.2, y * 0.3) - 0.5) * 28);
      const bVal = Math.min(255, shade + 10);
      ctx.fillStyle = 'rgb(' + shade + ', ' + (shade + 4) + ', ' + bVal + ')';
      ctx.fillRect(x + 1, y + 1, 62, 30);
    }
  }

  ctx.strokeStyle = 'rgba(30, 41, 59, 0.28)';
  ctx.lineWidth = 1.2;
  for (let y = 0; y <= s; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(s, y);
    ctx.stroke();
  }
  for (let x = 0; x <= s; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, s);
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
// 2B. IMAX 70mm REAL-GEOGRAPHY BLUE MARBLE EARTH + DATA MAPS
//     Generates 3 synchronized high-contrast equirectangular textures:
//       1. albedoTex : Real-world continent geography (Thailand, Himalayas,
//                      India, Eurasia, Africa, Arabia, Europe, Australia,
//                      Americas), deep indigo-sapphire oceans, turquoise
//                      continental shelves, deserts, lush forests & snowcaps
//       2. dataTex   : Packed RGB channels:
//                        R = Ocean Specular Mask (1.0 on ocean -> ISS Sun-Glint!)
//                        G = Topographic Relief Slope Shading (mountain ridges)
//                        B = Metropolitan Night City Lights (twinkling gold)
//       3. cloudTex  : Swirling ISS cyclone & trade-wind cloud systems (RGBA)
// ============================================================================
const EARTH_CONTINENT_LOBES = [
  // Asia, Himalayas, China, Indochina & Thailand
  { lon: 100, lat:  16, rx: 11, ry: 11, w: 0.92, biome: 'forest' }, // Thailand & Indochina
  { lon:  78, lat:  21, rx: 11, ry: 13, w: 0.95, biome: 'forest' }, // India
  { lon:  87, lat:  31, rx: 18, ry:  9, w: 1.18, biome: 'alpine' }, // Himalayas & Tibet
  { lon: 108, lat:  34, rx: 19, ry: 13, w: 0.98, biome: 'forest' }, // East China
  { lon:  92, lat:  55, rx: 46, ry: 16, w: 1.02, biome: 'boreal' }, // Siberia / North Asia
  { lon:  64, lat:  44, rx: 22, ry: 13, w: 0.94, biome: 'desert' }, // Central Asia
  { lon: 114, lat:  -2, rx: 16, ry:  6, w: 0.68, biome: 'forest' }, // Maritime SE Asia / Borneo
  { lon: 138, lat:  36, rx:  6, ry:  7, w: 0.78, biome: 'forest' }, // Japan
  // Arabia, Africa & Europe
  { lon:  45, lat:  23, rx: 12, ry: 11, w: 0.96, biome: 'desert' }, // Arabian Peninsula
  { lon:  18, lat:  18, rx: 25, ry: 15, w: 1.04, biome: 'desert' }, // Sahara / North Africa
  { lon:  24, lat:  -6, rx: 15, ry: 18, w: 0.96, biome: 'forest' }, // Central/South Africa
  { lon:  15, lat:  50, rx: 22, ry: 11, w: 0.92, biome: 'forest' }, // Europe
  // Australia
  { lon: 134, lat: -25, rx: 18, ry: 12, w: 0.98, biome: 'desert' }, // Australia
  // Americas & Greenland
  { lon: -100, lat: 46, rx: 28, ry: 18, w: 1.00, biome: 'forest' }, // North America
  { lon: -102, lat: 24, rx: 12, ry: 11, w: 0.88, biome: 'desert' }, // Mexico / SW US
  { lon:  -60, lat: -14, rx: 16, ry: 22, w: 1.02, biome: 'forest' }, // South America
  { lon:  -42, lat:  72, rx: 15, ry:  8, w: 0.95, biome: 'ice' }      // Greenland
];

const EARTH_CITY_HUBS = [
  { lon: 100.5, lat: 13.8, r: 5.5, p: 1.00 }, // Bangkok / Thailand
  { lon: 103.8, lat:  1.4, r: 4.5, p: 0.90 }, // Singapore / Malay Peninsula
  { lon: 116.0, lat: 31.0, r: 10.5, p: 1.00 }, // East China / Shanghai / Beijing
  { lon: 139.7, lat: 35.7, r: 6.0, p: 1.00 }, // Tokyo / Honshu
  { lon:  77.2, lat: 24.5, r: 9.5, p: 0.95 }, // India / Delhi / Mumbai
  { lon:  51.5, lat: 25.2, r: 6.5, p: 0.85 }, // Persian Gulf / Dubai
  { lon:  31.2, lat: 30.0, r: 5.5, p: 0.92 }, // Nile Delta / Cairo
  { lon:  10.0, lat: 49.5, r: 13.0, p: 1.00 }, // Western & Central Europe
  { lon: -78.0, lat: 38.5, r: 12.0, p: 1.00 }, // US East Coast
  { lon: -118.0, lat: 34.0, r: 7.5, p: 0.88 }, // California
  { lon: -46.6, lat: -23.5, r: 6.5, p: 0.84 }  // Sao Paulo / Rio
];

function createImaxEarthMaps(isMobile = false) {
  const w = isMobile ? 1536 : 2048;
  const h = isMobile ? 768 : 1024;

  const albCv = document.createElement('canvas');
  albCv.width = w;
  albCv.height = h;
  const albCtx = albCv.getContext('2d');
  const albImg = albCtx.createImageData(w, h);
  const ad = albImg.data;

  const datCv = document.createElement('canvas');
  datCv.width = w;
  datCv.height = h;
  const datCtx = datCv.getContext('2d');
  const datImg = datCtx.createImageData(w, h);
  const dd = datImg.data;

  const cldCv = document.createElement('canvas');
  cldCv.width = w;
  cldCv.height = h;
  const cldCtx = cldCv.getContext('2d');
  const cldImg = cldCtx.createImageData(w, h);
  const cd = cldImg.data;

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const latDeg = 90.0 - v * 180.0;
    const latRad = (latDeg * Math.PI) / 180.0;
    const absLat = Math.abs(latDeg);
    const cosLat = Math.cos(latRad);
    const sinLat = Math.sin(latRad);

    // Antarctica & Arctic polar caps strictly confined near true poles
    const antarcticaMask = clamp01((-latDeg - 70.0) / 10.0);
    const arcticIce = clamp01((latDeg - 76.0) / 10.0);

    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const lonDeg = u * 360.0 - 180.0;
      const lonRad = (lonDeg * Math.PI) / 180.0;

      const nx = Math.cos(lonRad) * cosLat;
      const ny = sinLat;
      const nz = Math.sin(lonRad) * cosLat;

      // Multi-octave domain-warped coastline fractal noise
      const warpA = (spaceFbm2D(nx * 3.8 + nz * 2.1 + 4.2, ny * 4.1 - nz * 1.9 + 1.5, 4) - 0.5) * 16.0;
      const warpB = (spaceFbm2D(nx * 4.4 - nz * 2.9 - 2.3, ny * 3.7 + nx * 2.4 + 6.1, 3) - 0.5) * 12.0;
      const wLon = lonDeg + warpA;
      const wLat = latDeg + warpB;

      let landField = antarcticaMask * 1.25;
      let desertWeight = 0.0;
      let alpineWeight = 0.0;
      let iceWeight = antarcticaMask + arcticIce * 0.85;

      for (let i = 0; i < EARTH_CONTINENT_LOBES.length; i++) {
        const L = EARTH_CONTINENT_LOBES[i];
        let dLon = wLon - L.lon;
        if (dLon > 180.0) dLon -= 360.0;
        if (dLon < -180.0) dLon += 360.0;
        const dLat = wLat - L.lat;
        const q = (dLon * dLon) / (L.rx * L.rx) + (dLat * dLat) / (L.ry * L.ry);
        if (q < 3.4) {
          const g = Math.exp(-q * 1.05) * L.w;
          if (g > landField) landField = g;
          else landField += g * 0.24;

          if (L.biome === 'desert') desertWeight = Math.max(desertWeight, g);
          else if (L.biome === 'alpine') alpineWeight = Math.max(alpineWeight, g);
          else if (L.biome === 'ice') iceWeight = Math.max(iceWeight, g);
        }
      }

      const detailMid = spaceFbm2D(nx * 9.5 + nz * 4.8 + 1.4, ny * 9.5 - nx * 5.2 + 3.7, 4);
      const detailFine = spaceNoise2D(nx * 26.0 + nz * 14.0, ny * 26.0 - nx * 11.0);
      const ridgeNoise = 1.0 - Math.abs(spaceFbm2D(nx * 14.0 - nz * 7.2, ny * 14.0 + nx * 6.5, 3) * 2.0 - 1.0);

      const elev = landField + (detailMid - 0.5) * 0.34 + (detailFine - 0.5) * 0.12;

      // Crisp shoreline, luminous shallow turquoise continental shelf & deep abyssal ocean
      const landT = clamp01((elev - 0.455) / 0.034);
      const coastShelf = clamp01((elev - 0.395) / 0.055) * (1.0 - landT);
      const oceanDepth = clamp01((0.40 - elev) / 0.34);

      // Deep realistic NASA Blue Marble ocean palette (rich sapphire/navy, never pale grey!)
      const oceanR = 3 + (1.0 - oceanDepth) * 9 + coastShelf * 18;
      const oceanG = 18 + (1.0 - oceanDepth) * 32 + coastShelf * 108;
      const oceanB = 64 + (1.0 - oceanDepth) * 62 + coastShelf * 84;

      // Lush tropical rainforests, boreal evergreens, warm Sahara/Arabia ochre & snowy Himalayas
      const borealT = clamp01((absLat - 46.0) / 18.0);
      const forestR = (18 + detailFine * 18) * (1.0 - borealT) + (38 + detailFine * 14) * borealT;
      const forestG = (74 + detailFine * 26) * (1.0 - borealT) + (68 + detailFine * 16) * borealT;
      const forestB = (28 + detailFine * 12) * (1.0 - borealT) + (42 + detailFine * 12) * borealT;

      const desertR = 178 + detailMid * 34 + (detailFine - 0.5) * 16;
      const desertG = 142 + detailMid * 26 + (detailFine - 0.5) * 14;
      const desertB = 88 + detailMid * 18 + (detailFine - 0.5) * 12;

      const dMix = clamp01(desertWeight * 1.15 - (1.0 - detailMid) * 0.25);
      let landR = forestR * (1.0 - dMix) + desertR * dMix;
      let landG = forestG * (1.0 - dMix) + desertG * dMix;
      let landB = forestB * (1.0 - dMix) + desertB * dMix;

      // Mountain relief & Himalayan snow-capped ridges
      const mtnRelief = clamp01((elev - 0.62) / 0.28) * Math.pow(ridgeNoise, 1.35) + alpineWeight * ridgeNoise * 0.65;
      const snowPeak = clamp01((mtnRelief - 0.54) / 0.28);
      const rockShade = clamp01(mtnRelief * 0.82);

      landR = landR * (1.0 - rockShade * 0.45) + 92 * (rockShade * 0.45);
      landG = landG * (1.0 - rockShade * 0.45) + 86 * (rockShade * 0.45);
      landB = landB * (1.0 - rockShade * 0.45) + 78 * (rockShade * 0.45);

      const finalIce = clamp01(Math.max(iceWeight * 0.92, snowPeak));
      landR = landR * (1.0 - finalIce) + 236 * finalIce;
      landG = landG * (1.0 - finalIce) + 242 * finalIce;
      landB = landB * (1.0 - finalIce) + 252 * finalIce;

      // Subtle topographic directional relief micro-contrast baked into land
      const reliefContrast = 0.88 + (ridgeNoise * 0.22 + (detailFine - 0.5) * 0.14) * landT;

      const outR = (oceanR * (1.0 - landT) + landR * landT) * reliefContrast;
      const outG = (oceanG * (1.0 - landT) + landG * landT) * reliefContrast;
      const outB = (oceanB * (1.0 - landT) + landB * landT) * reliefContrast;

      const idx = (py * w + px) * 4;
      ad[idx] = Math.min(255, Math.max(0, Math.round(outR)));
      ad[idx + 1] = Math.min(255, Math.max(0, Math.round(outG)));
      ad[idx + 2] = Math.min(255, Math.max(0, Math.round(outB)));
      ad[idx + 3] = 255;

      // Night-side Metropolitan City Light Clusters strictly on dry land!
      let cityGlow = 0.0;
      if (landT > 0.55 && finalIce < 0.35) {
        for (let c = 0; c < EARTH_CITY_HUBS.length; c++) {
          const H = EARTH_CITY_HUBS[c];
          let dLon = lonDeg - H.lon;
          if (dLon > 180.0) dLon -= 360.0;
          if (dLon < -180.0) dLon += 360.0;
          const dLat = latDeg - H.lat;
          const dist2 = dLon * dLon + dLat * dLat;
          const r2 = H.r * H.r;
          if (dist2 < r2 * 2.6) {
            const falloff = Math.exp(-dist2 / (r2 * 0.62)) * H.p;
            cityGlow = Math.max(cityGlow, falloff);
          }
        }
        if (cityGlow > 0.02) {
          const web = Math.pow(spaceNoise2D(nx * 46.0 + nz * 22.0, ny * 46.0 - nx * 19.0), 2.2);
          const sparkle = spaceHash2D(px * 0.73, py * 1.19) > 0.62 ? 1.0 : 0.35;
          cityGlow = clamp01(cityGlow * (0.42 + web * 1.25) * sparkle);
        }
      }

      // Data texture: R = Ocean specular mask, G = Micro-relief, B = Night city lights
      dd[idx] = Math.round(clamp01((1.0 - landT) * (1.0 - arcticIce)) * 255);
      dd[idx + 1] = Math.round(clamp01(ridgeNoise) * 255);
      dd[idx + 2] = Math.round(cityGlow * 255);
      dd[idx + 3] = 255;

      // Realistic ISS Cyclone & Trade-Wind Cloud Deck (~30% crisp wispy cover so geography shines!)
      const tradeShear = Math.sin(latRad * 4.5 + detailMid * 3.8) * 0.55;
      const cldMacro = spaceFbm2D(
        nx * 4.4 - nz * 2.8 + tradeShear + 7.4,
        ny * 5.2 + nx * 2.3 - 1.8,
        4
      );
      const cldDetail = spaceFbm2D(nx * 14.5 + nz * 8.2, ny * 14.5 - nx * 7.6, 3);
      const rawCloud = cldMacro * 0.72 + cldDetail * 0.28;
      const cloudMask = clamp01((rawCloud - 0.555) / 0.185);
      const cloudAlpha = Math.pow(cloudMask, 1.18);

      cd[idx] = 252;
      cd[idx + 1] = 254;
      cd[idx + 2] = 255;
      cd[idx + 3] = Math.round(cloudAlpha * 238);
    }
  }

  albCtx.putImageData(albImg, 0, 0);
  datCtx.putImageData(datImg, 0, 0);
  cldCtx.putImageData(cldImg, 0, 0);

  const albedoTex = new THREE.CanvasTexture(albCv);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.ClampToEdgeWrapping;
  albedoTex.anisotropy = isMobile ? 4 : 8;
  albedoTex.needsUpdate = true;

  const dataTex = new THREE.CanvasTexture(datCv);
  dataTex.colorSpace = THREE.NoColorSpace;
  dataTex.wrapS = THREE.RepeatWrapping;
  dataTex.wrapT = THREE.ClampToEdgeWrapping;
  dataTex.anisotropy = isMobile ? 4 : 8;
  dataTex.needsUpdate = true;

  const cloudTex = new THREE.CanvasTexture(cldCv);
  cloudTex.colorSpace = THREE.SRGBColorSpace;
  cloudTex.wrapS = THREE.RepeatWrapping;
  cloudTex.wrapT = THREE.ClampToEdgeWrapping;
  cloudTex.anisotropy = isMobile ? 4 : 8;
  cloudTex.needsUpdate = true;

  return { albedoTex, dataTex, cloudTex };
}

// ============================================================================
// 3. WEBGPU TSL IMAX 70mm EARTH SURFACE, SUNLIT CLOUDS & SILKY RAYLEIGH LIMB
// ============================================================================
function createTslImaxEarthMaterial({ albedoTex, dataTex, uSunDir }) {
  try {
    const pUv = uv();
    const baseAlb = texture(albedoTex, pUv).rgb;
    const dat = texture(dataTex, pUv);
    const oceanMask = dat.r;
    const relief = dat.g;
    const cityLights = dat.b;

    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const H = normalize(L.add(V));

    const ndl = dot(N, L);
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    // 1. Crisp IMAX Day Illumination + Subtle Twilight Band at Terminator (N·L ≈ 0)
    const dayMask = smoothstep(-0.14, 0.22, ndl);
    const sunDiff = clamp(ndl, 0.0, 1.0);
    const landBoost = mix(float(0.86), float(1.14), relief);
    const dayCol = baseAlb
      .mul(mix(float(1.0), landBoost, float(1.0).sub(oceanMask)))
      .mul(float(0.18).add(pow(max(float(0.0001), sunDiff), float(0.76)).mul(1.18)));

    // 2. Authentic ISS Ocean Specular Sun-Glint (strictly masked to oceans!)
    const ndh = max(float(0.0001), dot(N, H));
    const oceanGlintWide = pow(ndh, float(22.0)).mul(0.42);
    const oceanGlintCore = pow(ndh, float(96.0)).mul(0.88);
    const sunGlint = vec3(1.0, 0.94, 0.82)
      .mul(oceanGlintWide.add(oceanGlintCore))
      .mul(oceanMask)
      .mul(smoothstep(0.0, 0.28, ndl));

    // 3. Warm Amber-Copper Sunset Scattering right along the Day/Night Terminator
    const terminatorBand = exp(pow(ndl.sub(0.02), float(2.0)).mul(-42.0));
    const twilightGlow = vec3(0.95, 0.42, 0.14).mul(terminatorBand).mul(0.24);

    // 4. Deep Space Night Side + Twinkling Golden Metropolitan City Lights
    const nightMask = float(1.0).sub(smoothstep(-0.22, 0.10, ndl));
    const nightAmbient = baseAlb.mul(vec3(0.028, 0.046, 0.095));
    const cityCol = vec3(1.0, 0.78, 0.36).mul(cityLights).mul(nightMask).mul(1.45);

    // 5. Crisp Fresnel Atmospheric Aerial Scatter kissing Earth's curved horizon
    const rim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.4));
    const horizonAir = mix(vec3(0.14, 0.56, 0.98), vec3(0.72, 0.92, 1.0), rim)
      .mul(rim)
      .mul(float(0.22).add(dayMask.mul(0.58)));

    const finalCol = mix(nightAmbient, dayCol, dayMask)
      .add(sunGlint)
      .add(twilightGlow)
      .add(cityCol)
      .add(horizonAir);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: false,
      depthWrite: true,
      fog: false
    });
    mat.colorNode = finalCol;
    return { mat, isTsl: true };
  } catch (_) {
    const fb = new THREE.MeshStandardMaterial({
      map: albedoTex,
      emissiveMap: albedoTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.24,
      roughness: 0.58,
      metalness: 0.08,
      transparent: false,
      depthWrite: true,
      fog: false
    });
    return { mat: fb, isTsl: false };
  }
}

function createTslImaxCloudMaterial({ cloudTex, uSunDir, uVis }) {
  try {
    const pUv = uv();
    const cld = texture(cloudTex, pUv);
    const N = normalize(normalWorld);
    const L = normalize(uSunDir);
    const ndl = dot(N, L);

    const dayLight = float(0.10).add(smoothstep(-0.18, 0.32, ndl).mul(1.04));
    const sunsetTint = exp(pow(ndl.sub(0.02), float(2.0)).mul(-34.0));
    const col = mix(vec3(0.96, 0.98, 1.0), vec3(1.0, 0.72, 0.46), sunsetTint.mul(0.55)).mul(dayLight);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      fog: false
    });
    mat.colorNode = col;
    mat.opacityNode = cld.a.mul(uVis).mul(0.90);
    return { mat, isTsl: true };
  } catch (_) {
    const fb = new THREE.MeshBasicMaterial({
      map: cloudTex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    return { mat: fb, isTsl: false };
  }
}

/**
 * Silky Thin IMAX Rayleigh Scattering Atmosphere Limb:
 *   • Thin razor-clean curved blue halo hugging Earth's outer edge (1.036x)
 *   • Sunlit side glows crisp electric sky-blue; dark side fades subtly into space
 *   • Outer boundary fades smoothly to 0.0 (ZERO flat blue bands!)
 */
function buildImaxRayleighLimb(earthRadius, uSunDir, isMobile) {
  const segW = isMobile ? 56 : 72;
  const segH = isMobile ? 36 : 48;
  const uVis = uniform(0.0);

  const outerGeo = new THREE.SphereGeometry(earthRadius * 1.028, segW, segH);
  let outerMat;
  let isTsl = false;

  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const sunWrap = smoothstep(-0.35, 0.45, dot(N, L));

    // BackSide sphere grazing angle peaks right at the planet's physical horizon edge (~0.232)
    // and decays smoothly to 0.0 at the outer silhouette!
    const limbT = clamp(ndv.div(float(0.232)), 0.0, 1.0);
    const outerFade = pow(max(float(0.0001), limbT), float(3.4));
    const col = mix(
      vec3(0.03, 0.18, 0.68),
      vec3(0.56, 0.88, 1.0),
      pow(max(float(0.0001), limbT), float(1.65))
    ).mul(float(0.30).add(sunWrap.mul(0.86)));

    outerMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthTest: true,
      depthWrite: false,
      fog: false
    });
    outerMat.colorNode = col;
    outerMat.opacityNode = outerFade.mul(uVis).mul(0.78);
    isTsl = true;
  } catch (_) {
    outerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthTest: true,
      depthWrite: false,
      fog: false
    });
  }

  const outerShell = new THREE.Mesh(outerGeo, outerMat);
  outerShell.renderOrder = 4;
  outerShell.frustumCulled = false;

  const group = new THREE.Group();
  group.add(outerShell);

  return {
    group,
    setOpacity(vis) {
      const v = clamp01(vis);
      uVis.value = v;
      if (!isTsl) outerMat.opacity = v * 0.24;
    },
    dispose() {
      outerGeo.dispose();
      outerMat.dispose();
    }
  };
}

function buildFastAstrophysicalSun({ radius = 10.2, sdoTex, coronaTex, laserGlareTex }) {
  const sunGroup = new THREE.Group();

  const photoMat = new THREE.MeshBasicMaterial({
    map: sdoTex,
    color: new THREE.Color(2.2, 2.08, 1.85),
    transparent: true,
    opacity: 0.0,
    fog: false
  });
  const photosphereMesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 28, 18),
    photoMat
  );
  sunGroup.add(photosphereMesh);

  const coronaMat = new THREE.SpriteMaterial({
    map: coronaTex,
    color: new THREE.Color(1.36, 1.24, 1.06),
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const coronaSprite = new THREE.Sprite(coronaMat);
  coronaSprite.scale.set(radius * 4.5, radius * 4.5, 1.0);
  sunGroup.add(coronaSprite);

  const anamorphicMat = new THREE.SpriteMaterial({
    map: laserGlareTex,
    color: 0xfffaf0,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const anamorphicSprite = new THREE.Sprite(anamorphicMat);
  anamorphicSprite.scale.set(radius * 11.5, radius * 1.05, 1.0);
  sunGroup.add(anamorphicSprite);

  return {
    sunGroup,
    update({ t, vis, glareAlign }) {
      const v = clamp01(vis);
      const g = clamp01(glareAlign);
      const active = v > 0.008;
      sunGroup.visible = active;
      sunGroup.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) {
        photoMat.opacity = 0.0;
        coronaMat.opacity = 0.0;
        anamorphicMat.opacity = 0.0;
        return;
      }

      photosphereMesh.rotation.y = t * 0.032;
      const g2 = g * g;
      const shimmer = 0.97 + 0.03 * Math.sin(t * 5.4);

      photoMat.opacity = v;
      coronaMat.opacity = clamp01(v * (0.56 + g2 * 0.24) * shimmer);
      const coronaSc = radius * (4.2 + g2 * 1.2) * shimmer;
      coronaSprite.scale.set(coronaSc, coronaSc, 1.0);

      anamorphicMat.opacity = clamp01(v * (0.24 + g2 * 0.58) * shimmer);
      anamorphicSprite.scale.set(
        radius * (10.0 + g2 * 12.0) * shimmer,
        radius * (0.85 + g2 * 0.52) * shimmer,
        1.0
      );
    },
    dispose() {
      sunGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    }
  };
}

// ============================================================================
// 4. VACUUM LASER BEAM BUILDER & UNIFIED GROUND / SPACE STRUCTURES
// ============================================================================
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

  // 1. Insulated Heavy Concrete/Titanium Plinth flush with the OGS summit deck
  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(4.65, 4.95, 0.9, 32),
    frameMat
  );
  base.position.y = 0.45;
  base.receiveShadow = true;
  grp.add(base);

  const lowerDado = new THREE.Mesh(
    new THREE.CylinderGeometry(4.45, 4.55, 0.65, 32),
    claddingMat
  );
  lowerDado.position.y = 1.15;
  lowerDado.castShadow = true;
  lowerDado.receiveShadow = true;
  grp.add(lowerDado);

  // 2. Weather-Sealed Solid Rear Wall + Panoramic Front Glass Window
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

  // 3. Architectural Sloped Snow-Shedding Roof Canopy + Cleanroom Ceiling Soffit
  const fasciaRing = new THREE.Mesh(
    new THREE.CylinderGeometry(4.92, 4.78, 0.46, 32),
    frameMat
  );
  fasciaRing.position.y = 5.05;
  fasciaRing.castShadow = true;
  grp.add(fasciaRing);

  const roofTrim = new THREE.Mesh(new THREE.TorusGeometry(4.84, 0.10, 10, 40), claddingMat);
  roofTrim.rotation.x = Math.PI * 0.5;
  roofTrim.position.y = 4.86;
  grp.add(roofTrim);

  const slopedRoof = new THREE.Mesh(
    new THREE.CylinderGeometry(2.15, 4.96, 0.96, 32),
    roofMat
  );
  slopedRoof.position.y = 5.74;
  slopedRoof.castShadow = true;
  slopedRoof.receiveShadow = true;
  grp.add(slopedRoof);

  const roofCrown = new THREE.Mesh(
    new THREE.CylinderGeometry(2.10, 2.22, 0.28, 24),
    frameMat
  );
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

  // 4. Enclosed Architectural Coudé Optical Bridge Joining AO Wing Directly into OGS Tower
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

  // 5. Interior Precision Optical Bench: 19-Hex Deformable Mirror (DM-19) & PAT Mirrors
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
// 5. PARALLEL-FETCH .GLB HYDRATOR (NASA CONSTELLATION + PC 8K EARTH, ZERO GALAXY/MOON)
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

    // For 8K Earth GLB: strip built-in atmosphere/halo shells BEFORE measuring bounds
    // so they never turn into an opaque milky-blue ball hiding the real 8K surface!
    let planetHasOwnClouds = false;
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
        const mats = Array.isArray(pm.node.material)
          ? pm.node.material
          : [pm.node.material];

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
            if (typeof m.opacity === 'number') m.opacity = Math.min(m.opacity, 0.88);
            if (m.map) m.map.anisotropy = 8;
            if (m.map && m.emissive !== undefined) {
              m.emissiveMap = m.map;
              m.emissive = new THREE.Color(0xf4f9ff);
              m.emissiveIntensity = 0.16;
            }
            m.needsUpdate = true;
          });
        } else {
          pm.node.renderOrder = 1;
          mats.forEach((m) => {
            m.fog = false;
            m.transparent = false;
            m.depthWrite = true;
            if (m.color) m.color.setHex(0xffffff);
            if (m.map) m.map.anisotropy = 8;
            if (m.map && m.emissive !== undefined) {
              m.emissiveMap = m.map;
              m.emissive = new THREE.Color(0xeef6ff);
              m.emissiveIntensity = 0.24;
            }
            if (typeof m.roughness === 'number') m.roughness = Math.max(0.62, m.roughness);
            if (typeof m.metalness === 'number') m.metalness = Math.min(0.05, m.metalness);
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
      // Keep procedural Earth tucked inside as an opaque safety core; only hide procedural clouds
      // if earth_8k.glb brings its own transparent cloud sphere!
      if (earthCoreMesh) earthCoreMesh.scale.setScalar(0.986);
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

  // Start unique .glb downloads in parallel (strictly NO galaxy, NO moon, and skip 8K Earth on mobile!)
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
// 6. MAIN SPACE DATA CENTER & IMAX EARTH WORLD FACTORY
// ============================================================================
export function createSpaceDataCenter({ scene, glowTex, state, onModelAttached = null }) {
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
  const goldFoilMaps = createKaptonMliGoldMaps();
  const solarMaps = createSolarCellMaps();
  const hullMaps = createAerospaceHullMaps();
  const earthMaps = createImaxEarthMaps(isMobile);

  const groundGroup = new THREE.Group();
  groundGroup.visible = true;
  scene.add(groundGroup);

  const spaceGroup = new THREE.Group();
  spaceGroup.visible = false;
  spaceGroup.scale.setScalar(0.0001);
  scene.add(spaceGroup);

  // --------------------------------------------------------------------------
  // 6A. GROUND SEGMENT: MEDICAL HUB, UNIFIED OGS + ROOFED AO/PAT WING & FIBER
  // --------------------------------------------------------------------------
  const userHub = buildMedicalUserHub(hullMaps);
  groundGroup.add(userHub.grp);

  const heroOgs = buildHeroOgsObservatory(hullMaps);
  groundGroup.add(heroOgs.stationGroup);

  const aoLab = buildAdaptiveOpticsLab(hullMaps, glowTex);
  groundGroup.add(aoLab.grp);

  // Split 1,550 nm Optical Fiber Trunk:
  //   1. Outer Trunk runs from Medical Hub into the outer concrete foundation skirt (zero deck poke!)
  //   2. Interior Coudé Conduit runs inside the roofed Coudé Optical Bridge from AO/PAT Lab -> OGS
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
  // 6B. ORBITAL SEGMENT: IMAX 70mm 770m PHOTOREALISTIC EARTH + SILKY RAYLEIGH + SUN
  // --------------------------------------------------------------------------
  const uOrbitalSunDir = uniform(ORBITAL_SUN_DIR.clone());
  const uCloudVis = uniform(0.0);

  const earthGroup = new THREE.Group();
  earthGroup.position.set(0.0, -276.0, 4.0);
  earthGroup.visible = false;
  earthGroup.scale.setScalar(0.0001);
  spaceGroup.add(earthGroup);

  // Tilt Earth axis so Thailand, Himalayas, Indian Ocean, Arabia & Asia rise directly
  // into the sunlit upper hemisphere visible from Low Earth Orbit!
  const earthTiltPivot = new THREE.Group();
  earthTiltPivot.rotation.set(1.22, -0.35, 0.18);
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

  // Subtle Cloud Drop-Shadow Layer directly beneath cloud deck for true ISS 3D cloud altitude!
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

  // Sunlit 3D Cyclone & Trade-Wind Cloud Deck floating cleanly above oceans & continents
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

  // Thin Crisp Silky Rayleigh Atmosphere Horizon Limb (ZERO flat blue bands!)
  const rayleighLimb = buildImaxRayleighLimb(earthRadius, uOrbitalSunDir, isMobile);
  earthGroup.add(rayleighLimb.group);

  // Localized Cyan Optical Scatter softly kissing cloud tops along the return beam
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
    laserGlareTex
  });
  astroSun.sunGroup.position.set(175.0, 96.0, -148.0);
  spaceGroup.add(astroSun.sunGroup);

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
  // 6C. CLEAN DEEP-SPACE PINPOINT STARFIELD (ZERO GALAXY / ZERO MOON)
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

    // Subtle realistic stellar spectral tints (O/B blue-white, A/F pure white, G/K warm pale gold)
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
  // 6D. NASA SPACECRAFT CONSTELLATION & ZERO-STUTTER VACUUM LASERS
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

  const uplinkBeam = createLaserLinkBeam({
    startPos: ANCHORS.OPT_EMITTER_POS,
    endPos: ANCHORS.GATEWAY_SAT_POS.clone().add(new THREE.Vector3(0.0, -2.0, 0.0)),
    coreRadius: 0.115,
    glowRadius: 0.40,
    coreHex: 0xffffff,
    glowHex: 0x38bdf8,
    speedSign: 1.0,
    packetCount: isMobile ? 3 : 5,
    packetScaleMul: 1.7,
    flareScaleMul: 8.0,
    beamSheathTex,
    glowTex,
    flareTex
  });
  groundGroup.add(uplinkBeam.group);

  const oislBeams = [
    createLaserLinkBeam({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.DATA_CENTER_RX_PORT,
      coreRadius: 0.082,
      glowRadius: 0.28,
      coreHex: 0xffffff,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: isMobile ? 2 : 3,
      packetScaleMul: 1.7,
      flareScaleMul: 7.5,
      beamSheathTex,
      glowTex,
      flareTex
    }),
    createLaserLinkBeam({
      startPos: ANCHORS.DATA_CENTER_DORSAL_PORT,
      endPos: ANCHORS.RELAY_1_POS,
      coreRadius: 0.058,
      glowRadius: 0.20,
      coreHex: 0xecfdf5,
      glowHex: 0x2dd4bf,
      speedSign: 1.0,
      packetCount: 2,
      packetScaleMul: 1.6,
      flareScaleMul: 7.0,
      beamSheathTex,
      glowTex,
      flareTex
    }),
    createLaserLinkBeam({
      startPos: ANCHORS.DATA_CENTER_AFT_PORT,
      endPos: ANCHORS.RELAY_2_POS,
      coreRadius: 0.058,
      glowRadius: 0.20,
      coreHex: 0xf0f9ff,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: 2,
      packetScaleMul: 1.6,
      flareScaleMul: 7.0,
      beamSheathTex,
      glowTex,
      flareTex
    }),
    createLaserLinkBeam({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.RELAY_1_POS,
      coreRadius: 0.048,
      glowRadius: 0.16,
      coreHex: 0xf0f9ff,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: 2,
      packetScaleMul: 1.5,
      flareScaleMul: 6.5,
      beamSheathTex,
      glowTex,
      flareTex
    })
  ];
  oislBeams.forEach((b) => spaceGroup.add(b.group));

  const returnEndPt = new THREE.Vector3().lerpVectors(
    ANCHORS.DATA_CENTER_RX_PORT,
    ANCHORS.DIAMOND_ANCHOR,
    0.42
  );
  const returnBeam = createLaserLinkBeam({
    startPos: ANCHORS.DATA_CENTER_RX_PORT,
    endPos: returnEndPt,
    coreRadius: 0.090,
    glowRadius: 0.32,
    coreHex: 0xffffff,
    glowHex: 0x38bdf8,
    speedSign: 1.0,
    packetCount: isMobile ? 2 : 4,
    packetScaleMul: 1.5,
    flareScaleMul: 6.5,
    beamSheathTex,
    glowTex,
    flareTex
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
  const tmpSunWorldPos = new THREE.Vector3();
  const tmpCamToSun = new THREE.Vector3();
  const tmpCamToStation = new THREE.Vector3();
  const constellationFocusPos = new THREE.Vector3(10.0, 158.0, 116.0);
  let currentSunGlare = 0.0;

  // --------------------------------------------------------------------------
  // 6E. PUBLIC LIFECYCLE CONTROLLERS (100% COMPATIBLE WITH main.js)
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
    uplinkBeam.update(t || 0.0, 0.0);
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
    void cloudBreach;

    const sf = clamp01(spaceFade);
    const fPow = clamp01(fiberPower);
    const aoPow = clamp01(Math.max(aoPatPower, modPower));
    const bPow = clamp01(beaconPower);
    const uPow = clamp01(uplinkPower);
    const oPow = clamp01(oislPower);
    const retPow = clamp01(returnBeamPower);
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
      // Slow majestic ISS orbital rotation (clouds drift gently ahead of surface + slight shadow offset!)
      const rotY = -1.62 + t * 0.0052;
      earthMesh.rotation.y = rotY;
      earthCloudMesh.rotation.y = rotY + 0.015 + t * 0.0018;
      earthCloudShadowMesh.rotation.y = earthCloudMesh.rotation.y - 0.009;
      earthCloudShadowMesh.rotation.x = -0.005;
      if (realEarthGlbHost.children.length > 0) {
        realEarthGlbHost.rotation.y = t * 0.0052;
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
    uplinkBeam.update(t, uPow * sf);
    for (let i = 0; i < oislBeams.length; i++) {
      oislBeams[i].update(t, oPow * sf);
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
      [
        beamSheathTex,
        flareTex,
        sdoSunTex,
        coronaHaloTex,
        laserGlareTex,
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
