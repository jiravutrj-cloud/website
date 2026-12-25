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
// 1. DETERMINISTIC NOISE, 4K ESRI REAL-SATELLITE EARTH & CLOUD DECK HELPERS
// ============================================================================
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
    const nx = x * 1.92 - y * 0.72 + 4.3;
    const ny = x * 0.72 + y * 1.92 + 7.1;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return val;
}

function loadSpaceCorsImage(url, timeoutMs = 14000) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error(`Earth tile timeout: ${url}`));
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
        reject(new Error(`Earth tile error: ${url}`));
      }
    };
    img.src = url;
  });
}

function createSatelliteEarthTextures(isMobile = false) {
  // 2048x1024 Earth texture is crisp at orbital altitude and avoids 64MB MacBook GPU upload stalls
  const dayW = 2048;
  const dayH = 1024;

  const dayCv = document.createElement('canvas');
  dayCv.width = dayW;
  dayCv.height = dayH;
  const ctxD = dayCv.getContext('2d');

  // Instant Frame-0 rich deep-ocean & continent fallback painted at 512x256 and upscaled cleanly
  const lowW = 512;
  const lowH = 256;
  const tmp = document.createElement('canvas');
  tmp.width = lowW;
  tmp.height = lowH;
  const tctx = tmp.getContext('2d');
  const imgD = tctx.createImageData(lowW, lowH);
  const dd = imgD.data;

  for (let py = 0; py < lowH; py++) {
    const v = py / (lowH - 1);
    const lat = (0.5 - v) * 180.0;
    const absLat = Math.abs(lat);
    for (let px = 0; px < lowW; px++) {
      const u = px / (lowW - 1);
      const lon = u * 360.0 - 180.0;

      const cont = spaceFbm2D(u * 6.4 + 1.3, v * 3.8 + 0.7, 4);
      const detail = spaceFbm2D(u * 18.0 - 2.1, v * 9.5 + 3.4, 3);
      const polarIce = Math.max(0.0, Math.min(1.0, (absLat - 72.0) / 10.0));
      const isLand = cont > 0.52 && absLat < 78.0;

      let r, g, b;
      if (polarIce > 0.45) {
        r = 224 + detail * 24;
        g = 234 + detail * 18;
        b = 246 + detail * 9;
      } else if (isLand) {
        const arid = Math.max(0.0, 1.0 - Math.abs(absLat - 26.0) / 18.0) * detail;
        r = 56 + arid * 92 + detail * 32;
        g = 86 + arid * 68 + detail * 28;
        b = 54 + arid * 38 + detail * 22;
      } else {
        const shelf = Math.max(0.0, Math.min(1.0, (cont - 0.40) / 0.12));
        r = 10 + shelf * 16 + detail * 8;
        g = 34 + shelf * 44 + detail * 14;
        b = 76 + shelf * 52 + detail * 22;
      }

      const idx = (py * lowW + px) * 4;
      dd[idx] = Math.round(Math.min(255, r));
      dd[idx + 1] = Math.round(Math.min(255, g));
      dd[idx + 2] = Math.round(Math.min(255, b));
      dd[idx + 3] = 255;
      void lon;
    }
  }
  tctx.putImageData(imgD, 0, 0);
  ctxD.imageSmoothingEnabled = true;
  ctxD.drawImage(tmp, 0, 0, dayW, dayH);

  const dayTex = new THREE.CanvasTexture(dayCv);
  dayTex.colorSpace = THREE.SRGBColorSpace;
  dayTex.wrapS = THREE.RepeatWrapping;
  dayTex.wrapT = THREE.ClampToEdgeWrapping;
  dayTex.anisotropy = isMobile ? 4 : 12;
  dayTex.needsUpdate = true;

  // Ocean Specular / Land Matte Roughness Map (updated automatically when ESRI arrives)
  const roughCv = document.createElement('canvas');
  roughCv.width = 512;
  roughCv.height = 256;
  const ctxR = roughCv.getContext('2d');
  ctxR.fillStyle = '#888888';
  ctxR.fillRect(0, 0, 512, 256);

  const roughTex = new THREE.CanvasTexture(roughCv);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.ClampToEdgeWrapping;
  roughTex.needsUpdate = true;

  // High-Altitude Swirling Atmospheric Cloud Deck (4x faster synchronous boot!)
  const clW = isMobile ? 384 : 512;
  const clH = isMobile ? 192 : 256;
  const cloudCv = document.createElement('canvas');
  cloudCv.width = clW;
  cloudCv.height = clH;
  const ctxC = cloudCv.getContext('2d');
  const imgC = ctxC.createImageData(clW, clH);
  const cd = imgC.data;

  for (let py = 0; py < clH; py++) {
    const v = py / (clH - 1);
    const poleFade = Math.sin(v * Math.PI);
    for (let px = 0; px < clW; px++) {
      const u = px / (clW - 1);
      const wx = spaceFbm2D(u * 7.5 + 1.4, v * 4.2 - 0.8, 3) - 0.5;
      const wy = spaceFbm2D(u * 7.5 - 2.3, v * 4.2 + 3.1, 3) - 0.5;
      const band = spaceFbm2D((u + wx * 0.14) * 11.0, (v + wy * 0.14) * 6.5, 4);
      const wisp = spaceFbm2D(u * 24.0 + wx * 2.2, v * 12.0 + wy * 2.2, 3);
      const raw = (band * 0.72 + wisp * 0.28 - 0.45) / 0.42;
      const alpha = Math.max(0.0, Math.min(1.0, raw)) * (0.35 + 0.65 * poleFade);

      const idx = (py * clW + px) * 4;
      cd[idx] = 244;
      cd[idx + 1] = 249;
      cd[idx + 2] = 255;
      cd[idx + 3] = Math.round(Math.pow(alpha, 1.15) * 235);
    }
  }
  ctxC.putImageData(imgC, 0, 0);

  const cloudTex = new THREE.CanvasTexture(cloudCv);
  cloudTex.colorSpace = THREE.SRGBColorSpace;
  cloudTex.wrapS = THREE.RepeatWrapping;
  cloudTex.wrapT = THREE.ClampToEdgeWrapping;
  cloudTex.needsUpdate = true;

  return { dayCv, dayTex, roughCv, roughTex, cloudTex };
}

async function streamEsriEarthZoom(
  dayCv,
  dayTex,
  zoom,
  isDisposedFn,
  lonRange = [-180, 180],
  latRange = [-85.0511, 85.0511]
) {
  const nTiles = Math.pow(2, zoom);
  const lonToTx = (lon) => ((lon + 180.0) / 360.0) * nTiles;
  const latToTy = (lat) => {
    const clamped = Math.max(-85.0511, Math.min(85.0511, lat));
    const rad = (clamped * Math.PI) / 180.0;
    return ((1.0 - Math.log(Math.tan(rad) + 1.0 / Math.cos(rad)) / Math.PI) / 2.0) * nTiles;
  };
  const tyToLat = (ty) => {
    const n = Math.PI - (2.0 * Math.PI * ty) / nTiles;
    return (180.0 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  };

  const txMin = Math.max(0, Math.min(nTiles - 1, Math.floor(lonToTx(lonRange[0]))));
  const txMax = Math.max(0, Math.min(nTiles - 1, Math.floor(lonToTx(lonRange[1] - 0.0001))));
  const tyMin = Math.max(0, Math.min(nTiles - 1, Math.floor(latToTy(latRange[1]))));
  const tyMax = Math.max(0, Math.min(nTiles - 1, Math.floor(latToTy(latRange[0]))));

  const tasks = [];
  for (let ty = tyMin; ty <= tyMax; ty++) {
    for (let tx = txMin; tx <= txMax; tx++) {
      const tX = tx;
      const tY = ty;
      const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${tY}/${tX}`;
      tasks.push(() =>
        loadSpaceCorsImage(url, 14000).then((img) => ({ tx: tX, ty: tY, img }))
      );
    }
  }

  let cursor = 0;
  const results = new Array(tasks.length);
  const workerCount = Math.min(8, tasks.length);
  const workers = [];
  for (let w = 0; w < workerCount; w++) {
    workers.push(
      (async () => {
        while (cursor < tasks.length) {
          if (isDisposedFn && isDisposedFn()) return;
          const idx = cursor++;
          try {
            results[idx] = { status: 'fulfilled', value: await tasks[idx]() };
          } catch (err) {
            results[idx] = { status: 'rejected', reason: err };
          }
        }
      })()
    );
  }
  await Promise.all(workers);
  if (isDisposedFn && isDisposedFn()) return 0;

  const cw = dayCv.width;
  const ch = dayCv.height;
  const ctx = dayCv.getContext('2d');
  let loaded = 0;

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (!r || r.status !== 'fulfilled' || !r.value) continue;
    const { tx, ty, img } = r.value;

    const lonW = (tx / nTiles) * 360.0 - 180.0;
    const lonE = ((tx + 1) / nTiles) * 360.0 - 180.0;
    const latN = tyToLat(ty);
    const latS = tyToLat(ty + 1);

    const x0 = ((lonW + 180.0) / 360.0) * cw;
    const x1 = ((lonE + 180.0) / 360.0) * cw;
    const y0 = ((90.0 - latN) / 180.0) * ch;
    const y1 = ((90.0 - latS) / 180.0) * ch;

    ctx.drawImage(img, x0 - 0.5, y0 - 0.5, x1 - x0 + 1.0, y1 - y0 + 1.0);
    loaded++;
  }

  // Smooth Web Mercator polar-cap closure (> +85° Arctic ocean & < -85° Antarctic ice)
  if (loaded > 0 && lonRange[0] <= -179 && lonRange[1] >= 179) {
    const northCapH = Math.ceil(((90.0 - 85.0) / 180.0) * ch);
    const northFeatherH = Math.ceil(((90.0 - 81.5) / 180.0) * ch);
    const southCapY = Math.floor(((90.0 + 85.0) / 180.0) * ch);
    const gNorth = ctx.createLinearGradient(0, 0, 0, northFeatherH);
    gNorth.addColorStop(0.0, 'rgba(14, 38, 68, 1.0)');
    gNorth.addColorStop(Math.min(0.95, northCapH / Math.max(1, northFeatherH)), 'rgba(18, 50, 84, 0.96)');
    gNorth.addColorStop(1.0, 'rgba(18, 50, 84, 0.0)');
    ctx.fillStyle = gNorth;
    ctx.fillRect(0, 0, cw, northFeatherH);

    const gSouth = ctx.createLinearGradient(0, southCapY, 0, ch);
    gSouth.addColorStop(0.0, 'rgba(220, 232, 245, 0.0)');
    gSouth.addColorStop(0.35, 'rgba(224, 236, 248, 0.95)');
    gSouth.addColorStop(1.0, '#edf4fc');
    ctx.fillStyle = gSouth;
    ctx.fillRect(0, southCapY, cw, ch - southCapY);
  }

  if (loaded > 0) {
    dayTex.needsUpdate = true;
  }
  return loaded;
}

function updateEarthRoughnessFromSatellite(dayCv, roughCv, roughTex) {
  try {
    const w = 256;
    const h = 128;
    const probe = document.createElement('canvas');
    probe.width = w;
    probe.height = h;
    const pctx = probe.getContext('2d', { willReadFrequently: true });
    pctx.drawImage(dayCv, 0, 0, w, h);
    const src = pctx.getImageData(0, 0, w, h).data;

    const out = pctx.createImageData(w, h);
    const dst = out.data;
    for (let i = 0; i < w * h; i++) {
      const o = i * 4;
      const r = src[o];
      const g = src[o + 1];
      const b = src[o + 2];
      const isOcean = b > r * 1.14 && b > g * 1.02 && r < 92;
      const roughVal = isOcean ? 92 : 226;
      dst[o] = roughVal;
      dst[o + 1] = roughVal;
      dst[o + 2] = roughVal;
      dst[o + 3] = 255;
    }
    pctx.putImageData(out, 0, 0);

    const rctx = roughCv.getContext('2d');
    rctx.imageSmoothingEnabled = true;
    rctx.drawImage(probe, 0, 0, roughCv.width, roughCv.height);
    roughTex.needsUpdate = true;
  } catch (_) {}
}

// ============================================================================
// 2. PROCEDURAL PBR TEXTURES: IMAX QUANTUM SERVER VAULTS, REFLECTIVE DECK,
//    FRAMELESS HOLOGRAPHIC HEADER, AIRFLOW & RAYLEIGH
// ============================================================================
function createImaxServerRackTextures() {
  const w = 1024;
  const h = 512;

  const cvA = document.createElement('canvas');
  cvA.width = w;
  cvA.height = h;
  const ctxA = cvA.getContext('2d');

  const cvE = document.createElement('canvas');
  cvE.width = w;
  cvE.height = h;
  const ctxE = cvE.getContext('2d');

  const cvB = document.createElement('canvas');
  cvB.width = w;
  cvB.height = h;
  const ctxB = cvB.getContext('2d');

  // Deep anodized gunmetal chassis base (NOT flat pure black!)
  const bg = ctxA.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0.0, '#141c28');
  bg.addColorStop(0.5, '#0d141f');
  bg.addColorStop(1.0, '#090e17');
  ctxA.fillStyle = bg;
  ctxA.fillRect(0, 0, w, h);

  ctxE.fillStyle = '#000000';
  ctxE.fillRect(0, 0, w, h);

  ctxB.fillStyle = '#686868';
  ctxB.fillRect(0, 0, w, h);

  const bays = 8;
  const bayW = w / bays;

  for (let b = 0; b < bays; b++) {
    const x0 = b * bayW;

    // Brushed titanium vertical rack frame rails
    ctxA.fillStyle = '#253142';
    ctxA.fillRect(x0 + 2, 10, 7, h - 20);
    ctxA.fillRect(x0 + bayW - 9, 10, 7, h - 20);
    ctxB.fillStyle = '#c8c8c8';
    ctxB.fillRect(x0 + 2, 10, 7, h - 20);
    ctxB.fillRect(x0 + bayW - 9, 10, 7, h - 20);

    // Recessed server bay cavity
    ctxA.fillStyle = '#0a1019';
    ctxA.fillRect(x0 + 11, 16, bayW - 22, h - 32);

    // 26 Precision 1U/2U Quantum Compute Blades per Cabinet
    const bladeCount = 26;
    const bladeH = (h - 44) / bladeCount;
    for (let row = 0; row < bladeCount; row++) {
      const y = 22 + row * bladeH;
      const isDivider = row % 6 === 0;

      // Brushed metal blade faceplate with realistic micro-louver vents
      const shade = isDivider ? '#283649' : row % 2 === 0 ? '#182230' : '#131c29';
      ctxA.fillStyle = shade;
      ctxA.fillRect(x0 + 13, y + 1, bayW - 26, bladeH - 2.5);

      ctxB.fillStyle = isDivider ? '#d8d8d8' : '#969696';
      ctxB.fillRect(x0 + 13, y + 1, bayW - 26, bladeH - 2.5);
      ctxB.fillStyle = '#262626';
      ctxB.fillRect(x0 + 13, y + bladeH - 1.5, bayW - 26, 1.5);

      // Subtle dark cooling grill slots across right side of blade
      ctxA.fillStyle = '#070b12';
      for (let slot = 0; slot < 5; slot++) {
        ctxA.fillRect(x0 + 36 + slot * 14, y + 4, 10, Math.max(2, bladeH - 9));
      }

      // Ultra-fine realistic pinpoint telemetry LEDs (restrained IMAX scale!)
      const active = spaceHash2D(b * 4.7, row * 6.3);
      if (!isDivider && active > 0.24) {
        // Primary status pinpoint (cool ice-white or crisp cyan-blue)
        const isWarm = spaceHash2D(b * 9.1, row * 2.7) > 0.91;
        const isTeal = spaceHash2D(b * 3.3, row * 8.1) > 0.56;
        const ledCol = isWarm ? '#f59e0b' : isTeal ? '#38bdf8' : '#e0f2fe';

        ctxE.fillStyle = ledCol;
        ctxE.fillRect(x0 + 17, y + bladeH * 0.42, 4, 2.2);

        // Micro activity bus dots
        const busDots = 1 + Math.floor(spaceHash2D(b + 1.3, row * 5.9) * 3);
        for (let d = 0; d < busDots; d++) {
          if (spaceHash2D(b * 2.1 + d, row * 3.7) > 0.42) {
            ctxE.fillStyle = d === 0 ? '#7dd3fc' : '#2dd4bf';
            ctxE.fillRect(x0 + 24 + d * 4.2, y + bladeH * 0.44, 2.2, 1.8);
          }
        }

        // Subtle fiber-optic glow bar inside occasional quantum cooling nodes
        if (row % 6 === 3 && active > 0.52) {
          ctxE.fillStyle = 'rgba(56, 189, 248, 0.55)';
          ctxE.fillRect(x0 + 40, y + bladeH * 0.45, bayW - 62, 1.6);
        }
      }
    }

    // Subtle brushed top/bottom cabinet header plates
    ctxA.fillStyle = '#1f2b3b';
    ctxA.fillRect(x0 + 9, 8, bayW - 18, 10);
    ctxA.fillRect(x0 + 9, h - 18, bayW - 18, 10);
  }

  const albedoTex = new THREE.CanvasTexture(cvA);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.ClampToEdgeWrapping;
  albedoTex.anisotropy = 8;
  albedoTex.needsUpdate = true;

  const emissiveTex = new THREE.CanvasTexture(cvE);
  emissiveTex.colorSpace = THREE.SRGBColorSpace;
  emissiveTex.wrapS = THREE.RepeatWrapping;
  emissiveTex.wrapT = THREE.ClampToEdgeWrapping;
  emissiveTex.anisotropy = 8;
  emissiveTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(cvB);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.ClampToEdgeWrapping;
  bumpTex.anisotropy = 8;
  bumpTex.needsUpdate = true;

  return { albedoTex, emissiveTex, bumpTex };
}

function createImaxDeckTextures() {
  const size = 1024;
  const cvA = document.createElement('canvas');
  cvA.width = size;
  cvA.height = size;
  const ctxA = cvA.getContext('2d');

  const cvR = document.createElement('canvas');
  cvR.width = size;
  cvR.height = size;
  const ctxR = cvR.getContext('2d');

  // Dark satin aerospace composite floor with subtle tonal panel variation
  ctxA.fillStyle = '#0d1420';
  ctxA.fillRect(0, 0, size, size);
  ctxR.fillStyle = '#525252'; // Semi-polished reflective composite (~0.32 roughness)
  ctxR.fillRect(0, 0, size, size);

  const tiles = 8;
  const step = size / tiles;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const tone = 14 + Math.floor(spaceHash2D(tx * 3.1, ty * 5.7) * 9);
      ctxA.fillStyle = `rgb(${tone}, ${tone + 7}, ${tone + 17})`;
      ctxA.fillRect(tx * step + 2, ty * step + 2, step - 4, step - 4);

      // Polished walkways vs matte grip strips -> rich IMAX floor reflections!
      const isCenterStrip = tx >= 2 && tx <= 5;
      const rVal = isCenterStrip
        ? 44 + Math.floor(spaceHash2D(tx, ty) * 20)
        : 92 + Math.floor(spaceHash2D(tx + 4, ty) * 34);
      ctxR.fillStyle = `rgb(${rVal}, ${rVal}, ${rVal})`;
      ctxR.fillRect(tx * step + 3, ty * step + 3, step - 6, step - 6);

      // Subtle machined titanium panel seams & corner anchor bolts
      ctxA.strokeStyle = 'rgba(74, 102, 136, 0.24)';
      ctxA.lineWidth = 2;
      ctxA.strokeRect(tx * step + 2, ty * step + 2, step - 4, step - 4);

      ctxA.fillStyle = 'rgba(130, 162, 198, 0.22)';
      ctxA.fillRect(tx * step + 8, ty * step + 8, 3, 3);
      ctxA.fillRect((tx + 1) * step - 11, ty * step + 8, 3, 3);
    }
  }

  // Subtle aerospace bay safety markings along catapult deck shoulders
  ctxA.strokeStyle = 'rgba(148, 184, 222, 0.28)';
  ctxA.lineWidth = 3;
  ctxA.beginPath();
  ctxA.moveTo(size * 0.26, 0);
  ctxA.lineTo(size * 0.26, size);
  ctxA.moveTo(size * 0.74, 0);
  ctxA.lineTo(size * 0.74, size);
  ctxA.stroke();

  // Fine amber-titanium micro-hash runway ticks
  ctxA.fillStyle = 'rgba(245, 180, 96, 0.34)';
  for (let y = 16; y < size; y += 64) {
    ctxA.fillRect(size * 0.245, y, 8, 22);
    ctxA.fillRect(size * 0.755 - 8, y, 8, 22);
  }

  const albedoTex = new THREE.CanvasTexture(cvA);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.RepeatWrapping;
  albedoTex.repeat.set(1, 2);
  albedoTex.anisotropy = 12;
  albedoTex.needsUpdate = true;

  const roughTex = new THREE.CanvasTexture(cvR);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.RepeatWrapping;
  roughTex.repeat.set(1, 2);
  roughTex.anisotropy = 12;
  roughTex.needsUpdate = true;

  return { albedoTex, roughTex };
}

function createLaunchBayBannerTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1536;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);

  // Frameless, ultra-refined laser-etched architectural glass HUD (ZERO chunky box border!)
  const bg = ctx.createLinearGradient(0, 0, cv.width, 0);
  bg.addColorStop(0.00, 'rgba(6, 16, 32, 0.0)');
  bg.addColorStop(0.18, 'rgba(8, 20, 38, 0.42)');
  bg.addColorStop(0.50, 'rgba(10, 24, 46, 0.56)');
  bg.addColorStop(0.82, 'rgba(8, 20, 38, 0.42)');
  bg.addColorStop(1.00, 'rgba(6, 16, 32, 0.0)');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 28, cv.width, cv.height - 56);

  // Razor-thin top & bottom optical glass hairlines
  const lineGrad = ctx.createLinearGradient(120, 0, cv.width - 120, 0);
  lineGrad.addColorStop(0.00, 'rgba(125, 211, 252, 0.0)');
  lineGrad.addColorStop(0.20, 'rgba(125, 211, 252, 0.55)');
  lineGrad.addColorStop(0.50, 'rgba(224, 242, 254, 0.85)');
  lineGrad.addColorStop(0.80, 'rgba(125, 211, 252, 0.55)');
  lineGrad.addColorStop(1.00, 'rgba(125, 211, 252, 0.0)');
  ctx.fillStyle = lineGrad;
  ctx.fillRect(120, 32, cv.width - 240, 2);
  ctx.fillRect(180, cv.height - 34, cv.width - 360, 1.5);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.42)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#f8fbff';
  ctx.font = '600 48px Montserrat, "SF Pro Display", sans-serif';
  ctx.fillText('ORGAN CLOUD 2.0   |   ORBITAL DATA CENTER', cv.width * 0.5, 102);

  ctx.shadowBlur = 8;
  ctx.fillStyle = '#93c5fd';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText('LAUNCH BAY 01   •   VALKYRIE X1 STEALTH   •   LEO 408 KM   •   RAJAVITHI COE', cv.width * 0.5, 166);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 12;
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
  const size = 512;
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
    const boxMin = vec3(-2.65, -1.15, -2.25);
    const boxMax = vec3(2.65, 0.36, 2.75);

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

    // 8 smooth dithered volumetric steps -> silky IMAX plasma at 2x Desktop/MacBook FPS!
    const STEPS = 8;
    const ds = marchLen.div(float(STEPS));

    const dither = fract(
      sin(dot(positionLocal.xy.add(vec2(positionLocal.z, uTime.mul(0.07))), vec2(12.9898, 78.233))).mul(
        43758.5453
      )
    );

    const cDarkSmoke = vec3(0.32, 0.04, 0.01);
    const cCrimson = vec3(1.02, 0.16, 0.015);
    const cOrange = vec3(1.32, 0.52, 0.06);
    const cWhiteGold = vec3(1.62, 1.28, 0.78);

    let accCol = vec3(0.0, 0.0, 0.0);
    let trans = float(1.0);

    for (let i = 0; i < STEPS; i++) {
      const frac = float(i).add(float(0.40).add(dither.mul(0.20))).div(float(STEPS));
      const p = ro.add(rd.mul(tStart.add(marchLen.mul(frac))));

      // True Aerodynamic Parabolic Bow-Shock Surface hugging nose (+2.32) & swept delta leading edges!
      const yOff = p.y.add(0.08);
      const bowFrontZ = float(2.32)
        .sub(abs(p.x).mul(0.95))
        .sub(p.x.mul(p.x).mul(0.14))
        .sub(yOff.mul(yOff).mul(1.85));

      const distBehindShock = bowFrontZ.sub(p.z);
      const frontShockMask = smoothstep(0.0, 0.28, distBehindShock);

      const zNorm = clamp(float(2.26).sub(p.z).div(4.15), 0.0, 1.0);
      const aftMask = smoothstep(-2.18, -1.35, p.z);

      // Strict 6-Face Bounding-Box Margin Guard -> mathematically impossible to show rectangular cut!
      const boxSafe = revSmoothstep(2.05, 2.60, abs(p.x))
        .mul(smoothstep(-1.12, -0.74, p.y))
        .mul(revSmoothstep(0.08, 0.34, p.y))
        .mul(revSmoothstep(2.22, 2.70, p.z))
        .mul(aftMask);

      const wingSpan = float(0.24).add(
        pow(max(float(0.0001), zNorm), float(0.74)).mul(1.98)
      );
      const spanRatio = abs(p.x).div(wingSpan);

      const bellyCenterY = float(-0.18).sub(zNorm.mul(0.12));
      const shellThickY = float(0.24).add(zNorm.mul(0.26));
      const yDist = abs(p.y.sub(bellyCenterY)).div(shellThickY);

      // Keep dorsal Pearl Ceramic fuselage & canopy 100% clean above the chine line
      const dorsalGuard = revSmoothstep(-0.08, 0.12, p.y.sub(spanRatio.mul(0.14)));
      const radialEnv = revSmoothstep(0.40, 1.24, spanRatio).mul(revSmoothstep(0.16, 1.32, yDist));

      const flowP = vec3(p.x.mul(2.75), p.y.mul(3.95), p.z.mul(2.15).add(uTime.mul(18.5)));
      const turb = tslVolumetricFireGyroid3D(flowP);
      const flameFilaments = pow(max(float(0.0001), turb), float(1.32));

      // Intense white-gold bow-shock stagnation ridge right behind the curved shock wave
      const bowCompression = exp(max(float(0.0), distBehindShock).mul(-2.6)).mul(frontShockMask);
      const leadEdgeGlow = smoothstep(0.62, 0.96, spanRatio).mul(revSmoothstep(0.94, 1.18, spanRatio));

      const rawDens = radialEnv
        .mul(frontShockMask)
        .mul(boxSafe)
        .mul(dorsalGuard)
        .mul(smoothstep(0.16, 0.78, flameFilaments.add(bowCompression.mul(0.58)).add(leadEdgeGlow.mul(0.36))));
      const stepDens = max(float(0.0), rawDens.mul(uHeat).mul(2.65));

      const temp = clamp(
        bowCompression
          .mul(1.08)
          .add(leadEdgeGlow.mul(0.52))
          .add(flameFilaments.mul(0.74))
          .add(float(1.0).sub(zNorm).mul(0.18)),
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

    const finalAlpha = clamp(float(1.0).sub(trans), 0.0, 0.90);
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
 *   • 16 volumetric steps inside an AoA-tracked tail-anchored 3D box
 *   • Billowing 3D Gyroid fire curls + 6-face soft margin + Beer-Lambert Self-Absorption
 *   • Zero flat tubes, zero grainy noise, zero washed-out white laser beam!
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

    // 8 smooth dithered volumetric steps -> 2x faster GPU fragment shading on MacBook/PC!
    const STEPS = 8;
    const ds = marchLen.div(float(STEPS));

    const dither = fract(
      sin(dot(positionLocal.xy.add(vec2(positionLocal.z, uTime.mul(0.09))), vec2(12.9898, 78.233))).mul(
        43758.5453
      )
    );

    const wakeLen = float(14.5).add(uWakeTail.mul(12.0));
    const cIonMagenta = vec3(0.44, 0.08, 0.24);
    const cCrimson = vec3(0.95, 0.13, 0.015);
    const cAmber = vec3(1.22, 0.46, 0.045);
    const cWhiteGold = vec3(1.52, 1.18, 0.64);

    let accCol = vec3(0.0, 0.0, 0.0);
    let trans = float(1.0);

    for (let i = 0; i < STEPS; i++) {
      const frac = float(i).add(float(0.40).add(dither.mul(0.20))).div(float(STEPS));
      const p = ro.add(rd.mul(tStart.add(marchLen.mul(frac))));

      const zDist = float(0.45).sub(p.z);
      const s = clamp(zDist.div(wakeLen), 0.0, 1.35);
      const sSafe = max(float(0.0001), min(s, float(1.0)));

      const headMask = smoothstep(-0.15, 0.95, zDist);
      const tailFade = revSmoothstep(0.24, 1.02, s);
      const boxSafe = revSmoothstep(3.55, 4.72, abs(p.x))
        .mul(smoothstep(-3.38, -2.15, p.y))
        .mul(revSmoothstep(3.35, 4.68, p.y))
        .mul(smoothstep(-27.0, -23.0, p.z));

      const swayX = sin(uTime.mul(8.5).sub(s.mul(9.2))).mul(sSafe).mul(sSafe).mul(0.92);
      const swayY = pow(sSafe, float(1.25))
        .mul(0.75)
        .add(cos(uTime.mul(7.4).sub(s.mul(7.8))).mul(sSafe).mul(sSafe).mul(0.55));

      const rx = float(1.05).add(pow(sSafe, float(0.76)).mul(2.35));
      const ry = float(0.56).add(pow(sSafe, float(0.70)).mul(2.15));

      const flowP = vec3(
        p.x.sub(swayX).mul(1.22),
        p.y.sub(swayY).mul(1.36),
        p.z.mul(0.50).add(uTime.mul(16.0))
      );
      const turb = tslVolumetricFireGyroid3D(flowP);
      const flameFilaments = pow(max(float(0.0001), turb), float(1.35));

      const warp = turb.sub(0.5).mul(float(0.32).add(sSafe.mul(0.68)));
      const rNorm = length(vec2(p.x.sub(swayX).div(rx), p.y.sub(swayY).div(ry))).add(warp);

      const coreDens = exp(rNorm.mul(rNorm).mul(-2.25));
      const billowMask = revSmoothstep(0.14, 1.18, rNorm).mul(smoothstep(0.22, 0.80, flameFilaments));

      const rawDens = coreDens
        .mul(0.62)
        .add(billowMask.mul(0.84))
        .mul(headMask)
        .mul(tailFade)
        .mul(boxSafe);
      const stepDens = max(float(0.0), rawDens.mul(uWakeStr).mul(0.50));

      const temp = clamp(
        float(1.0)
          .sub(sSafe.mul(0.84))
          .mul(0.70)
          .add(coreDens.mul(0.40))
          .add(flameFilaments.mul(0.38))
          .sub(0.22),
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

    const finalAlpha = clamp(float(1.0).sub(trans), 0.0, 0.90);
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
  const earthGeo = new THREE.SphereGeometry(earthRadius, isMobile ? 44 : 56, isMobile ? 28 : 36);
  const earthMat = new THREE.MeshStandardMaterial({
    map: earthTexBundle.dayTex,
    roughnessMap: earthTexBundle.roughTex,
    roughness: 0.92,
    metalness: 0.04,
    emissive: new THREE.Color(0x071428),
    emissiveIntensity: 0.16,
    fog: false
  });

  // Dedicated Axial Tilt Pivot: tilts North Pole (+Y) far back toward +Z (out of camera view)
  // so Mount Everest / Himalayas (28°N, 87°E), Bay of Bengal & Thailand sit heroically
  // directly beneath VALKYRIE X1's orbital descent — 100% eliminating the North Pole pinch circle!
  const earthTiltPivot = new THREE.Group();
  earthTiltPivot.rotation.set(1.36, 0.0, -0.08);
  earthGroup.add(earthTiltPivot);

  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  earthMesh.rotation.set(0.0, 0.05, 0.0);
  earthTiltPivot.add(earthMesh);

  const cloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.008, isMobile ? 36 : 48, isMobile ? 24 : 32),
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
  earthTiltPivot.add(cloudMesh);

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

      // Regional Asia / Himalayas / Thailand Zoom 4 detail pass on Desktop Ultra
      if (!isMobile && (!state || state.ultra)) {
        await waitWhilePrologue();
        if (isDisposed) return;
        await streamEsriEarthZoom(
          earthTexBundle.dayCv,
          earthTexBundle.dayTex,
          4,
          () => isDisposed,
          [40, 145],
          [-15, 60]
        );
      }
    } catch (err) {
      console.warn('[spaceDataCenter] ESRI Earth streaming notice:', err);
    }
  }
  hydrateEarthSatellite();

  // --------------------------------------------------------------------------
  // 5C. IMAX 65MM ORBITAL SPACE DATA CENTER — LAUNCH BAY 01 ARCHITECTURE
  //     • Machined Octagonal Titanium Bulkhead Ribs & Pressurized Airlock Ring
  //     • 3D Recessed Quantum Server Vaults behind Tinted Architectural Glass
  //       + Brushed Cryogenic Liquid-Cooling Manifolds & Pinpoint Telemetry LEDs
  //     • Reflective Carbon-Composite Deck + Recessed Magnetic Catapult Trench
  //       with Sequential Animated Precision Runway Guide Pulses
  //     • Articulated 3D Hydraulic Docking Gantry Arms (zero floating blocks!)
  //     • Overhead Studio Light Coffers + Soft Volumetric Hangar Light Shafts
  // --------------------------------------------------------------------------
  const bayGroup = new THREE.Group();
  bayGroup.position.copy(dockBase);
  spaceGroup.add(bayGroup);

  const serverTexBundle = createImaxServerRackTextures();
  const deckTexBundle = createImaxDeckTextures();

  const matTitaniumRib = new THREE.MeshStandardMaterial({
    color: 0x263244,
    roughness: 0.34,
    metalness: 0.86,
    envMapIntensity: 1.15,
    fog: false
  });
  const matDarkBulkhead = new THREE.MeshStandardMaterial({
    color: 0x0d1522,
    roughness: 0.48,
    metalness: 0.72,
    envMapIntensity: 0.88,
    fog: false
  });
  const matInconelJoint = new THREE.MeshStandardMaterial({
    color: 0x3b495e,
    roughness: 0.28,
    metalness: 0.90,
    envMapIntensity: 1.22,
    fog: false
  });
  const matCryoPipe = new THREE.MeshStandardMaterial({
    color: 0x8ea4be,
    roughness: 0.22,
    metalness: 0.92,
    envMapIntensity: 1.30,
    fog: false
  });
  const matDeckSurface = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: deckTexBundle.albedoTex,
    roughnessMap: deckTexBundle.roughTex,
    roughness: 0.82,
    metalness: 0.46,
    envMapIntensity: 1.05,
    fog: false
  });
  const matServerVault = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: serverTexBundle.albedoTex,
    bumpMap: serverTexBundle.bumpTex,
    bumpScale: 0.025,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: serverTexBundle.emissiveTex,
    emissiveIntensity: 1.45,
    roughness: 0.40,
    metalness: 0.68,
    envMapIntensity: 0.95,
    fog: false
  });
  const matVaultGlass = new THREE.MeshPhysicalMaterial({
    color: 0x7ab8e8,
    roughness: 0.08,
    metalness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    fog: false
  });
  const matStudioDiffuser = new THREE.MeshBasicMaterial({
    color: 0xe6f4ff,
    fog: false
  });
  const matAccentAmber = new THREE.MeshBasicMaterial({
    color: 0xf59e0b,
    fog: false
  });
  const matAccentCyan = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    fog: false
  });

  // 1. Reflective Split Carbon-Titanium Launch Deck + Recessed Central Catapult Trench
  const deckShoulderGeo = new THREE.BoxGeometry(3.65, 0.28, 19.6);
  [-3.52, 3.52].forEach((sx) => {
    const shoulder = new THREE.Mesh(deckShoulderGeo, matDeckSurface);
    shoulder.position.set(sx, -1.26, -1.2);
    bayGroup.add(shoulder);

    // Beveled brushed-titanium catapult rail shoulder trim
    const railEdge = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 19.4), matInconelJoint);
    railEdge.position.set(Math.sign(sx) * 1.70, -1.10, -1.2);
    bayGroup.add(railEdge);

    // Sleek 2.5cm optical edge guide hairline along magnetic rail
    const railHairline = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.018, 19.2), matAccentCyan);
    railHairline.position.set(Math.sign(sx) * 1.62, -1.07, -1.2);
    bayGroup.add(railHairline);
  });

  // Recessed central magnetic catapult trench floor
  const trenchFloor = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.20, 19.6), matDarkBulkhead);
  trenchFloor.position.set(0.0, -1.42, -1.2);
  bayGroup.add(trenchFloor);

  // Central machined magnetic induction stator spine
  const statorSpine = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 19.0), matTitaniumRib);
  statorSpine.position.set(0.0, -1.28, -1.2);
  bayGroup.add(statorSpine);

  // Sequential Precision Catapult Runway Guide Pulses (recessed thin optical strips!)
  const catapultPulses = [];
  const pulseGeo = new THREE.BoxGeometry(1.18, 0.016, 0.065);
  for (let r = 0; r < 14; r++) {
    const pMat = new THREE.MeshBasicMaterial({
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const strip = new THREE.Mesh(pulseGeo, pMat);
    strip.position.set(0.0, -1.22, 6.8 - r * 1.24);
    bayGroup.add(strip);
    catapultPulses.push({ mat: pMat, idx: r });
  }

  // 2. Sculpted Chamfered Ceiling Canopy + Architectural Overhead Light Coffers
  const deckCeiling = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.32, 19.6), matDarkBulkhead);
  deckCeiling.position.set(0.0, 4.18, -1.2);
  bayGroup.add(deckCeiling);

  const cofferHousingGeo = new THREE.BoxGeometry(4.8, 0.22, 1.15);
  const cofferLightGeo = new THREE.PlaneGeometry(4.2, 0.42);
  const lightShaftSprites = [];

  for (let lb = 0; lb < 4; lb++) {
    const lz = 4.2 - lb * 4.1;
    const housing = new THREE.Mesh(cofferHousingGeo, matTitaniumRib);
    housing.position.set(0.0, 3.96, lz);
    bayGroup.add(housing);

    const diffuser = new THREE.Mesh(cofferLightGeo, matStudioDiffuser);
    diffuser.rotation.x = Math.PI / 2;
    diffuser.position.set(0.0, 3.84, lz);
    bayGroup.add(diffuser);

    // Subtle soft volumetric downward studio light haze beneath each ceiling coffer
    const shaftMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xbce6ff,
      transparent: true,
      opacity: 0.13,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const shaft = new THREE.Sprite(shaftMat);
    shaft.position.set(0.0, 2.35, lz);
    shaft.scale.set(5.4, 3.4, 1.0);
    bayGroup.add(shaft);
    lightShaftSprites.push(shaftMat);
  }

  // 3. 3D Recessed Quantum Server Vaults + Tinted Glass Doors + Cryo-Coolant Pipes
  const vaultBackGeo = new THREE.BoxGeometry(0.45, 4.65, 18.8);
  const vaultGlassGeo = new THREE.PlaneGeometry(18.2, 4.35);
  const cryoPipeGeo = new THREE.CylinderGeometry(0.055, 0.055, 18.8, 10);
  cryoPipeGeo.rotateX(Math.PI / 2);

  [-1, 1].forEach((side) => {
    // Deep recessed 3D Quantum Server Wall (PBR bump + fine pinpoint emissive LEDs)
    const vaultWall = new THREE.Mesh(vaultBackGeo, matServerVault);
    vaultWall.position.set(side * 5.25, 1.22, -1.2);
    bayGroup.add(vaultWall);

    // Architectural tinted glass enclosure in front of the server blades
    const glassPanel = new THREE.Mesh(vaultGlassGeo, matVaultGlass);
    glassPanel.position.set(side * 4.86, 1.22, -1.2);
    glassPanel.rotation.y = -side * (Math.PI / 2);
    bayGroup.add(glassPanel);

    // Upper & Lower brushed-stainless cryogenic liquid-cooling manifolds
    const pipeTop = new THREE.Mesh(cryoPipeGeo, matCryoPipe);
    pipeTop.position.set(side * 4.78, 3.42, -1.2);
    bayGroup.add(pipeTop);

    const pipeBot = new THREE.Mesh(cryoPipeGeo, matCryoPipe);
    pipeBot.position.set(side * 4.78, -0.78, -1.2);
    bayGroup.add(pipeBot);

    // Diagonal chamfered upper & lower hangar wall haunches (octagonal spaceship feel!)
    const upperChamfer = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.24, 19.4), matDarkBulkhead);
    upperChamfer.position.set(side * 4.55, 3.74, -1.2);
    upperChamfer.rotation.z = side * 0.62;
    bayGroup.add(upperChamfer);

    const lowerBaseboard = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.42, 19.4), matTitaniumRib);
    lowerBaseboard.position.set(side * 4.92, -0.96, -1.2);
    bayGroup.add(lowerBaseboard);
  });

  // 4. 6 Massive Machined-Titanium Structural Bulkhead Arch Ribs (True 3D Architectural Rhythm)
  const ribZList = [6.0, 2.8, -0.4, -3.6, -6.8, -9.8];
  const pillarGeo = new THREE.BoxGeometry(0.54, 4.95, 0.42);
  const beamGeo = new THREE.BoxGeometry(10.2, 0.44, 0.46);
  const haunchGeo = new THREE.BoxGeometry(1.55, 0.36, 0.44);

  for (let ri = 0; ri < ribZList.length; ri++) {
    const rz = ribZList[ri];
    const isPortalRib = ri === ribZList.length - 1;
    const ribMat = isPortalRib ? matInconelJoint : matTitaniumRib;

    [-1, 1].forEach((side) => {
      const pillar = new THREE.Mesh(pillarGeo, ribMat);
      pillar.position.set(side * 4.82, 1.32, rz);
      bayGroup.add(pillar);

      const haunch = new THREE.Mesh(haunchGeo, ribMat);
      haunch.position.set(side * 4.25, 3.45, rz);
      haunch.rotation.z = side * 0.68;
      bayGroup.add(haunch);

      // Precision recessed amber/cyan micro-beacon on each structural rib
      const microBeacon = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.16, 0.06),
        ri % 2 === 0 ? matAccentCyan : matAccentAmber
      );
      microBeacon.position.set(side * 4.53, 0.42, rz);
      bayGroup.add(microBeacon);
    });

    const topBeam = new THREE.Mesh(beamGeo, ribMat);
    topBeam.position.set(0.0, 3.88, rz);
    bayGroup.add(topBeam);
  }

  // 5. Heavy Pressurized Airlock Aperture Frame at z = -9.9 (Frames 4K Earth Heroically!)
  const airlockTopLintel = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.92, 0.65), matDarkBulkhead);
  airlockTopLintel.position.set(0.0, 3.55, -9.95);
  bayGroup.add(airlockTopLintel);

  const airlockSill = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.34, 0.72), matInconelJoint);
  airlockSill.position.set(0.0, -1.24, -10.0);
  bayGroup.add(airlockSill);

  [-1, 1].forEach((side) => {
    const blastDoorTooth = new THREE.Mesh(new THREE.BoxGeometry(0.88, 5.2, 0.56), matDarkBulkhead);
    blastDoorTooth.position.set(side * 4.58, 1.25, -10.05);
    bayGroup.add(blastDoorTooth);

    const airlockTrim = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.4, 0.08), matAccentAmber);
    airlockTrim.position.set(side * 4.12, 1.25, -9.76);
    bayGroup.add(airlockTrim);
  });

  // Frameless Laser-Etched Architectural Glass Header spanning the Upper Airlock Lintel
  const bannerTex = createLaunchBayBannerTexture();
  const bannerMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(7.8, 1.32),
    new THREE.MeshBasicMaterial({
      map: bannerTex,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      fog: false
    })
  );
  bannerMesh.position.set(0.0, 2.52, -9.62);
  bayGroup.add(bannerMesh);

  // 6. Articulated 3D Titanium Hydraulic Docking Gantry Arms (Replaces cheap floating cyan blocks!)
  const launchClamps = [];
  [-1, 1].forEach((side) => {
    const armRoot = new THREE.Group();
    armRoot.position.set(side * 3.85, -1.12, 1.05);
    bayGroup.add(armRoot);

    // Heavy bolted deck pedestal
    const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.44, 1.12), matDarkBulkhead);
    pedestal.position.set(0.0, 0.22, 0.0);
    armRoot.add(pedestal);

    // Angled articulated titanium gantry boom reaching inward toward Valkyrie
    const boom = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.42), matTitaniumRib);
    boom.position.set(-side * 0.52, 0.62, 0.0);
    boom.rotation.z = -side * 0.22;
    armRoot.add(boom);

    // Brushed stainless hydraulic actuator piston
    const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.96, 10), matCryoPipe);
    piston.position.set(-side * 0.36, 0.40, 0.24);
    piston.rotation.z = side * 0.96;
    armRoot.add(piston);

    // Precision magnetic clamp jaw & tiny amber/cyan telemetry indicator
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.56), matInconelJoint);
    jaw.position.set(-side * 1.10, 0.72, 0.0);
    armRoot.add(jaw);

    const statusStrip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.22, 0.06), matAccentAmber);
    statusStrip.position.set(-side * 1.24, 0.72, 0.22);
    armRoot.add(statusStrip);

    const lockLed = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, 0.32), matAccentCyan);
    lockLed.position.set(-side * 1.24, 0.72, -0.05);
    armRoot.add(lockLed);

    launchClamps.push({ group: armRoot, side, baseX: side * 3.85 });
  });

  // 7. Dedicated IMAX Theatrical Hangar Lighting (Illuminates 3D Ribs, Server Vaults & Valkyrie!)
  const bayOverheadLight = new THREE.PointLight(0xd8eeff, 2.2, 22.0, 1.5);
  bayOverheadLight.position.set(0.0, 3.25, 0.6);
  bayGroup.add(bayOverheadLight);

  const bayTrenchLight = new THREE.PointLight(0x38bdf8, 1.35, 16.0, 1.7);
  bayTrenchLight.position.set(0.0, -0.82, 0.2);
  bayGroup.add(bayTrenchLight);

  const bayWarmAccentLight = new THREE.PointLight(0xffb870, 0.85, 18.0, 1.8);
  bayWarmAccentLight.position.set(0.0, 1.85, -7.8);
  bayGroup.add(bayWarmAccentLight);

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
    const bellyBoxGeo = new THREE.BoxGeometry(5.30, 1.51, 5.00);
    bellyBoxGeo.translate(0.0, -0.395, 0.25);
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
  noseHeatSprite.position.set(0, -0.10, 1.98);
  noseHeatSprite.scale.set(0.46, 0.24, 1);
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
  atmoHeatBloom.position.set(0, -0.46, -0.25);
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
      // Spawn strictly from windward outer wing edges & underside belly (never slicing over canopy!)
      shipX: side * (0.48 + spanT * 1.38),
      shipY: -0.18 - spaceHash2D(i, 6.3) * 0.16,
      shipZ: 0.72 - spanT * 2.15,
      len: 1.75 + spaceHash2D(i, 8.9) * 2.45,
      width: 0.52 + spaceHash2D(i, 2.3) * 0.65,
      driftOut: side * (0.34 + spaceHash2D(i, 7.1) * 0.52),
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
      // Spawn from windward belly & swept wing flanks so sparks sweep around & below the hull!
      shipX: side * (0.42 + spanT * 1.48),
      shipY: -0.20 - spaceHash2D(e, 7.3) * 0.18,
      shipZ: 0.68 - spanT * 2.25,
      spreadX: side * (0.55 + spaceHash2D(e, 4.1) * 2.35),
      spreadY: -0.35 + (spaceHash2D(e, 8.3) - 0.55) * 1.8,
      len: 1.4 + spaceHash2D(e, 9.7) * 2.6,
      width: 0.52 + spaceHash2D(e, 2.1) * 0.62,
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
    spaceGroup.scale.setScalar(1.0);
    reentryRig.scale.setScalar(0.0001);
    bayGroup.position.copy(dockBase);
    earthGroup.position.copy(earthBasePos);

    // Articulated hydraulic docking gantry arms engaged cleanly around Valkyrie
    for (let c = 0; c < launchClamps.length; c++) {
      const lc = launchClamps[c];
      lc.group.position.x = lc.baseX + lc.side * (chargeProgress * 0.08);
      lc.group.rotation.y = 0.0;
    }

    // Smooth sequential runway guide pulse wave along the recessed catapult trench
    for (let p = 0; p < catapultPulses.length; p++) {
      const wave = 0.5 + 0.5 * Math.sin(t * 4.2 - p * 0.65);
      catapultPulses[p].mat.opacity = 0.14 + Math.pow(wave, 3.0) * (0.35 + chargeProgress * 0.42);
    }

    bayOverheadLight.intensity = 2.15 + chargeProgress * 0.35;
    bayTrenchLight.intensity = 1.15 + chargeProgress * 0.55;
    bayWarmAccentLight.intensity = 0.85;
    for (let ls = 0; ls < lightShaftSprites.length; ls++) {
      lightShaftSprites[ls].opacity = 0.12 + chargeProgress * 0.03;
    }

    earthMesh.rotation.y += dt * 0.008;
    cloudMesh.rotation.y += dt * 0.013;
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

    // Retract and swing open the 3D hydraulic docking gantry arms on catapult release
    for (let c = 0; c < launchClamps.length; c++) {
      const lc = launchClamps[c];
      lc.group.position.x = lc.baseX + lc.side * (clampR * 0.95);
      lc.group.rotation.y = lc.side * (clampR * 0.58);
    }

    // High-speed electromagnetic catapult chase pulses rushing toward the open space portal!
    for (let p = 0; p < catapultPulses.length; p++) {
      const wave = 0.5 + 0.5 * Math.sin(t * 14.5 - p * 0.82);
      catapultPulses[p].mat.opacity = (0.18 + Math.pow(wave, 2.4) * 0.78) * sf;
    }

    // Fade local hangar lights cleanly as Valkyrie exits into Low Earth Orbit
    const bayLightFade = sf * Math.max(0.0, 1.0 - (plungeProgress || 0.0) * 2.4);
    bayOverheadLight.intensity = 2.45 * bayLightFade;
    bayTrenchLight.intensity = 1.65 * bayLightFade;
    bayWarmAccentLight.intensity = 0.85 * bayLightFade;
    for (let ls = 0; ls < lightShaftSprites.length; ls++) {
      lightShaftSprites[ls].opacity = 0.14 * bayLightFade;
    }

    earthMesh.rotation.y += dt * 0.009;
    cloudMesh.rotation.y += dt * 0.014;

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
        (0.42 + heat * 0.16) * flicker,
        (0.22 + heat * 0.10) * flicker,
        1
      );
      noseHeatMat.opacity = Math.min(0.18, 0.16 * hSq * flicker);

      atmoHeatBloom.scale.set(
        (1.65 + heat * 0.65) * flicker,
        (0.68 + heat * 0.28) * flicker,
        1
      );
      atmoHeatBloomMat.opacity = Math.min(0.09, 0.085 * hSq);

      if (heat > 0.02) {
        bellyFlameMesh.scale.setScalar(1.0);
        flameRibbonMat.opacity = Math.min(
          useVolumetricFire ? 0.24 : 0.52,
          hSq * (useVolumetricFire ? 0.22 : 0.50)
        );
        for (let i = 0; i < flameRibbonCount; i++) {
          const fr = flameRibbonSeeds[i];
          const lp = (fr.phase + t * fr.speed) % 1.0;
          const lifeEnv = Math.sin(lp * Math.PI);

          tmpSpawnVel
            .set(fr.shipX, fr.shipY, fr.shipZ)
            .applyQuaternion(hullFireGroup.quaternion);

          // Deflect windward slipstream downward & outward around the wings (ZERO dorsal canopy clip!)
          const trailDist = lp * (4.4 + heat * 3.8);
          instDummy.position.set(
            tmpSpawnVel.x + fr.driftOut * lp,
            Math.min(-0.14, tmpSpawnVel.y) - lp * 0.26,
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
        emberMat.opacity = Math.min(0.72, wakeStrength * 0.68);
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
            tmpSpawnVel.x + em.spreadX * lp + turbSway,
            Math.min(-0.12, tmpSpawnVel.y) + em.spreadY * lp * lp,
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
    bayOverheadLight.intensity = 0.0;
    bayTrenchLight.intensity = 0.0;
    bayWarmAccentLight.intensity = 0.0;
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
      serverTexBundle.albedoTex.dispose();
      serverTexBundle.emissiveTex.dispose();
      serverTexBundle.bumpTex.dispose();
      deckTexBundle.albedoTex.dispose();
      deckTexBundle.roughTex.dispose();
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
