```javascript
/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6B — Pure 1,550 nm FSO Space
 *           Telecom, NASA 3D Constellation, Majestic 770m Earth, Full-Sky
 *           Panoramic Galaxy Backdrop & Zero-Freeze SDO Astrophysical Sun)
 * Build   : BUILD 19:88 (100% Full File — Zero Moon, Giant 2,100m Colliding
 *           Galaxy + 360° Panoramic Milky Way Deep-Space Dome, Bulletproof
 *           Vivid 770m Earth with 3D Rayleigh Limb on Both PC & Mobile,
 *           Sun Repositioned Cleanly Below Skip Pill & Integrated Roofed OGS)
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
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
  DATA_CENTER_DORSAL_PORT: new THREE.Vector3(24.6, 169.4, 112.2),
  DATA_CENTER_AFT_PORT: new THREE.Vector3(31.8, 158.6, 108.4),
  RELAY_1_POS: new THREE.Vector3(-34.0, 174.0, 92.0),
  RELAY_2_POS: new THREE.Vector3(56.0, 178.0, 88.0),
  DIAMOND_ANCHOR: new THREE.Vector3(0.0, 14.2, -148.0)
});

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
// 2. PRE-BAKED ZERO-WGSL-STALL PROCEDURAL TEXTURES (LASERS, SUN, EARTH, GALAXY)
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
    ctx.fillStyle = `rgba(210, 246, 255, ${bandAlpha.toFixed(3)})`;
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

/**
 * Full-Sky 360° Panoramic Milky Way & Andromeda Galactic Backdrop Texture:
 *   • Sweeps diagonally across the ENTIRE deep-space sky dome behind the
 *     satellites & Space Data Center so every camera angle is filled with
 *     cosmic spiral bands, dark dust lanes, sapphire/violet nebulae & star clusters!
 */
function createPanoramicGalaxyDomeTex(isMobile = false) {
  const w = isMobile ? 768 : 1024;
  const h = isMobile ? 384 : 512;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const lat = (v - 0.5) * Math.PI;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);

    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const lon = u * Math.PI * 2.0;

      // Tilted galactic equator plane sweeping dramatically across the whole sky
      const sx = Math.cos(lon) * cosLat;
      const sy = sinLat;
      const sz = Math.sin(lon) * cosLat;

      const planeDist = Math.abs(sy * 0.80 + sx * 0.42 - sz * 0.42);
      const bandEnv = Math.exp(-Math.pow(planeDist / 0.34, 1.55));
      const wideHalo = Math.exp(-Math.pow(planeDist / 0.72, 1.45));

      const f1 = spaceFbm2D(sx * 3.2 + sz * 2.4 + 4.2, sy * 3.8 - sx * 1.9 + 2.7, 4);
      const f2 = spaceFbm2D(sx * 7.5 - sy * 4.2 + 9.1, sz * 7.5 + sx * 3.6 - 1.4, 3);
      const dustRift = clamp01((spaceFbm2D(sx * 5.8 + 1.3, sz * 5.8 + sy * 4.4, 3) - 0.47) * 3.2);
      const dustMask = 1.0 - dustRift * bandEnv * 0.62;

      // Primary Galactic Core Bulge + Secondary Andromeda Core on opposite quadrant
      const coreDist1 = Math.hypot(sx + 0.32, sy - 0.16, sz + 0.88);
      const coreGlow1 = Math.exp(-coreDist1 * coreDist1 * 2.4);
      const coreDist2 = Math.hypot(sx - 0.55, sy - 0.24, sz - 0.72);
      const coreGlow2 = Math.exp(-coreDist2 * coreDist2 * 3.2) * 0.72;

      const cloudDens = clamp01((bandEnv * (0.48 + f1 * 0.78) + wideHalo * f2 * 0.28) * dustMask);
      const cyanWisp = clamp01(bandEnv * Math.pow(f2, 1.6) * 0.95);
      const violetWisp = clamp01(wideHalo * Math.pow(f1, 1.8) * 0.75);

      let r =
        cloudDens * 34 +
        cyanWisp * 42 +
        violetWisp * 78 +
        coreGlow1 * 220 +
        coreGlow2 * 165;
      let g =
        cloudDens * 58 +
        cyanWisp * 112 +
        violetWisp * 52 +
        coreGlow1 * 188 +
        coreGlow2 * 155;
      let b =
        cloudDens * 124 +
        cyanWisp * 186 +
        violetWisp * 148 +
        coreGlow1 * 148 +
        coreGlow2 * 215;

      // Dense pinpoint background starfield baked into the cosmic dome
      const starRoll = spaceHash2D(px * 1.37 + 11.0, py * 1.93 + 7.0);
      const starThresh = 0.992 - bandEnv * 0.014;
      if (starRoll > starThresh) {
        const spark = Math.pow((starRoll - starThresh) / (1.0 - starThresh), 1.8) * 235;
        const tint = spaceHash2D(px * 0.7, py * 2.3);
        r += spark * (0.85 + tint * 0.22);
        g += spark * (0.92 + tint * 0.08);
        b += spark * (1.05 - tint * 0.18);
      }

      const idx = (py * w + px) * 4;
      d[idx] = Math.min(255, Math.round(r));
      d[idx + 1] = Math.min(255, Math.round(g));
      d[idx + 2] = Math.min(255, Math.round(b));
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
      ctx.fillStyle = `rgb(18, ${g}, ${b})`;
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
      ctx.fillStyle = `rgb(${shade}, ${shade + 4}, ${Math.min(255, shade + 10)})`;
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

/**
 * High-Detail ISS Blue Marble Earth + Swirling Cyclone Cloud Maps:
 *   • Runs natively at 1024x512 on Mobile (guaranteed crisp, NEVER black/missing!)
 *     and serves as an ultra-clean inner occlusion core behind Earth 8K on PC.
 */
function createEarthProceduralMaps(isMobile = false) {
  const w = isMobile ? 1024 : 1024;
  const h = isMobile ? 512 : 512;

  const albCv = document.createElement('canvas');
  albCv.width = w;
  albCv.height = h;
  const albCtx = albCv.getContext('2d');
  const albImg = albCtx.createImageData(w, h);
  const ad = albImg.data;

  const cldCv = document.createElement('canvas');
  cldCv.width = w;
  cldCv.height = h;
  const cldCtx = cldCv.getContext('2d');
  const cldImg = cldCtx.createImageData(w, h);
  const cd = cldImg.data;

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const lat = (v - 0.5) * Math.PI;
    const absLat = Math.abs(lat);
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const polarT = clamp01((absLat - 1.06) / 0.30);

    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const lon = u * Math.PI * 2.0;
      const nx = Math.cos(lon) * cosLat;
      const ny = sinLat;
      const nz = Math.sin(lon) * cosLat;

      const contMacro = spaceFbm2D(nx * 2.3 + nz * 1.3 + 4.1, ny * 2.6 - nz * 1.1 + 1.8, 4);
      const contFine = spaceFbm2D(nx * 6.8 - nz * 3.4 + 1.2, ny * 7.2 + nx * 2.4 - 3.6, 3);
      const elev = contMacro * 0.78 + contFine * 0.22;

      const landT = clamp01((elev - 0.515) / 0.085);
      const coastShelf = clamp01((elev - 0.46) / 0.06) * (1.0 - landT);
      const aridT = clamp01((0.62 - absLat) / 0.35) * clamp01((contFine - 0.44) / 0.26);
      const mtnSnow = clamp01((elev - 0.67) / 0.14);

      // Bathymetric sapphire ocean + turquoise coastal shelves
      const oceanR = 14 + coastShelf * 28;
      const oceanG = 56 + coastShelf * 78;
      const oceanB = 132 + coastShelf * 54 + (1.0 - elev) * 26;

      // Vivid emerald forests blended into sunlit ochre deserts & Himalayan snow ridges
      const landR = 46 * (1.0 - aridT) + 158 * aridT + mtnSnow * 135;
      const landG = 104 * (1.0 - aridT) + 138 * aridT + mtnSnow * 125;
      const landB = 58 * (1.0 - aridT) + 92 * aridT + mtnSnow * 145;

      const r = (oceanR * (1.0 - landT) + landR * landT) * (1.0 - polarT) + 234 * polarT;
      const g = (oceanG * (1.0 - landT) + landG * landT) * (1.0 - polarT) + 242 * polarT;
      const b = (oceanB * (1.0 - landT) + landB * landT) * (1.0 - polarT) + 252 * polarT;

      const idx = (py * w + px) * 4;
      ad[idx] = Math.min(255, Math.round(r));
      ad[idx + 1] = Math.min(255, Math.round(g));
      ad[idx + 2] = Math.min(255, Math.round(b));
      ad[idx + 3] = 255;

      // Trade-wind swirling cyclone cloud deck
      const swirl = Math.sin(lat * 4.5 + contFine * 3.2) * 0.42;
      const cldA = spaceFbm2D(
        nx * 4.6 - nz * 2.4 + swirl + 8.3,
        ny * 5.2 + nx * 1.9 - 2.4,
        4
      );
      const cldB = spaceNoise2D(nx * 13.5 + nz * 7.2, ny * 13.5 - nx * 5.0);
      const cloudCov = clamp01(((cldA * 0.78 + cldB * 0.22) - 0.49) / 0.24);
      cd[idx] = 246;
      cd[idx + 1] = 250;
      cd[idx + 2] = 255;
      cd[idx + 3] = Math.round(cloudCov * 228);
    }
  }

  albCtx.putImageData(albImg, 0, 0);
  cldCtx.putImageData(cldImg, 0, 0);

  const albedoTex = new THREE.CanvasTexture(albCv);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.ClampToEdgeWrapping;
  albedoTex.anisotropy = isMobile ? 4 : 8;
  albedoTex.needsUpdate = true;

  const cloudTex = new THREE.CanvasTexture(cldCv);
  cloudTex.colorSpace = THREE.SRGBColorSpace;
  cloudTex.wrapS = THREE.RepeatWrapping;
  cloudTex.wrapT = THREE.ClampToEdgeWrapping;
  cloudTex.anisotropy = isMobile ? 2 : 4;
  cloudTex.needsUpdate = true;

  return { albedoTex, cloudTex };
}

// ============================================================================
// 3. TRUE 3D DUAL-SHELL RAYLEIGH LIMB (OCCLUDED BY EARTH CORE) & FAST SDO SUN
// ============================================================================

/**
 * True 3D Concentric BackSide Rayleigh Atmospheric Limb Shells:
 *   • Because Earth (renderOrder = 1) is strictly opaque with depthWrite = true,
 *     these BackSide additive shells (renderOrder = 2, depthTest = true) are
 *     automatically occluded across the entire face of the planet and ONLY glow
 *     along Earth's true 3D curved horizon from every camera angle (0ms WGSL compile)!
 */
function buildZeroStallRayleighLimb(earthRadius, isMobile) {
  const segW = isMobile ? 36 : 56;
  const segH = isMobile ? 22 : 34;

  const innerGeo = new THREE.SphereGeometry(earthRadius * 1.020, segW, segH);
  const innerMat = new THREE.MeshBasicMaterial({
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthTest: true,
    depthWrite: false,
    fog: false
  });
  const innerShell = new THREE.Mesh(innerGeo, innerMat);
  innerShell.renderOrder = 2;
  innerShell.frustumCulled = false;

  const outerGeo = new THREE.SphereGeometry(earthRadius * 1.046, segW, segH);
  const outerMat = new THREE.MeshBasicMaterial({
    color: 0x1d68e8,
    transparent: true,
    opacity: 0.0,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthTest: true,
    depthWrite: false,
    fog: false
  });
  const outerShell = new THREE.Mesh(outerGeo, outerMat);
  outerShell.renderOrder = 2;
  outerShell.frustumCulled = false;

  const group = new THREE.Group();
  group.add(innerShell);
  group.add(outerShell);

  return {
    group,
    setOpacity(vis) {
      const v = clamp01(vis);
      innerMat.opacity = v * 0.56;
      outerMat.opacity = v * 0.26;
    },
    dispose() {
      innerGeo.dispose();
      innerMat.dispose();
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
// 4. ZERO-STUTTER VACUUM LASER BEAM BUILDER & GROUND / SPACE STRUCTURES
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
// 5. PARALLEL-FETCH .GLB HYDRATOR (ZERO MOON, HUGE 2,100m GALAXY, BULLETPROOF EARTH)
// ============================================================================
async function tryAttachOptionalGlbAssets({
  ogsHost,
  gatewayHost,
  dataCenterHost,
  relayHosts = [],
  earthHost = null,
  earthCoreMesh = null,
  earthCloudMesh = null,
  galaxyHost = null,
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
    const rawBox = new THREE.Box3().setFromObject(model);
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
      if (kind === 'galaxy' && node.material) {
        node.frustumCulled = false;
        node.renderOrder = -40;
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m) => {
          m.fog = false;
          m.depthWrite = false;
          m.transparent = true;
          m.blending = THREE.AdditiveBlending;
          if (m.color) m.color.multiplyScalar(1.35);
          m.needsUpdate = true;
        });
      }
      if (kind === 'planet' && node.material) {
        node.frustumCulled = false;
        node.renderOrder = 1;
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m) => {
          m.fog = false;
          m.transparent = false;
          m.depthWrite = true;
          if (m.color) m.color.setHex(0xffffff);
          if (m.map && m.emissive !== undefined) {
            m.emissiveMap = m.map;
            m.emissive = new THREE.Color(0xaad4f5);
            m.emissiveIntensity = 0.62;
          }
          if (typeof m.roughness === 'number') m.roughness = Math.max(0.60, m.roughness);
          if (typeof m.metalness === 'number') m.metalness = Math.min(0.06, m.metalness);
          m.needsUpdate = true;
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

    // For Earth 8K on PC: shrink procedural Blue Marble slightly inside (0.988) as a permanent
    // solid occlusion core so stars NEVER bleed through Earth under any GPU/driver condition!
    if (kind === 'planet') {
      if (earthCoreMesh) earthCoreMesh.scale.setScalar(0.988);
      if (earthCloudMesh) {
        earthCloudMesh.visible = false;
        earthCloudMesh.scale.setScalar(0.0001);
      }
    }

    host.add(wrapper);
    if (typeof onModelAttached === 'function') {
      try {
        onModelAttached(wrapper);
      } catch (_) {}
    }
  };

  // Start ALL unique .glb downloads in parallel right at boot (skipping 8K Earth on mobile!)
  const uniqueUrls = new Map();
  const enqueueFetch = (url) => {
    if (!url || uniqueUrls.has(url)) return;
    uniqueUrls.set(url, loadSingleGlb(url));
  };

  enqueueFetch(cfg.ogs);
  enqueueFetch(cfg.gateway);
  enqueueFetch(cfg.dataCenter);
  if (!isMobile) enqueueFetch(cfg.earth); // Mobile uses crisp built-in Blue Marble 2K (0 VRAM crash!)
  enqueueFetch(cfg.relay);
  enqueueFetch(cfg.galaxy);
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

  // Giant Panoramic Colliding Milky Way x Andromeda Galaxy filling the deep background
  if (cfg.galaxy) {
    orderedSpecs.push({
      url: cfg.galaxy,
      needsClone: false,
      host: galaxyHost,
      targetSpan: Math.max(2100.0, cfg.galaxySize || 0),
      rotOffsetX: 0.18,
      rotOffsetY: 0.34,
      rotOffsetZ: -0.26,
      kind: 'galaxy'
    });
  }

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
// 6. MAIN SPACE DATA CENTER & FSO TELECOM WORLD FACTORY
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
  const galaxyDomeTex = createPanoramicGalaxyDomeTex(isMobile);
  const goldFoilMaps = createKaptonMliGoldMaps();
  const solarMaps = createSolarCellMaps();
  const hullMaps = createAerospaceHullMaps();
  const earthMaps = createEarthProceduralMaps(isMobile);

  const groundGroup = new THREE.Group();
  groundGroup.visible = true;
  scene.add(groundGroup);

  const spaceGroup = new THREE.Group();
  spaceGroup.visible = false;
  spaceGroup.scale.setScalar(0.0001);
  scene.add(spaceGroup);

  // --------------------------------------------------------------------------
  // 6A. GROUND SEGMENT: MEDICAL HUB -> FIBER TRUNK -> ROOFED AO WING -> OGS
  // --------------------------------------------------------------------------
  const medicalHub = buildMedicalUserHub(hullMaps);
  groundGroup.add(medicalHub.grp);

  const aoLab = buildAdaptiveOpticsLab(hullMaps, glowTex);
  groundGroup.add(aoLab.grp);

  const heroOgs = buildHeroOgsObservatory(hullMaps);
  groundGroup.add(heroOgs.stationGroup);

  const outerFiberCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-42.0, 6.2, 166.0),
    new THREE.Vector3(-28.0, 8.8, 151.0),
    new THREE.Vector3(-19.5, 11.4, 141.5),
    new THREE.Vector3(-14.2, 13.1, 135.4)
  ]);
  const deckFiberCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(7.4, 16.95, 125.3),
    new THREE.Vector3(3.45, 16.95, 123.6),
    new THREE.Vector3(-2.5, 16.95, 121.0)
  ]);
  const fiberMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.4, 2.2, 2.6),
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const outerFiberMesh = new THREE.Mesh(
    new THREE.TubeGeometry(outerFiberCurve, 28, 0.19, 8, false),
    fiberMat
  );
  const deckFiberMesh = new THREE.Mesh(
    new THREE.TubeGeometry(deckFiberCurve, 18, 0.17, 8, false),
    fiberMat
  );
  groundGroup.add(outerFiberMesh);
  groundGroup.add(deckFiberMesh);

  const fiberPacketCount = isMobile ? 5 : 10;
  const fiberPackets = [];
  for (let i = 0; i < fiberPacketCount; i++) {
    const fMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xe0f8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(fMat);
    sp.scale.set(1.8, 1.8, 1.0);
    groundGroup.add(sp);
    fiberPackets.push({
      sp,
      mat: fMat,
      phase: i / fiberPacketCount,
      isDeck: i % 3 === 0
    });
  }

  // --------------------------------------------------------------------------
  // 6B. ORBITAL SEGMENT: GIANT 770m EARTH + 3D RAYLEIGH LIMB + SDO SUN
  // --------------------------------------------------------------------------
  const earthGroup = new THREE.Group();
  earthGroup.position.set(0.0, -276.0, 4.0);
  earthGroup.visible = false;
  earthGroup.scale.setScalar(0.0001);
  spaceGroup.add(earthGroup);

  const earthRadius = 385.0;
  const earthMat = new THREE.MeshStandardMaterial({
    map: earthMaps.albedoTex,
    emissiveMap: earthMaps.albedoTex,
    emissive: 0xaad4f5,
    emissiveIntensity: 0.64,
    roughness: 0.64,
    metalness: 0.04,
    transparent: false,
    depthWrite: true,
    fog: false
  });
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, isMobile ? 42 : 56, isMobile ? 28 : 36),
    earthMat
  );
  earthMesh.renderOrder = 1;
  earthMesh.frustumCulled = false;
  earthGroup.add(earthMesh);

  const earthCloudMat = new THREE.MeshBasicMaterial({
    map: earthMaps.cloudTex,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    fog: false
  });
  const earthCloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.007, isMobile ? 36 : 48, isMobile ? 24 : 32),
    earthCloudMat
  );
  earthCloudMesh.renderOrder = 2;
  earthCloudMesh.frustumCulled = false;
  earthGroup.add(earthCloudMesh);

  // True 3D Dual Concentric Rayleigh Atmosphere Limb (strictly occluded across Earth face!)
  const rayleighLimb = buildZeroStallRayleighLimb(earthRadius, isMobile);
  earthGroup.add(rayleighLimb.group);

  // Delicate Cyan Optical Scatter glowing softly inside cloud tops below the grazing laser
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
  cloudScatterSprite.scale.set(112.0, 56.0, 1.0);
  earthGroup.add(cloudScatterSprite);

  const realEarthGlbHost = new THREE.Group();
  earthGroup.add(realEarthGlbHost);

  // Zero-Freeze SDO Astrophysical Sun positioned cleanly near Earth's limb (below Skip button!)
  const astroSun = buildFastAstrophysicalSun({
    radius: 10.2,
    sdoTex: sdoSunTex,
    coronaTex: coronaHaloTex,
    laserGlareTex
  });
  astroSun.sunGroup.position.set(175.0, 96.0, -148.0);
  spaceGroup.add(astroSun.sunGroup);

  // Localized Cyan Specular Glint Sprites on TDRS Dish & Data Center Optical Port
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
  dcPortGlintSprite.position.copy(ANCHORS.DATA_CENTER_TURRET).add(new THREE.Vector3(-0.6, 0.2, 0.8));
  dcPortGlintSprite.scale.set(10.0, 2.6, 1.0);
  spaceGroup.add(dcPortGlintSprite);

  // --------------------------------------------------------------------------
  // 6C. FULL-SKY 360° PANORAMIC GALAXY DOME + GIANT 2,100m COLLIDING GALAXY
  //     (ZERO MOON — Cosmic Milky Way & Andromeda Fill the Deepest Background!)
  // --------------------------------------------------------------------------
  const galaxyDomeGeo = new THREE.SphereGeometry(1120.0, 36, 24);
  const galaxyDomeMat = new THREE.MeshBasicMaterial({
    map: galaxyDomeTex,
    color: 0xffffff,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const galaxyDomeMesh = new THREE.Mesh(galaxyDomeGeo, galaxyDomeMat);
  galaxyDomeMesh.position.set(0.0, 155.0, 115.0);
  galaxyDomeMesh.rotation.set(0.16, -0.45, 0.24);
  galaxyDomeMesh.renderOrder = -50;
  galaxyDomeMesh.frustumCulled = false;
  galaxyDomeMesh.visible = false;
  spaceGroup.add(galaxyDomeMesh);

  // Giant 3D Colliding Milky Way x Andromeda Galaxy (.glb) spanning the entire deep backdrop
  const galaxyGroup = new THREE.Group();
  galaxyGroup.position.set(-55.0, 190.0, -290.0);
  galaxyGroup.rotation.set(0.24, 0.14, -0.34);
  galaxyGroup.visible = false;
  galaxyGroup.scale.setScalar(0.0001);
  spaceGroup.add(galaxyGroup);
  const realGalaxyGlbHost = new THREE.Group();
  galaxyGroup.add(realGalaxyGlbHost);

  const galaxyNebulaOuterMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x2563eb,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const galaxyNebulaOuter = new THREE.Sprite(galaxyNebulaOuterMat);
  galaxyNebulaOuter.scale.set(1380.0, 640.0, 1.0);
  galaxyNebulaOuter.renderOrder = -42;
  galaxyGroup.add(galaxyNebulaOuter);

  const galaxyNebulaCoreMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const galaxyNebulaCore = new THREE.Sprite(galaxyNebulaCoreMat);
  galaxyNebulaCore.scale.set(480.0, 230.0, 1.0);
  galaxyNebulaCore.renderOrder = -41;
  galaxyGroup.add(galaxyNebulaCore);

  // Deep-Space Starfield (1 Static InstancedMesh Draw Call)
  const starCount = isMobile ? 550 : 1100;
  const starGeo = new THREE.PlaneGeometry(0.95, 0.95);
  const starMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe2f1ff,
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
  for (let i = 0; i < starCount; i++) {
    const th = spaceHash2D(i, 1.7) * Math.PI * 2.0;
    const ph = Math.acos(2.0 * spaceHash2D(i, 4.3) - 1.0);
    const rad = 460.0 + spaceHash2D(i, 8.9) * 340.0;
    starDummy.position.set(
      Math.sin(ph) * Math.cos(th) * rad,
      Math.cos(ph) * rad + 150.0,
      Math.sin(ph) * Math.sin(th) * rad
    );
    starDummy.lookAt(0, 155, 115);
    starDummy.scale.setScalar(0.38 + Math.pow(spaceHash2D(i, 6.2), 2.1) * 1.80);
    starDummy.updateMatrix();
    starInst.setMatrixAt(i, starDummy.matrix);
  }
  starInst.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  starInst.instanceMatrix.needsUpdate = true;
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

  // 1. PAT Optical Alignment Green Beacon (532 nm — OGS -> TDRS)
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

  // 2. Primary 1,550 nm FSO Uplink Laser (OGS -> TDRS)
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

  // 3. OISL Inter-Satellite Optical Mesh Links
  const oislBeams = [
    createLaserLinkBeam({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.DATA_CENTER_TURRET,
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

  // 4. 29.25° Grazing Return Laser Shaft (Data Center Turret -> Exosphere Handoff)
  const returnEndPt = new THREE.Vector3().lerpVectors(
    ANCHORS.DATA_CENTER_TURRET,
    ANCHORS.DIAMOND_ANCHOR,
    0.42
  );
  const returnBeam = createLaserLinkBeam({
    startPos: ANCHORS.DATA_CENTER_TURRET,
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

  // Parallel Download + Staggered Attachment of NASA / Sketchfab .GLB Assets (NO MOON!)
  tryAttachOptionalGlbAssets({
    ogsHost: heroOgs.ogsGroup,
    gatewayHost: gatewaySat.sat,
    dataCenterHost: orbitalDataCenter.dcGroup,
    relayHosts: relayNodes.map((rn) => rn.mesh),
    earthHost: realEarthGlbHost,
    earthCoreMesh: earthMesh,
    earthCloudMesh,
    galaxyHost: realGalaxyGlbHost,
    orbitingHosts: orbitingSats.map((os) => os.satNode),
    isMobile,
    isDisposedFn: () => disposed,
    onModelAttached
  });

  // Pre-allocated scratch vectors (zero per-frame GC inside rAF)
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
    galaxyDomeMesh.visible = false;
    galaxyDomeMat.opacity = 0.0;
    tdrsGlintMat.opacity = 0.0;
    dcPortGlintMat.opacity = 0.0;
    cloudScatterMat.opacity = 0.0;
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

    // Giant ISS-Scale 770m Earth rises cleanly AFTER camY > 98 (zero camera clip!)
    const earthVis = clamp01((camY - 98.0) / 26.0) * sf;
    const earthOn = earthVis > 0.008;
    earthGroup.visible = earthOn;
    earthGroup.scale.setScalar(earthOn ? 1.0 : 0.0001);
    earthGroup.position.y = -324.0 + earthVis * 48.0;
    earthCloudMat.opacity = earthVis * 0.92;
    rayleighLimb.setOpacity(earthVis);

    // Full-Sky Panoramic 360° Galaxy Dome + Giant 2,100m Colliding Galaxy Backdrop
    const galaxyVis = clamp01((camY - 64.0) / 34.0) * sf;
    const galaxyOn = galaxyVis > 0.01;
    galaxyDomeMesh.visible = galaxyOn;
    galaxyDomeMat.opacity = galaxyVis * 0.86;
    galaxyGroup.visible = galaxyOn;
    galaxyGroup.scale.setScalar(galaxyOn ? 1.0 : 0.0001);
    if (galaxyOn) {
      galaxyDomeMesh.rotation.y = -0.45 + t * 0.003;
      realGalaxyGlbHost.rotation.z = t * 0.006;
      const nebBreath = 0.90 + 0.10 * Math.sin(t * 0.42);
      galaxyNebulaOuterMat.opacity = galaxyVis * 0.34 * nebBreath;
      galaxyNebulaCoreMat.opacity = galaxyVis * 0.40 * nebBreath;
    } else {
      galaxyNebulaOuterMat.opacity = 0.0;
      galaxyNebulaCoreMat.opacity = 0.0;
    }

    if (earthOn) {
      earthMesh.rotation.y = -1.58 + t * 0.0055;
      earthCloudMesh.rotation.y = -1.58 + t * 0.0075;
      if (realEarthGlbHost.children.length > 0) {
        realEarthGlbHost.rotation.y = t * 0.0055;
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
      cloudScatterMat.opacity = clamp01(earthVis * retPow * 0.30 * scatterPulse);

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

    const starVis = clamp01((camY - 56.0) / 30.0) * sf;
    starInst.visible = starVis > 0.01;
    starInst.scale.setScalar(starVis > 0.01 ? 1.0 : 0.0001);
    starMat.opacity = starVis * 0.90;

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
    galaxyDomeMesh.visible = false;
    galaxyDomeMat.opacity = 0.0;
    currentSunGlare = 0.0;
    tdrsGlintMat.opacity = 0.0;
    dcPortGlintMat.opacity = 0.0;
    cloudScatterMat.opacity = 0.0;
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
        galaxyDomeTex,
        goldFoilMaps.map,
        solarMaps.map,
        hullMaps.map,
        earthMaps.albedoTex,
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
```
