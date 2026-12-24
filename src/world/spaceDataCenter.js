/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6.5 of 10 — Orbital Space Data
 *           Center, 4K Real-Satellite Earth & IMAX Volumetric Re-Entry World)
 * Purpose : Builds the 408km LEO Space Data Center (LAUNCH BAY 01) with glowing
 *           server-rack walls, overhead strip lighting & magnetic catapult deck;
 *           a towering 4K/2K Real-Satellite Earth streamed live from ESRI World
 *           Imagery (with Web Mercator polar-cap closure, ocean specular map,
 *           3D rotating cloud deck, and Analytical Perspective Rayleigh Halo
 *           that stays smooth on both mobile & desktop); and physically-accurate
 *           NASA/Starship High-AoA +36° Windward Re-Entry Plasma:
 *             • Conformal Windward Belly & Leading-Edge Plasma Mantle (clean dorsal)
 *             • 3D Airflow-Aligned Crossed Flame Ribbons (ZERO vertical red blobs!)
 *             • AoA-Tracked Tail-Anchored Turbulent TSL Fire-Wake (ZERO laser cone
 *               and ZERO wake piercing through the dorsal spine!)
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
  floor,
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

// Exact local copy of UNIFIED_SUN_DIR (+0.76, +0.27, -0.34)
const MASTER_SUN_VEC = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

export const SPACE_CONSTANTS = Object.freeze({
  DOCK_BASE: new THREE.Vector3(0.0, 125.0, 250.0)
});

// ============================================================================
// 1. DETERMINISTIC HASH, CORS TILE FETCHERS & 4K REAL-SATELLITE EARTH BUILDER
// ============================================================================
function spaceHash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function loadCorsImage(url, timeoutMs = 12000) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error(`Tile timeout: ${url}`));
      }
    }, timeoutMs);

    img.onload = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve(img);
      }
    };
    img.onerror = () => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        reject(new Error(`Tile error: ${url}`));
      }
    };
    img.src = url;
  });
}

async function runBatchedSettled(tasks, concurrency = 8, isDisposedFn = null) {
  const results = new Array(tasks.length);
  let cursor = 0;

  async function worker() {
    while (cursor < tasks.length) {
      if (isDisposedFn && isDisposedFn()) return;
      const idx = cursor++;
      try {
        results[idx] = { status: 'fulfilled', value: await tasks[idx]() };
      } catch (reason) {
        results[idx] = { status: 'rejected', reason };
      }
    }
  }

  const count = Math.min(concurrency, tasks.length);
  const workers = [];
  for (let i = 0; i < count; i++) workers.push(worker());
  await Promise.all(workers);
  return results;
}

function createSatelliteEarthTextures(isMobile = false) {
  const w = isMobile ? 2048 : 4096;
  const h = isMobile ? 1024 : 2048;

  const dayCv = document.createElement('canvas');
  dayCv.width = w;
  dayCv.height = h;
  const dCtx = dayCv.getContext('2d', { willReadFrequently: true });

  const oceanGrad = dCtx.createLinearGradient(0, 0, 0, h);
  oceanGrad.addColorStop(0.00, '#1d3654');
  oceanGrad.addColorStop(0.18, '#10315a');
  oceanGrad.addColorStop(0.50, '#0b284e');
  oceanGrad.addColorStop(0.82, '#10315a');
  oceanGrad.addColorStop(1.00, '#233f5e');
  dCtx.fillStyle = oceanGrad;
  dCtx.fillRect(0, 0, w, h);

  const dayTex = new THREE.CanvasTexture(dayCv);
  dayTex.colorSpace = THREE.SRGBColorSpace;
  dayTex.wrapS = THREE.RepeatWrapping;
  dayTex.wrapT = THREE.ClampToEdgeWrapping;
  dayTex.anisotropy = isMobile ? 4 : 12;
  dayTex.needsUpdate = true;

  const roughW = isMobile ? 512 : 1024;
  const roughH = isMobile ? 256 : 512;
  const roughCv = document.createElement('canvas');
  roughCv.width = roughW;
  roughCv.height = roughH;
  const rCtx = roughCv.getContext('2d');
  rCtx.fillStyle = '#a8a8a8';
  rCtx.fillRect(0, 0, roughW, roughH);

  const roughTex = new THREE.CanvasTexture(roughCv);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.ClampToEdgeWrapping;
  roughTex.needsUpdate = true;

  const cloudW = isMobile ? 1024 : 2048;
  const cloudH = isMobile ? 512 : 1024;
  const cloudCv = document.createElement('canvas');
  cloudCv.width = cloudW;
  cloudCv.height = cloudH;
  const cCtx = cloudCv.getContext('2d');
  cCtx.clearRect(0, 0, cloudW, cloudH);

  for (let i = 0; i < 460; i++) {
    const cx = spaceHash2D(i, 1.7) * cloudW;
    const latBand = (spaceHash2D(i, 4.3) - 0.5) * 1.62;
    const cy = (0.5 + Math.sin(latBand) * 0.44) * cloudH;
    const rx = 26 + spaceHash2D(i, 7.1) * 145;
    const ry = 8 + spaceHash2D(i, 9.9) * 32;
    const alpha = 0.07 + spaceHash2D(i, 3.3) * 0.19;

    const cg = cCtx.createRadialGradient(cx, cy, 2, cx, cy, rx);
    cg.addColorStop(0.00, `rgba(248, 252, 255, ${alpha.toFixed(3)})`);
    cg.addColorStop(0.62, `rgba(226, 238, 252, ${(alpha * 0.45).toFixed(3)})`);
    cg.addColorStop(1.00, 'rgba(226, 238, 252, 0.0)');
    cCtx.fillStyle = cg;
    cCtx.beginPath();
    cCtx.ellipse(cx, cy, rx, ry, (spaceHash2D(i, 6.2) - 0.5) * 0.34, 0, Math.PI * 2);
    cCtx.fill();
  }

  const cloudTex = new THREE.CanvasTexture(cloudCv);
  cloudTex.colorSpace = THREE.SRGBColorSpace;
  cloudTex.wrapS = THREE.RepeatWrapping;
  cloudTex.wrapT = THREE.ClampToEdgeWrapping;
  cloudTex.needsUpdate = true;

  return { dayCv, dayTex, roughCv, roughTex, cloudTex };
}

function updateEarthRoughnessFromSatellite(dayCv, roughCv, roughTex) {
  try {
    const rw = roughCv.width;
    const rh = roughCv.height;
    const rCtx = roughCv.getContext('2d', { willReadFrequently: true });
    rCtx.drawImage(dayCv, 0, 0, rw, rh);
    const img = rCtx.getImageData(0, 0, rw, rh);
    const d = img.data;

    for (let i = 0; i < d.length; i += 4) {
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const oceanScore = Math.max(0.0, Math.min(1.0, (b - r - 8) / 38.0));
      const darkWater = r < 68 && g < 92 && b > 40 ? 1.0 : 0.0;
      const waterMask = Math.max(oceanScore * 0.85, darkWater * 0.72);
      const roughByte = Math.round((0.88 - waterMask * 0.54) * 255);
      d[i] = roughByte;
      d[i + 1] = roughByte;
      d[i + 2] = roughByte;
      d[i + 3] = 255;
    }

    rCtx.putImageData(img, 0, 0);
    roughTex.needsUpdate = true;
  } catch (_) {}
}

async function streamEsriEarthZoom(
  canvas,
  texture,
  zoom,
  isDisposedFn,
  lonRange = null,
  latRange = null
) {
  const n = Math.pow(2, zoom);
  const txMin = lonRange
    ? Math.max(0, Math.floor(((lonRange[0] + 180) / 360) * n))
    : 0;
  const txMax = lonRange
    ? Math.min(n - 1, Math.floor(((lonRange[1] + 180) / 360) * n))
    : n - 1;

  const latToTy = (lat) => {
    const rad = (lat * Math.PI) / 180;
    return ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n;
  };
  const tyMin = latRange ? Math.max(0, Math.floor(latToTy(latRange[1]))) : 0;
  const tyMax = latRange ? Math.min(n - 1, Math.floor(latToTy(latRange[0]))) : n - 1;

  const tasks = [];
  for (let ty = tyMin; ty <= tyMax; ty++) {
    for (let tx = txMin; tx <= txMax; tx++) {
      const tX = tx;
      const tY = ty;
      const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${tY}/${tX}`;
      tasks.push(() => loadCorsImage(url, 12000).then((img) => ({ tx: tX, ty: tY, img })));
    }
  }

  const results = await runBatchedSettled(tasks, 8, isDisposedFn);
  if (isDisposedFn && isDisposedFn()) return 0;

  const ctx = canvas.getContext('2d');
  const cw = canvas.width;
  const ch = canvas.height;
  let loaded = 0;

  const tyToLat = (ty) => {
    const p = Math.PI - (2 * Math.PI * ty) / n;
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(p) - Math.exp(-p)));
  };

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (!r || r.status !== 'fulfilled' || !r.value) continue;
    const { tx, ty, img } = r.value;

    const lon0 = (tx / n) * 360 - 180;
    const lon1 = ((tx + 1) / n) * 360 - 180;
    const latN = tyToLat(ty);
    const latS = tyToLat(ty + 1);

    const x0 = ((lon0 + 180) / 360) * cw;
    const x1 = ((lon1 + 180) / 360) * cw;
    const yTop = ((90 - latN) / 180) * ch;
    const yBot = ((90 - latS) / 180) * ch;

    ctx.drawImage(img, x0 - 0.5, yTop - 0.5, x1 - x0 + 1.0, yBot - yTop + 1.0);

    // Close Web Mercator polar gap cleanly at north (ty === 0) & south (ty === n - 1) caps
    if (ty === 0 && yTop > 0) {
      ctx.drawImage(img, 0, 0, img.width, 4, x0 - 0.5, 0, x1 - x0 + 1.0, yTop + 1.0);
    }
    if (ty === n - 1 && yBot < ch) {
      ctx.drawImage(
        img,
        0,
        img.height - 4,
        img.width,
        4,
        x0 - 0.5,
        yBot - 0.5,
        x1 - x0 + 1.0,
        ch - yBot + 1.0
      );
    }
    loaded++;
  }

  if (loaded > 0) {
    texture.needsUpdate = true;
  }
  return loaded;
}

// ============================================================================
// 2. PROCEDURAL TEXTURES: LAUNCH BAY SERVER WALLS, AIRFLOW FLAME & RAYLEIGH
// ============================================================================
function createServerRackWallTexture() {
  const w = 1024;
  const h = 512;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');

  ctx.fillStyle = '#030812';
  ctx.fillRect(0, 0, w, h);

  const cols = 20;
  const colW = w / cols;
  for (let c = 0; c < cols; c++) {
    const xBase = c * colW;
    ctx.fillStyle = '#071122';
    ctx.fillRect(xBase + 3, 12, colW - 6, h - 24);

    for (let row = 0; row < 32; row++) {
      const y = 20 + row * 15;
      const active = spaceHash2D(c * 3.1, row * 7.3);
      if (active > 0.34) {
        const segs = 1 + Math.floor(spaceHash2D(c, row * 2.9) * 3);
        for (let s = 0; s < segs; s++) {
          const sx = xBase + 7 + s * 13 + spaceHash2D(c + s, row) * 4;
          const sw = 5 + spaceHash2D(row, c + s * 4.1) * 8;
          const isTeal = spaceHash2D(c * 5.2, row + s) > 0.58;
          ctx.fillStyle = isTeal ? '#2dd4bf' : '#38bdf8';
          ctx.fillRect(sx, y, Math.min(sw, xBase + colW - 8 - sx), 5);
        }
      }
    }
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an aerodynamic streamwise flame ribbon texture (head = top/uv.y=1,
 * flickering tapering fiery orange-crimson tail = bottom/uv.y=0) for 3D
 * velocity-aligned ribbons — NEVER stands vertically upright!
 */
function createStreamwiseFlameRibbonTexture() {
  const w = 128;
  const h = 256;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1); // 0 = front/head (+Z), 1 = trailing tip (-Z)
    const headRamp = Math.min(1.0, v / 0.14);
    const tailFade = Math.pow(Math.max(0.0, 1.0 - v), 1.35);
    const halfWidth = 0.44 * (0.55 + 0.45 * Math.sin(Math.min(1.0, v * 1.4) * Math.PI * 0.65)) * Math.pow(Math.max(0.0, 1.0 - v * 0.85), 0.55);

    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const nx = (u - 0.5) * 2.0;
      const wiggle = Math.sin(v * 11.0 + Math.cos(v * 5.0) * 1.4) * 0.16 * v;
      const dist = Math.abs(nx + wiggle) / Math.max(0.06, halfWidth);
      const radial = Math.max(0.0, 1.0 - Math.pow(dist, 1.75));
      const flicker =
        0.58 +
        0.24 * Math.sin(v * 19.0 - nx * 4.5) +
        0.18 * Math.cos(v * 31.0 + nx * 7.2);

      const dens = Math.max(0.0, Math.min(1.0, radial * headRamp * tailFade * flicker));
      const heat = Math.max(0.0, Math.min(1.0, (1.0 - v * 0.82) * radial * 1.15));

      const r = Math.round(Math.min(255, 210 + heat * 45));
      const g = Math.round(Math.min(255, heat * 115 + Math.pow(heat, 2.2) * 125));
      const b = Math.round(Math.min(255, Math.pow(heat, 3.4) * 175));

      const idx = (py * w + px) * 4;
      d[idx] = r;
      d[idx + 1] = g;
      d[idx + 2] = b;
      d[idx + 3] = Math.round(dens * 220);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function createMicroEmberStreakTexture() {
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 64, 256);

  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.00, 'rgba(255, 92, 14, 0.0)');
  g.addColorStop(0.28, 'rgba(255, 138, 28, 0.56)');
  g.addColorStop(0.80, 'rgba(255, 212, 114, 0.96)');
  g.addColorStop(0.94, 'rgba(255, 248, 224, 1.0)');
  g.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(32, 128, 7.0, 118, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

function createVaporClusterTexture() {
  const size = 128;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 60);
  g.addColorStop(0.00, 'rgba(244, 250, 255, 0.72)');
  g.addColorStop(0.42, 'rgba(218, 236, 252, 0.34)');
  g.addColorStop(0.78, 'rgba(196, 224, 248, 0.09)');
  g.addColorStop(1.00, 'rgba(196, 224, 248, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContinuousWakeFallbackTex() {
  const w = 256;
  const h = 512;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let py = 0; py < h; py++) {
    const v = 1.0 - py / (h - 1); // 1 = near tail, 0 = far trailing end
    const headFade = Math.max(0.0, Math.min(1.0, (1.0 - v) / 0.14));
    const tailFade = Math.pow(Math.max(0.0, Math.min(1.0, v / 0.88)), 1.55);
    const env = headFade * tailFade;

    for (let px = 0; px < w; px++) {
      const u = px / w;
      const theta = u * Math.PI * 2.0;
      const streak =
        0.48 +
        0.28 * Math.sin(theta * 4.0 + v * 16.0) +
        0.24 * Math.cos(theta * 7.0 - v * 26.0 + Math.sin(v * 11.0));
      const breakup = Math.max(0.0, Math.min(1.0, (streak - 0.18) / 0.82));
      const heat = Math.max(0.0, Math.min(1.0, Math.pow(v, 0.85) * breakup));

      const r = Math.round(Math.min(255, 190 + heat * 65));
      const g = Math.round(Math.min(255, heat * 104 + Math.pow(heat, 2.3) * 115));
      const b = Math.round(Math.min(255, Math.pow(heat, 3.2) * 145 + (1.0 - v) * 32));
      const a = Math.round(Math.max(0.0, Math.min(1.0, env * breakup)) * 205);

      const idx = (py * w + px) * 4;
      d[idx] = r;
      d[idx + 1] = g;
      d[idx + 2] = b;
      d[idx + 3] = a;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function createEarthRayleighHaloTexture() {
  const size = 1024;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const rEdge = 0.76;
  const rOuter = 0.985;

  const smoothstep01 = (e0, e1, x) => {
    const t = Math.max(0.0, Math.min(1.0, (x - e0) / (e1 - e0)));
    return t * t * (3.0 - 2.0 * t);
  };

  for (let py = 0; py < size; py++) {
    const ny = (py / (size - 1)) * 2.0 - 1.0;
    for (let px = 0; px < size; px++) {
      const nx = (px / (size - 1)) * 2.0 - 1.0;
      const r = Math.hypot(nx, ny);
      const idx = (py * size + px) * 4;

      if (r >= rOuter || r < 0.68) {
        d[idx] = 0;
        d[idx + 1] = 0;
        d[idx + 2] = 0;
        d[idx + 3] = 0;
        continue;
      }

      const cosSun = nx / Math.max(0.0001, r);
      const sunDay = smoothstep01(-0.34, 0.56, cosSun);
      const terminator = Math.exp(-Math.pow((cosSun + 0.04) / 0.25, 2.0));
      const sunWeight = 0.14 + 0.86 * sunDay;

      const h = Math.max(0.0, (r - rEdge) / (rOuter - rEdge));
      const innerGuard = smoothstep01(0.68, 0.745, r);
      const outerZero = smoothstep01(rOuter, 0.89, r);

      const innerRim = Math.exp(-h * 11.8);
      const midGlow = Math.exp(-h * 4.5);
      const outerHalo = Math.exp(-h * 2.15) * (1.0 - h) * (1.0 - h);

      const density =
        (innerRim * 0.54 + midGlow * 0.44 + outerHalo * 0.16) *
        innerGuard *
        outerZero *
        sunWeight;

      const wInner = innerRim * 0.62;
      const wMid = midGlow * 0.52;
      const wOuter = outerHalo * 0.28;
      const wSum = Math.max(0.0001, wInner + wMid + wOuter);

      let cr = (210 * wInner + 66 * wMid + 18 * wOuter) / wSum;
      let cg = (239 * wInner + 162 * wMid + 74 * wOuter) / wSum;
      let cb = (255 * wInner + 255 * wMid + 196 * wOuter) / wSum;

      const termMix = terminator * innerRim * 0.34;
      cr = cr * (1.0 - termMix) + 255 * termMix;
      cg = cg * (1.0 - termMix) + 196 * termMix;
      cb = cb * (1.0 - termMix) + 138 * termMix;

      d[idx] = Math.round(Math.min(255, cr));
      d[idx + 1] = Math.round(Math.min(255, cg));
      d[idx + 2] = Math.round(Math.min(255, cb));
      d[idx + 3] = Math.round(Math.max(0.0, Math.min(1.0, density)) * 242);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 3. TSL SHADERS: RAYLEIGH ATMOSPHERE, WINDWARD BELLY PLASMA & TURBULENT WAKE
// ============================================================================
function tslFireFbm(coord) {
  const i = floor(coord);
  const f = fract(coord);
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));

  const h = (p) => fract(sin(dot(p, vec2(127.1, 311.7))).mul(43758.5453123));
  const a = h(i);
  const b = h(i.add(vec2(1.0, 0.0)));
  const c = h(i.add(vec2(0.0, 1.0)));
  const d = h(i.add(vec2(1.0, 1.0)));

  const n1 = mix(mix(a, b, u.x), mix(c, d, u.x), u.y);

  const c2 = coord.mul(2.18).add(vec2(3.7, -5.2));
  const i2 = floor(c2);
  const f2 = fract(c2);
  const u2 = f2.mul(f2).mul(float(3.0).sub(f2.mul(2.0)));
  const a2 = h(i2);
  const b2 = h(i2.add(vec2(1.0, 0.0)));
  const c2n = h(i2.add(vec2(0.0, 1.0)));
  const d2 = h(i2.add(vec2(1.0, 1.0)));
  const n2 = mix(mix(a2, b2, u2.x), mix(c2n, d2, u2.x), u2.y);

  return n1.mul(0.62).add(n2.mul(0.38));
}

/**
 * 3D Multi-Frequency Domain-Warped Gyroid Fluid Fire Turbulence (zero grid
 * artifacts, organic billowing 3D fire vortices, fast WebGPU WGSL compilation).
 */
function tslVolumetricFireGyroid3D(p) {
  const g1 = dot(sin(p), cos(vec3(p.y, p.z, p.x)));
  const p2 = p
    .mul(2.05)
    .add(vec3(g1.mul(0.88), g1.mul(-0.72), g1.mul(0.80)));
  const g2 = dot(sin(p2), cos(vec3(p2.y, p2.z, p2.x)));
  return clamp(g1.mul(0.56).add(g2.mul(0.44)).mul(0.35).add(0.5), 0.0, 1.0);
}

/**
 * IMAX 3D Raymarched Volumetric Windward Belly & Bow-Shock Real Fire (WebGPU TSL):
 *   • Marches 12 volumetric steps inside a tight box strictly beneath the nose,
 *     swept delta leading edges & underside RCC heat shield (carves out dorsal
 *     Pearl Ceramic fuselage so ZERO fire ever pierces or obscures the top!)
 *   • Beer-Lambert optical self-absorption renders dense fiery plasma curls
 *     with blazing white-gold stagnation tip -> roaring orange -> crimson edges!
 */
function createTslVolumetricBellyFireMaterial(uTime, uHeat, uCamLocal, isMobile = false) {
  if (isMobile) return { mat: null, isTsl: false };
  try {
    const boxMin = vec3(-2.45, -0.96, -2.15);
    const boxMax = vec3(2.45, 0.24, 2.55);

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

    const STEPS = 12;
    const ds = marchLen.div(float(STEPS));

    const dither = fract(
      sin(dot(positionLocal.xy.add(vec2(positionLocal.z, uTime.mul(0.23))), vec2(12.9898, 78.233))).mul(
        43758.5453
      )
    );

    const cDarkSmoke = vec3(0.28, 0.04, 0.01);
    const cCrimson = vec3(0.95, 0.14, 0.015);
    const cOrange = vec3(1.22, 0.48, 0.05);
    const cWhiteGold = vec3(1.55, 1.24, 0.72);

    let accCol = vec3(0.0, 0.0, 0.0);
    let trans = float(1.0);

    for (let i = 0; i < STEPS; i++) {
      const frac = float(i).add(float(0.20).add(dither.mul(0.60))).div(float(STEPS));
      const p = ro.add(rd.mul(tStart.add(marchLen.mul(frac))));

      // Axial position: 0 at nose (+2.15), 1 at trailing edge (-1.75)
      const zNorm = clamp(float(2.18).sub(p.z).div(3.95), 0.0, 1.25);
      const zMask = smoothstep(-0.08, 0.08, zNorm).mul(smoothstep(1.12, 0.78, zNorm));

      // Valkyrie X1 cranked-kite delta span profile
      const wingSpan = float(0.16).add(pow(max(float(0.0001), min(zNorm, float(1.0))), float(0.72)).mul(1.88));
      const spanRatio = abs(p.x).div(wingSpan);

      // Windward bow-shock shell strictly under belly & wrapping swept leading edges
      const bellyCenterY = float(-0.14).sub(zNorm.mul(0.08));
      const shellThickY = float(0.20).add(zNorm.mul(0.22));
      const yDist = abs(p.y.sub(bellyCenterY)).div(shellThickY);

      // Carve out dorsal interior so white Pearl Ceramic upper spine stays 100% crisp!
      const dorsalGuard = smoothstep(0.12, -0.06, p.y.sub(spanRatio.mul(0.14)));
      const radialEnv = smoothstep(1.24, 0.42, spanRatio).mul(smoothstep(1.35, 0.18, yDist));

      // Rapidly-advecting 3D turbulent compression flames streaming nose -> tail
      const flowP = vec3(
        p.x.mul(2.85),
        p.y.mul(4.20),
        p.z.mul(2.15).add(uTime.mul(17.5))
      );
      const turb = tslVolumetricFireGyroid3D(flowP);

      const noseStag = exp(zNorm.mul(-4.2)).mul(smoothstep(0.85, 0.0, spanRatio));
      const leadEdgeGlow = smoothstep(0.65, 0.96, spanRatio).mul(smoothstep(1.18, 0.94, spanRatio));

      const rawDens = radialEnv
        .mul(zMask)
        .mul(dorsalGuard)
        .mul(smoothstep(0.20, 0.80, turb.add(noseStag.mul(0.45)).add(leadEdgeGlow.mul(0.32))));
      const stepDens = max(float(0.0), rawDens.mul(uHeat).mul(2.65));

      const temp = clamp(
        noseStag
          .mul(1.05)
          .add(leadEdgeGlow.mul(0.55))
          .add(turb.mul(0.68))
          .add(float(1.0).sub(min(zNorm, float(1.0))).mul(0.22)),
        0.0,
        1.0
      );

      let emitCol = mix(cDarkSmoke, cCrimson, smoothstep(0.08, 0.34, temp));
      emitCol = mix(emitCol, cOrange, smoothstep(0.30, 0.68, temp));
      emitCol = mix(emitCol, cWhiteGold, smoothstep(0.68, 0.98, temp));

      const stepAlpha = float(1.0).sub(exp(stepDens.mul(ds).negate()));
      accCol = accCol.add(emitCol.mul(stepAlpha).mul(trans));
      trans = trans.mul(float(1.0).sub(stepAlpha));
    }

    const finalAlpha = clamp(float(1.0).sub(trans), 0.0, 0.92);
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
    console.warn('[spaceDataCenter] 3D Volumetric Belly Fire fallback active:', err);
    return { mat: null, isTsl: false };
  }
}

/**
 * IMAX 3D Raymarched Volumetric Real Fire-Wake (WebGPU TSL):
 *   • Marches 14 volumetric steps inside an AoA-tracked tail-anchored 3D box
 *   • Sculpted by undulating billowing 3D Gyroid fire curls & Beer-Lambert
 *     self-absorption -> authentic Starship / Gravity roaring volumetric fire!
 *   • Zero flat cylinders, zero washed-out white laser beam!
 */
function createTslVolumetricWakeFireMaterial(uTime, uWakeStr, uWakeTail, uCamLocal, isMobile = false) {
  if (isMobile) return { mat: null, isTsl: false };
  try {
    const boxMin = vec3(-4.80, -3.45, -27.30);
    const boxMax = vec3(4.80, 4.75, 0.70);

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

    const STEPS = 14;
    const ds = marchLen.div(float(STEPS));

    const dither = fract(
      sin(dot(positionLocal.xy.add(vec2(positionLocal.z, uTime.mul(0.31))), vec2(12.9898, 78.233))).mul(
        43758.5453
      )
    );

    const wakeLen = float(14.5).add(uWakeTail.mul(12.0));
    const cIonMagenta = vec3(0.48, 0.10, 0.30);
    const cCrimson = vec3(0.92, 0.12, 0.015);
    const cAmber = vec3(1.18, 0.44, 0.04);
    const cWhiteGold = vec3(1.52, 1.18, 0.64);

    let accCol = vec3(0.0, 0.0, 0.0);
    let trans = float(1.0);

    for (let i = 0; i < STEPS; i++) {
      const frac = float(i).add(float(0.18).add(dither.mul(0.64))).div(float(STEPS));
      const p = ro.add(rd.mul(tStart.add(marchLen.mul(frac))));

      const zDist = float(0.55).sub(p.z);
      const s = clamp(zDist.div(wakeLen), 0.0, 1.35);
      const sSafe = max(float(0.0001), min(s, float(1.0)));

      // Smooth attachment at tail anchor & organic feathery downwind fade
      const headMask = smoothstep(-0.25, 0.85, zDist);
      const tailFade = smoothstep(1.05, 0.22, s);

      // Organic billowing centerline sway & gentle upward thermal curl
      const swayX = sin(uTime.mul(8.5).sub(s.mul(9.2))).mul(sSafe).mul(sSafe).mul(0.92);
      const swayY = pow(sSafe, float(1.25))
        .mul(0.82)
        .add(cos(uTime.mul(7.4).sub(s.mul(7.8))).mul(sSafe).mul(sSafe).mul(0.58));

      const rx = float(1.08).add(pow(sSafe, float(0.76)).mul(2.35));
      const ry = float(0.58).add(pow(sSafe, float(0.70)).mul(2.15));

      // Multi-scale 3D billowing turbulent fire eddies streaming rapidly downwind
      const flowP = vec3(
        p.x.sub(swayX).mul(1.18),
        p.y.sub(swayY).mul(1.32),
        p.z.mul(0.48).add(uTime.mul(15.2))
      );
      const turb = tslVolumetricFireGyroid3D(flowP);

      const warp = turb.sub(0.5).mul(float(0.32).add(sSafe.mul(0.68)));
      const rNorm = length(vec2(p.x.sub(swayX).div(rx), p.y.sub(swayY).div(ry))).add(warp);

      // Volumetric flame core + billowing outer tongues (never hard cylinder edges!)
      const coreDens = exp(rNorm.mul(rNorm).mul(-2.15));
      const billowMask = smoothstep(1.18, 0.16, rNorm).mul(smoothstep(0.24, 0.82, turb));

      const rawDens = coreDens
        .mul(0.65)
        .add(billowMask.mul(0.78))
        .mul(headMask)
        .mul(tailFade);
      const stepDens = max(float(0.0), rawDens.mul(uWakeStr).mul(0.52));

      // Blackbody temperature drops smoothly from blazing tail -> crimson -> ionized violet
      const temp = clamp(
        float(1.0)
          .sub(sSafe.mul(0.84))
          .mul(0.72)
          .add(coreDens.mul(0.42))
          .add(turb.mul(0.34))
          .sub(0.24),
        0.0,
        1.0
      );

      let emitCol = mix(cIonMagenta, cCrimson, smoothstep(0.06, 0.34, temp));
      emitCol = mix(emitCol, cAmber, smoothstep(0.30, 0.68, temp));
      emitCol = mix(emitCol, cWhiteGold, smoothstep(0.70, 0.98, temp));

      const stepAlpha = float(1.0).sub(exp(stepDens.mul(ds).negate()));
      accCol = accCol.add(emitCol.mul(stepAlpha).mul(trans));
      trans = trans.mul(float(1.0).sub(stepAlpha));
    }

    const finalAlpha = clamp(float(1.0).sub(trans), 0.0, 0.92);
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
    console.warn('[spaceDataCenter] 3D Volumetric Wake Fire fallback active:', err);
    return { mat: null, isTsl: false };
  }
}

function createInnerSurfaceLimbMaterial(uSpaceFade, isMobile = false) {
  if (isMobile) return null;
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const sunDir = vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z);

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const limbRim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.8));
    const sunLit = smoothstep(-0.30, 0.58, dot(N, sunDir));
    const terminator = smoothstep(-0.22, 0.08, dot(N, sunDir)).mul(
      float(1.0).sub(smoothstep(0.08, 0.42, dot(N, sunDir)))
    );

    const cBlue = vec3(0.32, 0.68, 1.0);
    const cGold = vec3(1.0, 0.68, 0.40);
    const col = mix(cBlue, cGold, terminator.mul(0.42));
    const alpha = clamp(
      limbRim.mul(float(0.10).add(sunLit.mul(0.62))).mul(uSpaceFade),
      0.0,
      0.66
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = col.mul(1.18);
    mat.opacityNode = alpha;
    return mat;
  } catch (err) {
    console.warn('[spaceDataCenter] Inner Rayleigh veil skipped cleanly:', err);
    return null;
  }
}

/**
 * Conformal Windward Belly & Leading-Edge Plasma Mantle (NASA/Starship TPS):
 * Hugs strictly under the nose, swept wing leading edges, and hexagonal RCC
 * underside while streaming rapidly nose (+Z, uv.y=1) -> tail (-Z, uv.y=0)
 * so the white Pearl Ceramic dorsal spine stays crisp & un-pierced!
 */
function createTslWindwardBellyMaterial(uTime, uHeat, isMobile = false) {
  if (!isMobile) {
    try {
      const pUv = uv();
      const N = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));
      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      const viewSoft = pow(max(float(0.0001), ndv), float(1.35));

      // Streamwise fast plasma flow from nose (uv.y = 1) back across belly to tail (uv.y = 0)
      const flowUv = vec2(pUv.x.mul(7.5), pUv.y.mul(5.8).add(uTime.mul(11.5)));
      const warpX = tslFireFbm(flowUv.mul(0.85)).sub(0.5).mul(1.25);
      const n1 = tslFireFbm(flowUv.add(vec2(warpX, uTime.mul(3.0))));
      const n2 = tslFireFbm(
        vec2(pUv.x.mul(15.0).add(warpX.mul(1.4)), pUv.y.mul(10.5).add(uTime.mul(16.0)))
      );
      const turb = n1.mul(0.58).add(n2.mul(0.42));

      // Soft feathered perimeter at port/starboard wing edges & trailing edge
      const sideEdge = smoothstep(0.0, 0.16, pUv.x).mul(smoothstep(1.0, 0.84, pUv.x));
      const tailEdge = smoothstep(0.0, 0.20, pUv.y);
      const noseStag = smoothstep(0.58, 0.96, pUv.y);

      const heatMask = clamp(
        turb.mul(0.70).add(noseStag.mul(0.42)).add(pUv.y.mul(0.18)),
        0.0,
        1.0
      );

      const cCrimson = vec3(0.82, 0.10, 0.015);
      const cOrange = vec3(1.00, 0.36, 0.04);
      const cGold = vec3(1.00, 0.84, 0.46);

      let col = mix(cCrimson, cOrange, smoothstep(0.14, 0.56, heatMask));
      col = mix(col, cGold, smoothstep(0.62, 0.96, heatMask));

      const flameBreakup = smoothstep(0.18, 0.78, turb.add(noseStag.mul(0.32)));
      const pulse = float(0.90).add(sin(uTime.mul(26.0).add(pUv.y.mul(14.0))).mul(0.10));

      const alpha = clamp(
        viewSoft
          .mul(sideEdge)
          .mul(tailEdge)
          .mul(flameBreakup)
          .mul(uHeat)
          .mul(pulse)
          .mul(0.58),
        0.0,
        0.52
      );

      const mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      mat.colorNode = col.mul(1.14);
      mat.opacityNode = alpha;
      return { mat, isTsl: true };
    } catch (err) {
      console.warn('[spaceDataCenter] TSL Windward Belly fallback active:', err);
    }
  }
  return { mat: null, isTsl: false };
}

/**
 * Physically-Undulating, High-Contrast Turbulent Plasma Wake (2 Balanced Layers):
 *   • Tier 0: Roaring amber-orange incandescent inner flame wake with crisp
 *             streamwise filaments & fiery breakup (never clips to white beam!)
 *   • Tier 1: Billowing crimson-red to faint ionized magenta-violet outer wake
 *   • Uses live TSL vertex wave displacement so the wake curls & flickers organically!
 */
function createTslContinuousWakeMaterial(uTime, uWakeStr, tier = 0, isMobile = false) {
  if (!isMobile) {
    try {
      const pUv = uv();
      const N = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));

      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      const edgePow = tier === 0 ? 1.95 : 2.55;
      const softTubeMask = pow(max(float(0.0001), ndv), float(edgePow));

      // Organic downwind flame undulation (0 at tail anchor -> roaring sway downwind)
      const sAlong = float(1.0).sub(pUv.y);
      const waveAmp = sAlong.mul(sAlong).mul(tier === 0 ? 0.58 : 1.05);
      const swayX = sin(uTime.mul(11.0).sub(sAlong.mul(10.5)).add(float(tier * 1.8))).mul(waveAmp);
      const swayY = cos(uTime.mul(9.2).sub(sAlong.mul(8.8)).add(float(tier * 2.5))).mul(
        waveAmp.mul(0.72)
      );

      // High-contrast domain-warped flame filaments + Kelvin-Helmholtz billows
      const flowSpeed = float(tier === 0 ? 11.5 : 8.2);
      const freqX = float(tier === 0 ? 9.0 : 12.0);
      const freqY = float(tier === 0 ? 5.2 : 6.8);
      const seedOff = vec2(float(tier * 4.3), float(-tier * 2.7));

      const uvBase = vec2(
        pUv.x.mul(freqX).add(seedOff.x),
        pUv.y.mul(freqY).add(uTime.mul(flowSpeed)).add(seedOff.y)
      );
      const wX = tslFireFbm(uvBase.mul(0.78)).sub(0.5).mul(tier === 0 ? 1.55 : 1.95);
      const wY = tslFireFbm(uvBase.add(vec2(5.1, -3.4))).sub(0.5).mul(1.45);

      const nBillow = tslFireFbm(uvBase.add(vec2(wX.mul(0.85), wY.mul(0.60))));
      const nStreaks = tslFireFbm(
        vec2(
          pUv.x.mul(freqX.mul(2.1)).add(wX.mul(1.2)),
          pUv.y.mul(freqY.mul(1.45)).add(uTime.mul(flowSpeed.mul(1.42))).add(wY)
        )
      );
      const turb = nBillow.mul(0.54).add(nStreaks.mul(0.46));

      // Smooth attachment behind tail & organic wispy fiery breakup toward far wake
      const headFade = smoothstep(1.0, 0.87, pUv.y);
      const tailDissolve = smoothstep(
        tier === 0 ? 0.14 : 0.02,
        tier === 0 ? 0.62 : 0.48,
        pUv.y.add(turb.sub(0.48).mul(0.48))
      );
      const longitudinal = headFade.mul(tailDissolve);

      // Rich blackbody fire palette — keeps fiery orange & crimson alive without whiteout!
      const heatAlong = clamp(
        pUv.y.mul(tier === 0 ? 0.82 : 0.64).add(turb.mul(0.52)).sub(tier === 0 ? 0.22 : 0.34),
        0.0,
        1.0
      );

      const cIonMagenta = vec3(0.46, 0.10, 0.26);
      const cCrimson = vec3(0.86, 0.11, 0.015);
      const cAmber = vec3(1.00, 0.38, 0.04);
      const cGold = vec3(1.00, 0.82, 0.44);

      let col = mix(cIonMagenta, cCrimson, smoothstep(0.06, 0.34, heatAlong));
      col = mix(col, cAmber, smoothstep(0.30, 0.68, heatAlong));
      col = mix(col, cGold, smoothstep(0.72, 0.98, heatAlong));

      const pulse = float(0.88).add(
        sin(uTime.mul(24.0 + tier * 6.0).add(pUv.y.mul(18.0))).mul(0.12)
      );

      // Crisp flame-tongue breakup so you see roaring fire tendrils, NOT a solid beam!
      const density = smoothstep(0.30, 0.84, turb.add(pUv.y.mul(0.14)));
      const baseOp = float(tier === 0 ? 0.40 : 0.24);

      const alpha = clamp(
        softTubeMask.mul(longitudinal).mul(density).mul(uWakeStr).mul(pulse).mul(baseOp),
        0.0,
        tier === 0 ? 0.38 : 0.22
      );

      const mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      mat.positionNode = positionLocal.add(vec3(swayX, swayY, float(0.0)));
      mat.colorNode = col.mul(tier === 0 ? 1.08 : 0.96);
      mat.opacityNode = alpha;
      return { mat, isTsl: true };
    } catch (err) {
      console.warn('[spaceDataCenter] TSL Continuous Wake fallback active:', err);
    }
  }
  return { mat: null, isTsl: false };
}

// ============================================================================
// 4. PARAMETRIC GEOMETRIES: WINDWARD BELLY MANTLE, WAKE TUBE & 3D RIBBONS
// ============================================================================

/**
 * Conformal half-parabolic windward plasma mantle hugging ONLY the nose,
 * swept wing leading edges, and underside RCC heat-shield belly.
 */
function createWindwardBellyShellGeo() {
  const segsZ = 24;
  const segsU = 22;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segsZ; i++) {
    const t = i / segsZ; // 0 = nose (+2.05), 1 = trailing edge (-1.68)
    const z = 2.05 - t * 3.73;

    // Matches Valkyrie X1 cranked-kite delta silhouette
    const rx = 0.14 + Math.pow(t, 0.72) * 1.88 * (1.0 - Math.max(0.0, t - 0.82) * 0.42);
    const ry = 0.14 + Math.pow(t, 0.58) * 0.36;
    const yOff = -0.055 - t * 0.04;

    for (let j = 0; j <= segsU; j++) {
      const u = j / segsU; // 0 = starboard leading edge, 0.5 = belly centerline, 1 = port leading edge
      const ang = (0.06 - u * 1.12) * Math.PI;
      const vx = Math.cos(ang) * rx;
      const vy = yOff + Math.sin(ang) * ry;
      positions.push(vx, vy, z);
      uvs.push(u, 1.0 - t);
    }
  }

  const row = segsU + 1;
  for (let iz = 0; iz < segsZ; iz++) {
    for (let iu = 0; iu < segsU; iu++) {
      const p00 = iz * row + iu;
      const p10 = (iz + 1) * row + iu;
      const p01 = iz * row + (iu + 1);
      const p11 = (iz + 1) * row + (iu + 1);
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

/**
 * Elliptical-to-billowing turbulent wake tube anchored cleanly behind the tail.
 */
function createContinuousWakeTubeGeo(lengthZ, radiusX, radiusY, flare) {
  const segsZ = 32;
  const segsR = 20;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segsZ; i++) {
    const s = i / segsZ; // 0 = tail anchor, 1 = far wake end
    const z = -s * lengthZ;
    const expand = 0.72 + Math.pow(s, 0.76) * flare;
    const rx = radiusX * expand;
    const ry = radiusY * (0.68 + Math.pow(s, 0.68) * flare * 1.25);
    // Gentle upward curl as turbulent wake expands behind the trailing edge
    const curveY = Math.pow(s, 1.25) * 0.65;

    for (let j = 0; j <= segsR; j++) {
      const u = j / segsR;
      const a = u * Math.PI * 2.0;
      positions.push(Math.cos(a) * rx, Math.sin(a) * ry + curveY, z);
      uvs.push(u, 1.0 - s);
    }
  }

  const row = segsR + 1;
  for (let iz = 0; iz < segsZ; iz++) {
    for (let ir = 0; ir < segsR; ir++) {
      const p00 = iz * row + ir;
      const p10 = (iz + 1) * row + ir;
      const p01 = iz * row + (ir + 1);
      const p11 = (iz + 1) * row + (ir + 1);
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

/**
 * Crossed 3D ribbon geometry aligned strictly along the local Z airflow axis
 * (visible from every 360° camera angle — NEVER stands vertically upright!).
 */
function createCrossedAirflowRibbonGeo(halfWidth = 0.055) {
  const w = halfWidth;
  const halfL = 0.5;
  const positions = new Float32Array([
    -w, 0, -halfL,   w, 0, -halfL,   w, 0,  halfL,  -w, 0,  halfL,
     0, -w, -halfL,  0, w, -halfL,   0, w,  halfL,   0, -w, halfL
  ]);
  const uvs = new Float32Array([
    0, 0,  1, 0,  1, 1,  0, 1,
    0, 0,  1, 0,  1, 1,  0, 1
  ]);
  const indices = [
    0, 1, 2, 0, 2, 3,
    4, 5, 6, 4, 6, 7
  ];

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 5. MAIN SPACE DATA CENTER, 4K EARTH & IMAX RE-ENTRY WORLD FACTORY
// ============================================================================
export function createSpaceDataCenter({ scene, glowTex, state }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let isDisposed = false;
  const dockBase = SPACE_CONSTANTS.DOCK_BASE;

  const spaceGroup = new THREE.Group();
  spaceGroup.visible = true;
  scene.add(spaceGroup);

  // --------------------------------------------------------------------------
  // 5D. HYBRID IMAX 3D RAYMARCHED VOLUMETRIC REAL FIRE RE-ENTRY SYSTEM
  //     • Desktop WebGPU: 12-Step Volumetric Belly Bow-Shock Fire + 14-Step
  //       Volumetric AoA-Tracked Trailing Real Fire-Wake (Beer-Lambert Self-Absorption!)
  //     • Mobile Fallback: Lightweight Conformal Windward Shell + Wake Tube
  //     • Complemented by 3D Velocity-Aligned Flame Ribbons & 110 Micro-Ember Sparks
  // --------------------------------------------------------------------------
  const reentryRig = new THREE.Group();
  reentryRig.visible = true;
  reentryRig.scale.setScalar(0.0001);
  scene.add(reentryRig);

  const hullFireGroup = new THREE.Group();
  reentryRig.add(hullFireGroup);

  // Wake anchor group positioned dynamically at the ship's real trailing edge in velocity space!
  const wakeAnchorGroup = new THREE.Group();
  reentryRig.add(wakeAnchorGroup);

  const uFireTime = uniform(0.0);
  const uFireHeat = uniform(0.0);
  const uWakeStr = uniform(0.0);
  const uWakeTail = uniform(0.0);
  const uBellyCamLocal = uniform(new THREE.Vector3(0, 0, 5));
  const uWakeCamLocal = uniform(new THREE.Vector3(0, 0, 5));

  // Desktop WebGPU: True 3D Raymarched Volumetric Real Fire Domains
  const volBellyBundle = createTslVolumetricBellyFireMaterial(
    uFireTime,
    uFireHeat,
    uBellyCamLocal,
    isMobile
  );
  const volWakeBundle = createTslVolumetricWakeFireMaterial(
    uFireTime,
    uWakeStr,
    uWakeTail,
    uWakeCamLocal,
    isMobile
  );

  let volBellyFireMesh = null;
  let volWakeFireMesh = null;

  if (volBellyBundle.isTsl && volBellyBundle.mat) {
    const bellyBoxGeo = new THREE.BoxGeometry(4.90, 1.20, 4.70);
    bellyBoxGeo.translate(0.0, -0.36, 0.20);
    volBellyFireMesh = new THREE.Mesh(bellyBoxGeo, volBellyBundle.mat);
    volBellyFireMesh.frustumCulled = false;
    volBellyFireMesh.renderOrder = 4;
    volBellyFireMesh.scale.setScalar(0.0001);
    hullFireGroup.add(volBellyFireMesh);
  }

  if (volWakeBundle.isTsl && volWakeBundle.mat) {
    const wakeBoxGeo = new THREE.BoxGeometry(9.60, 8.20, 28.00);
    wakeBoxGeo.translate(0.0, 0.65, -13.30);
    volWakeFireMesh = new THREE.Mesh(wakeBoxGeo, volWakeBundle.mat);
    volWakeFireMesh.frustumCulled = false;
    volWakeFireMesh.renderOrder = 4;
    volWakeFireMesh.scale.setScalar(0.0001);
    wakeAnchorGroup.add(volWakeFireMesh);
  }

  // Mobile / Non-Volumetric Fallback Shell & Wake Tube (automatically skipped on Desktop WebGPU)
  const useVolumetricFire = Boolean(volBellyFireMesh && volWakeFireMesh);
  const tslBellyBundle = useVolumetricFire
    ? { mat: null, isTsl: false }
    : createTslWindwardBellyMaterial(uFireTime, uFireHeat, isMobile);
  const tslWakeInner = useVolumetricFire
    ? { mat: null, isTsl: false }
    : createTslContinuousWakeMaterial(uFireTime, uWakeStr, 0, isMobile);
  const tslWakeOuter = useVolumetricFire
    ? { mat: null, isTsl: false }
    : createTslContinuousWakeMaterial(uFireTime, uWakeStr, 1, isMobile);

  const wakeFallbackTex = createContinuousWakeFallbackTex();
  const wakeFallbackMat = new THREE.MeshBasicMaterial({
    map: wakeFallbackTex,
    color: 0xff7e26,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });

  const bellyFallbackMat = new THREE.MeshBasicMaterial({
    map: wakeFallbackTex,
    color: 0xff6e1a,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });

  const bellyShellGeo = createWindwardBellyShellGeo();
  const fireBellyShellMesh = new THREE.Mesh(
    bellyShellGeo,
    tslBellyBundle.isTsl && tslBellyBundle.mat ? tslBellyBundle.mat : bellyFallbackMat
  );
  fireBellyShellMesh.renderOrder = 4;
  if (useVolumetricFire) fireBellyShellMesh.scale.setScalar(0.0001);
  hullFireGroup.add(fireBellyShellMesh);

  let wakeCoreInnerMesh = null;
  let wakeCoreOuterMesh = null;
  let wakeMobileFallbackMesh = null;

  if (!useVolumetricFire) {
    if (tslWakeInner.isTsl && tslWakeInner.mat) {
      wakeCoreInnerMesh = new THREE.Mesh(
        createContinuousWakeTubeGeo(24.0, 1.05, 0.44, 1.55),
        tslWakeInner.mat
      );
      wakeCoreInnerMesh.position.set(0, 0.08, 0.25);
      wakeCoreInnerMesh.renderOrder = 4;
      wakeAnchorGroup.add(wakeCoreInnerMesh);

      wakeCoreOuterMesh = new THREE.Mesh(
        createContinuousWakeTubeGeo(34.0, 1.48, 0.68, 2.45),
        tslWakeOuter.mat
      );
      wakeCoreOuterMesh.position.set(0, 0.12, 0.10);
      wakeCoreOuterMesh.renderOrder = 3;
      wakeAnchorGroup.add(wakeCoreOuterMesh);
    } else {
      wakeMobileFallbackMesh = new THREE.Mesh(
        createContinuousWakeTubeGeo(28.0, 1.22, 0.56, 2.05),
        wakeFallbackMat
      );
      wakeMobileFallbackMesh.position.set(0, 0.10, 0.18);
      wakeMobileFallbackMesh.renderOrder = 4;
      wakeAnchorGroup.add(wakeMobileFallbackMesh);
    }
  }

  // Tight incandescent stagnation glow right at the RCC nose tip
  const noseHeatMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffd284,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const noseHeatSprite = new THREE.Sprite(noseHeatMat);
  noseHeatSprite.position.set(0, -0.05, 1.88);
  noseHeatSprite.scale.set(0.60, 0.32, 1);
  noseHeatSprite.renderOrder = 4;
  hullFireGroup.add(noseHeatSprite);

  // Soft warm ambient plasma bounce under the belly (restrained — zero red washout)
  const atmoHeatBloomMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xff6b1c,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const atmoHeatBloom = new THREE.Sprite(atmoHeatBloomMat);
  atmoHeatBloom.position.set(0, -0.26, 0.15);
  atmoHeatBloom.renderOrder = 3;
  hullFireGroup.add(atmoHeatBloom);

  // 3. 3D Airflow-Aligned Crossed Flame Ribbons streaming smoothly off the belly
  //    & swept wing edges backward along -velDir (REPLACES upright red Sprites!)
  const flameRibbonTex = createStreamwiseFlameRibbonTexture();
  const flameRibbonCount = isMobile ? 22 : 40;
  const flameRibbonGeo = createCrossedAirflowRibbonGeo(0.24);
  const flameRibbonMat = new THREE.MeshBasicMaterial({
    map: flameRibbonTex,
    color: 0xff9236,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const bellyFlameMesh = new THREE.InstancedMesh(flameRibbonGeo, flameRibbonMat, flameRibbonCount);
  bellyFlameMesh.frustumCulled = false;
  bellyFlameMesh.renderOrder = 4;
  bellyFlameMesh.scale.setScalar(0.0001);
  reentryRig.add(bellyFlameMesh);

  const flameRibbonSeeds = [];
  for (let i = 0; i < flameRibbonCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const spanT = spaceHash2D(i, 3.1);
    flameRibbonSeeds.push({
      phase: i / flameRibbonCount,
      speed: 2.6 + spaceHash2D(i, 4.7) * 1.9,
      // Spawn strictly along the windward nose, swept wing leading edges & belly!
      shipX: side * (0.10 + spanT * 1.62),
      shipY: -0.10 - spaceHash2D(i, 6.3) * 0.14,
      shipZ: 1.65 - spanT * 2.55,
      len: 1.85 + spaceHash2D(i, 8.9) * 2.65,
      width: 0.62 + spaceHash2D(i, 2.3) * 0.78,
      driftOut: side * (0.18 + spaceHash2D(i, 7.1) * 0.45),
      roll: spaceHash2D(i, 5.9) * Math.PI
    });
  }

  // 4. 110 3D Velocity-Aligned Micro-Ember Sparks spawning from belly -> trailing wake
  const emberTex = createMicroEmberStreakTexture();
  const emberCount = isMobile ? 56 : 110;
  const emberGeo = createCrossedAirflowRibbonGeo(0.048);
  const emberMat = new THREE.MeshBasicMaterial({
    map: emberTex,
    color: 0xffc66e,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const emberInstancedMesh = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
  emberInstancedMesh.frustumCulled = false;
  emberInstancedMesh.renderOrder = 5;
  emberInstancedMesh.scale.setScalar(0.0001);
  reentryRig.add(emberInstancedMesh);

  const emberSeeds = [];
  for (let e = 0; e < emberCount; e++) {
    const side = e % 2 === 0 ? 1 : -1;
    const spanT = spaceHash2D(e, 1.9);
    emberSeeds.push({
      phase: e / emberCount,
      speed: 1.55 + spaceHash2D(e, 3.7) * 1.75,
      shipX: side * (0.12 + spanT * 1.75),
      shipY: -0.12 - spaceHash2D(e, 7.3) * 0.16,
      shipZ: 1.55 - spanT * 2.65,
      spreadX: (spaceHash2D(e, 4.1) - 0.5) * 3.8,
      spreadY: (spaceHash2D(e, 8.3) - 0.42) * 2.6,
      len: 1.5 + spaceHash2D(e, 9.7) * 2.9,
      width: 0.58 + spaceHash2D(e, 2.1) * 0.68,
      ang: spaceHash2D(e, 5.1) * Math.PI * 2.0
    });
  }
  const instDummy = new THREE.Object3D();

  const vaporTex = createVaporClusterTexture();
  const vaporCount = isMobile ? 16 : 28;
  const vaporClusters = [];
  for (let v = 0; v < vaporCount; v++) {
    const ang = (v / vaporCount) * Math.PI * 2.0;
    const vMat = new THREE.SpriteMaterial({
      map: vaporTex,
      color: 0xe6f4ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(vMat);
    sp.position.set(Math.cos(ang) * 4.4, Math.sin(ang) * 3.6, -1.2);
    sp.renderOrder = 4;
    reentryRig.add(sp);
    vaporClusters.push({ sprite: sp, mat: vMat, ang });
  }

  const alignDummy = new THREE.Object3D();
  const tmpVelNorm = new THREE.Vector3();
  const tmpDroneQuat = new THREE.Quaternion();
  const tmpTailInVel = new THREE.Vector3();
  const tmpSpawnVel = new THREE.Vector3();
  const tmpVolCamLocal = new THREE.Vector3();
  const tmpCamToEarth = new THREE.Vector3();
  const tmpSunProj = new THREE.Vector3();
  const tmpHaloUp = new THREE.Vector3();
  const tmpHaloBasis = new THREE.Matrix4();

  function updateEarthAtmosphere(cameraPos, sf) {
    if (!cameraPos || sf <= 0.01) {
      atmoHaloMesh.scale.setScalar(0.0001);
      atmoHaloMat.opacity = 0.0;
      return;
    }

    tmpCamToEarth.subVectors(cameraPos, earthGroup.position);
    const dist = tmpCamToEarth.length();
    if (dist <= earthRadius + 2.5) {
      atmoHaloMesh.scale.setScalar(0.0001);
      atmoHaloMat.opacity = 0.0;
      return;
    }

    tmpCamToEarth.divideScalar(dist);
    const rRatio = earthRadius / dist;
    const planeDistFromCenter = earthRadius * rRatio;
    const horizonRadius = earthRadius * Math.sqrt(Math.max(0.0001, 1.0 - rRatio * rRatio));

    atmoHaloMesh.position
      .copy(earthGroup.position)
      .addScaledVector(tmpCamToEarth, planeDistFromCenter);

    const sunDotU = MASTER_SUN_VEC.dot(tmpCamToEarth);
    tmpSunProj.copy(MASTER_SUN_VEC).addScaledVector(tmpCamToEarth, -sunDotU);
    if (tmpSunProj.lengthSq() < 0.0001) {
      tmpSunProj.set(1, 0, 0);
    } else {
      tmpSunProj.normalize();
    }
    tmpHaloUp.crossVectors(tmpCamToEarth, tmpSunProj).normalize();
    tmpHaloBasis.makeBasis(tmpSunProj, tmpHaloUp, tmpCamToEarth);
    atmoHaloMesh.quaternion.setFromRotationMatrix(tmpHaloBasis);

    const planeHalfSize = horizonRadius / 0.76;
    atmoHaloMesh.scale.set(planeHalfSize, planeHalfSize, 1.0);
    atmoHaloMat.opacity = 0.92 * sf;
  }

  // --------------------------------------------------------------------------
  // 5E. LIFECYCLE CONTROLLERS (100% API-COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function updateIdle({ dt, t, cameraPos, chargeProgress }) {
    void t;
    spaceGroup.scale.setScalar(1.0);
    reentryRig.scale.setScalar(0.0001);
    bayGroup.position.copy(dockBase);

    for (let c = 0; c < launchClamps.length; c++) {
      const lc = launchClamps[c];
      lc.mesh.position.x = lc.side * (3.35 + chargeProgress * 0.15);
    }

    earthMesh.rotation.y += dt * 0.012;
    cloudMesh.rotation.y += dt * 0.018;
    uSpaceFade.value = 1.0;
    updateEarthAtmosphere(cameraPos, 1.0);
    orbitalSunMat.opacity = 0.52 + chargeProgress * 0.10;
  }

  function updateLaunch({
    dt,
    t,
    cameraPos,
    dronePos,
    droneQuat,
    velDir,
    clampRetract,
    plungeProgress,
    reentryHeat,
    meteorTail,
    sonicShock,
    reentryBackdrop,
    snowWindIntensity,
    cloudBreach,
    spaceFade
  }) {
    void plungeProgress;
    void reentryBackdrop;
    void snowWindIntensity;
    void cloudBreach;

    const sf = Math.max(0.0, Math.min(1.0, spaceFade || 0.0));
    const clampR = Math.max(0.0, Math.min(1.0, clampRetract || 0.0));

    spaceGroup.scale.setScalar(sf > 0.01 ? 1.0 : 0.0001);
    uSpaceFade.value = sf;
    updateEarthAtmosphere(cameraPos, sf);
    orbitalSunMat.opacity = 0.56 * sf;
    starMat.opacity = 0.80 * sf;

    for (let c = 0; c < launchClamps.length; c++) {
      const lc = launchClamps[c];
      lc.mesh.position.x = lc.side * (3.5 + clampR * 4.4);
    }

    earthMesh.rotation.y += dt * 0.015;
    cloudMesh.rotation.y += dt * 0.022;

    const heat = Math.max(0.0, Math.min(1.0, reentryHeat || 0.0));
    const mTail = Math.max(0.0, Math.min(1.0, meteorTail || 0.0));
    const shock = Math.max(0.0, Math.min(1.0, sonicShock || 0.0));

    uFireTime.value = t;
    uFireHeat.value = heat;

    if (dronePos && (heat > 0.01 || mTail > 0.01 || shock > 0.01)) {
      reentryRig.scale.setScalar(1.0);
      reentryRig.position.copy(dronePos);

      // Align reentryRig strictly with velocity vector (+Z = forward, -Z = wake downwind!)
      if (velDir && velDir.lengthSq() > 0.0001) {
        tmpVelNorm.copy(velDir).normalize();
        alignDummy.position.set(0, 0, 0);
        alignDummy.up.set(0, 1, 0);
        alignDummy.lookAt(tmpVelNorm);
        reentryRig.quaternion.copy(alignDummy.quaternion);
      } else if (droneQuat) {
        reentryRig.quaternion.copy(droneQuat);
      }

      // Compute relative attitude of the high-AoA spacecraft inside velocity space
      if (droneQuat) {
        tmpDroneQuat.copy(droneQuat);
        hullFireGroup.quaternion
          .copy(reentryRig.quaternion)
          .invert()
          .multiply(tmpDroneQuat);
      } else {
        hullFireGroup.quaternion.identity();
      }

      // Compute exact trailing-edge belly anchor in velocity space so the wake ALWAYS
      // trails smoothly out from behind the lower belly & tail (NEVER pierces dorsal spine!)
      tmpTailInVel.set(0, -0.16, -1.42).applyQuaternion(hullFireGroup.quaternion);
      wakeAnchorGroup.position.copy(tmpTailInVel);

      const hSq = heat * heat;
      const flicker = 0.91 + 0.09 * Math.sin(t * 27.0);
      const wakeStrength = Math.max(heat * 0.92, mTail);
      uWakeStr.value = wakeStrength;
      uWakeTail.value = mTail;

      // 1. Desktop WebGPU: 3D Raymarched Volumetric Real Fire (Belly + Wake)
      if (useVolumetricFire) {
        fireBellyShellMesh.scale.setScalar(0.0001);
        volBellyFireMesh.scale.setScalar(heat > 0.01 ? 1.0 : 0.0001);
        volWakeFireMesh.scale.setScalar(wakeStrength > 0.01 ? 1.0 : 0.0001);

        if (cameraPos) {
          reentryRig.updateMatrixWorld(true);
          if (heat > 0.01) {
            volBellyFireMesh.worldToLocal(tmpVolCamLocal.copy(cameraPos));
            uBellyCamLocal.value.copy(tmpVolCamLocal);
          }
          if (wakeStrength > 0.01) {
            volWakeFireMesh.worldToLocal(tmpVolCamLocal.copy(cameraPos));
            uWakeCamLocal.value.copy(tmpVolCamLocal);
          }
        }
      } else {
        // Mobile Fallback: Conformal Windward Belly Shell
        fireBellyShellMesh.scale.set(
          1.0 + heat * 0.06,
          1.0 + heat * 0.12,
          1.0 + heat * 0.04
        );
        if (!tslBellyBundle.isTsl) {
          bellyFallbackMat.opacity = Math.min(0.42, hSq * 0.40);
        }
      }

      noseHeatSprite.scale.set(
        (0.54 + heat * 0.22) * flicker,
        (0.28 + heat * 0.14) * flicker,
        1
      );
      noseHeatMat.opacity = Math.min(0.24, 0.22 * hSq * flicker);

      atmoHeatBloom.scale.set(
        (2.1 + heat * 0.85) * flicker,
        (0.86 + heat * 0.36) * flicker,
        1
      );
      atmoHeatBloomMat.opacity = Math.min(0.14, 0.13 * hSq);

      // 2. 3D Airflow-Aligned Belly Flame Ribbons (subtle swirling tongues complementing volume!)
      if (heat > 0.02) {
        bellyFlameMesh.scale.setScalar(1.0);
        flameRibbonMat.opacity = Math.min(useVolumetricFire ? 0.34 : 0.56, hSq * (useVolumetricFire ? 0.32 : 0.54));
        for (let i = 0; i < flameRibbonCount; i++) {
          const fr = flameRibbonSeeds[i];
          const lp = (fr.phase + t * fr.speed) % 1.0;
          const lifeEnv = Math.sin(lp * Math.PI);

          // Start on the ship's real windward belly/wing edge, then sweep back along -Z_vel!
          tmpSpawnVel
            .set(fr.shipX, fr.shipY, fr.shipZ)
            .applyQuaternion(hullFireGroup.quaternion);

          const trailDist = lp * (4.4 + heat * 3.8);
          instDummy.position.set(
            tmpSpawnVel.x + fr.driftOut * lp,
            tmpSpawnVel.y + Math.sin(lp * Math.PI) * 0.12,
            tmpSpawnVel.z - trailDist
          );
          instDummy.rotation.set(0, 0, fr.roll + lp * 0.8);
          instDummy.scale.set(
            fr.width * (0.65 + lp * 0.85) * Math.max(0.05, lifeEnv),
            fr.width * (0.65 + lp * 0.85) * Math.max(0.05, lifeEnv),
            fr.len * (0.72 + lp * 0.78) * Math.max(0.08, lifeEnv)
          );
          instDummy.updateMatrix();
          bellyFlameMesh.setMatrixAt(i, instDummy.matrix);
        }
        bellyFlameMesh.instanceMatrix.needsUpdate = true;
      } else {
        bellyFlameMesh.scale.setScalar(0.0001);
        flameRibbonMat.opacity = 0.0;
      }

      // 3. AoA-Tracked Tail-Anchored 2-Layer Turbulent TSL Fire-Wake + Micro Embers
      // 3. Fallback Wake Tubes (Mobile) + 110 3D Velocity-Aligned Micro-Ember Sparks
      if (wakeStrength > 0.01) {
        if (!useVolumetricFire) {
          const tailScaleZ = 0.62 + mTail * 0.54;
          if (wakeCoreInnerMesh) {
            wakeCoreInnerMesh.scale.set(1.04 + heat * 0.16, 0.88 + heat * 0.16, tailScaleZ);
          }
          if (wakeCoreOuterMesh) {
            wakeCoreOuterMesh.scale.set(1.08 + mTail * 0.22, 0.92 + mTail * 0.20, tailScaleZ);
          }
          if (wakeMobileFallbackMesh) {
            wakeMobileFallbackMesh.scale.set(1.08 + mTail * 0.18, 0.90 + mTail * 0.18, tailScaleZ);
            wakeFallbackMat.opacity = Math.min(0.42, wakeStrength * 0.38);
          }
        }

        emberInstancedMesh.scale.setScalar(1.0);
        emberMat.opacity = Math.min(0.76, wakeStrength * 0.72);
        const wakeSpanZ = 20.0 + mTail * 14.0;

        for (let e = 0; e < emberCount; e++) {
          const em = emberSeeds[e];
          const lp = (em.phase + t * em.speed) % 1.0;
          const lifeScale = Math.sin(lp * Math.PI);

          // Spawn embers strictly from windward belly & leading edges (ZERO above dorsal!)
          tmpSpawnVel
            .set(em.shipX, em.shipY, em.shipZ)
            .applyQuaternion(hullFireGroup.quaternion);

          const turbSway = Math.sin(t * 9.0 - lp * 8.0 + em.ang) * lp * 0.55;
          instDummy.position.set(
            tmpSpawnVel.x + em.spreadX * lp * lp + turbSway,
            tmpSpawnVel.y + em.spreadY * lp * lp + Math.pow(lp, 1.3) * 0.45,
            tmpSpawnVel.z - lp * wakeSpanZ
          );
          instDummy.rotation.set(0, 0, em.ang);
          instDummy.scale.set(
            em.width * (0.55 + lifeScale * 0.65),
            em.width * (0.55 + lifeScale * 0.65),
            em.len * (0.65 + lp * 0.95) * Math.max(0.05, lifeScale)
          );
          instDummy.updateMatrix();
          emberInstancedMesh.setMatrixAt(e, instDummy.matrix);
        }
        emberInstancedMesh.instanceMatrix.needsUpdate = true;
      } else {
        if (volWakeFireMesh) volWakeFireMesh.scale.setScalar(0.0001);
        if (wakeCoreInnerMesh) wakeCoreInnerMesh.scale.setScalar(0.0001);
        if (wakeCoreOuterMesh) wakeCoreOuterMesh.scale.setScalar(0.0001);
        if (wakeMobileFallbackMesh) wakeMobileFallbackMesh.scale.setScalar(0.0001);
        wakeFallbackMat.opacity = 0.0;
        emberInstancedMesh.scale.setScalar(0.0001);
        emberMat.opacity = 0.0;
      }

      // 4. Prandtl-Glauert Vapor Condensation Burst on Mach-1 Sonic Transition
      if (shock > 0.02) {
        const ringRad = 3.6 + shock * 4.2;
        for (let v = 0; v < vaporCount; v++) {
          const vc = vaporClusters[v];
          vc.sprite.position.set(
            Math.cos(vc.ang + t * 1.4) * ringRad,
            Math.sin(vc.ang + t * 1.4) * ringRad * 0.78,
            -0.8 - shock * 2.2
          );
          vc.sprite.scale.setScalar(2.3 + shock * 2.6);
          vc.mat.opacity = Math.min(0.32, shock * 0.28);
        }
      } else {
        for (let v = 0; v < vaporCount; v++) {
          vaporClusters[v].sprite.scale.setScalar(0.0001);
          vaporClusters[v].mat.opacity = 0.0;
        }
      }
    } else {
      reentryRig.scale.setScalar(0.0001);
      if (volBellyFireMesh) volBellyFireMesh.scale.setScalar(0.0001);
      if (volWakeFireMesh) volWakeFireMesh.scale.setScalar(0.0001);
      fireBellyShellMesh.scale.setScalar(0.0001);
      bellyFlameMesh.scale.setScalar(0.0001);
      if (wakeCoreInnerMesh) wakeCoreInnerMesh.scale.setScalar(0.0001);
      if (wakeCoreOuterMesh) wakeCoreOuterMesh.scale.setScalar(0.0001);
      if (wakeMobileFallbackMesh) wakeMobileFallbackMesh.scale.setScalar(0.0001);
      emberInstancedMesh.scale.setScalar(0.0001);
      noseHeatMat.opacity = 0.0;
      atmoHeatBloomMat.opacity = 0.0;
      flameRibbonMat.opacity = 0.0;
      emberMat.opacity = 0.0;
      wakeFallbackMat.opacity = 0.0;
      bellyFallbackMat.opacity = 0.0;
    }
  }

  function updateCinema() {
    spaceGroup.scale.setScalar(0.0001);
    reentryRig.scale.setScalar(0.0001);
  }

  function dispose() {
    isDisposed = true;
    try {
      starGeo.dispose();
      starMat.dispose();
      earthTexBundle.dayTex.dispose();
      earthTexBundle.roughTex.dispose();
      earthTexBundle.cloudTex.dispose();
      atmoHaloTex.dispose();
      serverWallTex.dispose();
      bannerTex.dispose();
      flameRibbonTex.dispose();
      emberTex.dispose();
      vaporTex.dispose();
      wakeFallbackTex.dispose();
      spaceGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
      reentryRig.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    } catch (_) {}
  }

  return {
    spaceGroup,
    reentryRig,
    updateIdle,
    updateLaunch,
    updateCinema,
    dispose
  };
}
