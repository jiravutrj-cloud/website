/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/everestWorld.js (Module 7 of 10 — Google Earth Level-B Multi-Patch LOD)
 * Purpose : Renders Mount Everest (27.988121°N, 86.924975°E, 8,848.86m) using
 *           a true Google Earth Dual-Tier Multi-Patch LOD architecture:
 *             • Outer Massif (24.64 × 24.64 km): AWS DEM z12 + ESRI Satellite z13
 *             • Hero Flight Corridor Patch (6.94 × 10.75 km): Dedicated 4K Canvas
 *               Atlas streaming AWS DEM z13 (~16.9m/px) + ESRI Satellite z14 ->
 *               z15 -> z16 (~1.5m/px over Everest North Face FPV!)
 *             • Pixel-Level High-Pass DEM Slope Normal Map (2048px Desktop /
 *               1024px Mobile) revealing sub-vertex couloirs & granite arêtes
 *             • Non-blocking cooperative async shadow/normal baking (zero UI stall)
 *             • Unified-Sun (+0.76, +0.27, -0.34) Raymarched DEM Shadows,
 *               Aerial Perspective FogExp2, Volumetric Sun God-Rays, subtle
 *               Anamorphic Lens Flare, Mobile-Safe Sky Dome, 3D IMAX Quotes,
 *               and WebGPU-safe permanent particle pools.
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  positionLocal,
  vec2,
  vec3,
  float,
  mix,
  dot,
  normalize,
  smoothstep,
  clamp,
  abs,
  pow,
  exp,
  fract,
  floor,
  max,
  min
} from 'three/tsl';
import { IMAX_QUOTES } from '../config.js';

// ============================================================================
// 1. REAL-WORLD EVEREST GEOGRAPHY, WEB MERCATOR PROJECTION & UNIFIED SUN
//    Exact Summit: 27.988121°N, 86.924975°E (8,848.86m)
//    Flight Direction: North (Rongbuk Glacier, +Z) -> South (Everest Summit, -Z)
//    Unified Sun Vector: (+0.76, +0.27, -0.34) — identical across Orbit & Everest!
// ============================================================================
const EVEREST_LAT_DEG = 27.988121;
const EVEREST_LON_DEG = 86.924975;

const SUMMIT_WORLD_X = -3.5;
const SUMMIT_WORLD_Z = -72.0;
const WORLD_SUMMIT_Y = 35.8;

const MASTER_SUN_VEC = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

// Unified Hero Real-DEM Terrain Footprint (440x440 world units = ~24.64 km x 24.64 km)
const WORLD_CENTER_X = 0.0;
const WORLD_CENTER_Z = 10.0;
const WORLD_WIDTH = 440.0;
const WORLD_DEPTH = 440.0;
const METERS_PER_UNIT = 56.0;

const OUTER_RECT = Object.freeze({
  centerX: WORLD_CENTER_X,
  centerZ: WORLD_CENTER_Z,
  width: WORLD_WIDTH,
  depth: WORLD_DEPTH,
  wxMin: WORLD_CENTER_X - WORLD_WIDTH * 0.5,
  wxMax: WORLD_CENTER_X + WORLD_WIDTH * 0.5,
  wzMin: WORLD_CENTER_Z - WORLD_DEPTH * 0.5,
  wzMax: WORLD_CENTER_Z + WORLD_DEPTH * 0.5
});

// Level-B Dedicated Hero Corridor LOD Patch (~6.94 km x 10.75 km)
// Covers Rongbuk Glacier -> Camp 2 -> North Col -> Everest North Face -> Summit Pyramid
const HERO_CENTER_X = -1.0;
const HERO_CENTER_Z = -12.0;
const HERO_WIDTH = 124.0;
const HERO_DEPTH = 192.0;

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

// Exact Web Mercator normalized [0..1] scale at Everest's latitude
const EARTH_CIRCUMFERENCE_M = 40075016.686;
const EVEREST_LAT_RAD = (EVEREST_LAT_DEG * Math.PI) / 180.0;
const COS_EVEREST_LAT = Math.cos(EVEREST_LAT_RAD);
const MERC_SPAN_PER_WORLD_UNIT = METERS_PER_UNIT / (EARTH_CIRCUMFERENCE_M * COS_EVEREST_LAT);

const SUMMIT_MERC_X = (EVEREST_LON_DEG + 180.0) / 360.0;
const SUMMIT_MERC_Y =
  (1.0 - Math.log(Math.tan(EVEREST_LAT_RAD) + 1.0 / COS_EVEREST_LAT) / Math.PI) * 0.5;

// Moving North -> South along -Z:
//   • World -Z = South -> Mercator Y INCREASES
//   • World -X = East  -> Mercator X INCREASES (looking South: East is on the left / -X!)
function worldToMercX(wx) {
  return SUMMIT_MERC_X - (wx - SUMMIT_WORLD_X) * MERC_SPAN_PER_WORLD_UNIT;
}

function worldToMercY(wz) {
  return SUMMIT_MERC_Y - (wz - SUMMIT_WORLD_Z) * MERC_SPAN_PER_WORLD_UNIT;
}

function mercXToWorldX(mx) {
  return SUMMIT_WORLD_X - (mx - SUMMIT_MERC_X) / MERC_SPAN_PER_WORLD_UNIT;
}

function mercYToWorldZ(my) {
  return SUMMIT_WORLD_Z - (my - SUMMIT_MERC_Y) / MERC_SPAN_PER_WORLD_UNIT;
}

// ============================================================================
// 2. COOPERATIVE ASYNC SCHEDULER, NOISE & ELEVATION SHAPING HELPERS
// ============================================================================
function yieldToMainThread() {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function runBatchedSettled(taskFactories, concurrency = 10, isDisposedFn = null) {
  const results = new Array(taskFactories.length);
  let cursor = 0;

  async function worker() {
    while (cursor < taskFactories.length) {
      if (isDisposedFn && isDisposedFn()) return;
      const idx = cursor++;
      try {
        const val = await taskFactories[idx]();
        results[idx] = { status: 'fulfilled', value: val };
      } catch (err) {
        results[idx] = { status: 'rejected', reason: err };
      }
    }
  }

  const workerCount = Math.min(concurrency, taskFactories.length);
  const workers = [];
  for (let w = 0; w < workerCount; w++) workers.push(worker());
  await Promise.all(workers);
  return results;
}

function cpuHash21(x, y) {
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
  const a = cpuHash21(ix, iy);
  const b = cpuHash21(ix + 1, iy);
  const c = cpuHash21(ix, iy + 1);
  const d = cpuHash21(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy * (1.0 - ux) + (d - b) * ux * uy;
}

function cpuFbm(xIn, yIn, oct = 4) {
  let x = xIn;
  let y = yIn;
  let v = 0.0;
  let amp = 0.52;
  for (let i = 0; i < oct; i++) {
    v += cpuNoise(x, y) * amp;
    const nx = x * 1.96 - y * 0.68 + 4.1;
    const ny = x * 0.68 + y * 1.96 + 6.7;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return v;
}

function cpuRidged(xIn, yIn, oct = 4) {
  let x = xIn;
  let y = yIn;
  let v = 0.0;
  let amp = 0.56;
  let freq = 1.0;
  for (let i = 0; i < oct; i++) {
    const n = 1.0 - Math.abs(cpuNoise(x * freq, y * freq) * 2.0 - 1.0);
    v += n * n * amp;
    const nx = x * 0.8 - y * 0.6 + 3.7;
    const ny = x * 0.6 + y * 0.8 + 5.1;
    x = nx;
    y = ny;
    freq *= 2.06;
    amp *= 0.48;
  }
  return v;
}

/**
 * Non-linear grid coordinate warper concentrating vertex density smoothly
 * around the flight corridor and Mount Everest North Face pyramid.
 */
function warpCoord(t, focus = 0.5, strength = 0.25) {
  const c = Math.max(0.0, Math.min(1.0, t));
  const d = c - focus;
  const pull = d * (1.0 - strength * Math.exp(-d * d * 7.5));
  const rawMin = -focus * (1.0 - strength * Math.exp(-focus * focus * 7.5));
  const rawMax =
    (1.0 - focus) * (1.0 - strength * Math.exp(-(1.0 - focus) * (1.0 - focus) * 7.5));
  return Math.max(0.0, Math.min(1.0, (pull - rawMin) / Math.max(0.0001, rawMax - rawMin)));
}

/**
 * Instant Frame-0 Procedural Everest North Face Elevation Fallback (in meters)
 * displayed immediately before AWS Terrarium DEM tiles finish downloading.
 */
function evalFallbackEverestMeters(wx, wz) {
  const px = wx - SUMMIT_WORLD_X;
  const pz = wz - SUMMIT_WORLD_Z;

  // Everest Summit Pyramid (8,848.86m) + Northeast Ridge + West Ridge
  const everestCore =
    3680.0 * Math.exp(-Math.pow(Math.hypot(px * 0.86, pz * 0.90) / 30.0, 1.32));
  const neRidge =
    2850.0 *
    Math.exp(-Math.pow(Math.abs(pz - px * 0.52) / 11.5, 1.42)) *
    Math.exp(-Math.pow((px + 18.0) / 36.0, 2.0));
  const westRidge =
    2960.0 *
    Math.exp(-Math.pow(Math.abs(pz + px * 0.44) / 12.2, 1.42)) *
    Math.exp(-Math.pow((px - 26.0) / 40.0, 2.0));

  // Changtse Peak (~7,543m) across the North Col saddle (north of Everest)
  const changtse =
    2380.0 * Math.exp(-Math.pow(Math.hypot((wx + 4.0) * 0.85, (wz + 14.0) * 0.85) / 24.0, 1.48));
  // Khumbutse & Lingtren flanks along Rongbuk Valley walls
  const westWall =
    2450.0 * Math.exp(-Math.pow(Math.hypot((wx - 56.0) * 0.72, (wz - 22.0) * 0.72) / 36.0, 1.46));
  const eastWall =
    2520.0 * Math.exp(-Math.pow(Math.hypot((wx + 58.0) * 0.70, (wz - 12.0) * 0.72) / 38.0, 1.46));
  // Lhotse & Nuptse South Massif behind Everest
  const lhotse =
    3280.0 * Math.exp(-Math.pow(Math.hypot((wx + 24.0) * 0.84, (wz + 124.0) * 0.88) / 32.0, 1.38));

  // Rongbuk Glacial Valley trough along the flight corridor (+Z approach)
  const valleyCarve =
    980.0 *
    Math.exp(-Math.pow(wx / 22.0, 2.0)) *
    Math.max(0.0, Math.min(1.0, (wz + 26.0) / 86.0));

  const baseRelief = Math.max(
    everestCore,
    neRidge,
    westRidge,
    changtse,
    westWall,
    eastWall,
    lhotse
  );

  const detailScale = Math.min(1.0, baseRelief / 1100.0);
  const ridges =
    cpuRidged(wx * 0.055, wz * 0.055, 5) * (760.0 * detailScale) +
    cpuRidged(wx * 0.16, wz * 0.16, 3) * (240.0 * detailScale);

  return Math.max(4650.0, Math.min(8950.0, 5080.0 + baseRelief + ridges - valleyCarve));
}

/**
 * Computes narrow flight-corridor clearance ceiling so camera & Valkyrie never
 * clip through steep DEM peaks while leaving surrounding Himalayan spires untouched.
 */
function evalFlightCorridorCeiling(wx, wz) {
  if (wz < -118.0 || wz > 125.0) return 999.0;
  const distCenterX = Math.abs(wx + 0.8);
  if (distCenterX > 22.0) return 999.0;

  let trackY;
  if (wz > 44.0) {
    const k = Math.max(0, Math.min(1, (92.0 - wz) / 48.0));
    trackY = 18.2 + k * 11.0;
  } else if (wz > -22.0) {
    const k = Math.max(0, Math.min(1, (44.0 - wz) / 66.0));
    trackY = 29.2 + k * 7.0;
  } else if (wz > -74.0) {
    const k = Math.max(0, Math.min(1, (-22.0 - wz) / 52.0));
    trackY = 36.2 + k * 3.0;
  } else {
    const k = Math.max(0, Math.min(1, (-74.0 - wz) / 44.0));
    trackY = 39.2 - k * 15.0;
  }

  // Keep terrain comfortably ~5.2u below camera spline directly underneath the narrow flight path
  const safeFloorY = trackY - 5.2;
  const lateralMask = Math.max(0.0, Math.min(1.0, (distCenterX - 6.5) / 15.5));
  const smoothLat = lateralMask * lateralMask * (3.0 - 2.0 * lateralMask);
  return safeFloorY + smoothLat * 48.0;
}

/**
 * Converts real elevation in meters (4,600m..8,850m) into dramatic Himalayan
 * 3D world-Y relief (-20.0 -> +35.8) with sharp high-altitude arête boosting,
 * clean south drop-off past the summit toward Diamond Heart, and smooth outer skirt.
 */
function metersToWorldY(elevMeters, wx, wz) {
  const clampedM = Math.max(4300.0, Math.min(9050.0, elevMeters));

  // Amplify crisp Alpine arêtes above 5,800m for sharp Google Earth Himalayan relief
  const highFactor = Math.max(0.0, (clampedM - 5800.0) / 3050.0);
  const areteBoostM = Math.pow(highFactor, 1.38) * 440.0;

  // Map 4,700m -> -18.5u and 8,849m (+ boost) -> +35.8u
  let y = -18.5 + ((clampedM + areteBoostM - 4700.0) / 4590.0) * 54.3;

  // Enforce narrow flight corridor clearance directly beneath the camera track
  const corridorCeil = evalFlightCorridorCeiling(wx, wz);
  if (y > corridorCeil) {
    y = corridorCeil + (y - corridorCeil) * 0.16;
  }

  // Smoothly slope terrain down south of Everest Summit (z < -104) so Aurora & Diamond Heart stay clear
  if (wz < -104.0) {
    const southDrop = Math.max(0.0, Math.min(1.0, (-104.0 - wz) / 62.0));
    const sDrop = southDrop * southDrop * (3.0 - 2.0 * southDrop);
    y = y * (1.0 - sDrop) + -20.0 * sDrop;
  }

  // Soft outer perimeter taper into the glacial valley basin floor (-19.5u)
  const rx = Math.abs((wx - WORLD_CENTER_X) / (WORLD_WIDTH * 0.5));
  const rz = Math.abs((wz - WORLD_CENTER_Z) / (WORLD_DEPTH * 0.5));
  const edgeMax = Math.max(rx, rz);
  if (edgeMax > 0.80) {
    const edgeT = Math.max(0.0, Math.min(1.0, (edgeMax - 0.80) / 0.20));
    const edgeEase = edgeT * edgeT * (3.0 - 2.0 * edgeT);
    y = y * (1.0 - edgeEase) + -19.5 * edgeEase;
  }

  return Math.max(-20.0, Math.min(37.5, y));
}

// ============================================================================
// 3. CORS TILE LOADER, AWS TERRARIUM DEM (z12/z13) & ESRI SATELLITE (z12..z16)
// ============================================================================
function loadCorsImage(url, timeoutMs = 15000) {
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
        reject(new Error(`Tile load failed: ${url}`));
      }
    };
    img.src = url;
  });
}

function getTerrainTileBounds(zoom, focusRect = null) {
  const n = Math.pow(2, zoom);
  const rect = focusRect || OUTER_RECT;

  const mxA = worldToMercX(rect.wxMin);
  const mxB = worldToMercX(rect.wxMax);
  const myA = worldToMercY(rect.wzMin);
  const myB = worldToMercY(rect.wzMax);

  const mxMin = Math.min(mxA, mxB);
  const mxMax = Math.max(mxA, mxB);
  const myMin = Math.min(myA, myB);
  const myMax = Math.max(myA, myB);

  return {
    n,
    txMin: Math.floor(mxMin * n),
    txMax: Math.floor(mxMax * n),
    tyMin: Math.floor(myMin * n),
    tyMax: Math.floor(myMax * n)
  };
}

/**
 * Downloads real AWS Terrarium DEM tiles (Zoom 12 Outer or Zoom 13 Hero Corridor)
 * via concurrency-limited Promise.allSettled and decodes RGB -> real elevation
 * in meters into a bilinear-samplable Float32 grid.
 */
async function fetchTerrariumDemGrid(zoom = 12, focusRect = null, isDisposedFn = null) {
  const bounds = getTerrainTileBounds(zoom, focusRect);
  const cols = bounds.txMax - bounds.txMin + 1;
  const rows = bounds.tyMax - bounds.tyMin + 1;
  const tileSize = 256;

  const taskFactories = [];
  for (let ty = bounds.tyMin; ty <= bounds.tyMax; ty++) {
    for (let tx = bounds.txMin; tx <= bounds.txMax; tx++) {
      const tX = tx;
      const tY = ty;
      const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zoom}/${tX}/${tY}.png`;
      taskFactories.push(() =>
        loadCorsImage(url, 14000).then((img) => ({ tx: tX, ty: tY, img }))
      );
    }
  }

  const results = await runBatchedSettled(taskFactories, 10, isDisposedFn);
  if (isDisposedFn && isDisposedFn()) return null;

  let loadedCount = 0;

  const fullW = cols * tileSize;
  const fullH = rows * tileSize;
  const cv = document.createElement('canvas');
  cv.width = fullW;
  cv.height = fullH;
  const ctx = cv.getContext('2d', { willReadFrequently: true });

  // Neutral 5,400m Terrarium fill in case any single edge tile fails
  ctx.fillStyle = 'rgb(149, 24, 0)';
  ctx.fillRect(0, 0, fullW, fullH);

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (r && r.status === 'fulfilled' && r.value) {
      const { tx, ty, img } = r.value;
      const dx = (tx - bounds.txMin) * tileSize;
      const dy = (ty - bounds.tyMin) * tileSize;
      ctx.drawImage(img, dx, dy, tileSize, tileSize);
      loadedCount++;
    }
  }

  if (loadedCount === 0) return null;

  const imgData = ctx.getImageData(0, 0, fullW, fullH).data;
  const elevGrid = new Float32Array(fullW * fullH);

  for (let p = 0, q = 0; p < elevGrid.length; p++, q += 4) {
    const r = imgData[q];
    const g = imgData[q + 1];
    const b = imgData[q + 2];
    const meters = r * 256.0 + g + b / 256.0 - 32768.0;
    elevGrid[p] = Number.isFinite(meters) ? Math.max(2500.0, Math.min(9100.0, meters)) : 5400.0;
  }

  function sampleMeters(wx, wz) {
    const mx = worldToMercX(wx) * bounds.n;
    const my = worldToMercY(wz) * bounds.n;
    const fx = (mx - bounds.txMin) * tileSize - 0.5;
    const fy = (my - bounds.tyMin) * tileSize - 0.5;

    const x0 = Math.max(0, Math.min(fullW - 2, Math.floor(fx)));
    const y0 = Math.max(0, Math.min(fullH - 2, Math.floor(fy)));
    const txFrac = Math.max(0, Math.min(1, fx - x0));
    const tyFrac = Math.max(0, Math.min(1, fy - y0));

    const i00 = y0 * fullW + x0;
    const i10 = i00 + 1;
    const i01 = i00 + fullW;
    const i11 = i01 + 1;

    const h0 = elevGrid[i00] + (elevGrid[i10] - elevGrid[i00]) * txFrac;
    const h1 = elevGrid[i01] + (elevGrid[i11] - elevGrid[i01]) * txFrac;
    return h0 + (h1 - h0) * tyFrac;
  }

  return { sampleMeters, loadedCount, totalCount: taskFactories.length };
}

/**
 * Streams ESRI World Imagery real satellite tiles via concurrency-controlled
 * Promise.allSettled and composites them pixel-for-pixel (180° Mercator-aligned)
 * onto either the Outer 24.64km canvas or the dedicated Level-B Hero Corridor 4K canvas.
 */
async function streamEsriSatelliteIntoCanvas(
  canvas,
  tex,
  zoom,
  isDisposedFn,
  focusRect = null,
  targetRect = OUTER_RECT,
  featherBorder = false
) {
  const bounds = getTerrainTileBounds(zoom, focusRect || targetRect);
  const wxLeft = targetRect.wxMin;
  const wzTop = targetRect.wzMin;
  const rectW = targetRect.width;
  const rectD = targetRect.depth;
  const cw = canvas.width;
  const ch = canvas.height;

  const taskFactories = [];
  for (let ty = bounds.tyMin; ty <= bounds.tyMax; ty++) {
    for (let tx = bounds.txMin; tx <= bounds.txMax; tx++) {
      const tX = tx;
      const tY = ty;
      const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${tY}/${tX}`;
      taskFactories.push(() =>
        loadCorsImage(url, 16000).then((img) => ({ tx: tX, ty: tY, img }))
      );
    }
  }

  const results = await runBatchedSettled(taskFactories, 10, isDisposedFn);
  if (isDisposedFn && isDisposedFn()) return 0;

  const ctx = canvas.getContext('2d');
  let loaded = 0;

  ctx.save();
  // Crisp Google Earth alpine de-haze & natural snow/granite micro-contrast
  ctx.filter = 'contrast(1.14) saturate(1.10) brightness(1.04)';

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (!r || r.status !== 'fulfilled' || !r.value) continue;

    const { tx, ty, img } = r.value;
    const mx0 = tx / bounds.n;
    const mx1 = (tx + 1) / bounds.n;
    const my0 = ty / bounds.n;
    const my1 = (ty + 1) / bounds.n;

    const tileWxMin = mercXToWorldX(mx1);
    const tileWxMax = mercXToWorldX(mx0);
    const tileWzMin = mercYToWorldZ(my1);
    const tileWzMax = mercYToWorldZ(my0);

    const px0 = ((tileWxMin - wxLeft) / rectW) * cw;
    const px1 = ((tileWxMax - wxLeft) / rectW) * cw;
    const py0 = ((tileWzMin - wzTop) / rectD) * ch;
    const py1 = ((tileWzMax - wzTop) / rectD) * ch;

    const pw = px1 - px0;
    const ph = py1 - py0;

    // 180° flip aligns North-up satellite tiles to South-facing (-Z) world coordinates
    ctx.save();
    ctx.translate(px0 + pw, py0 + ph);
    ctx.scale(-1, -1);
    ctx.drawImage(img, -0.5, -0.5, pw + 1.0, ph + 1.0);
    ctx.restore();
    loaded++;
  }

  ctx.restore();

  if (loaded > 0 && featherBorder) {
    const gEdge = ctx.createRadialGradient(
      cw * 0.5,
      ch * 0.5,
      cw * 0.37,
      cw * 0.5,
      ch * 0.5,
      cw * 0.53
    );
    gEdge.addColorStop(0.0, 'rgba(130, 158, 192, 0.0)');
    gEdge.addColorStop(1.0, 'rgba(130, 158, 192, 0.48)');
    ctx.fillStyle = gEdge;
    ctx.fillRect(0, 0, cw, ch);
  }

  if (loaded > 0) {
    tex.needsUpdate = true;
  }

  return loaded;
}

// ============================================================================
// 4. PROCEDURAL FALLBACK SATELLITE CANVAS, CORRIDOR ALPHA & PIXEL DEM NORMALS
// ============================================================================
function createInitialSatelliteCanvas(size = 2048, targetRect = OUTER_RECT) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');

  // Paint instant alpine glacier/granite texture on Frame 0 (offline-safe)
  const lowSize = 256;
  const tmp = document.createElement('canvas');
  tmp.width = lowSize;
  tmp.height = lowSize;
  const tctx = tmp.getContext('2d');
  const img = tctx.createImageData(lowSize, lowSize);
  const d = img.data;

  const wxLeft = targetRect.wxMin;
  const wzTop = targetRect.wzMin;
  const rectW = targetRect.width;
  const rectD = targetRect.depth;

  for (let py = 0; py < lowSize; py++) {
    const wz = wzTop + (py / (lowSize - 1)) * rectD;
    for (let px = 0; px < lowSize; px++) {
      const wx = wxLeft + (px / (lowSize - 1)) * rectW;
      const elev = evalFallbackEverestMeters(wx, wz);
      const ex = evalFallbackEverestMeters(wx + 2.2, wz) - elev;
      const ez = evalFallbackEverestMeters(wx, wz + 2.2) - elev;
      const slope = 1.0 / Math.sqrt(1.0 + (ex * ex + ez * ez) * 0.00028);

      const nRock = cpuRidged(wx * 0.09, wz * 0.09, 3);
      const strata = Math.sin(elev * 0.025 + nRock * 4.5) * 0.5 + 0.5;

      const snowK = Math.max(
        0,
        Math.min(1, (slope - 0.52) * 3.1 + (nRock - 0.5) * 0.45 + (elev - 6200) * 0.00008)
      );
      const yb = Math.exp(-Math.pow((elev - 8350) / 180, 2)) * 0.42;

      let rr = 48 + strata * 34 + nRock * 28;
      let gg = 56 + strata * 34 + nRock * 26;
      let bb = 72 + strata * 36 + nRock * 24;

      rr = rr * (1 - yb) + 146 * yb;
      gg = gg * (1 - yb) + 132 * yb;
      bb = bb * (1 - yb) + 114 * yb;

      const glacierK = Math.max(0, Math.min(1, (5900 - elev) / 700)) * 0.45;
      const snowR = 236 * (1 - glacierK) + 178 * glacierK;
      const snowG = 242 * (1 - glacierK) + 214 * glacierK;
      const snowB = 250 * (1 - glacierK) + 242 * glacierK;

      const idx = (py * lowSize + px) * 4;
      d[idx] = Math.round(rr + (snowR - rr) * snowK);
      d[idx + 1] = Math.round(gg + (snowG - gg) * snowK);
      d[idx + 2] = Math.round(bb + (snowB - bb) * snowK);
      d[idx + 3] = 255;
    }
  }

  tctx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tmp, 0, 0, size, size);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 16;
  tex.needsUpdate = true;

  return { canvas: cv, texture: tex };
}

/**
 * Generates a soft smoothstep perimeter feather alphaMap for the Hero Corridor
 * LOD Patch so its outer 12% dissolves seamlessly into the 24.64km outer massif.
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
    return c * c * (3.0 - 2.0 * c);
  };

  for (let py = 0; py < size; py++) {
    const v = py / (size - 1);
    const edgeV = Math.min(smoothEdge(v / 0.12), smoothEdge((1.0 - v) / 0.12));
    for (let px = 0; px < size; px++) {
      const u = px / (size - 1);
      const edgeU = Math.min(smoothEdge(u / 0.12), smoothEdge((1.0 - u) / 0.12));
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
 * Allocates a pre-bound tangent-space DEM Normal Map CanvasTexture (flat neutral
 * #8080ff on Frame 0) that gets hydrated asynchronously with pixel-level
 * High-Pass DEM Slope Normals + isotropic alpine granite micro-relief!
 */
function createPreallocatedDemNormalCanvas(size = 1024) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = 'rgb(128, 128, 255)';
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return { canvas: cv, texture: tex };
}

/**
 * Asynchronously bakes a true Pixel-Level High-Pass DEM Normal Map (2048px on
 * Desktop Ultra, 1024px on Mobile) from the real AWS Terrarium DEM grid:
 *   • Extracts sub-vertex ridges, couloirs, snow flutes & rock ribs via
 *     high-pass decomposition so macro vertex normals are NEVER double-counted!
 *   • Blends subtle isotropic alpine granite micro-grain (ZERO corrugated stripes!)
 *   • Yields cooperatively every 48 rows so the 60 FPS WebGPU loop never stalls!
 */
async function bakeHighPassDemNormalMapAsync(
  canvas,
  tex,
  targetRect,
  sampleMetersFn,
  isDisposedFn,
  strength = 1.45
) {
  const size = canvas.width;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const wxLeft = targetRect.wxMin;
  const wzTop = targetRect.wzMin;
  const rectW = targetRect.width;
  const rectD = targetRect.depth;

  const stepWx = rectW / (size - 1);
  const stepWz = rectD / (size - 1);

  // Pass 1: Sample exact world-Y heightfield into Float32 grid (chunked async)
  const hGrid = new Float32Array(size * size);
  for (let py = 0; py < size; py++) {
    const wz = wzTop + (py / (size - 1)) * rectD;
    const rowOff = py * size;
    for (let px = 0; px < size; px++) {
      const wx = wxLeft + (px / (size - 1)) * rectW;
      hGrid[rowOff + px] = metersToWorldY(sampleMetersFn(wx, wz), wx, wz);
    }
    if ((py & 63) === 63) {
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
    }
  }

  // Pass 2: Compute High-Pass Detail + Isotropic Granite Micro-Grain -> Tangent-Space Normal
  const macroR = size >= 2048 ? 6 : 4;
  const inv2StepWx = 0.5 / stepWx;
  const inv2StepWz = 0.5 / stepWz;

  for (let py = 0; py < size; py++) {
    const ym = Math.max(0, py - 1);
    const yp = Math.min(size - 1, py + 1);
    const yMb = Math.max(0, py - macroR);
    const yPb = Math.min(size - 1, py + macroR);
    const wz = wzTop + (py / (size - 1)) * rectD;
    const rowOff = py * size;

    for (let px = 0; px < size; px++) {
      const xm = Math.max(0, px - 1);
      const xp = Math.min(size - 1, px + 1);
      const xMb = Math.max(0, px - macroR);
      const xPb = Math.min(size - 1, px + macroR);
      const wx = wxLeft + (px / (size - 1)) * rectW;

      const fineDx = (hGrid[rowOff + xp] - hGrid[rowOff + xm]) * inv2StepWx;
      const fineDz = (hGrid[yp * size + px] - hGrid[ym * size + px]) * inv2StepWz;

      const macroDx = (hGrid[rowOff + xPb] - hGrid[rowOff + xMb]) / ((xPb - xMb) * stepWx || 1.0);
      const macroDz = (hGrid[yPb * size + px] - hGrid[yMb * size + px]) / ((yPb - yMb) * stepWz || 1.0);

      let slopeX = (fineDx - macroDx * 0.72) * strength;
      let slopeZ = (fineDz - macroDz * 0.72) * strength;

      // Subtle isotropic alpine granite/snow micro-grain (ZERO directional stripes!)
      const g0 = cpuNoise(wx * 0.85, wz * 0.85) * 0.65 + cpuNoise(wx * 2.1, wz * 2.1) * 0.35;
      const gx = cpuNoise(wx * 0.85 + 0.25, wz * 0.85) * 0.65 + cpuNoise(wx * 2.1 + 0.6, wz * 2.1) * 0.35;
      const gz = cpuNoise(wx * 0.85, wz * 0.85 + 0.25) * 0.65 + cpuNoise(wx * 2.1, wz * 2.1 + 0.6) * 0.35;
      slopeX += (gx - g0) * 0.26;
      slopeZ += (gz - g0) * 0.26;

      // Tangent-space normal for PlaneGeometry rotated -PI/2 around X:
      //   nx_tan = -dy/dwx, ny_tan = +dy/dwz, nz_tan = 1.0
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

    if ((py & 47) === 47) {
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
    }
  }

  ctx.putImageData(img, 0, 0);
  tex.needsUpdate = true;
}

// ============================================================================
// 5. IN-PLACE DEM GEOMETRY, RAYMARCHED ALPINE SHADOWS & CAVITY AO BAKER
// ============================================================================
function createPreallocatedTerrainGeometry(segX, segZ, targetRect = OUTER_RECT, useFocusWarp = true) {
  const geo = new THREE.PlaneGeometry(targetRect.width, targetRect.depth, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const posAttr = geo.attributes.position;
  const uvAttr = geo.attributes.uv;
  const count = posAttr.count;

  // Pre-allocate vertex color buffer before Frame 1 (WebGPU pipeline stability!)
  const colorArray = new Float32Array(count * 3);
  colorArray.fill(1.0);
  geo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

  const wxLeft = targetRect.wxMin;
  const wzTop = targetRect.wzMin;
  const cols = segX + 1;
  const rows = segZ + 1;

  for (let iz = 0; iz < rows; iz++) {
    const tz = iz / segZ;
    const wzNorm = useFocusWarp ? warpCoord(tz, 0.42, 0.28) : warpCoord(tz, 0.36, 0.16);
    const wz = wzTop + wzNorm * targetRect.depth;

    for (let ix = 0; ix < cols; ix++) {
      const tx = ix / segX;
      const wxNorm = useFocusWarp ? warpCoord(tx, 0.5, 0.30) : warpCoord(tx, 0.5, 0.14);
      const wx = wxLeft + wxNorm * targetRect.width;

      const idx = iz * cols + ix;
      posAttr.setXYZ(idx, wx - targetRect.centerX, 0.0, wz - targetRect.centerZ);
      uvAttr.setXY(idx, wxNorm, 1.0 - wzNorm);
    }
  }

  posAttr.needsUpdate = true;
  uvAttr.needsUpdate = true;
  return geo;
}

/**
 * Computes Raymarched Golden Alpenglow mountain shadows (locked to MASTER_SUN_VEC)
 * + Multi-scale Laplacian Cavity AO for a single terrain vertex.
 */
function shadeEverestVertex(
  i,
  posAttr,
  normAttr,
  colAttr,
  targetRect,
  sampleMetersFn,
  sunX,
  sunY,
  sunZ,
  raySteps
) {
  const wx = posAttr.getX(i) + targetRect.centerX;
  const wy = posAttr.getY(i);
  const wz = posAttr.getZ(i) + targetRect.centerZ;

  const nx = normAttr.getX(i);
  const ny = normAttr.getY(i);
  const nz = normAttr.getZ(i);

  // 5A. Multi-scale Laplacian Cavity AO (crisp ridges vs recessed couloirs)
  const hL1 = metersToWorldY(sampleMetersFn(wx - 2.0, wz), wx - 2.0, wz);
  const hR1 = metersToWorldY(sampleMetersFn(wx + 2.0, wz), wx + 2.0, wz);
  const hB1 = metersToWorldY(sampleMetersFn(wx, wz - 2.0), wx, wz - 2.0);
  const hF1 = metersToWorldY(sampleMetersFn(wx, wz + 2.0), wx, wz + 2.0);
  const avgLocal = (hL1 + hR1 + hB1 + hF1) * 0.25;

  const hL2 = metersToWorldY(sampleMetersFn(wx - 7.0, wz), wx - 7.0, wz);
  const hR2 = metersToWorldY(sampleMetersFn(wx + 7.0, wz), wx + 7.0, wz);
  const hB2 = metersToWorldY(sampleMetersFn(wx, wz - 7.0), wx, wz - 7.0);
  const hF2 = metersToWorldY(sampleMetersFn(wx, wz + 7.0), wx, wz + 7.0);
  const avgMacro = (hL2 + hR2 + hB2 + hF2) * 0.25;

  const ridgeConvex = (wy - avgLocal) * 0.36 + (wy - avgMacro) * 0.14;
  const cavityAO = Math.max(0.56, Math.min(1.06, 0.88 + ridgeConvex * 0.24));

  // 5B. Raymarched Soft Penumbra Terrain Self-Shadowing against Real DEM Peaks
  let shadowOcc = 0.0;
  for (let s = 0; s < raySteps.length; s++) {
    const dist = raySteps[s];
    const sx = wx + sunX * dist;
    const sz = wz + sunZ * dist;
    const rayY = wy + sunY * dist;
    const terrainY = metersToWorldY(sampleMetersFn(sx, sz), sx, sz);
    const diff = terrainY - rayY;
    if (diff > 0.05) {
      const occ = Math.min(1.0, diff / (1.4 + dist * 0.055));
      if (occ > shadowOcc) shadowOcc = occ;
      if (shadowOcc >= 0.96) break;
    }
  }

  const ndl = Math.max(0.0, nx * sunX + ny * sunY + nz * sunZ);
  const sunVis = (1.0 - shadowOcc * 0.78) * Math.min(1.0, 0.30 + ndl * 1.18);

  // 5C. Altitude-Based Golden Alpenglow & Luminous Himalayan Sapphire Shadow Palette
  const altNorm = Math.max(0.0, Math.min(1.0, (wy - -14.0) / 48.0));
  const steepRock = Math.max(0.0, Math.min(1.0, (0.80 - ny) * 2.1));

  const shR = 0.52 + altNorm * 0.10;
  const shG = 0.64 + altNorm * 0.10;
  const shB = 0.86 + altNorm * 0.08;

  const warmK = altNorm * 0.58 + (1.0 - steepRock) * 0.22;
  const litR = 0.98 + warmK * 0.02;
  const litG = 0.96 - warmK * 0.01;
  const litB = 0.94 - warmK * 0.06;

  let r = (shR + (litR - shR) * sunVis) * cavityAO;
  let g = (shG + (litG - shG) * sunVis) * cavityAO;
  let b = (shB + (litB - shB) * sunVis) * cavityAO;

  const valleyMist = Math.max(0.0, Math.min(1.0, (-8.0 - wy) / 14.0)) * 0.32;
  r = r * (1.0 - valleyMist) + 0.72 * valleyMist;
  g = g * (1.0 - valleyMist) + 0.82 * valleyMist;
  b = b * (1.0 - valleyMist) + 0.94 * valleyMist;

  colAttr.setXYZ(
    i,
    Math.max(0.28, Math.min(1.0, r)),
    Math.max(0.34, Math.min(1.0, g)),
    Math.max(0.44, Math.min(1.0, b))
  );
}

function bakeEverestTerrainInPlace(
  geo,
  sampleMetersFn,
  targetRect = OUTER_RECT,
  isHeroPatch = false
) {
  const posAttr = geo.attributes.position;
  const colAttr = geo.attributes.color;
  const count = posAttr.count;

  let peakWorldX = SUMMIT_WORLD_X;
  let peakWorldY = WORLD_SUMMIT_Y;
  let peakWorldZ = SUMMIT_WORLD_Z;
  let maxSummitSearchY = -999.0;

  for (let i = 0; i < count; i++) {
    const wx = posAttr.getX(i) + targetRect.centerX;
    const wz = posAttr.getZ(i) + targetRect.centerZ;
    const elevM = sampleMetersFn(wx, wz);
    let wy = metersToWorldY(elevM, wx, wz);

    // Subtle +0.07u interior lift on Hero Patch tapering to 0 at feathered edge -> zero Z-fighting!
    if (isHeroPatch) {
      const rx = Math.abs((wx - targetRect.centerX) / (targetRect.width * 0.5));
      const rz = Math.abs((wz - targetRect.centerZ) / (targetRect.depth * 0.5));
      const innerMask = Math.max(0.0, Math.min(1.0, (0.94 - Math.max(rx, rz)) / 0.14));
      wy += innerMask * 0.07;
    }

    posAttr.setY(i, wy);

    if (
      Math.abs(wx - SUMMIT_WORLD_X) < 16.0 &&
      Math.abs(wz - SUMMIT_WORLD_Z) < 16.0 &&
      wy > maxSummitSearchY
    ) {
      maxSummitSearchY = wy;
      peakWorldX = wx;
      peakWorldY = wy;
      peakWorldZ = wz;
    }
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  const normAttr = geo.attributes.normal;

  const sunX = MASTER_SUN_VEC.x;
  const sunY = MASTER_SUN_VEC.y;
  const sunZ = MASTER_SUN_VEC.z;

  // Instant Frame-0 Analytical Alpenglow Shading (<25ms, zero main-thread freeze!).
  // Full 9-step Raymarched DEM Shadows & Cavity AO are baked asynchronously right after Frame 1.
  for (let i = 0; i < count; i++) {
    const wy = posAttr.getY(i);
    const nx = normAttr.getX(i);
    const ny = normAttr.getY(i);
    const nz = normAttr.getZ(i);

    const ndl = Math.max(0.0, nx * sunX + ny * sunY + nz * sunZ);
    const sunVis = Math.min(1.0, 0.34 + ndl * 1.12);
    const altNorm = Math.max(0.0, Math.min(1.0, (wy - -14.0) / 48.0));
    const steepRock = Math.max(0.0, Math.min(1.0, (0.80 - ny) * 2.1));

    const shR = 0.54 + altNorm * 0.10;
    const shG = 0.66 + altNorm * 0.10;
    const shB = 0.86 + altNorm * 0.08;

    const warmK = altNorm * 0.56 + (1.0 - steepRock) * 0.22;
    const litR = 0.98 + warmK * 0.02;
    const litG = 0.96 - warmK * 0.01;
    const litB = 0.94 - warmK * 0.06;

    let r = shR + (litR - shR) * sunVis;
    let g = shG + (litG - shG) * sunVis;
    let b = shB + (litB - shB) * sunVis;

    const valleyMist = Math.max(0.0, Math.min(1.0, (-8.0 - wy) / 14.0)) * 0.30;
    r = r * (1.0 - valleyMist) + 0.72 * valleyMist;
    g = g * (1.0 - valleyMist) + 0.82 * valleyMist;
    b = b * (1.0 - valleyMist) + 0.94 * valleyMist;

    colAttr.setXYZ(
      i,
      Math.max(0.28, Math.min(1.0, r)),
      Math.max(0.34, Math.min(1.0, g)),
      Math.max(0.44, Math.min(1.0, b))
    );
  }

  colAttr.needsUpdate = true;
  return { peakWorldX, peakWorldY, peakWorldZ };
}

async function bakeEverestTerrainAsync(
  geo,
  sampleMetersFn,
  targetRect,
  isHeroPatch,
  isDisposedFn
) {
  const posAttr = geo.attributes.position;
  const colAttr = geo.attributes.color;
  const count = posAttr.count;

  let peakWorldX = SUMMIT_WORLD_X;
  let peakWorldY = WORLD_SUMMIT_Y;
  let peakWorldZ = SUMMIT_WORLD_Z;
  let maxSummitSearchY = -999.0;

  for (let i = 0; i < count; i++) {
    const wx = posAttr.getX(i) + targetRect.centerX;
    const wz = posAttr.getZ(i) + targetRect.centerZ;
    const elevM = sampleMetersFn(wx, wz);
    let wy = metersToWorldY(elevM, wx, wz);

    if (isHeroPatch) {
      const rx = Math.abs((wx - targetRect.centerX) / (targetRect.width * 0.5));
      const rz = Math.abs((wz - targetRect.centerZ) / (targetRect.depth * 0.5));
      const innerMask = Math.max(0.0, Math.min(1.0, (0.94 - Math.max(rx, rz)) / 0.14));
      wy += innerMask * 0.07;
    }

    posAttr.setY(i, wy);

    if (
      Math.abs(wx - SUMMIT_WORLD_X) < 16.0 &&
      Math.abs(wz - SUMMIT_WORLD_Z) < 16.0 &&
      wy > maxSummitSearchY
    ) {
      maxSummitSearchY = wy;
      peakWorldX = wx;
      peakWorldY = wy;
      peakWorldZ = wz;
    }

    if ((i & 8191) === 8191) {
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return null;
    }
  }

  posAttr.needsUpdate = true;
  geo.computeVertexNormals();
  const normAttr = geo.attributes.normal;

  const sunX = MASTER_SUN_VEC.x;
  const sunY = MASTER_SUN_VEC.y;
  const sunZ = MASTER_SUN_VEC.z;
  const raySteps = [2.4, 5.2, 9.0, 14.0, 20.5, 29.0, 40.0, 54.0, 72.0];

  for (let i = 0; i < count; i++) {
    shadeEverestVertex(
      i,
      posAttr,
      normAttr,
      colAttr,
      targetRect,
      sampleMetersFn,
      sunX,
      sunY,
      sunZ,
      raySteps
    );

    if ((i & 4095) === 4095) {
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return null;
    }
  }

  colAttr.needsUpdate = true;
  return { peakWorldX, peakWorldY, peakWorldZ };
}

// ============================================================================
// 6. SHARED 3D DEPTH-OCCLUDED IMAX QUOTE PLANE BUILDER (REUSED BY MODULE 8)
// ============================================================================

/**
 * Generates a crisp 2048px canvas-textured 3D IMAX quote plane floating cleanly
 * above the mountain flight path (reused by diamondPortal.js).
 */
export function createImaxQuotePlane(spec) {
  const cv = document.createElement('canvas');
  cv.width = 2048;
  cv.height = 640;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 2048, 640);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(4, 12, 28, 0.78)';
  ctx.shadowBlur = 24;

  const fitText = (txt, y, maxPx, weight, color) => {
    let px = maxPx;
    ctx.font = `${weight} ${px}px Montserrat, Inter, sans-serif`;
    while (ctx.measureText(txt).width > 1900 && px > 36) {
      px -= 6;
      ctx.font = `${weight} ${px}px Montserrat, Inter, sans-serif`;
    }
    ctx.fillStyle = color;
    ctx.fillText(txt, 1024, y);
  };

  fitText(spec.line1, spec.line2 ? 198 : 280, spec.line2 ? 148 : 186, '600', '#ffffff');
  if (spec.line2) fitText(spec.line2, 362, 134, '500', 'rgba(232, 242, 255, 0.94)');
  if (spec.subLine) fitText(spec.subLine, 488, 44, '500', 'rgba(186, 230, 253, 0.88)');

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    opacity: 0.0,
    depthTest: true,
    depthWrite: false,
    fog: false
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(spec.width, spec.height), mat);
  if (Array.isArray(spec.position)) {
    mesh.position.set(spec.position[0], spec.position[1], spec.position[2]);
  }
  mesh.visible = true;
  mesh.scale.setScalar(0.0001);
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return mesh;
}

// ============================================================================
// 7. STRATOSPHERIC IMAX SKY DOME (DESKTOP TSL + MOBILE-SAFE CANVAS FALLBACK)
// ============================================================================
function tslHash21(p) {
  const q = fract(p.mul(vec2(123.34, 456.21)));
  const d = dot(q, q.add(45.32));
  const r = q.add(d);
  return fract(r.x.mul(r.y));
}

function tslVNoise(p) {
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));
  const a = tslHash21(i);
  const b = tslHash21(i.add(vec2(1.0, 0.0)));
  const c = tslHash21(i.add(vec2(0.0, 1.0)));
  const d = tslHash21(i.add(vec2(1.0, 1.0)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

function tslRot2(p) {
  return vec2(
    p.x.mul(0.80).add(p.y.mul(0.60)),
    p.x.mul(-0.60).add(p.y.mul(0.80))
  );
}

function tslFbm3(pIn) {
  let p = pIn;
  let v = tslVNoise(p).mul(0.54);
  p = tslRot2(p).mul(2.06).add(vec2(11.7, 5.3));
  v = v.add(tslVNoise(p).mul(0.26));
  p = tslRot2(p).mul(2.06).add(vec2(11.7, 5.3));
  v = v.add(tslVNoise(p).mul(0.13));
  return v;
}

function createMobileSkyGradientTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const ctx = cv.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.00, '#05122e');
  g.addColorStop(0.26, '#14366b');
  g.addColorStop(0.46, '#7695b8');
  g.addColorStop(0.53, '#b8cde2');
  g.addColorStop(0.66, '#486588');
  g.addColorStop(1.00, '#101d32');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 256);

  // Align warm golden alpenglow glow strictly with MASTER_SUN_VEC
  const sunLon = Math.atan2(MASTER_SUN_VEC.z, MASTER_SUN_VEC.x);
  const sunLat = Math.asin(Math.max(-1, Math.min(1, MASTER_SUN_VEC.y)));
  const sunU = (((0.5 + sunLon / (Math.PI * 2.0)) % 1.0) + 1.0) % 1.0;
  const sunV = 0.5 - sunLat / Math.PI;
  const sx = sunU * 512;
  const sy = sunV * 256;

  const sg = ctx.createRadialGradient(sx, sy, 6, sx, sy, 150);
  sg.addColorStop(0.0, 'rgba(255, 224, 186, 0.90)');
  sg.addColorStop(0.38, 'rgba(244, 172, 128, 0.45)');
  sg.addColorStop(1.0, 'rgba(118, 149, 184, 0.0)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, 512, 256);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createImaxSkyDome(shared, isMobile = false) {
  const geo = new THREE.SphereGeometry(760, 40, 24);

  // Use zero-hang procedural CanvasTexture Sky Dome on mobile WebGPU/WebGL2
  if (!isMobile) {
    try {
      const { uTime, uSunsetStrength, uCobaltStrength, uAuroraGlow, uDarken } = shared;
      const d = normalize(positionLocal);
      const h = clamp(d.y.mul(0.5).add(0.5), 0.0, 1.0);

      const topC = mix(vec3(0.018, 0.058, 0.160), vec3(0.020, 0.066, 0.225), uCobaltStrength);
      const midC = mix(vec3(0.075, 0.195, 0.395), vec3(0.072, 0.215, 0.535), uCobaltStrength);
      const horC = mix(vec3(0.495, 0.610, 0.735), vec3(0.530, 0.680, 0.845), uCobaltStrength);

      let col = mix(horC, midC, smoothstep(0.47, 0.65, h));
      col = mix(col, topC, smoothstep(0.62, 0.90, h));

      // Crisp thin-air horizon atmospheric scatter
      const horArg = d.y.sub(0.015).div(0.075);
      const horBand = exp(horArg.mul(horArg).negate());
      col = mix(col, vec3(0.84, 0.91, 0.98), horBand.mul(0.36).mul(float(1.0).sub(uDarken)));

      // Golden Alpenglow Sunset Band mathematically aligned to MASTER_SUN_VEC (+0.76, +0.27, -0.34)
      const sunDir = normalize(vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z));
      const sunDot = max(float(0.0001), dot(d, sunDir));
      const sb = d.y.sub(0.055).div(0.11);
      const sunsetBand = exp(sb.mul(sb).negate());
      const sunSide = smoothstep(-0.18, 0.78, d.x);

      col = mix(
        col,
        vec3(0.96, 0.68, 0.52),
        sunsetBand.mul(sunSide).mul(0.64).mul(uSunsetStrength)
      );
      col = col.add(
        vec3(1.0, 0.88, 0.74)
          .mul(pow(sunDot, float(18.0)))
          .mul(0.46)
          .mul(uSunsetStrength)
          .mul(float(1.0).sub(uDarken))
      );
      col = col.add(
        vec3(0.96, 0.98, 1.0)
          .mul(pow(sunDot, float(48.0)))
          .mul(0.52)
          .mul(float(1.0).sub(uDarken))
      );

      // Polar Aurora stratospheric glow
      const ab = d.y.sub(0.08).div(0.18);
      col = mix(col, vec3(0.09, 0.34, 0.48), exp(ab.mul(ab).negate()).mul(uAuroraGlow).mul(0.55));

      // Subtle high-altitude cirrus cloud wisps
      const skyUv = d.xz.div(abs(d.y).add(0.34));
      const c1 = tslFbm3(skyUv.mul(1.45).add(vec2(uTime.mul(0.016), uTime.mul(-0.008))));
      const c2 = tslFbm3(skyUv.mul(2.85).sub(vec2(uTime.mul(0.022), 0.0)));
      const wisp = smoothstep(0.42, 0.84, c1.mul(0.65).add(c2.mul(0.35)))
        .mul(smoothstep(0.38, 0.64, h))
        .mul(float(1.0).sub(smoothstep(0.72, 0.96, h)));
      const wispCol = mix(
        vec3(0.84, 0.90, 0.96),
        vec3(0.97, 0.80, 0.68),
        sunSide.mul(0.48).mul(uSunsetStrength)
      );
      col = mix(col, wispCol, min(float(0.24), wisp.mul(0.24)));

      // Smooth fade into deep obsidian space for Diamond Heart & Portals
      col = mix(col, vec3(0.016, 0.028, 0.056), uDarken);

      const mat = new THREE.MeshBasicNodeMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false
      });
      mat.colorNode = col;

      const mesh = new THREE.Mesh(geo, mat);
      mesh.renderOrder = -10;
      return { mesh, isTsl: true, mat, fallbackTex: null };
    } catch (err) {
      console.warn('[everestWorld] Sky TSL fallback activated:', err);
    }
  }

  const fallbackTex = createMobileSkyGradientTexture();
  const fallbackMat = new THREE.MeshBasicMaterial({
    map: fallbackTex,
    color: new THREE.Color(0xffffff),
    side: THREE.BackSide,
    depthWrite: false,
    fog: false
  });
  const mesh = new THREE.Mesh(geo, fallbackMat);
  mesh.renderOrder = -10;
  return { mesh, isTsl: false, mat: fallbackMat, fallbackTex };
}

// ============================================================================
// 8. HORIZON MOUNTAIN RINGS (ALPHA-FEATHERED BASE) & GLACIAL BASIN FLOOR
// ============================================================================
function createHorizonFadeAlphaTexture() {
  const cv = document.createElement('canvas');
  cv.width = 16;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0.00, '#ffffff');
  g.addColorStop(0.64, '#ffffff');
  g.addColorStop(0.86, '#555555');
  g.addColorStop(1.00, '#000000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createDistantHorizonRing({
  radius,
  baseY,
  peakScale,
  seedOff,
  colorHex,
  opacity,
  alphaTex,
  orderVal
}) {
  const segU = 128;
  const segV = 8;
  const geo = new THREE.CylinderGeometry(radius, radius * 1.15, 76, segU, segV, true);
  const pos = geo.attributes.position;

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const vNorm = (vy + 38.0) / 76.0;
    const p1 = cpuRidged(Math.cos(ang) * 3.1 + seedOff, Math.sin(ang) * 3.1 - seedOff, 4);
    const p2 = cpuRidged(Math.cos(ang) * 7.6 - seedOff * 1.4, Math.sin(ang) * 7.6 + seedOff, 3);
    const peakH = (p1 * 0.66 + p2 * 0.34) * peakScale;
    const newY = baseY - 22.0 + vNorm * (24.0 + peakH);
    const radialPush = 1.0 + (1.0 - vNorm) * 0.18;
    pos.setXYZ(i, vx * radialPush, newY, vz * radialPush);
  }
  geo.computeVertexNormals();

  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(colorHex),
    alphaMap: alphaTex,
    side: THREE.BackSide,
    transparent: true,
    opacity,
    depthWrite: false,
    fog: true
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = orderVal;
  return { mesh, mat, baseOpacity: opacity };
}

function createGlacialBasinMesh() {
  const geo = new THREE.CircleGeometry(640, 48);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(0x6c88ab),
    transparent: true,
    opacity: 0.92,
    depthWrite: true,
    fog: true
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, -20.2, 0);
  mesh.frustumCulled = false;
  mesh.renderOrder = -4;
  return { mesh, mat };
}

// ============================================================================
// 9. VOLUMETRIC SUN GOD-RAYS & SUBTLE ANAMORPHIC LENS FLARE (UNIFIED SUN)
// ============================================================================
function createGodRayTexture() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);

  const gVert = ctx.createLinearGradient(0, 0, 0, 512);
  gVert.addColorStop(0.00, 'rgba(255, 232, 198, 0.0)');
  gVert.addColorStop(0.18, 'rgba(255, 224, 184, 0.42)');
  gVert.addColorStop(0.62, 'rgba(246, 198, 154, 0.16)');
  gVert.addColorStop(1.00, 'rgba(246, 198, 154, 0.0)');
  ctx.fillStyle = gVert;
  ctx.fillRect(0, 0, 256, 512);

  ctx.globalCompositeOperation = 'destination-in';
  const gHoriz = ctx.createLinearGradient(0, 0, 256, 0);
  gHoriz.addColorStop(0.0, 'rgba(255,255,255,0.0)');
  gHoriz.addColorStop(0.5, 'rgba(255,255,255,1.0)');
  gHoriz.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = gHoriz;
  ctx.fillRect(0, 0, 256, 512);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createAnamorphicFlareTex() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 512, 64);

  const g = ctx.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0.00, 'rgba(186, 224, 255, 0.0)');
  g.addColorStop(0.30, 'rgba(255, 214, 170, 0.18)');
  g.addColorStop(0.50, 'rgba(255, 246, 230, 0.72)');
  g.addColorStop(0.70, 'rgba(255, 214, 170, 0.18)');
  g.addColorStop(1.00, 'rgba(186, 224, 255, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 64);

  ctx.globalCompositeOperation = 'destination-in';
  const gv = ctx.createLinearGradient(0, 0, 0, 64);
  gv.addColorStop(0.0, 'rgba(255,255,255,0.0)');
  gv.addColorStop(0.5, 'rgba(255,255,255,1.0)');
  gv.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = gv;
  ctx.fillRect(0, 0, 512, 64);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createVolumetricSunAndGodRays(glowTex) {
  const group = new THREE.Group();
  const rayTex = createGodRayTexture();
  const flareTex = createAnamorphicFlareTex();

  // Solar aureole sprite positioned strictly along MASTER_SUN_VEC
  const sunGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffdfb8,
    transparent: true,
    opacity: 0.44,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const sunGlow = new THREE.Sprite(sunGlowMat);
  sunGlow.scale.set(130, 130, 1);
  group.add(sunGlow);

  // Restrained IMAX anamorphic streak (controlled opacity -> zero whiteout!)
  const streakMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xffe6c8,
    transparent: true,
    opacity: 0.24,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const streak = new THREE.Sprite(streakMat);
  streak.scale.set(280, 22, 1);
  group.add(streak);

  // Subtle volumetric crepuscular God-Ray shafts fanning downward from the sun
  const rayMats = [];
  const raySpecs = [
    { rotZ: -0.44, w: 68, h: 320, ox: -54, oy: -120, op: 0.14 },
    { rotZ: -0.22, w: 86, h: 360, ox: -22, oy: -138, op: 0.18 },
    { rotZ:  0.04, w: 74, h: 330, ox:  16, oy: -130, op: 0.13 }
  ];
  for (let i = 0; i < raySpecs.length; i++) {
    const rs = raySpecs[i];
    const rMat = new THREE.MeshBasicMaterial({
      map: rayTex,
      color: 0xffdeb4,
      transparent: true,
      opacity: rs.op,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false
    });
    const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(rs.w, rs.h), rMat);
    rMesh.position.set(rs.ox, rs.oy, 0);
    rMesh.rotation.z = rs.rotZ;
    group.add(rMesh);
    rayMats.push({ mat: rMat, baseOp: rs.op });
  }

  const tmpSunAnchor = new THREE.Vector3();

  function update(cameraPos, sunsetStr, darkFactor) {
    const vis = Math.max(0.0, (1.0 - darkFactor * 1.25));
    if (vis < 0.01) {
      group.scale.setScalar(0.0001);
      return;
    }
    group.scale.setScalar(1.0);
    tmpSunAnchor.copy(cameraPos).addScaledVector(MASTER_SUN_VEC, 490.0);
    group.position.copy(tmpSunAnchor);
    group.lookAt(cameraPos);

    const warmBoost = 0.55 + sunsetStr * 0.45;
    sunGlowMat.opacity = 0.42 * warmBoost * vis;
    streakMat.opacity = 0.22 * warmBoost * vis;
    for (let i = 0; i < rayMats.length; i++) {
      rayMats[i].mat.opacity = rayMats[i].baseOp * (0.45 + sunsetStr * 0.55) * vis;
    }
  }

  function dispose() {
    rayTex.dispose();
    flareTex.dispose();
  }

  return { group, update, dispose };
}

// ============================================================================
// 10. ORGANIC ALPINE CLOUDS, SUMMIT JET-STREAM PLUME & SOFT ALPINE SNOWFALL
// ============================================================================
function createAlpineCloudTexture(seedVal) {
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
      const r = Math.hypot(nx * 0.96, ny * 1.18);
      const radFade = Math.max(0.0, Math.min(1.0, 1.0 - (r - 0.10) / 0.78));
      const softEnv = radFade * radFade * radFade;

      const n = cpuFbm(nx * 2.6 + seedVal * 3.1, ny * 2.6 - seedVal * 2.3, 4);
      const dens = Math.max(0.0, Math.min(1.0, (n - 0.28) / 0.54));

      const idx = (py * size + px) * 4;
      d[idx] = 248;
      d[idx + 1] = 251;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(softEnv * dens * 195);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * WebGPU-safe volumetric snow plume whipping off Everest 8,848.86m summit crest.
 * Permanently mounted (tucked via scale 0.0001 — zero render-list rebuilds!).
 */
function createVolumetricSummitPlume(glowTex) {
  const group = new THREE.Group();
  group.visible = true;

  let anchorX = SUMMIT_WORLD_X;
  let anchorY = WORLD_SUMMIT_Y;
  let anchorZ = SUMMIT_WORLD_Z;

  const count = 88;
  const puffs = [];

  for (let i = 0; i < count; i++) {
    const mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xeef6ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: true
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.setScalar(0.0001);
    group.add(sp);
    puffs.push({
      sprite: sp,
      mat,
      offX: (Math.random() - 0.5) * 1.5,
      offY: -0.25 + Math.random() * 0.85,
      offZ: (Math.random() - 0.5) * 1.6,
      phase: Math.random(),
      spreadSeed: Math.random() - 0.5,
      speed: 0.15 + Math.random() * 0.11
    });
  }

  function setAnchor(x, y, z) {
    anchorX = x;
    anchorY = y;
    anchorZ = z;
  }

  function update(t, strength = 1.0) {
    const s = Math.max(0.0, Math.min(1.0, strength));
    if (s < 0.01) {
      group.scale.setScalar(0.0001);
      return;
    }
    group.scale.setScalar(1.0);
    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const life = (pf.phase + t * pf.speed) % 1.0;
      const spread = 0.8 + life * life * 11.4;
      // Himalayan jet stream blows snow plume east-northeast across summit crest
      pf.sprite.position.set(
        anchorX + pf.offX - life * 38.0 + Math.sin(life * 6.5 + pf.spreadSeed * 6.28) * 1.1,
        anchorY + pf.offY + life * 3.6 + Math.sin(life * Math.PI) * 1.8 + pf.spreadSeed * spread * 0.36,
        anchorZ + pf.offZ + pf.spreadSeed * spread * 0.72
      );
      const sz = 1.5 + life * 6.2;
      pf.sprite.scale.set(sz * 1.35, sz * 0.82, 1);
      const fadeIn = Math.min(1.0, life / 0.14);
      const fadeOut = 1.0 - Math.max(0.0, (life - 0.44) / 0.56);
      pf.mat.opacity = fadeIn * fadeOut * 0.22 * s;
    }
  }

  return { group, setAnchor, update };
}

/**
 * Single-draw-call WebGPU-safe InstancedMesh Soft Round Alpine Snowflakes
 * (replaces sharp blocky octahedrons with soft round glowing particles!).
 */
function createInstancedAlpineSnow(count, glowTex) {
  const geo = new THREE.PlaneGeometry(0.14, 0.14);
  const mat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe6f3ff,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.visible = true;
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;

  const basePos = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    basePos[i * 3] = (Math.random() - 0.5) * 76;
    basePos[i * 3 + 1] = (Math.random() - 0.5) * 38;
    basePos[i * 3 + 2] = (Math.random() - 0.5) * 76;
    seeds[i] = Math.random();
  }

  const dummy = new THREE.Object3D();
  const wrap = (val, span) => ((((val % span) + span) % span) - span * 0.5);

  function update(t, camPos, opacity) {
    const op = Math.max(0.0, Math.min(1.0, opacity));
    if (op < 0.015) {
      mesh.scale.setScalar(0.0001);
      mat.opacity = 0.0;
      return;
    }
    mesh.scale.setScalar(1.0);
    mat.opacity = op * 0.54;

    const cx = camPos ? camPos.x : 0;
    const cy = camPos ? camPos.y : 20;
    const cz = camPos ? camPos.z : 90;

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const px = basePos[i * 3] - t * (5.2 + s * 6.8);
      const py = basePos[i * 3 + 1] - t * (1.6 + s * 2.2);
      const pz = basePos[i * 3 + 2] + t * (8.5 + s * 9.5);

      const rx = wrap(px - cx + 38.0, 76.0);
      const ry = wrap(py - cy + 19.0, 38.0);
      const rz = wrap(pz - cz + 38.0, 76.0);

      const distSq = rx * rx + ry * ry + rz * rz;
      // Keep flakes > 4.2 units away from camera lens so nothing pops into the glass!
      const nearHide = distSq < 17.64 ? 0.0001 : 0.55 + s * 0.85;

      dummy.position.set(cx + rx, cy + ry, cz + rz);
      dummy.lookAt(cx, cy, cz);
      dummy.scale.setScalar(nearHide);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  return { mesh, update };
}

// ============================================================================
// 11. LEVEL-B GOOGLE EARTH MULTI-PATCH LOD EVEREST WORLD FACTORY
// ============================================================================

/**
 * Builds the complete WebGPU Ultra Google Earth Level-B Everest World and adds
 * it to the scene. 100% API-compatible with src/main.js.
 * @param {{ scene: THREE.Scene, glowTex: THREE.Texture, state: ReturnType<import('../config.js').createInitialState> }} params
 */
export function createEverestWorld({ scene, glowTex, state }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let isDisposed = false;

  const himalayaGroup = new THREE.Group();
  himalayaGroup.visible = true;
  scene.add(himalayaGroup);

  // Shared Atmosphere Uniforms (Sky Dome)
  const shared = {
    uTime: uniform(0.0),
    uSunsetStrength: uniform(1.0),
    uCobaltStrength: uniform(0.0),
    uAuroraGlow: uniform(0.0),
    uDarken: uniform(0.0)
  };

  // Aerial Perspective Exponential Depth Fog (modulated smoothly per Act)
  const sceneFog = new THREE.FogExp2(0x7c97b8, 0.0022);
  scene.fog = sceneFog;

  // 1. Stratospheric Sky Dome
  const skyDomeRig = createImaxSkyDome(shared, isMobile);
  himalayaGroup.add(skyDomeRig.mesh);

  // 2. Distant 360° Himalayan Horizon Rings (alpha-feathered base) & Glacial Basin
  const horizonAlphaTex = createHorizonFadeAlphaTexture();

  const horizonOuter = createDistantHorizonRing({
    radius: 460,
    baseY: -6.0,
    peakScale: 52.0,
    seedOff: 5.3,
    colorHex: 0x7490b3,
    opacity: 0.72,
    alphaTex: horizonAlphaTex,
    orderVal: -3
  });
  himalayaGroup.add(horizonOuter.mesh);

  const horizonInner = createDistantHorizonRing({
    radius: 315,
    baseY: -10.0,
    peakScale: 38.0,
    seedOff: 1.7,
    colorHex: 0x5c7aa2,
    opacity: 0.84,
    alphaTex: horizonAlphaTex,
    orderVal: -2
  });
  himalayaGroup.add(horizonInner.mesh);

  const basinRig = createGlacialBasinMesh();
  const basinMesh = basinRig.mesh;
  himalayaGroup.add(basinMesh);

  // 3. Pre-Allocated Dual-Tier Google Earth Level-B Multi-Patch LOD Everest
  //    (ALL BufferAttributes & CanvasTextures pre-bound before Frame 1 — ZERO WebGPU stalls!)
  //    Tier 1 (Outer 24.64km Massif): Desktop 288x288 + 4K | Mobile 144x144 + 2K
  //    Tier 2 (Hero Corridor 6.94x10.75km): Desktop 320x384 + 4K (ESRI z16!) + 2K DEM Normal Map
  //                                         Mobile  160x192 + 2K (ESRI z15!) + 1K DEM Normal Map
  const outerSegX = isMobile ? 144 : state.ultra ? 288 : 196;
  const outerSegZ = isMobile ? 144 : state.ultra ? 288 : 196;
  const heroSegX = isMobile ? 160 : state.ultra ? 320 : 224;
  const heroSegZ = isMobile ? 192 : state.ultra ? 384 : 256;

  const everestGeo = createPreallocatedTerrainGeometry(outerSegX, outerSegZ, OUTER_RECT, true);
  const satBundle = createInitialSatelliteCanvas(!isMobile && state.ultra ? 4096 : 2048, OUTER_RECT);
  const outerDemNormalBundle = createPreallocatedDemNormalCanvas(1024);

  const heroGeo = createPreallocatedTerrainGeometry(heroSegX, heroSegZ, HERO_RECT, false);
  const heroSatBundle = createInitialSatelliteCanvas(!isMobile && state.ultra ? 4096 : 2048, HERO_RECT);
  const heroDemNormalBundle = createPreallocatedDemNormalCanvas(!isMobile && state.ultra ? 2048 : 1024);
  const heroFeatherAlphaTex = createCorridorFeatherAlphaTexture();

  // Tier 1 Outer Massif Material
  const everestMat = new THREE.MeshStandardMaterial({
    map: satBundle.texture,
    normalMap: outerDemNormalBundle.texture,
    normalScale: new THREE.Vector2(0.85, 0.85),
    vertexColors: true,
    color: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0x0b1a30),
    emissiveIntensity: 0.18,
    roughness: 0.82,
    metalness: 0.03,
    envMapIntensity: 0.56,
    fog: true
  });

  // Tier 2 Level-B Hero Corridor LOD Material (4K ESRI z16 + 2K High-Pass DEM Normals + Feathered Alpha)
  const heroMat = new THREE.MeshStandardMaterial({
    map: heroSatBundle.texture,
    normalMap: heroDemNormalBundle.texture,
    normalScale: new THREE.Vector2(0.95, 0.95),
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

  // Populate Frame 0 immediately with procedural Everest North Face fallback
  const initPeak = bakeEverestTerrainInPlace(everestGeo, evalFallbackEverestMeters, OUTER_RECT, false);
  bakeEverestTerrainInPlace(heroGeo, evalFallbackEverestMeters, HERO_RECT, true);

  const everestTerrainMesh = new THREE.Mesh(everestGeo, everestMat);
  everestTerrainMesh.position.set(OUTER_RECT.centerX, 0.0, OUTER_RECT.centerZ);
  everestTerrainMesh.castShadow = false;
  everestTerrainMesh.receiveShadow = false;
  everestTerrainMesh.frustumCulled = false;
  everestTerrainMesh.renderOrder = 0;
  himalayaGroup.add(everestTerrainMesh);

  const heroCorridorMesh = new THREE.Mesh(heroGeo, heroMat);
  heroCorridorMesh.position.set(HERO_RECT.centerX, 0.0, HERO_RECT.centerZ);
  heroCorridorMesh.castShadow = false;
  heroCorridorMesh.receiveShadow = false;
  heroCorridorMesh.frustumCulled = false;
  heroCorridorMesh.renderOrder = 1;
  himalayaGroup.add(heroCorridorMesh);

  // 4. Volumetric Sun God-Rays & Restrained Anamorphic Lens Flare
  const sunLensRig = createVolumetricSunAndGodRays(glowTex);
  himalayaGroup.add(sunLensRig.group);

  // 5. 3D Depth-Occluded IMAX Quote Planes (elevated safely above camera spline!)
  const ridgeTextMesh = createImaxQuotePlane({
    ...IMAX_QUOTES.ridge,
    width: 22,
    height: 6.9,
    position: [0.0, 29.5, 42.0]
  });
  himalayaGroup.add(ridgeTextMesh);

  const panoramaTextMesh = createImaxQuotePlane({
    ...IMAX_QUOTES.panorama,
    width: 24,
    height: 7.4,
    position: [-1.4, 41.5, -34.0]
  });
  himalayaGroup.add(panoramaTextMesh);

  const inCloudTextMesh = createImaxQuotePlane({
    ...IMAX_QUOTES.everest,
    width: 23,
    height: 7.2,
    position: [-2.0, 44.0, -76.0]
  });
  himalayaGroup.add(inCloudTextMesh);

  // 6. Zero-Edge Organic Alpine Valley Clouds
  const cloudTextures = [
    createAlpineCloudTexture(1.3),
    createAlpineCloudTexture(4.7),
    createAlpineCloudTexture(8.2)
  ];
  const cloudPlanes = [];
  const cloudSpecs = [
    { x: -24, y:  2.2, z:  68, w: 62, h: 24, op: 0.40, tint: 0xdce6f2 },
    { x:  28, y:  1.4, z:  64, w: 64, h: 26, op: 0.36, tint: 0xebd9d6 },
    { x:   0, y: -2.0, z:  46, w: 78, h: 26, op: 0.38, tint: 0xe2eaf2 },
    { x: -34, y:  3.8, z:  16, w: 68, h: 28, op: 0.42, tint: 0xc8daf0 },
    { x:  32, y:  4.2, z:  10, w: 66, h: 28, op: 0.40, tint: 0xbcd0e8 },
    { x: -28, y:  6.4, z: -48, w: 60, h: 28, op: 0.36, tint: 0xd0e0f2 },
    { x:  30, y:  7.8, z: -54, w: 62, h: 28, op: 0.34, tint: 0xc4d6ea },
    { x:  -4, y: 12.0, z: -96, w: 72, h: 30, op: 0.26, tint: 0xaadcee }
  ];
  for (let c = 0; c < cloudSpecs.length; c++) {
    const cs = cloudSpecs[c];
    const cMat = new THREE.MeshBasicMaterial({
      map: cloudTextures[c % cloudTextures.length],
      color: new THREE.Color(cs.tint),
      transparent: true,
      opacity: cs.op,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: true
    });
    const cp = new THREE.Mesh(new THREE.PlaneGeometry(cs.w, cs.h), cMat);
    cp.position.set(cs.x, cs.y, cs.z);
    cp.frustumCulled = false;
    cp.renderOrder = 2;
    himalayaGroup.add(cp);
    cloudPlanes.push({ mesh: cp, mat: cMat, baseOp: cs.op });
  }

  // 7. WebGPU-Safe Summit Jet-Stream Plume & Soft Round Instanced Alpine Snowfall
  const summitPlume = createVolumetricSummitPlume(glowTex);
  summitPlume.setAnchor(initPeak.peakWorldX, initPeak.peakWorldY, initPeak.peakWorldZ);
  himalayaGroup.add(summitPlume.group);

  const alpineSnow = createInstancedAlpineSnow(isMobile ? 180 : state.ultra ? 440 : 240, glowTex);
  himalayaGroup.add(alpineSnow.mesh);

  // Reusable color & scratch objects (ZERO per-frame GC allocations!)
  const fogSunsetColor = new THREE.Color(0x889cb6);
  const fogCobaltColor = new THREE.Color(0x5f82b0);
  const fogAuroraColor = new THREE.Color(0x16445e);
  const fogObsidianColor = new THREE.Color(0x040812);
  const tmpFogColor = new THREE.Color();

  const cWarmTerrain = new THREE.Color(0xfff5ea);
  const cCobaltTerrain = new THREE.Color(0xeef6ff);
  const tmpTerrainTint = new THREE.Color();

  const cBaseEmissive = new THREE.Color(0x0b1a30);
  const cAuroraEmissive = new THREE.Color(0x145e74);
  const cNightEmissive = new THREE.Color(0x02050a);
  const tmpEmissiveTint = new THREE.Color();

  const cSkyWhite = new THREE.Color(0xffffff);
  const cSkyNight = new THREE.Color(0x091224);

  let currentTextScale = 1.0;

  // --------------------------------------------------------------------------
  // 11A. ASYNC LEVEL-B GOOGLE EARTH MULTI-PATCH LOD HYDRATION PIPELINE
  //      Pass 1: Outer DEM z12 + Outer ESRI z12 + Hero Corridor ESRI z14
  //      Pass 2: Hero DEM z13 (~16.9m/px!) -> Unified Seamless DEM Sampler ->
  //              Async Bake Hero & Outer Meshes + 2048px High-Pass DEM Normals!
  //      Pass 3: Outer Massif ESRI z13 (full 24.64 km)
  //      Pass 4: Hero Corridor ESRI z15 (~2.5m/px flight corridor!)
  //      Pass 5: Everest North Face & Summit FPV ESRI z16 (~1.5m/px Desktop Ultra!)
  // --------------------------------------------------------------------------
  async function hydrateRealEverestData() {
    try {
      // Pass 1: Fast initial outer & corridor hydration in parallel
      const [dem12Res] = await Promise.allSettled([
        fetchTerrariumDemGrid(12, OUTER_RECT, () => isDisposed),
        streamEsriSatelliteIntoCanvas(
          satBundle.canvas,
          satBundle.texture,
          12,
          () => isDisposed,
          OUTER_RECT,
          OUTER_RECT,
          true
        ),
        streamEsriSatelliteIntoCanvas(
          heroSatBundle.canvas,
          heroSatBundle.texture,
          14,
          () => isDisposed,
          HERO_RECT,
          HERO_RECT,
          false
        )
      ]);

      if (isDisposed) return;

      const dem12 =
        dem12Res.status === 'fulfilled' && dem12Res.value && dem12Res.value.sampleMeters
          ? dem12Res.value
          : null;

      // Pass 2: Fetch higher-resolution AWS Terrarium DEM Zoom 13 (~16.9m/px) for Hero Corridor!
      const dem13 = await fetchTerrariumDemGrid(13, HERO_RECT, () => isDisposed);
      if (isDisposed) return;

      // Build unified seamless DEM sampler: blends DEM z13 inside Hero Corridor -> DEM z12 outside!
      const fallbackSampler = dem12 ? dem12.sampleMeters : evalFallbackEverestMeters;
      const sampleBestMeters = (wx, wz) => {
        if (dem13) {
          const margin = 12.0;
          const dx = Math.min(wx - HERO_RECT.wxMin, HERO_RECT.wxMax - wx);
          const dz = Math.min(wz - HERO_RECT.wzMin, HERO_RECT.wzMax - wz);
          const minEdge = Math.min(dx, dz);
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

      // Cooperatively bake both meshes + Pixel-Level High-Pass DEM Normal Maps (zero UI freeze!)
      const heroPeak = await bakeEverestTerrainAsync(
        heroGeo,
        sampleBestMeters,
        HERO_RECT,
        true,
        () => isDisposed
      );
      if (isDisposed) return;
      if (heroPeak) {
        summitPlume.setAnchor(heroPeak.peakWorldX, heroPeak.peakWorldY, heroPeak.peakWorldZ);
      }

      await bakeEverestTerrainAsync(
        everestGeo,
        sampleBestMeters,
        OUTER_RECT,
        false,
        () => isDisposed
      );
      if (isDisposed) return;

      // Bake razor-sharp Pixel-Level High-Pass DEM Normal Maps (2048px Hero + 1024px Outer)
      await bakeHighPassDemNormalMapAsync(
        heroDemNormalBundle.canvas,
        heroDemNormalBundle.texture,
        HERO_RECT,
        sampleBestMeters,
        () => isDisposed,
        1.55
      );
      if (isDisposed) return;

      await bakeHighPassDemNormalMapAsync(
        outerDemNormalBundle.canvas,
        outerDemNormalBundle.texture,
        OUTER_RECT,
        sampleBestMeters,
        () => isDisposed,
        1.30
      );
      if (isDisposed) return;

      // Pass 3: Crisp Outer Massif ESRI Satellite Zoom 13 (full 24.64km panorama)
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
      const z15CorridorRect = isMobile
        ? { wxMin: -34.0, wxMax: 32.0, wzMin: -96.0, wzMax: 44.0 }
        : { wxMin: -46.0, wxMax: 44.0, wzMin: -100.0, wzMax: 68.0 };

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

      // Pass 5 (Desktop Ultra): Hyper-Sharp ESRI Zoom 16 (~1.5m/pixel!) on Everest North Face & Summit FPV!
      if (!isMobile && state.ultra) {
        const z16SummitFpvRect = {
          wxMin: -26.0,
          wxMax: 22.0,
          wzMin: -90.0,
          wzMax: -24.0
        };
        await streamEsriSatelliteIntoCanvas(
          heroSatBundle.canvas,
          heroSatBundle.texture,
          16,
          () => isDisposed,
          z16SummitFpvRect,
          HERO_RECT,
          false
        );
      }
    } catch (err) {
      console.warn('[everestWorld] Real DEM/Satellite hydration fallback active:', err);
    }
  }

  // Begin real DEM + Satellite hydration immediately in background (non-blocking)
  hydrateRealEverestData();

  // --------------------------------------------------------------------------
  // 11B. SHARED ATMOSPHERE & ACT COLOR GRADING CONTROLLER
  // --------------------------------------------------------------------------
  function applyAtmosphere({ sunsetStr, cobaltStr, auroraEnv, darkFactor, fogScale = 1.0 }) {
    // 1. Aerial Perspective Depth Fog
    tmpFogColor.copy(fogCobaltColor).lerp(fogSunsetColor, sunsetStr);
    tmpFogColor.lerp(fogAuroraColor, auroraEnv * 0.65);
    tmpFogColor.lerp(fogObsidianColor, darkFactor);
    sceneFog.color.copy(tmpFogColor);
    sceneFog.density = (0.00215 - cobaltStr * 0.00022 + darkFactor * 0.0014) * fogScale;

    // 2. Synchronized Outer Massif & Level-B Hero Corridor Color Grading
    tmpTerrainTint.copy(cCobaltTerrain).lerp(cWarmTerrain, sunsetStr);
    tmpTerrainTint.lerp(fogObsidianColor, Math.min(1.0, darkFactor * 1.18));
    everestMat.color.copy(tmpTerrainTint);
    heroMat.color.copy(tmpTerrainTint);

    tmpEmissiveTint.copy(cBaseEmissive).lerp(cAuroraEmissive, auroraEnv * 0.72);
    tmpEmissiveTint.lerp(cNightEmissive, darkFactor);
    everestMat.emissive.copy(tmpEmissiveTint);
    heroMat.emissive.copy(tmpEmissiveTint);
    const emInt = (0.18 + auroraEnv * 0.34) * (1.0 - darkFactor * 0.92);
    everestMat.emissiveIntensity = emInt;
    heroMat.emissiveIntensity = emInt;

    // 3. Horizon Rings & Glacial Basin Harmony
    horizonOuter.mat.color.copy(tmpFogColor);
    horizonInner.mat.color.copy(tmpFogColor).multiplyScalar(0.88);
    basinRig.mat.color.copy(tmpFogColor).multiplyScalar(0.92);

    const horFade = Math.max(0.0, 1.0 - darkFactor * 1.35) * (1.0 - auroraEnv * 0.62);
    horizonOuter.mat.opacity = horizonOuter.baseOpacity * horFade;
    horizonInner.mat.opacity = horizonInner.baseOpacity * horFade;

    if (!skyDomeRig.isTsl) {
      skyDomeRig.mat.color.copy(cSkyWhite).lerp(cSkyNight, darkFactor);
    }
  }

  // --------------------------------------------------------------------------
  // 11C. PUBLIC LIFECYCLE CONTROLLERS (100% COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function syncResponsiveScale(aspect) {
    currentTextScale = aspect < 0.95 ? Math.max(0.56, Math.min(0.92, aspect * 1.12)) : 1.0;
  }

  /**
   * Keeps Everest cleanly tucked via scale(0.0001) while Valkyrie is docked in
   * Space Data Center, then reveals seamlessly during the Aerobraking Flare.
   */
  function updateOrbitalReveal({ t, cameraPos, reveal01 }) {
    const rev = Math.max(0.0, Math.min(1.0, reveal01));
    shared.uTime.value = t;
    shared.uSunsetStrength.value = 1.0;
    shared.uCobaltStrength.value = 0.0;
    shared.uAuroraGlow.value = 0.0;
    shared.uDarken.value = 1.0 - rev;

    if (rev < 0.01) {
      himalayaGroup.scale.setScalar(0.0001);
      sceneFog.density = 0.0;
      return;
    }

    himalayaGroup.visible = true;
    himalayaGroup.scale.setScalar(1.0);
    everestTerrainMesh.visible = true;
    everestTerrainMesh.scale.setScalar(1.0);
    heroCorridorMesh.visible = true;
    heroCorridorMesh.scale.setScalar(1.0);
    horizonInner.mesh.visible = true;
    horizonInner.mesh.scale.setScalar(1.0);
    horizonOuter.mesh.visible = true;
    horizonOuter.mesh.scale.setScalar(1.0);
    basinMesh.visible = true;
    basinMesh.scale.setScalar(1.0);

    skyDomeRig.mesh.position.copy(cameraPos);
    horizonInner.mesh.position.set(cameraPos.x, 0, cameraPos.z);
    horizonOuter.mesh.position.set(cameraPos.x, 0, cameraPos.z);

    applyAtmosphere({
      sunsetStr: 1.0,
      cobaltStr: 0.0,
      auroraEnv: 0.0,
      darkFactor: 1.0 - rev,
      fogScale: rev
    });

    sunLensRig.update(cameraPos, 1.0, 1.0 - rev);

    ridgeTextMesh.scale.setScalar(0.0001);
    panoramaTextMesh.scale.setScalar(0.0001);
    inCloudTextMesh.scale.setScalar(0.0001);

    for (let i = 0; i < cloudPlanes.length; i++) {
      cloudPlanes[i].mesh.scale.setScalar(1.0);
      cloudPlanes[i].mat.opacity = cloudPlanes[i].baseOp * rev;
      cloudPlanes[i].mesh.lookAt(cameraPos.x * 0.35, cloudPlanes[i].mesh.position.y, cameraPos.z);
    }

    summitPlume.update(t, rev);
    alpineSnow.update(t, cameraPos, rev * 0.45);
  }

  function updateIdle({ t, cameraPos }) {
    himalayaGroup.visible = true;
    himalayaGroup.scale.setScalar(1.0);
    everestTerrainMesh.visible = true;
    everestTerrainMesh.scale.setScalar(1.0);
    heroCorridorMesh.visible = true;
    heroCorridorMesh.scale.setScalar(1.0);
    horizonInner.mesh.visible = true;
    horizonInner.mesh.scale.setScalar(1.0);
    horizonOuter.mesh.visible = true;
    horizonOuter.mesh.scale.setScalar(1.0);
    basinMesh.visible = true;
    basinMesh.scale.setScalar(1.0);

    shared.uTime.value = t;
    shared.uSunsetStrength.value = 1.0;
    shared.uCobaltStrength.value = 0.0;
    shared.uAuroraGlow.value = 0.0;
    shared.uDarken.value = 0.0;

    skyDomeRig.mesh.position.copy(cameraPos);
    horizonInner.mesh.position.set(cameraPos.x, 0, cameraPos.z);
    horizonOuter.mesh.position.set(cameraPos.x, 0, cameraPos.z);

    applyAtmosphere({
      sunsetStr: 1.0,
      cobaltStr: 0.0,
      auroraEnv: 0.0,
      darkFactor: 0.0,
      fogScale: 1.0
    });

    sunLensRig.update(cameraPos, 1.0, 0.0);

    ridgeTextMesh.scale.setScalar(0.0001);
    panoramaTextMesh.scale.setScalar(0.0001);
    inCloudTextMesh.scale.setScalar(0.0001);

    for (let i = 0; i < cloudPlanes.length; i++) {
      cloudPlanes[i].mesh.scale.setScalar(1.0);
      cloudPlanes[i].mat.opacity = cloudPlanes[i].baseOp;
      cloudPlanes[i].mesh.lookAt(cameraPos.x * 0.35, cloudPlanes[i].mesh.position.y, cameraPos.z);
    }

    summitPlume.update(t, 1.0);
    alpineSnow.update(t, cameraPos, 0.45);
  }

  function updateCinema({ t, p, cameraPos, sunsetStr, cobaltStr, auroraEnv, darkFactor }) {
    himalayaGroup.visible = true;
    himalayaGroup.scale.setScalar(1.0);

    shared.uTime.value = t;
    shared.uSunsetStrength.value = sunsetStr;
    shared.uCobaltStrength.value = cobaltStr;
    shared.uAuroraGlow.value = auroraEnv;
    shared.uDarken.value = darkFactor;

    skyDomeRig.mesh.position.copy(cameraPos);

    applyAtmosphere({
      sunsetStr,
      cobaltStr,
      auroraEnv,
      darkFactor,
      fogScale: 1.0
    });

    // WebGPU-safe tuck: once camera clears Everest Summit into the Aurora corridor (p >= 0.665),
    // tuck Outer Massif, Hero Corridor Patch & horizon via scale(0.0001) so Diamond Impact is clear!
    const mountainScale = p < 0.665 ? 1.0 : 0.0001;
    everestTerrainMesh.visible = true;
    everestTerrainMesh.scale.setScalar(mountainScale);
    heroCorridorMesh.visible = true;
    heroCorridorMesh.scale.setScalar(mountainScale);
    basinMesh.visible = true;
    basinMesh.scale.setScalar(mountainScale);

    const horizonScale = p < 0.655 && darkFactor < 0.78 ? 1.0 : 0.0001;
    horizonInner.mesh.scale.setScalar(horizonScale);
    horizonOuter.mesh.scale.setScalar(horizonScale);
    if (horizonScale > 0.5) {
      horizonInner.mesh.position.set(cameraPos.x, 0, cameraPos.z);
      horizonOuter.mesh.position.set(cameraPos.x, 0, cameraPos.z);
    }

    sunLensRig.update(cameraPos, sunsetStr, darkFactor);

    const cloudFade = 1.0 - Math.max(0.0, Math.min(1.0, (p - 0.58) / 0.09));
    for (let i = 0; i < cloudPlanes.length; i++) {
      if (cloudFade > 0.01) {
        cloudPlanes[i].mesh.scale.setScalar(1.0);
        cloudPlanes[i].mat.opacity = cloudPlanes[i].baseOp * cloudFade;
        cloudPlanes[i].mesh.lookAt(cameraPos.x * 0.35, cloudPlanes[i].mesh.position.y, cameraPos.z);
      } else {
        cloudPlanes[i].mesh.scale.setScalar(0.0001);
        cloudPlanes[i].mat.opacity = 0.0;
      }
    }

    summitPlume.update(t, cloudFade);

    const snowFade = 1.0 - Math.max(0.0, Math.min(1.0, (p - 0.60) / 0.07));
    alpineSnow.update(t, cameraPos, snowFade);

    // Director-paced 3D Typography Cues (fade out cleanly BEFORE camera reaches each plane!)
    const rtF =
      Math.max(0, Math.min(1, (p - 0.068) / 0.024)) *
      (1.0 - Math.max(0, Math.min(1, (p - 0.118) / 0.022)));
    ridgeTextMesh.material.opacity = 0.94 * rtF;
    ridgeTextMesh.scale.setScalar(rtF > 0.01 ? currentTextScale : 0.0001);

    const ptF =
      Math.max(0, Math.min(1, (p - 0.365) / 0.022)) *
      (1.0 - Math.max(0, Math.min(1, (p - 0.415) / 0.022)));
    panoramaTextMesh.material.opacity = 0.94 * ptF;
    panoramaTextMesh.scale.setScalar(ptF > 0.01 ? currentTextScale : 0.0001);

    const etF =
      Math.max(0, Math.min(1, (p - 0.458) / 0.024)) *
      (1.0 - Math.max(0, Math.min(1, (p - 0.515) / 0.024)));
    inCloudTextMesh.material.opacity = 0.94 * etF;
    inCloudTextMesh.scale.setScalar(etF > 0.01 ? currentTextScale : 0.0001);
  }

  function dispose() {
    isDisposed = true;
    try {
      scene.fog = null;
      sunLensRig.dispose();
      satBundle.texture.dispose();
      heroSatBundle.texture.dispose();
      outerDemNormalBundle.texture.dispose();
      heroDemNormalBundle.texture.dispose();
      heroFeatherAlphaTex.dispose();
      horizonAlphaTex.dispose();
      if (skyDomeRig.fallbackTex) skyDomeRig.fallbackTex.dispose();
      for (let i = 0; i < cloudTextures.length; i++) {
        cloudTextures[i].dispose();
      }
      himalayaGroup.traverse((obj) => {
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
    himalayaGroup,
    syncResponsiveScale,
    updateOrbitalReveal,
    updateIdle,
    updateCinema,
    dispose
  };
}
