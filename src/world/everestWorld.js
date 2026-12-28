/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/everestWorld.js (Module 7 of 10 — Photorealistic Mount
 *           Everest DEM + Micro-Detail PBR, Zero-Seam 5 Atmospheric Layers,
 *           Sunlit Clear Optical Glass 3D Titles & SSS Paper Airplane)
 * Build   : BUILD 19:00 (100% Full Code — IMAX Realism Overhaul!)
 * Purpose : Eliminates every terrain/sky artifact seen in BUILD 18:00:
 *             1. ZERO HORIZON CUT BUG (01:12–01:24):
 *                  • Camera-centered OPAQUE SkyDome (renderOrder = -100) so it
 *                    NEVER transparency-sorts in front of Mount Everest!
 *                  • TSL MeshStandardNodeMaterial terrain shader with smooth
 *                    Radial & Rear Aerial-Perspective Horizon Fog + Alpha Fade
 *                    so the mountain range dissolves organically into the
 *                    atmosphere with ZERO straight rectangular map edge!
 *             2. ZERO BLURRY CLOSE-UP TERRAIN & ZERO FLOATING OGS CONE (00:20–00:30):
 *                  • Tri-frequency Procedural Granite & Snow Micro-Detail
 *                    Normal + Albedo Relief keeps close-up rocks/snow sharp
 *                    even when the camera swoops meters above the OGS deck.
 *                  • Natural sculpted Himalayan peak mound integrated directly
 *                    into the DEM beneath OGS (0, 14.5, 122) & Medical Hub
 *                    (-42, 5.5, 166) with baked Contact Shadow AO & snowdrifts!
 *             3. PHOTOREALISTIC 1989 PAPER AIRPLANE + RICH CLOUD CLIMB (00:06–00:17):
 *                  • Multi-panel folded origami geometry with cotton-paper
 *                    grain, crease AO shading & live TSL Sunlight Subsurface
 *                    Scattering (warm sun glowing through thin paper wings).
 *                  • Dense layered sunlit alpine cumulus/cirrus cloud deck +
 *                    volumetric sun shafts eliminate the empty 4s blue sky gap.
 *             4. All 5 Atmospheric Layer 3D environments + Style-01 Pure Clear
 *                Optical Glass Titles aligned 1:1 to the 29.25° Grazing Ray.
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
  texture,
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
  normalize,
  reflect,
  smoothstep,
  clamp,
  pow,
  exp,
  max,
  min,
  length
} from 'three/tsl';
import { QUALITY_PROFILES } from '../config.js';

// ============================================================================
// 1. REAL GEOGRAPHIC ANCHOR, 29.25° GRAZING DESCENT RAY & 5 ATMOSPHERE LAYERS
// ============================================================================
const EVEREST_LAT = 27.9881;
const EVEREST_LON = 86.9250;
const COS_EVEREST_LAT = Math.cos((EVEREST_LAT * Math.PI) / 180.0);
const METERS_PER_DEG_LAT = 111320.0;
const METERS_PER_DEG_LON = METERS_PER_DEG_LAT * COS_EVEREST_LAT;

const WORLD_METERS_PER_UNIT = 56.0;
const EVEREST_SUMMIT_WX = -1.2;
const EVEREST_SUMMIT_WZ = -78.0;

// Unified Master Sun Vector (+0.76, +0.27, -0.34) locked across all modules
const MASTER_SUN_VEC = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

// Exact 29.25° Grazing Laser Trajectory locked 1:1 with cameraDirector.js & spaceDataCenter.js
const GRAZING_RAY_START = new THREE.Vector3(16.9, 161.2, 114.0);
const GRAZING_RAY_END = new THREE.Vector3(0.0, 14.2, -148.0);
const GRAZING_RAY_DIR = new THREE.Vector3()
  .subVectors(GRAZING_RAY_END, GRAZING_RAY_START)
  .normalize();
const GRAZING_RAY_BACK = GRAZING_RAY_DIR.clone().negate();

function evalGrazingPoint(sIn, outVec = new THREE.Vector3()) {
  const s = Math.max(0.0, Math.min(1.0, Number(sIn) || 0.0));
  return outVec.lerpVectors(GRAZING_RAY_START, GRAZING_RAY_END, s);
}

// 5 Atmospheric Layer Title Anchors locked 1:1 to cameraDirector.js ATMOSPHERE_LAYERS
const ATMO_LAYER_TITLE_SPECS = Object.freeze([
  {
    id: 'exosphere',
    main: 'ORGAN CLOUD 2.0',
    sub: 'LAYER 01 • EXOSPHERE (500 KM) • RAJAVITHI COE 1989 → 2027',
    sCenter: 0.315,
    pReveal: 0.000,
    pPass: 0.070,
    pExit: 0.138,
    accentHex: 0x7dd3fc
  },
  {
    id: 'thermosphere',
    main: 'WEBSITE',
    sub: 'LAYER 02 • THERMOSPHERE (240 KM) • AURORA & OBSERVATORY',
    sCenter: 0.460,
    pReveal: 0.115,
    pPass: 0.205,
    pExit: 0.275,
    accentHex: 0x34d399
  },
  {
    id: 'mesosphere',
    main: 'ANATOMY',
    sub: 'LAYER 03 • MESOSPHERE (72 KM) • 3D EIGHT-ORGAN EXPLORER',
    sCenter: 0.605,
    pReveal: 0.252,
    pPass: 0.340,
    pExit: 0.415,
    accentHex: 0xfdba74
  },
  {
    id: 'stratosphere',
    main: 'AI SKILL LAB',
    sub: 'LAYER 04 • STRATOSPHERE (28 KM) • OZONE & SMART ACADEMY',
    sCenter: 0.750,
    pReveal: 0.388,
    pPass: 0.475,
    pExit: 0.550,
    accentHex: 0x60a5fa
  },
  {
    id: 'troposphere',
    main: 'PROGRAM',
    sub: 'LAYER 05 • TROPOSPHERE (8.8 KM) • CLOUD DECK → GIFT OF LIFE',
    sCenter: 0.885,
    pReveal: 0.518,
    pPass: 0.600,
    pExit: 0.675,
    accentHex: 0xbae6fd
  }
]);

// Tier 1 Outer Massif (~24.64 km x 24.64 km panoramic Himalayan theater)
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

// Tier 2 Level-B Dedicated Hero Corridor LOD Patch (~8.5 km x 13.9 km)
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

function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
}

function smoother01(v) {
  const c = clamp01(v);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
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
// 3. PROCEDURAL FALLBACK ELEVATION, NATURAL INTEGRATED OGS PEAK & PASS GRADING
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
  if (wz > 114.0 || wz < -118.0) return wy;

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
  const wNorth = wz > 92.0 ? Math.max(0.0, Math.min(1.0, (114.0 - wz) / 22.0)) : 1.0;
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

/**
 * Sculpts the REAL Everest DEM terrain directly up to cradle the OGS Observatory
 * Deck (0, 14.5, 122), Medical User Hub (-42, 5.5, 166), and 1,550 nm Fiber
 * Backbone so the station is 100% embedded in organic snow & granite ridges
 * with ZERO floating lampshade cone!
 */
function applyOgsObservatorySiteGrading(wy, wx, wz) {
  if (wz < 68.0 || wz > 215.0) return wy;

  let outY = wy;

  // 1. Sculpt organic mountain summit spur rising seamlessly to OGS Deck (0, 14.2, 122)
  const dxOgs = wx - 0.0;
  const dzOgs = wz - 122.0;
  const dOgs = Math.hypot(dxOgs, dzOgs);
  if (dOgs < 62.0) {
    const cragWarp =
      (cpuFbm(wx * 0.085 + 1.7, wz * 0.085 - 2.4, 3) - 0.48) * 10.5 *
      smoother01((dOgs - 17.5) / 14.0);
    const effectiveR = Math.max(0.0, dOgs + cragWarp);

    if (effectiveR <= 18.2) {
      // Flat bedrock bench right beneath the OGS concrete foundation (y = 14.12)
      outY = 14.12;
    } else if (effectiveR < 58.0) {
      // Natural rocky/snowy mountain shoulder sloping gently down into surrounding DEM
      const shoulderT = smoother01((58.0 - effectiveR) / (58.0 - 18.2));
      const ridgeNoise = (cpuFbm(wx * 0.14 - 3.2, wz * 0.14 + 1.9, 3) - 0.46) * 3.8 * (1.0 - shoulderT);
      const targetPeakY = 14.12 + ridgeNoise;
      outY = outY * (1.0 - shoulderT) + targetPeakY * shoulderT;
    }
  }

  // 2. Natural rocky spur rising seamlessly beneath Medical User Hub (-42, 5.5, 166)
  const dHub = Math.hypot(wx + 42.0, wz - 166.0);
  if (dHub < 32.0) {
    if (dHub <= 7.2) {
      outY = 5.15;
    } else {
      const hubT = smoother01((32.0 - dHub) / (32.0 - 7.2));
      outY = outY * (1.0 - hubT) + 5.15 * hubT;
    }
  }

  // 3. Natural snow-banked ridge corridor along the 1,550 nm Optical Fiber Backbone
  const ax = -42.0;
  const az = 166.0;
  const bx = 4.0;
  const bz = 124.0;
  const abx = bx - ax;
  const abz = bz - az;
  const abLenSq = abx * abx + abz * abz;
  const projT = clamp01(((wx - ax) * abx + (wz - az) * abz) / abLenSq);
  const cx = ax + abx * projT;
  const cz = az + abz * projT;
  const dFiber = Math.hypot(wx - cx, wz - cz);

  if (dFiber < 16.0 && dOgs > 18.5 && dHub > 7.5) {
    const wFib = smoother01((16.0 - dFiber) / 11.0);
    const fiberBedY = 5.2 + projT * 7.6;
    outY = outY * (1.0 - wFib * 0.72) + fiberBedY * (wFib * 0.72);
  }

  return outY;
}

function metersToWorldY(elevMeters, wx, wz) {
  const clampedM = Math.max(4400.0, Math.min(9000.0, elevMeters));
  const norm = (clampedM - 4750.0) / (8850.0 - 4750.0);

  const areteT = Math.max(0.0, (clampedM - 5800.0) / 3050.0);
  const areteBoost = Math.pow(areteT, 1.66) * 9.6;

  let wy = -20.0 + norm * 46.2 + areteBoost;
  wy = applyNaturalGlacialCorridorClearance(wy, wx, wz);
  wy = applyOgsObservatorySiteGrading(wy, wx, wz);

  // Smooth rear drop-off behind Mount Everest summit (complemented by TSL Radial Horizon Fade!)
  if (wz < -92.0) {
    const backT = smoother01((-92.0 - wz) / 68.0);
    wy = wy * (1.0 - backT) + -34.0 * backT;
  }

  const edgeD = Math.max(
    Math.abs(wx - OUTER_CENTER_X) / (OUTER_WIDTH * 0.5),
    Math.abs(wz - OUTER_CENTER_Z) / (OUTER_DEPTH * 0.5)
  );
  if (edgeD > 0.80) {
    const et = smoother01((edgeD - 0.80) / 0.20);
    wy -= et * 22.0;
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
  textureObj,
  zoom,
  isDisposedFn,
  focusRect,
  canvasRect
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
    textureObj.needsUpdate = true;
  }
  return loaded;
}

// ============================================================================
// 5. PRE-ALLOCATED CANVAS TEXTURES, MICRO-DETAIL ROCK/SNOW MAP & TERRAIN SHADER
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

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 12;
  tex.needsUpdate = true;

  return { canvas: cv, texture: tex };
}

/**
 * Tileable High-Frequency Alpine Granite & Wind-Scoured Snow Micro-Detail Map
 * layered over Zoom 12-14 satellite imagery so close-up terrain around the OGS
 * station (00:20-00:30) stays razor-crisp with rock striations & snow facets!
 */
function createAlpineMicroDetailTex(size = 256) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    const ny = (y / size) * Math.PI * 2.0;
    for (let x = 0; x < size; x++) {
      const nx = (x / size) * Math.PI * 2.0;
      // Seamless periodic granite/snow micro-grain
      const a = Math.sin(nx * 3.0 + Math.cos(ny * 2.0) * 1.4) * 0.28;
      const b = Math.cos(nx * 7.0 - ny * 5.0) * 0.18;
      const c = Math.sin(nx * 13.0 + ny * 11.0) * 0.12;
      const grain = (hash2D(x * 1.7, y * 1.7) - 0.5) * 0.24;
      const val = clamp01(0.5 + a + b + c + grain);
      const ridge = clamp01(Math.abs(Math.sin(nx * 5.0 + ny * 3.0 + a * 2.5)));

      const idx = (y * size + x) * 4;
      d[idx] = Math.round(val * 255);
      d[idx + 1] = Math.round(ridge * 255);
      d[idx + 2] = Math.round((0.5 + grain) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createPreallocatedDemNormalCanvas(size = 512) {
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

  const tex = new THREE.CanvasTexture(cv);
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;

  return { canvas: cv, texture: tex };
}

async function bakeHighPassDemNormalMapAsync(
  canvas,
  textureObj,
  targetRect,
  sampleMetersFn,
  isDisposedFn,
  strength = 0.85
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

  const macroR = 4;
  const fineR = 1;

  sliceStart = performance.now();
  for (let py = 0; py < size; py++) {
    if (py > 0 && performance.now() - sliceStart >= 4.0) {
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
      slopeX += (gx - g0) * 0.42;
      slopeZ += (gz - g0) * 0.42;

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
  textureObj.needsUpdate = true;
}

/**
 * Upgrades Mount Everest terrain to a WebGPU TSL MeshStandardNodeMaterial that:
 *   1. Injects high-frequency close-up Rock & Snow Micro-Detail so zooming near
 *      the OGS station (00:20–00:30) stays crisp instead of blurry satellite pixels.
 *   2. Bakes soft Contact Shadow AO right under the OGS pad (0, 122) & Medical Hub (-42, 166).
 *   3. Eliminates the 01:12–01:24 straight-line horizon cut 100% via smooth Radial
 *      & Rear Aerial-Perspective Sky Blending + Feather Alpha Fade!
 */
function createTslEverestTerrainMaterial({
  satTex,
  normTex,
  microDetailTex,
  uTerrOpacity,
  uHorizonColor,
  isHeroPatch = false
}) {
  try {
    const pUv = uv();
    const baseSat = texture(satTex, pUv).rgb;

    // Close-up micro-detail granite & wind-scoured snow relief (fades in smoothly when camera is close!)
    const camDist = length(cameraPosition.sub(positionWorld));
    const closeMask = float(1.0).sub(smoothstep(24.0, 115.0, camDist));
    const d1 = texture(microDetailTex, positionWorld.xz.mul(0.085));
    const d2 = texture(microDetailTex, positionWorld.xz.mul(0.32));
    const microShade = d1.r.mul(0.55).add(d2.r.mul(0.45)).sub(0.5).mul(0.28).mul(closeMask);
    const snowSparkle = pow(max(float(0.0001), d2.g), float(5.0)).mul(0.10).mul(closeMask);

    // Contact Shadow AO beneath OGS Deck (0, 122) & Medical Hub (-42, 166)
    const dOgs = length(positionWorld.xz.sub(vec2(0.0, 122.0)));
    const ogsAo = mix(float(0.58), float(1.0), smoothstep(15.5, 25.0, dOgs));
    const dHub = length(positionWorld.xz.sub(vec2(-42.0, 166.0)));
    const hubAo = mix(float(0.62), float(1.0), smoothstep(5.5, 13.0, dHub));
    const contactAo = ogsAo.mul(hubAo);

    // Seamless Radial & Rear Aerial-Perspective Horizon Dissolve (KILLS 01:12-01:24 straight line!)
    const rNorm = length(vec2(positionWorld.x.div(205.0), positionWorld.z.add(4.0).div(205.0)));
    const radialVis = float(1.0).sub(smoothstep(0.58, 0.92, rNorm));
    const rearVis = smoothstep(-192.0, -96.0, positionWorld.z);

    let edgeAlpha = radialVis.mul(rearVis);
    if (isHeroPatch) {
      const hx = smoothstep(0.0, 0.14, pUv.x).mul(float(1.0).sub(smoothstep(0.86, 1.0, pUv.x)));
      const hy = smoothstep(0.0, 0.14, pUv.y).mul(float(1.0).sub(smoothstep(0.86, 1.0, pUv.y)));
      edgeAlpha = edgeAlpha.mul(hx).mul(hy);
    }

    // Distance atmospheric aerial-perspective mist blending terrain smoothly into horizon sky
    const aerialHaze = clamp(
      smoothstep(105.0, 290.0, camDist).mul(0.68).add(float(1.0).sub(rearVis).mul(0.72)),
      0.0,
      0.92
    );

    const detailedCol = max(vec3(0.0), baseSat.add(vec3(microShade)).add(vec3(snowSparkle))).mul(contactAo);
    const finalCol = mix(detailedCol, uHorizonColor, aerialHaze);

    const mat = new THREE.MeshStandardNodeMaterial({
      normalMap: normTex,
      normalScale: new THREE.Vector2(isHeroPatch ? 0.96 : 0.88, isHeroPatch ? 0.96 : 0.88),
      vertexColors: true,
      roughness: 0.86,
      metalness: 0.04,
      transparent: true,
      depthWrite: true
    });
    mat.colorNode = finalCol;
    mat.opacityNode = clamp(edgeAlpha.mul(uTerrOpacity), 0.0, 1.0);
    return { mat, isTsl: true };
  } catch (err) {
    console.warn('[everestWorld] Terrain TSL fallback active:', err);
    const fb = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: satTex,
      normalMap: normTex,
      normalScale: new THREE.Vector2(0.9, 0.9),
      vertexColors: true,
      roughness: 0.88,
      metalness: 0.04,
      transparent: true,
      opacity: 1.0
    });
    return { mat: fb, isTsl: false };
  }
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
      await yieldToMainThread();
      if (isDisposedFn && isDisposedFn()) return;
      sliceStart = performance.now();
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

  sliceStart = performance.now();
  for (let i = 0; i < count; i++) {
    if (i % chunkSize === 0 && i > 0 && performance.now() - sliceStart >= 4.0) {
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
// 6B. STYLE 01: PURE CLEAR SUNLIT OPTICAL GLASS 3D FLY-THROUGH TITLES
// ============================================================================
function createSunStarGlintTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');

  const g = ctx.createRadialGradient(128, 128, 1, 128, 128, 84);
  g.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.18, 'rgba(255, 248, 225, 0.86)');
  g.addColorStop(0.48, 'rgba(186, 230, 253, 0.22)');
  g.addColorStop(1.00, 'rgba(186, 230, 253, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);

  const drawRay = (angle, len, width, alpha) => {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate(angle);
    const lg = ctx.createLinearGradient(-len, 0, len, 0);
    lg.addColorStop(0.00, 'rgba(255, 255, 255, 0.0)');
    lg.addColorStop(0.44, `rgba(255, 248, 230, ${(alpha * 0.55).toFixed(2)})`);
    lg.addColorStop(0.50, `rgba(255, 255, 255, ${alpha.toFixed(2)})`);
    lg.addColorStop(0.56, `rgba(255, 248, 230, ${(alpha * 0.55).toFixed(2)})`);
    lg.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = lg;
    ctx.fillRect(-len, -width * 0.5, len * 2, width);
    ctx.restore();
  };
  drawRay(0, 122, 3.0, 0.96);
  drawRay(Math.PI * 0.5, 92, 2.2, 0.84);
  drawRay(Math.PI * 0.25, 58, 1.4, 0.45);
  drawRay(-Math.PI * 0.25, 58, 1.4, 0.45);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function drawSpacedGlassText(ctx, text, cx, cy, trackingPx) {
  const chars = Array.from(String(text || ''));
  if (!chars.length) return [];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + trackingPx * Math.max(0, chars.length - 1);
  let curX = cx - totalW * 0.5;
  const anchors = [];

  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], curX, cy);
    if (chars[i].trim()) {
      anchors.push({
        u: (curX + widths[i] * 0.5) / ctx.canvas.width,
        v: 1.0 - (cy - 32) / ctx.canvas.height
      });
    }
    curX += widths[i] + trackingPx;
  }
  return anchors;
}

function buildPureClearGlassDataTexture(main, sub) {
  const W = 1024;
  const H = 320;
  const cv = document.createElement('canvas');
  cv.width = W;
  cv.height = H;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, W, H);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';

  const mainStr = String(main || '');
  const subStr = String(sub || '');
  const fontSize = mainStr.length >= 13 ? 68 : mainStr.length >= 9 ? 82 : 96;
  const tracking = mainStr.length >= 13 ? 10 : 15;

  ctx.font = `300 ${fontSize}px Montserrat, "Inter", sans-serif`;
  const glintAnchors = drawSpacedGlassText(ctx, mainStr, W * 0.5, 132, tracking);

  if (subStr) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.font = '500 17px "JetBrains Mono", monospace';
    drawSpacedGlassText(ctx, subStr, W * 0.5, 224, 2.2);
  }

  const raw = ctx.getImageData(0, 0, W, H).data;
  const len = W * H;

  const alpha0 = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    alpha0[i] = raw[i * 4 + 3] / 255.0;
  }

  const blurA = new Float32Array(alpha0);
  const blurB = new Float32Array(len);
  for (let pass = 0; pass < 3; pass++) {
    for (let y = 0; y < H; y++) {
      const row = y * W;
      for (let x = 0; x < W; x++) {
        const xm2 = x > 1 ? x - 2 : 0;
        const xm1 = x > 0 ? x - 1 : 0;
        const xp1 = x < W - 1 ? x + 1 : W - 1;
        const xp2 = x < W - 2 ? x + 2 : W - 1;
        blurB[row + x] =
          (blurA[row + xm2] + blurA[row + xm1] + blurA[row + x] + blurA[row + xp1] + blurA[row + xp2]) * 0.2;
      }
    }
    for (let y = 0; y < H; y++) {
      const ym2 = (y > 1 ? y - 2 : 0) * W;
      const ym1 = (y > 0 ? y - 1 : 0) * W;
      const y0 = y * W;
      const yp1 = (y < H - 1 ? y + 1 : H - 1) * W;
      const yp2 = (y < H - 2 ? y + 2 : H - 1) * W;
      for (let x = 0; x < W; x++) {
        blurA[y0 + x] =
          (blurB[ym2 + x] + blurB[ym1 + x] + blurB[y0 + x] + blurB[yp1 + x] + blurB[yp2 + x]) * 0.2;
      }
    }
  }

  const packed = new Uint8Array(len * 4);
  for (let y = 0; y < H; y++) {
    const ym = (y > 0 ? y - 1 : 0) * W;
    const y0 = y * W;
    const yp = (y < H - 1 ? y + 1 : H - 1) * W;
    for (let x = 0; x < W; x++) {
      const xm = x > 0 ? x - 1 : 0;
      const xp = x < W - 1 ? x + 1 : W - 1;
      const idx = y0 + x;

      const dx = blurA[y0 + xp] - blurA[y0 + xm];
      const dy = blurA[yp + x] - blurA[ym + x];

      const nx = Math.max(-1.0, Math.min(1.0, -dx * 3.0));
      const ny = Math.max(-1.0, Math.min(1.0, dy * 3.0));
      const gradMag = Math.min(1.0, Math.hypot(dx, dy) * 3.8);

      const o = idx * 4;
      packed[o] = Math.round((nx * 0.5 + 0.5) * 255);
      packed[o + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      packed[o + 2] = Math.round(alpha0[idx] * 255);
      packed[o + 3] = Math.round(gradMag * 255);
    }
  }

  const dataTex = new THREE.DataTexture(packed, W, H, THREE.RGBAFormat);
  dataTex.colorSpace = THREE.NoColorSpace;
  dataTex.flipY = true;
  dataTex.magFilter = THREE.LinearFilter;
  dataTex.minFilter = THREE.LinearFilter;
  dataTex.needsUpdate = true;

  const fbCv = document.createElement('canvas');
  fbCv.width = W;
  fbCv.height = H;
  const fbCtx = fbCv.getContext('2d');
  fbCtx.textBaseline = 'middle';
  fbCtx.font = `300 ${fontSize}px Montserrat, "Inter", sans-serif`;
  fbCtx.shadowColor = 'rgba(8, 26, 56, 0.52)';
  fbCtx.shadowBlur = 10;
  fbCtx.shadowOffsetY = 2;
  fbCtx.fillStyle = 'rgba(220, 242, 255, 0.34)';
  drawSpacedGlassText(fbCtx, mainStr, W * 0.5, 132, tracking);
  fbCtx.strokeStyle = 'rgba(255, 252, 244, 0.94)';
  fbCtx.lineWidth = 1.6;
  const chars = Array.from(mainStr);
  const widths = chars.map((ch) => fbCtx.measureText(ch).width);
  const totalW = widths.reduce((a, b) => a + b, 0) + tracking * Math.max(0, chars.length - 1);
  let cx = W * 0.5 - totalW * 0.5;
  fbCtx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    fbCtx.strokeText(chars[i], cx, 132);
    cx += widths[i] + tracking;
  }
  if (subStr) {
    fbCtx.fillStyle = 'rgba(236, 248, 255, 0.88)';
    fbCtx.font = '500 17px "JetBrains Mono", monospace';
    drawSpacedGlassText(fbCtx, subStr, W * 0.5, 224, 2.2);
  }
  const fallbackTex = new THREE.CanvasTexture(fbCv);
  fallbackTex.colorSpace = THREE.SRGBColorSpace;
  fallbackTex.needsUpdate = true;

  return { dataTex, fallbackTex, glintAnchors };
}

function createTslPureClearGlassMaterial({
  glassDataTex,
  fallbackTex,
  uTime,
  uOpacity,
  uSunDir,
  uSunColor,
  uSkyColor,
  uBeamHit,
  uBeamX,
  isRearPane = false
}) {
  try {
    const pUv = uv();
    const gm = texture(glassDataTex, pUv);

    const mask = gm.b;
    const rimEdge = clamp(gm.a, 0.0, 1.0);
    const bevelX = gm.r.sub(0.5).mul(2.0);
    const bevelY = gm.g.sub(0.5).mul(2.0);

    const microX = sin(pUv.x.mul(18.0).add(uTime.mul(0.55))).mul(0.042);
    const microY = cos(pUv.y.mul(14.0).sub(uTime.mul(0.42))).mul(0.032);

    const N0 = normalize(normalWorld);
    const N = normalize(
      N0.add(vec3(bevelX.mul(1.52).add(microX), bevelY.mul(1.52).add(microY), float(0.0)))
    );
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const H = normalize(L.add(V));
    const R = reflect(V.negate(), N);

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fresnel = pow(max(float(0.0001), float(1.0).sub(ndv)), float(2.35));
    const glassRim = clamp(rimEdge.mul(0.92).add(fresnel.mul(0.52)), 0.0, 1.0);

    const ndh = max(float(0.0001), dot(N, H));
    const specSharp = pow(ndh, float(62.0)).mul(1.95);
    const specMid = pow(ndh, float(16.0)).mul(0.68);
    const bevelSun = pow(max(float(0.0001), dot(N, L)), float(2.1)).mul(rimEdge).mul(1.22);

    const diagCoord = pUv.x.mul(1.65).sub(pUv.y.mul(0.48));
    const sunTrack = float(0.60).add(L.x.mul(0.92));
    const d1 = diagCoord.sub(sunTrack).mul(4.8);
    const d2 = diagCoord.sub(sunTrack.sub(0.34)).mul(9.5);
    const sheen1 = exp(d1.mul(d1).negate());
    const sheen2 = exp(d2.mul(d2).negate()).mul(0.55);
    const sunSheen = sheen1.add(sheen2).mul(float(0.48).add(rimEdge.mul(0.98)));

    const lowerRefract = clamp(
      bevelY.negate().mul(0.75).add(dot(N, L).negate().mul(0.65)),
      0.0,
      1.0
    ).mul(rimEdge);

    const dispPhase = dot(R, L).mul(3.8).add(pUv.x.mul(2.4)).add(bevelX.mul(1.6));
    const rainbow = cos(vec3(dispPhase, dispPhase.add(2.094), dispPhase.add(4.188)))
      .mul(0.5)
      .add(0.5);

    const distBeam = pUv.x.sub(0.5).mul(2.0).sub(uBeamX);
    const laserRipple = exp(distBeam.mul(distBeam).mul(-8.5)).mul(uBeamHit);
    const laserCol = vec3(0.52, 0.94, 1.0)
      .mul(laserRipple)
      .mul(float(0.75).add(rimEdge.mul(1.35)));

    const envSkyTint = mix(uSkyColor.mul(0.84), vec3(0.92, 0.97, 1.0), float(0.46));
    const glassBody = mix(envSkyTint, vec3(0.04, 0.14, 0.30), lowerRefract.mul(0.82));
    const sunReflectCol = uSunColor.mul(
      specSharp.add(specMid).add(bevelSun).add(sunSheen.mul(0.88))
    );
    const edgeCrystal = mix(vec3(0.94, 0.98, 1.0), rainbow, float(0.16))
      .mul(glassRim)
      .mul(float(0.62).add(sunSheen.mul(0.68)))
      .mul(float(1.0).sub(lowerRefract.mul(0.38)));

    const paneMul = float(isRearPane ? 0.54 : 1.0);
    const finalCol = isRearPane
      ? mix(
          vec3(0.08, 0.22, 0.42),
          glassBody.mul(0.70).add(sunReflectCol.mul(0.55)),
          float(0.62)
        ).add(laserCol.mul(0.5))
      : glassBody.mul(0.54).add(edgeCrystal).add(sunReflectCol).add(laserCol);

    const reflectAlpha = clamp(
      float(0.22)
        .add(rimEdge.mul(0.68))
        .add(lowerRefract.mul(0.30))
        .add(fresnel.mul(0.32))
        .add(specSharp)
        .add(specMid.mul(0.50))
        .add(sunSheen.mul(0.56))
        .add(bevelSun.mul(0.56))
        .add(laserRipple.mul(0.62)),
      0.0,
      0.96
    );
    const cleanMask = smoothstep(0.02, 0.08, mask).mul(mask);
    const finalAlpha = cleanMask.mul(reflectAlpha).mul(uOpacity).mul(paneMul);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false
    });
    mat.colorNode = finalCol;
    mat.opacityNode = finalAlpha;
    return { mat, isTsl: true };
  } catch (err) {
    console.warn('[everestWorld] Pure Clear Glass TSL fallback active:', err);
    const fbMat = new THREE.MeshBasicMaterial({
      map: fallbackTex,
      color: 0xf4faff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false
    });
    return { mat: fbMat, isTsl: false };
  }
}

function createGrazingClearGlassTitle({
  main,
  sub,
  width = 18.2,
  height = 5.70,
  sCenter = 0.5,
  pReveal = 0.0,
  pPass = 0.11,
  pExit = 0.17,
  accentHex = 0x7dd3fc,
  sunStarTex,
  seedIdx = 0
}) {
  const anchorPos = evalGrazingPoint(sCenter).add(new THREE.Vector3(0.0, 2.0, 0.0));
  const group = new THREE.Group();
  group.position.copy(anchorPos);
  group.scale.setScalar(0.0001);

  const baseQuatObj = new THREE.Object3D();
  baseQuatObj.position.copy(anchorPos);
  baseQuatObj.lookAt(anchorPos.clone().addScaledVector(GRAZING_RAY_BACK, 24.0));
  const baseQuat = baseQuatObj.quaternion.clone();
  group.quaternion.copy(baseQuat);

  const built = buildPureClearGlassDataTexture(main, sub);
  let activeDataTex = built.dataTex;
  let activeFallbackTex = built.fallbackTex;
  let activeAnchors = built.glintAnchors;

  const uTime = uniform(0.0);
  const uOpacity = uniform(0.0);
  const uSunDir = uniform(MASTER_SUN_VEC.clone());
  const uSunColor = uniform(new THREE.Color(0xfff1d6));
  const uSkyColor = uniform(new THREE.Color(accentHex));
  const uBeamHit = uniform(0.0);
  const uBeamX = uniform(0.0);

  const planeGeo = new THREE.PlaneGeometry(width, height);

  const frontBundle = createTslPureClearGlassMaterial({
    glassDataTex: activeDataTex,
    fallbackTex: activeFallbackTex,
    uTime,
    uOpacity,
    uSunDir,
    uSunColor,
    uSkyColor,
    uBeamHit,
    uBeamX,
    isRearPane: false
  });
  const frontMesh = new THREE.Mesh(planeGeo, frontBundle.mat);
  frontMesh.position.z = 0.09;
  frontMesh.renderOrder = 7;
  group.add(frontMesh);

  const rearBundle = createTslPureClearGlassMaterial({
    glassDataTex: activeDataTex,
    fallbackTex: activeFallbackTex,
    uTime,
    uOpacity,
    uSunDir,
    uSunColor,
    uSkyColor,
    uBeamHit,
    uBeamX,
    isRearPane: true
  });
  const rearMesh = new THREE.Mesh(planeGeo, rearBundle.mat);
  rearMesh.position.set(0.04, -0.05, -0.13);
  rearMesh.renderOrder = 6;
  group.add(rearMesh);

  const glints = [];
  const syncGlintPositions = (anchors) => {
    for (let i = 0; i < glints.length; i++) {
      const pick = anchors.length
        ? anchors[Math.floor((i / glints.length) * anchors.length)]
        : { u: 0.25 + i * 0.12, v: 0.62 };
      glints[i].u = pick.u;
      glints[i].sp.position.set(
        (pick.u - 0.5) * width,
        (pick.v - 0.5) * height,
        0.18
      );
    }
  };

  for (let i = 0; i < 5; i++) {
    const gMat = new THREE.SpriteMaterial({
      map: sunStarTex,
      color: 0xfffaf0,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(gMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 8;
    group.add(sp);
    glints.push({ sp, mat: gMat, u: 0.5, phase: seedIdx * 1.9 + i * 1.15 });
  }
  syncGlintPositions(activeAnchors);

  if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
    document.fonts.ready
      .then(() => {
        const refreshed = buildPureClearGlassDataTexture(main, sub);
        activeDataTex.image.data.set(refreshed.dataTex.image.data);
        activeDataTex.needsUpdate = true;
        refreshed.dataTex.dispose();

        if (!frontBundle.isTsl) {
          frontBundle.mat.map = refreshed.fallbackTex;
          frontBundle.mat.needsUpdate = true;
          rearBundle.mat.map = refreshed.fallbackTex;
          rearBundle.mat.needsUpdate = true;
          activeFallbackTex.dispose();
          activeFallbackTex = refreshed.fallbackTex;
        } else {
          refreshed.fallbackTex.dispose();
        }
        activeAnchors = refreshed.glintAnchors;
        syncGlintPositions(activeAnchors);
      })
      .catch(() => {});
  }

  let beamHitImpulse = 0.0;
  const tmpDeltaCam = new THREE.Vector3();
  const accentColor = new THREE.Color(accentHex);

  return {
    group,
    anchorPos,
    update({ t, p, cameraPos, dronePos, responsiveScale }) {
      const fadeIn =
        pReveal <= 0.001
          ? smoother01((p + 0.015) / 0.032)
          : smoother01((p - pReveal) / Math.max(0.028, (pPass - pReveal) * 0.55));
      const fadeOut = 1.0 - smoother01((p - (pExit - 0.030)) / 0.030);
      const vis = fadeIn * fadeOut;

      let rayAheadDist = 20.0;
      if (cameraPos) {
        tmpDeltaCam.subVectors(cameraPos, anchorPos);
        rayAheadDist = tmpDeltaCam.dot(GRAZING_RAY_BACK);
      }
      const nearFade = clamp01((rayAheadDist - 3.2) / 5.5);
      const finalOp = vis * nearFade;

      if (finalOp <= 0.004) {
        group.scale.setScalar(0.0001);
        uOpacity.value = 0.0;
        if (!frontBundle.isTsl) {
          frontBundle.mat.opacity = 0.0;
          rearBundle.mat.opacity = 0.0;
        }
        for (let i = 0; i < glints.length; i++) {
          glints[i].mat.opacity = 0.0;
          glints[i].sp.scale.setScalar(0.0001);
        }
        return;
      }

      const sc = Math.max(0.0001, (0.94 + fadeIn * 0.06) * responsiveScale);
      group.scale.setScalar(sc);
      group.position.set(
        anchorPos.x,
        anchorPos.y + Math.sin(t * 0.92 + seedIdx * 1.4) * 0.24,
        anchorPos.z
      );
      group.quaternion.copy(baseQuat);
      group.rotateY(Math.sin(t * 0.52 + seedIdx) * 0.04);
      group.rotateX(Math.cos(t * 0.64 + seedIdx) * 0.016);

      const sweepAz = Math.sin(t * 0.45 + seedIdx * 1.3) * 0.46;
      uSunDir.value
        .set(
          MASTER_SUN_VEC.x * Math.cos(sweepAz) - MASTER_SUN_VEC.z * Math.sin(sweepAz),
          MASTER_SUN_VEC.y + 0.22,
          MASTER_SUN_VEC.x * Math.sin(sweepAz) + MASTER_SUN_VEC.z * Math.cos(sweepAz) + 0.42
        )
        .normalize();

      uSunColor.value.setRGB(1.0, 0.96, 0.92);
      uSkyColor.value.copy(accentColor);

      if (dronePos) {
        const dBeam = dronePos.distanceTo(anchorPos);
        if (dBeam < 9.5) {
          beamHitImpulse = Math.min(1.0, beamHitImpulse + 0.16);
          uBeamX.value = Math.max(-1.0, Math.min(1.0, (dronePos.x - anchorPos.x) / (width * 0.5)));
        }
      }
      beamHitImpulse = Math.max(0.0, beamHitImpulse - 0.026);

      uTime.value = t;
      uOpacity.value = finalOp;
      uBeamHit.value = beamHitImpulse;

      if (!frontBundle.isTsl) {
        frontBundle.mat.opacity = finalOp * 0.90;
        rearBundle.mat.opacity = finalOp * 0.38;
      }

      const sheenFocusU = 0.50 + uSunDir.value.x * 0.46;
      for (let i = 0; i < glints.length; i++) {
        const g = glints[i];
        const distU = Math.abs(g.u - sheenFocusU);
        const sunMatch = Math.exp(-Math.pow(distU / 0.18, 2.0));
        const twinkle = 0.65 + 0.35 * Math.sin(t * 3.6 + g.phase);
        const flare = (sunMatch * twinkle + beamHitImpulse * 0.65) * finalOp;
        g.mat.opacity = Math.min(0.92, flare * 0.84);
        g.mat.color.copy(uSunColor.value);
        g.sp.scale.setScalar(flare > 0.02 ? 0.78 + flare * 2.1 : 0.0001);
      }
    },
    dispose() {
      planeGeo.dispose();
      activeDataTex.dispose();
      activeFallbackTex.dispose();
      frontBundle.mat.dispose();
      rearBundle.mat.dispose();
      glints.forEach((g) => g.mat.dispose());
    }
  };
}

// ============================================================================
// 7. 5-LAYER ATMOSPHERIC 3D VOLUMETRIC ENVIRONMENTS (EXO -> THERMO -> MESO ->
//    STRATO -> TROPO) ALONG THE UNBROKEN 29.25° GRAZING DESCENT RAY
// ============================================================================
function createTslThermoAuroraCurtainMat({ uTime, uOpacity, seedVal, colAHex, colBHex }) {
  try {
    const uSeed = uniform(seedVal);
    const uColA = uniform(new THREE.Color(colAHex));
    const uColB = uniform(new THREE.Color(colBHex));
    const pUv = uv();

    const waveX = sin(pUv.x.mul(6.28318).add(uTime.mul(0.55)).add(uSeed)).mul(3.4);
    const waveY = cos(pUv.x.mul(4.0).sub(uTime.mul(0.42)).add(uSeed.mul(1.6))).mul(1.8);
    const displacedPos = positionLocal.add(vec3(waveX, waveY, float(0.0)));

    const r1 = pow(
      max(float(0.0001), sin(pUv.x.mul(22.0).add(uTime.mul(0.9)).add(uSeed.mul(3.0))).mul(0.5).add(0.5)),
      float(2.8)
    );
    const r2 = pow(
      max(float(0.0001), sin(pUv.x.mul(40.0).sub(uTime.mul(0.65)).add(uSeed)).mul(0.5).add(0.5)),
      float(3.6)
    );

    const vFade = smoothstep(0.0, 0.25, pUv.y).mul(float(1.0).sub(smoothstep(0.55, 1.0, pUv.y)));
    const hFade = smoothstep(0.0, 0.15, pUv.x).mul(float(1.0).sub(smoothstep(0.85, 1.0, pUv.x)));
    const col = mix(uColA, uColB, clamp(pUv.y.mul(1.15).add(r2.mul(0.35)), 0.0, 1.0)).mul(1.25);
    const alpha = min(
      float(0.76),
      float(0.28).add(r1.mul(0.48)).add(r2.mul(0.24)).mul(vFade).mul(hFade).mul(uOpacity)
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.positionNode = displacedPos;
    mat.colorNode = col;
    mat.opacityNode = alpha;
    return mat;
  } catch (_) {
    return new THREE.MeshBasicMaterial({
      color: colAHex,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
  }
}

function buildFiveAtmosphericLayers3D({ glowTex, spindriftTex, isMobile }) {
  const root = new THREE.Group();
  root.scale.setScalar(0.0001);

  const uAtmoTime = uniform(0.0);
  const uThermoOp = uniform(0.0);

  // Subtle Atmospheric Boundary Altitude Rings framing each of the 5 Layers
  const boundaryRings = [];
  const ringColors = [0x38bdf8, 0x34d399, 0xfb923c, 0x60a5fa, 0xe0f2fe];
  const ringHelper = new THREE.Object3D();

  ATMO_LAYER_TITLE_SPECS.forEach((spec, idx) => {
    const pt = evalGrazingPoint(spec.sCenter);
    const rMat = new THREE.MeshBasicMaterial({
      color: ringColors[idx],
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const rMesh = new THREE.Mesh(new THREE.TorusGeometry(19.0 - idx * 0.9, 0.032, 10, 72), rMat);
    rMesh.position.copy(pt);
    ringHelper.position.copy(pt);
    ringHelper.lookAt(pt.clone().addScaledVector(GRAZING_RAY_BACK, 20.0));
    rMesh.quaternion.copy(ringHelper.quaternion);
    root.add(rMesh);
    boundaryRings.push({ mesh: rMesh, mat: rMat, spec, idx });
  });

  // LAYER 1 — EXOSPHERE (500 km): Deep-Space Starfield
  const exoStarCount = isMobile ? 220 : 440;
  const exoStarGeo = new THREE.PlaneGeometry(0.62, 0.62);
  const exoStarMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const exoStarInst = new THREE.InstancedMesh(exoStarGeo, exoStarMat, exoStarCount);
  exoStarInst.frustumCulled = false;
  const dummy = new THREE.Object3D();
  for (let i = 0; i < exoStarCount; i++) {
    const sRand = 0.16 + hash2D(i, 1.3) * 0.56;
    const base = evalGrazingPoint(sRand);
    const ang = hash2D(i, 4.7) * Math.PI * 2.0;
    const rad = 22.0 + hash2D(i, 8.1) * 78.0;
    dummy.position.set(
      base.x + Math.cos(ang) * rad,
      base.y + Math.sin(ang) * rad * 0.65 + 10.0,
      base.z + (hash2D(i, 6.2) - 0.5) * 48.0
    );
    dummy.lookAt(base);
    dummy.scale.setScalar(0.35 + hash2D(i, 9.4) * 1.12);
    dummy.updateMatrix();
    exoStarInst.setMatrixAt(i, dummy.matrix);
  }
  exoStarInst.instanceMatrix.needsUpdate = true;
  root.add(exoStarInst);

  // LAYER 2 — THERMOSPHERE (240 km): Live TSL Polar Aurora Curtains
  const thermoCenter = evalGrazingPoint(0.460);
  const thermoGroup = new THREE.Group();
  thermoGroup.scale.setScalar(0.0001);
  root.add(thermoGroup);

  const thermoSpecs = [
    { dx: -24.0, dy:  6.0, dz:  -4.0, ry:  0.42, w: 68, h: 28, cA: 0x10b981, cB: 0x38bdf8, seed: 1.4 },
    { dx:  24.0, dy:  8.0, dz:  -6.0, ry: -0.44, w: 72, h: 28, cA: 0x22d3ee, cB: 0x818cf8, seed: 3.1 },
    { dx:   0.0, dy: 20.0, dz: -14.0, ry:  0.04, w: 82, h: 24, cA: 0x34d399, cB: 0x2563eb, seed: 5.2 }
  ];
  thermoSpecs.forEach((ts) => {
    const mat = createTslThermoAuroraCurtainMat({
      uTime: uAtmoTime,
      uOpacity: uThermoOp,
      seedVal: ts.seed,
      colAHex: ts.cA,
      colBHex: ts.cB
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(ts.w, ts.h, 28, 8), mat);
    mesh.position.set(thermoCenter.x + ts.dx, thermoCenter.y + ts.dy, thermoCenter.z + ts.dz);
    mesh.rotation.y = ts.ry;
    mesh.frustumCulled = false;
    thermoGroup.add(mesh);
  });

  // LAYER 3 — MESOSPHERE (72 km): Electric-Silver Noctilucent Clouds & Friction Embers
  const mesoGroup = new THREE.Group();
  mesoGroup.scale.setScalar(0.0001);
  root.add(mesoGroup);

  const mesoClouds = [];
  const mesoCloudCount = isMobile ? 12 : 20;
  for (let i = 0; i < mesoCloudCount; i++) {
    const cMat = new THREE.SpriteMaterial({
      map: spindriftTex,
      color: i % 3 === 0 ? 0xfdba74 : 0xbae6fd,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(cMat);
    const side = i % 2 === 0 ? -1 : 1;
    const sOff = 0.53 + (i / mesoCloudCount) * 0.16;
    const pt = evalGrazingPoint(sOff);
    const bx = pt.x + side * (11.5 + hash2D(i, 2.3) * 20.0);
    const by = pt.y + (hash2D(i, 5.1) - 0.45) * 14.0;
    const bz = pt.z + (hash2D(i, 7.9) - 0.5) * 10.0;
    sp.position.set(bx, by, bz);
    const sz = 10.0 + hash2D(i, 3.8) * 14.0;
    sp.scale.set(sz * 2.2, sz * 0.55, 1.0);
    mesoGroup.add(sp);
    mesoClouds.push({ sp, mat: cMat, bx, by, bz, phase: i * 0.72, isWarm: i % 3 === 0 });
  }

  const mesoEmberCount = isMobile ? 24 : 48;
  const mesoEmbers = [];
  for (let e = 0; e < mesoEmberCount; e++) {
    const eMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: e % 2 === 0 ? 0xff9b42 : 0xfef08a,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(eMat);
    sp.scale.setScalar(0.0001);
    mesoGroup.add(sp);
    mesoEmbers.push({
      sp,
      mat: eMat,
      ang: hash2D(e, 1.9) * Math.PI * 2.0,
      rad: 4.5 + hash2D(e, 4.4) * 14.0,
      phase: e / mesoEmberCount,
      speed: 0.55 + hash2D(e, 8.2) * 0.65,
      sz: 0.42 + hash2D(e, 3.3) * 0.78
    });
  }

  // LAYER 4 — STRATOSPHERE (28 km): Luminous Sapphire Ozone Band Above Everest
  const stratoCenter = evalGrazingPoint(0.750);
  const stratoGroup = new THREE.Group();
  stratoGroup.scale.setScalar(0.0001);
  root.add(stratoGroup);

  const ozoneBands = [];
  for (let z = 0; z < 4; z++) {
    const oMat = new THREE.SpriteMaterial({
      map: spindriftTex,
      color: z % 2 === 0 ? 0x3b82f6 : 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(oMat);
    const side = z % 2 === 0 ? -1 : 1;
    sp.position.set(
      stratoCenter.x + side * (22.0 + z * 6.0),
      stratoCenter.y - 3.0 + (z % 2) * 7.0,
      stratoCenter.z - z * 5.0
    );
    sp.scale.set(58.0, 14.0, 1.0);
    stratoGroup.add(sp);
    ozoneBands.push({ sp, mat: oMat, baseX: sp.position.x, phase: z * 1.4 });
  }

  // LAYER 5 — TROPOSPHERE (8.8 km): Parting Volumetric Cloud-Deck Canyon
  const tropoGroup = new THREE.Group();
  tropoGroup.scale.setScalar(0.0001);
  root.add(tropoGroup);

  const tropoClouds = [];
  const tropoCount = isMobile ? 18 : 34;
  for (let c = 0; c < tropoCount; c++) {
    const cMat = new THREE.SpriteMaterial({
      map: spindriftTex,
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(cMat);
    const sPos = 0.79 + (c / tropoCount) * 0.165;
    const basePt = evalGrazingPoint(sPos);
    const side = c % 2 === 0 ? -1 : 1;
    const radLat = 10.5 + hash2D(c, 2.7) * 26.0;
    const bx = basePt.x + side * radLat;
    const by = basePt.y - 3.5 + (hash2D(c, 6.4) - 0.5) * 14.0;
    const bz = basePt.z + (hash2D(c, 8.9) - 0.5) * 8.0;
    sp.position.set(bx, by, bz);
    const sz = 12.0 + hash2D(c, 4.1) * 18.0;
    sp.scale.set(sz * 1.9, sz * 0.80, 1.0);
    tropoGroup.add(sp);
    tropoClouds.push({ sp, mat: cMat, bx, by, bz, phase: c * 0.85 });
  }

  const tmpEmberPt = new THREE.Vector3();

  return {
    root,
    update({ t, p, thermoAurora, mesospherePlasma, stratoOzone, tropoCloud, darkFactor }) {
      const descentActive = p < 0.78;
      root.scale.setScalar(descentActive ? 1.0 : 0.0001);
      if (!descentActive) return;

      uAtmoTime.value = t;

      for (let i = 0; i < boundaryRings.length; i++) {
        const br = boundaryRings[i];
        const env =
          smoother01((p - (br.spec.pReveal - 0.03)) / 0.06) *
          (1.0 - smoother01((p - br.spec.pExit) / 0.04));
        br.mesh.scale.setScalar(env > 0.01 ? 0.92 + env * 0.12 : 0.0001);
        br.mesh.rotation.z = t * (0.12 + i * 0.03) * (i % 2 === 0 ? 1 : -1);
        br.mat.opacity = env * 0.18;
      }

      const exoStarsOp = (1.0 - smoother01((p - 0.34) / 0.16)) * 0.92;
      exoStarInst.scale.setScalar(exoStarsOp > 0.01 ? 1.0 : 0.0001);
      exoStarMat.opacity = exoStarsOp;

      const thOp = clamp01(thermoAurora);
      thermoGroup.scale.setScalar(thOp > 0.01 ? 1.0 : 0.0001);
      uThermoOp.value = thOp * 0.64;

      const msOp = clamp01(mesospherePlasma);
      mesoGroup.scale.setScalar(msOp > 0.01 ? 1.0 : 0.0001);
      if (msOp > 0.01) {
        for (let i = 0; i < mesoClouds.length; i++) {
          const mc = mesoClouds[i];
          mc.sp.position.x = mc.bx + Math.sin(t * 0.4 + mc.phase) * 2.8;
          mc.mat.opacity = msOp * (mc.isWarm ? 0.24 : 0.28);
        }
        for (let e = 0; e < mesoEmbers.length; e++) {
          const em = mesoEmbers[e];
          const u = (em.phase + t * em.speed) % 1.0;
          const sEmber = 0.67 - u * 0.14;
          evalGrazingPoint(sEmber, tmpEmberPt);
          em.sp.position.set(
            tmpEmberPt.x + Math.cos(em.ang + t * 1.4) * em.rad,
            tmpEmberPt.y + Math.sin(em.ang + t * 1.4) * em.rad * 0.65,
            tmpEmberPt.z
          );
          const env = Math.sin(u * Math.PI);
          em.sp.scale.setScalar(em.sz * (0.6 + env * 0.8));
          em.mat.opacity = msOp * env * 0.82;
        }
      }

      const stOp = clamp01(stratoOzone);
      stratoGroup.scale.setScalar(stOp > 0.01 ? 1.0 : 0.0001);
      if (stOp > 0.01) {
        for (let z = 0; z < ozoneBands.length; z++) {
          const ob = ozoneBands[z];
          ob.sp.position.x = ob.baseX + Math.sin(t * 0.28 + ob.phase) * 3.5;
          ob.mat.opacity = stOp * 0.28;
        }
      }

      const trOp = clamp01(tropoCloud);
      tropoGroup.scale.setScalar(trOp > 0.01 ? 1.0 : 0.0001);
      if (trOp > 0.01) {
        for (let c = 0; c < tropoClouds.length; c++) {
          const tc = tropoClouds[c];
          tc.sp.position.x = tc.bx + Math.sin(t * 0.35 + tc.phase) * 3.2;
          tc.mat.opacity = trOp * 0.44;
          tc.mat.color.setRGB(
            0.84 * (1.0 - darkFactor * 0.62),
            0.91 * (1.0 - darkFactor * 0.50),
            0.99 * (1.0 - darkFactor * 0.32)
          );
        }
      }
    },
    dispose() {
      root.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    }
  };
}

// ============================================================================
// 8. PHOTOREALISTIC 1989 ORIGAMI PAPER AIRPLANE (CREASE AO + COTTON FIBER +
//    TSL SUNLIGHT SUBSURFACE SCATTERING) & DENSE ALPINE CLOUD BANK
// ============================================================================
function createCottonPaperCreaseTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#f9fbff';
  ctx.fillRect(0, 0, s, s);

  // Subtle organic cotton paper fibers
  const img = ctx.getImageData(0, 0, s, s);
  const d = img.data;
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const f = (cpuNoise(x * 0.35, y * 0.35) - 0.5) * 14 + (hash2D(x * 1.3, y * 1.9) - 0.5) * 10;
      const idx = (y * s + x) * 4;
      d[idx] = Math.max(222, Math.min(255, Math.round(249 + f)));
      d[idx + 1] = Math.max(225, Math.min(255, Math.round(250 + f)));
      d[idx + 2] = Math.max(230, Math.min(255, Math.round(252 + f)));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Soft fold-crease ambient occlusion shadow lines along the paper center & wing folds
  const gCenter = ctx.createLinearGradient(0, 0, 0, s);
  gCenter.addColorStop(0.0, 'rgba(148, 168, 198, 0.34)');
  gCenter.addColorStop(0.14, 'rgba(255, 255, 255, 0.0)');
  gCenter.addColorStop(0.86, 'rgba(255, 255, 255, 0.0)');
  gCenter.addColorStop(1.0, 'rgba(148, 168, 198, 0.26)');
  ctx.fillStyle = gCenter;
  ctx.fillRect(0, 0, s, s);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createOrigamiPaperAirplane() {
  const group = new THREE.Group();
  const paperTex = createCottonPaperCreaseTex();

  // Multi-panel origami geometry with crisp nose fold, outer wingtips & recessed valley keel
  const verts = new Float32Array([
    // Left Outer Wing (slight realistic upward dihedral + wingtip camber)
     0.00,  0.00,  1.02,  -0.72,  0.11, -0.68,  -0.28,  0.07, -0.62,
     0.00,  0.00,  1.02,  -0.28,  0.07, -0.62,  -0.11,  0.03, -0.56,
    // Right Outer Wing
     0.00,  0.00,  1.02,   0.28,  0.07, -0.62,   0.72,  0.11, -0.68,
     0.00,  0.00,  1.02,   0.11,  0.03, -0.56,   0.28,  0.07, -0.62,
    // Left Inner Keel Wall
     0.00,  0.00,  1.02,  -0.11,  0.03, -0.56,   0.00, -0.23, -0.48,
    // Right Inner Keel Wall
     0.00,  0.00,  1.02,   0.00, -0.23, -0.48,   0.11,  0.03, -0.56,
    // Crisp Folded Winglet Edges (subtle 3D origami rim)
    -0.72,  0.11, -0.68,  -0.67,  0.17, -0.66,  -0.26,  0.08, -0.24,
     0.72,  0.11, -0.68,   0.26,  0.08, -0.24,   0.67,  0.17, -0.66
  ]);
  const uvs = new Float32Array([
    0.5, 1.0,  0.0, 0.0,  0.32, 0.08,
    0.5, 1.0,  0.32, 0.08,  0.46, 0.14,
    0.5, 1.0,  0.68, 0.08,  1.0, 0.0,
    0.5, 1.0,  0.54, 0.14,  0.68, 0.08,
    0.5, 1.0,  0.44, 0.12,  0.50, 0.0,
    0.5, 1.0,  0.50, 0.0,  0.56, 0.12,
    0.0, 0.0,  0.04, 0.04,  0.28, 0.45,
    1.0, 0.0,  0.72, 0.45,  0.96, 0.04
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.computeVertexNormals();

  let paperMat;
  try {
    // TSL Subsurface Scattering (SSS): Warm Himalayan sunlight glows softly through thin paper wings!
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z);
    const backScatter = pow(max(float(0.0001), dot(V, L.negate())), float(2.6));
    const wrapLight = clamp(dot(normalize(normalWorld), L).mul(0.5).add(0.5), 0.0, 1.0);
    const sssGlow = vec3(1.0, 0.90, 0.76).mul(backScatter.mul(0.52).add(wrapLight.mul(0.14)));

    paperMat = new THREE.MeshStandardNodeMaterial({
      map: paperTex,
      color: 0xfbfdff,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
    paperMat.emissiveNode = sssGlow;
  } catch (_) {
    paperMat = new THREE.MeshStandardMaterial({
      map: paperTex,
      color: 0xfbfdff,
      emissive: 0x3b2f24,
      emissiveIntensity: 0.16,
      roughness: 0.78,
      metalness: 0.02,
      side: THREE.DoubleSide
    });
  }

  const mesh = new THREE.Mesh(geo, paperMat);
  mesh.castShadow = true;
  group.add(mesh);

  // Subtle folded-crease shadow lines along the origami folds (warm grey-blue, realistic paper fold)
  const creaseMat = new THREE.LineBasicMaterial({
    color: 0x64748b,
    transparent: true,
    opacity: 0.34
  });
  const creaseGeo = new THREE.BufferGeometry().setFromPoints([
    new THREE.Vector3(0.0, 0.004, 1.02),
    new THREE.Vector3(-0.11, 0.032, -0.56),
    new THREE.Vector3(0.0, 0.004, 1.02),
    new THREE.Vector3(0.11, 0.032, -0.56),
    new THREE.Vector3(0.0, 0.002, 1.02),
    new THREE.Vector3(0.0, -0.23, -0.48),
    new THREE.Vector3(0.0, 0.004, 1.02),
    new THREE.Vector3(-0.28, 0.072, -0.62),
    new THREE.Vector3(0.0, 0.004, 1.02),
    new THREE.Vector3(0.28, 0.072, -0.62)
  ]);
  group.add(new THREE.LineSegments(creaseGeo, creaseMat));

  return group;
}

function createFeatheredSpindriftTex() {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(s, s);
  const d = img.data;
  for (let y = 0; y < s; y++) {
    const ny = (y / (s - 1)) * 2.0 - 1.0;
    for (let x = 0; x < s; x++) {
      const nx = (x / (s - 1)) * 2.0 - 1.0;
      const r = Math.hypot(nx, ny);
      const env = Math.exp(-r * r * 3.6) * Math.max(0.0, 1.0 - r);
      const n = cpuFbm(nx * 2.8 + 3.1, ny * 2.8 - 1.7, 3);
      const a = Math.max(0.0, Math.min(1.0, env * (0.55 + n * 0.65)));
      const idx = (y * s + x) * 4;
      d[idx] = 246;
      d[idx + 1] = 250;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(a * 205);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 8B. HOLLYWOOD IMAX DOWNWARD HIGH-ENERGY DATA CENTER LASER & TROPOSPHERE
//     VOLUMETRIC CLOUD-BREACH (IDENTICAL SYSTEM TO STAGE 3 UPLINK LASER)
// ============================================================================
const tslRevSmoothEverest = (lo, hi, x) => float(1.0).sub(smoothstep(lo, hi, x));

function tileableCloudNoise2D(u, v, period, seed = 0.0) {
  const x = u * period;
  const y = v * period;
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const x0 = ((ix % period) + period) % period;
  const x1 = (x0 + 1) % period;
  const y0 = ((iy % period) + period) % period;
  const y1 = (y0 + 1) % period;
  const a = hash2D(x0 + seed * 17.3, y0 + seed * 31.7);
  const b = hash2D(x1 + seed * 17.3, y0 + seed * 31.7);
  const c = hash2D(x0 + seed * 17.3, y1 + seed * 31.7);
  const d = hash2D(x1 + seed * 17.3, y1 + seed * 31.7);
  return a + (b - a) * ux + (c - a) * uy * (1.0 - ux) + (d - b) * ux * uy;
}

function createTroposphereCumulusTex(size = 384) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const cellN = 8;
  const cellPtsX = new Float32Array(cellN * cellN);
  const cellPtsY = new Float32Array(cellN * cellN);
  for (let cy = 0; cy < cellN; cy++) {
    for (let cx = 0; cx < cellN; cx++) {
      const ci = cy * cellN + cx;
      cellPtsX[ci] = cx + 0.16 + hash2D(cx * 3.7 + 1.1, cy * 5.3 + 2.4) * 0.68;
      cellPtsY[ci] = cy + 0.16 + hash2D(cx * 7.1 + 4.2, cy * 2.9 + 6.7) * 0.68;
    }
  }

  for (let py = 0; py < size; py++) {
    const v = py / size;
    const wy = v * cellN;
    const baseCy = Math.floor(wy);
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const wx = u * cellN;
      const baseCx = Math.floor(wx);

      let minDistSq = 4.0;
      for (let oy = -1; oy <= 1; oy++) {
        const cy = ((baseCy + oy) % cellN + cellN) % cellN;
        for (let ox = -1; ox <= 1; ox++) {
          const cx = ((baseCx + ox) % cellN + cellN) % cellN;
          const ci = cy * cellN + cx;
          const dx = baseCx + ox + (cellPtsX[ci] - cx) - wx;
          const dy = baseCy + oy + (cellPtsY[ci] - cy) - wy;
          const dSq = dx * dx + dy * dy;
          if (dSq < minDistSq) minDistSq = dSq;
        }
      }
      const worleyBillow = clamp01(1.0 - Math.sqrt(minDistSq) * 0.92);

      const f1 = tileableCloudNoise2D(u, v, 5, 1.0);
      const f2 = tileableCloudNoise2D(u, v, 11, 2.0);
      const f3 = tileableCloudNoise2D(u, v, 23, 3.0);
      const f4 = tileableCloudNoise2D(u, v, 47, 4.0);

      const macroFbm = f1 * 0.50 + f2 * 0.30 + f3 * 0.14 + f4 * 0.06;
      const fineWisps = f2 * 0.35 + f3 * 0.40 + f4 * 0.25;
      const density = clamp01(macroFbm * 0.62 + worleyBillow * 0.46 - 0.14);
      const thickness = clamp01(Math.pow(density, 1.25) * 0.78 + worleyBillow * 0.32);

      const idx = (py * size + px) * 4;
      d[idx] = Math.round(density * 255);
      d[idx + 1] = Math.round(fineWisps * 255);
      d[idx + 2] = Math.round(thickness * 255);
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createTroposphereBillowTex() {
  const s = 192;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(s, s);
  const d = img.data;
  for (let y = 0; y < s; y++) {
    const ny = (y / (s - 1)) * 2.0 - 1.0;
    for (let x = 0; x < s; x++) {
      const nx = (x / (s - 1)) * 2.0 - 1.0;
      const r = Math.hypot(nx, ny);
      const radial = Math.max(0.0, 1.0 - r);
      const n1 = cpuFbm(nx * 2.8 + 4.1, ny * 2.8 - 2.3, 4);
      const n2 = cpuNoise(nx * 7.5 - 1.4, ny * 7.5 + 3.2);
      const puff = clamp01(radial * radial * (0.42 + n1 * 0.95 + n2 * 0.25) * 1.35);
      const shade = 216 + Math.round((0.5 - ny * 0.42 + n1 * 0.22) * 39);
      const idx = (y * s + x) * 4;
      d[idx] = Math.min(255, shade);
      d[idx + 1] = Math.min(255, shade + 4);
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(Math.pow(puff, 1.15) * 215);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createDownlinkAnamorphicTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 64);

  const hg = ctx.createLinearGradient(0, 32, 256, 32);
  hg.addColorStop(0.0, 'rgba(125,211,252,0.0)');
  hg.addColorStop(0.25, 'rgba(125,211,252,0.34)');
  hg.addColorStop(0.46, 'rgba(224,248,255,0.92)');
  hg.addColorStop(0.50, 'rgba(255,255,255,1.0)');
  hg.addColorStop(0.54, 'rgba(224,248,255,0.92)');
  hg.addColorStop(0.75, 'rgba(125,211,252,0.34)');
  hg.addColorStop(1.0, 'rgba(125,211,252,0.0)');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.ellipse(128, 32, 124, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * High-Energy Downlink Optical Laser Shaft (Data Center -> 5 Atmosphere Layers -> Diamond Heart)
 * Uses the exact same TSL HDR Plasma Core, Helical Fresnel Ionization Sheath,
 * Atmospheric Rayleigh Scattering Cone (in Stratosphere/Troposphere) & Compression Shock Collars
 * as the Stage 3 High-Energy Uplink Laser.
 */
function buildDownlinkHighEnergyBeam({ glowTex, flareTex, isMobile = false }) {
  const startPos = evalGrazingPoint(0.20);
  const endPos = evalGrazingPoint(0.994);
  const dirVec = new THREE.Vector3().subVectors(endPos, startPos);
  const totalLen = Math.max(0.1, dirVec.length());
  const midPt = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
  const normDir = dirVec.clone().normalize();
  const beamQuat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    normDir
  );

  const group = new THREE.Group();
  group.visible = false;
  group.scale.setScalar(0.0001);

  const uTime = uniform(0.0);
  const uPower = uniform(0.0);
  const uSurge = uniform(0.0);

  // 1. Incandescent TSL HDR Plasma Core
  let coreMat;
  let coreIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fres = pow(max(float(0.0001), ndv), float(1.45));
    const endFade = smoothstep(0.0, 0.03, pUv.y).mul(tslRevSmoothEverest(0.96, 1.0, pUv.y));

    const waveFast = pow(
      max(float(0.0001), sin(pUv.y.mul(58.0).sub(uTime.mul(36.0))).mul(0.5).add(0.5)),
      float(3.2)
    );
    const waveShock = pow(
      max(float(0.0001), sin(pUv.y.mul(18.0).sub(uTime.mul(18.0))).mul(0.5).add(0.5)),
      float(4.5)
    );

    const coreCol = mix(
      vec3(0.58, 0.92, 1.0),
      vec3(1.0, 1.0, 1.0),
      clamp(fres.mul(0.75).add(waveFast.mul(0.45)), 0.0, 1.0)
    ).mul(float(2.75).add(waveFast.mul(1.25)).add(waveShock.mul(1.60)).add(uSurge.mul(1.15)));

    coreMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    coreMat.colorNode = coreCol;
    coreMat.opacityNode = clamp(fres.mul(endFade).mul(uPower).mul(1.08), 0.0, 0.98);
    coreIsTsl = true;
  } catch (_) {
    coreMat = new THREE.MeshBasicMaterial({
      color: 0xe0f8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.16, totalLen, 14, 1, true),
    coreMat
  );
  coreMesh.position.copy(midPt);
  coreMesh.quaternion.copy(beamQuat);
  coreMesh.renderOrder = 6;
  coreMesh.frustumCulled = false;
  group.add(coreMesh);

  // 2. Volumetric Fresnel Helical Ionization Sheath (ZERO hard edge!)
  let sheathMat;
  let sheathIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const softEdge = pow(max(float(0.0001), ndv), float(2.85));
    const endFade = smoothstep(0.0, 0.04, pUv.y).mul(tslRevSmoothEverest(0.95, 1.0, pUv.y));

    const helixA = sin(pUv.x.mul(18.8495).add(pUv.y.mul(48.0)).sub(uTime.mul(26.0)))
      .mul(0.5)
      .add(0.5);
    const helixB = sin(pUv.x.mul(-12.5663).add(pUv.y.mul(30.0)).sub(uTime.mul(19.0)))
      .mul(0.5)
      .add(0.5);
    const energyStrands = pow(max(float(0.0001), helixA.mul(0.6).add(helixB.mul(0.4))), float(2.2));

    const sheathCol = mix(
      vec3(0.08, 0.56, 1.0),
      vec3(0.68, 0.96, 1.0),
      energyStrands
    ).mul(float(1.40).add(energyStrands.mul(1.30)).add(uSurge.mul(0.85)));

    sheathMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    sheathMat.colorNode = sheathCol;
    sheathMat.opacityNode = clamp(
      softEdge.mul(float(0.28).add(energyStrands.mul(0.48))).mul(endFade).mul(uPower),
      0.0,
      0.74
    );
    sheathIsTsl = true;
  } catch (_) {
    sheathMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const sheathMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.54, totalLen, 16, 1, true),
    sheathMat
  );
  sheathMesh.position.copy(midPt);
  sheathMesh.quaternion.copy(beamQuat);
  sheathMesh.renderOrder = 6;
  sheathMesh.frustumCulled = false;
  group.add(sheathMesh);

  // 3. Lower-Atmosphere Rayleigh Air-Scattering Cone (ignites in Stratosphere -> Troposphere!)
  const airStartPt = evalGrazingPoint(0.72);
  const airEndPt = evalGrazingPoint(0.992);
  const airMidPt = new THREE.Vector3().addVectors(airStartPt, airEndPt).multiplyScalar(0.5);
  const airLen = airStartPt.distanceTo(airEndPt);
  let airConeMat;
  let airConeIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const softRayleigh = pow(max(float(0.0001), ndv), float(2.5));
    const altDensity = smoothstep(0.0, 0.35, pUv.y).mul(tslRevSmoothEverest(0.90, 1.0, pUv.y));
    const turbPulse = sin(pUv.y.mul(20.0).sub(uTime.mul(14.0))).mul(0.14).add(0.86);

    airConeMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    airConeMat.colorNode = vec3(0.24, 0.76, 1.28).mul(turbPulse).mul(float(1.0).add(uSurge.mul(0.60)));
    airConeMat.opacityNode = clamp(softRayleigh.mul(altDensity).mul(uPower).mul(0.30), 0.0, 0.40);
    airConeIsTsl = true;
  } catch (_) {
    airConeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const airConeMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 1.05, airLen, 16, 1, true),
    airConeMat
  );
  airConeMesh.position.copy(airMidPt);
  airConeMesh.quaternion.copy(beamQuat);
  airConeMesh.renderOrder = 5;
  airConeMesh.frustumCulled = false;
  group.add(airConeMesh);

  // 4. Forward-Racing Photonic Compression Shock Collars plunging down the laser shaft
  const collarCount = isMobile ? 3 : 5;
  const collarGeo = new THREE.TorusGeometry(0.92, 0.050, 8, 28);
  collarGeo.rotateX(Math.PI * 0.5);
  const collars = [];
  for (let c = 0; c < collarCount; c++) {
    const cMat = new THREE.MeshBasicMaterial({
      color: c % 2 === 0 ? 0xe0f8ff : 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const m = new THREE.Mesh(collarGeo, cMat);
    m.quaternion.copy(beamQuat);
    m.renderOrder = 7;
    group.add(m);
    collars.push({ mesh: m, mat: cMat, phase: c / collarCount });
  }

  // 5. High-Speed Energy Packets
  const pktCount = isMobile ? 4 : 7;
  const packets = [];
  for (let i = 0; i < pktCount; i++) {
    const pMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xe0f8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(pMat);
    sp.scale.setScalar(1.0 + (i % 3) * 0.34);
    sp.renderOrder = 7;
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / pktCount });
  }

  const endFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const endFlare = new THREE.Sprite(endFlareMat);
  endFlare.position.copy(endPos);
  endFlare.scale.set(9.5, 2.2, 1.0);
  endFlare.renderOrder = 7;
  group.add(endFlare);

  return {
    group,
    update(t, powVal, surgeVal = 0.0) {
      const p = clamp01(powVal);
      const s = clamp01(surgeVal);
      const active = p > 0.008;
      group.visible = active;
      group.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) return;

      uTime.value = t;
      uPower.value = p;
      uSurge.value = s;

      const shimmer = 0.92 + 0.08 * Math.sin(t * 22.0);
      coreMesh.scale.set(1.0 + s * 0.32, 1.0, 1.0 + s * 0.32);
      sheathMesh.scale.set(1.0 + s * 0.44, 1.0, 1.0 + s * 0.44);

      if (!coreIsTsl) coreMat.opacity = p * 0.92 * shimmer;
      if (!sheathIsTsl) sheathMat.opacity = p * 0.34 * shimmer;
      if (!airConeIsTsl) airConeMat.opacity = p * 0.20 * shimmer;

      for (let c = 0; c < collars.length; c++) {
        const col = collars[c];
        const f = (col.phase + t * 0.88) % 1.0;
        col.mesh.position.lerpVectors(startPos, endPos, f);
        const env = Math.sin(f * Math.PI);
        const radSc = 0.58 + f * 0.58 + s * 0.42;
        col.mesh.scale.set(radSc, 1.0, radSc);
        col.mat.opacity = p * env * (0.40 + s * 0.36);
      }

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        const f = (pk.phase + t * 1.12) % 1.0;
        pk.sp.position.lerpVectors(startPos, endPos, f);
        pk.mat.opacity = p * Math.sin(f * Math.PI) * (0.72 + s * 0.24);
      }

      endFlareMat.opacity = p * (0.65 + s * 0.25) * shimmer;
    }
  };
}

/**
 * Hollywood IMAX Downward Troposphere Cloud-Breach System:
 *   • Placed along the exact 29.25° Data Center Laser intersection in Layer 5
 *     Troposphere (s = 0.865)
 *   • Each horizontal Worley-FBM cumulus cloud slab is offset along GRAZING_RAY_DIR
 *     so the 360° circular cavitation tunnel stays 100% concentric around the
 *     diagonal high-energy laser beam across all 5 vertical cloud layers!
 */
function buildDownlinkCloudBreachSystem({
  cumulusTex,
  billowTex,
  glowTex,
  flareTex,
  isMobile = false
}) {
  const breachCenter = evalGrazingPoint(0.865);
  const root = new THREE.Group();
  root.position.copy(breachCenter);
  root.visible = false;
  root.scale.setScalar(0.0001);

  const uTime = uniform(0.0);
  const uBreach = uniform(0.0);
  const uBeamEnergy = uniform(0.0);
  const uDeckVis = uniform(0.0);

  // Align each horizontal cloud layer's center precisely to the 29.25° laser intersection at height dy
  const slopeXPerY = GRAZING_RAY_DIR.x / GRAZING_RAY_DIR.y;
  const slopeZPerY = GRAZING_RAY_DIR.z / GRAZING_RAY_DIR.y;

  const layerSpecs = isMobile
    ? [
        { dy:  15.0, span: 255, heightT: 1.00, uvScale: 3.4, holeMul: 1.32, rot: 0.7, dens: 0.50, isCirrus: true },
        { dy:   6.8, span: 235, heightT: 0.94, uvScale: 2.8, holeMul: 1.12, rot: 2.4, dens: 0.88, isCirrus: false },
        { dy:   0.0, span: 225, heightT: 0.52, uvScale: 2.5, holeMul: 1.00, rot: 1.2, dens: 0.95, isCirrus: false },
        { dy:  -6.8, span: 215, heightT: 0.08, uvScale: 2.3, holeMul: 0.90, rot: 0.3, dens: 0.88, isCirrus: false }
      ]
    : [
        { dy:  16.5, span: 270, heightT: 1.00, uvScale: 3.6, holeMul: 1.38, rot: 0.75, dens: 0.48, isCirrus: true },
        { dy:   8.2, span: 255, heightT: 1.00, uvScale: 3.1, holeMul: 1.20, rot: 4.10, dens: 0.84, isCirrus: false },
        { dy:   4.1, span: 248, heightT: 0.82, uvScale: 2.9, holeMul: 1.10, rot: 3.05, dens: 0.92, isCirrus: false },
        { dy:   0.0, span: 242, heightT: 0.54, uvScale: 2.6, holeMul: 1.02, rot: 2.00, dens: 0.97, isCirrus: false },
        { dy:  -4.1, span: 235, heightT: 0.26, uvScale: 2.4, holeMul: 0.94, rot: 1.05, dens: 0.92, isCirrus: false },
        { dy:  -8.2, span: 228, heightT: 0.00, uvScale: 2.2, holeMul: 0.86, rot: 0.15, dens: 0.84, isCirrus: false }
      ];

  const layerFallbackMats = [];

  for (let i = 0; i < layerSpecs.length; i++) {
    const spec = layerSpecs[i];
    const geo = new THREE.PlaneGeometry(spec.span, spec.span, 1, 1);
    geo.rotateX(-Math.PI * 0.5);

    let mat;
    let isTsl = false;
    try {
      const pUv = uv();
      const d = pUv.sub(vec2(0.5, 0.5));
      const r = max(float(0.0001), length(d));
      const dir2 = d.div(r);

      const holeRad = float(0.012).add(uBreach.mul(float(0.132 * spec.holeMul)));
      const pushField = exp(max(float(0.0), r.sub(holeRad)).mul(-8.8)).mul(uBreach);
      const pushDist = pushField.mul(float(0.078 * spec.holeMul));
      const dPushed = d.sub(dir2.mul(pushDist));

      const swirlAng = uBreach
        .mul(float(spec.isCirrus ? -0.35 : -0.74))
        .mul(exp(r.mul(-6.6)))
        .add(float(spec.rot));
      const cA = cos(swirlAng);
      const sA = sin(swirlAng);
      const dSwirl = vec2(
        dPushed.x.mul(cA).sub(dPushed.y.mul(sA)),
        dPushed.x.mul(sA).add(dPushed.y.mul(cA))
      );

      const drift = vec2(uTime.mul(-0.006), uTime.mul(0.0045));
      const sampleUvA = dSwirl.mul(float(spec.uvScale)).add(vec2(0.5, 0.5)).add(drift);
      const sampleUvB = dSwirl
        .mul(float(spec.uvScale * 1.92))
        .add(vec2(0.37, 0.71))
        .sub(drift.mul(1.65));

      const cAVal = texture(cumulusTex, sampleUvA);
      const cBVal = texture(cumulusTex, sampleUvB);

      const edgeWarp = cAVal.g
        .sub(0.5)
        .mul(0.034)
        .add(cBVal.r.sub(0.5).mul(0.022));
      const rOrganic = r.add(edgeWarp);

      const cavityMask = smoothstep(holeRad.sub(0.015), holeRad.add(0.044), rOrganic);
      const horizonFade = tslRevSmoothEverest(0.24, 0.48, r);

      const rimDist = rOrganic.sub(holeRad.add(0.034));
      const rimPileup = exp(rimDist.mul(rimDist).mul(-500.0)).mul(uBreach);

      const baseNoise = cAVal.r.mul(0.68).add(cBVal.g.mul(0.32));
      const thick = cAVal.b.mul(0.70).add(cBVal.r.mul(0.30));

      const cloudCut = spec.isCirrus
        ? smoothstep(0.38, 0.80, baseNoise.add(rimPileup.mul(0.45)))
        : smoothstep(0.24, 0.72, baseNoise.add(rimPileup.mul(0.58)));

      const camDist = length(cameraPosition.sub(positionWorld));
      const camSoft = smoothstep(3.2, 13.5, camDist);

      // Rich twilight storm-cobalt cloud shading (eliminates blinding whiteout over PROGRAM title!)
      const undersideCol = vec3(0.07, 0.15, 0.30);
      const midShadowCol = vec3(0.22, 0.37, 0.58);
      const sunlitTopCol = vec3(0.66, 0.78, 0.93);

      const baseLit = mix(
        mix(undersideCol, midShadowCol, float(spec.heightT)),
        sunlitTopCol,
        clamp(float(spec.heightT * 0.68).add(float(1.0).sub(thick).mul(0.36)), 0.0, 1.0)
      );

      const sunFacing = clamp(dot(dir2, vec2(0.84, -0.54)).mul(0.5).add(0.5), 0.0, 1.0);
      const silverLining = vec3(0.92, 0.94, 0.98)
        .mul(pow(max(float(0.0001), sunFacing), float(2.4)))
        .mul(float(0.08 + spec.heightT * 0.14));

      // Intense cyan-white Internal Multiple-Scattering strictly hugging the parted circular rim
      const distFromEdge = max(float(0.0), rOrganic.sub(holeRad));
      const innerLaserGlow = exp(distFromEdge.mul(-18.0))
        .add(rimPileup.mul(0.58))
        .mul(uBeamEnergy);
      const laserScatterCol = mix(vec3(0.16, 0.68, 1.24), vec3(0.74, 0.94, 1.28), rimPileup)
        .mul(innerLaserGlow)
        .mul(float(0.52).add(float(1.0).sub(thick).mul(0.38)));

      const finalCol = baseLit.add(silverLining).add(laserScatterCol);
      const finalAlpha = clamp(
        cloudCut
          .mul(cavityMask)
          .mul(horizonFade)
          .mul(camSoft)
          .mul(float(spec.dens))
          .mul(uDeckVis),
        0.0,
        spec.isCirrus ? 0.42 : 0.72
      );

      mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false
      });
      mat.colorNode = finalCol;
      mat.opacityNode = finalAlpha;
      isTsl = true;
    } catch (_) {
      mat = new THREE.MeshBasicMaterial({
        map: billowTex,
        color: spec.heightT > 0.5 ? 0xeaf4ff : 0x5c7a9f,
        transparent: true,
        opacity: 0.0,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false
      });
    }

    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(spec.dy * slopeXPerY, spec.dy, spec.dy * slopeZPerY);
    mesh.renderOrder = 3;
    mesh.frustumCulled = false;
    root.add(mesh);
    if (!isTsl) layerFallbackMats.push({ mat, dens: spec.dens });
  }

  // 2 Expanding TSL Supersonic Condensation Shockwave Discs
  const shockRings = [];
  for (let s = 0; s < 2; s++) {
    const sGeo = new THREE.PlaneGeometry(114.0, 114.0, 1, 1);
    sGeo.rotateX(-Math.PI * 0.5);
    const uRingRad = uniform(0.05);
    const uRingAlpha = uniform(0.0);
    let sMat;
    let sIsTsl = false;
    try {
      const pUv = uv();
      const d = pUv.sub(vec2(0.5, 0.5));
      const r = max(float(0.0001), length(d));
      const nTex = texture(cumulusTex, pUv.mul(3.4).add(vec2(uTime.mul(0.04), float(s * 0.37))));
      const rPerturb = r.add(nTex.g.sub(0.5).mul(0.028));
      const rDiff = rPerturb.sub(uRingRad);
      const band = exp(rDiff.mul(rDiff).mul(float(s === 0 ? -920.0 : -460.0)));
      const trail = smoothstep(uRingRad.sub(0.11), uRingRad, rPerturb).mul(
        tslRevSmoothEverest(uRingRad, uRingRad.add(0.045), rPerturb)
      );
      const ringCol = mix(vec3(0.45, 0.88, 1.34), vec3(1.0, 1.0, 1.0), band);
      sMat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      sMat.colorNode = ringCol.mul(1.25);
      sMat.opacityNode = clamp(
        band.mul(0.85).add(trail.mul(0.35)).mul(float(0.55).add(nTex.r.mul(0.65))).mul(uRingAlpha),
        0.0,
        0.86
      );
      sIsTsl = true;
    } catch (_) {
      sMat = new THREE.MeshBasicMaterial({
        map: glowTex,
        color: 0xbae6fd,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false
      });
    }
    const sDy = s === 0 ? 1.8 : -3.2;
    const sMesh = new THREE.Mesh(sGeo, sMat);
    sMesh.position.set(sDy * slopeXPerY, sDy, sDy * slopeZPerY);
    sMesh.renderOrder = 5;
    sMesh.frustumCulled = false;
    root.add(sMesh);
    shockRings.push({ mesh: sMesh, mat: sMat, uRingRad, uRingAlpha, isTsl: sIsTsl, lag: s * 0.16 });
  }

  // 18 Swirling 3D Cloud Wall Billows pushed radially outward 360° around the piercing tunnel
  const billowCount = isMobile ? 12 : 18;
  const wallBillows = [];
  for (let b = 0; b < billowCount; b++) {
    const ang = (b / billowCount) * Math.PI * 2.0 + hash2D(b, 2.1) * 0.26;
    const bMat = new THREE.SpriteMaterial({
      map: billowTex,
      color: b % 2 === 0 ? 0xcbeeff : 0xe8f4ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(bMat);
    const baseY = (hash2D(b, 5.7) - 0.5) * 14.0;
    const baseSz = 15.0 + hash2D(b, 8.3) * 13.0;
    sp.scale.set(baseSz * 1.45, baseSz * 0.85, 1.0);
    sp.renderOrder = 4;
    root.add(sp);
    wallBillows.push({
      sp,
      mat: bMat,
      ang,
      baseY,
      baseSz,
      radBias: hash2D(b, 3.9) * 5.0,
      swirlDir: b % 2 === 0 ? -1.0 : 1.0
    });
  }

  const breachGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const breachGlowSprite = new THREE.Sprite(breachGlowMat);
  breachGlowSprite.scale.set(34.0, 22.0, 1.0);
  breachGlowSprite.renderOrder = 5;
  root.add(breachGlowSprite);

  const breachFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xe0f8ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const breachFlareSprite = new THREE.Sprite(breachFlareMat);
  breachFlareSprite.scale.set(48.0, 8.5, 1.0);
  breachFlareSprite.renderOrder = 6;
  root.add(breachFlareSprite);

  return {
    root,
    update({ t, p, cameraPos, cloudBreach, deckVis }) {
      const vis = clamp01(deckVis);
      const active = vis > 0.008 && p < 0.72;
      root.visible = active;
      root.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) return;

      const br = clamp01(cloudBreach);
      const beamEnergy = clamp01(0.55 + br * 0.85);
      const camY = cameraPos ? cameraPos.y : breachCenter.y + 30.0;

      uTime.value = t;
      uBreach.value = br;
      uBeamEnergy.value = beamEnergy;
      uDeckVis.value = vis;

      for (let i = 0; i < layerFallbackMats.length; i++) {
        layerFallbackMats[i].mat.opacity = vis * layerFallbackMats[i].dens * 0.44 * (1.0 - br * 0.30);
      }

      for (let s = 0; s < shockRings.length; s++) {
        const sr = shockRings[s];
        const localP = clamp01((br - sr.lag) / Math.max(0.15, 1.0 - sr.lag));
        const expandEase = 1.0 - Math.pow(1.0 - localP, 2.4);
        const radUv = 0.035 + expandEase * 0.44;
        const ringAlpha = Math.sin(localP * Math.PI) * vis * (s === 0 ? 0.86 : 0.64);
        sr.uRingRad.value = radUv;
        sr.uRingAlpha.value = ringAlpha;
        if (!sr.isTsl) {
          sr.mat.opacity = ringAlpha * 0.55;
          sr.mesh.scale.setScalar(0.18 + expandEase * 1.15);
        }
      }

      const ringRadiusBase = 8.0 + br * 23.0;
      for (let b = 0; b < wallBillows.length; b++) {
        const wb = wallBillows[b];
        const a = wb.ang + br * 0.44 * wb.swirlDir + t * 0.06 * wb.swirlDir;
        const rad = ringRadiusBase + wb.radBias * (0.65 + br * 0.65);
        const curlDrop = -br * 4.8 * (wb.baseY <= 0 ? 1.0 : -0.42);
        const localY = wb.baseY + curlDrop;
        wb.sp.position.set(
          localY * slopeXPerY + Math.cos(a) * rad,
          localY,
          localY * slopeZPerY + Math.sin(a) * rad
        );
        const scGrow = 1.0 + br * 0.55;
        wb.sp.scale.set(wb.baseSz * 1.45 * scGrow, wb.baseSz * 0.85 * scGrow, 1.0);
        const distY = Math.abs(camY - (breachCenter.y + localY));
        const nearFade = clamp01((distY - 1.8) / 6.5);
        wb.mat.opacity = vis * (0.20 + br * 0.44) * (0.45 + 0.55 * nearFade);
      }

      const flashBell = Math.sin(br * Math.PI);
      const shimmer = 0.90 + 0.10 * Math.sin(t * 19.0);
      breachGlowMat.opacity = vis * (0.14 + flashBell * 0.30) * shimmer;
      breachGlowSprite.scale.set(22.0 + br * 20.0, 14.0 + br * 10.0, 1.0);
      breachFlareMat.opacity = vis * flashBell * 0.36 * shimmer;
      breachFlareSprite.scale.set(28.0 + br * 28.0, 4.2 + flashBell * 3.8, 1.0);
    },
    dispose() {
      root.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    }
  };
}

// ============================================================================
// 9. CAMERA-CENTERED OPAQUE 5-LAYER ATMOSPHERIC & ALPINE SKY DOME
//    (transparent: false, renderOrder: -100 -> NEVER cuts across terrain!)
// ============================================================================
function createFiveLayerAtmoSkyDome({
  uSunsetStr,
  uCobaltStr,
  uAuroraEnv,
  uDarkFactor,
  uSpaceBlend,
  uAtmoMode,
  uThermoSky,
  uMesoSky,
  uStratoSky,
  uTropoSky
}) {
  const geo = new THREE.SphereGeometry(760, 40, 24);
  try {
    const dir = normalize(positionLocal);
    const elev = clamp(dir.y, 0.0, 1.0);
    const horizBand = exp(pow(abs(dir.y.add(0.04)), float(1.75)).mul(-6.8));
    const sunDot = max(
      float(0.0001),
      dot(dir, vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z))
    );
    const sunHalo = pow(sunDot, float(10.0)).mul(0.45).add(pow(sunDot, float(72.0)).mul(0.85));

    // Mode 0: Alpine Daylight Everest Sky (1989 Paper Prologue & Ground OGS)
    const cDayZenith = vec3(0.14, 0.32, 0.60);
    const cDayHoriz = vec3(0.68, 0.80, 0.93);
    const cAlpenglow = vec3(1.0, 0.78, 0.56);
    const cCobaltZen = vec3(0.06, 0.17, 0.42);
    const cCobaltHor = vec3(0.34, 0.56, 0.82);

    const daySky = mix(cDayHoriz, cDayZenith, pow(max(float(0.0001), elev), float(0.58)));
    const cobaltSky = mix(cCobaltHor, cCobaltZen, pow(max(float(0.0001), elev), float(0.62)));
    let alpineSky = mix(cobaltSky, daySky, uSunsetStr);
    alpineSky = mix(alpineSky, cobaltSky, uCobaltStr.mul(0.55));
    alpineSky = alpineSky.add(
      cAlpenglow.mul(sunHalo).mul(float(0.28).add(uSunsetStr.mul(0.42)))
    );

    // True Deep-Space Vacuum (when ascending into LEO Orbit in Stage 3–5)
    const deepSpaceVacuum = vec3(0.0015, 0.0035, 0.010);
    alpineSky = mix(alpineSky, deepSpaceVacuum, uSpaceBlend);

    // Mode 1: Continuous 5-Layer Atmospheric Descent Sky (Exosphere -> Troposphere -> Diamond)
    const exoSky = mix(vec3(0.003, 0.008, 0.022), vec3(0.001, 0.002, 0.008), elev)
      .add(vec3(0.06, 0.24, 0.54).mul(horizBand).mul(0.75));

    const thermoSky = mix(vec3(0.012, 0.048, 0.105), vec3(0.004, 0.014, 0.042), elev)
      .add(vec3(0.04, 0.32, 0.34).mul(horizBand).mul(0.85));

    const mesoSky = mix(vec3(0.055, 0.095, 0.24), vec3(0.014, 0.028, 0.088), elev)
      .add(vec3(0.36, 0.16, 0.07).mul(horizBand).mul(0.62));

    const stratoSky = mix(
      vec3(0.22, 0.45, 0.78),
      vec3(0.025, 0.095, 0.28),
      pow(max(float(0.0001), elev), float(0.55))
    ).add(vec3(0.55, 0.78, 1.0).mul(horizBand).mul(0.32));

    const tropoSky = mix(
      vec3(0.46, 0.68, 0.88),
      vec3(0.09, 0.26, 0.56),
      pow(max(float(0.0001), elev), float(0.58))
    );

    const cNightZen = vec3(0.008, 0.020, 0.056);
    const cNightHor = vec3(0.020, 0.052, 0.118);
    const nightSky = mix(cNightHor, cNightZen, pow(max(float(0.0001), elev), float(0.65)));

    let atmoSky = exoSky;
    atmoSky = mix(atmoSky, thermoSky, uThermoSky);
    atmoSky = mix(atmoSky, mesoSky, uMesoSky);
    atmoSky = mix(atmoSky, stratoSky, uStratoSky);
    atmoSky = mix(atmoSky, tropoSky, uTropoSky);
    atmoSky = mix(atmoSky, nightSky, uDarkFactor);
    atmoSky = atmoSky.add(vec3(0.03, 0.16, 0.24).mul(uAuroraEnv).mul(smoothstep(0.0, 0.48, elev)));

    const finalCol = mix(alpineSky, atmoSky, uAtmoMode);

    // STRICTLY OPAQUE + renderOrder -100 -> renders FIRST behind everything, ZERO sorting bugs!
    const mat = new THREE.MeshBasicNodeMaterial({
      side: THREE.BackSide,
      transparent: false,
      depthWrite: false,
      fog: false
    });
    mat.colorNode = finalCol;
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = -100;
    return { mesh, mat, isTsl: true };
  } catch (_) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x0a1c38,
      side: THREE.BackSide,
      transparent: false,
      depthWrite: false,
      fog: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.frustumCulled = false;
    mesh.renderOrder = -100;
    return { mesh, mat, isTsl: false };
  }
}

// ============================================================================
// 10. MAIN MOUNT EVEREST + 5 ATMOSPHERIC LAYERS WORLD FACTORY
// ============================================================================
export function createEverestWorld({ scene, glowTex, state }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let isDisposed = false;
  let responsiveTitleScale = 1.0;

  const everestGroup = new THREE.Group();
  everestGroup.visible = true;
  scene.add(everestGroup);

  // --------------------------------------------------------------------------
  // 10A. Camera-Centered Opaque 5-Layer Atmospheric & Alpine Sky Dome
  // --------------------------------------------------------------------------
  const uSunsetStr = uniform(1.0);
  const uCobaltStr = uniform(0.0);
  const uAuroraEnv = uniform(0.0);
  const uDarkFactor = uniform(0.0);
  const uSpaceBlend = uniform(0.0);
  const uAtmoMode = uniform(0.0);
  const uThermoSky = uniform(0.0);
  const uMesoSky = uniform(0.0);
  const uStratoSky = uniform(0.0);
  const uTropoSky = uniform(0.0);

  const skyDome = createFiveLayerAtmoSkyDome({
    uSunsetStr,
    uCobaltStr,
    uAuroraEnv,
    uDarkFactor,
    uSpaceBlend,
    uAtmoMode,
    uThermoSky,
    uMesoSky,
    uStratoSky,
    uTropoSky
  });
  everestGroup.add(skyDome.mesh);

  // --------------------------------------------------------------------------
  // 10B. Dual-Tier Google Earth Level-B Everest Terrain + TSL Radial Horizon Fade
  // --------------------------------------------------------------------------
  const outerTexSize = isMobile ? 1024 : 2048;
  const heroTexSize = isMobile ? 1024 : 2048;
  const normSize = 512;

  const outerSat = createInitialSatelliteCanvas(outerTexSize, OUTER_RECT);
  const outerNorm = createPreallocatedDemNormalCanvas(normSize);
  const heroSat = createInitialSatelliteCanvas(heroTexSize, HERO_RECT);
  const heroNorm = createPreallocatedDemNormalCanvas(normSize);
  const microDetailTex = createAlpineMicroDetailTex(256);

  const outerSegs = isMobile ? 112 : 168;
  const heroSegX = isMobile ? 112 : 160;
  const heroSegZ = isMobile ? 148 : 220;

  const outerGeo = createPreallocatedTerrainGeometry(outerSegs, outerSegs, OUTER_RECT, true);
  bakeEverestTerrainFastFrame0(outerGeo, OUTER_RECT, evalFallbackEverestMeters);

  const heroGeo = createPreallocatedTerrainGeometry(heroSegX, heroSegZ, HERO_RECT, false);
  bakeEverestTerrainFastFrame0(heroGeo, HERO_RECT, evalFallbackEverestMeters);

  const uTerrOpacity = uniform(1.0);
  const uHorizonColor = uniform(new THREE.Color(0x6890c4));

  const outerMatBundle = createTslEverestTerrainMaterial({
    satTex: outerSat.texture,
    normTex: outerNorm.texture,
    microDetailTex,
    uTerrOpacity,
    uHorizonColor,
    isHeroPatch: false
  });
  const outerMesh = new THREE.Mesh(outerGeo, outerMatBundle.mat);
  outerMesh.position.set(OUTER_RECT.centerX, 0.0, OUTER_RECT.centerZ);
  outerMesh.receiveShadow = true;
  outerMesh.renderOrder = 1;
  everestGroup.add(outerMesh);

  const heroMatBundle = createTslEverestTerrainMaterial({
    satTex: heroSat.texture,
    normTex: heroNorm.texture,
    microDetailTex,
    uTerrOpacity,
    uHorizonColor,
    isHeroPatch: true
  });
  const heroMesh = new THREE.Mesh(heroGeo, heroMatBundle.mat);
  heroMesh.position.set(HERO_RECT.centerX, 0.16, HERO_RECT.centerZ);
  heroMesh.receiveShadow = true;
  heroMesh.renderOrder = 2;
  everestGroup.add(heroMesh);

  // Immediate Non-Blocking Hydration of Real ESRI World Imagery + AWS Terrarium DEM
  (async () => {
    try {
      await streamEsriSatelliteIntoCanvas(
        heroSat.canvas,
        heroSat.texture,
        14,
        () => isDisposed,
        HERO_RECT,
        HERO_RECT
      );
      if (isDisposed) return;

      await streamEsriSatelliteIntoCanvas(
        outerSat.canvas,
        outerSat.texture,
        13,
        () => isDisposed,
        OUTER_RECT,
        OUTER_RECT
      );
      if (isDisposed) return;

      const demOuter = await loadAwsTerrariumDem(11, OUTER_RECT, () => isDisposed);
      if (demOuter && !isDisposed) {
        await yieldToMainThread();
        await bakeEverestTerrainAsync(
          outerGeo,
          OUTER_RECT,
          demOuter.sampleMeters,
          () => isDisposed,
          isMobile
        );
        await yieldToMainThread();
        await bakeHighPassDemNormalMapAsync(
          outerNorm.canvas,
          outerNorm.texture,
          OUTER_RECT,
          demOuter.sampleMeters,
          () => isDisposed,
          0.84
        );
      }

      // On mobile skip the redundant second high-res DEM re-bake to eliminate mid-flight frame hitches
      if (!isMobile && !isDisposed) {
        const demHero = await loadAwsTerrariumDem(12, HERO_RECT, () => isDisposed);
        if (demHero && !isDisposed) {
          await yieldToMainThread();
          await bakeEverestTerrainAsync(
            heroGeo,
            HERO_RECT,
            demHero.sampleMeters,
            () => isDisposed,
            isMobile,
            demOuter ? demOuter.sampleMeters : demHero.sampleMeters
          );
          await yieldToMainThread();
          await bakeHighPassDemNormalMapAsync(
            heroNorm.canvas,
            heroNorm.texture,
            HERO_RECT,
            demHero.sampleMeters,
            () => isDisposed,
            0.94
          );
        }
      } else if (demOuter && !isDisposed) {
        await yieldToMainThread();
        await bakeEverestTerrainAsync(
          heroGeo,
          HERO_RECT,
          demOuter.sampleMeters,
          () => isDisposed,
          true
        );
      }

      if (!isMobile && !isDisposed) {
        await streamEsriSatelliteIntoCanvas(
          heroSat.canvas,
          heroSat.texture,
          15,
          () => isDisposed,
          {
            centerX: -1.0,
            centerZ: -10.0,
            width: 84.0,
            depth: 156.0,
            wxMin: -43.0,
            wxMax: 41.0,
            wzMin: -88.0,
            wzMax: 68.0
          },
          HERO_RECT
        );
      }
    } catch (err) {
      console.warn('[everestWorld] Background satellite/DEM hydration notice:', err);
    }
  })();

  // --------------------------------------------------------------------------
  // 10C. 5-Layer Atmospheric 3D Environments, SSS 1989 Paper Airplane & Clouds
  // --------------------------------------------------------------------------
  const spindriftTex = createFeatheredSpindriftTex();
  const atmoLayers3D = buildFiveAtmosphericLayers3D({ glowTex, spindriftTex, isMobile });
  everestGroup.add(atmoLayers3D.root);

  // Hollywood IMAX Downward High-Energy Laser Shaft & Volumetric Cloud-Breach (Layer 5 Troposphere)
  const tropoCumulusTex = createTroposphereCumulusTex(isMobile ? 256 : 384);
  const tropoBillowTex = createTroposphereBillowTex();
  const downlinkFlareTex = createDownlinkAnamorphicTex();
  const downlinkLaserBeam = buildDownlinkHighEnergyBeam({
    glowTex,
    flareTex: downlinkFlareTex,
    isMobile
  });
  everestGroup.add(downlinkLaserBeam.group);

  const downlinkCloudBreach = buildDownlinkCloudBreachSystem({
    cumulusTex: tropoCumulusTex,
    billowTex: tropoBillowTex,
    glowTex,
    flareTex: downlinkFlareTex,
    isMobile
  });
  everestGroup.add(downlinkCloudBreach.root);

  const paperGroup = createOrigamiPaperAirplane();
  paperGroup.scale.setScalar(0.0001);
  everestGroup.add(paperGroup);
  const paperAlignDummy = new THREE.Object3D();
  let paperPoseInitialized = false;
  const prologueCloudCount = isMobile ? 16 : 44;
  const prologueCloudGroup = new THREE.Group();
  prologueCloudGroup.scale.setScalar(0.0001);
  everestGroup.add(prologueCloudGroup);

  const prologueClouds = [];
  for (let c = 0; c < prologueCloudCount; c++) {
    const cMat = new THREE.SpriteMaterial({
      map: spindriftTex,
      color: c % 3 === 0 ? 0xfff6eb : 0xf4f9ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false
    });
    const sp = new THREE.Sprite(cMat);
    const side = c % 2 === 0 ? -1 : 1;
    // Spread clouds across both foreground climb tunnel and upper sky vista
    const radialSpread = c < 14 ? (3.5 + hash2D(c, 1.8) * 14.0) : (9.0 + hash2D(c, 2.4) * 32.0);
    const baseX = side * radialSpread + (hash2D(c, 3.1) - 0.5) * 6.0;
    const baseY = 23.0 + hash2D(c, 4.2) * 52.0;
    const baseZ = -20.0 + hash2D(c, 7.6) * 105.0;
    sp.position.set(baseX, baseY, baseZ);
    const sz = 9.5 + hash2D(c, 9.3) * 18.0;
    sp.scale.set(sz * 2.0, sz * 0.78, 1.0);
    prologueCloudGroup.add(sp);
    prologueClouds.push({ sp, mat: cMat, baseX, baseY, baseZ, phase: c * 0.76 });
  }

  // Warm Himalayan Sun Corona Sprite visible in the sky during the Paper Airplane climb
  const prologueSunMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffecd2,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const prologueSunOrb = new THREE.Sprite(prologueSunMat);
  prologueSunOrb.scale.set(54.0, 54.0, 1.0);
  prologueCloudGroup.add(prologueSunOrb);

  // IMAX Volumetric Himalayan Blizzard Layer 1: Swirling Spindrift Snow-Mist Gusts
  const blizzardMistCount = isMobile ? 10 : 28;
  const blizzardMistGroup = new THREE.Group();
  blizzardMistGroup.scale.setScalar(0.0001);
  everestGroup.add(blizzardMistGroup);
  const blizzardMistPuffs = [];
  for (let m = 0; m < blizzardMistCount; m++) {
    const mMat = new THREE.SpriteMaterial({
      map: spindriftTex,
      color: m % 3 === 0 ? 0xf8fbff : 0xe2eefc,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(mMat);
    const sz = 4.5 + hash2D(m, 2.7) * 8.5;
    sp.scale.set(sz * 1.9, sz * 0.72, 1.0);
    blizzardMistGroup.add(sp);
    blizzardMistPuffs.push({
      sp,
      mat: mMat,
      ox: (hash2D(m, 1.4) - 0.5) * 34.0,
      oy: (hash2D(m, 4.1) - 0.5) * 18.0,
      oz: (hash2D(m, 7.3) - 0.5) * 28.0,
      speed: 7.5 + hash2D(m, 9.2) * 8.5,
      phase: m * 1.13,
      baseW: sz * 1.9,
      baseH: sz * 0.72
    });
  }

  // IMAX Volumetric Himalayan Blizzard Layer 2: Multi-Depth Tumbling Bokeh Snowflakes (ZERO straight lines!)
  const blizzardStreakCount = isMobile ? 110 : 460;
  const blizzardStreakGeo = new THREE.PlaneGeometry(0.24, 0.24);
  const blizzardStreakMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xf4faff,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const blizzardStreaksInst = new THREE.InstancedMesh(
    blizzardStreakGeo,
    blizzardStreakMat,
    blizzardStreakCount
  );
  blizzardStreaksInst.frustumCulled = false;
  blizzardStreaksInst.scale.setScalar(0.0001);
  everestGroup.add(blizzardStreaksInst);

  const blizzardSeeds = [];
  const blizzardDummy = new THREE.Object3D();
  for (let b = 0; b < blizzardStreakCount; b++) {
    const isNearBokeh = b % 9 === 0;
    blizzardSeeds.push({
      ox: (hash2D(b, 1.9) - 0.5) * 30.0,
      oy: (hash2D(b, 4.7) - 0.5) * 18.0,
      oz: (hash2D(b, 8.3) - 0.5) * 30.0,
      speed: (isNearBokeh ? 10.0 : 6.5) + hash2D(b, 3.1) * 9.5,
      swirlFreq: 1.4 + hash2D(b, 5.5) * 2.2,
      swirlAmp: 0.65 + hash2D(b, 2.8) * 1.4,
      phase: hash2D(b, 7.1) * Math.PI * 2.0,
      sc: isNearBokeh ? 1.55 + hash2D(b, 6.2) * 1.25 : 0.35 + hash2D(b, 9.4) * 0.72
    });
  }

  // Fine drifting Himalayan Snowflakes
  const profile = state && state.ultra ? QUALITY_PROFILES.ultra : QUALITY_PROFILES.high;
  const snowCount = Math.min(isMobile ? 110 : 380, (profile && profile.snowCount) || 340);
  const snowGeo = new THREE.PlaneGeometry(0.24, 0.24);
  const snowMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.72,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const snowInst = new THREE.InstancedMesh(snowGeo, snowMat, snowCount);
  snowInst.frustumCulled = false;
  everestGroup.add(snowInst);

  const snowSeeds = [];
  const snowDummy = new THREE.Object3D();
  const billboardHelper = new THREE.Object3D();
  const sharedSnowQuat = new THREE.Quaternion();
  for (let i = 0; i < snowCount; i++) {
    snowSeeds.push({
      x: (hash2D(i, 2.1) - 0.5) * 90.0,
      y: 12.0 + hash2D(i, 5.4) * 42.0,
      z: -135.0 + hash2D(i, 8.9) * 230.0,
      speed: 2.2 + hash2D(i, 4.3) * 3.0,
      sc: 0.45 + hash2D(i, 7.7) * 0.85
    });
  }

  // --------------------------------------------------------------------------
  // 10D. 5 GIANT STYLE-01 PURE CLEAR OPTICAL GLASS TITLES AT THE 5 ATMOSPHERE LAYERS
  // --------------------------------------------------------------------------
  const sunStarTex = createSunStarGlintTex();
  const glassTitlesGroup = new THREE.Group();
  everestGroup.add(glassTitlesGroup);

  const glassTitles = ATMO_LAYER_TITLE_SPECS.map((spec, idx) => {
    const gt = createGrazingClearGlassTitle({
      ...spec,
      width: 18.2,
      height: 5.70,
      sunStarTex,
      seedIdx: idx
    });
    glassTitlesGroup.add(gt.group);
    return gt;
  });

  function updateSnowParticles(t, opacity01, cameraPos, windUpdraft = 0.0) {
    const op = clamp01(opacity01);
    snowMat.opacity = op * 0.78;
    snowInst.scale.setScalar(op > 0.01 ? 1.0 : 0.0001);
    if (op <= 0.01) return;

    // Compute billboard orientation ONCE per frame instead of 100-400x lookAt() matrix inversions!
    if (cameraPos) {
      billboardHelper.position.set(0, 28, -20);
      billboardHelper.lookAt(cameraPos);
      sharedSnowQuat.copy(billboardHelper.quaternion);
    }

    const wUp = clamp01(windUpdraft);
    for (let i = 0; i < snowCount; i++) {
      const sd = snowSeeds[i];
      // Shift from gentle falling snow to upward-sweeping diagonal blizzard gusts during updraft!
      const vertSpeed = sd.speed * (1.0 - wUp * 2.45);
      const yCycle = (((sd.y - t * vertSpeed) % 42.0) + 42.0) % 42.0 + 12.0;
      const xDrift =
        (((sd.x + t * (1.2 + wUp * 14.0) + Math.sin(t * 1.4 + i) * 1.6 + 45.0) % 90.0) + 90.0) %
          90.0 -
        45.0;
      snowDummy.position.set(xDrift, yCycle, sd.z);
      if (cameraPos) snowDummy.quaternion.copy(sharedSnowQuat);
      snowDummy.scale.setScalar(sd.sc * (1.0 + wUp * 0.35));
      snowDummy.updateMatrix();
      snowInst.setMatrixAt(i, snowDummy.matrix);
    }
    snowInst.instanceMatrix.needsUpdate = true;
  }

  function syncTerrainOpacity(visVal) {
    const v = clamp01(visVal);
    uTerrOpacity.value = v;
    outerMesh.scale.setScalar(v > 0.008 ? 1.0 : 0.0001);
    heroMesh.scale.setScalar(v > 0.008 ? 1.0 : 0.0001);
    if (!outerMatBundle.isTsl) outerMatBundle.mat.opacity = v;
    if (!heroMatBundle.isTsl) heroMatBundle.mat.opacity = v;
  }

  function hideAllGlassTitles() {
    for (let i = 0; i < glassTitles.length; i++) {
      glassTitles[i].group.scale.setScalar(0.0001);
    }
  }

  // --------------------------------------------------------------------------
  // 10E. PUBLIC LIFECYCLE CONTROLLERS (100% API-COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function syncResponsiveScale(aspect) {
    // Portrait smartphones (aspect ~0.45) need tighter scale so wide words like ANATOMY &
    // ORGAN CLOUD 2.0 + layer subtitles stay 100% inside the viewport with crisp margins
    responsiveTitleScale =
      aspect < 0.95 ? Math.max(0.36, Math.min(0.92, aspect * 0.84)) : 1.0;
  }

  function updatePaperPrologue({ dt, t, prologueData, cameraPos }) {
    const safeDt = Math.min(0.05, Math.max(0.004, Number(dt) || 0.016));
    everestGroup.scale.setScalar(1.0);
    if (cameraPos) skyDome.mesh.position.copy(cameraPos);
    skyDome.mesh.scale.setScalar(1.0);

    syncTerrainOpacity(1.0);
    uHorizonColor.value.setRGB(0.68, 0.80, 0.93);
    atmoLayers3D.root.scale.setScalar(0.0001);
    downlinkLaserBeam.update(t, 0.0, 0.0);
    downlinkCloudBreach.update({ t, p: 0.0, cameraPos, cloudBreach: 0.0, deckVis: 0.0 });
    hideAllGlassTitles();

    uAtmoMode.value = 0.0;
    uSpaceBlend.value = 0.0;
    uSunsetStr.value = 1.0;
    uCobaltStr.value = 0.0;
    uAuroraEnv.value = 0.0;
    uDarkFactor.value = 0.0;

    // Smooth Aerodynamic Quaternion Slerp for the 1989 Origami Paper Airplane
    if (prologueData && prologueData.paperPos) {
      paperGroup.scale.setScalar(1.0);
      paperGroup.position.copy(prologueData.paperPos);
      paperAlignDummy.position.copy(prologueData.paperPos);
      if (prologueData.paperLook) {
        paperAlignDummy.lookAt(prologueData.paperLook);
      }
      paperAlignDummy.rotateX(prologueData.paperPitch || -0.04);
      paperAlignDummy.rotateZ(prologueData.paperRoll || 0.0);
      if (!paperPoseInitialized) {
        paperGroup.quaternion.copy(paperAlignDummy.quaternion);
        paperPoseInitialized = true;
      } else {
        paperGroup.quaternion.slerp(
          paperAlignDummy.quaternion,
          1.0 - Math.exp(-safeDt * 8.5)
        );
      }
    } else {
      paperGroup.scale.setScalar(0.0001);
      paperPoseInitialized = false;
    }

    const climbEnv = prologueData ? clamp01(0.35 + (prologueData.soarProgress || 0.0) * 0.65) : 0.4;
    const updraftPow = prologueData
      ? clamp01(Math.max(prologueData.blizzardIntensity || 0.0, (prologueData.soarProgress || 0.0) * 0.92))
      : 0.0;

    prologueCloudGroup.scale.setScalar(1.0);
    for (let c = 0; c < prologueClouds.length; c++) {
      const pc = prologueClouds[c];
      pc.sp.position.x = pc.baseX + Math.sin(t * 0.25 + pc.phase) * 3.5;
      pc.mat.opacity = clamp01(0.28 + climbEnv * 0.28);
    }

    // Drive 2-Layer IMAX Volumetric Himalayan Blizzard (Swirling Spindrift Mist + Tumbling Bokeh Flurries!)
    if (updraftPow > 0.04 && cameraPos) {
      const centerPos = prologueData.paperPos || cameraPos;

      // Layer 1: Soft wind-sheared snow-mist billows sweeping diagonally upward past the wings
      blizzardMistGroup.scale.setScalar(1.0);
      for (let m = 0; m < blizzardMistCount; m++) {
        const mp = blizzardMistPuffs[m];
        const tr = t * mp.speed * (0.45 + updraftPow * 0.85);
        const mx = (((mp.ox + tr * 0.85 + 17.0) % 34.0) + 34.0) % 34.0 - 17.0;
        const my = (((mp.oy + tr * 0.42 + Math.sin(t * 1.3 + mp.phase) * 1.6 + 9.0) % 18.0) + 18.0) % 18.0 - 9.0;
        const mz = (((mp.oz + tr * 0.35 + 14.0) % 28.0) + 28.0) % 28.0 - 14.0;
        mp.sp.position.set(centerPos.x + mx, centerPos.y + my, centerPos.z + mz);
        const envX = Math.sin(((mx + 17.0) / 34.0) * Math.PI);
        mp.mat.opacity = clamp01(updraftPow * envX * 0.24);
      }

      // Layer 2: Organic tumbling multi-depth snow flurries & soft foreground bokeh (zero fake speedlines!)
      blizzardStreaksInst.scale.setScalar(1.0);
      blizzardStreakMat.opacity = clamp01(0.32 + updraftPow * 0.56);
      billboardHelper.position.copy(centerPos);
      billboardHelper.lookAt(cameraPos);
      sharedSnowQuat.copy(billboardHelper.quaternion);
      for (let b = 0; b < blizzardStreakCount; b++) {
        const bs = blizzardSeeds[b];
        const travel = t * bs.speed * (0.48 + updraftPow * 0.85);
        const swirl = Math.sin(t * bs.swirlFreq + bs.phase) * bs.swirlAmp;
        const rx = (((bs.ox + travel * 0.88 + swirl + 15.0) % 30.0) + 30.0) % 30.0 - 15.0;
        const ry = (((bs.oy + travel * 0.46 + Math.cos(t * bs.swirlFreq + bs.phase) * 0.9 + 9.0) % 18.0) + 18.0) % 18.0 - 9.0;
        const rz = (((bs.oz + travel * 0.38 + 15.0) % 30.0) + 30.0) % 30.0 - 15.0;

        blizzardDummy.position.set(centerPos.x + rx, centerPos.y + ry, centerPos.z + rz);
        blizzardDummy.quaternion.copy(sharedSnowQuat);
        blizzardDummy.rotateZ(t * 2.2 + bs.phase);
        blizzardDummy.scale.set(bs.sc * (1.0 + updraftPow * 0.28), bs.sc * (0.85 + updraftPow * 0.25), 1.0);
        blizzardDummy.updateMatrix();
        blizzardStreaksInst.setMatrixAt(b, blizzardDummy.matrix);
      }
      blizzardStreaksInst.instanceMatrix.needsUpdate = true;
    } else {
      blizzardMistGroup.scale.setScalar(0.0001);
      blizzardStreaksInst.scale.setScalar(0.0001);
      blizzardStreakMat.opacity = 0.0;
    }

    if (cameraPos) {
      prologueSunOrb.position.set(
        cameraPos.x + MASTER_SUN_VEC.x * 165.0,
        cameraPos.y + MASTER_SUN_VEC.y * 165.0 + 18.0,
        cameraPos.z + MASTER_SUN_VEC.z * 165.0 - 80.0
      );
      prologueSunMat.opacity = 0.58 * climbEnv;
    }

    updateSnowParticles(t, 0.92, cameraPos, updraftPow);
  }

  function updateOrbitalReveal({ t, cameraPos, reveal01 }) {
    const rev = clamp01(reveal01);
    everestGroup.scale.setScalar(1.0);
    if (cameraPos) skyDome.mesh.position.copy(cameraPos);
    paperGroup.scale.setScalar(0.0001);
    paperPoseInitialized = false;
    prologueCloudGroup.scale.setScalar(0.0001);
    blizzardMistGroup.scale.setScalar(0.0001);
    blizzardStreaksInst.scale.setScalar(0.0001);
    blizzardStreakMat.opacity = 0.0;
    atmoLayers3D.root.scale.setScalar(0.0001);
    downlinkLaserBeam.update(t, 0.0, 0.0);
    downlinkCloudBreach.update({ t, p: 0.0, cameraPos, cloudBreach: 0.0, deckVis: 0.0 });
    hideAllGlassTitles();

    const camY = cameraPos ? cameraPos.y : 20.0;
    const groundTerrVis = rev * (1.0 - clamp01((camY - 62.0) / 26.0));
    syncTerrainOpacity(groundTerrVis);
    uHorizonColor.value.setRGB(0.56, 0.72, 0.88);

    // Transition sky cleanly AFTER punching above the volumetric cloud deck (y = 56..92):
    // Alpine daylight blue -> deep cobalt stratosphere -> pitch-black NASA space vacuum!
    const spaceMix = clamp01((camY - 56.0) / 36.0);
    skyDome.mesh.scale.setScalar(1.0);
    uAtmoMode.value = 0.0;
    uSpaceBlend.value = spaceMix;
    uSunsetStr.value = 0.78;
    uCobaltStr.value = 0.24;
    uAuroraEnv.value = 0.0;
    uDarkFactor.value = 0.06;

    updateSnowParticles(t, (1.0 - spaceMix) * 0.52, cameraPos);
  }

  function updateCinema({
    t,
    p,
    cameraPos,
    dronePos,
    sunsetStr = 0.0,
    cobaltStr = 0.0,
    auroraEnv = 0.0,
    darkFactor = 0.0,
    thermoAurora = null,
    mesospherePlasma = null,
    stratoOzone = null,
    tropoCloud = null,
    tropoCloudBreach = null,
    tropoCloudShock = null
  }) {
    const pC = clamp01(p);
    const thEnv =
      thermoAurora !== null
        ? clamp01(thermoAurora)
        : smoother01((pC - 0.115) / 0.055) * (1.0 - smoother01((pC - 0.275) / 0.065));
    const msEnv =
      mesospherePlasma !== null
        ? clamp01(mesospherePlasma)
        : smoother01((pC - 0.265) / 0.045) * (1.0 - smoother01((pC - 0.415) / 0.055));
    const stEnv =
      stratoOzone !== null
        ? clamp01(stratoOzone)
        : smoother01((pC - 0.405) / 0.050) * (1.0 - smoother01((pC - 0.560) / 0.055));
    const trEnv =
      tropoCloud !== null
        ? clamp01(tropoCloud)
        : smoother01((pC - 0.535) / 0.055) * (1.0 - smoother01((pC - 0.695) / 0.045));
    const trBreach =
      tropoCloudBreach !== null
        ? clamp01(tropoCloudBreach)
        : smoother01((pC - 0.515) / 0.135);
    const trShock =
      tropoCloudShock !== null
        ? clamp01(tropoCloudShock)
        : smoother01((pC - 0.555) / 0.045) * (1.0 - smoother01((pC - 0.625) / 0.055));

    // Mount Everest real terrain rises beneath the beam in Layer 4 Stratosphere & Layer 5 Troposphere
    // and dissolves smoothly via TSL Radial Aerial-Perspective Fade (ZERO horizon cut!)
    const everestBelowIn = smoother01((pC - 0.36) / 0.11);
    const everestBelowOut = 1.0 - smoother01((pC - 0.56) / 0.09);
    const terrVis = everestBelowIn * everestBelowOut;
    syncTerrainOpacity(terrVis);

    // Match terrain horizon haze color 1:1 to current Atmospheric Layer Sky!
    const hR = 0.055 * (1.0 - stEnv) + 0.22 * stEnv + 0.24 * trEnv;
    const hG = 0.095 * (1.0 - stEnv) + 0.45 * stEnv + 0.23 * trEnv;
    const hB = 0.240 * (1.0 - stEnv) + 0.78 * stEnv + 0.10 * trEnv;
    uHorizonColor.value.setRGB(
      hR * (1.0 - darkFactor * 0.85),
      hG * (1.0 - darkFactor * 0.82),
      hB * (1.0 - darkFactor * 0.74)
    );

    uAtmoMode.value = 1.0;
    uSpaceBlend.value = 0.0;
    uSunsetStr.value = sunsetStr;
    uCobaltStr.value = cobaltStr;
    uAuroraEnv.value = auroraEnv;
    uDarkFactor.value = darkFactor;
    uThermoSky.value = smoother01((pC - 0.12) / 0.08);
    uMesoSky.value = smoother01((pC - 0.26) / 0.07);
    uStratoSky.value = smoother01((pC - 0.40) / 0.07);
    uTropoSky.value = smoother01((pC - 0.54) / 0.07);

    if (!skyDome.isTsl) {
      const brightAtmo = Math.max(stEnv * 0.65, trEnv * 0.90) * (1.0 - darkFactor);
      skyDome.mat.color.setRGB(
        0.015 + brightAtmo * 0.28 + msEnv * 0.08,
        0.032 + brightAtmo * 0.48 + thEnv * 0.10,
        0.082 + brightAtmo * 0.66 + stEnv * 0.18
      );
    }

    atmoLayers3D.update({
      t,
      p: pC,
      thermoAurora: thEnv,
      mesospherePlasma: msEnv,
      stratoOzone: stEnv,
      tropoCloud: trEnv,
      darkFactor
    });

    // High-Energy Data Center Downlink Laser Shaft (active through all 5 layers until Diamond Impact!)
    const downlinkBeamPow =
      smoother01((pC + 0.02) / 0.05) * (1.0 - smoother01((pC - 0.688) / 0.032));
    downlinkLaserBeam.update(t, downlinkBeamPow, Math.max(msEnv * 0.55, trShock * 0.95));

    // Hollywood Volumetric Cloud-Breach Deck in Layer 5 Troposphere (opens early so PROGRAM pops cleanly!)
    const tropoDeckVis =
      smoother01((pC - 0.485) / 0.065) * (1.0 - smoother01((pC - 0.645) / 0.045));
    downlinkCloudBreach.update({
      t,
      p: pC,
      cameraPos,
      cloudBreach: trBreach,
      deckVis: tropoDeckVis
    });

    for (let i = 0; i < glassTitles.length; i++) {
      glassTitles[i].update({
        t,
        p: pC,
        cameraPos,
        dronePos,
        responsiveScale: responsiveTitleScale
      });
    }

    updateSnowParticles(t, trEnv * 0.85 * (1.0 - darkFactor * 0.75), cameraPos);
  }

  function dispose() {
    isDisposed = true;
    try {
      outerGeo.dispose();
      heroGeo.dispose();
      outerMatBundle.mat.dispose();
      heroMatBundle.mat.dispose();
      outerSat.texture.dispose();
      outerNorm.texture.dispose();
      heroSat.texture.dispose();
      heroNorm.texture.dispose();
      microDetailTex.dispose();
      spindriftTex.dispose();
      sunStarTex.dispose();
      tropoCumulusTex.dispose();
      tropoBillowTex.dispose();
      downlinkFlareTex.dispose();
      downlinkCloudBreach.dispose();
      downlinkLaserBeam.group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
      snowGeo.dispose();
      snowMat.dispose();
      blizzardStreakGeo.dispose();
      blizzardStreakMat.dispose();
      blizzardMistPuffs.forEach((mp) => mp.mat.dispose());
      atmoLayers3D.dispose();
      glassTitles.forEach((gt) => gt.dispose());
      prologueClouds.forEach((pc) => pc.mat.dispose());
      prologueSunMat.dispose();
      skyDome.mesh.geometry.dispose();
      skyDome.mat.dispose();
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
