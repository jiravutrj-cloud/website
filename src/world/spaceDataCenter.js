/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6.5 of 10 — Orbital Space Data
 *           Center, 4K Real-Satellite Earth & IMAX 3D Volumetric Re-Entry Fire)
 * Purpose : Builds the 408km LEO Space Data Center (LAUNCH BAY 01) with glowing
 *           server-rack walls, overhead strip lighting & magnetic catapult deck;
 *           a towering 4K/2K Real-Satellite Earth streamed live from ESRI World
 *           Imagery with Web Mercator polar-cap closure, ocean specular map,
 *           3D rotating cloud deck, Analytical Perspective Rayleigh Halo, AND
 *           Dynamic Orbital Altitude Clearance (ZERO Earth-surface clipping!);
 *           plus Hybrid IMAX 3D Raymarched Volumetric Real Fire (100% WGSL-safe)
 *           for Desktop WebGPU with automatic Mobile Fallback.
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

// WGSL-Safe Descending Smoothstep: strictly ensures edge0 < edge1!
const revSmoothstep = (low, high, x) => float(1.0).sub(smoothstep(low, high, x));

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
// 2. PROCEDURAL TEXTURES: LAUNCH BAY SERVER WALLS, BANNER, AIRFLOW & RAYLEIGH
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

function createLaunchBayBannerTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);

  ctx.fillStyle = 'rgba(4, 14, 30, 0.72)';
  ctx.fillRect(10, 12, cv.width - 20, cv.height - 24);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.85)';
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 12, cv.width - 20, cv.height - 24);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#f0f9ff';
  ctx.font = '700 44px Montserrat, "SF Pro Display", sans-serif';
  ctx.fillText('ORGAN CLOUD 2.0 • ORBITAL DATA CENTER', cv.width * 0.5, 96);

  ctx.fillStyle = '#7dd3fc';
  ctx.font = '600 24px "JetBrains Mono", monospace';
  ctx.fillText('LAUNCH BAY 01  //  VALKYRIE X1 STEALTH  //  LOW EARTH ORBIT 408 KM', cv.width * 0.5, 166);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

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
    const v = py / (h - 1);
    const headRamp = Math.min(1.0, v / 0.14);
    const tailFade = Math.pow(Math.max(0.0, 1.0 - v), 1.35);
    const halfWidth =
      0.44 *
      (0.55 + 0.45 * Math.sin(Math.min(1.0, v * 1.4) * Math.PI * 0.65)) *
      Math.pow(Math.max(0.0, 1.0 - v * 0.85), 0.55);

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
    const v = 1.0 - py / (h - 1);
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
      const outerZero = 1.0 - smoothstep01(0.89, rOuter, r);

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
// 3. WGSL-SAFE TSL SHADERS: 3D RAYMARCHED VOLUMETRIC REAL FIRE & RAYLEIGH
// ============================================================================
function tslVolumetricFireGyroid3D(p) {
  const g1 = dot(sin(p), cos(vec3(p.y, p.z, p.x)));
  const p2 = p
    .mul(2.05)
    .add(vec3(g1.mul(0.88), g1.mul(-0.72), g1.mul(0.80)));
  const g2 = dot(sin(p2), cos(vec3(p2.y, p2.z, p2.x)));
  return clamp(g1.mul(0.56).add(g2.mul(0.44)).mul(0.35).add(0.5), 0.0, 1.0);
}

/**
 * IMAX 3D Raymarched Volumetric Windward Belly & Bow-Shock Real Fire (WGSL-Safe):
 *   • 12 volumetric steps strictly wrapping nose, swept delta leading edges &
 *     windward underside (carves out dorsal Pearl Ceramic spine cleanly!)
 *   • Beer-Lambert optical self-absorption renders dense fiery plasma curls
 *     with white-gold stagnation tip -> roaring orange -> crimson ember edges!
 */
function createTslVolumetricBellyFireMaterial(uTime, uHeat, uCamLocal, isMobile = false) {
  if (isMobile) return { mat: null, isTsl: false };
  try {
    const boxMin = vec3(-2.55, -1.05, -2.15);
    const boxMax = vec3(2.55, 0.30, 2.65);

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

    const cDarkSmoke = vec3(0.26, 0.035, 0.01);
    const cCrimson = vec3(0.96, 0.14, 0.015);
    const cOrange = vec3(1.25, 0.48, 0.05);
    const cWhiteGold = vec3(1.58, 1.24, 0.72);

    let accCol = vec3(0.0, 0.0, 0.0);
    let trans = float(1.0);

    for (let i = 0; i < STEPS; i++) {
      const frac = float(i).add(float(0.20).add(dither.mul(0.60))).div(float(STEPS));
      const p = ro.add(rd.mul(tStart.add(marchLen.mul(frac))));

      const zNorm = clamp(float(2.22).sub(p.z).div(4.00), 0.0, 1.25);
      const zMask = smoothstep(-0.08, 0.08, zNorm).mul(revSmoothstep(0.78, 1.12, zNorm));

      const wingSpan = float(0.18).add(
        pow(max(float(0.0001), min(zNorm, float(1.0))), float(0.72)).mul(1.92)
      );
      const spanRatio = abs(p.x).div(wingSpan);

      const bellyCenterY = float(-0.15).sub(zNorm.mul(0.08));
      const shellThickY = float(0.22).add(zNorm.mul(0.24));
      const yDist = abs(p.y.sub(bellyCenterY)).div(shellThickY);

      const dorsalGuard = revSmoothstep(-0.06, 0.14, p.y.sub(spanRatio.mul(0.16)));
      const radialEnv = revSmoothstep(0.42, 1.24, spanRatio).mul(revSmoothstep(0.18, 1.35, yDist));

      const flowP = vec3(p.x.mul(2.85), p.y.mul(4.10), p.z.mul(2.15).add(uTime.mul(17.5)));
      const turb = tslVolumetricFireGyroid3D(flowP);

      const noseStag = exp(zNorm.mul(-4.0)).mul(revSmoothstep(0.0, 0.85, spanRatio));
      const leadEdgeGlow = smoothstep(0.65, 0.96, spanRatio).mul(revSmoothstep(0.94, 1.18, spanRatio));

      const rawDens = radialEnv
        .mul(zMask)
        .mul(dorsalGuard)
        .mul(smoothstep(0.20, 0.80, turb.add(noseStag.mul(0.48)).add(leadEdgeGlow.mul(0.35))));
      const stepDens = max(float(0.0), rawDens.mul(uHeat).mul(2.75));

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
 * IMAX 3D Raymarched Volumetric Real Fire-Wake (WGSL-Safe):
 *   • 14 volumetric steps inside an AoA-tracked tail-anchored 3D box
 *   • Billowing 3D Gyroid fire curls + Beer-Lambert self-absorption
 *   • Zero flat tubes, zero washed-out white laser beam!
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
    const cIonMagenta = vec3(0.46, 0.09, 0.28);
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

      const headMask = smoothstep(-0.25, 0.85, zDist);
      const tailFade = revSmoothstep(0.22, 1.05, s);

      const swayX = sin(uTime.mul(8.5).sub(s.mul(9.2))).mul(sSafe).mul(sSafe).mul(0.92);
      const swayY = pow(sSafe, float(1.25))
        .mul(0.82)
        .add(cos(uTime.mul(7.4).sub(s.mul(7.8))).mul(sSafe).mul(sSafe).mul(0.58));

      const rx = float(1.08).add(pow(sSafe, float(0.76)).mul(2.35));
      const ry = float(0.58).add(pow(sSafe, float(0.70)).mul(2.15));

      const flowP = vec3(
        p.x.sub(swayX).mul(1.18),
        p.y.sub(swayY).mul(1.32),
        p.z.mul(0.48).add(uTime.mul(15.2))
      );
      const turb = tslVolumetricFireGyroid3D(flowP);

      const warp = turb.sub(0.5).mul(float(0.32).add(sSafe.mul(0.68)));
      const rNorm = length(vec2(p.x.sub(swayX).div(rx), p.y.sub(swayY).div(ry))).add(warp);

      const coreDens = exp(rNorm.mul(rNorm).mul(-2.15));
      const billowMask = revSmoothstep(0.16, 1.18, rNorm).mul(smoothstep(0.24, 0.82, turb));

      const rawDens = coreDens
        .mul(0.65)
        .add(billowMask.mul(0.78))
        .mul(headMask)
        .mul(tailFade);
      const stepDens = max(float(0.0), rawDens.mul(uWakeStr).mul(0.52));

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
      revSmoothstep(0.08, 0.42, dot(N, sunDir))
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

// ============================================================================
// 4. PARAMETRIC GEOMETRIES: WINDWARD BELLY SHELL, WAKE TUBE & 3D RIBBONS
// ============================================================================
function createWindwardBellyShellGeo() {
  const segsZ = 24;
  const segsU = 22;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segsZ; i++) {
    const t = i / segsZ;
    const z = 2.05 - t * 3.73;
    const rx = 0.14 + Math.pow(t, 0.72) * 1.88 * (1.0 - Math.max(0.0, t - 0.82) * 0.42);
    const ry = 0.14 + Math.pow(t, 0.58) * 0.36;
    const yOff = -0.055 - t * 0.04;

    for (let j = 0; j <= segsU; j++) {
      const u = j / segsU;
      const ang = (0.06 - u * 1.12) * Math.PI;
      positions.push(Math.cos(ang) * rx, yOff + Math.sin(ang) * ry, z);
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

function createContinuousWakeTubeGeo(lengthZ, radiusX, radiusY, flare) {
  const segsZ = 32;
  const segsR = 20;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segsZ; i++) {
    const s = i / segsZ;
    const z = -s * lengthZ;
    const expand = 0.72 + Math.pow(s, 0.76) * flare;
    const rx = radiusX * expand;
    const ry = radiusY * (0.68 + Math.pow(s, 0.68) * flare * 1.25);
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
// 5. MAIN SPACE DATA CENTER, 4K EARTH & IMAX 3D VOLUMETRIC RE-ENTRY FACTORY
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
  // 5A. Deep-Space Orbital Starfield & Unified-Sun Orbital Flare
  // --------------------------------------------------------------------------
  const starCount = isMobile ? 420 : 880;
  const starGeo = new THREE.OctahedronGeometry(0.24, 0);
  const starMat = new THREE.MeshBasicMaterial({
    color: 0xe6f2ff,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    fog: false
  });
  const starField = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starField.frustumCulled = false;

  const starDummy = new THREE.Object3D();
  for (let i = 0; i < starCount; i++) {
    const theta = spaceHash2D(i, 1.3) * Math.PI * 2.0;
    const phi = Math.acos(2.0 * spaceHash2D(i, 4.7) - 1.0);
    const rad = 360.0 + spaceHash2D(i, 8.9) * 180.0;
    starDummy.position.set(
      dockBase.x + Math.sin(phi) * Math.cos(theta) * rad,
      dockBase.y + Math.cos(phi) * rad,
      dockBase.z - 60.0 + Math.sin(phi) * Math.sin(theta) * rad
    );
    starDummy.scale.setScalar(0.45 + spaceHash2D(i, 2.9) * 1.35);
    starDummy.updateMatrix();
    starField.setMatrixAt(i, starDummy.matrix);
  }
  starField.instanceMatrix.needsUpdate = true;
  spaceGroup.add(starField);

  const orbitalSunMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xfff3de,
    transparent: true,
    opacity: 0.56,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const orbitalSunSprite = new THREE.Sprite(orbitalSunMat);
  orbitalSunSprite.position
    .copy(dockBase)
    .addScaledVector(MASTER_SUN_VEC, 340.0);
  orbitalSunSprite.scale.set(92, 92, 1);
  spaceGroup.add(orbitalSunSprite);

  // --------------------------------------------------------------------------
  // 5B. 4K Real-Satellite Earth, Rotating Cloud Deck & Rayleigh Atmosphere Halo
  //     Positioned cleanly beneath Launch Bay + Dynamic Clearance Guard so the
  //     descending spacecraft NEVER intersects or clips the Earth's surface!
  // --------------------------------------------------------------------------
  const earthRadius = 210.0;
  const earthBasePos = new THREE.Vector3(-18.0, -104.0, 118.0);
  const earthGroup = new THREE.Group();
  earthGroup.position.copy(earthBasePos);
  spaceGroup.add(earthGroup);

  const earthTexBundle = createSatelliteEarthTextures(isMobile);
  const earthGeo = new THREE.SphereGeometry(earthRadius, isMobile ? 48 : 80, isMobile ? 32 : 56);
  const earthMat = new THREE.MeshStandardMaterial({
    map: earthTexBundle.dayTex,
    roughnessMap: earthTexBundle.roughTex,
    roughness: 0.92,
    metalness: 0.04,
    emissive: new THREE.Color(0x071428),
    emissiveIntensity: 0.16,
    fog: false
  });
  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  // Orient Asia / Himalayas / Thailand gracefully facing the orbital camera
  earthMesh.rotation.set(0.34, -2.55, 0.12);
  earthGroup.add(earthMesh);

  const cloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.008, isMobile ? 40 : 64, isMobile ? 28 : 44),
    new THREE.MeshStandardMaterial({
      map: earthTexBundle.cloudTex,
      transparent: true,
      opacity: 0.62,
      roughness: 0.90,
      metalness: 0.0,
      depthWrite: false,
      fog: false
    })
  );
  cloudMesh.rotation.copy(earthMesh.rotation);
  earthGroup.add(cloudMesh);

  const uSpaceFade = uniform(1.0);
  const innerLimbMat = createInnerSurfaceLimbMaterial(uSpaceFade, isMobile);
  if (innerLimbMat) {
    const innerLimbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(earthRadius * 1.014, 48, 32),
      innerLimbMat
    );
    innerLimbMesh.renderOrder = 1;
    earthGroup.add(innerLimbMesh);
  }

  const atmoHaloTex = createEarthRayleighHaloTexture();
  const atmoHaloMat = new THREE.MeshBasicMaterial({
    map: atmoHaloTex,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const atmoHaloMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), atmoHaloMat);
  atmoHaloMesh.frustumCulled = false;
  atmoHaloMesh.renderOrder = 2;
  spaceGroup.add(atmoHaloMesh);

  // Stream Real ESRI Satellite Earth Imagery (waits cleanly during Paper Airplane Prologue!)
  async function hydrateEarthSatellite() {
    const waitWhilePrologue = async () => {
      while (!isDisposed && state && state.phase === 'paper_prologue') {
        await new Promise((resolve) => setTimeout(resolve, 220));
      }
    };
    try {
      await waitWhilePrologue();
      if (isDisposed) return;

      // Fast global Zoom 2 pass immediately during Pearl Ceramic Gate
      await streamEsriEarthZoom(earthTexBundle.dayCv, earthTexBundle.dayTex, 2, () => isDisposed);
      if (isDisposed) return;
      await waitWhilePrologue();

      // Global Zoom 3 pass for sharp continents & oceans
      await streamEsriEarthZoom(earthTexBundle.dayCv, earthTexBundle.dayTex, 3, () => isDisposed);
      if (isDisposed) return;
      await waitWhilePrologue();

      // Update ocean specular roughness map once real imagery arrives
      updateEarthRoughnessFromSatellite(
        earthTexBundle.dayCv,
        earthTexBundle.roughCv,
        earthTexBundle.roughTex
      );

      // Regional Asia / Himalayas Zoom 4 detail pass on Desktop Ultra
      if (!isMobile && (!state || state.ultra)) {
        await waitWhilePrologue();
        if (isDisposed) return;
        await streamEsriEarthZoom(
          earthTexBundle.dayCv,
          earthTexBundle.dayTex,
          4,
          () => isDisposed,
          [45, 135],
          [-10, 55]
        );
      }
    } catch (err) {
      console.warn('[spaceDataCenter] ESRI Earth streaming notice:', err);
    }
  }
  hydrateEarthSatellite();

  // --------------------------------------------------------------------------
  // 5C. Orbital Space Data Center — LAUNCH BAY 01 Architecture
  // --------------------------------------------------------------------------
  const bayGroup = new THREE.Group();
  bayGroup.position.copy(dockBase);
  spaceGroup.add(bayGroup);

  const serverWallTex = createServerRackWallTexture();
  const matServerWall = new THREE.MeshBasicMaterial({
    map: serverWallTex,
    color: 0xffffff,
    fog: false
  });
  const matBayHull = new THREE.MeshStandardMaterial({
    color: 0x050c18,
    roughness: 0.42,
    metalness: 0.78,
    fog: false
  });
  const matBayCyan = new THREE.MeshBasicMaterial({
    color: 0x67e8f9,
    fog: false
  });

  // Left & Right Glowing Orbital Server-Rack Walls
  const sideWallGeo = new THREE.PlaneGeometry(18.0, 6.2);
  const leftWall = new THREE.Mesh(sideWallGeo, matServerWall);
  leftWall.position.set(-4.85, 0.75, -1.5);
  leftWall.rotation.y = Math.PI / 2;
  bayGroup.add(leftWall);

  const rightWall = new THREE.Mesh(sideWallGeo, matServerWall);
  rightWall.position.set(4.85, 0.75, -1.5);
  rightWall.rotation.y = -Math.PI / 2;
  bayGroup.add(rightWall);

  // Floor Deck & Ceiling Structural Canopy
  const deckFloor = new THREE.Mesh(new THREE.BoxGeometry(10.2, 0.24, 18.5), matBayHull);
  deckFloor.position.set(0.0, -1.25, -1.5);
  bayGroup.add(deckFloor);

  const deckCeiling = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.28, 18.5), matBayHull);
  deckCeiling.position.set(0.0, 3.85, -1.5);
  bayGroup.add(deckCeiling);

  // Magnetic Catapult Launch Rails & Luminous Cross-Rungs
  [-1.85, 1.85].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 17.5), matBayCyan);
    rail.position.set(rx, -1.10, -1.5);
    bayGroup.add(rail);
  });
  for (let r = 0; r < 10; r++) {
    const rung = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.04, 0.12), matBayCyan);
    rung.position.set(0.0, -1.11, 5.2 - r * 1.55);
    bayGroup.add(rung);
  }

  // Overhead Luminous Ceiling Strip Bars
  for (let lb = 0; lb < 4; lb++) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.06, 0.12), matBayCyan);
    bar.position.set(0.0, 3.45, 3.5 - lb * 3.8);
    bayGroup.add(bar);
  }

  // Holographic Orbital Data Center Header Banner above the Open Space Portal
  const bannerTex = createLaunchBayBannerTexture();
  const bannerMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(7.2, 1.8),
    new THREE.MeshBasicMaterial({
      map: bannerTex,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      fog: false
    })
  );
  bannerMesh.position.set(0.0, 2.38, -9.8);
  bayGroup.add(bannerMesh);

  // Retracting Magnetic Launch Clamps
  const launchClamps = [];
  [-1, 1].forEach((side) => {
    const clampMesh = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.42, 1.35), matBayCyan);
    clampMesh.position.set(side * 3.45, -0.35, 1.2);
    bayGroup.add(clampMesh);
    launchClamps.push({ mesh: clampMesh, side });
  });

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

  const wakeAnchorGroup = new THREE.Group();
  reentryRig.add(wakeAnchorGroup);

  const uFireTime = uniform(0.0);
  const uFireHeat = uniform(0.0);
  const uWakeStr = uniform(0.0);
  const uWakeTail = uniform(0.0);
  const uBellyCamLocal = uniform(new THREE.Vector3(0, 0, 5));
  const uWakeCamLocal = uniform(new THREE.Vector3(0, 0, 5));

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
    const bellyBoxGeo = new THREE.BoxGeometry(5.10, 1.35, 4.80);
    bellyBoxGeo.translate(0.0, -0.375, 0.25);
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

  const useVolumetricFire = Boolean(volBellyFireMesh && volWakeFireMesh);

  // Mobile Fallback Materials & Meshes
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

  const fireBellyShellMesh = new THREE.Mesh(createWindwardBellyShellGeo(), bellyFallbackMat);
  fireBellyShellMesh.renderOrder = 4;
  fireBellyShellMesh.scale.setScalar(0.0001);
  hullFireGroup.add(fireBellyShellMesh);

  let wakeMobileFallbackMesh = null;
  if (!useVolumetricFire) {
    wakeMobileFallbackMesh = new THREE.Mesh(
      createContinuousWakeTubeGeo(26.0, 1.22, 0.56, 2.05),
      wakeFallbackMat
    );
    wakeMobileFallbackMesh.position.set(0, 0.10, 0.18);
    wakeMobileFallbackMesh.renderOrder = 4;
    wakeMobileFallbackMesh.scale.setScalar(0.0001);
    wakeAnchorGroup.add(wakeMobileFallbackMesh);
  }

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

  // 3D Airflow-Aligned Belly Flame Ribbons (ZERO vertical hanging red sprites!)
  const flameRibbonTex = createStreamwiseFlameRibbonTexture();
  const flameRibbonCount = isMobile ? 22 : 36;
  const flameRibbonGeo = createCrossedAirflowRibbonGeo(0.22);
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
      shipX: side * (0.10 + spanT * 1.62),
      shipY: -0.10 - spaceHash2D(i, 6.3) * 0.14,
      shipZ: 1.65 - spanT * 2.55,
      len: 1.85 + spaceHash2D(i, 8.9) * 2.55,
      width: 0.58 + spaceHash2D(i, 2.3) * 0.72,
      driftOut: side * (0.18 + spaceHash2D(i, 7.1) * 0.42),
      roll: spaceHash2D(i, 5.9) * Math.PI
    });
  }

  // 110 3D Velocity-Aligned Micro-Ember Sparks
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

  /**
   * Maintains safe orbital altitude clearance beneath Valkyrie throughout the
   * entire descent so the spacecraft NEVER intersects or clips the Earth sphere!
   */
  function updateEarthPositionWithClearance(dronePos, plunge) {
    const p = Math.max(0.0, Math.min(1.0, plunge || 0.0));
    earthGroup.position.set(
      earthBasePos.x,
      earthBasePos.y - p * 74.0,
      earthBasePos.z - p * 44.0
    );

    if (dronePos) {
      const minDist = earthRadius + 28.0;
      const dx = dronePos.x - earthGroup.position.x;
      const dy = dronePos.y - earthGroup.position.y;
      const dz = dronePos.z - earthGroup.position.z;
      const horizSq = dx * dx + dz * dz;
      const minDistSq = minDist * minDist;
      if (horizSq < minDistSq) {
        const reqDy = Math.sqrt(minDistSq - horizSq);
        if (dy < reqDy) {
          earthGroup.position.y = dronePos.y - reqDy;
        }
      }
    }
  }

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
    earthGroup.position.copy(earthBasePos);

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
    void reentryBackdrop;
    void snowWindIntensity;
    void cloudBreach;

    const sf = Math.max(0.0, Math.min(1.0, spaceFade || 0.0));
    const clampR = Math.max(0.0, Math.min(1.0, clampRetract || 0.0));

    spaceGroup.scale.setScalar(sf > 0.01 ? 1.0 : 0.0001);
    uSpaceFade.value = sf;
    updateEarthPositionWithClearance(dronePos, plungeProgress);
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

      if (velDir && velDir.lengthSq() > 0.0001) {
        tmpVelNorm.copy(velDir).normalize();
        alignDummy.position.set(0, 0, 0);
        alignDummy.up.set(0, 1, 0);
        alignDummy.lookAt(tmpVelNorm);
        reentryRig.quaternion.copy(alignDummy.quaternion);
      } else if (droneQuat) {
        reentryRig.quaternion.copy(droneQuat);
      }

      if (droneQuat) {
        tmpDroneQuat.copy(droneQuat);
        hullFireGroup.quaternion
          .copy(reentryRig.quaternion)
          .invert()
          .multiply(tmpDroneQuat);
      } else {
        hullFireGroup.quaternion.identity();
      }

      tmpTailInVel.set(0, -0.16, -1.42).applyQuaternion(hullFireGroup.quaternion);
      wakeAnchorGroup.position.copy(tmpTailInVel);

      const hSq = heat * heat;
      const flicker = 0.91 + 0.09 * Math.sin(t * 27.0);
      const wakeStrength = Math.max(heat * 0.92, mTail);
      uWakeStr.value = wakeStrength;
      uWakeTail.value = mTail;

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
        fireBellyShellMesh.scale.set(
          1.0 + heat * 0.06,
          1.0 + heat * 0.12,
          1.0 + heat * 0.04
        );
        bellyFallbackMat.opacity = Math.min(0.42, hSq * 0.40);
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

      if (heat > 0.02) {
        bellyFlameMesh.scale.setScalar(1.0);
        flameRibbonMat.opacity = Math.min(
          useVolumetricFire ? 0.30 : 0.56,
          hSq * (useVolumetricFire ? 0.28 : 0.54)
        );
        for (let i = 0; i < flameRibbonCount; i++) {
          const fr = flameRibbonSeeds[i];
          const lp = (fr.phase + t * fr.speed) % 1.0;
          const lifeEnv = Math.sin(lp * Math.PI);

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

      if (wakeStrength > 0.01) {
        if (!useVolumetricFire && wakeMobileFallbackMesh) {
          const tailScaleZ = 0.62 + mTail * 0.54;
          wakeMobileFallbackMesh.scale.set(1.08 + mTail * 0.18, 0.90 + mTail * 0.18, tailScaleZ);
          wakeFallbackMat.opacity = Math.min(0.42, wakeStrength * 0.38);
        }

        emberInstancedMesh.scale.setScalar(1.0);
        emberMat.opacity = Math.min(0.76, wakeStrength * 0.72);
        const wakeSpanZ = 20.0 + mTail * 14.0;

        for (let e = 0; e < emberCount; e++) {
          const em = emberSeeds[e];
          const lp = (em.phase + t * em.speed) % 1.0;
          const lifeScale = Math.sin(lp * Math.PI);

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
        if (wakeMobileFallbackMesh) wakeMobileFallbackMesh.scale.setScalar(0.0001);
        wakeFallbackMat.opacity = 0.0;
        emberInstancedMesh.scale.setScalar(0.0001);
        emberMat.opacity = 0.0;
      }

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
