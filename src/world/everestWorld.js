/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/everestWorld.js (Module 7 of 10 — 100% Full Complete)
 * Build   : BUILD 20:08 (?v=20261229-0915 — Restored Real Everest AWS DEM +
 *           Esri Satellite Imagery, Curved Horizon Fade & Zero-GC Frame Pacing)
 * Features: 1. Real Mount Everest (27.9881°N, 86.9250°E) AWS Terrarium DEM +
 *              Esri World Imagery Satellite Orthophoto (Off-Main-Thread decode)
 *              with Crisp 512px Geological Granite/Snow Bump Fallback
 *           3. Continuous TSL Atmospheric Sky Dome (Alpine -> LEO -> Aurora ->
 *              Mesosphere -> Troposphere -> Sanctuary Indigo, ZERO horizon seam)
 *           4. 5 Clear-Glass 3D Spatial Layer Titles aligned along the 29.25°
 *              Grazing Descent Beam with Portrait Mobile Auto-Scaling
 *           5. Layer-Specific 3D Phenomena: Exosphere Stars, Thermosphere TSL
 *              Aurora Ribbons, Mesosphere Plasma Embers, Stratosphere Ozone Band
 *           6. Hard Sci-Fi Altitude-Masked TSL HDR Downlink Laser (Dual Fresnel
 *              Core/Halo RGB > 6.0, 3D Plasma Noise, Upper-Atmosphere Entry
 *              Glow Billboard & Dynamic 50Hz Troposphere Cloud-Impact PointLight)
 *           7. Troposphere 5-Layer Volumetric Cloud-Breach Tunnel (Deep Storm
 *              Blue Cold Realism contrast so "PROGRAM" remains 100% legible!)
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
  smoothstep,
  clamp,
  pow,
  exp,
  max,
  length
} from 'three/tsl';

// ============================================================================
// 1. EXACT 3D SPATIAL ANCHORS (LOCKED 1:1 WITH cameraDirector & spaceDataCenter)
// ============================================================================
const GRAZING_START = new THREE.Vector3(16.9, 161.2, 114.0);
const GRAZING_END = new THREE.Vector3(0.0, 14.2, -148.0);
const GRAZING_DIR = new THREE.Vector3().subVectors(GRAZING_END, GRAZING_START).normalize();
const GRAZING_BACK = GRAZING_DIR.clone().negate();

const OGS_PEAK_ANCHOR = new THREE.Vector3(0.0, 14.5, 122.0);
const USER_HUB_ANCHOR = new THREE.Vector3(-42.0, 5.5, 166.0);
const UNIFIED_SUN_DIR = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

// 5 Atmospheric Layer Spatial Title Specs (Exact match with cameraDirector.js)
const LAYER_TITLE_SPECS = Object.freeze([
  {
    id: 'exosphere',
    sCenter: 0.315,
    pCenter: 0.070,
    title: 'ORGAN CLOUD 2.0',
    sub: 'LAYER 01 • EXOSPHERE (500 KM) • RAJAVITHI COE 1989 → 2027',
    accentCss: '#7dd3fc'
  },
  {
    id: 'thermosphere',
    sCenter: 0.460,
    pCenter: 0.205,
    title: 'WEBSITE',
    sub: 'LAYER 02 • THERMOSPHERE (240 KM) • AURORA & OBSERVATORY',
    accentCss: '#34d399'
  },
  {
    id: 'mesosphere',
    sCenter: 0.605,
    pCenter: 0.340,
    title: 'ANATOMY',
    sub: 'LAYER 03 • MESOSPHERE (72 KM) • 3D EIGHT-ORGAN EXPLORER',
    accentCss: '#fbbf24'
  },
  {
    id: 'stratosphere',
    sCenter: 0.750,
    pCenter: 0.475,
    title: 'AI SKILL LAB',
    sub: 'LAYER 04 • STRATOSPHERE (28 KM) • OZONE & SMART ACADEMY',
    accentCss: '#60a5fa'
  },
  {
    id: 'troposphere',
    sCenter: 0.885,
    pCenter: 0.600,
    title: 'PROGRAM',
    sub: 'LAYER 05 • TROPOSPHERE (8.8 KM) • CLOUD DECK → GIFT OF LIFE',
    accentCss: '#bae6fd'
  }
]);

// WGSL-Safe Descending Smoothstep (strictly enforces edge0 < edge1)
const tslRevSmoothEverest = (lo, hi, x) => float(1.0).sub(smoothstep(lo, hi, x));

// ============================================================================
// 2. DETERMINISTIC NOISE, MATH & TRAJECTORY HELPERS
// ============================================================================
function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
}

function smoother01(v) {
  const c = clamp01(v);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
}

function evalGrazingPoint(sIn, outVec = new THREE.Vector3()) {
  const s = clamp01(sIn);
  return outVec.lerpVectors(GRAZING_START, GRAZING_END, s);
}

function hash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function noise2D(x, y) {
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

function fbm2D(xIn, yIn, octaves = 5) {
  let x = xIn;
  let y = yIn;
  let val = 0.0;
  let amp = 0.52;
  for (let i = 0; i < octaves; i++) {
    val += noise2D(x, y) * amp;
    const nx = x * 1.94 - y * 0.68 + 3.7;
    const ny = x * 0.68 + y * 1.94 + 5.9;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return val;
}

function ridgedFbm2D(xIn, yIn, octaves = 5) {
  let x = xIn;
  let y = yIn;
  let val = 0.0;
  let amp = 0.54;
  let weight = 1.0;
  for (let i = 0; i < octaves; i++) {
    let n = 1.0 - Math.abs(noise2D(x, y) * 2.0 - 1.0);
    n = n * n * weight;
    weight = clamp01(n * 1.65);
    val += n * amp;
    const nx = x * 2.02 - y * 0.54 + 4.1;
    const ny = x * 0.54 + y * 2.02 + 7.3;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return val;
}

function tileableNoise2D(u, v, period, seed = 0.0) {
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

function yieldNextFrameEverest() {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

function latLonToTileCoord(latDeg, lonDeg, zoom) {
  const n = Math.pow(2, zoom);
  const latRad = (latDeg * Math.PI) / 180.0;
  const x = Math.floor(((lonDeg + 180.0) / 360.0) * n);
  const y = Math.floor(
    ((1.0 - Math.log(Math.tan(latRad) + 1.0 / Math.cos(latRad)) / Math.PI) / 2.0) * n
  );
  return { x, y };
}

async function fetchCorsTileImage(url) {
  try {
    const res = await fetch(url, { mode: 'cors', cache: 'force-cache' });
    if (!res.ok) return null;
    const blob = await res.blob();
    if (typeof createImageBitmap === 'function') {
      return await createImageBitmap(blob);
    }
    return await new Promise((resolve) => {
      const objUrl = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objUrl);
        resolve(img);
      };
      img.onerror = () => {
        URL.revokeObjectURL(objUrl);
        resolve(null);
      };
      img.src = objUrl;
    });
  } catch (_) {
    return null;
  }
}

// ============================================================================
// 3. PROCEDURAL TEXTURES (ANAMORPHIC FLARE, CUMULUS DECK, BILLOWS, ALPINE ROCK)
// ============================================================================
// 3. PROCEDURAL TEXTURES (ANAMORPHIC FLARE, CUMULUS DECK, BILLOWS, SNOW STREAK)
// ============================================================================
function createAnamorphicFlareTexEverest() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 64);

  const hg = ctx.createLinearGradient(0, 32, 256, 32);
  hg.addColorStop(0.00, 'rgba(125,211,252,0.0)');
  hg.addColorStop(0.24, 'rgba(125,211,252,0.34)');
  hg.addColorStop(0.46, 'rgba(224,248,255,0.92)');
  hg.addColorStop(0.50, 'rgba(255,255,255,1.0)');
  hg.addColorStop(0.54, 'rgba(224,248,255,0.92)');
  hg.addColorStop(0.76, 'rgba(125,211,252,0.34)');
  hg.addColorStop(1.00, 'rgba(125,211,252,0.0)');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.ellipse(128, 32, 124, 5.2, 0, 0, Math.PI * 2);
  ctx.fill();

  const cg = ctx.createRadialGradient(128, 32, 1, 128, 32, 24);
  cg.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  cg.addColorStop(0.45, 'rgba(186,230,253,0.45)');
  cg.addColorStop(1.0, 'rgba(56,189,248,0.0)');
  ctx.fillStyle = cg;
  ctx.fillRect(0, 0, 256, 64);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createVolumetricCloudDeckTex(size = 384) {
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

      const f1 = tileableNoise2D(u, v, 5, 1.0);
      const f2 = tileableNoise2D(u, v, 11, 2.0);
      const f3 = tileableNoise2D(u, v, 23, 3.0);
      const f4 = tileableNoise2D(u, v, 47, 4.0);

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
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createCloudBillowTex() {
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
      const n1 = fbm2D(nx * 2.8 + 4.1, ny * 2.8 - 2.3, 4);
      const n2 = noise2D(nx * 7.5 - 1.4, ny * 7.5 + 3.2);
      const puff = clamp01(radial * radial * (0.42 + n1 * 0.95 + n2 * 0.25) * 1.35);
      // Cool storm-slate cumulus highlights so white PROGRAM text stays crisp!
      const shade = 158 + Math.round((0.5 - ny * 0.42 + n1 * 0.22) * 58);
      const idx = (y * s + x) * 4;
      d[idx] = Math.min(220, shade);
      d[idx + 1] = Math.min(232, shade + 12);
      d[idx + 2] = Math.min(248, shade + 28);
      d[idx + 3] = Math.round(Math.pow(puff, 1.15) * 205);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSnowDetailTex() {
  const s = 512;
  const albCv = document.createElement('canvas');
  albCv.width = s;
  albCv.height = s;
  const albCtx = albCv.getContext('2d');
  const albImg = albCtx.createImageData(s, s);
  const ad = albImg.data;

  const bumpCv = document.createElement('canvas');
  bumpCv.width = s;
  bumpCv.height = s;
  const bumpCtx = bumpCv.getContext('2d');
  const bumpImg = bumpCtx.createImageData(s, s);
  const bd = bumpImg.data;

  for (let y = 0; y < s; y++) {
    const v = y / s;
    for (let x = 0; x < s; x++) {
      const u = x / s;
      // Sharp striated Himalayan rock & wind-scoured sastrugi snow relief
      const n1 = tileableNoise2D(u, v, 8, 2.1);
      const n2 = tileableNoise2D(u * 1.4, v * 0.7, 20, 5.4);
      const n3 = tileableNoise2D(u, v, 44, 8.9);
      const n4 = tileableNoise2D(u, v, 88, 12.3);
      const ridge = 1.0 - Math.abs(n2 * 2.0 - 1.0);
      const strata = ridge * ridge * 0.45 + n1 * 0.28 + n3 * 0.17 + n4 * 0.10;
      const shade = 196 + Math.round((strata - 0.45) * 98);
      const bVal = Math.max(0, Math.min(255, Math.round(strata * 255)));

      const idx = (y * s + x) * 4;
      ad[idx] = Math.max(142, Math.min(255, shade));
      ad[idx + 1] = Math.max(150, Math.min(255, shade + 5));
      ad[idx + 2] = Math.max(166, Math.min(255, shade + 12));
      ad[idx + 3] = 255;

      bd[idx] = bVal;
      bd[idx + 1] = bVal;
      bd[idx + 2] = bVal;
      bd[idx + 3] = 255;
    }
  }
  albCtx.putImageData(albImg, 0, 0);
  bumpCtx.putImageData(bumpImg, 0, 0);

  const mapTex = new THREE.CanvasTexture(albCv);
  mapTex.colorSpace = THREE.SRGBColorSpace;
  mapTex.wrapS = THREE.RepeatWrapping;
  mapTex.wrapT = THREE.RepeatWrapping;
  mapTex.repeat.set(22, 22);
  mapTex.anisotropy = 8;
  mapTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(bumpCv);
  bumpTex.colorSpace = THREE.NoColorSpace;
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(22, 22);
  bumpTex.anisotropy = 8;
  bumpTex.needsUpdate = true;

  return { mapTex, bumpTex };
}

// ============================================================================
// 4. SCULPTED MOUNT EVEREST (AWS TERRARIUM DEM + ESRI WORLD IMAGERY SATELLITE)
// ============================================================================
function sampleEverestHeight(wx, wz) {
  // Primary dramatic Himalayan pyramid summit ridge centered ahead of the 1989 Paper Airplane
  const dxPeak = wx - 1.5;
  const dzPeak = wz - 28.0;
  const mainPeakDist = Math.hypot(dxPeak * 0.92, dzPeak * 0.85);
  const mainPyramid = Math.exp(-Math.pow(mainPeakDist / 56.0, 1.55)) * 25.5;

  // Sharp East/West Khumbu-Nuptse flanking ridges towering on both sides of the flight valley
  const dxWest = wx + 58.0;
  const dzWest = wz - 18.0;
  const westRidge = Math.exp(-Math.pow(Math.hypot(dxWest * 0.80, dzWest * 0.62) / 54.0, 1.55)) * 29.0;

  const dxEast = wx - 60.0;
  const dzEast = wz - 12.0;
  const eastRidge = Math.exp(-Math.pow(Math.hypot(dxEast * 0.80, dzEast * 0.60) / 58.0, 1.55)) * 30.5;

  // Rear Lhotse backdrop range visible behind Everest summit
  const dxBack = wx + 18.0;
  const dzBack = wz + 58.0;
  const backRange = Math.exp(-Math.pow(Math.hypot(dxBack * 0.58, dzBack * 0.78) / 76.0, 1.5)) * 19.5;

  // OGS Observatory Saddle Mountain centered at (0, 14.5, 122)
  const dxOgs = wx - OGS_PEAK_ANCHOR.x;
  const dzOgs = wz - OGS_PEAK_ANCHOR.z;
  const dOgs = Math.hypot(dxOgs, dzOgs);
  const ogsMount = Math.exp(-Math.pow(dOgs / 54.0, 1.85)) * 16.2;

  // User Hospital Fiber Hub spur at (-42, 5.5, 166)
  const dxHub = wx - USER_HUB_ANCHOR.x;
  const dzHub = wz - USER_HUB_ANCHOR.z;
  const dHub = Math.hypot(dxHub, dzHub);
  const hubSpur = Math.exp(-Math.pow(dHub / 36.0, 1.8)) * 7.2;

  // Multi-octave sharp ridged alpine crags & glacial gullies
  const ridgeDetail = ridgedFbm2D(wx * 0.017 + 4.3, wz * 0.017 - 2.9, 5) * 15.2;
  const microCrag = fbm2D(wx * 0.055 - 1.2, wz * 0.055 + 3.4, 3) * 3.4;

  // Smooth planetary curvature drop-off toward outer perimeter (ZERO hard rectangular horizon cut!)
  const sanctuaryFade = 1.0 - smoother01((-56.0 - wz) / 68.0);
  const radialDist = Math.hypot(wx * 0.92, wz - 62.0);
  const outerEdgeFade = 1.0 - smoother01((radialDist - 172.0) / 86.0);
  const horizonDrop = smoother01((radialDist - 155.0) / 96.0) * 52.0;

  let h =
    (-4.5 + mainPyramid + westRidge + eastRidge + backRange + ogsMount + hubSpur + ridgeDetail + microCrag) *
      sanctuaryFade *
      outerEdgeFade -
    (1.0 - sanctuaryFade) * 36.0 -
    horizonDrop;

  // Scenic Himalayan valley pass beneath the 1989 Paper Airplane path (glides cleanly above ridges)
  const inValleyZ =
    smoother01((wz - -26.0) / 18.0) * (1.0 - smoother01((wz - 86.0) / 22.0));
  const valleyCross = Math.exp(-Math.pow(wx / 24.0, 2.0)) * inValleyZ;
  if (valleyCross > 0.001 && h > 16.5) {
    h = h * (1.0 - valleyCross * 0.52) + 16.5 * (valleyCross * 0.52);
  }

  // Cradle a clean flattened snow shelf right under the OGS Observatory & AO/PAT Lab (0, 14.5, 122)
  const ogsFlat = 1.0 - smoother01((dOgs - 14.5) / 14.0);
  if (ogsFlat > 0.001) {
    h = h * (1.0 - ogsFlat) + (OGS_PEAK_ANCHOR.y - 0.12) * ogsFlat;
  }

  // Gently seat the User Hospital Fiber Hub spur at (-42, 5.5, 166)
  const hubFlat = 1.0 - smoother01((dHub - 7.5) / 11.0);
  if (hubFlat > 0.001) {
    h = h * (1.0 - hubFlat) + (USER_HUB_ANCHOR.y - 0.10) * hubFlat;
  }

  return h;
}

function createEverestMassif(isMobile = false) {
  const segX = isMobile ? 160 : 232;
  const segZ = isMobile ? 160 : 232;
  const width = 520.0;
  const depth = 460.0;
  const centerZ = 62.0;

  const geo = new THREE.PlaneGeometry(width, depth, segX, segZ);
  geo.rotateX(-Math.PI * 0.5);

  const pos = geo.attributes.position;
  const uvAttr = geo.attributes.uv;
  const count = pos.count;
  const heights = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const wx = pos.getX(i);
    const wz = pos.getZ(i) + centerZ;
    const wy = sampleEverestHeight(wx, wz);
    pos.setXYZ(i, wx, wy, wz);
    heights[i] = wy;
  }
  geo.computeVertexNormals();

  // Compute sharp geological alpine granite & snow slope vertex colors (instant Frame-0 beauty)
  const norm = geo.attributes.normal;
  const colors = new Float32Array(count * 3);
  const cRockDark = new THREE.Color(0x131d2c);
  const cRockSlate = new THREE.Color(0x32455c);
  const cIceBlue = new THREE.Color(0xb2d2ee);
  const cSnowPure = new THREE.Color(0xf8fbff);
  const cTmp = new THREE.Color();
  const cSnowTmp = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const wx = pos.getX(i);
    const wy = heights[i];
    const wz = pos.getZ(i);
    const ny = clamp01(norm.getY(i));
    const nPatch = noise2D(wx * 0.065 + 7.1, wz * 0.065 - 3.2);

    const snowSlope = smoother01((ny - 0.62) / 0.20);
    const altSnow = smoother01((wy - 6.0) / 14.0);
    const snowMask = clamp01(snowSlope * 0.72 + altSnow * 0.34 + (nPatch - 0.5) * 0.24);

    const rockCol = cTmp.copy(cRockDark).lerp(cRockSlate, clamp01(nPatch * 0.90));
    const snowCol = cSnowTmp.copy(cIceBlue).lerp(cSnowPure, clamp01(0.42 + altSnow * 0.58));
    rockCol.lerp(snowCol, snowMask);

    colors[i * 3 + 0] = rockCol.r;
    colors[i * 3 + 1] = rockCol.g;
    colors[i * 3 + 2] = rockCol.b;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const detailPack = createSnowDetailTex();

  // Neutral 2x2 placeholder satellite texture so TSL can hot-swap Esri World Imagery
  // via uniform crossfade with ZERO mid-flight shader recompile!
  const phCv = document.createElement('canvas');
  phCv.width = 4;
  phCv.height = 4;
  const phCtx = phCv.getContext('2d');
  phCtx.fillStyle = '#c8d6e6';
  phCtx.fillRect(0, 0, 4, 4);
  const placeholderSatTex = new THREE.CanvasTexture(phCv);
  placeholderSatTex.colorSpace = THREE.SRGBColorSpace;
  placeholderSatTex.needsUpdate = true;

  const uSatBlend = uniform(0.0);
  const uHazeCol = uniform(new THREE.Color(0xcbdced));
  const uHazeStrength = uniform(0.68);
  let satTexNode = null;
  let mat;
  let isTslTerrain = false;

  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = vec3(UNIFIED_SUN_DIR.x, UNIFIED_SUN_DIR.y, UNIFIED_SUN_DIR.z);
    const H = normalize(L.add(V));

    // Dual-scale high-frequency Himalayan rock strata & sastrugi snow detail (stays razor-sharp at 10m!)
    const microA = texture(detailPack.mapTex, pUv.mul(28.0)).rgb;
    const microB = texture(detailPack.bumpTex, pUv.mul(74.0)).r;
    const strataVal = clamp(microA.r.mul(0.55).add(microB.mul(0.45)), 0.0, 1.0);

    // Steep cliff exposure: dark Himalayan granite slices through snow on steep walls (ny < 0.72)
    const slopeSnow = smoothstep(0.54, 0.80, N.y.add(strataVal.sub(0.5).mul(0.22)));
    const elevSnow = smoothstep(2.0, 20.0, positionWorld.y);
    const snowCover = clamp(slopeSnow.mul(0.76).add(elevSnow.mul(0.30)), 0.0, 1.0);

    const procGranite = mix(vec3(0.09, 0.13, 0.20), vec3(0.26, 0.34, 0.44), strataVal);
    const procSnow = mix(vec3(0.70, 0.82, 0.94), vec3(0.96, 0.98, 1.0), strataVal.mul(0.65).add(0.35));
    const procAlbedo = mix(procGranite, procSnow, snowCover);

    // Real Esri World Imagery orthophoto blended seamlessly with tiled micro-relief!
    satTexNode = texture(placeholderSatTex, pUv);
    const satEnhanced = clamp(
      satTexNode.rgb.mul(float(0.84).add(strataVal.mul(0.32))),
      vec3(0.0),
      vec3(1.0)
    );
    // Keep crisp steep granite cliff contrast even when Esri satellite photo is active
    const satWithCliffs = mix(procGranite.mul(0.85).add(satEnhanced.mul(0.25)), satEnhanced, smoothstep(0.48, 0.74, N.y));
    const baseAlbedo = mix(procAlbedo, satWithCliffs, uSatBlend);

    // Physical IMAX Alpine Lighting: warm directional sunlight + deep glacial-blue shadow crevices
    const ndl = dot(N, L);
    const microNdl = clamp(ndl.add(strataVal.sub(0.5).mul(0.26)), -1.0, 1.0);
    const directSun = smoothstep(-0.08, 0.85, microNdl);
    const warmSunLight = vec3(1.06, 0.98, 0.90).mul(directSun.mul(0.96));
    const glacialAmbient = mix(vec3(0.16, 0.28, 0.46), vec3(0.46, 0.62, 0.80), clamp(N.y.mul(0.5).add(0.5), 0.0, 1.0)).mul(0.58);

    // Subtle crisp ice-crystal specular glint on sunlit snow faces
    const ndh = max(float(0.0001), dot(N, H));
    const snowGlint = pow(ndh, float(38.0)).mul(snowCover).mul(directSun).mul(0.22);

    const litCol = baseAlbedo.mul(warmSunLight.add(glacialAmbient)).add(vec3(0.95, 0.98, 1.0).mul(snowGlint));

    // Distance-based Himalayan Aerial Perspective (gives massive IMAX mountain scale & hides outer edge!)
    const camDist = length(cameraPosition.sub(positionWorld));
    const aerialHaze = smoothstep(55.0, 310.0, camDist).mul(uHazeStrength);
    const valleyMist = tslRevSmoothEverest(-8.0, 12.0, positionWorld.y).mul(0.36).mul(uHazeStrength);
    const finalCol = mix(litCol, uHazeCol, clamp(aerialHaze.add(valleyMist), 0.0, 0.88));

    mat = new THREE.MeshBasicNodeMaterial({ fog: false });
    mat.colorNode = clamp(finalCol, vec3(0.0), vec3(0.96));
    isTslTerrain = true;
  } catch (_) {
    mat = new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: detailPack.mapTex,
      bumpMap: detailPack.bumpTex,
      bumpScale: 0.78,
      roughness: 0.80,
      metalness: 0.04,
      flatShading: false
    });
  }

  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = !isMobile;
  mesh.castShadow = false;

  let satMapTex = null;
  let satBumpTex = null;
  let disposedFlag = false;

  // Async Real Mount Everest (27.9881°N, 86.9250°E) AWS Terrarium DEM + Esri World Imagery Hydration
  // Decoded off-main-thread via createImageBitmap & hot-swapped via TSL uniform (ZERO shader recompile!)
  const readyPromise = (async () => {
    try {
      const zDem = 12;
      const centerTile = latLonToTileCoord(27.9881, 86.9250, zDem);
      const gridOffsets = [-1, 0, 1];

      const satJobs = [];
      const demJobs = [];
      for (let dy = 0; dy < 3; dy++) {
        for (let dx = 0; dx < 3; dx++) {
          const tx = centerTile.x + gridOffsets[dx];
          const ty = centerTile.y + gridOffsets[dy];
          satJobs.push(
            fetchCorsTileImage(
              `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zDem}/${ty}/${tx}`
            )
          );
          demJobs.push(
            fetchCorsTileImage(
              `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${zDem}/${tx}/${ty}.png`
            )
          );
        }
      }

      const [satTiles, demTiles] = await Promise.all([
        Promise.all(satJobs),
        Promise.all(demJobs)
      ]);
      if (disposedFlag) return;

      const loadedSatCount = satTiles.filter(Boolean).length;
      const loadedDemCount = demTiles.filter(Boolean).length;

      // 1. Apply Real Esri World Imagery Satellite Orthophoto (768x768 crisp mosaic)
      if (loadedSatCount >= 7) {
        await yieldNextFrameEverest();
        if (disposedFlag) return;

        const mosaicSize = 768;
        const satCv = document.createElement('canvas');
        satCv.width = mosaicSize;
        satCv.height = mosaicSize;
        const satCtx = satCv.getContext('2d');
        satCtx.fillStyle = '#334155';
        satCtx.fillRect(0, 0, mosaicSize, mosaicSize);

        for (let idx = 0; idx < 9; idx++) {
          const tile = satTiles[idx];
          if (!tile) continue;
          const gx = idx % 3;
          const gy = Math.floor(idx / 3);
          satCtx.drawImage(tile, gx * 256, gy * 256, 256, 256);
          if (typeof tile.close === 'function') tile.close();
        }

        const satData = satCtx.getImageData(0, 0, mosaicSize, mosaicSize);
        const sd = satData.data;
        const bCv = document.createElement('canvas');
        bCv.width = mosaicSize;
        bCv.height = mosaicSize;
        const bCtx = bCv.getContext('2d');
        const bImg = bCtx.createImageData(mosaicSize, mosaicSize);
        const bd = bImg.data;
        for (let i = 0; i < sd.length; i += 4) {
          const r = sd[i];
          const g = sd[i + 1];
          const b = sd[i + 2];
          const luma = Math.round(r * 0.299 + g * 0.587 + b * 0.114);
          sd[i] = Math.min(255, Math.max(0, Math.round((r - 120) * 1.18 + 124)));
          sd[i + 1] = Math.min(255, Math.max(0, Math.round((g - 120) * 1.18 + 126)));
          sd[i + 2] = Math.min(255, Math.max(0, Math.round((b - 120) * 1.16 + 134)));
          bd[i] = luma;
          bd[i + 1] = luma;
          bd[i + 2] = luma;
          bd[i + 3] = 255;
        }
        satCtx.putImageData(satData, 0, 0);
        bCtx.putImageData(bImg, 0, 0);

        await yieldNextFrameEverest();
        if (disposedFlag) return;

        satMapTex = new THREE.CanvasTexture(satCv);
        satMapTex.colorSpace = THREE.SRGBColorSpace;
        satMapTex.wrapS = THREE.ClampToEdgeWrapping;
        satMapTex.wrapT = THREE.ClampToEdgeWrapping;
        satMapTex.anisotropy = 8;
        satMapTex.needsUpdate = true;

        satBumpTex = new THREE.CanvasTexture(bCv);
        satBumpTex.colorSpace = THREE.NoColorSpace;
        satBumpTex.wrapS = THREE.ClampToEdgeWrapping;
        satBumpTex.wrapT = THREE.ClampToEdgeWrapping;
        satBumpTex.anisotropy = 8;
        satBumpTex.needsUpdate = true;

        if (isTslTerrain && satTexNode) {
          // Zero-recompile GPU hot-swap! Retains crisp multi-scale TSL rock/snow relief!
          satTexNode.value = satMapTex;
          uSatBlend.value = 0.78;
        } else {
          mat.vertexColors = false;
          mat.map = satMapTex;
          mat.bumpMap = satBumpTex;
          mat.bumpScale = 0.85;
          mat.color.setHex(0xffffff);
          mat.needsUpdate = true;
        }
      }

      // 2. Apply Real AWS Terrarium Mount Everest DEM Elevation (preserving OGS/Hub anchors!)
      if (loadedDemCount >= 7) {
        await yieldNextFrameEverest();
        if (disposedFlag) return;

        const demSize = 384;
        const demCv = document.createElement('canvas');
        demCv.width = demSize;
        demCv.height = demSize;
        const demCtx = demCv.getContext('2d', { willReadFrequently: true });
        for (let idx = 0; idx < 9; idx++) {
          const tile = demTiles[idx];
          if (!tile) continue;
          const gx = idx % 3;
          const gy = Math.floor(idx / 3);
          demCtx.drawImage(tile, gx * 128, gy * 128, 128, 128);
          if (typeof tile.close === 'function') tile.close();
        }
        const demPixels = demCtx.getImageData(0, 0, demSize, demSize).data;

        let minElev = Infinity;
        let maxElev = -Infinity;
        const rawElevGrid = new Float32Array(demSize * demSize);
        for (let p = 0; p < demSize * demSize; p++) {
          const o = p * 4;
          const m = demPixels[o] * 256.0 + demPixels[o + 1] + demPixels[o + 2] / 256.0 - 32768.0;
          rawElevGrid[p] = m;
          if (m > 2000 && m < 9200) {
            if (m < minElev) minElev = m;
            if (m > maxElev) maxElev = m;
          }
        }
        const elevSpan = Math.max(400.0, maxElev - minElev);

        await yieldNextFrameEverest();
        if (disposedFlag) return;

        for (let i = 0; i < count; i++) {
          const wx = pos.getX(i);
          const wz = pos.getZ(i);
          const u = clamp01(uvAttr.getX(i));
          const v = clamp01(1.0 - uvAttr.getY(i));
          const px = Math.min(demSize - 1, Math.floor(u * (demSize - 1)));
          const py = Math.min(demSize - 1, Math.floor(v * (demSize - 1)));
          const normH = clamp01((rawElevGrid[py * demSize + px] - minElev) / elevSpan);

          const sanctuaryFade = 1.0 - smoother01((-56.0 - wz) / 68.0);
          const radialDist = Math.hypot(wx * 0.92, wz - 62.0);
          const outerEdgeFade = 1.0 - smoother01((radialDist - 172.0) / 86.0);
          const horizonDrop = smoother01((radialDist - 155.0) / 96.0) * 52.0;

          let wy =
            (-5.0 + normH * 38.5) * sanctuaryFade * outerEdgeFade -
            (1.0 - sanctuaryFade) * 36.0 -
            horizonDrop;

          const inValleyZ =
            smoother01((wz - -26.0) / 18.0) * (1.0 - smoother01((wz - 86.0) / 22.0));
          const valleyCross = Math.exp(-Math.pow(wx / 22.0, 2.0)) * inValleyZ;
          if (valleyCross > 0.001 && wy > 18.5) {
            wy = wy * (1.0 - valleyCross * 0.56) + 18.5 * (valleyCross * 0.56);
          }

          const dOgs = Math.hypot(wx - OGS_PEAK_ANCHOR.x, wz - OGS_PEAK_ANCHOR.z);
          const ogsFlat = 1.0 - smoother01((dOgs - 14.5) / 14.0);
          if (ogsFlat > 0.001) {
            wy = wy * (1.0 - ogsFlat) + (OGS_PEAK_ANCHOR.y - 0.12) * ogsFlat;
          }

          const dHub = Math.hypot(wx - USER_HUB_ANCHOR.x, wz - USER_HUB_ANCHOR.z);
          const hubFlat = 1.0 - smoother01((dHub - 7.5) / 11.0);
          if (hubFlat > 0.001) {
            wy = wy * (1.0 - hubFlat) + (USER_HUB_ANCHOR.y - 0.10) * hubFlat;
          }

          pos.setY(i, wy);
        }
        pos.needsUpdate = true;
        geo.computeVertexNormals();
      }
    } catch (err) {
      console.warn('[everestWorld] Real Everest DEM/Satellite fallback kept:', err);
    }
  })();

  return {
    mesh,
    geo,
    mat,
    uHazeCol,
    uHazeStrength,
    readyPromise,
    dispose() {
      disposedFlag = true;
      geo.dispose();
      mat.dispose();
      placeholderSatTex.dispose();
      detailPack.mapTex.dispose();
      detailPack.bumpTex.dispose();
      if (satMapTex) satMapTex.dispose();
      if (satBumpTex) satBumpTex.dispose();
    }
  };
}

// ============================================================================
// 5. 1989 ORIGAMI PAPER AIRPLANE BUILDER (CRISPLY FOLDED HIGH-ALTITUDE GLIDER)
// ============================================================================
function createOrigamiPaperAirplane() {
  const group = new THREE.Group();
  group.visible = false;
  group.scale.setScalar(0.0001);

  // Sleek elongated 2.65m origami dart pointing unmistakably forward along +Z
  // (matches Object3D.lookAt -> paperLook), with crisp sunlit upper dihedral
  // wings and a streamlined tucked keel so it never reads backwards from behind!
  const verts = new Float32Array([
    // Left outer wing (swept sharply forward to nose at z = +1.55)
     0.00,  0.03,  1.55,  -0.98,  0.16, -1.05,  -0.11,  0.01, -0.92,
    // Right outer wing
     0.00,  0.03,  1.55,   0.11,  0.01, -0.92,   0.98,  0.16, -1.05,
    // Left inner fold into streamlined ventral keel
     0.00,  0.03,  1.55,  -0.11,  0.01, -0.92,   0.00, -0.18, -0.82,
    // Right inner fold into streamlined ventral keel
     0.00,  0.03,  1.55,   0.00, -0.18, -0.82,   0.11,  0.01, -0.92,
    // Subtle raised winglet folds along outer trailing tips for silhouette clarity
    -0.98,  0.16, -1.05,  -1.06,  0.24, -1.10,  -0.66,  0.12, -0.42,
     0.98,  0.16, -1.05,   0.66,  0.12, -0.42,   1.06,  0.24, -1.10
  ]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.computeVertexNormals();

  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.04,
    side: THREE.DoubleSide,
    flatShading: true
  });
  const mesh = new THREE.Mesh(geo, paperMat);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  group.add(mesh);

  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.52
  });
  const creaseEdges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 8), edgeMat);
  group.add(creaseEdges);

  return { group, geo, paperMat, edgeMat };
}

// ============================================================================
// 6. ZERO-STUTTER HIMALAYAN SNOWFLAKES & BLIZZARD STREAK SYSTEM
//    Computes billboard orientation ONCE per frame (not 400x/frame!)
// ============================================================================
function buildSnowAndBlizzardSystem(glowTex, isMobile = false) {
  const group = new THREE.Group();
  group.visible = false;

  const flakeCount = isMobile ? 110 : 220;
  const flakeGeo = new THREE.PlaneGeometry(0.32, 0.32);
  const flakeMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const flakeInst = new THREE.InstancedMesh(flakeGeo, flakeMat, flakeCount);
  flakeInst.frustumCulled = false;
  group.add(flakeInst);
  const streakCount = isMobile ? 42 : 84;
  const streakGeo = new THREE.PlaneGeometry(1.45, 0.055);
  streakGeo.rotateZ(0.20); // Natural 11.5° diagonal alpine wind gust angle (never flat horizontal bars!)
  const streakMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe6f4ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const streakInst = new THREE.InstancedMesh(streakGeo, streakMat, streakCount);
  streakInst.frustumCulled = false;
  group.add(streakInst);

  const flakeSeeds = [];
  for (let i = 0; i < flakeCount; i++) {
    flakeSeeds.push({
      ox: (hash2D(i, 1.3) - 0.5) * 34.0,
      oy: (hash2D(i, 2.7) - 0.5) * 18.0,
      oz: (hash2D(i, 4.1) - 0.5) * 30.0,
      spdY: 0.9 + hash2D(i, 5.9) * 1.6,
      driftX: 0.6 + hash2D(i, 7.3) * 1.4,
      sc: 0.45 + hash2D(i, 8.9) * 1.15,
      phase: hash2D(i, 9.7) * Math.PI * 2.0
    });
  }

  const streakSeeds = [];
  for (let i = 0; i < streakCount; i++) {
    streakSeeds.push({
      ox: (hash2D(i + 500, 1.9) - 0.5) * 30.0,
      oy: (hash2D(i + 500, 3.3) - 0.5) * 14.0,
      oz: (hash2D(i + 500, 5.7) - 0.5) * 24.0,
      spd: 14.0 + hash2D(i + 500, 7.1) * 16.0,
      sc: 0.65 + hash2D(i + 500, 9.3) * 1.1
    });
  }

  const dummy = new THREE.Object3D();
  const billMat4 = new THREE.Matrix4();
  const billQuat = new THREE.Quaternion();
  const upVec = new THREE.Vector3(0, 1, 0);

  return {
    group,
    update(t, cameraPos, anchorPos, blizzardIntensity = 0.0, active = false) {
      if (!active || !cameraPos || !anchorPos) {
        group.visible = false;
        return;
      }
      group.visible = true;

      const blz = clamp01(blizzardIntensity);
      billMat4.lookAt(cameraPos, anchorPos, upVec);
      billQuat.setFromRotationMatrix(billMat4);

      flakeMat.opacity = 0.52 + blz * 0.34;
      for (let i = 0; i < flakeCount; i++) {
        const f = flakeSeeds[i];
        const wrapX = ((((f.ox + t * (f.driftX + blz * 6.5)) % 34.0) + 51.0) % 34.0) - 17.0;
        const wrapY = ((((f.oy - t * (f.spdY + blz * 2.2)) % 18.0) + 27.0) % 18.0) - 9.0;
        const wrapZ = ((((f.oz + Math.sin(t + f.phase) * 0.8) % 30.0) + 45.0) % 30.0) - 15.0;
        dummy.position.set(anchorPos.x + wrapX, anchorPos.y + wrapY, anchorPos.z + wrapZ);
        dummy.quaternion.copy(billQuat);
        dummy.scale.setScalar(f.sc * (0.85 + blz * 0.35));
        dummy.updateMatrix();
        flakeInst.setMatrixAt(i, dummy.matrix);
      }
      flakeInst.instanceMatrix.needsUpdate = true;

      streakInst.visible = blz > 0.04;
      if (streakInst.visible) {
        streakMat.opacity = blz * 0.28;
        for (let i = 0; i < streakCount; i++) {
          const s = streakSeeds[i];
          const wx = ((((s.ox + t * s.spd) % 30.0) + 45.0) % 30.0) - 15.0;
          const wy = ((((s.oy - t * (3.2 + blz * 5.2)) % 14.0) + 21.0) % 14.0) - 7.0;
          dummy.position.set(anchorPos.x + wx, anchorPos.y + wy, anchorPos.z + s.oz);
          dummy.quaternion.copy(billQuat);
          dummy.scale.set(s.sc * (0.70 + blz * 0.65), s.sc, 1.0);
          dummy.updateMatrix();
          streakInst.setMatrixAt(i, dummy.matrix);
        }
        streakInst.instanceMatrix.needsUpdate = true;
      }
    },
    dispose() {
      flakeGeo.dispose();
      flakeMat.dispose();
      streakGeo.dispose();
      streakMat.dispose();
    }
  };
}

// ============================================================================
// 7. CONTINUOUS SEAMLESS TSL ATMOSPHERIC SKY DOME (ZERO HORIZON SEAM!)
// ============================================================================
function buildContinuousSkyDome() {
  const uZenithCol = uniform(new THREE.Color(0x6fa8dc));
  const uHorizonCol = uniform(new THREE.Color(0xdce8f4));
  const uNadirCol = uniform(new THREE.Color(0x88a8c8));
  const uSunGlowStr = uniform(0.65);

  const geo = new THREE.SphereGeometry(960.0, 48, 32);
  let mat;
  let isTsl = false;
  try {
    const dir = normalize(positionLocal);
    const y = dir.y;
    const upperT = pow(clamp(y, 0.0, 1.0), float(0.62));
    const lowerT = pow(clamp(y.negate(), 0.0, 1.0), float(0.75));

    const skyUpper = mix(uHorizonCol, uZenithCol, upperT);
    const skyFull = mix(skyUpper, uNadirCol, lowerT);

    const sunVec = vec3(UNIFIED_SUN_DIR.x, UNIFIED_SUN_DIR.y, UNIFIED_SUN_DIR.z);
    const sunDot = max(float(0.0), dot(dir, sunVec));
    const sunHalo = pow(sunDot, float(18.0)).mul(0.28).add(pow(sunDot, float(180.0)).mul(0.55));
    const finalCol = skyFull.add(vec3(1.0, 0.94, 0.84).mul(sunHalo).mul(uSunGlowStr));

    mat = new THREE.MeshBasicNodeMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    mat.colorNode = finalCol;
    isTsl = true;
  } catch (_) {
    mat = new THREE.MeshBasicMaterial({
      color: 0x0b1a36,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
  }

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;

  return {
    mesh,
    uZenithCol,
    uHorizonCol,
    uNadirCol,
    uSunGlowStr,
    isTsl,
    mat,
    dispose() {
      geo.dispose();
      mat.dispose();
    }
  };
}

// ============================================================================
// 8. 5 CLEAR-GLASS 3D SPATIAL LAYER TYPOGRAPHY PANELS (29.25°-ALIGNED)
// ============================================================================
function createGlassLayerTitleTex(titleStr, subStr, accentCss = '#7dd3fc') {
  const w = 1024;
  const h = 320;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  // Subtle dark readable vignette shadow strictly behind letters (keeps clear glass floating!)
  const bgGlow = ctx.createRadialGradient(w * 0.5, h * 0.48, 20, w * 0.5, h * 0.48, w * 0.46);
  bgGlow.addColorStop(0.0, 'rgba(3, 10, 26, 0.34)');
  bgGlow.addColorStop(0.6, 'rgba(3, 10, 26, 0.14)');
  bgGlow.addColorStop(1.0, 'rgba(3, 10, 26, 0.0)');
  ctx.fillStyle = bgGlow;
  ctx.fillRect(0, 0, w, h);

  // Crisp luminous display title
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '300 92px Montserrat, Anuphan, Inter, sans-serif';
  ctx.shadowColor = accentCss;
  ctx.shadowBlur = 24;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.98)';
  ctx.fillText(titleStr, w * 0.5, h * 0.42);

  // Clean hairline accent bar
  ctx.shadowBlur = 12;
  const lg = ctx.createLinearGradient(w * 0.24, 0, w * 0.76, 0);
  lg.addColorStop(0.0, 'rgba(125,211,252,0.0)');
  lg.addColorStop(0.5, accentCss);
  lg.addColorStop(1.0, 'rgba(125,211,252,0.0)');
  ctx.fillStyle = lg;
  ctx.fillRect(w * 0.24, h * 0.62, w * 0.52, 2.5);

  // Crisp mono metadata subtitle
  ctx.shadowBlur = 10;
  ctx.shadowColor = 'rgba(2, 8, 24, 0.85)';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(224, 242, 254, 0.94)';
  ctx.fillText(subStr, w * 0.5, h * 0.76);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function buildLayerGlassTitles() {
  const group = new THREE.Group();
  group.visible = false;

  const dummyOrient = new THREE.Object3D();
  const panels = [];

  for (let i = 0; i < LAYER_TITLE_SPECS.length; i++) {
    const spec = LAYER_TITLE_SPECS[i];
    const tex = createGlassLayerTitleTex(spec.title, spec.sub, spec.accentCss);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false
    });
    // Balanced 18.0 x 5.6m clear-glass scale fits cleanly inside 16:9 & mobile screens
    const geo = new THREE.PlaneGeometry(18.0, 5.6);
    const mesh = new THREE.Mesh(geo, mat);

    const anchorPos = evalGrazingPoint(spec.sCenter);
    // Offset slightly upward from laser centerline so the laser passes gracefully beneath the title!
    mesh.position.copy(anchorPos).add(new THREE.Vector3(0.0, 2.25, 0.0));
    dummyOrient.position.copy(mesh.position);
    dummyOrient.lookAt(mesh.position.clone().addScaledVector(GRAZING_BACK, 24.0));
    mesh.quaternion.copy(dummyOrient.quaternion);
    mesh.renderOrder = 8;
    mesh.frustumCulled = false;

    group.add(mesh);
    panels.push({ spec, mesh, mat, geo, tex, baseY: mesh.position.y });
  }

  return {
    group,
    panels,
    update(t, p, responsiveScale = 1.0) {
      const showAny = p < 0.70;
      group.visible = showAny;
      if (!showAny) return;

      for (let i = 0; i < panels.length; i++) {
        const pnl = panels[i];
        const distP = Math.abs(p - pnl.spec.pCenter);
        // Smooth approach fade-in & fly-past fade-out
        const vis = 1.0 - smoother01((distP - 0.032) / 0.068);
        const active = vis > 0.01;
        pnl.mesh.visible = active;
        if (active) {
          pnl.mat.opacity = vis * 0.96;
          const sc = (0.94 + vis * 0.08) * responsiveScale;
          pnl.mesh.scale.setScalar(sc);
          pnl.mesh.position.y = pnl.baseY + Math.sin(t * 0.8 + i) * 0.14;
        }
      }
    },
    dispose() {
      for (let i = 0; i < panels.length; i++) {
        panels[i].geo.dispose();
        panels[i].mat.dispose();
        panels[i].tex.dispose();
      }
    }
  };
}

// ============================================================================
// 9. LAYER-SPECIFIC 3D PHENOMENA (EXOSPHERE STARS, THERMO AURORA, MESO EMBERS,
//    STRATOSPHERE OZONE BAND)
// ============================================================================
function buildAtmosphericLayerPhenomena(glowTex, isMobile = false) {
  const group = new THREE.Group();
  group.visible = false;

  const uTime = uniform(0.0);
  const uThermoOp = uniform(0.0);

  // A. Exosphere & Upper Atmosphere Deep Starfield (StaticDrawUsage InstancedMesh)
  const starCount = isMobile ? 160 : 320;
  const starGeo = new THREE.PlaneGeometry(0.65, 0.65);
  const starMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const starInst = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starInst.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  starInst.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const tmpPt = new THREE.Vector3();
  for (let i = 0; i < starCount; i++) {
    const s = 0.16 + hash2D(i, 1.7) * 0.56;
    evalGrazingPoint(s, tmpPt);
    const ang = hash2D(i, 3.1) * Math.PI * 2.0;
    const rad = 14.0 + hash2D(i, 5.3) * 58.0;
    dummy.position.set(
      tmpPt.x + Math.cos(ang) * rad,
      tmpPt.y + Math.sin(ang) * rad * 0.8,
      tmpPt.z + (hash2D(i, 7.9) - 0.5) * 28.0
    );
    dummy.lookAt(dummy.position.clone().addScaledVector(GRAZING_BACK, 30.0));
    dummy.scale.setScalar(0.45 + hash2D(i, 9.7) * 1.45);
    dummy.updateMatrix();
    starInst.setMatrixAt(i, dummy.matrix);
  }
  starInst.instanceMatrix.needsUpdate = true;
  group.add(starInst);

  // B. Layer 2 Thermosphere Volumetric Emerald-Cyan Aurora Ribbons
  const thermoCenter = evalGrazingPoint(0.465);
  const auroraGroup = new THREE.Group();
  auroraGroup.position.copy(thermoCenter);
  group.add(auroraGroup);

  const auroraMats = [];
  const ribbonSpecs = [
    { x: -24, y: 8, z: -6, ry:  0.42, w: 68, h: 26, cA: 0x10b981, cB: 0x38bdf8, seed: 1.4 },
    { x:  24, y: 10, z: -8, ry: -0.44, w: 68, h: 26, cA: 0x2dd4bf, cB: 0x2563eb, seed: 4.2 }
  ];
  for (let i = 0; i < ribbonSpecs.length; i++) {
    const rs = ribbonSpecs[i];
    let rMat;
    let isTsl = false;
    try {
      const pUv = uv();
      const uSeed = uniform(rs.seed);
      const uColA = uniform(new THREE.Color(rs.cA));
      const uColB = uniform(new THREE.Color(rs.cB));

      const waveX = sin(pUv.x.mul(6.283).add(uTime.mul(0.55)).add(uSeed)).mul(3.4);
      const waveZ = cos(pUv.x.mul(4.5).sub(uTime.mul(0.42)).add(uSeed)).mul(2.4);
      const streak = pow(
        max(float(0.0001), sin(pUv.x.mul(22.0).add(uTime.mul(0.85)).add(uSeed)).mul(0.5).add(0.5)),
        float(2.4)
      );
      const vFade = smoothstep(0.0, 0.25, pUv.y).mul(tslRevSmoothEverest(0.55, 1.0, pUv.y));
      const hFade = smoothstep(0.0, 0.14, pUv.x).mul(tslRevSmoothEverest(0.86, 1.0, pUv.x));

      rMat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      rMat.positionNode = positionLocal.add(vec3(waveX, float(0.0), waveZ));
      rMat.colorNode = mix(uColA, uColB, pUv.y).mul(1.32);
      rMat.opacityNode = clamp(
        float(0.24).add(streak.mul(0.52)).mul(vFade).mul(hFade).mul(uThermoOp),
        0.0,
        0.74
      );
      isTsl = true;
    } catch (_) {
      rMat = new THREE.MeshBasicMaterial({
        color: rs.cA,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    }
    const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(rs.w, rs.h, 24, 6), rMat);
    rMesh.position.set(rs.x, rs.y, rs.z);
    rMesh.rotation.y = rs.ry;
    rMesh.frustumCulled = false;
    auroraGroup.add(rMesh);
    auroraMats.push({ mat: rMat, isTsl });
  }

  // C. Layer 3 Mesosphere Ionized Plasma Embers
  const mesoCenter = evalGrazingPoint(0.605);
  const emberCount = isMobile ? 48 : 96;
  const emberGeo = new THREE.PlaneGeometry(0.46, 0.46);
  const emberMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xffb357,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const emberInst = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
  emberInst.frustumCulled = false;
  const emberSeeds = [];
  for (let i = 0; i < emberCount; i++) {
    emberSeeds.push({
      ang: hash2D(i + 200, 1.5) * Math.PI * 2.0,
      rad: 3.5 + hash2D(i + 200, 3.7) * 18.0,
      along: (hash2D(i + 200, 6.1) - 0.5) * 44.0,
      spd: 6.0 + hash2D(i + 200, 8.3) * 12.0,
      sc: 0.45 + hash2D(i + 200, 9.9) * 1.15
    });
  }
  group.add(emberInst);

  // D. Layer 4 Stratosphere Luminous Sapphire Ozone Band
  const stratoCenter = evalGrazingPoint(0.750);
  const ozoneQuatHelper = new THREE.Object3D();
  ozoneQuatHelper.position.copy(stratoCenter);
  ozoneQuatHelper.lookAt(stratoCenter.clone().addScaledVector(GRAZING_BACK, 20.0));

  const ozoneMat = new THREE.MeshBasicMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const ozoneRing = new THREE.Mesh(new THREE.TorusGeometry(19.5, 0.24, 12, 72), ozoneMat);
  ozoneRing.position.copy(stratoCenter);
  ozoneRing.quaternion.copy(ozoneQuatHelper.quaternion);
  group.add(ozoneRing);

  const billMat4 = new THREE.Matrix4();
  const billQuat = new THREE.Quaternion();
  const upVec = new THREE.Vector3(0, 1, 0);
  const emberPosScratch = new THREE.Vector3();

  return {
    group,
    update(t, p, cameraPos, thermoEnv = 0.0, mesoEnv = 0.0, stratoEnv = 0.0) {
      const showAny = p < 0.72;
      group.visible = showAny;
      if (!showAny) return;

      uTime.value = t;

      // Exosphere & high-altitude stars fade smoothly as we dive into dense Stratosphere/Troposphere
      const starVis = 1.0 - smoother01((p - 0.34) / 0.22);
      starInst.visible = starVis > 0.01;
      starMat.opacity = starVis * 0.74;

      // Thermosphere Aurora
      auroraGroup.visible = thermoEnv > 0.01;
      uThermoOp.value = thermoEnv * 0.76;
      for (let i = 0; i < auroraMats.length; i++) {
        if (!auroraMats[i].isTsl) auroraMats[i].mat.opacity = thermoEnv * 0.28;
      }

      // Mesosphere Ionized Plasma Embers
      emberInst.visible = mesoEnv > 0.015;
      if (emberInst.visible && cameraPos) {
        emberMat.opacity = mesoEnv * 0.78;
        billMat4.lookAt(cameraPos, mesoCenter, upVec);
        billQuat.setFromRotationMatrix(billMat4);

        for (let i = 0; i < emberCount; i++) {
          const e = emberSeeds[i];
          const flow = ((((e.along - t * e.spd) % 44.0) + 66.0) % 44.0) - 22.0;
          emberPosScratch.copy(mesoCenter).addScaledVector(GRAZING_DIR, flow);
          dummy.position.set(
            emberPosScratch.x + Math.cos(e.ang + t * 0.4) * e.rad,
            emberPosScratch.y + Math.sin(e.ang + t * 0.4) * e.rad,
            emberPosScratch.z
          );
          dummy.quaternion.copy(billQuat);
          dummy.scale.setScalar(e.sc * (0.75 + mesoEnv * 0.45));
          dummy.updateMatrix();
          emberInst.setMatrixAt(i, dummy.matrix);
        }
        emberInst.instanceMatrix.needsUpdate = true;
      }

      // Stratosphere Ozone Ring
      ozoneRing.visible = stratoEnv > 0.01;
      if (ozoneRing.visible) {
        ozoneMat.opacity = stratoEnv * 0.34;
        ozoneRing.rotation.z = t * 0.14;
      }
    },
    dispose() {
      starGeo.dispose();
      starMat.dispose();
      emberGeo.dispose();
      emberMat.dispose();
      ozoneRing.geometry.dispose();
      ozoneMat.dispose();
      auroraGroup.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    }
  };
}

// ============================================================================
// 10. HARD SCI-FI ALTITUDE-MASKED HDR DOWNLINK LASER & DYNAMIC IMPACT LIGHT
//     (BUILD 20:05 — Dual Fresnel pow(4.5)/pow(1.8), Altitude Masking,
//      3D Ionization Noise, Upper-Atmosphere Entry Glow & 50Hz PointLight!)
// ============================================================================
function buildDownlinkHighEnergyBeam({ glowTex, flareTex, isMobile = false }) {
  const startPos = evalGrazingPoint(0.20);
  const endPos = evalGrazingPoint(0.994);
  const entryAtmoPos = evalGrazingPoint(0.55);
  const cloudImpactPos = evalGrazingPoint(0.865);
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

  // True HDR RGB multipliers (> 1.20) to trigger Selective HDR Bloom strictly on the beam
  const coreHdrCol = vec3(6.2, 8.4, 11.8);
  const outerHdrCol = vec3(0.45, 1.85, 4.45);

  // 1. Hard Sci-Fi Dual-Fresnel Altitude-Masked HDR Plasma Core
  let coreMat;
  let coreIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const coreFalloff = pow(max(float(0.0001), ndv), float(4.5));
    const haloFalloff = pow(max(float(0.0001), ndv), float(1.8));
    const endFade = smoothstep(0.0, 0.025, pUv.y).mul(tslRevSmoothEverest(0.965, 1.0, pUv.y));

    // Altitude Masking along Earth's vertical atmosphere (Exosphere y~132 -> Troposphere y~15)
    const altitude = max(float(0.0), positionWorld.y.sub(15.0));
    const atmoFactor = float(1.0).sub(smoothstep(float(12.0), float(108.0), altitude));
    const atmoVis = mix(float(0.24), float(1.0), pow(max(float(0.0001), atmoFactor), float(1.45)));

    // 3D Ionization Plasma Turbulence racing downward along the shaft
    const turbA = sin(
      pUv.y.mul(52.0).sub(uTime.mul(38.0)).add(pUv.x.mul(12.5663)).add(positionWorld.z.mul(0.14))
    );
    const turbB = cos(
      pUv.y.mul(86.0).sub(uTime.mul(56.0)).sub(positionWorld.x.mul(0.26)).add(uTime.mul(4.8))
    );
    const plasmaNoise = turbA.mul(0.55).add(turbB.mul(0.45)).mul(0.5).add(0.5);
    const highFreqPulse = sin(uTime.mul(56.0).add(pUv.y.mul(22.0))).mul(0.14).add(0.86);

    const hdrCol = mix(outerHdrCol, coreHdrCol, coreFalloff)
      .mul(float(1.0).add(plasmaNoise.mul(0.44).mul(atmoFactor)).add(uSurge.mul(0.70)))
      .mul(highFreqPulse);

    const coreAlpha = clamp(
      haloFalloff.mul(0.46).add(coreFalloff.mul(0.90)).mul(atmoVis).mul(endFade).mul(uPower),
      0.0,
      0.98
    );

    coreMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false
    });
    coreMat.colorNode = hdrCol;
    coreMat.opacityNode = coreAlpha;
    coreIsTsl = true;
  } catch (_) {
    coreMat = new THREE.MeshBasicMaterial({
      color: 0xeef8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.16, totalLen, 16, 1, true),
    coreMat
  );
  coreMesh.position.copy(midPt);
  coreMesh.quaternion.copy(beamQuat);
  coreMesh.renderOrder = 6;
  coreMesh.frustumCulled = false;
  group.add(coreMesh);

  // 2. Altitude-Masked Ionization Plasma Sheath (quiet in Exosphere -> roaring in lower layers!)
  let sheathMat;
  let sheathIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const softEdge = pow(max(float(0.0001), ndv), float(2.75));
    const endFade = smoothstep(0.0, 0.035, pUv.y).mul(tslRevSmoothEverest(0.955, 1.0, pUv.y));

    const altitude = max(float(0.0), positionWorld.y.sub(15.0));
    const atmoFactor = float(1.0).sub(smoothstep(float(12.0), float(105.0), altitude));
    const sheathMask = mix(
      float(0.08),
      float(0.94),
      pow(max(float(0.0001), atmoFactor), float(1.5))
    );

    const helixA = sin(pUv.x.mul(18.8495).add(pUv.y.mul(48.0)).sub(uTime.mul(28.0)))
      .mul(0.5)
      .add(0.5);
    const helixB = sin(pUv.x.mul(-12.5663).add(pUv.y.mul(30.0)).sub(uTime.mul(20.0)))
      .mul(0.5)
      .add(0.5);
    const energyStrands = pow(max(float(0.0001), helixA.mul(0.6).add(helixB.mul(0.4))), float(2.2));

    const sheathCol = mix(
      vec3(0.10, 0.56, 1.25),
      vec3(0.76, 0.95, 1.42),
      energyStrands
    ).mul(float(1.45).add(energyStrands.mul(1.35)).add(uSurge.mul(0.85)));

    sheathMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    sheathMat.colorNode = sheathCol;
    sheathMat.opacityNode = clamp(
      softEdge
        .mul(float(0.24).add(energyStrands.mul(0.48)))
        .mul(sheathMask)
        .mul(endFade)
        .mul(uPower),
      0.0,
      0.72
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

  // 3. Lower-Atmosphere Rayleigh Air-Scattering Cone (ignites strictly in Stratosphere -> Troposphere!)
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
    airConeMat.colorNode = vec3(0.24, 0.78, 1.38)
      .mul(turbPulse)
      .mul(float(1.0).add(uSurge.mul(0.65)));
    airConeMat.opacityNode = clamp(softRayleigh.mul(altDensity).mul(uPower).mul(0.32), 0.0, 0.42);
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
  const collarCount = isMobile ? 3 : 4;
  const collarGeo = new THREE.TorusGeometry(0.76, 0.022, 8, 28);
  collarGeo.rotateX(Math.PI * 0.5);
  const collars = [];
  for (let c = 0; c < collarCount; c++) {
    const cMat = new THREE.MeshBasicMaterial({
      color: c % 2 === 0 ? 0xeef8ff : 0x38bdf8,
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

  // 5. High-Speed Ionization Packets
  const pktCount = isMobile ? 4 : 6;
  const packets = [];
  for (let i = 0; i < pktCount; i++) {
    const pMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xeef8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(pMat);
    sp.scale.setScalar(0.92 + (i % 3) * 0.30);
    sp.renderOrder = 7;
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / pktCount });
  }

  // 6. Upper-Atmosphere Ionization Entry Glow Billboard (Mesosphere Contact Flash)
  const entryGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xbfe8ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const entryGlowSprite = new THREE.Sprite(entryGlowMat);
  entryGlowSprite.position.copy(entryAtmoPos);
  entryGlowSprite.scale.set(14.0, 14.0, 1.0);
  entryGlowSprite.renderOrder = 7;
  group.add(entryGlowSprite);

  const entryFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const entryFlareSprite = new THREE.Sprite(entryFlareMat);
  entryFlareSprite.position.copy(entryAtmoPos);
  entryFlareSprite.scale.set(22.0, 2.1, 1.0);
  entryFlareSprite.renderOrder = 7;
  group.add(entryFlareSprite);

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
  endFlare.scale.set(10.5, 1.85, 1.0);
  endFlare.renderOrder = 7;
  group.add(endFlare);

  // 7. Dynamic Cloud-Impact PointLight (KEPT visible=true PERMANENTLY -> ZERO shader recompile stutter!)
  const impactLight = new THREE.PointLight(0xaaddff, 0.0, 76.0, 1.65);
  impactLight.position.copy(cloudImpactPos).add(new THREE.Vector3(0.0, 2.5, 0.0));
  impactLight.visible = true;
  group.add(impactLight);

  return {
    group,
    impactLight,
    update(t, powVal, surgeVal = 0.0, cloudFlashVal = 0.0, cameraPos = null) {
      const p = clamp01(powVal);
      const s = clamp01(surgeVal);
      const cf = clamp01(cloudFlashVal);
      const active = p > 0.008;
      group.visible = active;
      group.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) {
        impactLight.intensity = 0.0;
        return;
      }

      uTime.value = t;
      uPower.value = p;
      uSurge.value = s;

      const shimmer = 0.90 + 0.10 * Math.sin(t * 24.0);
      const plasmaFlicker = 0.84 + 0.16 * Math.sin(t * 50.0);
      coreMesh.scale.set(1.0 + s * 0.28, 1.0, 1.0 + s * 0.28);
      sheathMesh.scale.set(1.0 + s * 0.38, 1.0, 1.0 + s * 0.38);

      if (!coreIsTsl) coreMat.opacity = p * 0.92 * shimmer;
      if (!sheathIsTsl) sheathMat.opacity = p * 0.32 * shimmer;
      if (!airConeIsTsl) airConeMat.opacity = p * 0.20 * shimmer;

      for (let c = 0; c < collars.length; c++) {
        const col = collars[c];
        const f = (col.phase + t * 0.90) % 1.0;
        col.mesh.position.lerpVectors(startPos, endPos, f);
        // Fade collars smoothly if they pass close to camera lens (ZERO flat white ring over screen!)
        const nearCamFade = cameraPos
          ? smoother01((col.mesh.position.distanceTo(cameraPos) - 8.5) / 14.0)
          : 1.0;
        const depthBoost = 0.28 + f * 0.72;
        const env = Math.sin(f * Math.PI) * depthBoost * nearCamFade;
        const radSc = 0.52 + f * 0.46 + s * 0.28;
        col.mesh.scale.set(radSc, 1.0, radSc);
        col.mat.opacity = p * env * (0.28 + s * 0.26);
      }

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        const f = (pk.phase + t * 1.16) % 1.0;
        pk.sp.position.lerpVectors(startPos, endPos, f);
        pk.mat.opacity = p * Math.sin(f * Math.PI) * (0.58 + f * 0.25 + s * 0.22);
      }

      // Upper-Atmosphere Entry Glow intensifies during Mesosphere plasma entry
      const entryBoost = clamp01(0.32 + s * 0.68);
      entryGlowMat.opacity = p * entryBoost * 0.56 * plasmaFlicker;
      const egSc = (11.5 + s * 6.5) * plasmaFlicker;
      entryGlowSprite.scale.set(egSc, egSc, 1.0);
      entryFlareMat.opacity = p * entryBoost * 0.68 * plasmaFlicker;
      entryFlareSprite.scale.set((18.0 + s * 9.5) * plasmaFlicker, 1.8 + s * 1.1, 1.0);

      endFlareMat.opacity = p * (0.68 + s * 0.26) * shimmer;

      // Dynamic 50Hz Cloud-Impact Key Light illuminates Mount Everest & Troposphere deck!
      const lightActive = cf > 0.02 || s > 0.15;
      impactLight.intensity = lightActive
        ? p * (6.0 + cf * 24.0 + s * 8.0) * plasmaFlicker
        : 0.0;
    },
    dispose() {
      group.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    }
  };
}

// ============================================================================
// 11. LAYER 5 TROPOSPHERE DOWNLINK VOLUMETRIC CLOUD-BREACH TUNNEL (360°)
//     Deep Storm-Blue Cold Realism shading + Wide Circular Tunnel so the white
//     3D glass title "PROGRAM" remains 100% crisp & legible (ZERO whiteout!)
// ============================================================================
function buildDownlinkCloudBreachSystem({ cumulusTex, billowTex, glowTex, isMobile = false }) {
  const group = new THREE.Group();
  group.visible = false;

  const uTime = uniform(0.0);
  const uBreach = uniform(0.0);
  const uBeamEnergy = uniform(0.0);
  const uDeckVis = uniform(0.0);

  const deckSpecs = [
    { s: 0.838, size: 175, scaleUv: 2.0, seed: 1.3, opWeight: 0.58 },
    { s: 0.852, size: 185, scaleUv: 2.3, seed: 2.8, opWeight: 0.72 },
    { s: 0.866, size: 192, scaleUv: 2.6, seed: 4.5, opWeight: 0.76 },
    { s: 0.880, size: 180, scaleUv: 2.9, seed: 6.1, opWeight: 0.62 }
  ];

  const dummyOrient = new THREE.Object3D();
  const deckMeshes = [];

  for (let i = 0; i < deckSpecs.length; i++) {
    const ds = deckSpecs[i];
    const centerPt = evalGrazingPoint(ds.s);
    let mat;
    let isTsl = false;
    try {
      const pUv = uv();
      const centered = pUv.sub(vec2(0.5, 0.5));
      const rDist = length(centered);

      const swirlUv = pUv.mul(float(ds.scaleUv)).add(vec2(uTime.mul(0.014), float(ds.seed)));
      const wispUv = pUv.mul(float(ds.scaleUv * 2.15)).sub(vec2(uTime.mul(0.022), float(ds.seed * 0.7)));
      const cA = texture(cumulusTex, swirlUv);
      const cB = texture(cumulusTex, wispUv);

      const dens = clamp(cA.r.mul(0.64).add(cB.g.mul(0.42)), 0.0, 1.0);
      const thick = clamp(cA.b.mul(0.70).add(cB.r.mul(0.30)), 0.0, 1.0);

      // Wide circular cloud-parting tunnel (up to 0.138 radius) with organic billowing edge!
      const rOrganic = rDist.add(cB.g.sub(0.5).mul(0.032));
      const holeRad = float(0.022).add(uBreach.mul(0.116));
      const holeMask = smoothstep(holeRad, holeRad.add(0.088), rOrganic);
      const outerMask = tslRevSmoothEverest(0.34, 0.50, rDist);

      // Compressed cumulus pileup hugging the circular tunnel wall
      const rimDist = abs(rOrganic.sub(holeRad.add(0.035)));
      const rimPileup = exp(rimDist.mul(rimDist).mul(-620.0)).mul(uBreach);

      // Deep storm-blue / cool slate Troposphere palette (ZERO blinding whiteout!)
      const shadowSlate = vec3(0.08, 0.16, 0.30);
      const stormMid = vec3(0.24, 0.38, 0.56);
      const sunlitRim = vec3(0.56, 0.70, 0.84);
      const sunFacing = clamp(centered.x.mul(1.2).add(centered.y.mul(0.8)).add(0.5), 0.0, 1.0);

      let cloudCol = mix(shadowSlate, stormMid, dens);
      cloudCol = mix(cloudCol, sunlitRim, sunFacing.mul(float(1.0).sub(thick.mul(0.55))).mul(0.55));

      // Hard Sci-Fi Cold Realism internal cloud illumination strictly hugging the parted circular rim
      const distFromEdge = max(float(0.0), rOrganic.sub(holeRad));
      const innerLaserGlow = exp(distFromEdge.mul(-19.5))
        .add(rimPileup.mul(0.56))
        .mul(uBeamEnergy);
      const laserScatterCol = mix(vec3(0.14, 0.62, 1.32), vec3(0.86, 0.96, 1.36), rimPileup)
        .mul(innerLaserGlow)
        .mul(float(0.54).add(float(1.0).sub(thick).mul(0.38)));

      const finalCol = clamp(cloudCol.add(laserScatterCol), vec3(0.0), vec3(0.92));
      const finalAlpha = clamp(
        smoothstep(0.16, 0.78, dens.add(rimPileup.mul(0.38)))
          .mul(holeMask)
          .mul(outerMask)
          .mul(float(ds.opWeight))
          .mul(uDeckVis),
        0.0,
        0.74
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
        color: 0x264468,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    }

    const geo = new THREE.PlaneGeometry(ds.size, ds.size);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(centerPt);
    dummyOrient.position.copy(centerPt);
    dummyOrient.lookAt(centerPt.clone().addScaledVector(GRAZING_BACK, 24.0));
    mesh.quaternion.copy(dummyOrient.quaternion);
    mesh.renderOrder = 4;
    mesh.frustumCulled = false;
    group.add(mesh);
    deckMeshes.push({ mesh, geo, mat, isTsl, weight: ds.opWeight });
  }

  // 2 Expanding Supersonic Condensation Shock Rings right around the Troposphere cloud tunnel
  const ringAnchor = evalGrazingPoint(0.862);
  dummyOrient.position.copy(ringAnchor);
  dummyOrient.lookAt(ringAnchor.clone().addScaledVector(GRAZING_BACK, 20.0));
  const ringQuat = dummyOrient.quaternion.clone();

  const shockRings = [];
  for (let r = 0; r < 2; r++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: r === 0 ? 0xbae6fd : 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const rGeo = new THREE.TorusGeometry(6.8 + r * 3.4, 0.22 - r * 0.06, 10, 56);
    const rMesh = new THREE.Mesh(rGeo, rMat);
    rMesh.position.copy(ringAnchor);
    rMesh.quaternion.copy(ringQuat);
    rMesh.renderOrder = 5;
    group.add(rMesh);
    shockRings.push({ mesh: rMesh, geo: rGeo, mat: rMat, idx: r });
  }

  // Outer Ring of 3D Cumulus Billow Sprites pushed radially outward around the parted tunnel
  const billowCount = isMobile ? 10 : 16;
  const billows = [];
  const rightVec = new THREE.Vector3().crossVectors(GRAZING_DIR, new THREE.Vector3(0, 1, 0)).normalize();
  const upPerp = new THREE.Vector3().crossVectors(rightVec, GRAZING_DIR).normalize();

  for (let b = 0; b < billowCount; b++) {
    const ang = (b / billowCount) * Math.PI * 2.0 + hash2D(b, 3.1) * 0.35;
    const baseRad = 12.5 + hash2D(b, 6.7) * 14.0;
    const sPos = 0.842 + hash2D(b, 8.9) * 0.042;
    const bMat = new THREE.SpriteMaterial({
      map: billowTex,
      color: 0x8fb8de,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(bMat);
    const baseScale = 16.0 + hash2D(b, 4.3) * 14.0;
    sp.scale.set(baseScale, baseScale, 1.0);
    sp.renderOrder = 4;
    group.add(sp);
    billows.push({ sp, mat: bMat, ang, baseRad, sPos, baseScale });
  }

  // Restrained central internal rim scattering glow (low opacity so "PROGRAM" never washes out!)
  const centerGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const centerGlow = new THREE.Sprite(centerGlowMat);
  centerGlow.position.copy(ringAnchor);
  centerGlow.scale.set(18.0, 18.0, 1.0);
  centerGlow.renderOrder = 5;
  group.add(centerGlow);

  const tmpPos = new THREE.Vector3();

  return {
    group,
    update(t, tropoEnv = 0.0, breach = 0.0, shock = 0.0) {
      const vis = clamp01(tropoEnv);
      const active = vis > 0.01;
      group.visible = active;
      if (!active) return;

      uTime.value = t;
      uBreach.value = clamp01(breach);
      uBeamEnergy.value = clamp01(0.45 + shock * 0.55);
      uDeckVis.value = vis;

      for (let i = 0; i < deckMeshes.length; i++) {
        if (!deckMeshes[i].isTsl) {
          deckMeshes[i].mat.opacity = vis * deckMeshes[i].weight * 0.35;
        }
      }

      for (let r = 0; r < shockRings.length; r++) {
        const sr = shockRings[r];
        const expand = 0.85 + breach * 1.35 + shock * (0.75 + r * 0.45);
        sr.mesh.scale.setScalar(expand);
        sr.mat.opacity = clamp01(shock * (0.58 - r * 0.16) * vis);
      }

      for (let b = 0; b < billows.length; b++) {
        const bl = billows[b];
        const rad = bl.baseRad + breach * 9.5 + shock * 4.5;
        evalGrazingPoint(bl.sPos, tmpPos);
        bl.sp.position
          .copy(tmpPos)
          .addScaledVector(rightVec, Math.cos(bl.ang + t * 0.06) * rad)
          .addScaledVector(upPerp, Math.sin(bl.ang + t * 0.06) * rad);
        bl.mat.opacity = vis * 0.36;
      }

      centerGlowMat.opacity = clamp01(vis * (0.14 + shock * 0.24));
    },
    dispose() {
      for (let i = 0; i < deckMeshes.length; i++) {
        deckMeshes[i].geo.dispose();
        deckMeshes[i].mat.dispose();
      }
      for (let r = 0; r < shockRings.length; r++) {
        shockRings[r].geo.dispose();
        shockRings[r].mat.dispose();
      }
      for (let b = 0; b < billows.length; b++) {
        billows[b].mat.dispose();
      }
      centerGlowMat.dispose();
    }
  };
}

// ============================================================================
// 12. MAIN EVEREST & 5-LAYER ATMOSPHERIC WORLD FACTORY
// ============================================================================
export function createEverestWorld({ scene, glowTex, state }) {
  void state;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let responsiveTitleScale = 1.0;

  // Shared Procedural Textures
  const flareTex = createAnamorphicFlareTexEverest();
  const cumulusTex = createVolumetricCloudDeckTex(isMobile ? 256 : 384);
  const billowTex = createCloudBillowTex();

  // 1. Continuous Atmospheric Sky Dome
  const skyDome = buildContinuousSkyDome();
  scene.add(skyDome.mesh);

  // 2. Sculpted Mount Everest & Embedded OGS Alpine Peak Massif
  const terrainGroup = new THREE.Group();
  terrainGroup.visible = true;
  scene.add(terrainGroup);

  const everestMassif = createEverestMassif(isMobile);
  terrainGroup.add(everestMassif.mesh);

  // Soft Himalayan Valley Cloud Sea nestled beneath the summit ridges for IMAX scale
  const uValleyTime = uniform(0.0);
  const uValleyOp = uniform(0.42);
  let valleyCloudMat;
  try {
    const pUv = uv();
    const centered = pUv.sub(vec2(0.5, 0.5));
    const rDist = length(centered);
    const cA = texture(cumulusTex, pUv.mul(4.5).add(vec2(uValleyTime.mul(0.006), float(0.4))));
    const cB = texture(cumulusTex, pUv.mul(9.2).sub(vec2(uValleyTime.mul(0.009), float(1.7))));
    const dens = smoothstep(0.24, 0.80, cA.r.mul(0.62).add(cB.g.mul(0.38)));
    const edgeFade = tslRevSmoothEverest(0.26, 0.49, rDist);
    valleyCloudMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      fog: false
    });
    valleyCloudMat.colorNode = mix(vec3(0.72, 0.82, 0.92), vec3(0.95, 0.98, 1.0), dens);
    valleyCloudMat.opacityNode = clamp(dens.mul(edgeFade).mul(uValleyOp), 0.0, 0.62);
  } catch (_) {
    valleyCloudMat = new THREE.MeshBasicMaterial({
      color: 0xdce8f4,
      transparent: true,
      opacity: 0.25,
      depthWrite: false
    });
  }
  const valleyCloudGeo = new THREE.PlaneGeometry(460.0, 400.0);
  valleyCloudGeo.rotateX(-Math.PI * 0.5);
  const valleyCloudSea = new THREE.Mesh(valleyCloudGeo, valleyCloudMat);
  valleyCloudSea.position.set(0.0, 4.2, 54.0);
  valleyCloudSea.renderOrder = 2;
  terrainGroup.add(valleyCloudSea);

  // 3. 1989 Origami Paper Airplane & Zero-Stutter Himalayan Blizzard System
  const paperAirplane = createOrigamiPaperAirplane();
  scene.add(paperAirplane.group);

  const snowSystem = buildSnowAndBlizzardSystem(glowTex, isMobile);
  scene.add(snowSystem.group);

  // 4. 5 Clear-Glass 3D Spatial Layer Titles, Phenomena & Troposphere Volumetric Cloud Deck
  const layerTitles = buildLayerGlassTitles();
  scene.add(layerTitles.group);

  const atmoPhenomena = buildAtmosphericLayerPhenomena(glowTex, isMobile);
  scene.add(atmoPhenomena.group);

  const tropoCloudDeck = buildDownlinkCloudBreachSystem({
    cumulusTex,
    billowTex,
    glowTex,
    isMobile
  });
  scene.add(tropoCloudDeck.group);

  // 5. Hard Sci-Fi Altitude-Masked HDR Downlink Laser Shaft
  const downlinkLaserBeam = buildDownlinkHighEnergyBeam({
    glowTex,
    flareTex,
    isMobile
  });
  scene.add(downlinkLaserBeam.group);
  // Keep impactLight directly on scene so toggling downlinkLaserBeam.group.visible NEVER recompiles lights!
  if (downlinkLaserBeam.impactLight) {
    downlinkLaserBeam.group.remove(downlinkLaserBeam.impactLight);
    scene.add(downlinkLaserBeam.impactLight);
  }

  // Pre-allocated Atmospheric Sky Palettes & Scratch Objects (Zero Per-Frame GC)
  const cZenDay = new THREE.Color(0x6fa8dc);
  const cHorDay = new THREE.Color(0xdce8f4);
  const cNadDay = new THREE.Color(0x7c9cbe);

  const cZenSpace = new THREE.Color(0x020612);
  const cHorSpace = new THREE.Color(0x051026);
  const cNadSpace = new THREE.Color(0x020714);

  const cZenThermo = new THREE.Color(0x041a2b);
  const cHorThermo = new THREE.Color(0x0b3b4c);
  const cZenMeso = new THREE.Color(0x161c36);
  const cHorMeso = new THREE.Color(0x3a2d44);
  const cZenStrato = new THREE.Color(0x123262);
  const cHorStrato = new THREE.Color(0x4c7eb0);
  const cZenTropo = new THREE.Color(0x0d2748);
  const cHorTropo = new THREE.Color(0x285680);
  const cZenSanctuary = new THREE.Color(0x031126);
  const cHorSanctuary = new THREE.Color(0x0a2e4e);

  const tmpZen = new THREE.Color();
  const tmpHor = new THREE.Color();
  const tmpNad = new THREE.Color();
  const paperAlignDummy = new THREE.Object3D();

  function syncSkyPosition(cameraPos) {
    if (cameraPos) {
      skyDome.mesh.position.copy(cameraPos);
    }
  }

  function syncResponsiveScale(aspect) {
    const a = Number(aspect) || 1.6;
    responsiveTitleScale = a < 0.95 ? Math.max(0.56, Math.min(0.86, a * 1.15)) : 1.0;
  }

  function updateOrbitalReveal({ t = 0.0, cameraPos = null, reveal01 = 1.0 } = {}) {
    syncSkyPosition(cameraPos);
    const rev = clamp01(reveal01);
    const camY = cameraPos ? cameraPos.y : 20.0;
    const altSpace = smoother01((camY - 46.0) / 56.0);

    terrainGroup.visible = rev > 0.01;
    paperAirplane.group.visible = false;
    paperAirplane.group.scale.setScalar(0.0001);
    snowSystem.update(t, cameraPos, null, 0.0, false);

    layerTitles.group.visible = false;
    atmoPhenomena.group.visible = false;
    tropoCloudDeck.group.visible = false;
    downlinkLaserBeam.update(t, 0.0, 0.0, 0.0, cameraPos);

    tmpZen.copy(cZenDay).lerp(cZenSpace, altSpace);
    tmpHor.copy(cHorDay).lerp(cHorSpace, altSpace);
    tmpNad.copy(cNadDay).lerp(cNadSpace, altSpace);

    skyDome.uZenithCol.value.copy(tmpZen);
    skyDome.uHorizonCol.value.copy(tmpHor);
    skyDome.uNadirCol.value.copy(tmpNad);
    skyDome.uSunGlowStr.value = 0.65 * (1.0 - altSpace);
    if (!skyDome.isTsl) skyDome.mat.color.copy(tmpZen);

    uValleyTime.value = t;
    uValleyOp.value = 0.42 * rev * (1.0 - altSpace);
    if (everestMassif.uHazeCol) everestMassif.uHazeCol.value.copy(tmpHor);
    if (everestMassif.uHazeStrength) {
      everestMassif.uHazeStrength.value = 0.68 * (1.0 - altSpace * 0.55);
    }
  }

  function updatePaperPrologue({ dt = 0.016, t = 0.0, prologueData = null, cameraPos = null } = {}) {
    void dt;
    syncSkyPosition(cameraPos);

    terrainGroup.visible = true;
    layerTitles.group.visible = false;
    atmoPhenomena.group.visible = false;
    tropoCloudDeck.group.visible = false;
    downlinkLaserBeam.update(t, 0.0, 0.0, 0.0, cameraPos);

    skyDome.uZenithCol.value.copy(cZenDay);
    skyDome.uHorizonCol.value.copy(cHorDay);
    skyDome.uNadirCol.value.copy(cNadDay);
    skyDome.uSunGlowStr.value = 0.72;
    if (!skyDome.isTsl) skyDome.mat.color.copy(cZenDay);

    uValleyTime.value = t;
    uValleyOp.value = 0.48;
    if (everestMassif.uHazeCol) everestMassif.uHazeCol.value.copy(cHorDay);
    if (everestMassif.uHazeStrength) everestMassif.uHazeStrength.value = 0.68;

    if (prologueData && prologueData.paperPos && prologueData.paperLook) {
      paperAirplane.group.visible = true;
      paperAirplane.group.scale.setScalar(1.0);
      paperAirplane.group.position.copy(prologueData.paperPos);

      paperAlignDummy.position.copy(prologueData.paperPos);
      paperAlignDummy.lookAt(prologueData.paperLook);
      paperAlignDummy.rotateZ(prologueData.paperRoll || 0.0);
      paperAlignDummy.rotateX(prologueData.paperPitch || 0.0);
      paperAirplane.group.quaternion.copy(paperAlignDummy.quaternion);

      snowSystem.update(
        t,
        cameraPos,
        prologueData.paperPos,
        prologueData.blizzardIntensity || 0.0,
        true
      );
    } else {
      paperAirplane.group.visible = false;
      paperAirplane.group.scale.setScalar(0.0001);
      snowSystem.update(t, cameraPos, null, 0.0, false);
    }
  }

  function updateCinema({
    t = 0.0,
    p = 0.0,
    cameraPos = null,
    dronePos = null,
    sunsetStr = 0.0,
    cobaltStr = 0.0,
    auroraEnv = 0.0,
    darkFactor = 0.0,
    thermoAurora = 0.0,
    mesospherePlasma = 0.0,
    stratoOzone = 0.0,
    tropoCloud = 0.0,
    tropoCloudBreach = 0.0,
    tropoCloudShock = 0.0
  } = {}) {
    void dronePos;
    void sunsetStr;
    void cobaltStr;
    syncSkyPosition(cameraPos);

    const pC = clamp01(p);
    const thEnv = clamp01(thermoAurora);
    const msEnv = clamp01(mesospherePlasma);
    const stEnv = clamp01(stratoOzone);
    const trEnv = clamp01(tropoCloud);
    const trBreach = clamp01(tropoCloudBreach);
    const trShock = clamp01(tropoCloudShock);
    const dk = clamp01(darkFactor);
    const aur = clamp01(auroraEnv);

    paperAirplane.group.visible = false;
    paperAirplane.group.scale.setScalar(0.0001);
    snowSystem.update(t, cameraPos, null, 0.0, false);

    // Show Mount Everest peaks sweeping underneath once inside lower Stratosphere -> Troposphere
    // (curved outer perimeter ensures ZERO straight rectangular edge line!)
    terrainGroup.visible = pC >= 0.44 && pC < 0.72;

    // Seamless 5-Layer Atmospheric Sky Gradient Progression
    tmpZen.copy(cZenSpace);
    tmpHor.copy(cHorSpace);
    tmpNad.copy(cNadSpace);

    tmpZen.lerp(cZenThermo, thEnv * 0.85);
    tmpHor.lerp(cHorThermo, thEnv * 0.88);
    tmpZen.lerp(cZenMeso, msEnv * 0.82);
    tmpHor.lerp(cHorMeso, msEnv * 0.82);
    tmpZen.lerp(cZenStrato, stEnv * 0.90);
    tmpHor.lerp(cHorStrato, stEnv * 0.90);
    tmpZen.lerp(cZenTropo, trEnv * 0.92);
    tmpHor.lerp(cHorTropo, trEnv * 0.92);
    tmpZen.lerp(cZenSanctuary, Math.max(dk, aur * 0.55));
    tmpHor.lerp(cHorSanctuary, Math.max(dk, aur * 0.55));
    tmpNad.copy(tmpZen).lerp(tmpHor, 0.35);

    skyDome.uZenithCol.value.copy(tmpZen);
    skyDome.uHorizonCol.value.copy(tmpHor);
    skyDome.uNadirCol.value.copy(tmpNad);
    skyDome.uSunGlowStr.value = clamp01(stEnv * 0.45 + trEnv * 0.25) * (1.0 - dk);
    if (!skyDome.isTsl) skyDome.mat.color.copy(tmpZen);
    uValleyTime.value = t;
    uValleyOp.value = trEnv * 0.24;
    if (everestMassif.uHazeCol) everestMassif.uHazeCol.value.copy(tmpHor);
    if (everestMassif.uHazeStrength) everestMassif.uHazeStrength.value = 0.56;

    // Update 5 Clear-Glass Layer Titles & Phenomena
    layerTitles.update(t, pC, responsiveTitleScale);
    atmoPhenomena.update(t, pC, cameraPos, thEnv, msEnv, stEnv);

    // Layer 5 Troposphere 360° Volumetric Storm-Blue Cloud-Breach Tunnel
    tropoCloudDeck.update(t, trEnv, trBreach, trShock);

    // High-Energy Hard Sci-Fi Downlink Laser Shaft (Altitude-Masked Vacuum -> Ionized Plasma!)
    const downlinkBeamPow =
      smoother01((pC + 0.02) / 0.05) * (1.0 - smoother01((pC - 0.688) / 0.032));
    downlinkLaserBeam.update(
      t,
      downlinkBeamPow,
      Math.max(msEnv * 0.62, trShock * 0.96),
      Math.max(trEnv * 0.52, trShock),
      cameraPos
    );
  }

  function dispose() {
    try {
      flareTex.dispose();
      cumulusTex.dispose();
      billowTex.dispose();
      skyDome.dispose();
      everestMassif.dispose();
      valleyCloudGeo.dispose();
      valleyCloudMat.dispose();
      if (downlinkLaserBeam.impactLight) scene.remove(downlinkLaserBeam.impactLight);
      snowSystem.dispose();
      layerTitles.dispose();
      atmoPhenomena.dispose();
      downlinkLaserBeam.dispose();
      tropoCloudDeck.dispose();
    } catch (_) {}
  }

  return {
    terrainGroup,
    waitForReady: () => everestMassif.readyPromise,
    syncResponsiveScale,
    updateOrbitalReveal,
    updatePaperPrologue,
    updateCinema,
    dispose
  };
}
