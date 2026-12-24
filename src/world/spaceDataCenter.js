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
 *           3D rotating cloud deck, and Unified Single-Sun Rayleigh limb); and
 *           the NASA High-AoA +36° Windward Volumetric Real Fire system:
 *             • Edge-dissolved TSL Bow-Shock Sheath (pow(|N·V|, 2.55), ZERO hard
 *               dome edges) masked to the windward RCC belly so the dorsal Pearl
 *               Ceramic hull stays razor-sharp
 *             • 3-Layer Continuous TSL Volumetric Fire-Wake (ZERO beaded spheres)
 *               flowing aft from nose/tail with real blackbody fire spectrum
 *             • 110 Velocity-Aligned 3D Cross-Ribbon Ablation Ember Streaks
 *             • 28 Soft Cloud-Cluster Prandtl-Glauert Vapor Rings (ZERO hard cone)
 *           100% WebGPU & Mobile safe (scale(0.0001) tuck, try/catch TSL fallbacks).
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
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
  fract,
  floor,
  normalize,
  smoothstep,
  clamp,
  pow,
  max
} from 'three/tsl';

// Exact local copy of UNIFIED_SUN_DIR (+0.76, +0.27, -0.34) — zero cross-module cache risk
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

/**
 * Pre-allocates the 4K/2K Equirectangular Earth canvas, Ocean Specular Roughness
 * canvas, and 3D Trade-Wind Cloud Deck canvas before live ESRI tiles stream in.
 */
function createSatelliteEarthTextures(isMobile = false) {
  const w = isMobile ? 2048 : 4096;
  const h = isMobile ? 1024 : 2048;

  // 1. Day/Surface Satellite Canvas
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

  // 2. Ocean vs Land Specular Roughness Canvas (updated automatically from ESRI pixels)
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

  // 3. 3D Rotating Atmospheric Cloud Deck Canvas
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

/**
 * Extracts a smooth water-vs-land roughness map from streamed ESRI satellite pixels
 * so deep oceans catch realistic orbital sunlight glints while continents stay matte.
 */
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
      // Deep ocean pixels have dominant blue channel and lower red reflectance
      const oceanScore = Math.max(0.0, Math.min(1.0, (b - r - 8) / 38.0));
      const darkWater = r < 68 && g < 92 && b > 40 ? 1.0 : 0.0;
      const waterMask = Math.max(oceanScore * 0.85, darkWater * 0.72);
      // Water roughness ≈ 0.34 (glossy sun glint), Land roughness ≈ 0.88 (matte rock/forest)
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

/**
 * Streams live ESRI World Imagery satellite tiles into the Equirectangular Earth
 * canvas, seamlessly closing the Web Mercator polar caps (±85.05° -> ±90°) so
 * zero white/grey polar circle ever appears!
 */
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
// 2. PROCEDURAL TEXTURES: LAUNCH BAY SERVER WALLS, REAL FIRE & EMBER STREAKS
// ============================================================================

/**
 * Generates high-density Space Data Center server rack LED wall texture for
 * Launch Bay 01 (glowing cyan/teal blade activity strips on matte obsidian).
 */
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

    // Blade servers stacked vertically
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
 * Generates an edge-safe photorealistic Blackbody Fire Flame texture with
 * generous 28px transparent margin and NO mipmaps so sprites never clip into
 * hard rectangular boxes!
 */
function createRealFireFlameTexture() {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let py = 0; py < size; py++) {
    const v = py / (size - 1);
    const ny = v * 2.0 - 1.0;
    for (let px = 0; px < size; px++) {
      const u = px / (size - 1);
      const nx = u * 2.0 - 1.0;

      // Strict circular edge-safe fade leaving >=28px pure zero-alpha border
      const rawR = Math.hypot(nx, ny);
      const edgeT = Math.max(0.0, Math.min(1.0, (0.76 - rawR) / 0.36));
      const edgeSafe = edgeT * edgeT * (3.0 - 2.0 * edgeT);

      const taper = Math.pow(Math.max(0.0, 1.0 - v), 0.68);
      const tongue = Math.sin(u * Math.PI * 3.0 + v * 5.4) * 0.16;
      const distX = Math.abs(nx + tongue) / Math.max(0.16, 0.56 * taper + 0.14);
      const coreMask =
        Math.max(0.0, 1.0 - Math.pow(distX, 1.65)) *
        Math.sin(Math.pow(v, 0.65) * Math.PI);

      const wisp =
        0.5 +
        0.5 *
          Math.sin(u * 17.0 - v * 12.0 + Math.cos(v * 7.2 + u * 8.6) * 1.9);
      const heat = Math.max(
        0.0,
        Math.min(1.0, coreMask * (0.64 + wisp * 0.44) * edgeSafe)
      );

      // Authentic Blackbody Fire Palette: crimson -> amber -> gold -> white-hot
      const r = Math.round(Math.min(255, 198 + heat * 57));
      const g = Math.round(Math.min(255, heat * heat * 238));
      const b = Math.round(Math.min(255, Math.pow(heat, 3.2) * 185));

      const idx = (py * size + px) * 4;
      d[idx] = r;
      d[idx + 1] = g;
      d[idx + 2] = b;
      d[idx + 3] = Math.round(heat * 242);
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

/**
 * Generates a fine needle-sharp Ablation Ember Streak texture (white-hot head,
 * fading amber tail) mapped onto velocity-aligned 3D crossed ribbon meshes.
 */
function createMicroEmberStreakTexture() {
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 64, 256);

  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.00, 'rgba(255, 100, 18, 0.0)');
  g.addColorStop(0.32, 'rgba(255, 152, 38, 0.50)');
  g.addColorStop(0.82, 'rgba(255, 224, 134, 0.96)');
  g.addColorStop(0.94, 'rgba(255, 252, 240, 1.0)');
  g.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(32, 128, 7.5, 118, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

/**
 * Generates a soft translucent cloud-puff texture for Prandtl-Glauert vapor
 * shock clusters (replaces hard triangular ConeGeometry skirts completely!).
 */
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

/**
 * Generates a high-precision 1024×1024 Analytical Rayleigh Atmospheric Limb
 * Halo texture with true exponential altitude falloff + solar crescent glow:
 *   • +X (right) = Sunlit limb (MASTER_SUN_VEC) with luminous sky-cyan & subtle
 *     golden terminator scattering
 *   • -X (left)  = Night limb fading smoothly to whisper-thin dark airglow
 *   • r = 0.76   = Exact perspective horizon circle of Earth -> decays smoothly
 *     to pure 0.0 alpha before r = 0.98 (ZERO hard edges on mobile or desktop!)
 */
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

      // Directional sunlight factor aligned to +X (rotated dynamically toward MASTER_SUN_VEC)
      const cosSun = nx / Math.max(0.0001, r);
      const sunDay = smoothstep01(-0.34, 0.56, cosSun);
      const terminator = Math.exp(-Math.pow((cosSun + 0.04) / 0.25, 2.0));
      const sunWeight = 0.14 + 0.86 * sunDay;

      // Normalized altitude above Earth's geometric horizon (0 at limb -> 1 in deep space)
      const h = Math.max(0.0, (r - rEdge) / (rOuter - rEdge));
      const innerGuard = smoothstep01(0.68, 0.745, r);
      const outerZero = smoothstep01(rOuter, 0.89, r);

      // True multi-layer exponential Rayleigh density profile (NASA ISS / Interstellar curve)
      const innerRim = Math.exp(-h * 11.8);
      const midGlow = Math.exp(-h * 4.5);
      const outerHalo = Math.exp(-h * 2.15) * (1.0 - h) * (1.0 - h);

      const density =
        (innerRim * 0.54 + midGlow * 0.44 + outerHalo * 0.16) *
        innerGuard *
        outerZero *
        sunWeight;

      // Color blend: pale ice-cyan horizon -> rich Rayleigh azure -> deep cobalt -> black space
      const wInner = innerRim * 0.62;
      const wMid = midGlow * 0.52;
      const wOuter = outerHalo * 0.28;
      const wSum = Math.max(0.0001, wInner + wMid + wOuter);

      let cr = (210 * wInner + 66 * wMid + 18 * wOuter) / wSum;
      let cg = (239 * wInner + 162 * wMid + 74 * wOuter) / wSum;
      let cb = (255 * wInner + 255 * wMid + 196 * wOuter) / wSum;

      // Subtle warm golden atmospheric scatter right at the day/night terminator arc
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
// 3. TSL SHADERS: RAYLEIGH ATMOSPHERE, WINDWARD BOW-FLAME & 3-LAYER FIRE-WAKE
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

  const c2 = coord.mul(2.15).add(vec2(3.7, -5.2));
  const i2 = floor(c2);
  const f2 = fract(c2);
  const u2 = f2.mul(f2).mul(float(3.0).sub(f2.mul(2.0)));
  const a2 = h(i2);
  const b2 = h(i2.add(vec2(1.0, 0.0)));
  const c2n = h(i2.add(vec2(0.0, 1.0)));
  const d2 = h(i2.add(vec2(1.0, 1.0)));
  const n2 = mix(mix(a2, b2, u2.x), mix(c2n, d2, u2.x), u2.y);

  return n1.mul(0.64).add(n2.mul(0.36));
}

/**
 * Creates a lightweight FrontSide Fresnel inner-surface Rayleigh veil hugging
 * Earth's curved horizon. Wrapped in try/catch and returns null on fallback
 * so a flat solid blue sphere is NEVER rendered on mobile!
 */
function createInnerSurfaceLimbMaterial(uSpaceFade) {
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
  }

  return {
    mat: new THREE.MeshBasicMaterial({
      color: 0x4ea8ff,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    }),
    isTsl: false
  };
}

/**
 * Edge-Dissolved Windward Volumetric Bow-Flame Shader:
 *   • Multiplies grazing angles by pow(|N·V|, 2.55) so silhouette edges vanish
 *   • Masks strictly to the windward underside/nose (sin(u*2π) <= 0.15) so the
 *     dorsal Pearl Ceramic spine stays completely clean and crisp!
 */
function createTslVolumetricFireSheathMaterial(uTime, uHeat, isMobile = false) {
  if (!isMobile) {
    try {
      const pUv = uv();
      const N = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));
      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      const edgeDissolve = pow(max(float(0.0001), ndv), float(2.55));

      // pUv.y = 1.0 at nose tip -> 0.0 aft; flows smoothly rearward as uTime grows
      const flowUv = vec2(pUv.x.mul(5.5), pUv.y.mul(5.2).add(uTime.mul(8.2)));
      const warpX = tslFireFbm(flowUv).sub(0.5).mul(1.35);
      const turb = tslFireFbm(flowUv.add(vec2(warpX, uTime.mul(2.4))));

      // Circumferential windward mask: sin(u*2π) < 0 is belly/windward, > 0 is dorsal
      const sinTheta = sin(pUv.x.mul(6.283185));
      const bellyMask = smoothstep(0.38, -0.35, sinTheta);
      const noseFull = smoothstep(0.68, 0.96, pUv.y);
      const windwardMask = clamp(bellyMask.add(noseFull.mul(0.85)), 0.0, 1.0);
      const aftFade = smoothstep(0.02, 0.36, pUv.y);

      const heatMask = clamp(turb.mul(0.75).add(pUv.y.mul(0.38)), 0.0, 1.0);
      const cCrimson = vec3(0.84, 0.11, 0.02);
      const cAmber = vec3(1.00, 0.44, 0.06);
      const cGold = vec3(1.00, 0.91, 0.66);

      let col = mix(cCrimson, cAmber, smoothstep(0.16, 0.60, heatMask));
      col = mix(col, cGold, smoothstep(0.60, 0.94, heatMask));

      const alpha = clamp(
        edgeDissolve.mul(windwardMask).mul(aftFade).mul(turb.mul(0.75).add(0.25)).mul(uHeat).mul(0.64),
        0.0,
        0.54
      );

      const mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      mat.colorNode = col.mul(1.24);
      mat.opacityNode = alpha;
      return { mat, isTsl: true };
    } catch (err) {
      console.warn('[spaceDataCenter] TSL Bow-Flame fallback active:', err);
    }
  }
  return { mat: null, isTsl: false };
}

/**
 * 3-Layer Continuous TSL Volumetric Fire-Wake Shader (ZERO Beaded Spheres!):
 *   • pUv.y = 1.0 at spacecraft tail (z = 0) -> 0.0 far aft (z = -lengthZ)
 *   • Adding uTime * flowSpeed scrolls turbulent fire filaments smoothly aftward!
 *   • Tier 0: white-gold incandescent core | Tier 1: turbulent amber flame
 *     | Tier 2: crimson smoke & outer ionized violet plasma halo
 */
function createTslContinuousWakeMaterial(uTime, uWakeStr, tier = 0, isMobile = false) {
  if (!isMobile) {
    try {
      const pUv = uv();
      const N = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));

      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      const edgePow = tier === 0 ? 1.85 : tier === 1 ? 2.15 : 2.65;
      const softTubeMask = pow(max(float(0.0001), ndv), float(edgePow));

      const flowSpeed = float(tier === 0 ? 9.2 : tier === 1 ? 7.0 : 5.2);
      const freqX = float(tier === 0 ? 6.0 : tier === 1 ? 9.5 : 12.0);
      const freqY = float(tier === 0 ? 6.5 : tier === 1 ? 9.5 : 7.5);
      const seedOff = vec2(float(tier * 3.7), float(-tier * 2.3));

      const uvBase = vec2(
        pUv.x.mul(freqX).add(seedOff.x),
        pUv.y.mul(freqY).add(uTime.mul(flowSpeed)).add(seedOff.y)
      );
      const wX = tslFireFbm(uvBase.mul(0.82)).sub(0.5).mul(tier === 1 ? 1.65 : 1.25);
      const wY = tslFireFbm(uvBase.add(vec2(5.1, -3.4))).sub(0.5).mul(tier === 1 ? 1.45 : 1.05);

      const n1 = tslFireFbm(uvBase.add(vec2(wX.mul(0.70), wY.mul(0.50))));
      const n2 = tslFireFbm(
        vec2(
          pUv.x.mul(freqX.mul(1.85)).add(wX),
          pUv.y.mul(freqY.mul(1.75)).add(uTime.mul(flowSpeed.mul(1.36))).add(wY)
        )
      );
      const turb = n1.mul(0.58).add(n2.mul(0.42));

      // Smooth fade right behind hull (uv.y = 1.0) & organic turbulent fade at tail (uv.y = 0.0)
      const headFade = smoothstep(1.0, 0.88, pUv.y);
      const tailCutoff = smoothstep(
        tier === 0 ? 0.16 : 0.02,
        tier === 0 ? 0.56 : 0.42,
        pUv.y.add(turb.sub(0.45).mul(0.36))
      );
      const longitudinal = headFade.mul(tailCutoff);

      const heatAlong = clamp(
        pUv.y.mul(tier === 0 ? 1.08 : 0.90).add(turb.mul(0.44)).sub(tier === 2 ? 0.28 : 0.14),
        0.0,
        1.0
      );

      const cIonViolet = vec3(0.44, 0.14, 0.34);
      const cCrimson = vec3(0.84, 0.10, 0.02);
      const cOrange = vec3(1.00, 0.38, 0.05);
      const cGoldWhite = vec3(1.00, 0.88, 0.60);

      let col = mix(cIonViolet, cCrimson, smoothstep(0.05, 0.30, heatAlong));
      col = mix(col, cOrange, smoothstep(0.26, 0.62, heatAlong));
      col = mix(col, cGoldWhite, smoothstep(0.60, 0.92, heatAlong));

      const pulse = float(0.92).add(
        sin(uTime.mul(21.0 + tier * 5.0).add(pUv.y.mul(15.0))).mul(0.08)
      );
      const baseOp = float(tier === 0 ? 0.46 : tier === 1 ? 0.36 : 0.22);
      const density = smoothstep(0.16, 0.78, turb.add(pUv.y.mul(0.24)));

      const alpha = clamp(
        softTubeMask.mul(longitudinal).mul(density).mul(uWakeStr).mul(pulse).mul(baseOp),
        0.0,
        tier === 0 ? 0.46 : tier === 1 ? 0.36 : 0.22
      );

      const mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      mat.colorNode = col.mul(tier === 0 ? 1.22 : tier === 1 ? 1.06 : 0.92);
      mat.opacityNode = alpha;
      return { mat, isTsl: true };
    } catch (err) {
      console.warn('[spaceDataCenter] TSL Continuous Wake fallback active:', err);
    }
  }
  return { mat: null, isTsl: false };
}

// ============================================================================
// 4. PARAMETRIC GEOMETRIES: BOW-SHOCK, CONTINUOUS WAKE TUBE & 3D EMBER RIBBON
// ============================================================================
function createParabolicBowShockGeo(noseZ, lengthZ, flareX, flareY) {
  const segsZ = 24;
  const segsR = 24;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segsZ; i++) {
    const t = i / segsZ; // 0 = nose tip (uv.y = 1.0), 1 = aft edge (uv.y = 0.0)
    const z = noseZ - t * lengthZ;
    const env = Math.pow(t, 0.62);
    const rx = 0.20 + env * flareX;
    const ry = 0.14 + env * flareY;

    for (let j = 0; j <= segsR; j++) {
      const u = j / segsR;
      const a = u * Math.PI * 2.0;
      positions.push(Math.cos(a) * rx, Math.sin(a) * ry, z);
      uvs.push(u, 1.0 - t);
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
 * Creates a continuous aftward-flaring fire-wake tube where:
 *   • z = 0        -> uv.y = 1.0 (hot incandescent head right behind aircraft)
 *   • z = -lengthZ -> uv.y = 0.0 (fading turbulent tail far aft)
 */
function createContinuousWakeTubeGeo(lengthZ, radius, flare) {
  const segsZ = 28;
  const segsR = 20;
  const positions = [];
  const uvs = [];
  const indices = [];

  for (let i = 0; i <= segsZ; i++) {
    const s = i / segsZ; // 0 = head at z=0 (uv.y=1), 1 = far aft tail at z=-lengthZ (uv.y=0)
    const z = -s * lengthZ;
    const r = radius * (0.58 + Math.pow(s, 0.72) * flare);

    for (let j = 0; j <= segsR; j++) {
      const u = j / segsR;
      const a = u * Math.PI * 2.0;
      positions.push(Math.cos(a) * r, Math.sin(a) * r, z);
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
 * Creates a velocity-aligned crossed-ribbon geometry along local Z so ablation
 * ember streaks always align strictly parallel to the hypersonic flight path
 * from every camera angle (Wing Hard-Mount, Wide Earth & 135mm Telephoto!).
 */
function createCrossedEmberGeo() {
  const w = 0.055;
  const halfL = 0.5;
  // Two orthogonal quads intersecting along the Z axis (length 1.0 along Z)
  const positions = new Float32Array([
    // Horizontal quad (XZ plane)
    -w, 0, -halfL,   w, 0, -halfL,   w, 0,  halfL,  -w, 0,  halfL,
    // Vertical quad (YZ plane)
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
  void state;

  const spaceGroup = new THREE.Group();
  spaceGroup.visible = true;
  scene.add(spaceGroup);

  // --------------------------------------------------------------------------
  // 5A. Deep-Space Starfield Backdrop + Unified Orbital Sun Flare
  // --------------------------------------------------------------------------
  const starCount = isMobile ? 800 : 1800;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 480 + spaceHash2D(i, 1.1) * 340;
    const th = spaceHash2D(i, 2.3) * Math.PI * 2;
    const ph = Math.acos(2 * spaceHash2D(i, 3.7) - 1);
    starPositions[i * 3] = r * Math.sin(ph) * Math.cos(th);
    starPositions[i * 3 + 1] = r * Math.cos(ph);
    starPositions[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: 0xe6f3ff,
    size: isMobile ? 1.8 : 1.5,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.80,
    depthWrite: false,
    fog: false
  });
  const starPoints = new THREE.Points(starGeo, starMat);
  spaceGroup.add(starPoints);

  const orbitalSunMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xfff3de,
    transparent: true,
    opacity: 0.55,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const orbitalSunSprite = new THREE.Sprite(orbitalSunMat);
  orbitalSunSprite.position
    .copy(dockBase)
    .addScaledVector(MASTER_SUN_VEC, 420.0);
  orbitalSunSprite.scale.set(92, 92, 1);
  spaceGroup.add(orbitalSunSprite);

  // --------------------------------------------------------------------------
  // 5B. Towering 4K Real-Satellite Earth + Cloud Deck + Rayleigh Limb
  // --------------------------------------------------------------------------
  const earthRadius = 320.0;
  const earthGroup = new THREE.Group();
  earthGroup.position.set(
    dockBase.x - 18.0,
    dockBase.y - earthRadius - 24.0,
    dockBase.z - 255.0
  );
  // Tilted to frame Asia / South Asia / Himalayan plateau cleanly across the horizon
  earthGroup.rotation.set(0.54, 0.28, 0.0);
  spaceGroup.add(earthGroup);

  const earthTexBundle = createSatelliteEarthTextures(isMobile);
  const earthMat = new THREE.MeshStandardMaterial({
    map: earthTexBundle.dayTex,
    roughnessMap: earthTexBundle.roughTex,
    roughness: 0.82,
    metalness: 0.06,
    emissive: new THREE.Color(0x071528),
    emissiveIntensity: 0.16
  });
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, isMobile ? 96 : 128, isMobile ? 64 : 96),
    earthMat
  );
  earthGroup.add(earthMesh);

  const cloudMat = new THREE.MeshStandardMaterial({
    map: earthTexBundle.cloudTex,
    transparent: true,
    opacity: 0.54,
    depthWrite: false,
    roughness: 0.94
  });
  const cloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius + 2.4, isMobile ? 72 : 96, isMobile ? 48 : 72),
    cloudMat
  );
  cloudMesh.renderOrder = 1;
  earthGroup.add(cloudMesh);

  const uSpaceFade = uniform(1.0);

  // Inner FrontSide Fresnel atmospheric haze across Earth's curved surface (zero solid ring!)
  const innerLimbMat = createInnerSurfaceLimbMaterial(uSpaceFade);
  if (innerLimbMat) {
    const innerLimbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(earthRadius + 1.15, isMobile ? 72 : 96, isMobile ? 48 : 72),
      innerLimbMat
    );
    innerLimbMesh.renderOrder = 2;
    earthGroup.add(innerLimbMesh);
  }

  // Exact Analytical Perspective Outer Rayleigh Horizon Halo (100% Mobile & Desktop Safe!)
  const atmoHaloTex = createEarthRayleighHaloTexture();
  const atmoHaloMat = new THREE.MeshBasicMaterial({
    map: atmoHaloTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.92,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthTest: true,
    depthWrite: false,
    fog: false
  });
  const atmoHaloMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), atmoHaloMat);
  atmoHaloMesh.frustumCulled = false;
  atmoHaloMesh.renderOrder = 2;
  spaceGroup.add(atmoHaloMesh);
      );
      if (isDisposed) return;
      if (z3 > 0) {
        updateEarthRoughnessFromSatellite(
          earthTexBundle.dayCv,
          earthTexBundle.roughCv,
          earthTexBundle.roughTex
        );
      }

      if (!isMobile) {
        await streamEsriEarthZoom(
          earthTexBundle.dayCv,
          earthTexBundle.dayTex,
          4,
          () => isDisposed,
          [55, 118],
          [5, 52]
        );
      }
    } catch (err) {
      console.warn('[spaceDataCenter] Earth satellite streaming notice:', err);
    }
  })();

  // --------------------------------------------------------------------------
  // 5C. Orbital Space Data Center — LAUNCH BAY 01 Corridor
  // --------------------------------------------------------------------------
  const bayGroup = new THREE.Group();
  bayGroup.position.copy(dockBase);
  spaceGroup.add(bayGroup);

  const serverWallTex = createServerRackWallTexture();
  const serverWallMat = new THREE.MeshStandardMaterial({
    color: 0x0b1628,
    map: serverWallTex,
    emissive: new THREE.Color(0x38bdf8),
    emissiveMap: serverWallTex,
    emissiveIntensity: 0.92,
    roughness: 0.42,
    metalness: 0.65
  });
  const deckDarkMat = new THREE.MeshStandardMaterial({
    color: 0x050b16,
    roughness: 0.35,
    metalness: 0.78
  });
  const railCyanMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
  const railTealMat = new THREE.MeshBasicMaterial({ color: 0x2dd4bf });

  // Towering Glowing Server Rack Walls (Port & Starboard)
  [-1, 1].forEach((side) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.65, 8.6, 36.0), serverWallMat);
    wall.position.set(side * 8.4, 0.8, -6.0);
    bayGroup.add(wall);
  });

  // Floor & Overhead Ceiling Shell
  const floorDeck = new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.4, 36.0), deckDarkMat);
  floorDeck.position.set(0, -2.78, -6.0);
  bayGroup.add(floorDeck);

  const ceilingDeck = new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.4, 36.0), deckDarkMat);
  ceilingDeck.position.set(0, 5.2, -6.0);
  bayGroup.add(ceilingDeck);

  // Overhead Cyan Lighting Strips
  for (let cl = 0; cl < 5; cl++) {
    const lightBar = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.08, 0.18), railCyanMat);
    lightBar.position.set(0, 4.92, 5.0 - cl * 5.4);
    bayGroup.add(lightBar);
  }

  // Twin Magnetic Catapult Rails + Crossbars
  [-2.55, 2.55].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.09, 32.0), railCyanMat);
    rail.position.set(rx, -2.54, -5.0);
    bayGroup.add(rail);
  });
  for (let r = 0; r < 10; r++) {
    const zR = 7.2 - r * 3.1;
    const bar = new THREE.Mesh(
      new THREE.BoxGeometry(4.9, 0.07, 0.22),
      r % 2 === 0 ? railCyanMat : railTealMat
    );
    bar.position.set(0, -2.54, zR);
    bayGroup.add(bar);
  }

  // Retractable Magnetic Launch Clamps flanking Valkyrie
  const launchClamps = [];
  [-1, 1].forEach((side) => {
    const clampArm = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.26, 0.52), railCyanMat);
    clampArm.position.set(side * 3.4, -0.35, 0.0);
    bayGroup.add(clampArm);
    launchClamps.push({ mesh: clampArm, side });
  });

  // Launch Bay HUD Banner
  const bannerCv = document.createElement('canvas');
  bannerCv.width = 1024;
  bannerCv.height = 192;
  const bCtx = bannerCv.getContext('2d');
  bCtx.fillStyle = 'rgba(4, 14, 28, 0.62)';
  bCtx.fillRect(0, 0, 1024, 192);
  bCtx.strokeStyle = 'rgba(56, 189, 248, 0.82)';
  bCtx.lineWidth = 4;
  bCtx.strokeRect(8, 8, 1008, 176);
  bCtx.fillStyle = '#e6f8ff';
  bCtx.font = '700 44px Montserrat, "SF Pro Display", sans-serif';
  bCtx.textAlign = 'center';
  bCtx.fillText('ORGAN CLOUD 2.0 • ORBITAL DATA CENTER', 512, 86);
  bCtx.fillStyle = '#7dd3fc';
  bCtx.font = '600 22px "JetBrains Mono", monospace';
  bCtx.fillText('LAUNCH BAY 01  //  VALKYRIE X1 STEALTH  //  LOW EARTH ORBIT 408 KM', 512, 138);

  const bannerTex = new THREE.CanvasTexture(bannerCv);
  bannerTex.colorSpace = THREE.SRGBColorSpace;
  bannerTex.anisotropy = 8;
  const bannerMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(14.6, 2.72),
    new THREE.MeshBasicMaterial({
      map: bannerTex,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    })
  );
  bannerMesh.position.set(0, 3.35, -21.5);
  bayGroup.add(bannerMesh);

  // --------------------------------------------------------------------------
  // 5D. Windward Volumetric Real Fire + 3-Layer Continuous TSL Wake + Embers
  // --------------------------------------------------------------------------
  const reentryRig = new THREE.Group();
  reentryRig.visible = true;
  reentryRig.scale.setScalar(0.0001);
  scene.add(reentryRig);

  // Child group locked to Valkyrie's +36° High-AoA hull attitude
  const hullFireGroup = new THREE.Group();
  reentryRig.add(hullFireGroup);

  const uFireTime = uniform(0.0);
  const uFireHeat = uniform(0.0);
  const uWakeStr = uniform(0.0);

  const tslFireBundle = createTslVolumetricFireSheathMaterial(uFireTime, uFireHeat, isMobile);
  const tslWakeInner = createTslContinuousWakeMaterial(uFireTime, uWakeStr, 0, isMobile);
  const tslWakeMid = createTslContinuousWakeMaterial(uFireTime, uWakeStr, 1, isMobile);
  const tslWakeOuter = createTslContinuousWakeMaterial(uFireTime, uWakeStr, 2, isMobile);

  const wakeFallbackTex = createContinuousWakeFallbackTex();
  const wakeFallbackMat = new THREE.MeshBasicMaterial({
    map: wakeFallbackTex,
    color: 0xff9238,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });

  // Edge-dissolved parabolic windward bow-shock sheath hugging RCC nose & belly
  let fireBowSheathMesh = null;
  if (tslFireBundle.isTsl && tslFireBundle.mat) {
    fireBowSheathMesh = new THREE.Mesh(
      createParabolicBowShockGeo(1.94, 2.35, 1.24, 0.54),
      tslFireBundle.mat
    );
    fireBowSheathMesh.position.set(0, -0.08, 0.04);
    fireBowSheathMesh.rotation.x = 0.04;
    fireBowSheathMesh.renderOrder = 4;
    hullFireGroup.add(fireBowSheathMesh);
  }

  // 3-Layer Continuous TSL Volumetric Fire-Wake (ZERO beaded spheres!)
  let wakeCoreInnerMesh = null;
  let wakeCoreMidMesh = null;
  let wakeCoreOuterMesh = null;
  let wakeMobileFallbackMesh = null;

  if (tslWakeInner.isTsl && tslWakeInner.mat) {
    wakeCoreInnerMesh = new THREE.Mesh(
      createContinuousWakeTubeGeo(22.0, 0.46, 1.35),
      tslWakeInner.mat
    );
    wakeCoreInnerMesh.position.set(0, -0.06, -0.18);
    wakeCoreInnerMesh.scale.set(1.20, 0.70, 1.0);
    wakeCoreInnerMesh.renderOrder = 4;
    reentryRig.add(wakeCoreInnerMesh);

    wakeCoreMidMesh = new THREE.Mesh(
      createContinuousWakeTubeGeo(30.0, 0.74, 2.15),
      tslWakeMid.mat
    );
    wakeCoreMidMesh.position.set(0, -0.06, -0.32);
    wakeCoreMidMesh.scale.set(1.24, 0.76, 1.0);
    wakeCoreMidMesh.renderOrder = 4;
    reentryRig.add(wakeCoreMidMesh);

    wakeCoreOuterMesh = new THREE.Mesh(
      createContinuousWakeTubeGeo(36.0, 1.06, 3.10),
      tslWakeOuter.mat
    );
    wakeCoreOuterMesh.position.set(0, -0.05, -0.48);
    wakeCoreOuterMesh.scale.set(1.22, 0.82, 1.0);
    wakeCoreOuterMesh.renderOrder = 3;
    reentryRig.add(wakeCoreOuterMesh);
  } else {
    wakeMobileFallbackMesh = new THREE.Mesh(
      createContinuousWakeTubeGeo(28.0, 0.78, 2.10),
      wakeFallbackMat
    );
    wakeMobileFallbackMesh.position.set(0, -0.06, -0.25);
    wakeMobileFallbackMesh.scale.set(1.20, 0.76, 1.0);
    wakeMobileFallbackMesh.renderOrder = 4;
    reentryRig.add(wakeMobileFallbackMesh);
  }

  // Tight stagnation heat glow hugging the RCC nose cap (never floats ahead!)
  const noseHeatMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffd79a,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const noseHeatSprite = new THREE.Sprite(noseHeatMat);
  noseHeatSprite.position.set(0, -0.05, 1.78);
  noseHeatSprite.scale.set(0.68, 0.36, 1);
  noseHeatSprite.renderOrder = 4;
  hullFireGroup.add(noseHeatSprite);

  // Subtle under-belly orange thermal bloom
  const atmoHeatBloomMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xff7b29,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const atmoHeatBloom = new THREE.Sprite(atmoHeatBloomMat);
  atmoHeatBloom.position.set(0, -0.22, 0.35);
  atmoHeatBloom.renderOrder = 3;
  hullFireGroup.add(atmoHeatBloom);

  // 36 Windward Real-Fire Flame Tongues licking the underside & leading edges
  const flameTex = createRealFireFlameTexture();
  const flameTongueCount = isMobile ? 20 : 36;
  const flameTongues = [];
  for (let i = 0; i < flameTongueCount; i++) {
    const fMat = new THREE.SpriteMaterial({
      map: flameTex,
      color: i % 3 === 0 ? 0xffe4a8 : 0xff7a24,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthWrite: false
    });
    const sp = new THREE.Sprite(fMat);
    sp.renderOrder = 4;
    hullFireGroup.add(sp);
    flameTongues.push({
      sprite: sp,
      mat: fMat,
      side: i % 2 === 0 ? 1 : -1,
      phase: i / flameTongueCount,
      speed: 2.3 + spaceHash2D(i, 4.1) * 1.4,
      spreadX: 0.18 + spaceHash2D(i, 7.9) * 1.48
    });
  }

  // 110 Velocity-Aligned 3D Crossed-Ribbon Ablation Ember Streaks (Single Draw Call!)
  const emberTex = createMicroEmberStreakTexture();
  const emberCount = isMobile ? 56 : 110;
  const emberGeo = createCrossedEmberGeo();
  const emberMat = new THREE.MeshBasicMaterial({
    map: emberTex,
    color: 0xffcc7c,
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
    emberSeeds.push({
      phase: e / emberCount,
      speed: 1.50 + spaceHash2D(e, 3.7) * 1.65,
      rad: 0.35 + spaceHash2D(e, 8.3) * 3.6,
      ang: spaceHash2D(e, 5.1) * Math.PI * 2.0,
      len: 1.6 + spaceHash2D(e, 9.7) * 3.1,
      width: 0.65 + spaceHash2D(e, 2.1) * 0.75
    });
  }
  const emberDummy = new THREE.Object3D();

  // 28 Soft Cloud-Cluster Prandtl-Glauert Vapor Rings (NO hard ConeGeometry skirt!)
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

  // Reusable scratch objects (ZERO per-frame GC allocations)
  const alignDummy = new THREE.Object3D();
  const tmpVelNorm = new THREE.Vector3();
  const tmpDroneQuat = new THREE.Quaternion();
  const tmpCamToEarth = new THREE.Vector3();
  const tmpSunProj = new THREE.Vector3();
  const tmpHaloUp = new THREE.Vector3();
  const tmpHaloBasis = new THREE.Matrix4();

  /**
   * Places the 1024×1024 exponential Rayleigh Halo onto Earth's exact analytical
   * perspective horizon plane facing the camera, rotated so its sunlit arc tracks
   * MASTER_SUN_VEC cleanly on both mobile portrait and desktop widescreen!
   */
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

    tmpCamToEarth.divideScalar(dist); // unit vector u from Earth center -> camera
    const rRatio = earthRadius / dist;
    const planeDistFromCenter = earthRadius * rRatio; // R^2 / d
    const horizonRadius = earthRadius * Math.sqrt(Math.max(0.0001, 1.0 - rRatio * rRatio));

    atmoHaloMesh.position
      .copy(earthGroup.position)
      .addScaledVector(tmpCamToEarth, planeDistFromCenter);

    // Align halo's local +X axis toward projected MASTER_SUN_VEC and +Z toward camera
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

    // Horizon circle sits at rEdge = 0.76 of texture half-size -> exact scale = r_h / 0.76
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

      // Twist-free deterministic velocity alignment (+Z = velDir, -Z = aft fire wake)
      if (velDir && velDir.lengthSq() > 0.0001) {
        tmpVelNorm.copy(velDir).normalize();
        alignDummy.position.set(0, 0, 0);
        alignDummy.up.set(0, 1, 0);
        alignDummy.lookAt(tmpVelNorm);
        reentryRig.quaternion.copy(alignDummy.quaternion);
      } else if (droneQuat) {
        reentryRig.quaternion.copy(droneQuat);
      }

      // Lock windward hull fire group cleanly to Valkyrie's +36° High-AoA attitude
      if (droneQuat) {
        tmpDroneQuat.copy(droneQuat);
        hullFireGroup.quaternion
          .copy(reentryRig.quaternion)
          .invert()
          .multiply(tmpDroneQuat);
      }

      const hSq = heat * heat;
      const flicker = 0.90 + 0.10 * Math.sin(t * 27.0);

      if (fireBowSheathMesh) {
        fireBowSheathMesh.scale.set(
          1.0 + heat * 0.14,
          0.34 + heat * 0.10,
          1.0 + heat * 0.18
        );
      }
      noseHeatSprite.scale.set(
        (0.64 + heat * 0.24) * flicker,
        (0.34 + heat * 0.14) * flicker,
        1
      );
      noseHeatMat.opacity = Math.min(0.30, 0.28 * hSq * flicker);

      atmoHeatBloom.scale.set(
        (2.3 + heat * 0.95) * flicker,
        (1.12 + heat * 0.44) * flicker,
        1
      );
      atmoHeatBloomMat.opacity = Math.min(0.16, 0.15 * hSq);

      // Windward flame tongues stay strictly beneath belly/leading edges (dorsal stays crisp)
      for (let i = 0; i < flameTongueCount; i++) {
        const ft = flameTongues[i];
        const lp = (ft.phase + t * ft.speed) % 1.0;
        const env = Math.sin(lp * Math.PI) * hSq;
        ft.sprite.position.set(
          ft.side * ft.spreadX * (0.32 + lp * 0.85),
          -0.20 - lp * 0.58,
          1.40 - lp * 3.15
        );
        ft.sprite.scale.set(0.42 + lp * 0.88, 0.78 + lp * 1.45, 1);
        ft.mat.opacity = Math.min(0.32, env * 0.30);
      }

      const wakeStrength = Math.max(heat * 0.92, mTail);
      uWakeStr.value = wakeStrength;

      if (wakeStrength > 0.01) {
        const tailScaleZ = 0.64 + mTail * 0.56;
        if (wakeCoreInnerMesh) {
          wakeCoreInnerMesh.scale.set(1.18 + heat * 0.16, 0.68 + heat * 0.12, tailScaleZ);
        }
        if (wakeCoreMidMesh) {
          wakeCoreMidMesh.scale.set(1.22 + mTail * 0.20, 0.74 + mTail * 0.15, tailScaleZ);
        }
        if (wakeCoreOuterMesh) {
          wakeCoreOuterMesh.scale.set(1.20 + mTail * 0.24, 0.80 + mTail * 0.18, tailScaleZ);
        }
        if (wakeMobileFallbackMesh) {
          wakeMobileFallbackMesh.scale.set(1.20 + mTail * 0.18, 0.74 + mTail * 0.14, tailScaleZ);
          wakeFallbackMat.opacity = Math.min(0.48, wakeStrength * 0.44);
        }

        // 110 Velocity-Aligned 3D Ember Streaks streaming straight aft along -Z
        emberInstancedMesh.scale.setScalar(1.0);
        emberMat.opacity = Math.min(0.80, wakeStrength * 0.76);
        const wakeSpanZ = 22.0 + mTail * 14.0;
        for (let e = 0; e < emberCount; e++) {
          const em = emberSeeds[e];
          const lp = (em.phase + t * em.speed) % 1.0;
          const r = em.rad * (0.26 + lp * 1.42);
          emberDummy.position.set(
            Math.cos(em.ang + lp * 0.75) * r,
            Math.sin(em.ang + lp * 0.75) * r * 0.62 - lp * 0.55,
            1.1 - lp * wakeSpanZ
          );
          emberDummy.rotation.set(0, 0, em.ang);
          const lifeScale = Math.sin(lp * Math.PI);
          emberDummy.scale.set(
            em.width * (0.55 + lifeScale * 0.65),
            em.width * (0.55 + lifeScale * 0.65),
            em.len * (0.65 + lp * 0.95) * Math.max(0.05, lifeScale)
          );
          emberDummy.updateMatrix();
          emberInstancedMesh.setMatrixAt(e, emberDummy.matrix);
        }
        emberInstancedMesh.instanceMatrix.needsUpdate = true;
      } else {
        if (wakeCoreInnerMesh) wakeCoreInnerMesh.scale.setScalar(0.0001);
        if (wakeCoreMidMesh) wakeCoreMidMesh.scale.setScalar(0.0001);
        if (wakeCoreOuterMesh) wakeCoreOuterMesh.scale.setScalar(0.0001);
        if (wakeMobileFallbackMesh) wakeMobileFallbackMesh.scale.setScalar(0.0001);
        wakeFallbackMat.opacity = 0.0;
        emberInstancedMesh.scale.setScalar(0.0001);
        emberMat.opacity = 0.0;
      }

      // Soft Prandtl-Glauert Vapor Cloud Cluster Ring (ZERO hard cone skirt!)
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
      if (fireBowSheathMesh) fireBowSheathMesh.scale.setScalar(0.0001);
      if (wakeCoreInnerMesh) wakeCoreInnerMesh.scale.setScalar(0.0001);
      if (wakeCoreMidMesh) wakeCoreMidMesh.scale.setScalar(0.0001);
      if (wakeCoreOuterMesh) wakeCoreOuterMesh.scale.setScalar(0.0001);
      if (wakeMobileFallbackMesh) wakeMobileFallbackMesh.scale.setScalar(0.0001);
      emberInstancedMesh.scale.setScalar(0.0001);
      noseHeatMat.opacity = 0.0;
      atmoHeatBloomMat.opacity = 0.0;
      emberMat.opacity = 0.0;
      wakeFallbackMat.opacity = 0.0;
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
      flameTex.dispose();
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
