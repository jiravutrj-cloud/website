/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/everestWorld.js (Module 7 of 10 — Google Earth Real DEM Everest)
 * Purpose : Renders Mount Everest (27.988121°N, 86.924975°E, 8,848.86m) using
 *           real AWS Terrarium Elevation DEM tiles + progressive ESRI World
 *           Imagery satellite photography, CPU-raymarched Himalayan shadows &
 *           multi-scale Cavity AO baked into pre-allocated vertex buffers,
 *           Aerial Perspective depth fog, Volumetric Sun God-Rays, subtle
 *           anamorphic lens flare, zero-edge valley cloud seas, and WebGPU-safe
 *           permanently-mounted particle pools.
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
  exp,
  max
} from 'three/tsl';
import { IMAX_QUOTES } from '../config.js';

// ============================================================================
// 1. REAL-WORLD MOUNT EVEREST GEODESIC & FLIGHT CORRIDOR CONSTANTS
// ============================================================================
const EVEREST_LAT = 27.988121;
const EVEREST_LON = 86.924975;

// Geographic alignment with cameraDirector.js:
// Camera flies along -Z (North -> South: Rongbuk Glacier -> North Col -> Everest North Face)
// Looking South (-Z): Left (-X) = East, Right (+X) = West (Golden Sunset), Behind (+Z) = North
const SUMMIT_WORLD_X = -3.5;
const SUMMIT_WORLD_Z = -72.0;

// Unified Hero Real-DEM Terrain Footprint (440x440 world units = ~24.64 km x 24.64 km)
const WORLD_CENTER_X = 0.0;
const WORLD_CENTER_Z = 10.0;
const WORLD_WIDTH = 440.0;
const WORLD_DEPTH = 440.0;
const METERS_PER_UNIT = 56.0;

// Elevation-to-World-Y mapping calibrated to true dramatic Himalayan steepness
// & higher camSpline (y: 18.2 -> 39.2 over razor-sharp Everest Summit)
const BASE_ELEV_M = 5000.0;
const SUMMIT_ELEV_M = 8848.86;
const WORLD_BASE_Y = -20.0;
const WORLD_SUMMIT_Y = 35.8;
const ELEV_TO_Y = (WORLD_SUMMIT_Y - WORLD_BASE_Y) / (SUMMIT_ELEV_M - BASE_ELEV_M);

// Web Mercator conversion helpers
const EARTH_CIRCUMFERENCE_M = 40075016.686;
const MERC_SPAN_AT_EVEREST_M =
  EARTH_CIRCUMFERENCE_M * Math.cos((EVEREST_LAT * Math.PI) / 180);
const MERC_PER_WORLD_UNIT = METERS_PER_UNIT / MERC_SPAN_AT_EVEREST_M;

function lonToMercX(lon) {
  return (lon + 180.0) / 360.0;
}

function latToMercY(lat) {
  const rad = (lat * Math.PI) / 180.0;
  return (1.0 - Math.log(Math.tan(rad) + 1.0 / Math.cos(rad)) / Math.PI) / 2.0;
}

const EVEREST_MERC_X = lonToMercX(EVEREST_LON);
const EVEREST_MERC_Y = latToMercY(EVEREST_LAT);

function worldToMercX(wx) {
  return EVEREST_MERC_X - (wx - SUMMIT_WORLD_X) * MERC_PER_WORLD_UNIT;
}

function worldToMercY(wz) {
  return EVEREST_MERC_Y - (wz - SUMMIT_WORLD_Z) * MERC_PER_WORLD_UNIT;
}

function mercXToWorldX(mx) {
  return SUMMIT_WORLD_X - (mx - EVEREST_MERC_X) / MERC_PER_WORLD_UNIT;
}

function mercYToWorldZ(my) {
  return SUMMIT_WORLD_Z - (my - EVEREST_MERC_Y) / MERC_PER_WORLD_UNIT;
}

// Non-uniform focus warp concentrates mesh vertices near the drone flight corridor & Everest Face
function warpCoord(tNorm, centerNorm, strength) {
  const d = tNorm - centerNorm;
  return tNorm - strength * d * (1.0 - Math.min(1.0, Math.abs(d) * 1.45));
}

// ============================================================================
// 2. FAST DETERMINISTIC NOISE (INSTANT FRAME-0 FALLBACK & MICRO-DETAIL)
// ============================================================================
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

function cpuRidged(xIn, yIn, octaves) {
  let x = xIn;
  let y = yIn;
  let v = 0.0;
  let amp = 0.54;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    const n = 1.0 - Math.abs(cpuNoise(x * freq, y * freq) * 2.0 - 1.0);
    v += n * n * amp;
    const nx = x * 0.8 - y * 0.6 + 3.7;
    const ny = x * 0.6 + y * 0.8 + 5.1;
    x = nx;
    y = ny;
    freq *= 2.08;
    amp *= 0.48;
  }
  return v;
}

/**
 * Smooth flight corridor safety ceiling so real DEM spikes never clip the craft/camera.
 * Narrowed & lifted to match the new camSpline (18.2 -> 39.2) while preserving
 * Everest Summit (-3.5, -72) and all flanking Himalayan peaks at 100% razor height.
 */
function evalFlightCorridorCeiling(wx, wz) {
  if (wz < -60.0 || wz > 120.0) return 999.0;
  const latDist = Math.abs(wx - (-0.8 + (wz / 92.0) * 1.4));
  if (latDist > 13.5) return 999.0;

  // Approximate camera spline altitude along Z from +92 -> -60
  let camApproxY = 27.0;
  if (wz > 38.0) {
    const k = Math.max(0, Math.min(1, (92.0 - wz) / 54.0));
    camApproxY = 18.2 + k * 10.8;
  } else if (wz > 2.0) {
    const k = (38.0 - wz) / 36.0;
    camApproxY = 29.0 + k * 5.8;
  } else if (wz > -34.0) {
    const k = (2.0 - wz) / 36.0;
    camApproxY = 34.8 + k * 1.4;
  } else {
    const k = (-34.0 - wz) / 26.0;
    camApproxY = 36.2 + k * 2.6;
  }

  const blend = Math.max(0, Math.min(1, 1.0 - latDist / 13.5));
  const softBlend = blend * blend * (3.0 - 2.0 * blend);
  const safeClearY = camApproxY - 4.0;
  return safeClearY + (1.0 - softBlend) * 62.0;
}

/**
 * Instant Frame-0 Everest North Face + Rongbuk Glacier procedural elevation (meters)
 * used immediately before AWS Terrarium DEM tiles finish downloading.
 */
function evalFallbackEverestMeters(wx, wz) {
  const dxE = wx - SUMMIT_WORLD_X;
  const dzE = wz - SUMMIT_WORLD_Z;

  // Mount Everest Pyramid + Northeast & West Ridges
  const everestCore =
    3650.0 * Math.exp(-Math.pow(Math.hypot(dxE * 0.92, dzE * 0.96) / 36.0, 1.32));
  const neRidge =
    2600.0 *
    Math.exp(-Math.pow(Math.abs(dzE - dxE * 0.56) / 12.5, 1.45)) *
    Math.exp(-Math.pow((dxE + 24.0) / 38.0, 2.0));
  const westRidge =
    2750.0 *
    Math.exp(-Math.pow(Math.abs(dzE + dxE * 0.44) / 13.0, 1.45)) *
    Math.exp(-Math.pow((dxE - 28.0) / 40.0, 2.0));

  // Lhotse (South-East of Everest) & Nuptse (South-West)
  const lhotse =
    3300.0 * Math.exp(-Math.pow(Math.hypot(wx + 24.0, wz + 122.0) / 42.0, 1.45));
  const nuptse =
    2850.0 * Math.exp(-Math.pow(Math.hypot(wx - 36.0, wz + 110.0) / 36.0, 1.48));

  // Changtse (North-West flank) & East Rongbuk Flanks framing the glacial corridor
  const changtse =
    2550.0 * Math.exp(-Math.pow(Math.hypot(wx - 44.0, wz + 14.0) / 38.0, 1.50));
  const eastWall =
    2480.0 * Math.exp(-Math.pow(Math.hypot(wx + 52.0, wz - 18.0) / 44.0, 1.52));
  const northRidgeL =
    2300.0 * Math.exp(-Math.pow(Math.hypot(wx + 66.0, wz - 82.0) / 48.0, 1.50));
  const northRidgeR =
    2380.0 * Math.exp(-Math.pow(Math.hypot(wx - 68.0, wz - 76.0) / 48.0, 1.50));

  // North Col saddle connecting Changtse to Everest
  const northCol =
    1850.0 * Math.exp(-Math.pow(Math.hypot(wx - 6.0, wz + 26.0) / 22.0, 1.65));

  // Carve main Rongbuk Glacier valley along the central flight axis (+Z)
  const valleyMask =
    1.0 -
    0.42 *
      Math.exp(-Math.pow((wx - Math.sin(wz * 0.03) * 8.0) / 26.0, 2.0)) *
      Math.max(0, Math.min(1, (wz + 38.0) / 95.0));

  const baseRelief =
    Math.max(
      everestCore,
      neRidge,
      westRidge,
      lhotse,
      nuptse,
      changtse,
      eastWall,
      northRidgeL,
      northRidgeR,
      northCol
    ) * valleyMask;

  const ridgeMask = Math.min(1.0, baseRelief / 1100.0);
  const detail =
    cpuRidged(wx * 0.055, wz * 0.055, 5) * (540.0 * ridgeMask) +
    cpuRidged(wx * 0.16, wz * 0.16, 3) * (175.0 * ridgeMask);

  return 5180.0 + baseRelief + detail;
}

function metersToWorldY(elevMeters, wx, wz) {
  // Subtle alpine arête sharpening: lifts high-elevation ridges (>6,200m) for
  // razor-crisp Himalayan pyramid steepness matching Google Earth 3D relief
  const highNorm = Math.max(0.0, Math.min(1.0, (elevMeters - 5800.0) / 3050.0));
  const areteBoostM = Math.pow(highNorm, 1.45) * 340.0;
  const microCragM =
    highNorm > 0.08
      ? (cpuRidged(wx * 0.14, wz * 0.14, 2) - 0.35) * 115.0 * highNorm
      : 0.0;

  let wy = WORLD_BASE_Y + (elevMeters + areteBoostM + microCragM - BASE_ELEV_M) * ELEV_TO_Y;

  // Smooth perimeter skirt blend into deep valley mist floor
  const rx = (wx - WORLD_CENTER_X) / (WORLD_WIDTH * 0.5);
  const rz = (wz - WORLD_CENTER_Z) / (WORLD_DEPTH * 0.5);
  const edgeD = Math.max(Math.abs(rx), Math.abs(rz));
  const skirt = 1.0 - Math.max(0, Math.min(1, (edgeD - 0.80) / 0.20));
  const smoothSkirt = skirt * skirt * (3.0 - 2.0 * skirt);
  wy = -24.0 + (wy - -24.0) * smoothSkirt;

  // Clean Stratosphere Abyss drop-off south of the Everest/Lhotse crest (wz < -104)
  // so the forward view toward DIAMOND_ANCHOR (0, 14.2, -148) is 100% unobstructed!
  if (wz < -104.0) {
    const southFade = Math.max(0.0, Math.min(1.0, (-104.0 - wz) / 34.0));
    const sfSmooth = southFade * southFade * (3.0 - 2.0 * southFade);
    wy = wy * (1.0 - sfSmooth) + -36.0 * sfSmooth;
  }

  // Apply non-intrusive flight corridor clearance safety envelope
  const ceiling = evalFlightCorridorCeiling(wx, wz);
  if (wy > ceiling) {
    wy = ceiling + (wy - ceiling) * 0.14;
  }
  return wy;
}

// ============================================================================
// 3. REAL AWS TERRARIUM DEM + ESRI WORLD IMAGERY TILE FETCHERS (CORS-SAFE)
// ============================================================================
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

/**
 * Computes exact Slippy Map tile index range covering either the full 24.64km
 * Everest massif or an optional high-zoom focus corridor rect.
 */
function getTerrainTileBounds(zoom, focusRect = null) {
  const n = Math.pow(2, zoom);
  const wxMin = focusRect ? focusRect.wxMin : WORLD_CENTER_X - WORLD_WIDTH * 0.5;
  const wxMax = focusRect ? focusRect.wxMax : WORLD_CENTER_X + WORLD_WIDTH * 0.5;
  const wzMin = focusRect ? focusRect.wzMin : WORLD_CENTER_Z - WORLD_DEPTH * 0.5;
  const wzMax = focusRect ? focusRect.wzMax : WORLD_CENTER_Z + WORLD_DEPTH * 0.5;

  const mxA = worldToMercX(wxMin);
  const mxB = worldToMercX(wxMax);
  const myA = worldToMercY(wzMin);
  const myB = worldToMercY(wzMax);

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
 * Downloads real AWS Terrarium DEM tiles (Zoom 12) via Promise.allSettled and
 * decodes RGB -> real elevation in meters into a bilinear-samplable Float32 grid.
 */
async function fetchTerrariumDemGrid(zoom = 12) {
  const bounds = getTerrainTileBounds(zoom);
  const cols = bounds.txMax - bounds.txMin + 1;
  const rows = bounds.tyMax - bounds.tyMin + 1;
  const tileSize = 256;

  const tasks = [];
  for (let ty = bounds.tyMin; ty <= bounds.tyMax; ty++) {
    for (let tx = bounds.txMin; tx <= bounds.txMax; tx++) {
      const url = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zoom}/${tx}/${ty}.png`;
      tasks.push(
        loadCorsImage(url, 14000).then((img) => ({ tx, ty, img }))
      );
    }
  }

  const results = await Promise.allSettled(tasks);
  let loadedCount = 0;

  const fullW = cols * tileSize;
  const fullH = rows * tileSize;
  const cv = document.createElement('canvas');
  cv.width = fullW;
  cv.height = fullH;
  const ctx = cv.getContext('2d', { willReadFrequently: true });

  // Neutral 5400m base fill in case any single edge tile fails
  ctx.fillStyle = 'rgb(149, 24, 0)';
  ctx.fillRect(0, 0, fullW, fullH);

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (r.status === 'fulfilled' && r.value) {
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
    // Clamp physically valid Himalayan altitudes (2000m - 9200m)
    elevGrid[p] = Number.isFinite(meters) ? Math.max(2500.0, Math.min(9100.0, meters)) : 5400.0;
  }

  // Bilinear elevation sampler in world (wx, wz) coordinates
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

  return { sampleMeters, loadedCount, totalCount: tasks.length };
}

/**
 * Fetches ESRI World Imagery real satellite tiles via Promise.allSettled and
 * composites them pixel-for-pixel (180° Mercator-aligned) onto the pre-allocated
 * CanvasTexture with crisp alpine color grading. Supports optional high-zoom
 * corridor patches (Zoom 14 over Everest North Face) for razor-sharp FPV passes!
 */
async function streamEsriSatelliteIntoCanvas(
  canvas,
  tex,
  zoom,
  isDisposedFn,
  focusRect = null
) {
  const bounds = getTerrainTileBounds(zoom, focusRect);
  const wxLeft = WORLD_CENTER_X - WORLD_WIDTH * 0.5;
  const wzTop = WORLD_CENTER_Z - WORLD_DEPTH * 0.5;
  const cw = canvas.width;
  const ch = canvas.height;

  const tasks = [];
  for (let ty = bounds.tyMin; ty <= bounds.tyMax; ty++) {
    for (let tx = bounds.txMin; tx <= bounds.txMax; tx++) {
      // ESRI World Imagery uses /{z}/{y}/{x} ordering
      const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${ty}/${tx}`;
      tasks.push(
        loadCorsImage(url, 15000).then((img) => ({ tx, ty, img }))
      );
    }
  }

  const results = await Promise.allSettled(tasks);
  if (isDisposedFn && isDisposedFn()) return 0;

  const ctx = canvas.getContext('2d');
  let loaded = 0;

  ctx.save();
  // Crisp Google Earth alpine de-haze & bright snow/granite micro-contrast
  ctx.filter = 'contrast(1.15) saturate(1.10) brightness(1.05)';

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (r.status !== 'fulfilled' || !r.value) continue;

    const { tx, ty, img } = r.value;
    const mx0 = tx / bounds.n;
    const mx1 = (tx + 1) / bounds.n;
    const my0 = ty / bounds.n;
    const my1 = (ty + 1) / bounds.n;

    // Exact world coordinates of tile bounds (mx increases -> -X; my increases -> -Z)
    const tileWxMin = mercXToWorldX(mx1);
    const tileWxMax = mercXToWorldX(mx0);
    const tileWzMin = mercYToWorldZ(my1);
    const tileWzMax = mercYToWorldZ(my0);

    // Map world rect to exact PlaneGeometry UV -> Canvas pixel coordinates
    const px0 = ((tileWxMin - wxLeft) / WORLD_WIDTH) * cw;
    const px1 = ((tileWxMax - wxLeft) / WORLD_WIDTH) * cw;
    const py0 = ((tileWzMin - wzTop) / WORLD_DEPTH) * ch;
    const py1 = ((tileWzMax - wzTop) / WORLD_DEPTH) * ch;

    const pw = px1 - px0;
    const ph = py1 - py0;

    // Slight +0.75px bleed prevents sub-pixel tile seam lines under anisotropic filtering
    ctx.save();
    ctx.translate(px0 + pw, py0 + ph);
    ctx.scale(-1, -1);
    ctx.drawImage(img, -0.5, -0.5, pw + 1.0, ph + 1.0);
    ctx.restore();
    loaded++;
  }

  ctx.restore();

  if (loaded > 0 && !focusRect) {
    // Feather outer 6% canvas border smoothly into atmospheric horizon mist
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
// 4. PROCEDURAL FALLBACK SATELLITE CANVAS & GRANITE MICRO-NORMAL MAP
// ============================================================================
function createInitialSatelliteCanvas(size = 2048) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');

  // Paint instant high-detail alpine glacier/granite base on Frame 0 (offline-safe)
  const lowSize = 256;
  const tmp = document.createElement('canvas');
  tmp.width = lowSize;
  tmp.height = lowSize;
  const tctx = tmp.getContext('2d');
  const img = tctx.createImageData(lowSize, lowSize);
  const d = img.data;

  const wxLeft = WORLD_CENTER_X - WORLD_WIDTH * 0.5;
  const wzTop = WORLD_CENTER_Z - WORLD_DEPTH * 0.5;

  for (let py = 0; py < lowSize; py++) {
    const wz = wzTop + (py / (lowSize - 1)) * WORLD_DEPTH;
    for (let px = 0; px < lowSize; px++) {
      const wx = wxLeft + (px / (lowSize - 1)) * WORLD_WIDTH;
      const elev = evalFallbackEverestMeters(wx, wz);
      const ex = evalFallbackEverestMeters(wx + 2.2, wz) - elev;
      const ez = evalFallbackEverestMeters(wx, wz + 2.2) - elev;
      const slope = 1.0 / Math.sqrt(1.0 + (ex * ex + ez * ez) * 0.00028);

      const nRock = cpuRidged(wx * 0.09, wz * 0.09, 3);
      const strata = Math.sin(elev * 0.025 + nRock * 4.5) * 0.5 + 0.5;

      // Snow vs Dark Himalayan Granite + 8,400m Yellow Band
      const snowK = Math.max(
        0,
        Math.min(1, (slope - 0.52) * 3.1 + (nRock - 0.5) * 0.45 + (elev - 6200) * 0.00008)
      );
      const yb = Math.exp(-Math.pow((elev - 8350) / 180, 2)) * 0.42;

      let rr = 48 + strata * 34 + nRock * 28;
      let gg = 56 + strata * 34 + nRock * 26;
      let bb = 72 + strata * 36 + nRock * 24;

      // Yellow Band sandstone strata
      rr = rr * (1 - yb) + 146 * yb;
      gg = gg * (1 - yb) + 132 * yb;
      bb = bb * (1 - yb) + 114 * yb;

      // Glacial ice turquoise tint in valley floors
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
 * Generates an isotropic, non-striped fine alpine granite & crystalline snow
 * grain normal map (ZERO repeating corduroy/fingerprint wave artifacts!).
 */
function createAlpineDetailNormalTexture() {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  // Periodic multi-octave isotropic value noise (no directional stripes!)
  const tileHash = (ix, iy, p) => {
    const wx = ((ix % p) + p) % p;
    const wy = ((iy % p) + p) % p;
    const n = Math.sin(wx * 127.1 + wy * 311.7 + p * 19.3) * 43758.5453123;
    return n - Math.floor(n);
  };
  const periodicNoise = (u, v, period) => {
    const x = u * period;
    const y = v * period;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3.0 - 2.0 * fx);
    const uy = fy * fy * (3.0 - 2.0 * fy);
    const a = tileHash(ix, iy, period);
    const b = tileHash(ix + 1, iy, period);
    const c = tileHash(ix, iy + 1, period);
    const e = tileHash(ix + 1, iy + 1, period);
    return a + (b - a) * ux + (c - a) * uy * (1.0 - ux) + (e - b) * ux * uy;
  };

  const hGrid = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const n1 = periodicNoise(u, v, 8) * 0.44;
      const n2 = periodicNoise(u, v, 16) * 0.28;
      const n3 = periodicNoise(u, v, 32) * 0.18;
      const n4 = periodicNoise(u, v, 64) * 0.10;
      hGrid[y * size + x] = n1 + n2 + n3 + n4;
    }
  }

  const strength = 1.15;
  for (let y = 0; y < size; y++) {
    const ym = (y - 1 + size) % size;
    const yp = (y + 1) % size;
    for (let x = 0; x < size; x++) {
      const xm = (x - 1 + size) % size;
      const xp = (x + 1) % size;

      const dx = (hGrid[y * size + xp] - hGrid[y * size + xm]) * strength;
      const dy = (hGrid[yp * size + x] - hGrid[ym * size + x]) * strength;
      const dz = 1.0;
      const invLen = 1.0 / Math.sqrt(dx * dx + dy * dy + dz * dz);

      const idx = (y * size + x) * 4;
      d[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      d[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      d[idx + 2] = Math.round((dz * invLen * 0.5 + 0.5) * 255);
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 5. IN-PLACE DEM GEOMETRY, RAYMARCHED ALPINE SHADOWS & CAVITY AO BAKER
// ============================================================================
function createPreallocatedEverestGeometry(segX, segZ) {
  const geo = new THREE.PlaneGeometry(WORLD_WIDTH, WORLD_DEPTH, segX, segZ);
  geo.rotateX(-Math.PI / 2);

  const posAttr = geo.attributes.position;
  const uvAttr = geo.attributes.uv;
  const count = posAttr.count;

  // Pre-allocate vertex color buffer before Frame 1 (WebGPU pipeline stability!)
  const colorArray = new Float32Array(count * 3);
  colorArray.fill(1.0);
  geo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));

  // Apply gentle focus warp toward the flight corridor & Everest North Face
  const wxLeft = WORLD_CENTER_X - WORLD_WIDTH * 0.5;
  const wzTop = WORLD_CENTER_Z - WORLD_DEPTH * 0.5;
  const cols = segX + 1;
  const rows = segZ + 1;

  for (let iz = 0; iz < rows; iz++) {
    const tz = iz / segZ;
    // Focus near Everest North Face & Rongbuk corridor (normalized Z ~0.42)
    const wzNorm = warpCoord(tz, 0.42, 0.28);
    const wz = wzTop + wzNorm * WORLD_DEPTH;

    for (let ix = 0; ix < cols; ix++) {
      const tx = ix / segX;
      // Focus near central flight corridor (normalized X = 0.5)
      const wxNorm = warpCoord(tx, 0.5, 0.30);
      const wx = wxLeft + wxNorm * WORLD_WIDTH;

      const idx = iz * cols + ix;
      posAttr.setXYZ(idx, wx - WORLD_CENTER_X, 0.0, wz - WORLD_CENTER_Z);
      // Exact world-locked UV matching satelliteCanvas pixel-for-pixel
      uvAttr.setXY(idx, wxNorm, 1.0 - wzNorm);
    }
  }

  posAttr.needsUpdate = true;
  uvAttr.needsUpdate = true;
  return geo;
}

/**
 * Updates pre-allocated position, normal, and vertex color buffers IN-PLACE
 * using either the instant fallback evaluator or real AWS Terrarium DEM sampler.
 * Bakes CPU-raymarched Golden Alpenglow mountain shadows, deep indigo valley
 * bounce, and multi-scale Cavity AO directly into vertex colors.
 */
function bakeEverestTerrainInPlace(geo, sampleMetersFn) {
  const posAttr = geo.attributes.position;
  const colAttr = geo.attributes.color;
  const count = posAttr.count;

  let peakWorldX = SUMMIT_WORLD_X;
  let peakWorldY = WORLD_SUMMIT_Y;
  let peakWorldZ = SUMMIT_WORLD_Z;
  let maxSummitSearchY = -999.0;

  // Pass 1: Update Y heights in-place from DEM + find exact Everest Summit crest
  for (let i = 0; i < count; i++) {
    const wx = posAttr.getX(i) + WORLD_CENTER_X;
    const wz = posAttr.getZ(i) + WORLD_CENTER_Z;
    const elevM = sampleMetersFn(wx, wz);
    const wy = metersToWorldY(elevM, wx, wz);
    posAttr.setY(i, wy);

    // Track exact summit point near Everest coordinate window for snow plume anchor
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

  // Low-angle Golden Alpenglow sun vector (West-Southwest Himalayan sunset)
  const sunLen = Math.hypot(0.76, 0.27, -0.34);
  const sunX = 0.76 / sunLen;
  const sunY = 0.27 / sunLen;
  const sunZ = -0.34 / sunLen;

  // Pass 2: Bake Raymarched Mountain Shadows + Multi-Scale Cavity AO + Alpenglow Contrast
  const raySteps = [2.4, 5.2, 9.0, 14.0, 20.5, 29.0, 40.0, 54.0, 72.0];

  for (let i = 0; i < count; i++) {
    const wx = posAttr.getX(i) + WORLD_CENTER_X;
    const wy = posAttr.getY(i);
    const wz = posAttr.getZ(i) + WORLD_CENTER_Z;

    const nx = normAttr.getX(i);
    const ny = normAttr.getY(i);
    const nz = normAttr.getZ(i);

    // 2A. Multi-scale Laplacian Cavity AO (crisp ridges vs recessed couloirs)
    const hL1 = metersToWorldY(sampleMetersFn(wx - 2.2, wz), wx - 2.2, wz);
    const hR1 = metersToWorldY(sampleMetersFn(wx + 2.2, wz), wx + 2.2, wz);
    const hB1 = metersToWorldY(sampleMetersFn(wx, wz - 2.2), wx, wz - 2.2);
    const hF1 = metersToWorldY(sampleMetersFn(wx, wz + 2.2), wx, wz + 2.2);
    const avgLocal = (hL1 + hR1 + hB1 + hF1) * 0.25;

    const hL2 = metersToWorldY(sampleMetersFn(wx - 7.5, wz), wx - 7.5, wz);
    const hR2 = metersToWorldY(sampleMetersFn(wx + 7.5, wz), wx + 7.5, wz);
    const hB2 = metersToWorldY(sampleMetersFn(wx, wz - 7.5), wx, wz - 7.5);
    const hF2 = metersToWorldY(sampleMetersFn(wx, wz + 7.5), wx, wz + 7.5);
    const avgMacro = (hL2 + hR2 + hB2 + hF2) * 0.25;

    // Positive convexity = exposed crest/ridge; negative = carved gully/crevasse
    const ridgeConvex = (wy - avgLocal) * 0.36 + (wy - avgMacro) * 0.14;
    const cavityAO = Math.max(0.56, Math.min(1.06, 0.88 + ridgeConvex * 0.24));

    // 2B. Raymarched Soft Penumbra Terrain Self-Shadowing against Real DEM Peaks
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

    // 2C. Altitude-Based Alpenglow & Luminous Himalayan Sapphire Shadow Palette
    const altNorm = Math.max(0.0, Math.min(1.0, (wy - -14.0) / 48.0));
    const steepRock = Math.max(0.0, Math.min(1.0, (0.80 - ny) * 2.1));

    // Shadow color: clean sunlit-sky sapphire bounce (never muddy dark during FPV!)
    const shR = 0.52 + altNorm * 0.10;
    const shG = 0.64 + altNorm * 0.10;
    const shB = 0.86 + altNorm * 0.08;

    // Sunlit color: crisp Golden-Peach Alpenglow on high ridges, bright snow daylight
    const warmK = altNorm * 0.58 + (1.0 - steepRock) * 0.22;
    const litR = 0.98 + warmK * 0.02;
    const litG = 0.96 - warmK * 0.01;
    const litB = 0.94 - warmK * 0.06;

    let r = (shR + (litR - shR) * sunVis) * cavityAO;
    let g = (shG + (litG - shG) * sunVis) * cavityAO;
    let b = (shB + (litB - shB) * sunVis) * cavityAO;

    // Gentle glacial valley atmospheric lift at deep valley floor elevations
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

  colAttr.needsUpdate = true;

  return { peakWorldX, peakWorldY, peakWorldZ };
}

// ============================================================================
// 6. SHARED 3D DEPTH-OCCLUDED IMAX QUOTE PLANE BUILDER (REUSED BY MODULE 8)
// ============================================================================

/**
 * Generates a crisp 2048px canvas-textured 3D IMAX quote plane floating behind peaks.
 * @param {{ line1: string, line2?: string, subLine?: string, width: number, height: number, position: number[] }} spec
 * @returns {THREE.Mesh}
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
  mesh.visible = false;
  mesh.frustumCulled = false;
  mesh.renderOrder = 3;
  return mesh;
}

// ============================================================================
// 7. CINEMATIC HIMALAYAN SKY DOME (SAFE TSL + AUTOMATIC FALLBACK)
// ============================================================================
function createImaxSkyDome(shared) {
  const { uSunsetStrength, uCobaltStrength, uAuroraGlow, uDarken } = shared;
  const geo = new THREE.SphereGeometry(720, 44, 28);

  try {
    const d = normalize(positionLocal);
    const h = clamp(d.y.mul(0.5).add(0.5), 0.0, 1.0);

    // High-altitude stratospheric Rayleigh gradient (deep cobalt zenith -> crisp horizon)
    const topC = mix(vec3(0.018, 0.055, 0.155), vec3(0.018, 0.062, 0.215), uCobaltStrength);
    const midC = mix(vec3(0.078, 0.195, 0.395), vec3(0.072, 0.215, 0.515), uCobaltStrength);
    const horC = mix(vec3(0.525, 0.625, 0.745), vec3(0.540, 0.690, 0.850), uCobaltStrength);

    let col = mix(horC, midC, smoothstep(0.47, 0.66, h));
    col = mix(col, topC, smoothstep(0.62, 0.90, h));

    // Thin-air horizon scatter band
    const horArg = d.y.sub(0.015).div(0.072);
    const horBand = exp(horArg.mul(horArg).negate());
    col = mix(col, vec3(0.86, 0.92, 0.98), horBand.mul(0.36).mul(float(1.0).sub(uDarken)));

    // Low-angle Golden Alpenglow Sunset Band (+X West)
    const sb = d.y.sub(0.048).div(0.098);
    const sunsetBand = exp(sb.mul(sb).negate());
    const rightSide = smoothstep(-0.18, 0.75, d.x);
    col = mix(col, vec3(0.97, 0.69, 0.50), sunsetBand.mul(rightSide).mul(0.66).mul(uSunsetStrength));

    // Warm Solar Scattering Aureole around low-angle West-Southwest sun
    const sunDir = normalize(vec3(0.76, 0.27, -0.34));
    const sunDot = max(float(0.0001), dot(d, sunDir));
    const sunAureole = pow(sunDot, float(18.0)).mul(0.42).add(pow(sunDot, float(120.0)).mul(0.55));
    col = col.add(
      vec3(1.0, 0.84, 0.64)
        .mul(sunAureole)
        .mul(float(0.32).add(uSunsetStrength.mul(0.68)))
        .mul(float(1.0).sub(uDarken))
    );

    // Twilight Violet & Polar Aurora Atmospheric Glow
    const vb = d.y.sub(0.045).div(0.085);
    col = mix(col, vec3(0.28, 0.24, 0.44), exp(vb.mul(vb).negate()).mul(0.38).mul(uCobaltStrength));

    const ab = d.y.sub(0.08).div(0.18);
    col = mix(col, vec3(0.08, 0.34, 0.48), exp(ab.mul(ab).negate()).mul(uAuroraGlow).mul(0.52));

    // Deep obsidian transition for Diamond Heart & 05 Portals
    col = mix(col, vec3(0.016, 0.028, 0.058), uDarken);

    const mat = new THREE.MeshBasicNodeMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    mat.colorNode = col;

    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = -10;
    return { mesh, isTsl: true };
  } catch (err) {
    console.warn('[everestWorld] SkyDome TSL fallback activated:', err);
    const cv = document.createElement('canvas');
    cv.width = 512;
    cv.height = 512;
    const ctx = cv.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0.0, '#071738');
    g.addColorStop(0.42, '#224a7f');
    g.addColorStop(0.52, '#a8b7c9');
    g.addColorStop(1.0, '#132238');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);
    const fallbackTex = new THREE.CanvasTexture(cv);
    fallbackTex.colorSpace = THREE.SRGBColorSpace;
    const mat = new THREE.MeshBasicMaterial({
      map: fallbackTex,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.renderOrder = -10;
    return { mesh, isTsl: false };
  }
}

// ============================================================================
// 8. 360° DISTANT HIMALAYAN HORIZON SILHOUETTE RING (SOFT MIST-BLENDED ALPHA)
// ============================================================================
function createHorizonVerticalAlphaTexture() {
  const cv = document.createElement('canvas');
  cv.width = 16;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  // Top (v=1 -> py=0): crisp snow-capped silhouettes; Bottom (v=0 -> py=128): dissolves cleanly into valley haze
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0.00, 'rgba(255,255,255,1.0)');
  g.addColorStop(0.62, 'rgba(255,255,255,0.92)');
  g.addColorStop(0.84, 'rgba(255,255,255,0.38)');
  g.addColorStop(1.00, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 16, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.needsUpdate = true;
  return tex;
}

function createDistantHimalayanHorizonRing({
  radius,
  baseY,
  peakScale,
  seedOff,
  alphaMap,
  renderOrder
}) {
  const segU = 144;
  const segV = 12;
  const geo = new THREE.CylinderGeometry(radius, radius * 1.15, 108, segU, segV, true);
  const pos = geo.attributes.position;
  const colArray = new Float32Array(pos.count * 3);

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vy = pos.getY(i);
    const vz = pos.getZ(i);
    const ang = Math.atan2(vz, vx);
    const vNorm = (vy + 54.0) / 108.0;

    const p1 = cpuRidged(Math.cos(ang) * 3.4 + seedOff, Math.sin(ang) * 3.4 - seedOff, 4);
    const p2 = cpuRidged(Math.cos(ang) * 8.2 - seedOff * 1.2, Math.sin(ang) * 8.2 + seedOff, 3);
    const peakH = (p1 * 0.68 + p2 * 0.32) * peakScale;
    const newY = baseY - 34.0 + vNorm * (30.0 + peakH);
    const radialPush = 1.0 + (1.0 - vNorm) * 0.22;
    pos.setXYZ(i, vx * radialPush, newY, vz * radialPush);

    // Subtle snow-capped horizon silhouettes bathed in soft Aerial Perspective haze
    const snowCap = Math.max(0, Math.min(1, (vNorm - 0.50) * 2.2)) * (0.45 + p2 * 0.55);
    const westWarm = Math.max(0, Math.cos(ang)) * 0.24;
    const baseR = 0.44 + snowCap * 0.36 + westWarm * snowCap * 0.24;
    const baseG = 0.54 + snowCap * 0.32 + westWarm * snowCap * 0.12;
    const baseB = 0.70 + snowCap * 0.26;

    colArray[i * 3] = Math.min(1.0, baseR);
    colArray[i * 3 + 1] = Math.min(1.0, baseG);
    colArray[i * 3 + 2] = Math.min(1.0, baseB);
  }

  geo.setAttribute('color', new THREE.BufferAttribute(colArray, 3));
  geo.computeVertexNormals();

  const mat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    alphaMap,
    side: THREE.BackSide,
    transparent: true,
    opacity: 0.88,
    fog: true,
    depthWrite: false
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = renderOrder;
  return { mesh, mat };
}

// ============================================================================
// 9. ZERO-EDGE ORGANIC ALPINE VALLEY CLOUD SEA (100% WEBGPU/WEBGL2 SAFE)
// ============================================================================
function createOrganicCloudTexture(seedVal) {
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

      // Guaranteed zero alpha strictly before quad edges (zero rectangular curtains!)
      const env = Math.max(0, Math.min(1, 1.0 - (r - 0.14) / 0.74));
      const softEnv = env * env * env;

      const f1 = cpuNoise(nx * 2.3 + seedVal * 3.1, ny * 2.3 - seedVal * 1.7);
      const f2 = cpuNoise(nx * 5.2 - seedVal * 2.4, ny * 5.2 + seedVal * 2.9);
      const f3 = cpuNoise(nx * 10.4 + seedVal, ny * 10.4 - seedVal);
      const wisp = f1 * 0.56 + f2 * 0.30 + f3 * 0.14;
      const dens = Math.max(0, Math.min(1, (wisp - 0.28) / 0.58));

      // Subtle sunlit upper puff vs cool underside shading baked into cloud texture
      const shade = 0.84 + Math.max(0, -ny * 0.5 + 0.5) * 0.16;
      const idx = (py * size + px) * 4;
      d[idx] = Math.round(246 * shade);
      d[idx + 1] = Math.round(250 * shade);
      d[idx + 2] = Math.round(255 * shade);
      d[idx + 3] = Math.round(softEnv * dens * 215);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 10. VOLUMETRIC SUN GOD-RAYS & SUBTLE ANAMORPHIC LENS FLARE (CONTROLLED GLOW)
// ============================================================================
function createGodRayShaftTexture() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 512);

  // Soft volumetric beam fading smoothly to zero on all 4 sides
  const gVert = ctx.createLinearGradient(0, 0, 0, 512);
  gVert.addColorStop(0.0, 'rgba(255, 226, 188, 0.0)');
  gVert.addColorStop(0.18, 'rgba(255, 222, 180, 0.55)');
  gVert.addColorStop(0.55, 'rgba(255, 206, 162, 0.24)');
  gVert.addColorStop(1.0, 'rgba(255, 198, 154, 0.0)');

  ctx.fillStyle = gVert;
  ctx.fillRect(0, 0, 256, 512);

  // Horizontal Gaussian beam profile mask
  ctx.globalCompositeOperation = 'destination-in';
  const gHoriz = ctx.createLinearGradient(0, 0, 256, 0);
  gHoriz.addColorStop(0.0, 'rgba(255,255,255,0.0)');
  gHoriz.addColorStop(0.32, 'rgba(255,255,255,0.55)');
  gHoriz.addColorStop(0.50, 'rgba(255,255,255,1.0)');
  gHoriz.addColorStop(0.68, 'rgba(255,255,255,0.55)');
  gHoriz.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = gHoriz;
  ctx.fillRect(0, 0, 256, 512);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAnamorphicStreakTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 512, 64);

  const g = ctx.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0.0, 'rgba(255, 212, 168, 0.0)');
  g.addColorStop(0.28, 'rgba(255, 212, 168, 0.22)');
  g.addColorStop(0.50, 'rgba(255, 244, 228, 0.85)');
  g.addColorStop(0.72, 'rgba(255, 212, 168, 0.22)');
  g.addColorStop(1.0, 'rgba(255, 212, 168, 0.0)');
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
  return tex;
}

function createVolumetricSunAndLensRig(glowTex) {
  const group = new THREE.Group();
  group.visible = true; // Permanently mounted for WebGPU stability

  const rayTex = createGodRayShaftTexture();
  const streakTex = createAnamorphicStreakTexture();

  // 1. Restrained Golden Solar Corona (never clips to screen-wide whiteout)
  const sunHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffd2a0,
    transparent: true,
    opacity: 0.22,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const sunHalo = new THREE.Sprite(sunHaloMat);
  sunHalo.renderOrder = 4;
  group.add(sunHalo);

  // 2. Subtle Anamorphic Horizontal Cinema Lens Flare
  const streakMat = new THREE.SpriteMaterial({
    map: streakTex,
    color: 0xffd8b2,
    transparent: true,
    opacity: 0.14,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const streakSprite = new THREE.Sprite(streakMat);
  streakSprite.renderOrder = 4;
  group.add(streakSprite);

  // 3. Three Soft Volumetric Sun God-Ray Shafts Streaming Over Everest Ridges
  const shaftSpecs = [
    { ox: -14, oy: -28, oz: 12, w: 68, h: 170, tiltZ: 0.56, baseOp: 0.12 },
    { ox: -36, oy: -38, oz: 26, w: 82, h: 195, tiltZ: 0.64, baseOp: 0.10 },
    { ox:   8, oy: -24, oz:  4, w: 54, h: 150, tiltZ: 0.48, baseOp: 0.09 }
  ];
  const shafts = [];
  for (let i = 0; i < shaftSpecs.length; i++) {
    const sp = shaftSpecs[i];
    const mat = new THREE.MeshBasicMaterial({
      map: rayTex,
      color: 0xffd6ad,
      transparent: true,
      opacity: sp.baseOp,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
      depthWrite: false
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(sp.w, sp.h), mat);
    mesh.renderOrder = 4;
    group.add(mesh);
    shafts.push({ mesh, mat, spec: sp });
  }

  // 4. Two Delicate Optical Bokeh Ghosts (Muted Warm Peach + Cool Cyan Counter-Ghost)
  const ghost1Mat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffcba0,
    transparent: true,
    opacity: 0.07,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const ghost1 = new THREE.Sprite(ghost1Mat);
  ghost1.renderOrder = 4;
  group.add(ghost1);

  const ghost2Mat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x9bd0ff,
    transparent: true,
    opacity: 0.055,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const ghost2 = new THREE.Sprite(ghost2Mat);
  ghost2.renderOrder = 4;
  group.add(ghost2);

  // Normalized sun direction matching skyDome & baked DEM shadows
  const sunDir = new THREE.Vector3(0.76, 0.27, -0.34).normalize();
  const sunWorldPos = new THREE.Vector3();

  function update(t, cameraPos, sunsetStr, darkFactor) {
    const env = Math.max(0.0, Math.min(1.0, (0.28 + sunsetStr * 0.72) * (1.0 - darkFactor * 1.15)));

    // Keep permanently mounted; scale cleanly down to 0.0001 when faded out
    if (env <= 0.005) {
      group.scale.setScalar(0.0001);
      sunHaloMat.opacity = 0.0;
      streakMat.opacity = 0.0;
      ghost1Mat.opacity = 0.0;
      ghost2Mat.opacity = 0.0;
      for (let i = 0; i < shafts.length; i++) shafts[i].mat.opacity = 0.0;
      return;
    }

    group.scale.setScalar(1.0);
    sunWorldPos.copy(cameraPos).addScaledVector(sunDir, 380.0);

    const pulse = 0.92 + 0.08 * Math.sin(t * 0.85);
    sunHalo.position.copy(sunWorldPos);
    sunHalo.scale.set(165, 165, 1);
    sunHaloMat.opacity = 0.21 * env * pulse;

    streakSprite.position.copy(sunWorldPos);
    streakSprite.scale.set(270, 22, 1);
    streakMat.opacity = 0.13 * env * pulse;

    ghost1.position.set(
      sunWorldPos.x - 58.0,
      sunWorldPos.y - 18.0,
      sunWorldPos.z + 24.0
    );
    ghost1.scale.set(36, 36, 1);
    ghost1Mat.opacity = 0.065 * env;

    ghost2.position.set(
      sunWorldPos.x - 108.0,
      sunWorldPos.y - 34.0,
      sunWorldPos.z + 42.0
    );
    ghost2.scale.set(24, 24, 1);
    ghost2Mat.opacity = 0.05 * env;

    for (let i = 0; i < shafts.length; i++) {
      const sh = shafts[i];
      const sp = sh.spec;
      sh.mesh.position.set(
        sunWorldPos.x + sp.ox,
        sunWorldPos.y + sp.oy,
        sunWorldPos.z + sp.oz
      );
      sh.mesh.lookAt(cameraPos.x, sh.mesh.position.y, cameraPos.z);
      sh.mesh.rotateZ(sp.tiltZ + Math.sin(t * 0.28 + i * 1.4) * 0.025);
      sh.mat.opacity = sp.baseOp * env * (0.88 + 0.12 * Math.sin(t * 0.6 + i * 2.1));
    }
  }

  function dispose() {
    rayTex.dispose();
    streakTex.dispose();
  }

  return { group, update, dispose };
}

// ============================================================================
// 11. WEBGPU-SAFE SUMMIT JET-STREAM SNOW PLUME & INSTANCED ALPINE SNOWFALL
//     (PERMANENTLY MOUNTED — SCALE TO 0.0001 INSTEAD OF TOGGLING .visible!)
// ============================================================================
function createVolumetricSummitPlume(glowTex) {
  const group = new THREE.Group();
  group.visible = true; // Never toggle .visible mid-flight in WebGPU

  const anchor = { x: SUMMIT_WORLD_X, y: WORLD_SUMMIT_Y, z: SUMMIT_WORLD_Z };
  const count = 96;
  const puffs = [];

  for (let i = 0; i < count; i++) {
    const mat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xeef6ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.setScalar(0.0001);
    group.add(sp);
    puffs.push({
      sprite: sp,
      mat,
      offX: (Math.random() - 0.5) * 1.6,
      offY: -0.25 + Math.random() * 0.85,
      offZ: (Math.random() - 0.5) * 1.6,
      phase: Math.random(),
      spreadSeed: Math.random() - 0.5,
      speed: 0.16 + Math.random() * 0.11
    });
  }

  function setAnchor(x, y, z) {
    anchor.x = x;
    anchor.y = y;
    anchor.z = z;
  }

  function update(t, fadeFactor, warmStrength) {
    if (fadeFactor <= 0.01) {
      group.scale.setScalar(0.0001);
      return;
    }
    group.scale.setScalar(1.0);

    // Subtle alpenglow tint on high-altitude summit jet-stream banner cloud
    const rTint = 0.93 + warmStrength * 0.06;
    const gTint = 0.96 - warmStrength * 0.03;
    const bTint = 1.0 - warmStrength * 0.08;

    for (let i = 0; i < puffs.length; i++) {
      const pf = puffs[i];
      const life = (pf.phase + t * pf.speed) % 1.0;
      const spread = 0.9 + life * life * 11.8;

      // Iconic Everest summit jet-stream plume streaming Eastward (-X in South-facing view)
      pf.sprite.position.set(
        anchor.x + pf.offX - life * 44.0 + Math.sin(life * 6.5 + pf.spreadSeed * 6.28) * 1.2,
        anchor.y + pf.offY + life * 3.8 + Math.sin(life * Math.PI) * 2.0 + pf.spreadSeed * spread * 0.40,
        anchor.z + pf.offZ + pf.spreadSeed * spread * 0.78
      );
      const sz = 1.7 + life * 6.8;
      pf.sprite.scale.set(sz * 1.38, sz * 0.84, 1);

      const fadeIn = Math.min(1.0, life / 0.14);
      const fadeOut = 1.0 - Math.max(0.0, (life - 0.42) / 0.58);
      pf.mat.color.setRGB(rTint, gTint, bTint);
      pf.mat.opacity = fadeIn * fadeOut * 0.23 * fadeFactor;
    }
  }

  return { group, setAnchor, update };
}

function createInstancedAlpineSnow(count, glowTex) {
  // Soft radial spindrift crystal disc (eliminates blocky white diamond squares near lens!)
  const geo = new THREE.PlaneGeometry(0.11, 0.11);
  const mat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xeaf5ff,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending
  });
  const mesh = new THREE.InstancedMesh(geo, mat, count);
  mesh.visible = true; // Permanently mounted in WebGPU (scale to 0.0001 when hidden)
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;

  const basePos = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    basePos[i * 3] = (Math.random() - 0.5) * 68.0;
    basePos[i * 3 + 1] = (Math.random() - 0.5) * 34.0;
    basePos[i * 3 + 2] = (Math.random() - 0.5) * 68.0;
    seeds[i] = Math.random();
  }

  const dummy = new THREE.Object3D();
  const wrap = (val, span) => ((((val % span) + span) % span) - span * 0.5);

  function update(t, camPos, opacity) {
    if (opacity <= 0.015) {
      mesh.scale.setScalar(0.0001);
      mat.opacity = 0.0;
      return;
    }
    mesh.scale.setScalar(1.0);
    mat.opacity = opacity * 0.54;

    const cx = camPos ? camPos.x : 0;
    const cy = camPos ? camPos.y : 18;
    const cz = camPos ? camPos.z : 90;

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const px = basePos[i * 3] - t * (5.6 + s * 7.4);
      const py = basePos[i * 3 + 1] - t * (1.6 + s * 2.2);
      const pz = basePos[i * 3 + 2] + t * (9.0 + s * 10.2);

      const rx = wrap(px - cx + 34.0, 68.0);
      const ry = wrap(py - cy + 17.0, 34.0);
      const rz = wrap(pz - cz + 34.0, 68.0);

      const distSq = rx * rx + ry * ry + rz * rz;
      // Keep generous 4.5-unit lens buffer so flakes never pop huge in front of camera
      const flakeScale = distSq < 20.25 ? 0.0001 : 0.55 + s * 0.85;

      dummy.position.set(cx + rx, cy + ry, cz + rz);
      dummy.rotation.set(0, 0, t * (0.8 + s));
      dummy.scale.setScalar(flakeScale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  return { mesh, update };
}

// ============================================================================
// 12. EVEREST WORLD MASTER FACTORY (GOOGLE EARTH REAL DEM + SATELLITE)
// ============================================================================

/**
 * Builds the Google Earth-grade WebGPU Ultra Everest world and attaches it to the scene.
 * Preserves 100% API compatibility with main.js & diamondPortal.js.
 * @param {{ scene: THREE.Scene, glowTex: THREE.Texture, state: ReturnType<import('../config.js').createInitialState> }} params
 */
export function createEverestWorld({ scene, glowTex, state }) {
  let isDisposed = false;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;
  const himalayaGroup = new THREE.Group();
  scene.add(himalayaGroup);

  // Aerial Perspective Exponential Depth Fog (dynamically graded per Cinema Act)
  const fogSunsetColor = new THREE.Color(0x889bb3);
  const fogCobaltColor = new THREE.Color(0x5274a6);
  const fogAuroraColor = new THREE.Color(0x16425b);
  const fogObsidianColor = new THREE.Color(0x040914);
  const workingFogColor = new THREE.Color().copy(fogSunsetColor);
  const sceneFog = new THREE.FogExp2(fogSunsetColor.getHex(), 0.0024);
  scene.fog = sceneFog;

  // Shared Atmosphere Uniforms for Sky Dome
  const shared = {
    uSunsetStrength: uniform(1.0),
    uCobaltStrength: uniform(0.0),
    uAuroraGlow: uniform(0.0),
    uDarken: uniform(0.0)
  };

  // 1. Stratospheric Alpenglow Sky Dome
  const skyDomeRig = createImaxSkyDome(shared);
  himalayaGroup.add(skyDomeRig.mesh);

  // 2. Dual-Tier 360° Distant Himalayan Horizon Rings (Soft Mist-Blended Base)
  const horizonAlphaTex = createHorizonVerticalAlphaTexture();
  const horizonOuter = createDistantHimalayanHorizonRing({
    radius: 470,
    baseY: -6.0,
    peakScale: 62.0,
    seedOff: 5.3,
    alphaMap: horizonAlphaTex,
    renderOrder: -3
  });
  himalayaGroup.add(horizonOuter.mesh);

  const horizonInner = createDistantHimalayanHorizonRing({
    radius: 310,
    baseY: -10.0,
    peakScale: 44.0,
    seedOff: 1.7,
    alphaMap: horizonAlphaTex,
    renderOrder: -2
  });
  himalayaGroup.add(horizonInner.mesh);

  // 3. Pre-Allocated Unified Real-DEM Everest Massif (Zero Mid-Flight Buffer Allocation!)
  //    Desktop Ultra: 288x288 + 4K satellite atlas | Mobile: 160x160 + 2K atlas (zero OOM!)
  const segX = isMobile ? 160 : state.ultra ? 288 : 196;
  const segZ = isMobile ? 160 : state.ultra ? 288 : 196;

  const everestGeo = createPreallocatedEverestGeometry(segX, segZ);
  const satBundle = createInitialSatelliteCanvas(!isMobile && state.ultra ? 4096 : 2048);
  const detailNormalTex = createAlpineDetailNormalTexture();

  // Stable PBR Material: Real ESRI Satellite Albedo + Baked Raymarched Shadow/AO Vertex Colors + Micro-Grain Normals
  const everestMat = new THREE.MeshStandardMaterial({
    map: satBundle.texture,
    normalMap: detailNormalTex,
    normalScale: new THREE.Vector2(0.20, 0.20),
    vertexColors: true,
    color: new THREE.Color(0xffffff),
    emissive: new THREE.Color(0x0b1a30),
    emissiveIntensity: 0.18,
    roughness: 0.82,
    metalness: 0.03,
    envMapIntensity: 0.56,
    fog: true
  });

  // Populate Frame 0 immediately with procedural Everest North Face fallback
  const initPeak = bakeEverestTerrainInPlace(everestGeo, evalFallbackEverestMeters);

  const everestTerrainMesh = new THREE.Mesh(everestGeo, everestMat);
  everestTerrainMesh.position.set(WORLD_CENTER_X, 0.0, WORLD_CENTER_Z);
  everestTerrainMesh.castShadow = false;
  everestTerrainMesh.receiveShadow = false;
  everestTerrainMesh.frustumCulled = false;
  everestTerrainMesh.renderOrder = 0;
  himalayaGroup.add(everestTerrainMesh);

  // 4. Outer Glacier Horizon Basin Skirt (sealed deep at -24.5y into Aerial Fog)
  const basinGeo = new THREE.PlaneGeometry(1500, 1500, 16, 16);
  basinGeo.rotateX(-Math.PI / 2);
  const basinMat = new THREE.MeshBasicMaterial({
    color: 0x7b93b3,
    transparent: true,
    opacity: 0.86,
    fog: true,
    depthWrite: false
  });
  const basinMesh = new THREE.Mesh(basinGeo, basinMat);
  basinMesh.position.set(0, -24.5, -20);
  basinMesh.frustumCulled = false;
  basinMesh.renderOrder = -1;
  himalayaGroup.add(basinMesh);

  // 5. 3D Depth-Occluded IMAX Quote Planes (Positioned Cleanly Above Flight Rail — ZERO Camera Collision!)
  const ridgeTextMesh = createImaxQuotePlane({
    ...IMAX_QUOTES.ridge,
    width: 24,
    height: 7.5,
    position: [0.0, 29.8, 22.0]
  });
  himalayaGroup.add(ridgeTextMesh);

  const panoramaTextMesh = createImaxQuotePlane({
    ...IMAX_QUOTES.panorama,
    width: 26,
    height: 8.2,
    position: [-1.4, 38.8, -46.0]
  });
  himalayaGroup.add(panoramaTextMesh);

  const inCloudTextMesh = createImaxQuotePlane({
    ...IMAX_QUOTES.everest,
    width: 24,
    height: 7.6,
    position: [-2.0, 42.6, -86.0]
  });
  himalayaGroup.add(inCloudTextMesh);

  // 6. Zero-Edge Organic Alpine Valley Cloud Sea (Permanently Mounted, Scale-Faded)
  const cloudTextures = [
    createOrganicCloudTexture(1.3),
    createOrganicCloudTexture(4.7),
    createOrganicCloudTexture(8.9)
  ];
  const cloudGroup = new THREE.Group();
  cloudGroup.visible = true;
  himalayaGroup.add(cloudGroup);

  const cloudPlanes = [];
  const cloudSpecs = [
    { x: -24, y:  3.5, z:  84, w: 72, h: 30, op: 0.46, tint: 0xe6ddd8, texIdx: 0 },
    { x:  26, y:  4.2, z:  76, w: 78, h: 32, op: 0.44, tint: 0xf0dcd4, texIdx: 1 },
    { x:   0, y:  6.4, z:  54, w: 88, h: 28, op: 0.36, tint: 0xdce6f2, texIdx: 2 },
    { x: -34, y:  2.4, z:  20, w: 84, h: 34, op: 0.48, tint: 0xcadbf0, texIdx: 1 },
    { x:  32, y:  3.0, z:  14, w: 86, h: 34, op: 0.45, tint: 0xc2d5ec, texIdx: 0 },
    { x:  -4, y: 18.5, z: -26, w: 76, h: 30, op: 0.30, tint: 0xd4e4f6, texIdx: 2 },
    { x: -32, y:  4.6, z: -56, w: 74, h: 32, op: 0.42, tint: 0xcde0f4, texIdx: 0 },
    { x:  34, y:  5.2, z: -60, w: 76, h: 32, op: 0.40, tint: 0xc6d8ee, texIdx: 1 },
    { x:  -2, y: 26.5, z: -98, w: 78, h: 30, op: 0.28, tint: 0xaadcee, texIdx: 2 }
  ];

  for (let c = 0; c < cloudSpecs.length; c++) {
    const cs = cloudSpecs[c];
    const mat = new THREE.MeshBasicMaterial({
      map: cloudTextures[cs.texIdx],
      color: cs.tint,
      transparent: true,
      opacity: cs.op,
      side: THREE.DoubleSide,
      fog: true,
      depthWrite: false
    });
    const cp = new THREE.Mesh(new THREE.PlaneGeometry(cs.w, cs.h), mat);
    cp.position.set(cs.x, cs.y, cs.z);
    cp.frustumCulled = false;
    cp.renderOrder = 2;
    cloudGroup.add(cp);
    cloudPlanes.push({
      mesh: cp,
      mat,
      baseX: cs.x,
      baseOp: cs.op,
      driftPhase: c * 1.15
    });
  }

  // 7. Volumetric Sun God-Rays & Subtle Anamorphic Lens Flare Rig
  const sunLensRig = createVolumetricSunAndLensRig(glowTex);
  himalayaGroup.add(sunLensRig.group);

  // 8. WebGPU-Safe Summit Jet-Stream Plume & Instanced Alpine Snowflakes
  const summitPlume = createVolumetricSummitPlume(glowTex);
  summitPlume.setAnchor(initPeak.peakWorldX, initPeak.peakWorldY, initPeak.peakWorldZ);
  himalayaGroup.add(summitPlume.group);

  const alpineSnow = createInstancedAlpineSnow(state.ultra ? 380 : 210, glowTex);
  himalayaGroup.add(alpineSnow.mesh);

  // --------------------------------------------------------------------------
  // 12A. ASYNC IN-PLACE GOOGLE EARTH REAL DEM + SATELLITE HYDRATION PIPELINE
  //      Pass 1: AWS Terrarium DEM z12 + ESRI Satellite z12 (Instant Full Map)
  //      Pass 2: ESRI Satellite z13 (Full 24.6km Massif)
  //      Pass 3: ESRI Satellite z14 (Ultra-Sharp Everest North Face FPV Focus!)
  // --------------------------------------------------------------------------
  async function hydrateRealEverestData() {
    try {
      const [demRes] = await Promise.allSettled([
        fetchTerrariumDemGrid(12),
        streamEsriSatelliteIntoCanvas(satBundle.canvas, satBundle.texture, 12, () => isDisposed)
      ]);

      if (isDisposed) return;

      // Apply Real DEM heights + Raymarched Shadows + Cavity AO IN-PLACE
      if (demRes.status === 'fulfilled' && demRes.value && demRes.value.sampleMeters) {
        const realPeak = bakeEverestTerrainInPlace(everestGeo, demRes.value.sampleMeters);
        summitPlume.setAnchor(realPeak.peakWorldX, realPeak.peakWorldY, realPeak.peakWorldZ);
      }

      // Pass 2: Crisp ESRI Satellite Zoom 13 across full massif
      if (!isDisposed) {
        await streamEsriSatelliteIntoCanvas(
          satBundle.canvas,
          satBundle.texture,
          13,
          () => isDisposed
        );
      }

      // Pass 3 (Ultra): Google Earth Zoom 14 hyper-detail patch along Everest North Face & North Col!
      if (!isDisposed && state.ultra) {
        await streamEsriSatelliteIntoCanvas(
          satBundle.canvas,
          satBundle.texture,
          14,
          () => isDisposed,
          { wxMin: -58.0, wxMax: 58.0, wzMin: -96.0, wzMax: 68.0 }
        );
      }
    } catch (err) {
      console.warn('[everestWorld] Real DEM/Satellite hydration fallback active:', err);
    }
  }

  // Fire non-blocking hydration immediately so tiles stream in during CHARGING X1
  hydrateRealEverestData();

  // Reusable scratch colors (zero per-frame GC allocation)
  const tmpTerrainTint = new THREE.Color();
  const tmpEmissiveTint = new THREE.Color();
  const tmpHorizonTint = new THREE.Color();
  const cWhite = new THREE.Color(0xffffff);
  const cWarmTerrain = new THREE.Color(0xfff4ea);
  const cCobaltTerrain = new THREE.Color(0xeef5ff);
  const cAuroraEmissive = new THREE.Color(0x165e70);
  const cNightEmissive = new THREE.Color(0x050914);
  const cBaseEmissive = new THREE.Color(0x0b1a34);

  function syncAtmosphereAndMaterials({ sunsetStr, cobaltStr, auroraEnv, darkFactor }) {
    shared.uSunsetStrength.value = sunsetStr;
    shared.uCobaltStrength.value = cobaltStr;
    shared.uAuroraGlow.value = auroraEnv;
    shared.uDarken.value = darkFactor;

    // 1. Aerial Perspective Fog Color & Density across Acts
    workingFogColor.copy(fogSunsetColor);
    workingFogColor.lerp(fogCobaltColor, cobaltStr * 0.78);
    workingFogColor.lerp(fogAuroraColor, auroraEnv * 0.72);
    workingFogColor.lerp(fogObsidianColor, Math.min(1.0, darkFactor * 1.15));

    sceneFog.color.copy(workingFogColor);
    // Crisp aerial haze over mountains -> crystal-clear deep space for Diamond Heart Collision
    sceneFog.density = (0.00242 + sunsetStr * 0.00024) * (1.0 - darkFactor * 0.90);

    // 2. Terrain Act Color Grading & Smooth Dissolve into Obsidian Stratosphere
    tmpTerrainTint.copy(cCobaltTerrain).lerp(cWarmTerrain, sunsetStr);
    tmpTerrainTint.lerp(fogObsidianColor, Math.min(1.0, darkFactor * 1.18));
    everestMat.color.copy(tmpTerrainTint);

    tmpEmissiveTint.copy(cBaseEmissive).lerp(cAuroraEmissive, auroraEnv * 0.72);
    tmpEmissiveTint.lerp(cNightEmissive, darkFactor);
    everestMat.emissive.copy(tmpEmissiveTint);
    everestMat.emissiveIntensity = (0.18 + auroraEnv * 0.34) * (1.0 - darkFactor * 0.92);

    // 3. Horizon Rings & Valley Basin Sync
    const horAlpha = Math.max(0.0, 1.0 - darkFactor * 1.55) * (1.0 - auroraEnv * 0.45);
    tmpHorizonTint.copy(cWhite).lerp(fogObsidianColor, darkFactor);
    horizonInner.mat.color.copy(tmpHorizonTint);
    horizonOuter.mat.color.copy(tmpHorizonTint);
    horizonInner.mat.opacity = 0.86 * horAlpha;
    horizonOuter.mat.opacity = 0.78 * horAlpha;

    basinMat.color.copy(workingFogColor);
    basinMat.opacity = 0.86 * Math.max(0.0, 1.0 - darkFactor * 1.45);
  }

  // --------------------------------------------------------------------------
  // 12B. PUBLIC LIFECYCLE API (100% COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function syncResponsiveScale(aspect) {
    const textScale = aspect < 0.95 ? Math.max(0.56, Math.min(0.92, aspect * 1.12)) : 1.0;
    ridgeTextMesh.scale.setScalar(textScale);
    panoramaTextMesh.scale.setScalar(textScale);
    inCloudTextMesh.scale.setScalar(textScale);
  }

  /**
   * WebGPU-safe Orbital -> Everest atmosphere crossfade controller.
   * Keeps the entire Himalayan massif cleanly tucked (scale = 0.0001, zero fog)
   * while AERO-AI X1 is inside the Orbital Space Data Center, then smoothly
   * reveals real-DEM Everest beneath the Stratosphere Cloud Breach deck.
   */
  function updateOrbitalReveal({ t, cameraPos, reveal01 }) {
    const rev = Math.max(0.0, Math.min(1.0, reveal01));

    if (rev <= 0.004) {
      himalayaGroup.scale.setScalar(0.0001);
      sceneFog.density = 0.0;
      sunLensRig.update(t, cameraPos, 0.0, 1.0);
      summitPlume.update(t, 0.0, 0.0);
      alpineSnow.update(t, cameraPos, 0.0);
      return;
    }

    himalayaGroup.visible = true;
    himalayaGroup.scale.setScalar(1.0);
    everestTerrainMesh.visible = true;
    horizonInner.mesh.visible = true;
    horizonOuter.mesh.visible = true;
    basinMesh.visible = true;

    const fadeDark = 1.0 - rev;
    syncAtmosphereAndMaterials({
      sunsetStr: 1.0,
      cobaltStr: 0.0,
      auroraEnv: 0.0,
      darkFactor: fadeDark
    });
    // Ramp Aerial Perspective depth fog smoothly in as we descend into the troposphere
    sceneFog.density = 0.00237 * rev;

    skyDomeRig.mesh.position.copy(cameraPos);
    horizonInner.mesh.position.set(cameraPos.x, 0, cameraPos.z);
    horizonOuter.mesh.position.set(cameraPos.x, 0, cameraPos.z);

    ridgeTextMesh.visible = false;
    panoramaTextMesh.visible = false;
    inCloudTextMesh.visible = false;

    cloudGroup.scale.setScalar(1.0);
    for (let i = 0; i < cloudPlanes.length; i++) {
      const cp = cloudPlanes[i];
      cp.mesh.position.x = cp.baseX + Math.sin(t * 0.14 + cp.driftPhase) * 2.4;
      cp.mat.opacity = cp.baseOp * rev;
      cp.mesh.lookAt(cameraPos.x * 0.35, cp.mesh.position.y, cameraPos.z);
    }

    sunLensRig.update(t, cameraPos, 1.0, fadeDark);
    summitPlume.update(t, rev, 1.0);
    alpineSnow.update(t, cameraPos, rev * 0.42);
  }

  function updateIdle({ t, cameraPos }) {
    himalayaGroup.visible = true;
    himalayaGroup.scale.setScalar(1.0);
    everestTerrainMesh.visible = true;
    horizonInner.mesh.visible = true;
    horizonOuter.mesh.visible = true;
    basinMesh.visible = true;

    syncAtmosphereAndMaterials({
      sunsetStr: 1.0,
      cobaltStr: 0.0,
      auroraEnv: 0.0,
      darkFactor: 0.0
    });

    skyDomeRig.mesh.position.copy(cameraPos);
    horizonInner.mesh.position.set(cameraPos.x, 0, cameraPos.z);
    horizonOuter.mesh.position.set(cameraPos.x, 0, cameraPos.z);

    ridgeTextMesh.visible = false;
    panoramaTextMesh.visible = false;
    inCloudTextMesh.visible = false;

    cloudGroup.scale.setScalar(1.0);
    for (let i = 0; i < cloudPlanes.length; i++) {
      const cp = cloudPlanes[i];
      cp.mesh.position.x = cp.baseX + Math.sin(t * 0.14 + cp.driftPhase) * 2.4;
      cp.mat.opacity = cp.baseOp;
      cp.mesh.lookAt(cameraPos.x * 0.35, cp.mesh.position.y, cameraPos.z);
    }

    sunLensRig.update(t, cameraPos, 1.0, 0.0);
    summitPlume.update(t, 1.0, 1.0);
    alpineSnow.update(t, cameraPos, 0.42);
  }

  function updateCinema({ t, p, cameraPos, sunsetStr, cobaltStr, auroraEnv, darkFactor }) {
    himalayaGroup.visible = true;
    himalayaGroup.scale.setScalar(1.0);

    syncAtmosphereAndMaterials({ sunsetStr, cobaltStr, auroraEnv, darkFactor });

    skyDomeRig.mesh.position.copy(cameraPos);
    horizonInner.mesh.position.set(cameraPos.x, 0, cameraPos.z);
    horizonOuter.mesh.position.set(cameraPos.x, 0, cameraPos.z);

    // WebGPU-safe tuck: once camera clears Everest Summit into the Aurora corridor (p >= 0.665),
    // tuck terrain & horizon cleanly via scale(0.0001) so Diamond Heart Impact is 100% unobstructed!
    const mountainScale = p < 0.665 ? 1.0 : 0.0001;
    everestTerrainMesh.visible = true;
    everestTerrainMesh.scale.setScalar(mountainScale);
    basinMesh.visible = true;
    basinMesh.scale.setScalar(mountainScale);

    const horizonScale = p < 0.655 ? 1.0 : 0.0001;
    horizonInner.mesh.visible = true;
    horizonInner.mesh.scale.setScalar(horizonScale);
    horizonOuter.mesh.visible = true;
    horizonOuter.mesh.scale.setScalar(horizonScale);

    // Smooth scale-faded valley clouds (zero WebGPU render-list rebuild)
    const cloudFade = Math.max(0.0, 1.0 - Math.max(0.0, (p - 0.56) / 0.09));
    if (cloudFade <= 0.01) {
      cloudGroup.scale.setScalar(0.0001);
    } else {
      cloudGroup.scale.setScalar(1.0);
      for (let i = 0; i < cloudPlanes.length; i++) {
        const cp = cloudPlanes[i];
        cp.mesh.position.x = cp.baseX + Math.sin(t * 0.14 + cp.driftPhase) * 2.6;
        cp.mat.opacity = cp.baseOp * cloudFade;
        cp.mesh.lookAt(cameraPos.x * 0.35, cp.mesh.position.y, cameraPos.z);
      }
    }

    // Update Volumetric Sun God-Rays, Summit Snow Plume & Alpine Snowflakes
    sunLensRig.update(t, cameraPos, sunsetStr, darkFactor);
    const plumeFade = Math.max(0.0, 1.0 - Math.max(0.0, (p - 0.59) / 0.07));
    summitPlume.update(t, plumeFade, sunsetStr);

    const snowFade = Math.max(0.0, 1.0 - Math.max(0.0, (p - 0.58) / 0.08));
    alpineSnow.update(t, cameraPos, snowFade);

    // Director-paced 3D Typography Cues (clean early fade-out — ZERO camera collision!)
    const rtF =
      Math.max(0, Math.min(1, (p - 0.058) / 0.024)) *
      (1.0 - Math.max(0, Math.min(1, (p - 0.102) / 0.022)));
    ridgeTextMesh.material.opacity = 0.94 * rtF;
    ridgeTextMesh.visible = rtF > 0.02;

    const ptF =
      Math.max(0, Math.min(1, (p - 0.355) / 0.024)) *
      (1.0 - Math.max(0, Math.min(1, (p - 0.405) / 0.024)));
    panoramaTextMesh.material.opacity = 0.94 * ptF;
    panoramaTextMesh.visible = ptF > 0.02;

    const etF =
      Math.max(0, Math.min(1, (p - 0.455) / 0.024)) *
      (1.0 - Math.max(0, Math.min(1, (p - 0.518) / 0.026)));
    inCloudTextMesh.material.opacity = 0.94 * etF;
    inCloudTextMesh.visible = etF > 0.02;
  }

  function dispose() {
    isDisposed = true;
    try {
      scene.fog = null;
      sunLensRig.dispose();
      satBundle.texture.dispose();
      detailNormalTex.dispose();
      horizonAlphaTex.dispose();
      for (let i = 0; i < cloudTextures.length; i++) {
        cloudTextures[i].dispose();
      }
      himalayaGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map) obj.material.map.dispose();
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
