/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/everestWorld.js (Module 7 of 10 — Mount Everest Real-DEM
 *           Google Earth Level-B Multi-Patch LOD World & Himalayan Atmosphere)
 * Build   : BUILD 10:30 (100% Complete — Zero-Blur Prologue & Z15/DEM Fix)
 * Purpose : Renders Mount Everest (8,848.86m), Rongbuk Glacier & North Col at
 *           true Google Earth 3D fidelity using:
 *             • Immediate Pearl-Gate & Unpaused Hydration of ESRI Satellite
 *               (z13 Outer + z14 -> z15 Hero Corridor — NEVER overwrites with
 *               blurry z12!) & AWS Terrarium DEM + Sobel High-Pass Normals
 *             • Solid Depth-Occluded Hero Corridor Patch (depthWrite: true +
 *               expanded wzMax = +134) eliminating vertical transparency seams
 *               behind the 1989 Paper Airplane
 *             • Smooth Gaussian Glacial-Pass Corridor Carving (100% eliminates
 *               flat-top plateau truncation while guaranteeing flight clearance)
 *             • Feathered Exponential Spindrift Blizzard Mist (zero oval blobs!)
 *             • Seamless Twilight-to-Cosmic-Navy Sky Fade before Diamond Heart
 *           100% WebGPU & Mobile safe (scale(0.0001) tuck, zero .visible churn).
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  positionLocal,
  vec3,
  float,
  mix,
  dot,
  normalize,
  smoothstep,
  clamp,
  pow,
  max
} from 'three/tsl';
import { IMAX_QUOTES, QUALITY_PROFILES } from '../config.js';

// ============================================================================
// 1. REAL GEOGRAPHIC ANCHOR, DUAL-TIER LOD RECTANGLES & MASTER SUN VECTOR
//    Camera flies North (+Z) -> South (-Z) up Rongbuk Glacier to Everest Summit:
//      • +Z = Geographic North | -Z = Geographic South
//      • +X = Geographic West  | -X = Geographic East
//      • MASTER_SUN_VEC (+0.76, +0.27, -0.34) = Low West-Southwest Alpenglow Sun
// ============================================================================
const EVEREST_LAT = 27.9881;
const EVEREST_LON = 86.9250;
const COS_EVEREST_LAT = Math.cos((EVEREST_LAT * Math.PI) / 180.0);
const METERS_PER_DEG_LAT = 111320.0;
const METERS_PER_DEG_LON = METERS_PER_DEG_LAT * COS_EVEREST_LAT;

const WORLD_METERS_PER_UNIT = 56.0;
const EVEREST_SUMMIT_WX = -1.2;
const EVEREST_SUMMIT_WZ = -78.0;

// Unified Master Sun Vector (identical to renderer.js, droneAero.js & spaceDataCenter.js)
const MASTER_SUN_VEC = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

// Tier 1 Outer Massif (~24.64 km × 24.64 km panoramic Himalayan theater)
const OUTER_CENTER_X = 0.0;
const OUTER_CENTER_Z = -4.0;
const OUTER_WIDTH = 440.0;
const OUTER_DEPTH = 440.0;

const OUTER_RECT = Object.freeze({
  centerX: OUTER_CENTER_X,
  centerZ: OUTER_CENTER_Z,
  width: OUTER_WIDTH,
  depth: OUTER_DEPTH,
  wxMin: OUTER_CENTER_X - OUTER_WIDTH * 0.5,
  wxMax: OUTER_CENTER_X + OUTER_WIDTH * 0.5,
  wzMin: OUTER_CENTER_Z - OUTER_DEPTH * 0.5,
  wzMax: OUTER_CENTER_Z + OUTER_DEPTH * 0.5
});

// Tier 2 Level-B Dedicated Hero Corridor LOD Patch (~8.5 km × 13.9 km)
// Extended northward to wzMax = +134.0 so the ENTIRE 1989 Paper Airplane Prologue
// & Valkyrie's atmospheric descent stay deep inside razor-sharp z14/z15 terrain!
const HERO_CENTER_X = -1.0;
const HERO_CENTER_Z = 10.0;
const HERO_WIDTH = 152.0;
const HERO_DEPTH = 248.0;

const HERO_RECT = Object.freeze({
  centerX: HERO_CENTER_X,
  centerZ: HERO_CENTER_Z,
  width: HERO_WIDTH,
  depth: HERO_DEPTH,
  wxMin: HERO_CENTER_X - HERO_WIDTH * 0.5,
  wxMax: HERO_CENTER_X + HERO_WIDTH * 0.5,
  wzMin: HERO_CENTER_Z - HERO_DEPTH * 0.5,
  wzMax: HERO_CENTER_Z + HERO_DEPTH * 0.5
});

// ============================================================================
// 2. GEOGRAPHIC PROJECTION, DETERMINISTIC NOISE & ASYNC COOPERATIVE HELPERS
// ============================================================================
function worldToLatLon(wx, wz) {
  const dNorthM = (wz - EVEREST_SUMMIT_WZ) * WORLD_METERS_PER_UNIT;
  const dEastM = -(wx - EVEREST_SUMMIT_WX) * WORLD_METERS_PER_UNIT;
  return {
    lat: EVEREST_LAT + dNorthM / METERS_PER_DEG_LAT,
    lon: EVEREST_LON + dEastM / METERS_PER_DEG_LON
  };
}

function latLonToWorld(lat, lon) {
  const dNorthM = (lat - EVEREST_LAT) * METERS_PER_DEG_LAT;
  const dEastM = (lon - EVEREST_LON) * METERS_PER_DEG_LON;
  return {
    wx: EVEREST_SUMMIT_WX - dEastM / WORLD_METERS_PER_UNIT,
    wz: EVEREST_SUMMIT_WZ + dNorthM / WORLD_METERS_PER_UNIT
  };
}

function lonToTileX(lon, zoom) {
  return ((lon + 180.0) / 360.0) * Math.pow(2, zoom);
}

function latToTileY(lat, zoom) {
  const rad = (lat * Math.PI) / 180.0;
  return (
    ((1.0 - Math.log(Math.tan(rad) + 1.0 / Math.cos(rad)) / Math.PI) / 2.0) *
    Math.pow(2, zoom)
  );
}

function tileXToLon(tx, zoom) {
  return (tx / Math.pow(2, zoom)) * 360.0 - 180.0;
}

function tileYToLat(ty, zoom) {
  const n = Math.PI - (2.0 * Math.PI * ty) / Math.pow(2, zoom);
  return (180.0 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
}

function hash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function cpuNoise(x, y) {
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

function cpuFbm(xIn, yIn, octaves = 4) {
  let x = xIn;
  let y = yIn;
  let v = 0.0;
  let amp = 0.52;
  for (let i = 0; i < octaves; i++) {
    v += cpuNoise(x, y) * amp;
    const nx = x * 1.93 - y * 0.68 + 3.7;
    const ny = x * 0.68 + y * 1.93 + 5.9;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return v;
}

function yieldToMainThread() {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

function loadCorsImage(url, timeoutMs = 14000) {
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

async function runBatchedSettled(taskFactories, concurrency = 10, isDisposedFn = null) {
  const results = new Array(taskFactories.length);
  let cursor = 0;

  async function worker() {
    while (cursor < taskFactories.length) {
      if (isDisposedFn && isDisposedFn()) return;
      const idx = cursor++;
      try {
        const value = await taskFactories[idx]();
        results[idx] = { status: 'fulfilled', value };
      } catch (reason) {
        results[idx] = { status: 'rejected', reason };
      }
    }
  }

  const count = Math.min(concurrency, taskFactories.length);
  const workers = [];
  for (let w = 0; w < count; w++) workers.push(worker());
  await Promise.all(workers);
  return results;
}

// ============================================================================
// 3. PROCEDURAL FALLBACK ELEVATION & NATURAL GAUSSIAN GLACIAL-PASS CLEARANCE
//    (ZERO flat tabletop plateau truncation — sharp Himalayan arête peaks!)
// ============================================================================
function evalFallbackEverestMeters(wx, wz) {
  const dxSum = wx - EVEREST_SUMMIT_WX;
  const dzSum = wz - EVEREST_SUMMIT_WZ;
  const dSum = Math.hypot(dxSum * 0.92, dzSum * 0.96);

  const summitPyramid = 3720.0 * Math.exp(-Math.pow(dSum / 35.0, 1.34));

  const dChang = Math.hypot((wx - 24.0) * 0.95, (wz + 32.0) * 0.95);
  const changtse = 2320.0 * Math.exp(-Math.pow(dChang / 30.0, 1.40));

  const dEast = Math.hypot((wx + 40.0) * 0.85, (wz + 10.0) * 0.78);
  const eastMassif = 2180.0 * Math.exp(-Math.pow(dEast / 42.0, 1.42));

  const dWest = Math.hypot((wx - 50.0) * 0.82, (wz - 32.0) * 0.75);
  const westMassif = 2040.0 * Math.exp(-Math.pow(dWest / 46.0, 1.42));

  const valleyHalfW = 13.5 + Math.max(0.0, (wz + 22.0) * 0.13);
  const valleyMask =
    Math.exp(-Math.pow((wx + Math.sin(wz * 0.032) * 3.0) / valleyHalfW, 2.0)) *
    Math.max(0.0, Math.min(1.0, (wz + 42.0) / 50.0));

  const n1 = 1.0 - Math.abs(cpuFbm(wx * 0.020 + 2.3, wz * 0.020 - 1.7, 4) * 2.0 - 1.0);
  const n2 = 1.0 - Math.abs(cpuFbm(wx * 0.056 - 4.1, wz * 0.056 + 3.2, 3) * 2.0 - 1.0);
  const n3 = 1.0 - Math.abs(cpuNoise(wx * 0.12 + 1.4, wz * 0.12 - 2.8) * 2.0 - 1.0);
  const ridgeDetail =
    Math.pow(Math.max(0.0, n1), 1.55) * 960.0 +
    Math.pow(Math.max(0.0, n2), 1.35) * 290.0 +
    n3 * 95.0;

  const baseElev =
    5080.0 +
    summitPyramid +
    changtse +
    eastMassif +
    westMassif +
    ridgeDetail -
    valleyMask * 1020.0;

  return Math.max(4600.0, Math.min(8850.0, baseElev));
}

function applyNaturalGlacialCorridorClearance(wy, wx, wz) {
  if (wz > 124.0 || wz < -118.0) return wy;

  let railX = 0.0;
  let railY = 26.0;
  if (wz >= 44.0) {
    const k = Math.max(0.0, Math.min(1.0, (92.0 - wz) / 48.0));
    railX = 1.2 * (1.0 - k) - 0.6 * k;
    railY = 18.2 + k * 11.0;
  } else if (wz >= -22.0) {
    const k = Math.max(0.0, Math.min(1.0, (44.0 - wz) / 66.0));
    railX = -0.6 * (1.0 - k) - 1.8 * k;
    railY = 29.2 + k * 7.0;
  } else if (wz >= -74.0) {
    const k = Math.max(0.0, Math.min(1.0, (-22.0 - wz) / 52.0));
    railX = -1.8 * (1.0 - k) - 1.0 * k;
    railY = 36.2 + k * 3.0;
  } else {
    const k = Math.max(0.0, Math.min(1.0, (-74.0 - wz) / 34.0));
    railX = -1.0 * (1.0 - k);
    railY = 39.2 - k * 12.0;
  }

  const latDist = Math.abs(wx - railX);
  const sigma = wz < -48.0 ? 5.2 : 6.8;
  if (latDist > sigma * 3.4) return wy;

  const wLat = Math.exp(-Math.pow(latDist / sigma, 2.0));
  const wNorth = wz > 96.0 ? Math.max(0.0, Math.min(1.0, (124.0 - wz) / 28.0)) : 1.0;
  const wSouth = wz < -98.0 ? Math.max(0.0, Math.min(1.0, (wz + 118.0) / 20.0)) : 1.0;
  const wCorridor = wLat * wNorth * wSouth;

  const saddleRelief = (cpuNoise(wx * 0.16 + 1.1, wz * 0.16 - 2.3) - 0.5) * 1.15;
  const clearance = wz < -62.0 ? 2.5 : 3.9;
  const passCeiling = railY - clearance + saddleRelief;

  const softness = 4.2;
  const diff = wy - passCeiling;
  if (diff <= -softness * 2.5) return wy;

  const smoothCapped =
    diff > 18.0
      ? passCeiling
      : passCeiling - softness * Math.log(1.0 + Math.exp(-diff / softness));

  return wy * (1.0 - wCorridor) + smoothCapped * wCorridor;
}

function metersToWorldY(elevMeters, wx, wz) {
  const clampedM = Math.max(4400.0, Math.min(9000.0, elevMeters));
  const norm = (clampedM - 4750.0) / (8850.0 - 4750.0);

  const areteT = Math.max(0.0, (clampedM - 5800.0) / 3050.0);
  const areteBoost = Math.pow(areteT, 1.66) * 9.6;

  let wy = -20.0 + norm * 46.2 + areteBoost;
  wy = applyNaturalGlacialCorridorClearance(wy, wx, wz);

  if (wz < -102.0) {
    const backT = Math.max(0.0, Math.min(1.0, (-102.0 - wz) / 48.0));
    const backEase = backT * backT * (3.0 - 2.0 * backT);
    wy = wy * (1.0 - backEase) + -26.0 * backEase;
  }

  const edgeD = Math.max(
    Math.abs(wx - OUTER_CENTER_X) / (OUTER_WIDTH * 0.5),
    Math.abs(wz - OUTER_CENTER_Z) / (OUTER_DEPTH * 0.5)
  );
  if (edgeD > 0.86) {
    const et = Math.max(0.0, Math.min(1.0, (edgeD - 0.86) / 0.14));
    wy -= et * et * 14.0;
  }

  return wy;
}

// ============================================================================
// 4. REAL AWS TERRARIUM DEM LOADER & ESRI SATELLITE TILE STREAMER
// ============================================================================
async function loadAwsTerrariumDem(zoom, targetRect, isDisposedFn) {
  const cSW = worldToLatLon(targetRect.wxMax, targetRect.wzMin);
  const cNE = worldToLatLon(targetRect.wxMin, targetRect.wzMax);

  const txMin = Math.floor(lonToTileX(Math.min(cSW.lon, cNE.lon), zoom));
  const txMax = Math.floor(lonToTileX(Math.max(cSW.lon, cNE.lon), zoom));
  const tyMin = Math.floor(latToTileY(Math.max(cSW.lat, cNE.lat), zoom));
  const tyMax = Math.floor(latToTileY(Math.min(cSW.lat, cNE.lat), zoom));

  const tilesX = Math.max(1, txMax - txMin + 1);
  const tilesY = Math.max(1, tyMax - tyMin + 1);
  const tilePx = 256;

  const taskFactories = [];
  for (let ty = tyMin; ty <= tyMax; ty++) {
    for (let tx = txMin; tx <= txMax; tx++) {
      const tX = tx;
      const tY = ty;
      const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zoom}/${tX}/${tY}.png`;
      taskFactories.push(() =>
        loadCorsImage(url, 14000).then((img) => ({ tx: tX, ty: tY, img }))
      );
    }
  }

  const results = await runBatchedSettled(taskFactories, 6, isDisposedFn);
  if (isDisposedFn && isDisposedFn()) return null;

  const fullW = tilesX * tilePx;
  const fullH = tilesY * tilePx;
  const cv = document.createElement('canvas');
  cv.width = fullW;
  cv.height = fullH;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  let loadedCount = 0;

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (!r || r.status !== 'fulfilled' || !r.value) continue;
    const { tx, ty, img } = r.value;
    ctx.drawImage(img, (tx - txMin) * tilePx, (ty - tyMin) * tilePx, tilePx, tilePx);
    loadedCount++;
  }

  if (loadedCount === 0) return null;

  const pixels = ctx.getImageData(0, 0, fullW, fullH).data;
  const elevGrid = new Float32Array(fullW * fullH);
  for (let p = 0; p < elevGrid.length; p++) {
    const o = p * 4;
    const m = pixels[o] * 256.0 + pixels[o + 1] + pixels[o + 2] / 256.0 - 32768.0;
    elevGrid[p] = Number.isFinite(m) && m > 1000.0 && m < 9200.0 ? m : 5400.0;
  }

  const sampleMeters = (wx, wz) => {
    const ll = worldToLatLon(wx, wz);
    const fx = (lonToTileX(ll.lon, zoom) - txMin) * tilePx - 0.5;
    const fy = (latToTileY(ll.lat, zoom) - tyMin) * tilePx - 0.5;

    const x0 = Math.max(0, Math.min(fullW - 1, Math.floor(fx)));
    const y0 = Math.max(0, Math.min(fullH - 1, Math.floor(fy)));
    const x1 = Math.min(fullW - 1, x0 + 1);
    const y1 = Math.min(fullH - 1, y0 + 1);
    const tx = Math.max(0.0, Math.min(1.0, fx - x0));
    const ty = Math.max(0.0, Math.min(1.0, fy - y0));

    const v00 = elevGrid[y0 * fullW + x0];
    const v10 = elevGrid[y0 * fullW + x1];
    const v01 = elevGrid[y1 * fullW + x0];
    const v11 = elevGrid[y1 * fullW + x1];

    const top = v00 + (v10 - v00) * tx;
    const bot = v01 + (v11 - v01) * tx;
    return top + (bot - top) * ty;
  };

  return { zoom, sampleMeters, loadedCount };
}

async function streamEsriSatelliteIntoCanvas(
  canvas,
  texture,
  zoom,
  isDisposedFn,
  focusRect,
  canvasRect,
  isOuterPass = false
) {
  const cSW = worldToLatLon(focusRect.wxMax, focusRect.wzMin);
  const cNE = worldToLatLon(focusRect.wxMin, focusRect.wzMax);

  const txMin = Math.floor(lonToTileX(Math.min(cSW.lon, cNE.lon), zoom));
  const txMax = Math.floor(lonToTileX(Math.max(cSW.lon, cNE.lon), zoom));
  const tyMin = Math.floor(latToTileY(Math.max(cSW.lat, cNE.lat), zoom));
  const tyMax = Math.floor(latToTileY(Math.min(cSW.lat, cNE.lat), zoom));

  const taskFactories = [];
  for (let ty = tyMin; ty <= tyMax; ty++) {
    for (let tx = txMin; tx <= txMax; tx++) {
      const tX = tx;
      const tY = ty;
      const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${tY}/${tX}`;
      taskFactories.push(() =>
        loadCorsImage(url, 14000).then((img) => ({ tx: tX, ty: tY, img }))
      );
    }
  }

  const results = await runBatchedSettled(taskFactories, 10, isDisposedFn);
  if (isDisposedFn && isDisposedFn()) return 0;

  const cw = canvas.width;
  const ch = canvas.height;
  const ctx = canvas.getContext('2d');
  let loaded = 0;

  // Omit Canvas2D ctx.filter to prevent macOS/PC software rasterizer stalls on 2K canvases
  ctx.save();

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (!r || r.status !== 'fulfilled' || !r.value) continue;

    const { tx, ty, img } = r.value;
    const lonWest = tileXToLon(tx, zoom);
    const lonEast = tileXToLon(tx + 1, zoom);
    const latNorth = tileYToLat(ty, zoom);
    const latSouth = tileYToLat(ty + 1, zoom);

    const pEastSouth = latLonToWorld(latSouth, lonEast);
    const pWestNorth = latLonToWorld(latNorth, lonWest);

    const pxLeft = ((pEastSouth.wx - canvasRect.wxMin) / canvasRect.width) * cw;
    const pxRight = ((pWestNorth.wx - canvasRect.wxMin) / canvasRect.width) * cw;
    const pyTop = ((pEastSouth.wz - canvasRect.wzMin) / canvasRect.depth) * ch;
    const pyBottom = ((pWestNorth.wz - canvasRect.wzMin) / canvasRect.depth) * ch;

    const pw = pxRight - pxLeft;
    const ph = pyBottom - pyTop;
    if (pw <= 0.1 || ph <= 0.1) continue;

    ctx.save();
    ctx.translate(pxLeft + pw * 0.5, pyTop + ph * 0.5);
    ctx.rotate(Math.PI);
    ctx.drawImage(img, -pw * 0.5 - 0.6, -ph * 0.5 - 0.6, pw + 1.2, ph + 1.2);
    ctx.restore();
    loaded++;
  }

  ctx.restore();

  if (loaded > 0) {
    texture.needsUpdate = true;
  }
  return loaded;
}

// ============================================================================
// 5. PRE-ALLOCATED CANVAS TEXTURES, SOBEL DEM NORMAL MAP & GEOMETRY BUILDERS
// ============================================================================
function createInitialSatelliteCanvas(size = 2048, targetRect = OUTER_RECT) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');

  const lowSize = 512;
  const tmp = document.createElement('canvas');
  tmp.width = lowSize;
  tmp.height = lowSize;
  const tctx = tmp.getContext('2d');
  const img = tctx.createImageData(lowSize, lowSize);
  const d = img.data;

  const eps = 1.4;
  for (let py = 0; py < lowSize; py++) {
    const wz = targetRect.wzMin + (py / (lowSize - 1)) * targetRect.depth;
    for (let px = 0; px < lowSize; px++) {
      const wx = targetRect.wxMin + (px / (lowSize - 1)) * targetRect.width;
      const m = evalFallbackEverestMeters(wx, wz);
      const mX = evalFallbackEverestMeters(wx + eps, wz);
      const mZ = evalFallbackEverestMeters(wx, wz + eps);
      const slope = Math.min(1.0, Math.hypot(mX - m, mZ - m) / 105.0);

      const nMacro = cpuFbm(wx * 0.08 + 2.4, wz * 0.08 - 1.9, 3);
      const nFine = cpuFbm(wx * 0.24 + 5.1, wz * 0.24 - 3.7, 3);
      const strata = Math.sin(m * 0.045 + nMacro * 6.0) * 0.5 + 0.5;

      const snowLine = 5680.0 + (nMacro - 0.5) * 560.0 + slope * 1350.0;
      const snowT = Math.max(0.0, Math.min(1.0, (m - snowLine) / 680.0));
      const moraineT = Math.max(0.0, Math.min(1.0, (5420.0 - m) / 480.0)) * (1.0 - slope * 0.7);

      const rockR = 52 + strata * 26 + nFine * 36;
      const rockG = 58 + strata * 24 + nFine * 36;
      const rockB = 70 + strata * 22 + nFine * 38;

      const morR = 98 + nFine * 42;
      const morG = 94 + nFine * 38;
      const morB = 92 + nFine * 34;

      const baseR = rockR * (1.0 - moraineT) + morR * moraineT;
      const baseG = rockG * (1.0 - moraineT) + morG * moraineT;
      const baseB = rockB * (1.0 - moraineT) + morB * moraineT;

      const snowR = 214 + nFine * 36;
      const snowG = 226 + nFine * 26;
      const snowB = 242 + nFine * 12;

      const idx = (py * lowSize + px) * 4;
      d[idx] = Math.round(baseR * (1.0 - snowT) + snowR * snowT);
      d[idx + 1] = Math.round(baseG * (1.0 - snowT) + snowG * snowT);
      d[idx + 2] = Math.round(baseB * (1.0 - snowT) + snowB * snowT);
      d[idx + 3] = 255;
    }
  }

  tctx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tmp, 0, 0, size, size);

  const texture = new THREE.CanvasTexture(cv);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 16;
  texture.needsUpdate = true;

  return { canvas: cv, texture };
}

function createPreallocatedDemNormalCanvas(size = 1024) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');

  const lo = 256;
  const tmp = document.createElement('canvas');
  tmp.width = lo;
  tmp.height = lo;
  const tctx = tmp.getContext('2d');
  const img = tctx.createImageData(lo, lo);
  const d = img.data;

  for (let py = 0; py < lo; py++) {
    for (let px = 0; px < lo; px++) {
      const u = px * 0.14;
      const v = py * 0.14;
      const h0 = cpuFbm(u, v, 3);
      const hx = cpuFbm(u + 0.18, v, 3);
      const hy = cpuFbm(u, v + 0.18, 3);
      const nx = -(hx - h0) * 1.45;
      const ny = (hy - h0) * 1.45;
      const nz = 1.0;
      const inv = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);
      const idx = (py * lo + px) * 4;
      d[idx] = Math.round((nx * inv * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((ny * inv * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((nz * inv * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }
  tctx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tmp, 0, 0, size, size);

  const texture = new THREE.CanvasTexture(cv);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  return { canvas: cv, texture };
}

function createCorridorFeatherAlphaTexture() {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const smoothEdge = (t) => {
    const c = Math.max(0.0, Math.min(1.0, t));
    return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
  };

  for (let py = 0; py < size; py++) {
    const v = py / (size - 1);
    const edgeV = Math.min(smoothEdge(v / 0.08), smoothEdge((1.0 - v) / 0.08));
    for (let px = 0; px < size; px++) {
      const u = px / (size - 1);
      const edgeU = Math.min(smoothEdge(u / 0.08), smoothEdge((1.0 - u) / 0.08));
      const a = Math.round(edgeU * edgeV * 255);
      const idx = (py * size + px) * 4;
      d[idx] = a;
      d[idx + 1] = a;
      d[idx + 2] = a;
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

async function bakeHighPassDemNormalMapAsync(
  canvas,
  texture,
  targetRect,
  sampleMetersFn,
  isDisposedFn,
  strength = 0.85,
  pauseCheckFn = null
) {
  const size = canvas.width;
  const hGrid = new Float32Array(size * size);
  const wxLeft = targetRect.wxMin;
  const wzTop = targetRect.wzMin;
  const rectW = targetRect.width;
  const rectD = targetRect.depth;
  const stepWx = rectW / (size - 1);
  const stepWz = rectD / (size - 1);

  let sliceStart = performance.now();
  for (let py = 0; py < size; py++) {
    if (py > 0 && performance.now() - sliceStart >= 4.0) {
      if (pauseCheckFn) await pauseCheckFn();
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
      sliceStart = performance.now();
    }
    const wz = wzTop + (py / (size - 1)) * rectD;
    const rowOff = py * size;
    for (let px = 0; px < size; px++) {
      const wx = wxLeft + (px / (size - 1)) * rectW;
      hGrid[rowOff + px] = metersToWorldY(sampleMetersFn(wx, wz), wx, wz);
    }
  }

  if (isDisposedFn && isDisposedFn()) return;

  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const macroR = size >= 1024 ? 6 : 4;
  const fineR = 1;

  sliceStart = performance.now();
  for (let py = 0; py < size; py++) {
    if (py > 0 && performance.now() - sliceStart >= 4.0) {
      if (pauseCheckFn) await pauseCheckFn();
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
      sliceStart = performance.now();
    }
    const ym = Math.max(0, py - fineR);
    const yp = Math.min(size - 1, py + fineR);
    const yMb = Math.max(0, py - macroR);
    const yPb = Math.min(size - 1, py + macroR);
    const wz = wzTop + (py / (size - 1)) * rectD;
    const rowOff = py * size;
    const rowM = ym * size;
    const rowP = yp * size;

    for (let px = 0; px < size; px++) {
      const xm = Math.max(0, px - fineR);
      const xp = Math.min(size - 1, px + fineR);
      const xMb = Math.max(0, px - macroR);
      const xPb = Math.min(size - 1, px + macroR);
      const wx = wxLeft + (px / (size - 1)) * rectW;

      const gxSobel =
        (hGrid[rowM + xp] + 2.0 * hGrid[rowOff + xp] + hGrid[rowP + xp]) -
        (hGrid[rowM + xm] + 2.0 * hGrid[rowOff + xm] + hGrid[rowP + xm]);
      const gzSobel =
        (hGrid[rowP + xm] + 2.0 * hGrid[rowP + px] + hGrid[rowP + xp]) -
        (hGrid[rowM + xm] + 2.0 * hGrid[rowM + px] + hGrid[rowM + xp]);

      const fineDx = gxSobel / (8.0 * fineR * stepWx || 1.0);
      const fineDz = gzSobel / (8.0 * fineR * stepWz || 1.0);

      const macroDx = (hGrid[rowOff + xPb] - hGrid[rowOff + xMb]) / ((xPb - xMb) * stepWx || 1.0);
      const macroDz = (hGrid[yPb * size + px] - hGrid[yMb * size + px]) / ((yPb - yMb) * stepWz || 1.0);

      let slopeX = (fineDx - macroDx * 0.80) * strength;
      let slopeZ = (fineDz - macroDz * 0.80) * strength;

      const g0 = cpuNoise(wx * 1.15, wz * 1.15) * 0.65 + cpuNoise(wx * 2.8, wz * 2.8) * 0.35;
      const gx = cpuNoise(wx * 1.15 + 0.22, wz * 1.15) * 0.65 + cpuNoise(wx * 2.8 + 0.55, wz * 2.8) * 0.35;
      const gz = cpuNoise(wx * 1.15, wz * 1.15 + 0.22) * 0.65 + cpuNoise(wx * 2.8, wz * 2.8 + 0.55) * 0.35;
      slopeX += (gx - g0) * 0.34;
      slopeZ += (gz - g0) * 0.34;

      const nx = -slopeX;
      const ny = slopeZ;
      const nz = 1.0;
      const invLen = 1.0 / Math.sqrt(nx * nx + ny * ny + nz * nz);

      const idx = (rowOff + px) * 4;
      d[idx] = Math.round((nx * invLen * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((ny * invLen * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((nz * invLen * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  texture.needsUpdate = true;
}

function warpCoord(t, focus = 0.5, amount = 0.22) {
  const s = t - focus;
  return Math.max(0.0, Math.min(1.0, t - amount * Math.sin(s * Math.PI * 2.0) * 0.16));
}

function createPreallocatedTerrainGeometry(segX, segZ, targetRect, useFocusWarp = true) {
  const cols = segX + 1;
  const rows = segZ + 1;
  const vertCount = cols * rows;

  const positions = new Float32Array(vertCount * 3);
  const uvs = new Float32Array(vertCount * 2);
  const colors = new Float32Array(vertCount * 3);
  const indices = [];

  const wxLeft = targetRect.wxMin;
  const wzTop = targetRect.wzMin;

  for (let iz = 0; iz < rows; iz++) {
    const tz = iz / segZ;
    const wzNorm = useFocusWarp ? warpCoord(tz, 0.48, 0.16) : tz;
    const wz = wzTop + wzNorm * targetRect.depth;

    for (let ix = 0; ix < cols; ix++) {
      const tx = ix / segX;
      const wxNorm = useFocusWarp ? warpCoord(tx, 0.5, 0.22) : tx;
      const wx = wxLeft + wxNorm * targetRect.width;

      const idx = iz * cols + ix;
      positions[idx * 3] = wx - targetRect.centerX;
      positions[idx * 3 + 1] = 0.0;
      positions[idx * 3 + 2] = wz - targetRect.centerZ;

      uvs[idx * 2] = wxNorm;
      uvs[idx * 2 + 1] = 1.0 - wzNorm;

      colors[idx * 3] = 0.94;
      colors[idx * 3 + 1] = 0.96;
      colors[idx * 3 + 2] = 1.0;
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const p00 = iz * cols + ix;
      const p10 = iz * cols + (ix + 1);
      const p01 = (iz + 1) * cols + ix;
      const p11 = (iz + 1) * cols + (ix + 1);
      indices.push(p00, p01, p11, p00, p11, p10);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geo.setIndex(indices);
  return geo;
}

function bakeEverestTerrainFastFrame0(geo, targetRect, sampleMetersFn) {
  const posAttr = geo.attributes.position;
  const colAttr = geo.attributes.color;
  const count = posAttr.count;
  const cx = targetRect.centerX;
  const cz = targetRect.centerZ;

  for (let i = 0; i < count; i++) {
    const wx = posAttr.getX(i) + cx;
    const wz = posAttr.getZ(i) + cz;
    const elevM = sampleMetersFn(wx, wz);
    const wy = metersToWorldY(elevM, wx, wz);
    posAttr.setY(i, wy);
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  const normAttr = geo.attributes.normal;
  const sunX = MASTER_SUN_VEC.x;
  const sunY = MASTER_SUN_VEC.y;
  const sunZ = MASTER_SUN_VEC.z;

  for (let i = 0; i < count; i++) {
    const wy = posAttr.getY(i);
    const ndl = Math.max(
      0.0,
      normAttr.getX(i) * sunX + normAttr.getY(i) * sunY + normAttr.getZ(i) * sunZ
    );
    const altT = Math.max(0.0, Math.min(1.0, (wy + 16.0) / 52.0));
    const lit = 0.72 + ndl * 0.34;
    colAttr.setXYZ(
      i,
      Math.min(1.06, lit * (0.88 + altT * 0.14)),
      Math.min(1.05, lit * (0.91 + altT * 0.10)),
      Math.min(1.08, lit * (0.96 + (1.0 - ndl) * 0.12))
    );
  }
  colAttr.needsUpdate = true;
}

async function bakeEverestTerrainAsync(
  geo,
  targetRect,
  sampleMetersFn,
  isDisposedFn,
  isMobile = false,
  pauseCheckFn = null,
  fastShadowSampleFn = null
) {
  const posAttr = geo.attributes.position;
  const colAttr = geo.attributes.color;
  const count = posAttr.count;
  const cx = targetRect.centerX;
  const cz = targetRect.centerZ;
  const shadowSampler = fastShadowSampleFn || sampleMetersFn;

  const sunX = MASTER_SUN_VEC.x;
  const sunY = MASTER_SUN_VEC.y;
  const sunZ = MASTER_SUN_VEC.z;
  const raySteps = isMobile ? 4 : 5;
  const chunkSize = 512;

  let sliceStart = performance.now();
  for (let i = 0; i < count; i++) {
    if (i % chunkSize === 0 && i > 0 && performance.now() - sliceStart >= 4.0) {
      if (pauseCheckFn) await pauseCheckFn();
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
      sliceStart = performance.now();
    }
    const wx = posAttr.getX(i) + cx;
    const wz = posAttr.getZ(i) + cz;
    const wy = metersToWorldY(sampleMetersFn(wx, wz), wx, wz);
    posAttr.setY(i, wy);
  }

  if (pauseCheckFn) await pauseCheckFn();
  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  if (isDisposedFn && isDisposedFn()) return;
  const normAttr = geo.attributes.normal;

  sliceStart = performance.now();
  for (let i = 0; i < count; i++) {
    if (i % chunkSize === 0 && i > 0 && performance.now() - sliceStart >= 4.0) {
      if (pauseCheckFn) await pauseCheckFn();
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
      sliceStart = performance.now();
    }
    const wx = posAttr.getX(i) + cx;
    const wy = posAttr.getY(i);
    const wz = posAttr.getZ(i) + cz;
    const nx = normAttr.getX(i);
    const ny = normAttr.getY(i);
    const nz = normAttr.getZ(i);

    const ndl = Math.max(0.0, nx * sunX + ny * sunY + nz * sunZ);

    let shadowOcc = 0.0;
    for (let s = 1; s <= raySteps; s++) {
      const dist = s * 4.8 + s * s * 0.55;
      const sx = wx + sunX * dist;
      const sz = wz + sunZ * dist;
      const rayY = wy + sunY * dist;
      const terrY = metersToWorldY(shadowSampler(sx, sz), sx, sz);
      if (terrY > rayY + 0.35) {
        shadowOcc = Math.max(shadowOcc, Math.min(1.0, (terrY - rayY) / 4.2));
        if (shadowOcc >= 0.96) break;
      }
    }

    const litFactor = (1.0 - shadowOcc * 0.42) * (0.76 + ndl * 0.30);
    const altGlow = Math.max(0.0, Math.min(1.0, (wy - 12.0) / 24.0)) * ndl * (1.0 - shadowOcc);

    const r = Math.min(1.08, litFactor * (0.94 + altGlow * 0.14) + shadowOcc * 0.06);
    const g = Math.min(1.06, litFactor * (0.96 + altGlow * 0.07) + shadowOcc * 0.10);
    const b = Math.min(1.08, litFactor * 1.00 + shadowOcc * 0.18);

    colAttr.setXYZ(i, r, g, b);
  }

  colAttr.needsUpdate = true;
}

// ============================================================================
// 6. EXPORTED 3D IMAX QUOTE PLANE (SHARED WITH diamondPortal.js)
// ============================================================================
export function createImaxQuotePlane({
  main = '',
  sub = '',
  width = 24,
  height = 7,
  position = [0, 20, 0]
} = {}) {
  const cv = document.createElement('canvas');
  cv.width = 1536;
  cv.height = 448;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, cv.width, cv.height);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.shadowColor = 'rgba(4, 14, 30, 0.72)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 4;

  const mainLines = String(main || '').split('\n');
  ctx.fillStyle = '#f8fbff';
  const mainFontSize = mainLines.length > 1 ? 66 : 78;
  ctx.font = `700 ${mainFontSize}px Montserrat, "SF Pro Display", Inter, sans-serif`;

  if (mainLines.length > 1) {
    const startY = 148;
    const lineGap = 80;
    for (let i = 0; i < mainLines.length; i++) {
      ctx.fillText(mainLines[i], cv.width * 0.5, startY + i * lineGap);
    }
  } else {
    ctx.fillText(mainLines[0] || '', cv.width * 0.5, 190);
  }

  if (sub) {
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#bae6fd';
    ctx.font = '600 30px "JetBrains Mono", monospace';
    ctx.fillText(String(sub), cv.width * 0.5, mainLines.length > 1 ? 336 : 292);
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;

  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    fog: false
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(width, height), mat);
  mesh.position.set(position[0] || 0, position[1] || 0, position[2] || 0);
  mesh.renderOrder = 6;
  return mesh;
}

// ============================================================================
// 6B. LIVING 3D CRYSTAL FLY-THROUGH MONUMENT TITLES (DIAMOND HEART STYLE)
//     • Huge center-screen 3D crystal typography stacked in 3 parallax depth
//       layers (Diamond-White Front + Cyan-Teal Prism Core + Deep Sapphire Back)
//     • Heartbeat pulse, floating harmonic sway, twinkling starburst glints &
//       dual rotating crystal rings — dynamically flares & expands as VALKYRIE X1
//       flies straight through the center of each title!
// ============================================================================
function createTitleStarburstTex() {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d');

  const g = ctx.createRadialGradient(64, 64, 1, 64, 64, 54);
  g.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.22, 'rgba(186, 230, 253, 0.82)');
  g.addColorStop(0.58, 'rgba(56, 189, 248, 0.18)');
  g.addColorStop(1.0, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(4, 64);
  ctx.lineTo(124, 64);
  ctx.stroke();

  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(64, 12);
  ctx.lineTo(64, 116);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCrystalTitleTextures(main, sub, accentHex = 0x38bdf8) {
  const w = 1536;
  const h = 512;
  const accentStr = `#${(accentHex >>> 0).toString(16).padStart(6, '0')}`;
  const textStr = String(main || '');
  const subStr = String(sub || '');
  const mainFontSize = textStr.length >= 13 ? 124 : textStr.length >= 9 ? 142 : 162;

  // 1. Front Brilliant-White Diamond Crystal Face (razor-sharp legibility on bright snow!)
  const cvFront = document.createElement('canvas');
  cvFront.width = w;
  cvFront.height = h;
  const ctxF = cvFront.getContext('2d');
  ctxF.clearRect(0, 0, w, h);
  ctxF.textAlign = 'center';
  ctxF.textBaseline = 'middle';

  // Crisp sapphire-navy contrast halo so white diamond letters pop over snowy Everest
  ctxF.font = `800 ${mainFontSize}px Montserrat, "SF Pro Display", Inter, sans-serif`;
  ctxF.lineJoin = 'round';
  ctxF.shadowColor = 'rgba(4, 14, 34, 0.88)';
  ctxF.shadowBlur = 26;
  ctxF.shadowOffsetY = 6;
  ctxF.strokeStyle = 'rgba(7, 22, 48, 0.72)';
  ctxF.lineWidth = 14;
  ctxF.strokeText(textStr, w * 0.5, 224);

  // Metallic diamond-crystal vertical gradient fill
  const faceGrad = ctxF.createLinearGradient(0, 128, 0, 310);
  faceGrad.addColorStop(0.00, '#ffffff');
  faceGrad.addColorStop(0.42, '#f2faff');
  faceGrad.addColorStop(0.54, '#c8ecff');
  faceGrad.addColorStop(0.76, '#ffffff');
  faceGrad.addColorStop(1.00, '#bfe8ff');
  ctxF.shadowColor = 'rgba(56, 189, 248, 0.55)';
  ctxF.shadowBlur = 22;
  ctxF.shadowOffsetY = 0;
  ctxF.fillStyle = faceGrad;
  ctxF.fillText(textStr, w * 0.5, 224);

  // Bright diamond-edge specular outline
  ctxF.shadowBlur = 0;
  ctxF.strokeStyle = 'rgba(255, 255, 255, 0.86)';
  ctxF.lineWidth = 2.6;
  ctxF.strokeText(textStr, w * 0.5, 224);

  if (subStr) {
    ctxF.font = '600 32px "JetBrains Mono", monospace';
    ctxF.shadowColor = 'rgba(4, 14, 34, 0.92)';
    ctxF.shadowBlur = 14;
    ctxF.strokeStyle = 'rgba(4, 14, 34, 0.78)';
    ctxF.lineWidth = 6;
    ctxF.strokeText(subStr, w * 0.5, 344);
    ctxF.fillStyle = '#e0f4ff';
    ctxF.fillText(subStr, w * 0.5, 344);
  }

  const frontTex = new THREE.CanvasTexture(cvFront);
  frontTex.colorSpace = THREE.SRGBColorSpace;
  frontTex.anisotropy = 8;
  frontTex.needsUpdate = true;

  // 2. Mid-Depth Cyan-Teal Prismatic Refraction Layer (creates true 3D thickness!)
  const cvPrism = document.createElement('canvas');
  cvPrism.width = w;
  cvPrism.height = h;
  const ctxP = cvPrism.getContext('2d');
  ctxP.clearRect(0, 0, w, h);
  ctxP.textAlign = 'center';
  ctxP.textBaseline = 'middle';
  ctxP.font = `800 ${mainFontSize}px Montserrat, "SF Pro Display", Inter, sans-serif`;
  ctxP.lineJoin = 'round';
  ctxP.shadowColor = accentStr;
  ctxP.shadowBlur = 34;
  ctxP.strokeStyle = accentStr;
  ctxP.lineWidth = 9;
  ctxP.strokeText(textStr, w * 0.5, 224);
  ctxP.fillStyle = 'rgba(125, 211, 252, 0.62)';
  ctxP.fillText(textStr, w * 0.5, 224);

  const prismTex = new THREE.CanvasTexture(cvPrism);
  prismTex.colorSpace = THREE.SRGBColorSpace;
  prismTex.anisotropy = 4;
  prismTex.needsUpdate = true;

  // 3. Rear Deep-Sapphire Shadow Cushion (anchors 3D extrusion over bright sunlit snow)
  const cvBack = document.createElement('canvas');
  cvBack.width = w;
  cvBack.height = h;
  const ctxB = cvBack.getContext('2d');
  ctxB.clearRect(0, 0, w, h);
  ctxB.textAlign = 'center';
  ctxB.textBaseline = 'middle';
  ctxB.font = `800 ${mainFontSize}px Montserrat, "SF Pro Display", Inter, sans-serif`;
  ctxB.lineJoin = 'round';
  ctxB.shadowColor = 'rgba(4, 12, 28, 0.92)';
  ctxB.shadowBlur = 42;
  ctxB.fillStyle = 'rgba(7, 22, 46, 0.72)';
  ctxB.fillText(textStr, w * 0.5, 224);

  const backTex = new THREE.CanvasTexture(cvBack);
  backTex.colorSpace = THREE.SRGBColorSpace;
  backTex.needsUpdate = true;

  return { frontTex, prismTex, backTex };
}

function createLiving3DCrystalTitle({
  main,
  sub,
  width = 19.5,
  height = 6.4,
  pos = [0, 30, 0],
  pReveal = 0.0,
  pPass = 0.12,
  pExit = 0.18,
  accentHex = 0x38bdf8,
  ringHex = 0x2dd4bf,
  starTex,
  index = 0
}) {
  const group = new THREE.Group();
  group.position.set(pos[0], pos[1], pos[2]);
  group.scale.setScalar(0.0001);
  group.renderOrder = 6;

  const { frontTex, prismTex, backTex } = createCrystalTitleTextures(main, sub, accentHex);
  const planeGeo = new THREE.PlaneGeometry(width, height);

  // Rear deep-sapphire 3D extrusion shadow
  const backMat = new THREE.MeshBasicMaterial({
    map: backTex,
    transparent: true,
    opacity: 0.0,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const backMesh = new THREE.Mesh(planeGeo, backMat);
  backMesh.position.set(0, -0.06, -0.44);
  backMesh.renderOrder = 5;
  group.add(backMesh);

  // Mid cyan-teal prismatic crystal extrusion (additive)
  const prismMat = new THREE.MeshBasicMaterial({
    map: prismTex,
    color: accentHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const prismMesh = new THREE.Mesh(planeGeo, prismMat);
  prismMesh.position.set(0, 0, -0.18);
  prismMesh.renderOrder = 6;
  group.add(prismMesh);

  // Front brilliant-white diamond face
  const frontMat = new THREE.MeshBasicMaterial({
    map: frontTex,
    transparent: true,
    opacity: 0.0,
    depthTest: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const frontMesh = new THREE.Mesh(planeGeo, frontMat);
  frontMesh.position.set(0, 0, 0.16);
  frontMesh.renderOrder = 7;
  group.add(frontMesh);

  // Dual slim rotating diamond-style orbital rings (aircraft flies right through the portal!)
  const ringRadius = Math.max(4.6, height * 0.86);
  const ringMatOuter = new THREE.MeshBasicMaterial({
    color: accentHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthTest: true,
    depthWrite: false,
    fog: false
  });
  const ringOuter = new THREE.Mesh(
    new THREE.TorusGeometry(ringRadius, 0.036, 10, 72),
    ringMatOuter
  );
  ringOuter.rotation.set(0.32, 0.18, 0);
  ringOuter.renderOrder = 5;
  group.add(ringOuter);

  const ringMatInner = new THREE.MeshBasicMaterial({
    color: ringHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthTest: true,
    depthWrite: false,
    fog: false
  });
  const ringInner = new THREE.Mesh(
    new THREE.TorusGeometry(ringRadius * 0.78, 0.026, 10, 64),
    ringMatInner
  );
  ringInner.rotation.set(-0.42, -0.22, 0.6);
  ringInner.renderOrder = 5;
  group.add(ringInner);

  // 4 Twinkling Diamond Starburst Glints along the crystal lettering
  const glintOffsets = [
    [-width * 0.34,  height * 0.18, 0.28],
    [ width * 0.35,  height * 0.16, 0.28],
    [-width * 0.16, -height * 0.12, 0.26],
    [ width * 0.22, -height * 0.14, 0.26]
  ];
  const glints = [];
  for (let g = 0; g < glintOffsets.length; g++) {
    const gMat = new THREE.SpriteMaterial({
      map: starTex,
      color: g % 2 === 0 ? 0xffffff : 0xbae6fd,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthTest: true,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(gMat);
    sp.position.set(glintOffsets[g][0], glintOffsets[g][1], glintOffsets[g][2]);
    sp.scale.setScalar(1.35);
    sp.renderOrder = 8;
    group.add(sp);
    glints.push({ sprite: sp, mat: gMat, phase: index * 1.4 + g * 1.05 });
  }

  return {
    group,
    basePos: new THREE.Vector3(pos[0], pos[1], pos[2]),
    pReveal,
    pPass,
    pExit,
    index,
    frontMat,
    prismMat,
    backMat,
    prismMesh,
    ringOuter,
    ringMatOuter,
    ringInner,
    ringMatInner,
    glints,
    textures: [frontTex, prismTex, backTex]
  };
}

// ============================================================================
// 7. SKY DOME, FEATHERED HORIZON RING, SUMMIT PLUME & SOFT ALPINE SNOW
// ============================================================================
function createImaxSkyDome(isMobile = false) {
  const uZenith = uniform(new THREE.Color(0x0d2144));
  const uHorizon = uniform(new THREE.Color(0x9fb8d8));
  const uSunTint = uniform(new THREE.Color(0xffc994));
  const uSunIntensity = uniform(1.0);
  const uAuroraMix = uniform(0.0);

  let mat = null;
  let isTsl = false;

  if (!isMobile) {
    try {
      const dir = normalize(positionLocal);
      const h = clamp(dir.y, 0.0, 1.0);
      const skyCurve = pow(max(float(0.0001), float(1.0).sub(h)), float(2.25));
      let col = mix(uZenith, uHorizon, skyCurve);

      const sunDirNode = vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z);
      const sunCos = max(float(0.0), dot(dir, sunDirNode));
      const sunHalo = pow(sunCos, float(18.0)).mul(0.52);
      const sunDisc = pow(sunCos, float(280.0)).mul(1.85);
      col = col.add(uSunTint.mul(sunHalo.add(sunDisc)).mul(uSunIntensity));

      const auroraBand = smoothstep(0.08, 0.58, h).mul(uAuroraMix);
      col = mix(col, vec3(0.03, 0.13, 0.22), auroraBand.mul(0.42));

      mat = new THREE.MeshBasicNodeMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false
      });
      mat.colorNode = col;
      isTsl = true;
    } catch (err) {
      console.warn('[everestWorld] SkyDome TSL fallback active:', err);
      mat = null;
    }
  }

  if (!mat) {
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 256;
    const ctx = cv.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.00, '#0a1a38');
    g.addColorStop(0.32, '#22477c');
    g.addColorStop(0.50, '#9bb6d8');
    g.addColorStop(0.62, '#4a688c');
    g.addColorStop(1.00, '#081426');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 256);

    const skyTex = new THREE.CanvasTexture(cv);
    skyTex.colorSpace = THREE.SRGBColorSpace;
    skyTex.needsUpdate = true;
    mat = new THREE.MeshBasicMaterial({
      map: skyTex,
      color: 0xffffff,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
  }

  const mesh = new THREE.Mesh(new THREE.SphereGeometry(520, 32, 20), mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -2;

  return {
    mesh,
    mat,
    isTsl,
    uZenith,
    uHorizon,
    uSunTint,
    uSunIntensity,
    uAuroraMix
  };
}

function createHorizonFadeAlphaTexture() {
  const cv = document.createElement('canvas');
  cv.width = 16;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.00, 'rgb(255, 255, 255)');
  g.addColorStop(0.58, 'rgb(235, 235, 235)');
  g.addColorStop(0.84, 'rgb(92, 92, 92)');
  g.addColorStop(1.00, 'rgb(0, 0, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 256);

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createDistantHorizonRing(radius, baseHeight, peakAmp, seed, colorHex, alphaTex) {
  const segs = 96;
  const geo = new THREE.CylinderGeometry(radius, radius * 1.04, baseHeight, segs, 2, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    if (y > 0) {
      const ang = Math.atan2(z, x);
      const ridge =
        Math.pow(0.5 + 0.5 * Math.sin(ang * 5.0 + seed), 1.6) * 0.55 +
        Math.pow(0.5 + 0.5 * Math.sin(ang * 13.0 - seed * 2.1), 1.4) * 0.30 +
        Math.abs(Math.sin(ang * 23.0 + seed * 3.7)) * 0.15;
      const southDip = z < 0 ? 1.0 - Math.max(0.0, (-z / radius - 0.55) / 0.45) * 0.65 : 1.0;
      pos.setY(i, y + ridge * peakAmp * southDip);
    }
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    alphaMap: alphaTex,
    transparent: true,
    opacity: 0.58,
    side: THREE.BackSide,
    depthWrite: false,
    fog: true
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, -14.0, -18.0);
  return { mesh, mat };
}

function createVolumetricSummitPlume(glowTex, isMobile = false) {
  const plumeGroup = new THREE.Group();
  plumeGroup.position.set(EVEREST_SUMMIT_WX - 0.6, 35.4, EVEREST_SUMMIT_WZ - 0.5);

  const count = isMobile ? 12 : 22;
  const puffs = [];
  for (let i = 0; i < count; i++) {
    const mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: i % 3 === 0 ? 0xfff6eb : 0xeaf4ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    const sp = new THREE.Sprite(mat);
    plumeGroup.add(sp);
    puffs.push({
      sprite: sp,
      mat,
      phase: i / count,
      speed: 0.14 + hash2D(i, 3.1) * 0.07,
      driftY: (hash2D(i, 5.7) - 0.25) * 3.2,
      driftZ: (hash2D(i, 8.9) - 0.5) * 3.6,
      baseSize: 2.8 + hash2D(i, 2.3) * 3.4
    });
  }

  return {
    group: plumeGroup,
    update(t, alphaMult) {
      for (let i = 0; i < puffs.length; i++) {
        const pf = puffs[i];
        const u = (pf.phase + t * pf.speed) % 1.0;
        pf.sprite.position.set(
          -u * 26.0,
          u * 2.2 + Math.sin(u * Math.PI * 2.0 + t * 0.8) * 0.65 + pf.driftY * u,
          pf.driftZ * u
        );
        const sc = pf.baseSize * (0.45 + u * 2.45);
        pf.sprite.scale.set(sc * 1.45, sc * 0.72, 1.0);
        const env = Math.sin(u * Math.PI) * (1.0 - u * 0.35);
        pf.mat.opacity = env * 0.22 * alphaMult;
      }
    }
  };
}

function createSoftSnowflakeTex() {
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0.00, 'rgba(255, 255, 255, 0.96)');
  g.addColorStop(0.38, 'rgba(232, 245, 255, 0.58)');
  g.addColorStop(0.76, 'rgba(204, 232, 255, 0.14)');
  g.addColorStop(1.00, 'rgba(204, 232, 255, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createOrigamiPaperTexture() {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, size, 0);
  g.addColorStop(0.00, '#eef3f8');
  g.addColorStop(0.14, '#fdfcf9');
  g.addColorStop(0.46, '#ffffff');
  g.addColorStop(0.50, '#d8e3ef');
  g.addColorStop(0.54, '#ffffff');
  g.addColorStop(0.86, '#fbfaf6');
  g.addColorStop(1.00, '#eaeff5');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  ctx.fillStyle = 'rgba(130, 152, 178, 0.045)';
  for (let i = 0; i < 420; i++) {
    const px = hash2D(i, 2.3) * size;
    const py = hash2D(i, 7.1) * size;
    ctx.fillRect(px, py, 2 + hash2D(i, 4.9) * 3, 1);
  }

  ctx.strokeStyle = 'rgba(148, 174, 204, 0.36)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(size * 0.5, 0);
  ctx.lineTo(size * 0.5, size);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createBlizzardWispTex(seedVal = 2.1) {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let py = 0; py < size; py++) {
    const ny = (py / (size - 1)) * 2.0 - 1.0;
    for (let px = 0; px < size; px++) {
      const nx = (px / (size - 1)) * 2.0 - 1.0;

      const rSq = nx * nx + ny * ny;
      const r = Math.sqrt(rSq);
      const gaussFalloff = Math.exp(-rSq * 3.85);
      const outerGuardT = Math.max(0.0, Math.min(1.0, (0.94 - r) / 0.42));
      const outerGuard = outerGuardT * outerGuardT * (3.0 - 2.0 * outerGuardT);

      const wx = cpuFbm(nx * 2.4 + seedVal * 3.1, ny * 2.2 - seedVal, 3) - 0.5;
      const wy = cpuFbm(nx * 2.4 - seedVal + 4.2, ny * 2.2 + seedVal * 2.3, 3) - 0.5;
      const fbm = cpuFbm((nx + wx * 0.85) * 3.6 + seedVal, (ny + wy * 0.72) * 3.2, 4);
      const wispBreakup = Math.max(0.0, Math.min(1.0, (fbm - 0.16) / 0.76));

      const dens = Math.max(0.0, Math.min(1.0, gaussFalloff * outerGuard * (0.28 + wispBreakup * 0.92)));
      const bright = Math.max(0.0, Math.min(1.0, 0.68 - ny * 0.16 + (fbm - 0.5) * 0.20));

      const idx = (py * size + px) * 4;
      d[idx] = Math.round(230 + bright * 25);
      d[idx + 1] = Math.round(240 + bright * 15);
      d[idx + 2] = Math.round(250 + bright * 5);
      d[idx + 3] = Math.round(Math.pow(dens, 1.48) * 142);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createOrigamiPaperPlane() {
  const paperTex = createOrigamiPaperTexture();
  const matTop = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: paperTex,
    roughness: 0.62,
    metalness: 0.02,
    sheen: 0.35,
    sheenColor: new THREE.Color(0xe0f2fe),
    sheenRoughness: 0.55,
    side: THREE.DoubleSide
  });

  const matKeel = new THREE.MeshStandardMaterial({
    color: 0xe6eff8,
    map: paperTex,
    roughness: 0.74,
    metalness: 0.02,
    side: THREE.DoubleSide
  });

  const makeTriGeo = (verts) => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
    const uvs = [];
    for (let i = 0; i < verts.length; i += 3) {
      uvs.push(
        Math.max(0, Math.min(1, verts[i] * 0.75 + 0.5)),
        Math.max(0, Math.min(1, (verts[i + 2] + 0.85) / 1.85))
      );
    }
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  };

  const rig = new THREE.Group();
  rig.visible = true;
  rig.scale.setScalar(0.0001);

  const keelGeo = makeTriGeo([
    0.0, 0.0, 0.96,   0.0, -0.22, -0.76,   -0.048, 0.015, -0.82,
    0.0, 0.0, 0.96,   0.048, 0.015, -0.82,   0.0, -0.22, -0.76,
    0.0, 0.008, 0.92,  -0.048, 0.015, -0.82,   0.048, 0.015, -0.82
  ]);
  const keelMesh = new THREE.Mesh(keelGeo, matKeel);
  keelMesh.castShadow = true;
  keelMesh.receiveShadow = true;
  rig.add(keelMesh);

  const wingPivots = [];
  [-1, 1].forEach((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.048, 0.015, 0.0);
    rig.add(pivot);

    const wingVerts =
      side > 0
        ? [
            -0.048, -0.015, 0.96,   0.0, 0.0, -0.82,   0.56, 0.078, -0.84,
            -0.048, -0.010, 0.94,   0.0, 0.006, -0.80,   0.26, 0.042, -0.83,
            0.34, 0.046, 0.06,   0.56, 0.078, -0.84,   0.64, 0.138, -0.82
          ]
        : [
            0.048, -0.015, 0.96,   -0.56, 0.078, -0.84,   0.0, 0.0, -0.82,
            0.048, -0.010, 0.94,   -0.26, 0.042, -0.83,   0.0, 0.006, -0.80,
            -0.34, 0.046, 0.06,   -0.64, 0.138, -0.82,   -0.56, 0.078, -0.84
          ];

    const wMesh = new THREE.Mesh(makeTriGeo(wingVerts), matTop);
    wMesh.castShadow = true;
    wMesh.receiveShadow = true;
    pivot.add(wMesh);

    wingPivots.push({ pivot, side });
  });

  const rimLight = new THREE.PointLight(0xdff4ff, 0.45, 5.5, 2.0);
  rimLight.position.set(0.0, 0.45, 0.25);
  rig.add(rimLight);

  return { rig, wingPivots, paperTex };
}

// ============================================================================
// 8. MAIN EVEREST WORLD FACTORY (GOOGLE EARTH LEVEL-B MULTI-PATCH LOD)
// ============================================================================
export function createEverestWorld({ scene, glowTex, state }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const profile = state.ultra ? QUALITY_PROFILES.ultra : QUALITY_PROFILES.high;
  let isDisposed = false;

  const everestGroup = new THREE.Group();
  everestGroup.visible = true;
  everestGroup.scale.setScalar(0.0001);
  scene.add(everestGroup);

  const sceneFog = new THREE.FogExp2(0x7c9bc0, 0.0001);
  scene.fog = sceneFog;

  // --------------------------------------------------------------------------
  // 8A. Sky Dome, Horizon Rings & Unified-Sun Volumetric God-Rays
  // --------------------------------------------------------------------------
  const skyDomeRig = createImaxSkyDome(isMobile);
  everestGroup.add(skyDomeRig.mesh);

  const horizonFadeTex = createHorizonFadeAlphaTexture();
  const innerHorizon = createDistantHorizonRing(235, 62, 34, 1.4, 0x7b98bc, horizonFadeTex);
  const outerHorizon = createDistantHorizonRing(315, 78, 46, 3.8, 0x9bb5d4, horizonFadeTex);
  everestGroup.add(innerHorizon.mesh);
  everestGroup.add(outerHorizon.mesh);

  const godRayGroup = new THREE.Group();
  const godRayMats = [];
  for (let gr = 0; gr < 4; gr++) {
    const grMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: gr % 2 === 0 ? 0xffd5a6 : 0xe4f1ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(grMat);
    sp.position.set(165 + gr * 22, 72 + gr * 8, -95 - gr * 14);
    sp.scale.set(110 + gr * 28, 36 + gr * 10, 1);
    godRayGroup.add(sp);
    godRayMats.push(grMat);
  }
  everestGroup.add(godRayGroup);

  // --------------------------------------------------------------------------
  // 8B. Dual-Tier Level-B Real-DEM Terrain Meshes (Outer Massif + Hero Corridor)
  //     Balanced Desktop/MacBook vertex & texture budgets (eliminates 4K/226k-vert lag!)
  // --------------------------------------------------------------------------
  const outerSegX = isMobile ? 144 : state.ultra ? 192 : 160;
  const outerSegZ = isMobile ? 144 : state.ultra ? 192 : 160;
  const heroSegX = isMobile ? 144 : state.ultra ? 192 : 160;
  const heroSegZ = isMobile ? 184 : state.ultra ? 240 : 200;

  const everestGeo = createPreallocatedTerrainGeometry(outerSegX, outerSegZ, OUTER_RECT, true);
  const satBundle = createInitialSatelliteCanvas(2048, OUTER_RECT);
  const outerDemNormalBundle = createPreallocatedDemNormalCanvas(512);

  const heroGeo = createPreallocatedTerrainGeometry(heroSegX, heroSegZ, HERO_RECT, false);
  const heroSatBundle = createInitialSatelliteCanvas(2048, HERO_RECT);
  const heroDemNormalBundle = createPreallocatedDemNormalCanvas(512);
  const heroFeatherAlphaTex = createCorridorFeatherAlphaTexture();

  bakeEverestTerrainFastFrame0(everestGeo, OUTER_RECT, evalFallbackEverestMeters);
  bakeEverestTerrainFastFrame0(heroGeo, HERO_RECT, evalFallbackEverestMeters);

  const everestMat = new THREE.MeshStandardMaterial({
    map: satBundle.texture,
    normalMap: outerDemNormalBundle.texture,
    normalScale: new THREE.Vector2(0.58, 0.58),
    vertexColors: true,
    color: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0x0b1a30),
    emissiveIntensity: 0.16,
    roughness: 0.82,
    metalness: 0.03,
    envMapIntensity: 0.56,
    fog: true
  });

  const heroMat = new THREE.MeshStandardMaterial({
    map: heroSatBundle.texture,
    normalMap: heroDemNormalBundle.texture,
    normalScale: new THREE.Vector2(0.72, 0.72),
    alphaMap: heroFeatherAlphaTex,
    alphaTest: 0.06,
    transparent: true,
    depthWrite: true,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexColors: true,
    color: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0x0b1a30),
    emissiveIntensity: 0.16,
    roughness: 0.80,
    metalness: 0.03,
    envMapIntensity: 0.58,
    fog: true
  });

  const everestMesh = new THREE.Mesh(everestGeo, everestMat);
  everestMesh.position.set(OUTER_CENTER_X, 0.0, OUTER_CENTER_Z);
  everestMesh.receiveShadow = true;
  everestGroup.add(everestMesh);

  const heroMesh = new THREE.Mesh(heroGeo, heroMat);
  heroMesh.position.set(HERO_CENTER_X, 0.04, HERO_CENTER_Z);
  heroMesh.receiveShadow = true;
  heroMesh.renderOrder = 1;
  everestGroup.add(heroMesh);

  // --------------------------------------------------------------------------
  // 8C. Summit Snow Plume, Alpine Snowflakes, 1989 Origami Paper Plane,
  //     Exponentially-Feathered Spindrift Blizzard & 3D Quote Planes
  // --------------------------------------------------------------------------
  const summitPlume = createVolumetricSummitPlume(glowTex, isMobile);
  everestGroup.add(summitPlume.group);

  const snowTex = createSoftSnowflakeTex();
  const snowCount = isMobile ? 160 : (profile && profile.snowCount) || 340;
  const snowGeo = new THREE.PlaneGeometry(0.16, 0.16);
  const snowMat = new THREE.MeshBasicMaterial({
    map: snowTex,
    color: 0xf4faff,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const snowMesh = new THREE.InstancedMesh(snowGeo, snowMat, snowCount);
  snowMesh.frustumCulled = false;
  snowMesh.renderOrder = 3;
  snowMesh.scale.setScalar(0.0001);
  everestGroup.add(snowMesh);

  const snowSeeds = [];
  for (let i = 0; i < snowCount; i++) {
    snowSeeds.push({
      ox: (hash2D(i, 1.3) - 0.5) * 62.0,
      oy: (hash2D(i, 4.7) - 0.5) * 28.0,
      oz: (hash2D(i, 8.9) - 0.5) * 66.0,
      driftX: -0.95 - hash2D(i, 3.1) * 1.15,
      speedY: 1.1 + hash2D(i, 6.7) * 1.35,
      scale: 0.55 + hash2D(i, 9.3) * 1.05,
      phase: hash2D(i, 2.5) * Math.PI * 2.0
    });
  }
  const snowDummy = new THREE.Object3D();

  const paperPlane = createOrigamiPaperPlane();
  everestGroup.add(paperPlane.rig);
  const paperDummy = new THREE.Object3D();

  const blizzardGroup = new THREE.Group();
  blizzardGroup.visible = true;
  blizzardGroup.scale.setScalar(0.0001);
  everestGroup.add(blizzardGroup);

  const blizzardTexA = createBlizzardWispTex(2.1);
  const blizzardTexB = createBlizzardWispTex(6.7);
  const blizzardPuffCount = isMobile ? 18 : 30;
  const blizzardPuffs = [];
  for (let b = 0; b < blizzardPuffCount; b++) {
    const mat = new THREE.SpriteMaterial({
      map: b % 2 === 0 ? blizzardTexA : blizzardTexB,
      color: b % 3 === 0 ? 0xeaf4ff : 0xf6fbff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    const sp = new THREE.Sprite(mat);
    blizzardGroup.add(sp);
    blizzardPuffs.push({
      sprite: sp,
      mat,
      isVortex: b < Math.floor(blizzardPuffCount * 0.45),
      phase: b / blizzardPuffCount,
      speed: 0.22 + hash2D(b, 4.1) * 0.18,
      ox: (hash2D(b, 7.3) - 0.5) * 32.0,
      oy: (hash2D(b, 2.9) - 0.5) * 14.0,
      oz: (hash2D(b, 9.1) - 0.5) * 26.0,
      size: 6.2 + hash2D(b, 5.5) * 6.8,
      rotSeed: hash2D(b, 3.7) * Math.PI * 2.0
    });
  }

  // 5 Huge Living 3D Crystal Fly-Through Monument Titles placed directly along
  // VALKYRIE X1's Everest flight path so the aircraft flies right through each one!
  const titleStarTex = createTitleStarburstTex();
  const FLYTHROUGH_TITLE_SPECS = [
    {
      main: 'ORGAN CLOUD 2.0',
      sub: 'RAJAVITHI HOSPITAL COE • EST. 1989',
      pos: [0.45, 23.6, 63.5],
      width: 21.0,
      height: 6.6,
      pReveal: 0.004,
      pPass: 0.115,
      pExit: 0.185,
      accentHex: 0x38bdf8,
      ringHex: 0x2dd4bf
    },
    {
      main: 'WEBSITE',
      sub: 'PUBLIC OBSERVATORY • 1989 → 2027',
      pos: [-0.85, 31.4, 28.0],
      width: 19.0,
      height: 6.4,
      pReveal: 0.125,
      pPass: 0.245,
      pExit: 0.315,
      accentHex: 0x38bdf8,
      ringHex: 0x7dd3fc
    },
    {
      main: 'ANATOMY',
      sub: 'INTERACTIVE 3D 8-ORGAN ATLAS',
      pos: [-1.58, 35.4, -10.0],
      width: 19.5,
      height: 6.4,
      pReveal: 0.245,
      pPass: 0.365,
      pExit: 0.435,
      accentHex: 0x2dd4bf,
      ringHex: 0x38bdf8
    },
    {
      main: 'AI SKILL LAB',
      sub: 'MEDICAL E-LEARNING & SIMULATION',
      pos: [-1.58, 37.2, -46.0],
      width: 21.0,
      height: 6.6,
      pReveal: 0.365,
      pPass: 0.485,
      pExit: 0.555,
      accentHex: 0x60a5fa,
      ringHex: 0x2dd4bf
    },
    {
      main: 'PROGRAM',
      sub: 'NATIONAL ACADEMIC CONFERENCE',
      pos: [-0.65, 35.0, -82.0],
      width: 19.5,
      height: 6.4,
      pReveal: 0.485,
      pPass: 0.605,
      pExit: 0.672,
      accentHex: 0x5eead4,
      ringHex: 0x38bdf8
    }
  ];

  const flyingCrystalTitles = FLYTHROUGH_TITLE_SPECS.map((spec, idx) => {
    const item = createLiving3DCrystalTitle({
      ...spec,
      starTex: titleStarTex,
      index: idx
    });
    everestGroup.add(item.group);
    return item;
  });

  // --------------------------------------------------------------------------
  // 8D. ZERO-BLUR GOOGLE EARTH LEVEL-B HYDRATION PIPELINE
  //     • Stage 1 (Immediately — NEVER downgraded by blurry z12!):
  //       Streams crisp ESRI z14 Hero + z15 Prologue/North Col Corridor +
  //       ESRI z13 Outer + AWS Terrarium DEM z12/z13 & Sobel High-Pass Normals
  //       cooperatively so the 1989 Paper Airplane Prologue stays razor-sharp!
  //     • Stage 2 (Quietly during 32s Orbital Launch):
  //       Upgrades Everest North Face FPV Focus to ESRI z16 (~1.5m/pixel!)
  // --------------------------------------------------------------------------
  async function hydrateGoogleEarthLevelB() {
    const waitWhilePrologueActive = async () => {
      while (!isDisposed && state && state.phase === 'paper_prologue') {
        await new Promise((resolve) => setTimeout(resolve, 200));
      }
    };

    try {
      await new Promise((resolve) => setTimeout(resolve, 140));
      if (isDisposed) return;

      const dem12Promise = loadAwsTerrariumDem(12, OUTER_RECT, () => isDisposed).catch(() => null);
      const dem13Promise = loadAwsTerrariumDem(13, HERO_RECT, () => isDisposed).catch(() => null);

      await streamEsriSatelliteIntoCanvas(
        heroSatBundle.canvas,
        heroSatBundle.texture,
        14,
        () => isDisposed,
        HERO_RECT,
        HERO_RECT,
        false
      );
      if (isDisposed) return;

      const z15CorridorRect = isMobile
        ? { wxMin: -42.0, wxMax: 40.0, wzMin: -96.0, wzMax: 112.0 }
        : { wxMin: -58.0, wxMax: 56.0, wzMin: -102.0, wzMax: 122.0 };

      const z15Promise = streamEsriSatelliteIntoCanvas(
        heroSatBundle.canvas,
        heroSatBundle.texture,
        15,
        () => isDisposed,
        z15CorridorRect,
        HERO_RECT,
        false
      ).catch(() => 0);

      const z13OuterPromise = streamEsriSatelliteIntoCanvas(
        satBundle.canvas,
        satBundle.texture,
        13,
        () => isDisposed,
        OUTER_RECT,
        OUTER_RECT,
        true
      ).catch(() => 0);

      const [dem12, dem13] = await Promise.all([dem12Promise, dem13Promise]);
      if (isDisposed) return;

      const fallbackSampler = (wx, wz) =>
        dem12 ? dem12.sampleMeters(wx, wz) : evalFallbackEverestMeters(wx, wz);

      const sampleRawMeters = (wx, wz) => {
        if (dem13) {
          const margin = 12.0;
          const dLeft = wx - HERO_RECT.wxMin;
          const dRight = HERO_RECT.wxMax - wx;
          const dTop = wz - HERO_RECT.wzMin;
          const dBot = HERO_RECT.wzMax - wz;
          const minEdge = Math.min(dLeft, dRight, dTop, dBot);
          if (minEdge >= margin) {
            return dem13.sampleMeters(wx, wz);
          }
          if (minEdge > 0.0) {
            const t = minEdge / margin;
            const s = t * t * (3.0 - 2.0 * t);
            return fallbackSampler(wx, wz) * (1.0 - s) + dem13.sampleMeters(wx, wz) * s;
          }
        }
        return fallbackSampler(wx, wz);
      };

      const sampleBestMeters = (wx, wz) => {
        const eps = 0.68;
        return (
          sampleRawMeters(wx, wz) * 0.44 +
          (sampleRawMeters(wx - eps, wz) +
            sampleRawMeters(wx + eps, wz) +
            sampleRawMeters(wx, wz - eps) +
            sampleRawMeters(wx, wz + eps)) *
            0.14
        );
      };

      await bakeEverestTerrainAsync(
        heroGeo,
        HERO_RECT,
        sampleBestMeters,
        () => isDisposed,
        isMobile,
        null,
        sampleRawMeters
      );
      if (isDisposed) return;

      await bakeHighPassDemNormalMapAsync(
        heroDemNormalBundle.canvas,
        heroDemNormalBundle.texture,
        HERO_RECT,
        sampleRawMeters,
        () => isDisposed,
        0.96,
        null
      );
      if (isDisposed) return;

      await bakeEverestTerrainAsync(
        everestGeo,
        OUTER_RECT,
        sampleBestMeters,
        () => isDisposed,
        isMobile,
        null,
        sampleRawMeters
      );
      if (isDisposed) return;

      await Promise.all([z15Promise, z13OuterPromise]);
      if (isDisposed) return;

      await waitWhilePrologueActive();
      if (isDisposed) return;

      await bakeHighPassDemNormalMapAsync(
        outerDemNormalBundle.canvas,
        outerDemNormalBundle.texture,
        OUTER_RECT,
        sampleRawMeters,
        () => isDisposed,
        0.82,
        waitWhilePrologueActive
      );
      if (isDisposed) return;
    } catch (err) {
      console.warn('[everestWorld] Real-DEM/ESRI streaming notice (fallback intact):', err);
    }
  }

  hydrateGoogleEarthLevelB();

  // --------------------------------------------------------------------------
  // 8E. ATMOSPHERE COLOR PALETTES & SHARED SCRATCH COLORS (ZERO GC CHURN)
  // --------------------------------------------------------------------------
  const shared = {
    cFogAlpenglow: new THREE.Color(0x88a5c8),
    cFogCobalt: new THREE.Color(0x7ca2cf),
    cFogBlizzard: new THREE.Color(0xb8cce0),
    cFogAurora: new THREE.Color(0x07162a),
    cFogSpace: new THREE.Color(0x040914),
    cSkyZenithDay: new THREE.Color(0x0e2854),
    cSkyZenithCobalt: new THREE.Color(0x0a224d),
    cSkyZenithBlizzard: new THREE.Color(0x4a698c),
    cSkyZenithDark: new THREE.Color(0x040914),
    cSkyHorizWarm: new THREE.Color(0xb6c8dc),
    cSkyHorizCobalt: new THREE.Color(0x96b6dc),
    cSkyHorizBlizzard: new THREE.Color(0xcbdced),
    cSkyHorizDark: new THREE.Color(0x040914),
    cSunWarm: new THREE.Color(0xffc994),
    cSunDay: new THREE.Color(0xf4f9ff),
    cHorizInnerDay: new THREE.Color(0x7493ba),
    cHorizOuterDay: new THREE.Color(0x9cb6d6),
    cHorizDark: new THREE.Color(0x050d1c),
    tmpFog: new THREE.Color(),
    tmpZenith: new THREE.Color(),
    tmpHoriz: new THREE.Color()
  };

  let quoteBaseScale = 1.0;

  function updateSnowField(t, cameraPos, alpha, blizzard01 = 0.0) {
    if (!cameraPos || alpha <= 0.01) {
      snowMat.opacity = 0.0;
      snowMesh.scale.setScalar(0.0001);
      return;
    }
    snowMesh.scale.setScalar(1.0);
    const blz = Math.max(0.0, Math.min(1.0, blizzard01));
    snowMat.opacity = (0.50 + blz * 0.34) * alpha;

    const wrapX = 62.0;
    const wrapY = 28.0;
    const wrapZ = 66.0;
    const windBoostX = 1.0 + blz * 6.2;
    const updraftY = blz * 8.6;

    for (let i = 0; i < snowCount; i++) {
      const s = snowSeeds[i];
      const dx = (((s.ox + t * s.driftX * windBoostX) % wrapX) + wrapX) % wrapX - wrapX * 0.5;
      const dy = (((s.oy + t * (-s.speedY + updraftY)) % wrapY) + wrapY) % wrapY - wrapY * 0.5;
      const dz =
        (((s.oz + t * blz * 4.2 + Math.sin(t * 0.7 + s.phase) * 2.2) % wrapZ) + wrapZ) % wrapZ -
        wrapZ * 0.5;

      const distSq = dx * dx + dy * dy + dz * dz;
      const lensClear = distSq < 22.0 ? Math.max(0.0001, Math.sqrt(distSq) / 4.7) : 1.0;

      snowDummy.position.set(cameraPos.x + dx, cameraPos.y + dy, cameraPos.z + dz);
      snowDummy.rotation.set(0, 0, t * (0.8 + blz * 3.6) + s.phase);
      const sx = s.scale * lensClear * (1.0 + blz * 1.35);
      const sy = s.scale * lensClear * (1.0 - blz * 0.18);
      snowDummy.scale.set(sx, sy, 1.0);
      snowDummy.updateMatrix();
      snowMesh.setMatrixAt(i, snowDummy.matrix);
    }
    snowMesh.instanceMatrix.needsUpdate = true;
  }

  // --------------------------------------------------------------------------
  // 8F. PUBLIC LIFECYCLE CONTROLLERS (100% COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function hideAllCrystalTitles() {
    for (let i = 0; i < flyingCrystalTitles.length; i++) {
      const ft = flyingCrystalTitles[i];
      ft.group.scale.setScalar(0.0001);
      ft.frontMat.opacity = 0.0;
      ft.prismMat.opacity = 0.0;
      ft.backMat.opacity = 0.0;
      ft.ringMatOuter.opacity = 0.0;
      ft.ringMatInner.opacity = 0.0;
    }
  }

  function syncResponsiveScale(aspect) {
    quoteBaseScale = aspect < 0.95 ? Math.max(0.56, Math.min(0.92, aspect * 1.10)) : 1.0;
  }

  function updatePaperPrologue({ dt, t, prologueData, cameraPos }) {
    void dt;
    if (!prologueData) return;

    const blz = Math.max(0.0, Math.min(1.0, prologueData.blizzardIntensity || 0.0));
    const soar = Math.max(0.0, Math.min(1.0, prologueData.soarProgress || 0.0));

    everestGroup.scale.setScalar(1.0);
    if (cameraPos) {
      skyDomeRig.mesh.position.copy(cameraPos);
    }

    shared.tmpFog.copy(shared.cFogAlpenglow).lerp(shared.cFogBlizzard, blz);
    scene.background.copy(shared.tmpFog);
    sceneFog.color.copy(shared.tmpFog);
    sceneFog.density = 0.0028 + blz * 0.0072;

    if (skyDomeRig.isTsl) {
      skyDomeRig.uZenith.value
        .copy(shared.cSkyZenithDay)
        .lerp(shared.cSkyZenithBlizzard, blz);
      skyDomeRig.uHorizon.value
        .copy(shared.cSkyHorizWarm)
        .lerp(shared.cSkyHorizBlizzard, blz);
      skyDomeRig.uSunTint.value.copy(shared.cSunWarm);
      skyDomeRig.uSunIntensity.value = 0.95 * (1.0 - blz * 0.78);
      skyDomeRig.uAuroraMix.value = 0.0;
    } else {
      skyDomeRig.mat.color.setHex(0xffffff);
    }

    innerHorizon.mat.color.copy(shared.cHorizInnerDay).lerp(shared.cFogBlizzard, blz * 0.75);
    outerHorizon.mat.color.copy(shared.cHorizOuterDay).lerp(shared.cFogBlizzard, blz * 0.85);
    innerHorizon.mat.opacity = 0.56 * (1.0 - blz * 0.35);
    outerHorizon.mat.opacity = 0.44 * (1.0 - blz * 0.40);

    for (let gr = 0; gr < godRayMats.length; gr++) {
      godRayMats[gr].opacity = (0.14 - gr * 0.02) * (1.0 - blz * 0.88);
    }

    summitPlume.update(t, 1.0);
    updateSnowField(t, cameraPos, 0.72 + blz * 0.28, blz);

    paperPlane.rig.scale.setScalar(0.95);
    paperPlane.rig.position.copy(prologueData.paperPos);
    paperDummy.position.copy(prologueData.paperPos);
    paperDummy.lookAt(prologueData.paperLook);
    paperDummy.rotateX(-(prologueData.paperPitch || 0.0));
    paperDummy.rotateZ(prologueData.paperRoll || 0.0);
    paperPlane.rig.quaternion.copy(paperDummy.quaternion);

    for (let w = 0; w < paperPlane.wingPivots.length; w++) {
      const wp = paperPlane.wingPivots[w];
      const flutter =
        (0.010 + blz * 0.052) * Math.sin(t * (5.5 + blz * 11.5) + wp.side * 0.6);
      wp.pivot.rotation.z = wp.side * (0.04 + soar * 0.05 + flutter);
    }

    if (blz > 0.01 && cameraPos) {
      blizzardGroup.scale.setScalar(1.0);
      for (let b = 0; b < blizzardPuffCount; b++) {
        const bp = blizzardPuffs[b];
        const life = (bp.phase + t * bp.speed * (0.68 + blz * 0.85)) % 1.0;
        const env = Math.sin(life * Math.PI);

        if (bp.isVortex) {
          const ang = life * 5.2 + b * 0.85 + t * 2.1;
          const rad = 2.4 + life * (4.8 + soar * 4.2);
          const px = prologueData.paperPos.x + Math.cos(ang) * rad;
          const py = prologueData.paperPos.y - 2.6 + life * 10.5;
          const pz = prologueData.paperPos.z + Math.sin(ang) * rad * 0.88;
          const distCam = Math.hypot(px - cameraPos.x, py - cameraPos.y, pz - cameraPos.z);
          const nearGuard = Math.max(0.0, Math.min(1.0, (distCam - 4.2) / 5.0));

          bp.sprite.position.set(px, py, pz);
          const sc = (4.2 + life * 6.5) * (0.85 + blz * 0.45);
          bp.sprite.scale.set(sc * 1.18, sc * 1.05, 1.0);
          bp.mat.rotation = bp.rotSeed + life * 1.8;
          bp.mat.opacity = Math.min(0.20, env * 0.19 * blz * nearGuard);
        } else {
          const gx = cameraPos.x + bp.ox + (0.5 - life) * 44.0;
          const gy = cameraPos.y + bp.oy - 4.5 + life * 17.5;
          const gz = cameraPos.z - 8.0 + bp.oz * 0.65;
          const distCam = Math.hypot(gx - cameraPos.x, gy - cameraPos.y, gz - cameraPos.z);
          const nearGuard = Math.max(0.0, Math.min(1.0, (distCam - 5.2) / 6.0));

          bp.sprite.position.set(gx, gy, gz);
          const sc = bp.size * (0.95 + life * 0.85);
          bp.sprite.scale.set(sc * 1.24, sc * 1.08, 1.0);
          bp.mat.rotation = bp.rotSeed - life * 0.95;
          bp.mat.opacity = Math.min(0.22, env * 0.20 * blz * nearGuard);
        }
      }
    } else {
      blizzardGroup.scale.setScalar(0.0001);
      for (let b = 0; b < blizzardPuffCount; b++) {
        blizzardPuffs[b].mat.opacity = 0.0;
      }
    }

    hideAllCrystalTitles();
  }

  function updateOrbitalReveal({ t, cameraPos, reveal01 = 0.0 }) {
    paperPlane.rig.scale.setScalar(0.0001);
    blizzardGroup.scale.setScalar(0.0001);
    const rev = Math.max(0.0, Math.min(1.0, reveal01));

    if (rev <= 0.002) {
      everestGroup.scale.setScalar(0.0001);
      scene.background.copy(shared.cFogSpace);
      sceneFog.color.copy(shared.cFogSpace);
      sceneFog.density = 0.00001;
      snowMesh.scale.setScalar(0.0001);
      return;
    }

    everestGroup.scale.setScalar(1.0);

    if (cameraPos) {
      skyDomeRig.mesh.position.copy(cameraPos);
    }

    shared.tmpFog.copy(shared.cFogSpace).lerp(shared.cFogAlpenglow, rev);
    scene.background.copy(shared.tmpFog);
    sceneFog.color.copy(shared.tmpFog);
    sceneFog.density = 0.0002 + rev * 0.0031;

    if (skyDomeRig.isTsl) {
      skyDomeRig.uZenith.value.copy(shared.cSkyZenithDark).lerp(shared.cSkyZenithDay, rev);
      skyDomeRig.uHorizon.value.copy(shared.cSkyHorizDark).lerp(shared.cSkyHorizWarm, rev);
      skyDomeRig.uSunTint.value.copy(shared.cSunWarm);
      skyDomeRig.uSunIntensity.value = rev * 0.95;
      skyDomeRig.uAuroraMix.value = 0.0;
    } else {
      skyDomeRig.mat.color.setHex(0xffffff).multiplyScalar(0.25 + rev * 0.75);
    }

    innerHorizon.mat.color.copy(shared.cHorizDark).lerp(shared.cHorizInnerDay, rev);
    outerHorizon.mat.color.copy(shared.cHorizDark).lerp(shared.cHorizOuterDay, rev);
    innerHorizon.mat.opacity = 0.56 * rev;
    outerHorizon.mat.opacity = 0.44 * rev;

    for (let gr = 0; gr < godRayMats.length; gr++) {
      godRayMats[gr].opacity = (0.14 - gr * 0.02) * rev;
    }

    summitPlume.update(t, rev);
    updateSnowField(t, cameraPos, Math.max(0.0, (rev - 0.45) / 0.55));

    hideAllCrystalTitles();
  }

  function updateCinema({
    t,
    p,
    cameraPos,
    dronePos = null,
    sunsetStr = 1.0,
    cobaltStr = 0.0,
    auroraEnv = 0.0,
    darkFactor = 0.0
  }) {
    paperPlane.rig.scale.setScalar(0.0001);
    blizzardGroup.scale.setScalar(0.0001);
    const sunS = Math.max(0.0, Math.min(1.0, sunsetStr));
    const cob = Math.max(0.0, Math.min(1.0, cobaltStr));
    const aur = Math.max(0.0, Math.min(1.0, auroraEnv));
    const dark = Math.max(0.0, Math.min(1.0, darkFactor));

    const preSpaceEase = Math.max(0.0, Math.min(1.0, (p - 0.50) / 0.165));
    const skyDark = Math.max(dark, preSpaceEase * preSpaceEase * (3.0 - 2.0 * preSpaceEase));

    shared.tmpFog.copy(shared.cFogCobalt).lerp(shared.cFogAlpenglow, sunS);
    shared.tmpFog.lerp(shared.cFogAurora, aur * 0.48);
    shared.tmpFog.lerp(shared.cFogSpace, skyDark);
    scene.background.copy(shared.tmpFog);
    sceneFog.color.copy(shared.tmpFog);
    sceneFog.density = (0.0030 - cob * 0.0005) * (1.0 - skyDark * 0.90) + aur * 0.00035 * (1.0 - skyDark);

    if (p >= 0.68) {
      everestGroup.scale.setScalar(0.0001);
      hideAllCrystalTitles();
      return;
    }

    everestGroup.scale.setScalar(1.0);
    if (cameraPos) {
      skyDomeRig.mesh.position.copy(cameraPos);
    }

    if (skyDomeRig.isTsl) {
      shared.tmpZenith.copy(shared.cSkyZenithCobalt).lerp(shared.cSkyZenithDay, sunS);
      shared.tmpZenith.lerp(shared.cSkyZenithDark, skyDark);
      shared.tmpHoriz.copy(shared.cSkyHorizCobalt).lerp(shared.cSkyHorizWarm, sunS);
      shared.tmpHoriz.lerp(shared.cSkyHorizDark, skyDark);

      skyDomeRig.uZenith.value.copy(shared.tmpZenith);
      skyDomeRig.uHorizon.value.copy(shared.tmpHoriz);
      skyDomeRig.uSunTint.value.copy(shared.cSunDay).lerp(shared.cSunWarm, sunS);
      skyDomeRig.uSunIntensity.value = (0.68 + sunS * 0.34) * (1.0 - skyDark);
      skyDomeRig.uAuroraMix.value = aur * (1.0 - skyDark * 0.72);
    } else {
      skyDomeRig.mat.color.setHex(0xffffff).multiplyScalar(Math.max(0.04, 1.0 - skyDark * 0.96));
    }

    const massifFade = 1.0 - Math.max(0.0, Math.min(1.0, (p - 0.58) / 0.095));
    innerHorizon.mat.color.copy(shared.cHorizInnerDay).lerp(shared.cHorizDark, skyDark);
    outerHorizon.mat.color.copy(shared.cHorizOuterDay).lerp(shared.cHorizDark, skyDark);
    innerHorizon.mat.opacity = 0.56 * massifFade * (1.0 - skyDark * 0.85);
    outerHorizon.mat.opacity = 0.44 * massifFade * (1.0 - skyDark * 0.85);

    for (let gr = 0; gr < godRayMats.length; gr++) {
      const pulse = 0.88 + 0.12 * Math.sin(t * 0.9 + gr * 1.4);
      godRayMats[gr].opacity = (0.14 - gr * 0.02) * sunS * pulse * massifFade * (1.0 - skyDark);
    }

    summitPlume.update(t, massifFade);
    updateSnowField(t, cameraPos, massifFade * (1.0 - skyDark * 0.82));

    // Animate 5 Huge Living 3D Crystal Fly-Through Monument Titles
    const lub = Math.pow(Math.max(0.0, Math.sin(t * 2.8)), 10.0);
    const dub = Math.pow(Math.max(0.0, Math.sin(t * 2.8 - 0.52)), 14.0) * 0.65;
    const heartBeat = lub + dub;

    for (let i = 0; i < flyingCrystalTitles.length; i++) {
      const ft = flyingCrystalTitles[i];
      if (p < ft.pReveal || p > ft.pExit) {
        ft.group.scale.setScalar(0.0001);
        ft.frontMat.opacity = 0.0;
        ft.prismMat.opacity = 0.0;
        ft.backMat.opacity = 0.0;
        ft.ringMatOuter.opacity = 0.0;
        ft.ringMatInner.opacity = 0.0;
        continue;
      }

      const inRaw = Math.max(0.0, Math.min(1.0, (p - ft.pReveal) / 0.042));
      const outRaw = 1.0 - Math.max(0.0, Math.min(1.0, (p - (ft.pExit - 0.036)) / 0.036));
      const fadeIn = inRaw * inRaw * (3.0 - 2.0 * inRaw);
      const fadeOut = outRaw * outRaw * (3.0 - 2.0 * outRaw);

      // Silky camera-lens pass-through fade so the giant letters rush smoothly past the edges
      let camNearFade = 1.0;
      if (cameraPos) {
        const distCam = cameraPos.distanceTo(ft.basePos);
        camNearFade = Math.max(0.0, Math.min(1.0, (distCam - 1.8) / 4.2));
        camNearFade = camNearFade * camNearFade * (3.0 - 2.0 * camNearFade);
      }

      // Live Fly-Through Reaction: surges as VALKYRIE X1 punches right through the center!
      let flyThroughEnergy = 0.0;
      if (dronePos) {
        const distDrone = dronePos.distanceTo(ft.basePos);
        const prox = Math.max(0.0, Math.min(1.0, 1.0 - distDrone / 16.5));
        flyThroughEnergy = prox * prox * (3.0 - 2.0 * prox);
      }

      const masterAlpha = fadeIn * fadeOut * camNearFade;
      if (masterAlpha <= 0.005) {
        ft.group.scale.setScalar(0.0001);
        continue;
      }

      // Living Diamond-Heart floating bob, gentle 3D sway & heartbeat scale pulse
      const floatY = Math.sin(t * 1.25 + ft.index * 1.7) * 0.34;
      const swayX = Math.cos(t * 0.78 + ft.index * 1.1) * 0.24;
      ft.group.position.set(ft.basePos.x + swayX, ft.basePos.y + floatY, ft.basePos.z);

      ft.group.rotation.set(
        Math.sin(t * 0.65 + ft.index) * 0.05,
        Math.sin(t * 0.52 + ft.index * 1.4) * 0.14,
        Math.cos(t * 0.45 + ft.index) * 0.025
      );

      const livingScale =
        quoteBaseScale *
        (0.84 + fadeIn * 0.16) *
        (1.0 + heartBeat * 0.036 + flyThroughEnergy * 0.13);
      ft.group.scale.setScalar(Math.max(0.0001, livingScale));

      // Shimmering 3-slice parallax depth
      ft.frontMat.opacity = Math.min(1.0, masterAlpha * (0.94 + flyThroughEnergy * 0.06));
      ft.prismMat.opacity = Math.min(
        0.92,
        masterAlpha * (0.56 + heartBeat * 0.22 + flyThroughEnergy * 0.36)
      );
      ft.backMat.opacity = masterAlpha * 0.78;
      ft.prismMesh.position.z = -0.18 - flyThroughEnergy * 0.28;

      // Dual rotating crystal orbital rings — expand dramatically when VALKYRIE X1 flies through!
      const ringScaleOuter = 1.0 + heartBeat * 0.05 + flyThroughEnergy * 0.48;
      const ringScaleInner = 1.0 + heartBeat * 0.07 + flyThroughEnergy * 0.36;
      ft.ringOuter.scale.setScalar(ringScaleOuter);
      ft.ringOuter.rotation.z = t * 0.42 + ft.index;
      ft.ringOuter.rotation.x = 0.32 + Math.sin(t * 0.55 + ft.index) * 0.16;
      ft.ringMatOuter.opacity = masterAlpha * (0.34 + heartBeat * 0.14 + flyThroughEnergy * 0.34);

      ft.ringInner.scale.setScalar(ringScaleInner);
      ft.ringInner.rotation.z = -t * 0.58 - ft.index;
      ft.ringInner.rotation.y = -0.22 + Math.cos(t * 0.48 + ft.index) * 0.18;
      ft.ringMatInner.opacity = masterAlpha * (0.28 + heartBeat * 0.12 + flyThroughEnergy * 0.30);

      // Twinkling diamond starburst glints along the crystal text
      for (let g = 0; g < ft.glints.length; g++) {
        const gl = ft.glints[g];
        const tw = 0.32 + 0.68 * Math.pow(Math.max(0.0, Math.sin(t * 2.7 + gl.phase)), 4.0);
        gl.mat.opacity = masterAlpha * tw * (0.72 + flyThroughEnergy * 0.28);
        gl.sprite.scale.setScalar(1.05 + tw * 0.85 + flyThroughEnergy * 0.80);
      }
    }
  }

  function dispose() {
    isDisposed = true;
    try {
      satBundle.texture.dispose();
      outerDemNormalBundle.texture.dispose();
      heroSatBundle.texture.dispose();
      heroDemNormalBundle.texture.dispose();
      heroFeatherAlphaTex.dispose();
      horizonFadeTex.dispose();
      snowTex.dispose();
      titleStarTex.dispose();
      paperPlane.paperTex.dispose();
      blizzardTexA.dispose();
      blizzardTexB.dispose();
      everestGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map && obj.material.map !== glowTex) {
            obj.material.map.dispose();
          }
          obj.material.dispose();
        }
      });
    } catch (_) {}
  }

  return {
    everestGroup,
    syncResponsiveScale,
    updatePaperPrologue,
    updateOrbitalReveal,
    updateCinema,
    dispose
  };
}
