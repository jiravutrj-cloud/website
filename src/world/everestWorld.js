/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/everestWorld.js (Module 7 of 10 — Mount Everest Real-DEM
 *           Google Earth Level-B Multi-Patch LOD World & Himalayan Atmosphere)
 * Purpose : Renders Mount Everest (8,848.86m), Rongbuk Glacier & North Col at
 *           true Google Earth 3D fidelity using:
 *             • Dual-Tier Multi-Patch LOD:
 *                 - Tier 1 Outer Massif (24.64 km × 24.64 km, DEM z12 + ESRI z13)
 *                 - Tier 2 Hero Flight Corridor Patch (7.6 km × 12.6 km, extended
 *                   to wzMax = +116 so Valkyrie's ENTIRE descent is ultra-sharp,
 *                   DEM z13 + ESRI z14 -> z15 -> z16 ~1.5 m/pixel!)
 *             • 5-Tap Gaussian DEM Smoothing + 3×3 Sobel High-Pass Normal Map
 *               (eliminates square DEM staircasing & corrugated wave artifacts!)
 *             • Instant Frame-0 boot (<25ms) + Async Cooperative Shadow/Normal Bake
 *             • Unified Single-Sun IMAX Lighting (+0.76, +0.27, -0.34), Aerial
 *               Perspective Fog, Feathered Horizon Ring, Volumetric Summit Plume,
 *               God-Rays, Soft Alpine Snow & Unobstructed Diamond Heart Exit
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

// Tier 2 Level-B Dedicated Hero Corridor LOD Patch (~7.6 km × 12.6 km)
// Extended northward to wzMax = +116.0 so Valkyrie's ENTIRE atmospheric descent
// & North Col approach glides over razor-sharp high-density terrain (ZERO blur!)
const HERO_CENTER_X = -1.0;
const HERO_CENTER_Z = 4.0;
const HERO_WIDTH = 136.0;
const HERO_DEPTH = 224.0;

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
// 3. PROCEDURAL FALLBACK ELEVATION, FLIGHT CORRIDOR CLEARANCE & RELIEF SCALING
// ============================================================================

/**
 * High-fidelity synthetic Mount Everest + Rongbuk Glacier + North Col fallback
 * elevation in real meters (4,800m -> 8,848.86m) for instant Frame-0 rendering
 * and seamless offline resilience before AWS Terrarium DEM tiles arrive.
 */
function evalFallbackEverestMeters(wx, wz) {
  const dxSum = wx - EVEREST_SUMMIT_WX;
  const dzSum = wz - EVEREST_SUMMIT_WZ;
  const dSum = Math.hypot(dxSum * 0.92, dzSum * 0.96);

  // Everest North Face Pyramid (8,848.86m)
  const summitPyramid = 3650.0 * Math.exp(-Math.pow(dSum / 36.0, 1.38));

  // Changtse Peak (North-West of Everest, 7,543m)
  const dChang = Math.hypot((wx - 24.0) * 0.95, (wz + 32.0) * 0.95);
  const changtse = 2280.0 * Math.exp(-Math.pow(dChang / 32.0, 1.45));

  // Lhotse / Nuptse Flanking Wall & East Khartaphu Massif
  const dEast = Math.hypot((wx + 42.0) * 0.85, (wz + 12.0) * 0.78);
  const eastMassif = 2120.0 * Math.exp(-Math.pow(dEast / 44.0, 1.45));

  const dWest = Math.hypot((wx - 54.0) * 0.82, (wz - 34.0) * 0.75);
  const westMassif = 1980.0 * Math.exp(-Math.pow(dWest / 48.0, 1.45));

  // Rongbuk Glacial Valley trough running along x ≈ 0 from z = +120 down to z = -10
  const valleyHalfW = 14.0 + Math.max(0.0, (wz + 20.0) * 0.14);
  const valleyMask =
    Math.exp(-Math.pow((wx + Math.sin(wz * 0.03) * 3.2) / valleyHalfW, 2.0)) *
    Math.max(0.0, Math.min(1.0, (wz + 42.0) / 52.0));

  // Sharp Himalayan arête ridges (multi-octave ridged FBM)
  const n1 = 1.0 - Math.abs(cpuFbm(wx * 0.018 + 2.3, wz * 0.018 - 1.7, 4) * 2.0 - 1.0);
  const n2 = 1.0 - Math.abs(cpuFbm(wx * 0.048 - 4.1, wz * 0.048 + 3.2, 3) * 2.0 - 1.0);
  const ridgeDetail = Math.pow(Math.max(0.0, n1), 1.65) * 920.0 + n2 * 240.0;

  const baseElev =
    5120.0 +
    summitPyramid +
    changtse +
    eastMassif +
    westMassif +
    ridgeDetail -
    valleyMask * 940.0;

  return Math.max(4600.0, Math.min(8850.0, baseElev));
}

/**
 * Converts real elevation in meters (4,600m .. 8,850m) into dramatic Google Earth
 * 3D vertical relief (-20.0 -> +35.8 world units) with:
 *   • Sharp Himalayan arête boost above 5,800m
 *   • Narrow flight-corridor clearance so camera & Valkyrie NEVER clip ridges
 *   • Smooth southern taper (z < -104) opening a 100% clear Aurora/Diamond sky!
 */
function evalFlightCorridorCeiling(wx, wz) {
  if (wz > 125.0 || wz < -118.0) return 999.0;

  // Approximate camera rail centerline Y along Z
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
  const corridorHalfW = wz < -45.0 ? 5.2 : 7.8;
  if (latDist >= corridorHalfW * 2.4) return 999.0;

  const lateralT = Math.max(0.0, Math.min(1.0, (latDist - corridorHalfW * 0.45) / (corridorHalfW * 1.95)));
  const lateralEase = lateralT * lateralT * (3.0 - 2.0 * lateralT);
  const clearance = wz < -62.0 ? 2.4 : 4.2;
  return (railY - clearance) + lateralEase * 32.0;
}

function metersToWorldY(elevMeters, wx, wz) {
  const clampedM = Math.max(4400.0, Math.min(9000.0, elevMeters));
  const norm = (clampedM - 4750.0) / (8850.0 - 4750.0); // 0..1

  // Sharp Himalayan arête boost for high ridges > 5,800m
  const areteT = Math.max(0.0, (clampedM - 5800.0) / 3050.0);
  const areteBoost = Math.pow(areteT, 1.68) * 9.6;

  let wy = -20.0 + norm * 46.2 + areteBoost;

  // Enforce narrow safety clearance directly underneath flight corridor
  const ceilY = evalFlightCorridorCeiling(wx, wz);
  if (wy > ceilY) {
    wy = ceilY + (wy - ceilY) * 0.14;
  }

  // Smooth southern slope drop behind Everest Summit (wz < -104) so Aurora &
  // Diamond Crystal Heart collision remain 100% unobstructed by distant ridges!
  if (wz < -102.0) {
    const backT = Math.max(0.0, Math.min(1.0, (-102.0 - wz) / 48.0));
    const backEase = backT * backT * (3.0 - 2.0 * backT);
    wy = wy * (1.0 - backEase) + -26.0 * backEase;
  }

  // Soft outer rim drop to blend smoothly into aerial haze at extreme perimeter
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

/**
 * Downloads real AWS Terrain Tiles (Mapzen Terrarium RGB elevation encoding:
 * meters = R*256 + G + B/256 - 32768) covering `targetRect` at `zoom`, returning
 * a fast bilinear meter sampler `sampleMeters(wx, wz)`.
 */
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

  const results = await runBatchedSettled(taskFactories, 8, isDisposedFn);
  if (isDisposedFn && isDisposedFn()) return null;

  let loadedCount = 0;
  const fullW = tilesX * tilePx;
  const fullH = tilesY * tilePx;
  const cv = document.createElement('canvas');
  cv.width = fullW;
  cv.height = fullH;
  const ctx = cv.getContext('2d', { willReadFrequently: true });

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

/**
 * Streams live ESRI World Imagery satellite tiles into `canvas` with exact
 * 180° geographic orientation alignment matching our (East=-X, South=-Z) world!
 */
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

  ctx.save();
  // Lift shadowed alpine rock valleys slightly while preserving crisp glacier snow contrast
  ctx.filter = isOuterPass
    ? 'brightness(1.10) contrast(1.06) saturate(1.08)'
    : 'brightness(1.12) contrast(1.08) saturate(1.10)';

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (!r || r.status !== 'fulfilled' || !r.value) continue;

    const { tx, ty, img } = r.value;
    const lonWest = tileXToLon(tx, zoom);
    const lonEast = tileXToLon(tx + 1, zoom);
    const latNorth = tileYToLat(ty, zoom);
    const latSouth = tileYToLat(ty + 1, zoom);

    // Exact geographic-to-world projection:
    //   lonEast -> smaller wx (left of canvas) | lonWest -> larger wx (right of canvas)
    //   latSouth -> smaller wz (top of canvas) | latNorth -> larger wz (bottom of canvas)
    const pEastSouth = latLonToWorld(latSouth, lonEast);
    const pWestNorth = latLonToWorld(latNorth, lonWest);

    const pxLeft = ((pEastSouth.wx - canvasRect.wxMin) / canvasRect.width) * cw;
    const pxRight = ((pWestNorth.wx - canvasRect.wxMin) / canvasRect.width) * cw;
    const pyTop = ((pEastSouth.wz - canvasRect.wzMin) / canvasRect.depth) * ch;
    const pyBottom = ((pWestNorth.wz - canvasRect.wzMin) / canvasRect.depth) * ch;

    const pw = pxRight - pxLeft;
    const ph = pyBottom - pyTop;
    if (pw <= 0.1 || ph <= 0.1) continue;

    // Rotate tile 180° around its destination center so (West, North) aligns to (pxRight, pyBottom)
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

/**
 * Pre-allocates the 4K/2K satellite canvas painted immediately on Frame 0 with
 * a crisp 512×512 procedural Himalayan glacier/granite texture so terrain looks
 * rich and non-blurry from the very first millisecond before ESRI tiles stream in.
 */
function createInitialSatelliteCanvas(size = 2048, targetRect = OUTER_RECT) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');

  // Paint crisp 512×512 alpine glacier/granite texture on Frame 0 (zero blurry patches!)
  const lowSize = 512;
  const tmp = document.createElement('canvas');
  tmp.width = lowSize;
  tmp.height = lowSize;
  const tctx = tmp.getContext('2d');
  const img = tctx.createImageData(lowSize, lowSize);
  const d = img.data;

  for (let py = 0; py < lowSize; py++) {
    const wz = targetRect.wzMin + (py / (lowSize - 1)) * targetRect.depth;
    for (let px = 0; px < lowSize; px++) {
      const wx = targetRect.wxMin + (px / (lowSize - 1)) * targetRect.width;
      const m = evalFallbackEverestMeters(wx, wz);
      const nFine = cpuFbm(wx * 0.14 + 3.1, wz * 0.14 - 2.4, 3);
      const snowLine = 5650.0 + (nFine - 0.5) * 620.0;
      const snowT = Math.max(0.0, Math.min(1.0, (m - snowLine) / 920.0));

      // Natural Himalayan granite slate -> glacial ice -> bright alpine snow
      const rockR = 72 + nFine * 42;
      const rockG = 78 + nFine * 44;
      const rockB = 90 + nFine * 46;

      const snowR = 216 + nFine * 34;
      const snowG = 228 + nFine * 24;
      const snowB = 244 + nFine * 11;

      const idx = (py * lowSize + px) * 4;
      d[idx] = Math.round(rockR * (1.0 - snowT) + snowR * snowT);
      d[idx + 1] = Math.round(rockG * (1.0 - snowT) + snowG * snowT);
      d[idx + 2] = Math.round(rockB * (1.0 - snowT) + snowB * snowT);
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

/**
 * Pre-allocates an isotropic fine-grain neutral normal map (128, 128, 255)
 * ready to receive the pixel-level 3×3 Sobel High-Pass DEM Normal Map async.
 */
function createPreallocatedDemNormalCanvas(size = 1024) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = 'rgb(128, 128, 255)';
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(cv);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.anisotropy = 8;
  texture.needsUpdate = true;

  return { canvas: cv, texture };
}

/**
 * Soft quintic edge-feathering alphaMap for the Hero Corridor LOD Patch so it
 * blends 100% invisibly onto the Outer Massif with zero visible seams.
 */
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
    const edgeV = Math.min(smoothEdge(v / 0.18), smoothEdge((1.0 - v) / 0.18));
    for (let px = 0; px < size; px++) {
      const u = px / (size - 1);
      const edgeU = Math.min(smoothEdge(u / 0.18), smoothEdge((1.0 - u) / 0.18));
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

/**
 * Cooperatively bakes a pixel-level 3×3 Sobel High-Pass DEM Normal Map with
 * isotropic alpine micro-grain (ZERO corrugated stripes & ZERO DEM tile facets).
 */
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

  // Pass 1: Sample world heights into flat Float32Array cooperatively
  for (let py = 0; py < size; py++) {
    if (py % 16 === 0 && py > 0) {
      if (pauseCheckFn) await pauseCheckFn();
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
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

  // Pass 2: Smooth 3×3 Sobel High-Pass Detail + Fine Isotropic Alpine Grain
  // (Completely eliminates blocky 1-pixel DEM tile staircase/grid facets!)
  const macroR = size >= 2048 ? 10 : 6;
  const fineR = size >= 2048 ? 2 : 1;

  for (let py = 0; py < size; py++) {
    if (py % 12 === 0 && py > 0) {
      if (pauseCheckFn) await pauseCheckFn();
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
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

      // 3×3 Sobel gradient eliminates DEM quantization staircasing cleanly!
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

      // Subtle isotropic alpine granite/snow micro-grain (ZERO directional stripes!)
      const g0 = cpuNoise(wx * 1.15, wz * 1.15) * 0.65 + cpuNoise(wx * 2.8, wz * 2.8) * 0.35;
      const gx = cpuNoise(wx * 1.15 + 0.22, wz * 1.15) * 0.65 + cpuNoise(wx * 2.8 + 0.55, wz * 2.8) * 0.35;
      const gz = cpuNoise(wx * 1.15, wz * 1.15 + 0.22) * 0.65 + cpuNoise(wx * 2.8, wz * 2.8 + 0.55) * 0.35;
      slopeX += (gx - g0) * 0.22;
      slopeZ += (gz - g0) * 0.22;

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

/**
 * Smooth coordinate concentration warp for denser vertex resolution along the
 * central flight corridor while keeping northern descent slopes smooth.
 */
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
    // Gentle balanced density warp so northern descent ridges (z=+60..+116) stay ultra-smooth!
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
      // Upward (+Y) outward-facing winding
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

/**
 * Instant Frame-0 terrain vertex height & lightweight slope shading (<25ms, zero
 * raymarch stall on GPU boot!) so WebGPU/WebGL2 initializes smoothly immediately.
 */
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

    // Bright, clean initial alpine altitude gradient (refined async with sun raymarching)
    const altT = Math.max(0.0, Math.min(1.0, (wy + 16.0) / 52.0));
    colAttr.setXYZ(
      i,
      0.80 + altT * 0.20,
      0.84 + altT * 0.16,
      0.90 + altT * 0.10
    );
  }

  posAttr.needsUpdate = true;
  colAttr.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
}

/**
 * Cooperatively bakes Real-DEM vertex heights + 9-step Unified-Sun valley
 * self-shadowing (`MASTER_SUN_VEC`) into vertex colors in tiny async slices
 * so the 60 FPS WebGPU loop never hitches!
 */
async function bakeEverestTerrainAsync(
  geo,
  targetRect,
  sampleMetersFn,
  isDisposedFn,
  isMobile = false,
  pauseCheckFn = null
) {
  const posAttr = geo.attributes.position;
  const colAttr = geo.attributes.color;
  const count = posAttr.count;
  const cx = targetRect.centerX;
  const cz = targetRect.centerZ;

  const sunX = MASTER_SUN_VEC.x;
  const sunY = MASTER_SUN_VEC.y;
  const sunZ = MASTER_SUN_VEC.z;
  const raySteps = isMobile ? 5 : 9;
  const chunkSize = 768;

  // Pass 1: Update vertex Y positions from smoothed Real-DEM
  for (let i = 0; i < count; i++) {
    if (i % chunkSize === 0 && i > 0) {
      if (pauseCheckFn) await pauseCheckFn();
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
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

  // Pass 2: Soft Unified-Sun Raymarched Valley Shadows + Alpenglow Summit Lift
  for (let i = 0; i < count; i++) {
    if (i % chunkSize === 0 && i > 0) {
      if (pauseCheckFn) await pauseCheckFn();
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
    }
    const wx = posAttr.getX(i) + cx;
    const wz = posAttr.getZ(i) + cz;
    const wy = metersToWorldY(sampleMetersFn(wx, wz), wx, wz);
    posAttr.setY(i, wy);
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  geo.computeBoundingSphere();

  if (isDisposedFn && isDisposedFn()) return;
  const normAttr = geo.attributes.normal;

  // Pass 2: Soft Unified-Sun Raymarched Valley Shadows + Alpenglow Summit Lift
  for (let i = 0; i < count; i++) {
    if (i % chunkSize === 0 && i > 0) {
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
    }
    const wx = posAttr.getX(i) + cx;
    const wy = posAttr.getY(i);
    const wz = posAttr.getZ(i) + cz;
    const nx = normAttr.getX(i);
    const ny = normAttr.getY(i);
    const nz = normAttr.getZ(i);

    const ndl = Math.max(0.0, nx * sunX + ny * sunY + nz * sunZ);

    // Cast soft horizon occlusion ray toward MASTER_SUN_VEC
    let shadowOcc = 0.0;
    for (let s = 1; s <= raySteps; s++) {
      const dist = s * 3.8 + s * s * 0.42;
      const sx = wx + sunX * dist;
      const sz = wz + sunZ * dist;
      const rayY = wy + sunY * dist;
      const terrY = metersToWorldY(sampleMetersFn(sx, sz), sx, sz);
      if (terrY > rayY + 0.35) {
        shadowOcc = Math.max(shadowOcc, Math.min(1.0, (terrY - rayY) / 4.2));
        if (shadowOcc >= 0.96) break;
      }
    }

    // Keep shaded glaciers crisp alpine cobalt-white (never crushed muddy black!)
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

/**
 * Generates an anti-aliased high-DPI floating 3D IMAX typography plane.
 */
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

  // Subtle dark atmospheric legibility halo behind typography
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
// 7. SKY DOME, FEATHERED HORIZON RING, SUMMIT PLUME & SOFT ALPINE SNOW
// ============================================================================

/**
 * Generates an IMAX Rayleigh Atmospheric Sky Dome aligned to MASTER_SUN_VEC.
 * Uses TSL on Desktop WebGPU with a guaranteed mobile-safe Shader/Canvas fallback.
 */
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

      // Subtle atmospheric solar glow locked to MASTER_SUN_VEC (+0.76, +0.27, -0.34)
      const sunDirNode = vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z);
      const sunCos = max(float(0.0), dot(dir, sunDirNode));
      const sunHalo = pow(sunCos, float(18.0)).mul(0.52);
      const sunDisc = pow(sunCos, float(280.0)).mul(1.85);
      col = col.add(uSunTint.mul(sunHalo.add(sunDisc)).mul(uSunIntensity));

      // Polar Aurora upper-atmosphere tint during Act 04
      const auroraBand = smoothstep(0.05, 0.55, h).mul(uAuroraMix);
      col = mix(col, vec3(0.05, 0.24, 0.34), auroraBand.mul(0.55));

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
    // Crisp high-resolution Canvas Equirectangular Sky Dome (100% Mobile-Safe!)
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

/**
 * Generates a vertical alphaMap for distant Himalayan silhouette mountain rings
 * so their base dissolves seamlessly into Aerial Perspective haze (zero hard skirt!).
 */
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
      // Keep southern Diamond corridor slightly lower so sky stays open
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

/**
 * Creates a natural streaming Himalayan jet-stream snow plume blowing eastward
 * off the summit of Mount Everest (-X = East).
 */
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
        // Stream eastward (-X) in high-altitude Himalayan jet stream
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

/**
 * Creates a soft circular alpine snow particle texture (replaces boxy cubes!).
 */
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

/**
 * Generates a realistic heavy cotton-paper albedo texture with crisp folded
 * valley crease AO shading & subtle fiber grain for the opening paper airplane.
 */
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

  // Subtle cotton-paper micro-grain
  ctx.fillStyle = 'rgba(130, 152, 178, 0.045)';
  for (let i = 0; i < 420; i++) {
    const px = hash2D(i, 2.3) * size;
    const py = hash2D(i, 7.1) * size;
    ctx.fillRect(px, py, 2 + hash2D(i, 4.9) * 3, 1);
  }

  // Crisp origami fold crease line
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

/**
 * Generates a domain-warped FBM blowing snow-gust cloud texture with strict
 * circular edge-safe masking (ZERO hard edges) for the Himalayan blizzard storm.
 */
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

      const rawR = Math.hypot(nx, ny);
      const edgeT = Math.max(0.0, Math.min(1.0, (0.92 - rawR) / 0.44));
      const edgeSafe = edgeT * edgeT * (3.0 - 2.0 * edgeT);

      const wx = cpuFbm(nx * 2.6 + seedVal * 3.1, ny * 1.9 - seedVal, 3) - 0.5;
      const wy = cpuFbm(nx * 2.6 - seedVal + 4.2, ny * 1.9 + seedVal * 2.3, 3) - 0.5;
      const fbm = cpuFbm((nx + wx * 0.72) * 3.4 + seedVal, (ny + wy * 0.55) * 2.2, 4);

      const radial = Math.max(0.0, 1.0 - Math.pow(Math.hypot(nx * 0.85, ny * 1.15), 1.45));
      const dens = Math.max(0.0, Math.min(1.0, radial * (0.40 + fbm * 0.76) * edgeSafe));

      const bright = Math.max(0.0, Math.min(1.0, 0.56 - ny * 0.24 + (fbm - 0.5) * 0.24));
      const idx = (py * size + px) * 4;
      d[idx] = Math.round(218 + bright * 37);
      d[idx + 1] = Math.round(232 + bright * 23);
      d[idx + 2] = Math.round(246 + bright * 9);
      d[idx + 3] = Math.round(Math.pow(dens, 1.12) * 215);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds an authentic, crisp 3D Origami Classic Dart Paper Airplane:
 *   • Nose = +Z (+0.96) | Trailing Edge = -Z (-0.82) | Dorsal = +Y
 *   • Includes central V-fold grip keel, twin flexing dihedral delta wings,
 *     and folded wingtip stabilizers that cast soft 2048px shadows!
 */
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
      uvs.push(Math.max(0, Math.min(1, verts[i] * 0.75 + 0.5)), Math.max(0, Math.min(1, (verts[i + 2] + 0.85) / 1.85)));
    }
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    return geo;
  };

  const rig = new THREE.Group();
  rig.visible = true;
  rig.scale.setScalar(0.0001);

  // Central V-shaped grip keel (port & starboard belly fold walls)
  const keelGeo = makeTriGeo([
    // Port keel wall: nose -> bottom tail keel -> port inner crease
    0.0, 0.0, 0.96,   0.0, -0.22, -0.76,   -0.048, 0.015, -0.82,
    // Starboard keel wall: nose -> stbd inner crease -> bottom tail keel
    0.0, 0.0, 0.96,   0.048, 0.015, -0.82,   0.0, -0.22, -0.76,
    // Inner top nose fold tuck (gives authentic layered paper edge near nose)
    0.0, 0.008, 0.92,  -0.048, 0.015, -0.82,   0.048, 0.015, -0.82
  ]);
  const keelMesh = new THREE.Mesh(keelGeo, matKeel);
  keelMesh.castShadow = true;
  keelMesh.receiveShadow = true;
  rig.add(keelMesh);

  // Twin flexing dihedral delta wings + folded micro-winglet tips
  const wingPivots = [];
  [-1, 1].forEach((side) => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.048, 0.015, 0.0);
    rig.add(pivot);

    const wingVerts = side > 0
      ? [
          // Main delta wing face
          -0.048, -0.015, 0.96,   0.0, 0.0, -0.82,   0.56, 0.078, -0.84,
          // Subtle mid-fold reinforcement layer
          -0.048, -0.010, 0.94,   0.0, 0.006, -0.80,   0.26, 0.042, -0.83,
          // Folded upturned winglet tip crease
          0.34, 0.046, 0.06,   0.56, 0.078, -0.84,   0.64, 0.138, -0.82
        ]
      : [
          // Main delta wing face
          0.048, -0.015, 0.96,   -0.56, 0.078, -0.84,   0.0, 0.0, -0.82,
          // Subtle mid-fold reinforcement layer
          0.048, -0.010, 0.94,   -0.26, 0.042, -0.83,   0.0, 0.006, -0.80,
          // Folded upturned winglet tip crease
          -0.34, 0.046, 0.06,   -0.64, 0.138, -0.82,   -0.56, 0.078, -0.84
        ];

    const wMesh = new THREE.Mesh(makeTriGeo(wingVerts), matTop);
    wMesh.castShadow = true;
    wMesh.receiveShadow = true;
    pivot.add(wMesh);

    wingPivots.push({ pivot, side });
  });

  // Subtle sunlit paper rim point-light so the white origami folds glow delicately in storm clouds
  const rimLight = new THREE.PointLight(0xdff4ff, 0.45, 5.5, 2.0);
  rimLight.position.set(0.0, 0.45, 0.25);
  rig.add(rimLight);

  return { rig, wingPivots, paperTex };
}

// ============================================================================
// 8. MAIN EVEREST WORLD FACTORY (GOOGLE EARTH LEVEL-B MULTI-PATCH LOD)
// ============================================================================

/**
 * Creates the Google Earth Level-B Mount Everest & Himalayan Atmosphere World.
 * @param {{
 *   scene: THREE.Scene,
 *   glowTex: THREE.Texture,
 *   state: ReturnType<import('../config.js').createInitialState>
 * }} params
 */
export function createEverestWorld({ scene, glowTex, state }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const profile = state.ultra ? QUALITY_PROFILES.ultra : QUALITY_PROFILES.high;
  let isDisposed = false;

  // Permanent WebGPU-Safe Root Group (scaled to 0.0001 in Space Idle & Diamond Core)
  const everestGroup = new THREE.Group();
  everestGroup.visible = true;
  everestGroup.scale.setScalar(0.0001);
  scene.add(everestGroup);

  // Scene Aerial Perspective Fog (dynamically blended across Space -> Everest -> Aurora)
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

  // Subtle Golden Alpenglow God-Ray Shafts aligned to MASTER_SUN_VEC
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
  // --------------------------------------------------------------------------
  const outerSegX = isMobile ? 160 : state.ultra ? 304 : 208;
  const outerSegZ = isMobile ? 160 : state.ultra ? 304 : 208;
  const heroSegX = isMobile ? 160 : state.ultra ? 320 : 224;
  const heroSegZ = isMobile ? 208 : state.ultra ? 416 : 272;

  const everestGeo = createPreallocatedTerrainGeometry(outerSegX, outerSegZ, OUTER_RECT, true);
  const satBundle = createInitialSatelliteCanvas(!isMobile && state.ultra ? 4096 : 2048, OUTER_RECT);
  const outerDemNormalBundle = createPreallocatedDemNormalCanvas(1024);

  const heroGeo = createPreallocatedTerrainGeometry(heroSegX, heroSegZ, HERO_RECT, false);
  const heroSatBundle = createInitialSatelliteCanvas(!isMobile && state.ultra ? 4096 : 2048, HERO_RECT);
  const heroDemNormalBundle = createPreallocatedDemNormalCanvas(!isMobile && state.ultra ? 2048 : 1024);
  const heroFeatherAlphaTex = createCorridorFeatherAlphaTexture();

  // Instant Frame-0 procedural elevation (<25ms — zero GPU boot freeze!)
  bakeEverestTerrainFastFrame0(everestGeo, OUTER_RECT, evalFallbackEverestMeters);
  bakeEverestTerrainFastFrame0(heroGeo, HERO_RECT, evalFallbackEverestMeters);

  // Tier 1 Outer Massif Material (Refined Sobel normalScale -> crisp ridges, zero facets!)
  const everestMat = new THREE.MeshStandardMaterial({
    map: satBundle.texture,
    normalMap: outerDemNormalBundle.texture,
    normalScale: new THREE.Vector2(0.42, 0.42),
    vertexColors: true,
    color: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0x0b1a30),
    emissiveIntensity: 0.18,
    roughness: 0.82,
    metalness: 0.03,
    envMapIntensity: 0.56,
    fog: true
  });

  // Tier 2 Level-B Hero Corridor LOD Material (4K ESRI z16 + 2K Sobel DEM Normals + Feathered Alpha)
  const heroMat = new THREE.MeshStandardMaterial({
    map: heroSatBundle.texture,
    normalMap: heroDemNormalBundle.texture,
    normalScale: new THREE.Vector2(0.48, 0.48),
    alphaMap: heroFeatherAlphaTex,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
    vertexColors: true,
    color: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0x0b1a30),
    emissiveIntensity: 0.18,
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
  // 8C. Volumetric Summit Snow Plume, Soft Alpine Snow & 3D IMAX Quote Planes
  // --------------------------------------------------------------------------
  const summitPlume = createVolumetricSummitPlume(glowTex, isMobile);
  everestGroup.add(summitPlume.group);

  // Soft Glowing Circular Alpine Snowflakes (cleared gently around camera lens!)
  const snowTex = createSoftSnowflakeTex();
  const snowCount = isMobile ? 320 : Math.min(720, (profile && profile.snowCount) || 560);
  const snowGeo = new THREE.PlaneGeometry(0.24, 0.24);
  const snowMat = new THREE.MeshBasicMaterial({
    map: snowTex,
    color: 0xf4f9ff,
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const snowMesh = new THREE.InstancedMesh(snowGeo, snowMat, snowCount);
  snowMesh.frustumCulled = false;
  snowMesh.renderOrder = 5;
  everestGroup.add(snowMesh);

  const snowSeeds = [];
  for (let i = 0; i < snowCount; i++) {
    snowSeeds.push({
      ox: (hash2D(i, 1.3) - 0.5) * 62.0,
      oy: (hash2D(i, 4.7) - 0.5) * 28.0,
      oz: (hash2D(i, 8.1) - 0.5) * 66.0,
      speedY: 1.4 + hash2D(i, 2.9) * 1.9,
      driftX: -1.8 - hash2D(i, 6.5) * 2.2,
      scale: 0.55 + hash2D(i, 9.3) * 0.95,
      phase: hash2D(i, 3.7) * Math.PI * 2.0
    });
  }
  const snowDummy = new THREE.Object3D();

  // Elevated 3D IMAX Quote Planes (positioned safely above camera rail — zero clip!)
  const ridgeQuoteSpec = (IMAX_QUOTES && IMAX_QUOTES.ridge) || {
    main: 'A VISION OF\nLIFE BEYOND LIMITS',
    sub: 'ORGAN CLOUD 2.0 • RAJAVITHI HOSPITAL'
  };
  const everestQuoteSpec = (IMAX_QUOTES && IMAX_QUOTES.everest) || {
    main: '“ORGAN CLOUD 2.0\nONE DONOR. EIGHT LIVES.”',
    sub: 'RAJAVITHI HOSPITAL • MOUNT EVEREST 8,848.86M'
  };

  const ridgeQuoteMesh = createImaxQuotePlane({
    ...ridgeQuoteSpec,
    width: 22.0,
    height: 6.4,
    position: [0.0, 29.8, 56.0]
  });
  everestGroup.add(ridgeQuoteMesh);

  const everestQuoteMesh = createImaxQuotePlane({
    ...everestQuoteSpec,
    width: 24.0,
    height: 7.0,
    position: [-1.0, 44.2, -78.0]
  });
  everestGroup.add(everestQuoteMesh);

  // Opening 3D Origami Paper Airplane & Volumetric Himalayan Blizzard Storm Rig
  // Permanently mounted & tucked via scale(0.0001) after the Match-Cut to Data Center
  const paperPlane = createOrigamiPaperPlane();
  everestGroup.add(paperPlane.rig);
  const paperDummy = new THREE.Object3D();

  const blizzardTexA = createBlizzardWispTex(1.9);
  const blizzardTexB = createBlizzardWispTex(6.4);
  const blizzardGroup = new THREE.Group();
  blizzardGroup.visible = true;
  blizzardGroup.scale.setScalar(0.0001);
  everestGroup.add(blizzardGroup);

  const blizzardPuffCount = isMobile ? 20 : 36;
  const blizzardPuffs = [];
  for (let b = 0; b < blizzardPuffCount; b++) {
    const bMat = new THREE.SpriteMaterial({
      map: b % 2 === 0 ? blizzardTexA : blizzardTexB,
      color: b % 3 === 0 ? 0xdbeeff : 0xf4f9ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    const sp = new THREE.Sprite(bMat);
    sp.renderOrder = 5;
    blizzardGroup.add(sp);
    blizzardPuffs.push({
      sprite: sp,
      mat: bMat,
      isVortex: b < 12,
      phase: b / blizzardPuffCount,
      ox: (hash2D(b, 1.9) - 0.5) * 34.0,
      oy: (hash2D(b, 4.3) - 0.5) * 18.0,
      oz: (hash2D(b, 7.7) - 0.5) * 28.0,
      speed: 0.55 + hash2D(b, 3.1) * 0.65,
      size: 4.5 + hash2D(b, 8.3) * 7.8,
      rotSeed: hash2D(b, 5.2) * Math.PI * 2.0
    });
  }

  // --------------------------------------------------------------------------
  // 8D. ASYNC GOOGLE EARTH LEVEL-B HYDRATION PIPELINE (ZERO FRAME-0 STALL!)
  //     1. Instant Frame-0 Fallback Already Visible
  //     2. Stream Real AWS Terrarium DEM z12 (Outer) + z13 (Hero Corridor)
  //     3. 5-Tap Gaussian DEM Anti-Aliasing + Cooperative Shadow & Sobel Normal Bake
  //     4. Progressive ESRI Satellite Imagery:
  //          Pass 1: Outer z12 -> Pass 2: Hero z14 -> Pass 3: Outer z13
  //          -> Pass 4: Hero z15 (covering full descent wzMax=+108!)
  //          -> Pass 5 (Desktop Ultra): Hero North Face FPV z16 (~1.5m/px!)
  // --------------------------------------------------------------------------
  async function hydrateGoogleEarthLevelB() {
    const waitWhilePrologueActive = async () => {
      while (!isDisposed && state && state.phase === 'paper_prologue') {
        await new Promise((resolve) => setTimeout(resolve, 220));
      }
    };

    try {
      // Wait cleanly while Pearl Gate or the Paper Airplane Prologue is active so
      // zero 4K canvas uploads or DEM shadow bakes compete with the soaring glide!
      // Full 4K DEM + ESRI z15/z16 hydrates smoothly during the 28s Orbital Launch.
      while (
        !isDisposed &&
        state &&
        (state.phase === 'pearl_gate' || state.phase === 'paper_prologue')
      ) {
        await new Promise((resolve) => setTimeout(resolve, 240));
      }
      if (isDisposed) return;

      // Allow transition frame into Launch Bay to settle cleanly before streaming
      await new Promise((resolve) => setTimeout(resolve, 260));
      if (isDisposed) return;

      // Fast initial satellite pass (Zoom 12 Outer + Zoom 14 Hero) while DEM downloads
      const dem12Promise = loadAwsTerrariumDem(12, OUTER_RECT, () => isDisposed).catch(() => null);
      const dem13Promise = loadAwsTerrariumDem(13, HERO_RECT, () => isDisposed).catch(() => null);

      await waitWhilePrologueActive();
      await streamEsriSatelliteIntoCanvas(
        satBundle.canvas,
        satBundle.texture,
        12,
        () => isDisposed,
        OUTER_RECT,
        OUTER_RECT,
        true
      );
      if (isDisposed) return;

      await waitWhilePrologueActive();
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

      const [dem12, dem13] = await Promise.all([dem12Promise, dem13Promise]);
      if (isDisposed) return;
      await waitWhilePrologueActive();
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

      // Cooperatively bake both meshes + Pixel-Level Sobel High-Pass DEM Normal Maps
      await bakeEverestTerrainAsync(
        heroGeo,
        HERO_RECT,
        sampleBestMeters,
        () => isDisposed,
        isMobile,
        waitWhilePrologueActive
      );
      if (isDisposed) return;

      await bakeEverestTerrainAsync(
        everestGeo,
        OUTER_RECT,
        sampleBestMeters,
        () => isDisposed,
        isMobile,
        waitWhilePrologueActive
      );
      if (isDisposed) return;

      // Bake razor-sharp Pixel-Level Sobel High-Pass DEM Normal Maps (zero square artifacts!)
      await bakeHighPassDemNormalMapAsync(
        heroDemNormalBundle.canvas,
        heroDemNormalBundle.texture,
        HERO_RECT,
        sampleBestMeters,
        () => isDisposed,
        0.92,
        waitWhilePrologueActive
      );
      if (isDisposed) return;

      await bakeHighPassDemNormalMapAsync(
        outerDemNormalBundle.canvas,
        outerDemNormalBundle.texture,
        OUTER_RECT,
        sampleBestMeters,
        () => isDisposed,
        0.78,
        waitWhilePrologueActive
      );
      if (isDisposed) return;

      // Pass 3: Crisp Outer Massif ESRI Satellite Zoom 13 (full 24.64km panorama)
      await waitWhilePrologueActive();
      await streamEsriSatelliteIntoCanvas(
        satBundle.canvas,
        satBundle.texture,
        13,
        () => isDisposed,
        OUTER_RECT,
        OUTER_RECT,
        true
      );
      if (isDisposed) return;

      // Pass 4: Google Earth Level-B Hero Corridor ESRI Satellite Zoom 15 (~2.5m/pixel!)
      // Covers full descent zone (wzMax: 108) -> Camp 2 -> North Col -> Everest Summit!
      const z15CorridorRect = isMobile
        ? { wxMin: -36.0, wxMax: 34.0, wzMin: -96.0, wzMax: 84.0 }
        : { wxMin: -52.0, wxMax: 50.0, wzMin: -102.0, wzMax: 108.0 };

      await waitWhilePrologueActive();
      await streamEsriSatelliteIntoCanvas(
        heroSatBundle.canvas,
        heroSatBundle.texture,
        15,
        () => isDisposed,
        z15CorridorRect,
        HERO_RECT,
        false
      );
      if (isDisposed) return;

      // Pass 5 (Desktop Ultra): Ultra-Crisp Everest North Face FPV Focus Zoom 16 (~1.5m/pixel!)
      if (!isMobile && state.ultra) {
        await waitWhilePrologueActive();
        const z16FpvRect = {
          wxMin: -22.0,
          wxMax: 20.0,
          wzMin: -92.0,
          wzMax: -34.0
        };
        await streamEsriSatelliteIntoCanvas(
          heroSatBundle.canvas,
          heroSatBundle.texture,
          16,
          () => isDisposed,
          z16FpvRect,
          HERO_RECT,
          false
        );
      }
    } catch (err) {
      console.warn('[everestWorld] Real-DEM/ESRI streaming notice (fallback intact):', err);
    }
  }

  // Launch background Google Earth streaming immediately without blocking Frame 0
  hydrateGoogleEarthLevelB();

  // --------------------------------------------------------------------------
  // 8E. ATMOSPHERE COLOR PALETTES & SHARED SCRATCH COLORS (ZERO GC CHURN)
  // --------------------------------------------------------------------------
  const shared = {
    cFogAlpenglow: new THREE.Color(0x88a5c8),
    cFogCobalt: new THREE.Color(0x7ca2cf),
    cFogBlizzard: new THREE.Color(0xb8cce0),
    cFogAurora: new THREE.Color(0x0b1f38),
    cFogSpace: new THREE.Color(0x040914),
    cSkyZenithDay: new THREE.Color(0x0e2854),
    cSkyZenithCobalt: new THREE.Color(0x0a224d),
    cSkyZenithBlizzard: new THREE.Color(0x4a698c),
    cSkyZenithDark: new THREE.Color(0x030814),
    cSkyHorizWarm: new THREE.Color(0xb6c8dc),
    cSkyHorizCobalt: new THREE.Color(0x96b6dc),
    cSkyHorizBlizzard: new THREE.Color(0xcbdced),
    cSkyHorizDark: new THREE.Color(0x08182e),
    cSunWarm: new THREE.Color(0xffc994),
    cSunDay: new THREE.Color(0xf4f9ff),
    cHorizInnerDay: new THREE.Color(0x7493ba),
    cHorizOuterDay: new THREE.Color(0x9cb6d6),
    cHorizDark: new THREE.Color(0x09182c),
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
    snowMat.opacity = (0.52 + blz * 0.36) * alpha;

    const wrapX = 62.0;
    const wrapY = 28.0;
    const wrapZ = 66.0;
    const windBoostX = 1.0 + blz * 6.8;
    const updraftY = blz * 9.5;

    for (let i = 0; i < snowCount; i++) {
      const s = snowSeeds[i];
      let dx = (((s.ox + t * s.driftX * windBoostX) % wrapX) + wrapX) % wrapX - wrapX * 0.5;
      // Calm falling snow reverses into howling upward blizzard updraft when storm surges!
      let dy = (((s.oy + t * (-s.speedY + updraftY)) % wrapY) + wrapY) % wrapY - wrapY * 0.5;
      let dz = (((s.oz + t * blz * 4.5 + Math.sin(t * 0.7 + s.phase) * 2.2) % wrapZ) + wrapZ) % wrapZ - wrapZ * 0.5;

      // Clear snowflakes smoothly from immediate camera lens (< 4.5u)
      const distSq = dx * dx + dy * dy + dz * dz;
      const lensClear = distSq < 20.25 ? Math.max(0.0001, Math.sqrt(distSq) / 4.5) : 1.0;

      snowDummy.position.set(cameraPos.x + dx, cameraPos.y + dy, cameraPos.z + dz);
      snowDummy.rotation.set(0, 0, t * (0.8 + blz * 4.0) + s.phase);
      const sx = s.scale * lensClear * (1.0 + blz * 1.45);
      const sy = s.scale * lensClear * (1.0 - blz * 0.20);
      snowDummy.scale.set(sx, sy, 1.0);
      snowDummy.updateMatrix();
      snowMesh.setMatrixAt(i, snowDummy.matrix);
    }
    snowMesh.instanceMatrix.needsUpdate = true;
  }

  // --------------------------------------------------------------------------
  // 8F. PUBLIC LIFECYCLE CONTROLLERS (100% COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function syncResponsiveScale(aspect) {
    quoteBaseScale = aspect < 0.95 ? Math.max(0.54, Math.min(0.92, aspect * 1.12)) : 1.0;
    ridgeQuoteMesh.scale.setScalar(quoteBaseScale);
    everestQuoteMesh.scale.setScalar(quoteBaseScale);
  }

  /**
   * Drives the Opening Poetic Prologue:
   *   1. 3D Origami Paper Airplane gently gliding & swaying in Mount Everest canyon
   *   2. Fierce Himalayan snowstorm (blizzard) sweeps in, lifting the paper plane
   *      soaring skyward before the storm-whiteout Match-Cut to the Data Center!
   */
  function updatePaperPrologue({ dt, t, prologueData, cameraPos }) {
    void dt;
    if (!prologueData) return;

    const blz = Math.max(0.0, Math.min(1.0, prologueData.blizzardIntensity || 0.0));
    const soar = Math.max(0.0, Math.min(1.0, prologueData.soarProgress || 0.0));

    everestGroup.scale.setScalar(1.0);
    if (cameraPos) {
      skyDomeRig.mesh.position.copy(cameraPos);
    }

    // Atmosphere shifts smoothly from crisp Golden-Hour Everest -> Howling Himalayan Blizzard
    shared.tmpFog.copy(shared.cFogAlpenglow).lerp(shared.cFogBlizzard, blz);
    scene.background.copy(shared.tmpFog);
    sceneFog.color.copy(shared.tmpFog);
    sceneFog.density = 0.0029 + blz * 0.0078;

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

    // Position & Orient 3D Origami Paper Airplane with aero wing-flutter in storm gusts
    paperPlane.rig.scale.setScalar(0.95);
    paperPlane.rig.position.copy(prologueData.paperPos);
    paperDummy.position.copy(prologueData.paperPos);
    paperDummy.lookAt(prologueData.paperLook);
    // Negative local X rotation pitches nose (+Z) UPWARD into the sky
    paperDummy.rotateX(-(prologueData.paperPitch || 0.0));
    paperDummy.rotateZ(prologueData.paperRoll || 0.0);
    paperPlane.rig.quaternion.copy(paperDummy.quaternion);

    for (let w = 0; w < paperPlane.wingPivots.length; w++) {
      const wp = paperPlane.wingPivots[w];
      const flutter =
        (0.012 + blz * 0.085) * Math.sin(t * (6.5 + blz * 18.0) + wp.side * 0.6);
      wp.pivot.rotation.z = wp.side * (0.04 + soar * 0.06 + flutter);
    }

    // Volumetric FBM Himalayan Blizzard Gusts & Updraft Vortex around the Paper Airplane
    if (blz > 0.01 && cameraPos) {
      blizzardGroup.scale.setScalar(1.0);
      for (let b = 0; b < blizzardPuffCount; b++) {
        const bp = blizzardPuffs[b];
        const life = (bp.phase + t * bp.speed * (0.75 + blz * 1.15)) % 1.0;
        const env = Math.sin(life * Math.PI);

        if (bp.isVortex) {
          // Swirling updraft snow-mist lifting the paper airplane skyward!
          const ang = life * 7.5 + b * 0.85 + t * 2.8;
          const rad = 1.6 + life * (3.8 + soar * 3.5);
          bp.sprite.position.set(
            prologueData.paperPos.x + Math.cos(ang) * rad,
            prologueData.paperPos.y - 2.4 + life * 9.5,
            prologueData.paperPos.z + Math.sin(ang) * rad * 0.85
          );
          const sc = (2.6 + life * 4.8) * (0.75 + blz * 0.55);
          bp.sprite.scale.set(sc * 1.35, sc * 0.92, 1.0);
          bp.mat.rotation = bp.rotSeed + life * 2.8;
          bp.mat.opacity = Math.min(0.46, env * 0.42 * blz);
        } else {
          // Sweeping mountain blizzard clouds rushing diagonally across the canyon
          const gx = cameraPos.x + bp.ox + (0.5 - life) * 38.0;
          const gy = cameraPos.y + bp.oy - 4.0 + life * 16.0;
          const gz = cameraPos.z - 6.0 + bp.oz * 0.55;
          const distCam = Math.hypot(gx - cameraPos.x, gy - cameraPos.y, gz - cameraPos.z);
          const nearGuard = Math.max(0.0, Math.min(1.0, (distCam - 3.0) / 4.2));
          bp.sprite.position.set(gx, gy, gz);
          const sc = bp.size * (0.75 + life * 0.75);
          bp.sprite.scale.set(sc * 1.6, sc * 0.95, 1.0);
          bp.mat.rotation = bp.rotSeed - life * 1.4;
          bp.mat.opacity = Math.min(0.42, env * 0.36 * blz * nearGuard);
        }
      }
    } else {
      blizzardGroup.scale.setScalar(0.0001);
      for (let b = 0; b < blizzardPuffCount; b++) {
        blizzardPuffs[b].mat.opacity = 0.0;
      }
    }

    // Keep cinema quotes hidden during the poetic opening prologue
    ridgeQuoteMesh.material.opacity = 0.0;
    everestQuoteMesh.material.opacity = 0.0;
  }

  /**
   * Smoothly reveals the real Mount Everest massif beneath the stratosphere
   * during Phase A2 (Orbital Re-Entry -> Low-G Aerobraking Flare -> Everest).
   */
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

    // Keep SkyDome centered on camera so horizon never clips
    if (cameraPos) {
      skyDomeRig.mesh.position.copy(cameraPos);
    }

    // Blend Space Void -> Crisp Golden Himalayan Alpenglow Atmosphere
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

    // Keep 3D cinema quotes tucked cleanly during orbital entry
    ridgeQuoteMesh.material.opacity = 0.0;
    everestQuoteMesh.material.opacity = 0.0;
  }

  /**
   * Drives Phase B (01 RIDGE -> 02 PANORAMA -> 03 EVEREST FPV -> 04 AURORA /
   * DIAMOND HEART COLLISION) and cleanly tucks the entire massif via
   * scale(0.0001) at p >= 0.665 so the Diamond Heart collision sky is 100% open!
   */
  function updateCinema({
    t,
    p,
    cameraPos,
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

    // Dynamic Aerial Perspective Background & Fog across all 5 Acts
    shared.tmpFog.copy(shared.cFogCobalt).lerp(shared.cFogAlpenglow, sunS);
    shared.tmpFog.lerp(shared.cFogAurora, aur * 0.85);
    shared.tmpFog.lerp(shared.cFogSpace, dark * 0.92);
    scene.background.copy(shared.tmpFog);
    sceneFog.color.copy(shared.tmpFog);
    sceneFog.density = (0.0032 - cob * 0.0005) * (1.0 - dark * 0.72) + aur * 0.0009;

    // Cleanly tuck the mountain world away before close-up Diamond Heart collision (p >= 0.665)
    if (p >= 0.665) {
      everestGroup.scale.setScalar(0.0001);
      ridgeQuoteMesh.material.opacity = 0.0;
      everestQuoteMesh.material.opacity = 0.0;
      return;
    }

    everestGroup.scale.setScalar(1.0);
    if (cameraPos) {
      skyDomeRig.mesh.position.copy(cameraPos);
    }

    // Update Sky Dome colors smoothly across Alpenglow -> Cobalt -> Polar Aurora
    if (skyDomeRig.isTsl) {
      shared.tmpZenith.copy(shared.cSkyZenithCobalt).lerp(shared.cSkyZenithDay, sunS);
      shared.tmpZenith.lerp(shared.cSkyZenithDark, dark);
      shared.tmpHoriz.copy(shared.cSkyHorizCobalt).lerp(shared.cSkyHorizWarm, sunS);
      shared.tmpHoriz.lerp(shared.cSkyHorizDark, dark);

      skyDomeRig.uZenith.value.copy(shared.tmpZenith);
      skyDomeRig.uHorizon.value.copy(shared.tmpHoriz);
      skyDomeRig.uSunTint.value.copy(shared.cSunDay).lerp(shared.cSunWarm, sunS);
      skyDomeRig.uSunIntensity.value = (0.68 + sunS * 0.34) * (1.0 - dark * 0.92);
      skyDomeRig.uAuroraMix.value = aur;
    } else {
      skyDomeRig.mat.color.setHex(0xffffff).multiplyScalar(1.0 - dark * 0.86);
    }

    const massifFade = 1.0 - Math.max(0.0, Math.min(1.0, (p - 0.59) / 0.075));
    innerHorizon.mat.color.copy(shared.cHorizInnerDay).lerp(shared.cHorizDark, dark);
    outerHorizon.mat.color.copy(shared.cHorizOuterDay).lerp(shared.cHorizDark, dark);
    innerHorizon.mat.opacity = 0.56 * massifFade;
    outerHorizon.mat.opacity = 0.44 * massifFade;

    for (let gr = 0; gr < godRayMats.length; gr++) {
      const pulse = 0.88 + 0.12 * Math.sin(t * 0.9 + gr * 1.4);
      godRayMats[gr].opacity = (0.14 - gr * 0.02) * sunS * pulse * massifFade;
    }

    summitPlume.update(t, massifFade);
    updateSnowField(t, cameraPos, massifFade * (1.0 - dark * 0.75));

    // Crisp 3D IMAX Quote Fades (fade out BEFORE camera reaches plane — zero text collision!)
    const ridgeFade =
      Math.max(0.0, Math.min(1.0, (p - 0.035) / 0.032)) *
      (1.0 - Math.max(0.0, Math.min(1.0, (p - 0.115) / 0.030)));
    ridgeQuoteMesh.material.opacity = 0.94 * ridgeFade;
    ridgeQuoteMesh.scale.setScalar(ridgeFade > 0.01 ? quoteBaseScale : 0.0001);

    const everestFade =
      Math.max(0.0, Math.min(1.0, (p - 0.435) / 0.035)) *
      (1.0 - Math.max(0.0, Math.min(1.0, (p - 0.525) / 0.030)));
    everestQuoteMesh.material.opacity = 0.94 * everestFade;
    everestQuoteMesh.scale.setScalar(everestFade > 0.01 ? quoteBaseScale : 0.0001);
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
