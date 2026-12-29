/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 8B of 10 — 100% Complete Full)
 * Build   : BUILD 20:19 (?v=20261229-1430 — Alpine Snow & Windward Frost
 *           Blanket Across ALL Ground Station Buildings, Roofs, Walkways & GLBs)
 * Features: 1. Ultra-Sharp Earth 8K & Procedural Blue Marble (2048px Mobile /
 *              4096px PC, GPU 4-Tap Unsharp Mask + High-Frequency Micro-Detail
 *              + Worley-FBM Cloud Filaments, Smooth 96–128 Segment Rayleigh Limb)
 *           2. Earth GLB Integrity Guard (auto-rejects Blender Default Cubes,
 *              blank white sheets, baked atmosphere shells & Moon meshes)
 *           3. Space Data Center Exterior Optical Turret Booms + Adjusted Hull
 *              & Relay Anchors -> ZERO Solar-Panel Laser Clipping!
 *           4. Hard Sci-Fi Altitude-Masked TSL HDR Plasma Lasers (Vacuum vs
 *              Atmosphere Ionization, Dual Fresnel Core/Halo, 3D Plasma Noise,
 *              Atmospheric Entry Glow & Dynamic Cloud-Impact PointLight)
 *           5. Hollywood IMAX Stage 3 Volumetric Cloud-Breach (5 Cumulus Layers
 *              + Cirrus + 2 Supersonic Condensation Shock Rings + 18 Billows)
 *           6. Astrophysical Sun with 7-Element Dynamic Optical Lens Flare &
 *              Real-Time Earth Occultation
 *           7. 3D Aerospace PBR AO/PAT Lab (19 Honeycomb Hex Mirrors on Piezo
 *              Actuators + Dual 2-Axis PAT Gimbals + Coudé Bridge) & Wave-1/2
 *              Parallel NASA .GLB Loader (Nadir TDRS, OGS RotY, Gateway Core)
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
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

// ============================================================================
// 1. EXACT 3D SPATIAL ANCHORS (LOCKED 1:1 WITH cameraDirector & everestWorld)
// ============================================================================
const TELEPORT_BASE = new THREE.Vector3(0.0, 14.5, 122.0);
const OGS_DOME_POS = new THREE.Vector3(-2.5, 14.5, 121.0);
const AO_PAT_LAB_POS = new THREE.Vector3(9.4, 14.5, 126.2);
// Ground Station Operations Building mounted on the flat NW alpine terrace (y=14.42m)
// Slightly sunk (-0.27m) so the white concrete slab base sits seamlessly in the snow
// while keeping >= 13.9m clear of the OGS Zenith Uplink Laser!
const STATION_BUILDING_POS = new THREE.Vector3(-14.6, 14.15, 113.8);
const USER_HUB_POS = new THREE.Vector3(-42.0, 5.5, 166.0);
const OPT_EMITTER_POS = new THREE.Vector3(-2.5, 22.8, 121.0);

// LEO TDRS Gateway Satellite (Nadir-facing optical receiver directly above OGS)
const GATEWAY_SAT_POS = new THREE.Vector3(-12.0, 152.0, 120.0);
const GATEWAY_RX_PORT = new THREE.Vector3(-12.0, 150.2, 120.0);
const GATEWAY_TX_PORT = new THREE.Vector3(-10.2, 152.5, 119.5);

// Space Data Center hull offset slightly aft-starboard so ALL 4 lasers fire into
// 100% open space via dedicated exterior optical turret booms — ZERO solar-panel clipping!
const DATA_CENTER_POS = new THREE.Vector3(26.6, 164.4, 116.8);
const DATA_CENTER_RX_PORT = new THREE.Vector3(19.0, 161.6, 117.4);
const DATA_CENTER_DORSAL_PORT = new THREE.Vector3(24.8, 168.8, 112.8);
const DATA_CENTER_AFT_PORT = new THREE.Vector3(33.8, 166.0, 114.6);
// Exact Grazing Return Beam origin locked 1:1 with cameraDirector.js GRAZING_BEAM_START
const DATA_CENTER_TURRET = new THREE.Vector3(16.9, 161.2, 114.0);

// Relay Satellites positioned cleanly above & outward of all solar-wing silhouettes
const RELAY_1_POS = new THREE.Vector3(74.0, 184.0, 92.0);
const RELAY_2_POS = new THREE.Vector3(-52.0, 198.0, 86.0);

// EVA Astronaut Spacewalk & Dynamic Safety Tether Anchors
// Positioned cleanly on the sunlit +Z starboard face of Space Data Center:
//   • >= 10.4m clear of OISL 1 (GATEWAY_TX -> DC_RX)
//   • >= 14.5m clear of Return Laser (DC_TURRET -> DIAMOND_ANCHOR)
//   • >= 17.8m clear of OISL 2/3 & Uplink -> 100% ZERO laser clipping!
const ASTRONAUT_TETHER_ANCHOR = new THREE.Vector3(24.6, 163.2, 120.2);
const ASTRONAUT_BASE_POS = new THREE.Vector3(23.4, 160.6, 126.8);

const DIAMOND_ANCHOR = new THREE.Vector3(0.0, 14.2, -148.0);

// High-angle NASA ISS Orbital Sun Vector (illuminates Earth continents, oceans & cloud tops vibrantly)
const ORBITAL_EARTH_SUN_DIR = new THREE.Vector3(0.56, 0.72, 0.40).normalize();
// Visual Astrophysical Sun placement visible during the 360° Orbital Panorama
const VISUAL_SUN_DIR = new THREE.Vector3(-0.34, 0.24, -0.91).normalize();

// WGSL-Safe Descending Smoothstep (strictly enforces edge0 < edge1)
const tslRevSmooth = (lo, hi, x) => float(1.0).sub(smoothstep(lo, hi, x));

// ============================================================================
// 2. DETERMINISTIC NOISE, MATH & COOPERATIVE FRAME-YIELD HELPERS
// ============================================================================
function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
}

function smoother01(v) {
  const c = clamp01(v);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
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

function fbm2D(xIn, yIn, octaves = 4) {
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

function yieldNextFrame() {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

// ============================================================================
// 3. PROCEDURAL TEXTURES (ANAMORPHIC FLARE, CUMULUS CLOUD, EARTH MAPS, HEX BOKEH)
// ============================================================================
function createAnamorphicFlareTex() {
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

  const cg = ctx.createRadialGradient(128, 32, 1, 128, 32, 26);
  cg.addColorStop(0.0, 'rgba(255,255,255,1.0)');
  cg.addColorStop(0.4, 'rgba(186,230,253,0.45)');
  cg.addColorStop(1.0, 'rgba(56,189,248,0.0)');
  ctx.fillStyle = cg;
  ctx.fillRect(0, 0, 256, 64);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSolarStarburstTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  const cg = ctx.createRadialGradient(128, 128, 2, 128, 128, 118);
  cg.addColorStop(0.00, 'rgba(255, 252, 240, 1.0)');
  cg.addColorStop(0.16, 'rgba(255, 224, 168, 0.72)');
  cg.addColorStop(0.45, 'rgba(255, 166, 84, 0.22)');
  cg.addColorStop(1.00, 'rgba(255, 120, 40, 0.0)');
  ctx.fillStyle = cg;
  ctx.fillRect(0, 0, s, s);

  // 6-blade cinema aperture diffraction spikes
  for (let i = 0; i < 3; i++) {
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate((i * Math.PI) / 3.0 + 0.12);
    const rg = ctx.createLinearGradient(-124, 0, 124, 0);
    rg.addColorStop(0.00, 'rgba(255, 220, 160, 0.0)');
    rg.addColorStop(0.38, 'rgba(255, 238, 200, 0.34)');
    rg.addColorStop(0.50, 'rgba(255, 255, 250, 0.92)');
    rg.addColorStop(0.62, 'rgba(255, 238, 200, 0.34)');
    rg.addColorStop(1.00, 'rgba(255, 220, 160, 0.0)');
    ctx.fillStyle = rg;
    ctx.fillRect(-124, -1.5, 248, 3.0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createHexBokehTex() {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  ctx.save();
  ctx.translate(64, 64);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2.0 + Math.PI / 6.0;
    const x = Math.cos(a) * 52;
    const y = Math.sin(a) * 52;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 54);
  g.addColorStop(0.00, 'rgba(186, 230, 253, 0.16)');
  g.addColorStop(0.76, 'rgba(147, 197, 253, 0.28)');
  g.addColorStop(0.94, 'rgba(224, 242, 254, 0.56)');
  g.addColorStop(1.00, 'rgba(224, 242, 254, 0.0)');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSubtleRainbowRingTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  const g = ctx.createRadialGradient(128, 128, 72, 128, 128, 124);
  g.addColorStop(0.00, 'rgba(255,255,255,0.0)');
  g.addColorStop(0.28, 'rgba(96,165,250,0.0)');
  g.addColorStop(0.46, 'rgba(56,189,248,0.18)');
  g.addColorStop(0.58, 'rgba(52,211,153,0.14)');
  g.addColorStop(0.72, 'rgba(251,191,36,0.15)');
  g.addColorStop(0.84, 'rgba(248,113,113,0.11)');
  g.addColorStop(1.00, 'rgba(248,113,113,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Tileable Worley-FBM Volumetric Cumulus Texture (used for both Stage 3 Cloud-Breach
 * AND high-frequency GPU micro-detail on orbital Earth surfaces & cloud tops!)
 */
function createVolumetricCumulusTex(size = 384) {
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

function createCloudBillowSpriteTex() {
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
      const shade = 218 + Math.round((0.5 - ny * 0.42 + n1 * 0.22) * 37);
      const idx = (y * s + x) * 4;
      d[idx] = Math.min(255, shade);
      d[idx + 1] = Math.min(255, shade + 3);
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

/**
 * Procedural IMAX 70mm Blue Marble Earth Maps (Fallback / Instant Frame-0 Earth):
 *   • Authentic Asia–Thailand–Europe–Africa–Americas–Australia continental silhouettes
 *   • Deep sapphire bathymetry, desert ochre, emerald forests & Himalayan/polar snow
 *   • Dedicated Ocean/Night-City Mask & swirling cyclone cumulus cloud layer
 */
function createImaxEarthMaps(isMobile = false) {
  const w = isMobile ? 1536 : 2048;
  const h = isMobile ? 768 : 1024;

  const albCv = document.createElement('canvas');
  albCv.width = w;
  albCv.height = h;
  const albCtx = albCv.getContext('2d');
  const albImg = albCtx.createImageData(w, h);
  const ad = albImg.data;

  const maskCv = document.createElement('canvas');
  maskCv.width = w;
  maskCv.height = h;
  const maskCtx = maskCv.getContext('2d');
  const maskImg = maskCtx.createImageData(w, h);
  const md = maskImg.data;

  const cldCv = document.createElement('canvas');
  cldCv.width = w;
  cldCv.height = h;
  const cldCtx = cldCv.getContext('2d');
  const cldImg = cldCtx.createImageData(w, h);
  const cd = cldImg.data;

  const continents = [
    { lon:  96, lat:  46, rx: 46, ry: 22, w: 1.05 },
    { lon:  62, lat:  52, rx: 32, ry: 18, w: 0.96 },
    { lon:  20, lat:  50, rx: 22, ry: 13, w: 0.88 },
    { lon:  78, lat:  22, rx: 14, ry: 13, w: 0.92 },
    { lon: 102, lat:  15, rx: 12, ry: 12, w: 0.94 },
    { lon: 114, lat:  32, rx: 18, ry: 14, w: 0.96 },
    { lon: 116, lat:  -2, rx: 18, ry:  7, w: 0.72 },
    { lon:  45, lat:  24, rx: 13, ry: 10, w: 0.92 },
    { lon:  18, lat:  12, rx: 24, ry: 16, w: 1.02 },
    { lon:  25, lat: -14, rx: 15, ry: 18, w: 0.96 },
    { lon: 134, lat: -25, rx: 19, ry: 12, w: 0.94 },
    { lon: -102, lat: 46, rx: 32, ry: 18, w: 1.00 },
    { lon: -94, lat:  22, rx: 12, ry: 10, w: 0.82 },
    { lon: -60, lat: -14, rx: 16, ry: 20, w: 0.98 },
    { lon: -66, lat: -38, rx:  9, ry: 14, w: 0.84 },
    { lon: -42, lat:  72, rx: 16, ry:  9, w: 0.92 }
  ];

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const lat = 90.0 - v * 180.0;
    const absLat = Math.abs(lat);
    const polarIce = smoother01((absLat - 68.0) / 14.0);

    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const lon = u * 360.0 - 180.0;

      let contVal = 0.0;
      for (let c = 0; c < continents.length; c++) {
        const ct = continents[c];
        let dLon = lon - ct.lon;
        if (dLon > 180.0) dLon -= 360.0;
        if (dLon < -180.0) dLon += 360.0;
        const dLat = lat - ct.lat;
        const d2 = (dLon * dLon) / (ct.rx * ct.rx) + (dLat * dLat) / (ct.ry * ct.ry);
        if (d2 < 3.5) {
          contVal += Math.exp(-d2 * 1.15) * ct.w;
        }
      }

      const nx = tileableNoise2D(u, v, 8, 1.2) * 0.52 +
                 tileableNoise2D(u, v, 18, 2.7) * 0.30 +
                 tileableNoise2D(u, v, 38, 4.9) * 0.18;
      const microN = tileableNoise2D(u, v, 72, 7.1);

      const landField = contVal + (nx - 0.48) * 0.82;
      const isLand = landField > 0.44 || polarIce > 0.55;
      const coastShelf = clamp01((0.44 - landField) / 0.16);

      let r = 0;
      let g = 0;
      let b = 0;
      let oceanMask = 0;
      let cityGlow = 0;

      if (!isLand) {
        oceanMask = 255;
        const shelfT = Math.pow(1.0 - coastShelf, 2.2);
        const depthVar = (nx - 0.5) * 18.0;
        r = 10 + shelfT * 18 + depthVar * 0.3;
        g = 46 + shelfT * 62 + depthVar * 0.5;
        b = 118 + shelfT * 52 + depthVar * 0.8;
      } else {
        const elev = clamp01((landField - 0.44) / 0.72);
        const desertBand =
          Math.exp(-Math.pow((absLat - 25.0) / 11.5, 2.0)) *
          clamp01(0.45 + (nx - 0.42) * 1.45);
        const lushBand = clamp01(1.0 - desertBand * 1.15 - polarIce);
        const snowPeak = clamp01(polarIce + smoother01((elev - 0.66) / 0.24));

        const vegR = 36 + microN * 26 + elev * 28;
        const vegG = 86 + microN * 34 + elev * 16;
        const vegB = 42 + microN * 18;

        const desR = 178 + microN * 30;
        const desG = 148 + microN * 24;
        const desB = 104 + microN * 18;

        const lr = vegR * lushBand + desR * desertBand + (1.0 - lushBand - desertBand) * 92;
        const lg = vegG * lushBand + desG * desertBand + (1.0 - lushBand - desertBand) * 96;
        const lb = vegB * lushBand + desB * desertBand + (1.0 - lushBand - desertBand) * 86;

        r = lr * (1.0 - snowPeak) + 236 * snowPeak;
        g = lg * (1.0 - snowPeak) + 242 * snowPeak;
        b = lb * (1.0 - snowPeak) + 248 * snowPeak;

        if (absLat < 58.0 && elev < 0.42 && snowPeak < 0.25) {
          const cityNoise = tileableNoise2D(u, v, 56, 9.3) * microN;
          if (cityNoise > 0.44) {
            cityGlow = Math.min(255, Math.round((cityNoise - 0.44) * 520));
          }
        }
      }

      const idx = (py * w + px) * 4;
      ad[idx] = Math.max(0, Math.min(255, Math.round(r)));
      ad[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      ad[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      ad[idx + 3] = 255;

      md[idx] = oceanMask;
      md[idx + 1] = cityGlow;
      md[idx + 2] = Math.round(polarIce * 255);
      md[idx + 3] = 255;

      const swirlU = u + Math.sin(v * Math.PI * 6.0 + nx * 4.2) * 0.045;
      const cMacro =
        tileableNoise2D(swirlU, v, 7, 3.3) * 0.46 +
        tileableNoise2D(swirlU + 0.13, v, 17, 5.1) * 0.34 +
        tileableNoise2D(swirlU, v, 37, 8.4) * 0.20;
      const tradeBands = 0.72 + 0.28 * Math.cos(lat * 0.11);
      const cldVal = clamp01((cMacro * tradeBands - 0.37) / 0.40);
      const cByte = Math.round(Math.pow(cldVal, 1.15) * 255);
      cd[idx] = cByte;
      cd[idx + 1] = cByte;
      cd[idx + 2] = cByte;
      cd[idx + 3] = cByte;
    }
  }

  albCtx.putImageData(albImg, 0, 0);
  maskCtx.putImageData(maskImg, 0, 0);
  cldCtx.putImageData(cldImg, 0, 0);

  const albedoTex = new THREE.CanvasTexture(albCv);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.ClampToEdgeWrapping;
  albedoTex.anisotropy = 8;
  albedoTex.needsUpdate = true;

  const maskTex = new THREE.CanvasTexture(maskCv);
  maskTex.colorSpace = THREE.NoColorSpace;
  maskTex.wrapS = THREE.RepeatWrapping;
  maskTex.wrapT = THREE.ClampToEdgeWrapping;
  maskTex.anisotropy = 8;
  maskTex.needsUpdate = true;

  const cloudTex = new THREE.CanvasTexture(cldCv);
  cloudTex.colorSpace = THREE.NoColorSpace;
  cloudTex.wrapS = THREE.RepeatWrapping;
  cloudTex.wrapT = THREE.ClampToEdgeWrapping;
  cloudTex.anisotropy = 8;
  cloudTex.needsUpdate = true;

  return { albedoTex, maskTex, cloudTex };
}

async function maybeDownscaleTextureAsync(tex, maxDim = 2048) {
  if (!tex || !tex.image) return tex;
  const img = tex.image;
  const w = img.width || img.naturalWidth || 0;
  const h = img.height || img.naturalHeight || 0;
  if (w <= 0 || h <= 0) return tex;
  if (Math.max(w, h) <= maxDim) {
    tex.anisotropy = Math.max(tex.anisotropy || 1, 8);
    return tex;
  }

  try {
    const scale = maxDim / Math.max(w, h);
    const nw = Math.max(64, Math.round((w * scale) / 2) * 2);
    const nh = Math.max(64, Math.round((h * scale) / 2) * 2);

    // Prefer off-main-thread createImageBitmap resizing to eliminate main-thread frame hitch!
    if (typeof createImageBitmap === 'function') {
      try {
        const bmp = await createImageBitmap(img, {
          resizeWidth: nw,
          resizeHeight: nh,
          resizeQuality: 'high'
        });
        const outBmp = new THREE.Texture(bmp);
        outBmp.colorSpace = tex.colorSpace || THREE.SRGBColorSpace;
        outBmp.wrapS = tex.wrapS;
        outBmp.wrapT = tex.wrapT;
        outBmp.flipY = tex.flipY;
        outBmp.anisotropy = 8;
        outBmp.needsUpdate = true;
        return outBmp;
      } catch (_) {}
    }

    const cv = document.createElement('canvas');
    cv.width = nw;
    cv.height = nh;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, nw, nh);

    const out = new THREE.CanvasTexture(cv);
    out.colorSpace = tex.colorSpace || THREE.SRGBColorSpace;
    out.wrapS = tex.wrapS;
    out.wrapT = tex.wrapT;
    out.flipY = tex.flipY;
    out.anisotropy = 8;
    out.needsUpdate = true;
    return out;
  } catch (_) {
    return tex;
  }
}

function probeTextureStats(tex) {
  if (!tex || !tex.image) return { isBlankSolid: false, avgLuma: 0.5, variance: 0.2 };
  try {
    const cv = document.createElement('canvas');
    cv.width = 32;
    cv.height = 32;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(tex.image, 0, 0, 32, 32);
    const data = ctx.getImageData(0, 0, 32, 32).data;
    let sum = 0;
    let sumSq = 0;
    const n = 32 * 32;
    for (let i = 0; i < data.length; i += 4) {
      const l = (data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114) / 255.0;
      sum += l;
      sumSq += l * l;
    }
    const mean = sum / n;
    const variance = Math.max(0, sumSq / n - mean * mean);
    return {
      isBlankSolid: variance < 0.0004,
      avgLuma: mean,
      variance
    };
  } catch (_) {
    return { isBlankSolid: false, avgLuma: 0.5, variance: 0.2 };
  }
}

// ============================================================================
// 4. TSL ULTRA-SHARP EARTH 8K, CLOUD FILAMENT & 2-LAYER RAYLEIGH LIMB SHADERS
// ============================================================================
function createTslImaxEarthMaterial({ albedoTex, maskTex, cloudTex, detailTex, uSunDir }) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const H = normalize(L.add(V));

    const alb = texture(albedoTex, pUv).rgb;
    const msk = texture(maskTex, pUv);
    const oceanMask = msk.r;
    const nightCities = msk.g;
    const cloudShadow = texture(cloudTex, pUv.add(vec2(0.0028, -0.0018))).r;

    let microRelief = float(0.0);
    if (detailTex) {
      const m1 = texture(detailTex, pUv.mul(vec2(36.0, 18.0))).g;
      const m2 = texture(detailTex, pUv.mul(vec2(84.0, 42.0))).r;
      microRelief = m1
        .mul(0.55)
        .add(m2.mul(0.45))
        .sub(0.5)
        .mul(mix(float(0.16), float(0.05), oceanMask));
    }

    const ndlRaw = dot(N, L);
    const dayFactor = smoothstep(-0.14, 0.22, ndlRaw);
    const diffLit = clamp(ndlRaw.mul(0.88).add(0.18), 0.04, 1.0);
    const twilight = exp(ndlRaw.mul(ndlRaw).mul(-28.0)).mul(0.42);

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fres = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.4));

    const ndh = max(float(0.0001), dot(N, H));
    const sunGlint = pow(ndh, float(52.0))
      .mul(oceanMask)
      .mul(dayFactor)
      .mul(float(1.0).sub(cloudShadow.mul(0.85)))
      .mul(0.46);

    const shadowMul = float(1.0).sub(cloudShadow.mul(0.36));
    const dayCol = max(vec3(0.0), alb.add(vec3(microRelief)))
      .mul(diffLit)
      .mul(shadowMul)
      .mul(1.06);
    const twilightCol = vec3(0.88, 0.40, 0.14).mul(twilight).mul(0.38);
    const nightCol = vec3(0.006, 0.015, 0.042)
      .add(vec3(1.0, 0.74, 0.34).mul(nightCities).mul(0.92))
      .mul(float(1.0).sub(dayFactor));

    const atmoVeil = vec3(0.14, 0.46, 0.92).mul(fres).mul(float(0.14).add(dayFactor.mul(0.48)));

    const finalRgb = clamp(
      dayCol
        .add(twilightCol)
        .add(nightCol)
        .add(vec3(0.92, 0.96, 1.0).mul(sunGlint))
        .add(atmoVeil),
      vec3(0.0),
      vec3(0.90)
    );

    const mat = new THREE.MeshBasicNodeMaterial({ fog: false });
    mat.colorNode = finalRgb;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshStandardMaterial({
        map: albedoTex,
        roughness: 0.72,
        metalness: 0.08,
        fog: false
      }),
      isTsl: false
    };
  }
}

function createTslGlbEarthSurfaceMaterial({ mapTex, nightTex, detailTex, uSunDir }) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const H = normalize(L.add(V));

    const albCenter = texture(mapTex, pUv).rgb;
    const albBlur = texture(mapTex, pUv.add(vec2(0.00045, 0.0)))
      .rgb.add(texture(mapTex, pUv.sub(vec2(0.00045, 0.0))).rgb)
      .add(texture(mapTex, pUv.add(vec2(0.0, 0.00090))).rgb)
      .add(texture(mapTex, pUv.sub(vec2(0.0, 0.00090))).rgb)
      .mul(0.25);
    const albRaw = clamp(albCenter.add(albCenter.sub(albBlur).mul(0.55)), vec3(0.0), vec3(1.0));

    const luma = dot(albRaw, vec3(0.2126, 0.7152, 0.0722));
    const blueDom = albRaw.b.sub(max(albRaw.r, albRaw.g));
    const oceanAuto = clamp(
      smoothstep(0.015, 0.14, blueDom).mul(tslRevSmooth(0.36, 0.62, luma)),
      0.0,
      1.0
    );

    let microDetail = float(0.0);
    if (detailTex) {
      const dA = texture(detailTex, pUv.mul(vec2(42.0, 21.0))).g;
      const dB = texture(detailTex, pUv.mul(vec2(96.0, 48.0))).r;
      microDetail = dA
        .mul(0.55)
        .add(dB.mul(0.45))
        .sub(0.5)
        .mul(mix(float(0.14), float(0.045), oceanAuto));
    }

    const vibrant = mix(vec3(luma), albRaw, float(1.22)).add(vec3(microDetail));
    const sapphireBoost = mix(
      vibrant,
      vibrant.mul(vec3(0.74, 0.95, 1.32)).add(vec3(0.0, 0.020, 0.075)),
      oceanAuto.mul(0.86)
    );

    const ndlRaw = dot(N, L);
    const dayFactor = smoothstep(-0.12, 0.22, ndlRaw);
    const diffLit = clamp(ndlRaw.mul(0.84).add(0.20), 0.04, 1.0);
    const twilight = exp(ndlRaw.mul(ndlRaw).mul(-26.0)).mul(0.34);

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fres = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.5));
    const ndh = max(float(0.0001), dot(N, H));
    const sunGlint = pow(ndh, float(56.0)).mul(oceanAuto).mul(dayFactor).mul(0.40);

    const dayCol = max(vec3(0.0), sapphireBoost).mul(diffLit);
    const twilightCol = vec3(0.88, 0.42, 0.16).mul(twilight).mul(0.30);

    let nightCol = vec3(0.006, 0.015, 0.044).mul(float(1.0).sub(dayFactor));
    if (nightTex) {
      const nSample = texture(nightTex, pUv).rgb;
      const nLuma = dot(nSample, vec3(0.33, 0.34, 0.33));
      nightCol = nightCol.add(
        vec3(1.0, 0.76, 0.38)
          .mul(smoothstep(0.16, 0.72, nLuma))
          .mul(float(1.0).sub(dayFactor))
          .mul(0.85)
      );
    }

    const atmoVeil = vec3(0.14, 0.48, 0.94).mul(fres).mul(float(0.14).add(dayFactor.mul(0.46)));
    const finalRgb = clamp(
      dayCol
        .add(twilightCol)
        .add(nightCol)
        .add(vec3(0.92, 0.96, 1.0).mul(sunGlint))
        .add(atmoVeil),
      vec3(0.0),
      vec3(0.90)
    );

    const mat = new THREE.MeshBasicNodeMaterial({ fog: false });
    mat.colorNode = finalRgb;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshStandardMaterial({
        map: mapTex,
        roughness: 0.75,
        metalness: 0.05,
        fog: false
      }),
      isTsl: false
    };
  }
}

function createTslImaxCloudMaterial({ cloudTex, detailTex, uSunDir, uVis }) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const L = normalize(uSunDir);
    const cld = texture(cloudTex, pUv);

    const cldLuma = dot(cld.rgb, vec3(0.299, 0.587, 0.114));
    let rawDens = cldLuma.mul(cld.a);
    let billowRelief = float(0.5);

    if (detailTex) {
      const fA = texture(detailTex, pUv.mul(vec2(26.0, 13.0)));
      const fB = texture(detailTex, pUv.mul(vec2(62.0, 31.0)));
      const fineWisp = fA.r.mul(0.56).add(fB.g.mul(0.44));
      rawDens = clamp(
        rawDens.mul(float(0.66).add(fineWisp.mul(0.68))).sub(float(0.04)),
        0.0,
        1.0
      );
      billowRelief = fA.b.mul(0.65).add(fB.r.mul(0.35));
    }

    const dens = smoothstep(0.11, 0.72, rawDens);

    const ndl = dot(N, L);
    const dayFactor = smoothstep(-0.14, 0.28, ndl);
    const litShade = clamp(
      ndl.mul(0.66).add(0.36).add(billowRelief.sub(0.5).mul(0.18)),
      0.12,
      1.0
    );
    const twilight = exp(ndl.mul(ndl).mul(-24.0)).mul(0.32);

    const cloudCol = clamp(
      mix(vec3(0.14, 0.24, 0.42), vec3(0.88, 0.91, 0.95), dayFactor)
        .mul(litShade)
        .add(vec3(0.92, 0.56, 0.28).mul(twilight).mul(0.30)),
      vec3(0.0),
      vec3(0.88)
    );
    const finalAlpha = clamp(dens.mul(0.82).mul(uVis), 0.0, 0.82);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      fog: false
    });
    mat.colorNode = cloudCol;
    mat.opacityNode = finalAlpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshBasicMaterial({
        map: cloudTex,
        color: 0xe6f0fa,
        transparent: true,
        opacity: 0.52,
        depthWrite: false,
        fog: false
      }),
      isTsl: false
    };
  }
}

function buildImaxRayleighLimb(earthRadius, uSunDir, isMobile = false) {
  const group = new THREE.Group();
  const segW = isMobile ? 96 : 128;
  const segH = isMobile ? 64 : 80;

  const innerGeo = new THREE.SphereGeometry(earthRadius * 1.014, segW, segH);
  let innerMat;
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const rim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(4.2));
    const sunSide = smoothstep(-0.26, 0.45, dot(N, L));

    const innerCol = mix(vec3(0.14, 0.46, 0.96), vec3(0.62, 0.86, 1.0), rim);
    innerMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    innerMat.colorNode = innerCol.mul(float(0.55).add(sunSide.mul(0.68)));
    innerMat.opacityNode = clamp(rim.mul(float(0.28).add(sunSide.mul(0.56))), 0.0, 0.82);
  } catch (_) {
    innerMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  innerMesh.renderOrder = 3;
  group.add(innerMesh);

  const outerGeo = new THREE.SphereGeometry(earthRadius * 1.034, segW, segH);
  let outerMat;
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = normalize(uSunDir);
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const softBand = pow(max(float(0.0001), ndv), float(2.2))
      .mul(pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.8)))
      .mul(18.0);
    const sunSide = smoothstep(-0.22, 0.48, dot(N, L));

    outerMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    outerMat.colorNode = vec3(0.18, 0.56, 1.0).mul(float(0.42).add(sunSide.mul(0.58)));
    outerMat.opacityNode = clamp(softBand.mul(float(0.22).add(sunSide.mul(0.46))), 0.0, 0.62);
  } catch (_) {
    outerMat = new THREE.MeshBasicMaterial({
      color: 0x1d4ed8,
      transparent: true,
      opacity: 0.14,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  outerMesh.renderOrder = 3;
  group.add(outerMesh);

  return group;
}

// ============================================================================
// 5. ASTROPHYSICAL SUN WITH 7-ELEMENT DYNAMIC OPTICAL LENS FLARE & OCCULTATION
// ============================================================================
function buildAstrophysicalSunSystem({ glowTex, flareTex }) {
  const group = new THREE.Group();
  group.visible = false;

  const starburstTex = createSolarStarburstTex();
  const hexBokehTex = createHexBokehTex();
  const rainbowRingTex = createSubtleRainbowRingTex();

  const sunDist = 780.0;
  const sunWorldPos = DATA_CENTER_POS.clone().addScaledVector(VISUAL_SUN_DIR, sunDist);

  // Photosphere HDR Core + Solar Corona + 6-Blade Cinema Starburst
  const discMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xfff8ea,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const discSprite = new THREE.Sprite(discMat);
  discSprite.position.copy(sunWorldPos);
  discSprite.scale.set(42.0, 42.0, 1.0);
  discSprite.renderOrder = 2;
  group.add(discSprite);

  const starMat = new THREE.SpriteMaterial({
    map: starburstTex,
    color: 0xffdfaa,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const starSprite = new THREE.Sprite(starMat);
  starSprite.position.copy(sunWorldPos);
  starSprite.scale.set(168.0, 168.0, 1.0);
  starSprite.renderOrder = 2;
  group.add(starSprite);

  // 7-Element Camera-Axis Optical Lens Flare Ghosts (subtle Panavision AR-coated look)
  const flareSpecs = [
    { tex: flareTex,       tPos:  1.00, sx: 13.5, sy: 0.78, col: 0x93c5fd, op: 0.44 },
    { tex: rainbowRingTex, tPos:  0.62, sx:  3.5, sy: 3.50, col: 0xffffff, op: 0.14 },
    { tex: hexBokehTex,    tPos:  0.28, sx:  1.4, sy: 1.40, col: 0xbae6fd, op: 0.14 },
    { tex: hexBokehTex,    tPos: -0.22, sx:  1.0, sy: 1.00, col: 0x7dd3fc, op: 0.12 },
    { tex: hexBokehTex,    tPos: -0.58, sx:  1.9, sy: 1.90, col: 0x60a5fa, op: 0.11 },
    { tex: glowTex,        tPos: -0.86, sx:  1.2, sy: 1.20, col: 0xfde68a, op: 0.12 },
    { tex: rainbowRingTex, tPos: -1.18, sx:  2.4, sy: 2.40, col: 0xbae6fd, op: 0.08 }
  ];

  const ghosts = flareSpecs.map((fs) => {
    const mat = new THREE.SpriteMaterial({
      map: fs.tex,
      color: fs.col,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      depthTest: false,
      fog: false
    });
    const sp = new THREE.Sprite(mat);
    sp.scale.set(fs.sx, fs.sy, 1.0);
    sp.renderOrder = 12;
    sp.frustumCulled = false;
    group.add(sp);
    return { sp, mat, spec: fs };
  });

  const camFwd = new THREE.Vector3();
  const toSun = new THREE.Vector3();
  const toEarth = new THREE.Vector3();
  const sunNdc = new THREE.Vector3();
  const ghostNdc = new THREE.Vector3();
  let smoothGlare = 0.0;

  return {
    group,
    getGlare: () => smoothGlare,
    update({ t, camera, earthCenter, earthRadius, spaceVis = 0.0 }) {
      const sv = clamp01(spaceVis);
      if (sv <= 0.01 || !camera) {
        group.visible = false;
        smoothGlare *= 0.85;
        return;
      }
      group.visible = true;

      const shimmer = 0.94 + 0.06 * Math.sin(t * 2.4);
      discMat.opacity = sv * 0.96;
      starMat.opacity = sv * 0.72 * shimmer;

      // Real-time Ray-Sphere Earth Occultation Check (Sun disappears cleanly behind Earth!)
      toSun.subVectors(sunWorldPos, camera.position);
      const distSun = Math.max(1.0, toSun.length());
      toSun.divideScalar(distSun);

      let occultation = 1.0;
      if (earthCenter && earthRadius > 1.0) {
        toEarth.subVectors(earthCenter, camera.position);
        const proj = toEarth.dot(toSun);
        if (proj > 0.0 && proj < distSun) {
          const perpSq = toEarth.lengthSq() - proj * proj;
          const rClear = earthRadius * 0.985;
          const rSoft = earthRadius * 1.028;
          const perpDist = Math.sqrt(Math.max(0.0, perpSq));
          occultation = smoother01((perpDist - rClear) / Math.max(1.0, rSoft - rClear));
        }
      }

      camera.getWorldDirection(camFwd);
      sunNdc.copy(sunWorldPos).project(camera);

      // Strict Viewport Bounds Check: ONLY display lens-flare hex bokeh when the Sun
      // is actually visible in (or grazing the edge of) the frame — ZERO stuck ghosts!
      const inFront = sunNdc.z > -1.0 && sunNdc.z < 1.0 && camFwd.dot(toSun) > 0.42;
      const ndcEdge = Math.max(Math.abs(sunNdc.x), Math.abs(sunNdc.y));
      const onScreenMask = inFront ? 1.0 - smoother01((ndcEdge - 0.78) / 0.34) : 0.0;
      const facing = clamp01((camFwd.dot(toSun) - 0.42) / 0.48);
      const targetGlare = sv * occultation * facing * onScreenMask;
      smoothGlare += (targetGlare - smoothGlare) * 0.28;

      if (smoothGlare > 0.006 && onScreenMask > 0.005) {
        for (let i = 0; i < ghosts.length; i++) {
          const g = ghosts[i];
          ghostNdc.set(sunNdc.x * g.spec.tPos, sunNdc.y * g.spec.tPos, 0.5);
          ghostNdc.unproject(camera);
          // Place ghost cleanly on a virtual optical plane 14m in front of camera
          ghostNdc.sub(camera.position).normalize().multiplyScalar(14.0).add(camera.position);
          g.sp.position.copy(ghostNdc);
          const op = clamp01(smoothGlare * g.spec.op * shimmer);
          g.sp.visible = op > 0.004;
          g.mat.opacity = op;
        }
      } else {
        if (smoothGlare < 0.002) smoothGlare = 0.0;
        for (let i = 0; i < ghosts.length; i++) {
          ghosts[i].sp.visible = false;
          ghosts[i].mat.opacity = 0.0;
        }
      }
    },
    dispose() {
      starburstTex.dispose();
      hexBokehTex.dispose();
      rainbowRingTex.dispose();
      discMat.dispose();
      starMat.dispose();
      ghosts.forEach((g) => g.mat.dispose());
    }
  };
}

// ============================================================================
// 6. HARD SCI-FI ALTITUDE-MASKED TSL HDR LASERS (VACUUM VS ATMOSPHERE PLASMA)
//    • Dual Fresnel Falloff: pow(|N·V|, 4.5) razor core + pow(|N·V|, 1.8) halo
//    • Altitude Masking: quiet & cold in vacuum (blinding lens flare at port),
//      exploding into HDR ionized plasma (RGB > 6.0) inside Earth's atmosphere!
//    • Optional Atmospheric Entry Glow Billboard + Dynamic Impact PointLight
// ============================================================================
function buildHighEnergyUplinkLaser({
  startPos,
  endPos,
  coreHex = 0xeef8ff,
  sheathHex = 0x38bdf8,
  coreRadius = 0.20,
  sheathRadius = 0.78,
  includeAirCone = false,
  planetCenter = null,
  planetRadius = 385.0,
  atmosphereHeight = 26.0,
  isVacuumLink = false,
  entryPoint = null,
  impactLightPos = null,
  glowTex,
  flareTex,
  isMobile = false
}) {
  const dirVec = new THREE.Vector3().subVectors(endPos, startPos);
  const totalLen = Math.max(0.1, dirVec.length());
  const midPt = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
  const normDir = dirVec.clone().normalize();
  const beamQuat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normDir);

  const group = new THREE.Group();
  group.visible = false;
  group.scale.setScalar(0.0001);

  const uTime = uniform(0.0);
  const uPower = uniform(0.0);
  const uSurge = uniform(0.0);
  const uPlanetCenter = uniform(
    planetCenter ? planetCenter.clone() : new THREE.Vector3(0.0, -263.0, 118.0)
  );
  const uPlanetRadius = uniform(planetRadius);
  const uAtmoHeight = uniform(Math.max(1.0, atmosphereHeight));

  const cCore = new THREE.Color(coreHex);
  const cSheath = new THREE.Color(sheathHex);
  // True HDR RGB multipliers (> 1.20) to drive Selective HDR Bloom strictly on the beam
  const coreHdrVec = vec3(cCore.r * 5.6, cCore.g * 7.4, cCore.b * 10.6);
  const outerHdrVec = vec3(cSheath.r * 1.45, cSheath.g * 2.25, cSheath.b * 4.40);

  // 1. Hard Sci-Fi Dual-Fresnel HDR Plasma Core with Altitude Masking & 3D Ionization Turbulence
  let coreMat;
  let coreIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const coreFalloff = pow(max(float(0.0001), ndv), float(4.5));
    const haloFalloff = pow(max(float(0.0001), ndv), float(1.8));
    const endFade = smoothstep(0.0, 0.025, pUv.y).mul(tslRevSmooth(0.965, 1.0, pUv.y));

    const distToPlanet = length(positionWorld.sub(uPlanetCenter));
    const altitude = distToPlanet.sub(uPlanetRadius);
    const atmoFactor = isVacuumLink
      ? float(0.0)
      : float(1.0).sub(smoothstep(float(0.0), uAtmoHeight, altitude));
    const atmoVis = isVacuumLink
      ? float(0.28)
      : mix(float(0.18), float(1.0), pow(max(float(0.0001), atmoFactor), float(1.45)));

    const turbA = sin(
      pUv.y.mul(48.0).sub(uTime.mul(36.0)).add(pUv.x.mul(12.5663)).add(positionWorld.z.mul(0.14))
    );
    const turbB = cos(
      pUv.y.mul(84.0).sub(uTime.mul(54.0)).sub(positionWorld.x.mul(0.28)).add(uTime.mul(4.5))
    );
    const plasmaNoise = turbA.mul(0.55).add(turbB.mul(0.45)).mul(0.5).add(0.5);
    const highFreqPulse = sin(uTime.mul(56.0).add(pUv.y.mul(22.0))).mul(0.14).add(0.86);

    const hdrCol = mix(outerHdrVec, coreHdrVec, coreFalloff)
      .mul(float(1.0).add(plasmaNoise.mul(0.42).mul(atmoFactor)).add(uSurge.mul(0.65)))
      .mul(highFreqPulse);

    const coreAlpha = clamp(
      haloFalloff.mul(0.48).add(coreFalloff.mul(0.88)).mul(atmoVis).mul(endFade).mul(uPower),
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
      color: coreHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadius * 0.92, coreRadius * 0.85, totalLen, 16, 1, true),
    coreMat
  );
  coreMesh.position.copy(midPt);
  coreMesh.quaternion.copy(beamQuat);
  coreMesh.renderOrder = 6;
  coreMesh.frustumCulled = false;
  group.add(coreMesh);

  // 2. Altitude-Masked Ionization Plasma Sheath (fades cleanly to near-invisible in space vacuum!)
  let sheathMat;
  let sheathIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const softEdge = pow(max(float(0.0001), ndv), float(2.65));
    const endFade = smoothstep(0.0, 0.035, pUv.y).mul(tslRevSmooth(0.955, 1.0, pUv.y));

    const distToPlanet = length(positionWorld.sub(uPlanetCenter));
    const altitude = distToPlanet.sub(uPlanetRadius);
    const atmoFactor = isVacuumLink
      ? float(0.0)
      : float(1.0).sub(smoothstep(float(0.0), uAtmoHeight, altitude));
    const sheathMask = isVacuumLink
      ? float(0.11)
      : mix(float(0.055), float(0.92), pow(max(float(0.0001), atmoFactor), float(1.55)));

    const helixA = sin(pUv.x.mul(18.8495).add(pUv.y.mul(44.0)).sub(uTime.mul(28.0)))
      .mul(0.5)
      .add(0.5);
    const helixB = sin(pUv.x.mul(-12.5663).add(pUv.y.mul(28.0)).sub(uTime.mul(20.0)))
      .mul(0.5)
      .add(0.5);
    const energyStrands = pow(max(float(0.0001), helixA.mul(0.6).add(helixB.mul(0.4))), float(2.2));

    const sheathCol = mix(
      vec3(cSheath.r, cSheath.g, cSheath.b),
      vec3(cCore.r, cCore.g, cCore.b),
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
      color: sheathHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const sheathMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(sheathRadius, sheathRadius * 0.82, totalLen, 16, 1, true),
    sheathMat
  );
  sheathMesh.position.copy(midPt);
  sheathMesh.quaternion.copy(beamQuat);
  sheathMesh.renderOrder = 6;
  sheathMesh.frustumCulled = false;
  group.add(sheathMesh);

  // 3. Optional Lower-Atmosphere Rayleigh Air-Scattering Cone
  let airConeMat = null;
  let airConeIsTsl = false;
  if (includeAirCone) {
    const airEnd = new THREE.Vector3().lerpVectors(startPos, endPos, 0.46);
    const airMid = new THREE.Vector3().addVectors(startPos, airEnd).multiplyScalar(0.5);
    const airLen = startPos.distanceTo(airEnd);
    try {
      const pUv = uv();
      const N = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));
      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      const softRayleigh = pow(max(float(0.0001), ndv), float(2.45));
      const altDecay = smoothstep(0.0, 0.14, pUv.y).mul(tslRevSmooth(0.42, 1.0, pUv.y));
      const turb = sin(pUv.y.mul(18.0).sub(uTime.mul(12.0))).mul(0.14).add(0.86);

      airConeMat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      airConeMat.colorNode = vec3(0.24, 0.78, 1.38).mul(turb).mul(float(1.0).add(uSurge.mul(0.58)));
      airConeMat.opacityNode = clamp(softRayleigh.mul(altDecay).mul(uPower).mul(0.32), 0.0, 0.42);
      airConeIsTsl = true;
    } catch (_) {
      airConeMat = new THREE.MeshBasicMaterial({
        color: sheathHex,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      });
    }
    const airConeMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(2.45, 0.92, airLen, 16, 1, true),
      airConeMat
    );
    airConeMesh.position.copy(airMid);
    airConeMesh.quaternion.copy(beamQuat);
    airConeMesh.renderOrder = 5;
    airConeMesh.frustumCulled = false;
    group.add(airConeMesh);
  }

  // 4. Compression Energy Shock Collars (suppressed on vacuum links for Hard Sci-Fi realism)
  const collarCount = isVacuumLink ? 0 : isMobile ? 3 : 5;
  const collarGeo = collarCount > 0 ? new THREE.TorusGeometry(sheathRadius * 1.06, 0.040, 8, 28) : null;
  if (collarGeo) collarGeo.rotateX(Math.PI * 0.5);
  const collars = [];
  for (let c = 0; c < collarCount; c++) {
    const cMat = new THREE.MeshBasicMaterial({
      color: c % 2 === 0 ? coreHex : sheathHex,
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

  // 5. High-Speed Photonic Ionization Packets
  const pktCount = isVacuumLink ? 2 : isMobile ? 3 : 5;
  const packets = [];
  for (let i = 0; i < pktCount; i++) {
    const pMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: coreHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(pMat);
    sp.scale.setScalar(isVacuumLink ? 0.56 : 0.88 + (i % 3) * 0.28);
    sp.renderOrder = 7;
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / pktCount });
  }

  // 6. Blinding Hard Sci-Fi Anamorphic Lens Flares at Satellite Optical Emitter/Receiver Ports
  const startFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: coreHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const startFlare = new THREE.Sprite(startFlareMat);
  startFlare.position.copy(startPos);
  startFlare.scale.set(isVacuumLink ? 9.6 : 11.2, isVacuumLink ? 1.25 : 1.55, 1.0);
  startFlare.renderOrder = 8;
  group.add(startFlare);

  const endFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: coreHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const endFlare = new THREE.Sprite(endFlareMat);
  endFlare.position.copy(endPos);
  endFlare.scale.set(isVacuumLink ? 9.2 : 11.8, isVacuumLink ? 1.25 : 1.65, 1.0);
  endFlare.renderOrder = 8;
  group.add(endFlare);

  // 7. Atmospheric Entry Glow Billboard
  let entryGlowMat = null;
  let entryGlowSprite = null;
  let entryStreakMat = null;
  let entryStreakSprite = null;
  if (entryPoint) {
    entryGlowMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xbfe8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    entryGlowSprite = new THREE.Sprite(entryGlowMat);
    entryGlowSprite.position.copy(entryPoint);
    entryGlowSprite.scale.set(16.5, 16.5, 1.0);
    entryGlowSprite.renderOrder = 8;
    group.add(entryGlowSprite);

    entryStreakMat = new THREE.SpriteMaterial({
      map: flareTex,
      color: 0xeef8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    entryStreakSprite = new THREE.Sprite(entryStreakMat);
    entryStreakSprite.position.copy(entryPoint);
    entryStreakSprite.scale.set(24.0, 2.4, 1.0);
    entryStreakSprite.renderOrder = 8;
    group.add(entryStreakSprite);
  }

  // 8. Dynamic Laser Impact PointLight (50Hz plasma flicker illuminating clouds/hull!)
  // 8. Dynamic Laser Impact PointLight (kept visible=true on scene -> ZERO mid-flight shader recompile!)
  let impactLight = null;
  if (impactLightPos) {
    impactLight = new THREE.PointLight(0xaaddff, 0.0, 48.0, 1.8);
    impactLight.position.copy(impactLightPos);
    impactLight.visible = true;
  }

  return {
    group,
    impactLight,
    update(t, powVal, surgeVal = 0.0) {
      const p = clamp01(powVal);
      const s = clamp01(surgeVal);
      const active = p > 0.008;
      group.visible = active;
      group.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) {
        if (impactLight) {
          impactLight.intensity = 0.0;
        }
        return;
      }

      uTime.value = t;
      uPower.value = p;
      uSurge.value = s;

      const shimmer = 0.90 + 0.10 * Math.sin(t * 24.0);
      const plasmaFlicker = 0.86 + 0.14 * Math.sin(t * 50.0);
      coreMesh.scale.set(1.0 + s * 0.24, 1.0, 1.0 + s * 0.24);
      sheathMesh.scale.set(1.0 + s * 0.34, 1.0, 1.0 + s * 0.34);

      if (!coreIsTsl) coreMat.opacity = p * (isVacuumLink ? 0.56 : 0.92) * shimmer;
      if (!sheathIsTsl) sheathMat.opacity = p * (isVacuumLink ? 0.12 : 0.32) * shimmer;
      if (airConeMat && !airConeIsTsl) airConeMat.opacity = p * 0.20 * shimmer;

      for (let c = 0; c < collars.length; c++) {
        const col = collars[c];
        const f = (col.phase + t * 0.92) % 1.0;
        col.mesh.position.lerpVectors(startPos, endPos, f);
        const env = Math.sin(f * Math.PI);
        const radSc = 0.52 + f * 0.48 + s * 0.32;
        col.mesh.scale.set(radSc, 1.0, radSc);
        col.mat.opacity = p * env * (0.34 + s * 0.32);
      }

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        const f = (pk.phase + t * 1.18) % 1.0;
        pk.sp.position.lerpVectors(startPos, endPos, f);
        pk.mat.opacity = p * Math.sin(f * Math.PI) * (isVacuumLink ? 0.42 : 0.68 + s * 0.22);
      }

      const flareScalePulse = 0.94 + s * 0.28 + 0.06 * Math.sin(t * 32.0);
      startFlareMat.opacity = clamp01(p * (0.82 + s * 0.22) * shimmer);
      endFlareMat.opacity = clamp01(p * (0.86 + s * 0.22) * shimmer);
      startFlare.scale.set(
        (isVacuumLink ? 9.6 : 11.2) * flareScalePulse,
        (isVacuumLink ? 1.25 : 1.55) * flareScalePulse,
        1.0
      );
      endFlare.scale.set(
        (isVacuumLink ? 9.2 : 11.8) * flareScalePulse,
        (isVacuumLink ? 1.25 : 1.65) * flareScalePulse,
        1.0
      );

      if (entryGlowMat && entryGlowSprite) {
        entryGlowMat.opacity = clamp01(p * (0.58 + s * 0.36) * plasmaFlicker);
        const egSc = (14.0 + s * 7.5) * plasmaFlicker;
        entryGlowSprite.scale.set(egSc, egSc, 1.0);
        if (entryStreakMat && entryStreakSprite) {
          entryStreakMat.opacity = clamp01(p * (0.66 + s * 0.28) * plasmaFlicker);
          entryStreakSprite.scale.set((22.0 + s * 10.0) * plasmaFlicker, 2.2 + s * 1.2, 1.0);
        }
      }

      if (impactLight) {
        impactLight.intensity = p * (14.0 + s * 16.0) * plasmaFlicker;
      }
    }
  };
}

// ============================================================================
// 7. HOLLYWOOD IMAX STAGE 3 VOLUMETRIC CLOUD-BREACH SYSTEM (ASCENT 360° TUNNEL)
// ============================================================================
function buildHollywoodCloudBreachSystem({ cumulusTex, billowTex, glowTex, isMobile = false }) {
  const group = new THREE.Group();
  group.visible = false;

  const uTime = uniform(0.0);
  const uBreach = uniform(0.0);
  const uBeamEnergy = uniform(0.0);
  const uDeckVis = uniform(0.0);

  const layerSpecs = [
    { frac: 0.17, size: 170, scaleUv: 2.0, seed: 1.2, weight: 0.56 },
    { frac: 0.21, size: 184, scaleUv: 2.2, seed: 2.7, weight: 0.72 },
    { frac: 0.25, size: 196, scaleUv: 2.5, seed: 4.1, weight: 0.80 },
    { frac: 0.29, size: 186, scaleUv: 2.8, seed: 5.9, weight: 0.68 },
    { frac: 0.34, size: 176, scaleUv: 3.1, seed: 7.4, weight: 0.48 }
  ];

  const deckMeshes = [];
  const tmpPt = new THREE.Vector3();

  for (let i = 0; i < layerSpecs.length; i++) {
    const ls = layerSpecs[i];
    tmpPt.lerpVectors(OPT_EMITTER_POS, GATEWAY_RX_PORT, ls.frac);

    let mat;
    let isTsl = false;
    try {
      const pUv = uv();
      const centered = pUv.sub(vec2(0.5, 0.5));
      const rDist = length(centered);

      const swirlUv = pUv.mul(float(ls.scaleUv)).add(vec2(uTime.mul(0.015), float(ls.seed)));
      const wispUv = pUv
        .mul(float(ls.scaleUv * 2.1))
        .sub(vec2(uTime.mul(0.022), float(ls.seed * 0.65)));
      const cA = texture(cumulusTex, swirlUv);
      const cB = texture(cumulusTex, wispUv);

      const dens = clamp(cA.r.mul(0.64).add(cB.g.mul(0.42)), 0.0, 1.0);
      const thick = clamp(cA.b.mul(0.70).add(cB.r.mul(0.30)), 0.0, 1.0);

      const rOrganic = rDist.add(cB.g.sub(0.5).mul(0.030));
      const holeRad = float(0.014).add(uBreach.mul(0.118));
      const holeMask = smoothstep(holeRad, holeRad.add(0.082), rOrganic);
      const outerMask = tslRevSmooth(0.34, 0.50, rDist);

      const rimDist = abs(rOrganic.sub(holeRad.add(0.032)));
      const rimPileup = exp(rimDist.mul(rimDist).mul(-640.0)).mul(uBreach);

      const shadowCol = vec3(0.28, 0.42, 0.60);
      const brightTop = vec3(0.90, 0.94, 0.98);
      let cloudCol = mix(shadowCol, brightTop, dens.mul(0.75).add(0.25));

      const distEdge = max(float(0.0), rOrganic.sub(holeRad));
      const innerLaserScatter = exp(distEdge.mul(-19.0))
        .add(rimPileup.mul(0.58))
        .mul(uBeamEnergy);
      const laserCol = mix(vec3(0.18, 0.72, 1.48), vec3(0.92, 0.98, 1.45), rimPileup)
        .mul(innerLaserScatter)
        .mul(float(0.60).add(float(1.0).sub(thick).mul(0.35)));

      const finalCol = clamp(cloudCol.add(laserCol), vec3(0.0), vec3(0.96));
      const finalAlpha = clamp(
        smoothstep(0.14, 0.78, dens.add(rimPileup.mul(0.36)))
          .mul(holeMask)
          .mul(outerMask)
          .mul(float(ls.weight))
          .mul(uDeckVis),
        0.0,
        0.82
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
        color: 0xdbeafe,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    }

    const geo = new THREE.PlaneGeometry(ls.size, ls.size);
    geo.rotateX(-Math.PI * 0.5);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(tmpPt);
    mesh.renderOrder = 4;
    mesh.frustumCulled = false;
    group.add(mesh);
    deckMeshes.push({ mesh, geo, mat, isTsl, weight: ls.weight });
  }

  // 2 Expanding Supersonic Condensation Shock Rings right at Cloud-Top Breakout
  const ringPos = new THREE.Vector3().lerpVectors(OPT_EMITTER_POS, GATEWAY_RX_PORT, 0.26);
  const shockRings = [];
  for (let r = 0; r < 2; r++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: r === 0 ? 0xeef8ff : 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const rGeo = new THREE.TorusGeometry(6.2 + r * 3.2, 0.24 - r * 0.06, 10, 56);
    rGeo.rotateX(Math.PI * 0.5);
    const rMesh = new THREE.Mesh(rGeo, rMat);
    rMesh.position.copy(ringPos);
    rMesh.renderOrder = 5;
    group.add(rMesh);
    shockRings.push({ mesh: rMesh, geo: rGeo, mat: rMat });
  }

  // 18 Radially Parting 3D Cumulus Billow Sprites pushed outward by the laser
  const billowCount = isMobile ? 10 : 18;
  const billows = [];
  for (let b = 0; b < billowCount; b++) {
    const ang = (b / billowCount) * Math.PI * 2.0 + hash2D(b, 2.7) * 0.35;
    const baseRad = 11.5 + hash2D(b, 5.1) * 14.0;
    const frac = 0.18 + hash2D(b, 8.3) * 0.15;
    const bMat = new THREE.SpriteMaterial({
      map: billowTex,
      color: 0xe6f2ff,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(bMat);
    const sc = 15.0 + hash2D(b, 4.9) * 14.0;
    sp.scale.set(sc, sc, 1.0);
    sp.renderOrder = 4;
    group.add(sp);
    billows.push({ sp, mat: bMat, ang, baseRad, frac });
  }

  const centerScatterMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const centerScatter = new THREE.Sprite(centerScatterMat);
  centerScatter.position.copy(ringPos);
  centerScatter.scale.set(24.0, 24.0, 1.0);
  centerScatter.renderOrder = 5;
  group.add(centerScatter);

  const bPos = new THREE.Vector3();

  return {
    group,
    update({ t, cloudBreach = 0.0, uplinkPower = 0.0, deckVis = 0.0 }) {
      const vis = clamp01(deckVis);
      const active = vis > 0.01;
      group.visible = active;
      if (!active) return;

      const br = clamp01(cloudBreach);
      const up = clamp01(uplinkPower);
      uTime.value = t;
      uBreach.value = br;
      uBeamEnergy.value = up;
      uDeckVis.value = vis;

      for (let i = 0; i < deckMeshes.length; i++) {
        if (!deckMeshes[i].isTsl) {
          deckMeshes[i].mat.opacity = vis * deckMeshes[i].weight * 0.42;
        }
      }

      for (let r = 0; r < shockRings.length; r++) {
        const sr = shockRings[r];
        sr.mesh.scale.setScalar(0.85 + br * (1.45 + r * 0.45));
        sr.mat.opacity = clamp01(Math.sin(br * Math.PI) * (0.66 - r * 0.18) * vis * up);
      }

      for (let b = 0; b < billows.length; b++) {
        const bl = billows[b];
        bPos.lerpVectors(OPT_EMITTER_POS, GATEWAY_RX_PORT, bl.frac);
        const rad = bl.baseRad + br * 10.5;
        bl.sp.position.set(
          bPos.x + Math.cos(bl.ang + t * 0.08) * rad,
          bPos.y,
          bPos.z + Math.sin(bl.ang + t * 0.08) * rad
        );
        bl.mat.opacity = vis * 0.48;
      }

      centerScatterMat.opacity = clamp01(vis * up * (0.28 + br * 0.36));
    },
    dispose() {
      deckMeshes.forEach((d) => {
        d.geo.dispose();
        d.mat.dispose();
      });
      shockRings.forEach((s) => {
        s.geo.dispose();
        s.mat.dispose();
      });
      billows.forEach((b) => b.mat.dispose());
      centerScatterMat.dispose();
    }
  };
}

// ============================================================================
// 8. GROUND COMPLEX (OGS DOME, 3D AO/PAT LAB, FIBER HUB) & SPACECRAFT BUILDERS
// ============================================================================

/**
 * Generates a tileable wind-packed Himalayan snow & frost sparkle texture
 * reused across all 3D sculpted roof caps, snow cornices & foundation drifts.
 */
function createAlpineSnowTexture(size = 256) {
  const s = Math.max(64, size | 0);
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(s, s);
  const d = img.data;

  for (let py = 0; py < s; py++) {
    const v = py / s;
    for (let px = 0; px < s; px++) {
      const u = px / s;
      // Wind-swept snow sastrugi ripples + micro-crystalline frost glint
      const ripple =
        tileableNoise2D(u, v, 6, 3.1) * 0.55 +
        tileableNoise2D(u, v, 14, 7.2) * 0.30;
      const grain = tileableNoise2D(u, v, 32, 11.4) * 0.15;
      const sparkle = hash2D(px * 1.7 + 3.0, py * 1.3 + 5.0) > 0.985 ? 0.16 : 0.0;
      const tone = clamp01(0.84 + (ripple + grain - 0.45) * 0.18 + sparkle);

      const idx = (py * s + px) * 4;
      d[idx] = Math.round(clamp01(tone * 0.95) * 255);
      d[idx + 1] = Math.round(clamp01(tone * 0.98) * 255);
      d[idx + 2] = Math.round(clamp01(tone * 1.02) * 255);
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Shared matte PBR snow material matching Everest's sunlit snow & glacial blue
 * ambient sky fill (zero black shadowed snowbanks).
 */
function createSharedSnowMaterials(snowTex) {
  const snowDriftMat = new THREE.MeshStandardMaterial({
    map: snowTex,
    color: 0xeaf2fb,
    emissive: 0x9ec5e8,
    emissiveIntensity: 0.11,
    roughness: 0.84,
    metalness: 0.02
  });
  return {
    snowDriftMat,
    dispose() {
      snowDriftMat.dispose();
    }
  };
}

/**
 * Sculpted pillowy snowbank / drift mound displaced with FBM noise;
 * skirt dips slightly below y=0 so drifts seat seamlessly into snow terraces.
 */
function createSnowDriftMound(rx, ry, rz, seed, mat) {
  const geo = new THREE.SphereGeometry(1.0, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const bump = 0.86 + fbm2D(x * 1.9 + seed * 3.1, z * 1.9 - seed * 2.3, 3) * 0.34;
    const ny = y > 0 ? y * bump : y * 0.45;
    pos.setXYZ(i, x * rx * (0.94 + bump * 0.08), ny * ry, z * rz * (0.94 + bump * 0.08));
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.noSnow = true;
  return mesh;
}

/**
 * Contoured roof snow blanket with wind-sculpted ripples and softly drooping
 * snow cornice lips overhanging parapet edges.
 */
function createSnowSlabBlanket(w, h, d, seed, mat) {
  const geo = new THREE.BoxGeometry(w, h, d, 14, 2, 12);
  const pos = geo.attributes.position;
  const hw = Math.max(0.001, w * 0.5);
  const hh = Math.max(0.001, h * 0.5);
  const hd = Math.max(0.001, d * 0.5);

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const edgeDist = Math.max(Math.abs(x) / hw, Math.abs(z) / hd);
    const pillow = Math.max(0.0, 1.0 - Math.pow(edgeDist, 2.6));
    const drift = fbm2D(x * 0.55 + seed * 2.1, z * 0.55 - seed * 1.7, 3);

    let outY = y;
    if (y > 0) {
      outY = y * (0.30 + pillow * 0.85 + drift * 0.52);
    } else {
      const droop = smoother01((edgeDist - 0.76) / 0.24) * (0.12 + drift * 0.28) * h * 1.75;
      outY = -hh * 0.35 - droop;
    }
    const flare = y > 0 ? 0.96 + pillow * 0.04 : 1.02 + drift * 0.04;
    pos.setXYZ(i, x * flare, outY, z * flare);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  const mesh = new THREE.Mesh(geo, mat);
  mesh.userData.noSnow = true;
  return mesh;
}

/**
 * WebGPU TSL World-Space Alpine Snow & Hoarfrost Coating:
 *   • Works seamlessly on BOTH procedural meshes AND loaded GLBs
 *     (ogs-observatory.glb, futuristic_building.glb)
 *   • Blankets upward-facing roofs, ledges, dome crowns & windward faces
 *     while letting vertical walls, warm bricks & windows peek through
 *   • Adds snowbanks climbing up lower foundations from `snowBaseY`
 *   • Preserves glass, glowing telemetry strips, mirrors & telescope optics
 */
function applyAlpineSnowToObject(
  rootObj,
  {
    snowAmount = 0.08,
    snowBaseY = 14.42,
    baseDriftHeight = 2.15,
    intensity = 1.0,
    skipMatRegex = /glass|window|lens|mirror|light|glow|beacon|laser|emit|screen|display|solar/i
  } = {}
) {
  if (!rootObj || typeof THREE.MeshStandardNodeMaterial !== 'function') return;
  const convertedMats = new Map();

  rootObj.traverse((obj) => {
    if (!obj || !obj.isMesh || !obj.material) return;
    if (obj.userData && obj.userData.noSnow) return;

    const convertSingle = (origMat) => {
      if (!origMat) return origMat;
      if (convertedMats.has(origMat)) return convertedMats.get(origMat);

      // Keep unlit emitters, glass panes, cutouts & vertex-colored meshes intact
      if (
        origMat.isMeshBasicMaterial ||
        origMat.isMeshStandardNodeMaterial ||
        origMat.alphaTest > 0.01 ||
        origMat.vertexColors === true ||
        (origMat.transparent && origMat.opacity < 0.85) ||
        (skipMatRegex && skipMatRegex.test(String(origMat.name || '')))
      ) {
        convertedMats.set(origMat, origMat);
        return origMat;
      }

      try {
        const nodeMat = new THREE.MeshStandardNodeMaterial({
          side: origMat.side !== undefined ? origMat.side : THREE.FrontSide,
          transparent: Boolean(origMat.transparent),
          opacity: typeof origMat.opacity === 'number' ? origMat.opacity : 1.0,
          flatShading: Boolean(origMat.flatShading),
          envMapIntensity:
            typeof origMat.envMapIntensity === 'number' ? origMat.envMapIntensity : 1.0,
          emissive: origMat.emissive ? origMat.emissive.clone() : new THREE.Color(0x000000),
          emissiveIntensity:
            typeof origMat.emissiveIntensity === 'number' ? origMat.emissiveIntensity : 0.0,
          emissiveMap: origMat.emissiveMap || null,
          aoMap: origMat.aoMap || null,
          aoMapIntensity:
            typeof origMat.aoMapIntensity === 'number' ? origMat.aoMapIntensity : 1.0,
          normalMap: origMat.normalMap || null,
          normalScale: origMat.normalScale
            ? origMat.normalScale.clone()
            : new THREE.Vector2(1, 1)
        });

        const N = normalize(normalWorld);
        const pw = positionWorld;

        // Multi-frequency organic wind-drift noise in world meters (zero UV seams)
        const wA = sin(pw.x.mul(0.82).add(pw.z.mul(0.64))).mul(0.5).add(0.5);
        const wB = cos(pw.x.mul(2.10).sub(pw.z.mul(1.75)).add(pw.y.mul(1.35)))
          .mul(0.5)
          .add(0.5);
        const wC = sin(pw.y.mul(3.25).add(pw.x.mul(2.90))).mul(0.5).add(0.5);
        const driftN = wA.mul(0.46).add(wB.mul(0.34)).add(wC.mul(0.20));

        // Upward-facing snow accumulation biased slightly toward Himalayan wind (+X/+Z)
        const windBias = max(float(0.0), dot(N, normalize(vec3(0.42, 0.0, 0.28)))).mul(0.18);
        const topMetric = N.y.add(windBias).add(driftN.sub(0.42).mul(0.34));
        const e0 = Math.max(0.02, 0.28 - snowAmount);
        const e1 = Math.max(e0 + 0.14, 0.66 - snowAmount);
        const topSnow = smoothstep(float(e0), float(e1), topMetric);

        // Foundation snowbanks creeping up from terrain level (`snowBaseY`)
        const driftTop = float(snowBaseY + baseDriftHeight).add(driftN.mul(1.15));
        const baseSnow = tslRevSmooth(float(snowBaseY - 0.15), driftTop, pw.y).mul(0.92);

        // Subtle windward hoarfrost clinging to vertical walls & steel frames
        const rimeFace = max(float(0.0), dot(N, normalize(vec3(0.58, 0.12, 0.42))));
        const frostRime = smoothstep(
          float(0.44),
          float(0.88),
          driftN.mul(0.62).add(rimeFace.mul(0.52))
        ).mul(0.30);

        const snowMask = clamp(
          max(topSnow, baseSnow).add(frostRime).mul(float(intensity)),
          0.0,
          0.95
        );

        // Linear-space snow albedo (cool glacial blue-white hollows -> crisp ivory crests)
        const snowCol = mix(
          vec3(0.66, 0.76, 0.90),
          vec3(0.88, 0.92, 0.97),
          clamp(wA.mul(0.55).add(wB.mul(0.45)), 0.0, 1.0)
        );

        const col = origMat.color || new THREE.Color(0xffffff);
        const colVec = vec3(col.r, col.g, col.b);
        const baseRgb = origMat.map
          ? texture(origMat.map).rgb.mul(colVec)
          : colVec;
        nodeMat.colorNode = mix(baseRgb, snowCol, snowMask);

        // Shift snow-covered zones cleanly to dry matte snow PBR (rough 0.84, metal 0.02)
        const rScalar = typeof origMat.roughness === 'number' ? origMat.roughness : 0.68;
        const baseRough = origMat.roughnessMap
          ? texture(origMat.roughnessMap).g.mul(float(rScalar))
          : float(rScalar);
        nodeMat.roughnessNode = mix(baseRough, float(0.84), snowMask);

        const mScalar = typeof origMat.metalness === 'number' ? origMat.metalness : 0.1;
        const baseMetal = origMat.metalnessMap
          ? texture(origMat.metalnessMap).b.mul(float(mScalar))
          : float(mScalar);
        nodeMat.metalnessNode = mix(baseMetal, float(0.02), snowMask);

        convertedMats.set(origMat, nodeMat);
        return nodeMat;
      } catch (err) {
        console.warn('[spaceDataCenter] Snow TSL fallback on material:', origMat.name, err);
        convertedMats.set(origMat, origMat);
        return origMat;
      }
    };

    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map(convertSingle);
    } else {
      obj.material = convertSingle(obj.material);
    }
  });
}

/**
 * Dynamically detects the flat parapet roofline & footprint of futuristic_building.glb
 * (ignoring the tall narrow lattice antenna mast above the roof) and mounts sculpted
 * 3D roof snow blankets, wind-drifted corner piles & foundation snowbanks.
 */
function buildGlbBuildingSnowCap(wrapper, clone, snowMat, localGroundY = 0.27) {
  const snowGrp = new THREE.Group();
  snowGrp.userData.noSnow = true;

  wrapper.updateMatrixWorld(true);
  const fullBox = new THREE.Box3().setFromObject(clone);
  const fullSize = new THREE.Vector3();
  fullBox.getSize(fullSize);
  const totalH = Math.max(2.0, fullSize.y);

  // Slice height into 20 horizontal strata to isolate the main building body from the mast
  const BINS = 20;
  const binMinX = new Float32Array(BINS).fill(Infinity);
  const binMaxX = new Float32Array(BINS).fill(-Infinity);
  const binMinZ = new Float32Array(BINS).fill(Infinity);
  const binMaxZ = new Float32Array(BINS).fill(-Infinity);
  const binCount = new Int32Array(BINS);
  const tmpV = new THREE.Vector3();

  clone.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.geometry.attributes || !o.geometry.attributes.position) {
      return;
    }
    const posAttr = o.geometry.attributes.position;
    const count = posAttr.count;
    const step = Math.max(1, Math.floor(count / 600));
    for (let i = 0; i < count; i += step) {
      tmpV.set(posAttr.getX(i), posAttr.getY(i), posAttr.getZ(i));
      tmpV.applyMatrix4(o.matrixWorld);
      const frac = clamp01((tmpV.y - fullBox.min.y) / totalH);
      const bi = Math.min(BINS - 1, Math.floor(frac * BINS));
      if (tmpV.x < binMinX[bi]) binMinX[bi] = tmpV.x;
      if (tmpV.x > binMaxX[bi]) binMaxX[bi] = tmpV.x;
      if (tmpV.z < binMinZ[bi]) binMinZ[bi] = tmpV.z;
      if (tmpV.z > binMaxZ[bi]) binMaxZ[bi] = tmpV.z;
      binCount[bi] += 1;
    }
  });

  // Measure representative wall span across mid-lower body slices (excluding ground slab)
  let maxWallSpan = 0;
  for (let b = 2; b <= 9; b++) {
    if (binCount[b] < 4) continue;
    const sp = Math.max(binMaxX[b] - binMinX[b], binMaxZ[b] - binMinZ[b]);
    if (sp > maxWallSpan) maxWallSpan = sp;
  }

  let roofBin = 8;
  let rMinX = fullBox.min.x * 0.72;
  let rMaxX = fullBox.max.x * 0.72;
  let rMinZ = fullBox.min.z * 0.72;
  let rMaxZ = fullBox.max.z * 0.72;

  if (maxWallSpan > 1.5) {
    rMinX = Infinity;
    rMaxX = -Infinity;
    rMinZ = Infinity;
    rMaxZ = -Infinity;
    for (let b = 2; b < BINS; b++) {
      if (binCount[b] < 3) continue;
      const sx = binMaxX[b] - binMinX[b];
      const sz = binMaxZ[b] - binMinZ[b];
      if (Math.max(sx, sz) < maxWallSpan * 0.56) {
        roofBin = Math.max(2, b - 1);
        break;
      }
      roofBin = b;
      if (binMinX[b] < rMinX) rMinX = binMinX[b];
      if (binMaxX[b] > rMaxX) rMaxX = binMaxX[b];
      if (binMinZ[b] < rMinZ) rMinZ = binMinZ[b];
      if (binMaxZ[b] > rMaxZ) rMaxZ = binMaxZ[b];
    }
  }

  const roofY = Math.max(2.6, Math.min(totalH * 0.72, fullBox.min.y + ((roofBin + 0.85) / BINS) * totalH));
  const roofW = Math.max(4.4, Math.min(16.0, Number.isFinite(rMaxX - rMinX) ? rMaxX - rMinX : fullSize.x * 0.72));
  const roofD = Math.max(4.0, Math.min(16.0, Number.isFinite(rMaxZ - rMinZ) ? rMaxZ - rMinZ : fullSize.z * 0.72));
  const roofCX = Number.isFinite(rMinX + rMaxX) ? (rMinX + rMaxX) * 0.5 : 0.0;
  const roofCZ = Number.isFinite(rMinZ + rMaxZ) ? (rMinZ + rMaxZ) * 0.5 : 0.0;

  // 1. Sculpted overhanging snow blanket across the entire flat roof
  const roofCap = createSnowSlabBlanket(roofW * 1.04, 0.72, roofD * 1.04, 4.7, snowMat);
  roofCap.position.set(roofCX, roofY + 0.14, roofCZ);
  snowGrp.add(roofCap);

  // 2. Asymmetric wind-drifted snow mounds piled beside the mast & roof corners
  const roofDrifts = [
    [roofCX - roofW * 0.28, roofY + 0.34, roofCZ + roofD * 0.22, roofW * 0.24, 0.55, roofD * 0.22, 1.3],
    [roofCX + roofW * 0.26, roofY + 0.30, roofCZ - roofD * 0.24, roofW * 0.22, 0.48, roofD * 0.20, 2.9],
    [roofCX + roofW * 0.30, roofY + 0.26, roofCZ + roofD * 0.28, roofW * 0.19, 0.42, roofD * 0.18, 5.1]
  ];
  roofDrifts.forEach(([x, y, z, rx, ry, rz, sd]) => {
    const m = createSnowDriftMound(rx, ry, rz, sd, snowMat);
    m.position.set(x, y, z);
    snowGrp.add(m);
  });

  // 3. Foundation snowbank drifts burying the white concrete base slab into the Everest terrace
  const baseHalfW = Math.max(roofW * 0.56, fullSize.x * 0.40);
  const baseHalfD = Math.max(roofD * 0.56, fullSize.z * 0.40);
  const driftCount = 10;
  for (let i = 0; i < driftCount; i++) {
    const ang = (i / driftCount) * Math.PI * 2.0 + 0.18;
    const rx = 2.0 + hash2D(i, 3.3) * 1.4;
    const rz = 1.9 + hash2D(i, 5.7) * 1.3;
    const ry = 0.72 + hash2D(i, 8.1) * 0.65;
    const mound = createSnowDriftMound(rx, ry, rz, 10.0 + i * 1.7, snowMat);
    mound.position.set(
      Math.cos(ang) * baseHalfW,
      localGroundY - 0.08,
      Math.sin(ang) * baseHalfD
    );
    snowGrp.add(mound);
  }

  return snowGrp;
}

/**
 * Ground-hugging alpine snowbank ring around the OGS Observatory Dome plinth
 * (keeps the zenith optical aperture & 1,550 nm uplink laser beam 100% open!).
 */
function buildOgsSnowDrifts(snowMat) {
  const grp = new THREE.Group();
  grp.userData.noSnow = true;
  const count = 8;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2.0 + 0.25;
    const dist = 5.4 + hash2D(i, 2.1) * 1.05;
    const rx = 2.05 + hash2D(i, 4.3) * 1.05;
    const ry = 0.68 + hash2D(i, 6.7) * 0.52;
    const rz = 1.95 + hash2D(i, 9.1) * 0.95;
    const mound = createSnowDriftMound(rx, ry, rz, 21.0 + i * 1.9, snowMat);
    mound.position.set(Math.cos(ang) * dist, -0.08, Math.sin(ang) * dist);
    grp.add(mound);
  }
  return grp;
}

function buildFallbackOgsObservatory(snowMat) {
  const grp = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0xdbe5f0,
    roughness: 0.46,
    metalness: 0.38
  });
  const domeMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.32,
    metalness: 0.48
  });
  const darkMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.35,
    metalness: 0.72
  });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 3.2, 24), baseMat);
  plinth.position.y = 1.6;
  grp.add(plinth);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(5.2, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52),
    domeMat
  );
  dome.position.y = 3.1;
  grp.add(dome);

  // Open Zenith Optical Slit & Telescope Tube
  const slit = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.4, 5.4), darkMat);
  slit.position.set(0, 6.2, 0.2);
  grp.add(slit);

  const scope = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 4.2, 16), darkMat);
  scope.position.set(0, 6.8, 0.1);
  grp.add(scope);

  const lens = new THREE.Mesh(
    new THREE.CircleGeometry(0.82, 20),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd })
  );
  lens.rotation.x = -Math.PI * 0.5;
  lens.position.set(0, 8.92, 0.1);
  lens.userData.noSnow = true;
  grp.add(lens);

  if (snowMat) {
    applyAlpineSnowToObject(grp, {
      snowAmount: 0.16,
      snowBaseY: 14.42,
      baseDriftHeight: 2.05
    });
  }

  return grp;
}

/**
 * Low-poly Ground Station Operations Building fallback shown briefly while
 * assets/futuristic_building.glb is streaming into VRAM.
 */
function buildFallbackStationBuilding(snowMat) {
  const grp = new THREE.Group();
  const slabMat = new THREE.MeshStandardMaterial({
    color: 0xdbe5f0,
    roughness: 0.72,
    metalness: 0.15
  });
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xc27849,
    roughness: 0.62,
    metalness: 0.22
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.42,
    metalness: 0.78
  });

  const slab = new THREE.Mesh(new THREE.BoxGeometry(11.2, 0.7, 9.6), slabMat);
  slab.position.y = 0.35;
  grp.add(slab);

  const body = new THREE.Mesh(new THREE.BoxGeometry(8.8, 6.8, 7.2), wallMat);
  body.position.y = 4.0;
  grp.add(body);

  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.42, 11.0, 8), steelMat);
  mast.position.set(0.4, 12.8, 0.0);
  grp.add(mast);

  if (snowMat) {
    const roofCap = createSnowSlabBlanket(9.3, 0.72, 7.7, 7.1, snowMat);
    roofCap.position.set(0, 7.56, 0);
    grp.add(roofCap);

    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2.0;
      const m = createSnowDriftMound(2.1, 0.78, 1.9, 31.0 + i, snowMat);
      m.position.set(Math.cos(a) * 4.8, 0.22, Math.sin(a) * 4.1);
      grp.add(m);
    }

    applyAlpineSnowToObject(grp, {
      snowAmount: 0.12,
      snowBaseY: 14.42,
      baseDriftHeight: 2.1
    });
  }

  return grp;
}

/**
 * Pressurized aerospace walkway & power-fiber conduit linking the Operations
 * Building (futuristic_building.glb) directly into the OGS Observatory Dome
 * so the summit reads as one cohesive mountaintop ground station complex.
 */
function buildStationWalkwayToOgs(snowMat) {
  const grp = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.40,
    metalness: 0.78
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.36,
    metalness: 0.84
  });
  const stripMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });

  const startPt = new THREE.Vector3(STATION_BUILDING_POS.x, 16.55, STATION_BUILDING_POS.z);
  const endPt = new THREE.Vector3(OGS_DOME_POS.x, 16.55, OGS_DOME_POS.z);
  const dirVec = new THREE.Vector3().subVectors(endPt, startPt);
  const fullDist = dirVec.length();
  const normDir = dirVec.clone().normalize();
  const spanLen = Math.max(2.0, fullDist - 7.6);
  const midPt = new THREE.Vector3()
    .copy(startPt)
    .addScaledVector(normDir, 3.8 + spanLen * 0.5);

  const corridor = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.85, spanLen), steelMat);
  corridor.position.copy(midPt);
  corridor.lookAt(endPt);
  grp.add(corridor);

  // Subtle side optical telemetry strip along the walkway roof edge
  const strip = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, spanLen * 0.88), stripMat);
  strip.position.set(midPt.x, midPt.y + 0.72, midPt.z);
  strip.lookAt(endPt.x, endPt.y + 0.72, endPt.z);
  strip.userData.noSnow = true;
  grp.add(strip);

  // Structural snow-anchor piers supporting the walkway above the alpine terrace
  [0.35, 0.65].forEach((f, idx) => {
    const pierPos = new THREE.Vector3().lerpVectors(startPt, endPt, f);
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 2.25, 8), trimMat);
    pier.position.set(pierPos.x, 15.15, pierPos.z);
    grp.add(pier);

    if (snowMat) {
      const pierDrift = createSnowDriftMound(1.05, 0.44, 1.05, 42.0 + idx * 3.1, snowMat);
      pierDrift.position.set(pierPos.x, 14.36, pierPos.z);
      grp.add(pierDrift);
    }
  });

  if (snowMat) {
    // Draped snow blanket along top of walkway roof (glow strip stays subtly visible underneath)
    const walkwaySnowCap = createSnowSlabBlanket(1.82, 0.44, spanLen * 0.98, 3.4, snowMat);
    walkwaySnowCap.position.set(midPt.x, midPt.y + 0.98, midPt.z);
    walkwaySnowCap.lookAt(endPt.x, endPt.y + 0.98, endPt.z);
    grp.add(walkwaySnowCap);

    applyAlpineSnowToObject(grp, {
      snowAmount: 0.14,
      snowBaseY: 14.42,
      baseDriftHeight: 1.5
    });
  }

  return grp;
}

/**
 * 3D Aerospace PBR Adaptive Optics (AO) & Pointing-Acquisition-Tracking (PAT) Lab:
 *   • Cylindrical glazed pavilion with sloped dark snow-shedding roof & Coudé tunnel
 *   • 19-segment honeycomb hexagonal deformable mirror array on piezo actuators
 *   • Dual 2-axis PAT gimbals + internal optical beam path (zero ground-floor leak!)
 *   • Permanent visible=true interior PointLight (intensity-driven -> zero recompile!)
 */
function buildAerospaceAoPatLab(snowMat) {
  const grp = new THREE.Group();
  grp.position.copy(AO_PAT_LAB_POS);

  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.42,
    metalness: 0.68
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    roughness: 0.46,
    metalness: 0.62
  });
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.12,
    metalness: 0.08,
    transmission: 0.55,
    transparent: true,
    opacity: 0.34,
    side: THREE.DoubleSide
  });
  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.36,
    metalness: 0.82
  });
  const benchMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.38,
    metalness: 0.72
  });
  const hexMirrorMat = new THREE.MeshStandardMaterial({
    color: 0x7dd3fc,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.22,
    roughness: 0.14,
    metalness: 0.94
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a038,
    roughness: 0.30,
    metalness: 0.88
  });

  // Base plinth & floor slab
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(4.45, 4.75, 0.75, 24), floorMat);
  plinth.position.y = 0.38;
  grp.add(plinth);

  // Curved panoramic lab glass wall & 6 structural steel mullions
  const glassWall = new THREE.Mesh(
    new THREE.CylinderGeometry(4.25, 4.25, 3.6, 24, 1, true),
    glassMat
  );
  glassWall.position.y = 2.55;
  glassWall.userData.noSnow = true;
  grp.add(glassWall);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2.0 + 0.32;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 3.7, 8), pillarMat);
    col.position.set(Math.cos(a) * 4.28, 2.55, Math.sin(a) * 4.28);
    grp.add(col);
  }

  // Conical snow-shedding roof + status telemetry beacon dome
  const roof = new THREE.Mesh(new THREE.ConeGeometry(4.85, 1.35, 24), roofMat);
  roof.position.y = 5.02;
  grp.add(roof);

  const roofBeaconMat = new THREE.MeshBasicMaterial({ color: 0x7dd3fc });
  const roofBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), roofBeaconMat);
  roofBeacon.position.y = snowMat ? 5.82 : 5.72;
  roofBeacon.userData.noSnow = true;
  grp.add(roofBeacon);

  // Pressurized Coudé Optical Bridge Tunnel connecting AO/PAT Lab -> OGS Dome
  const ogsRel = new THREE.Vector3().subVectors(OGS_DOME_POS, AO_PAT_LAB_POS);
  const tunnelStart = new THREE.Vector3(0.0, 2.75, 0.0);
  const tunnelEnd = new THREE.Vector3(ogsRel.x, 2.75, ogsRel.z);
  const tunnelDir = new THREE.Vector3().subVectors(tunnelEnd, tunnelStart);
  const tunnelLen = Math.max(1.0, tunnelDir.length() - 4.2);
  const tunnelMid = new THREE.Vector3()
    .copy(tunnelStart)
    .addScaledVector(tunnelDir.clone().normalize(), 2.2 + tunnelLen * 0.5);
  const coudeTunnel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, tunnelLen, 14),
    pillarMat
  );
  coudeTunnel.position.copy(tunnelMid);
  coudeTunnel.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    tunnelDir.clone().normalize()
  );
  grp.add(coudeTunnel);

  if (snowMat) {
    // 1. Sculpted conical snow mantle with scalloped cornice eaves on the AO/PAT Lab roof
    const snowConeGeo = new THREE.ConeGeometry(5.04, 1.34, 32, 4);
    const scPos = snowConeGeo.attributes.position;
    for (let i = 0; i < scPos.count; i++) {
      const sx = scPos.getX(i);
      const sy = scPos.getY(i);
      const sz = scPos.getZ(i);
      const ang = Math.atan2(sz, sx);
      const rimFactor = clamp01((0.2 - sy) / 0.87);
      const wave = Math.sin(ang * 7.0 + 0.8) * 0.08 + fbm2D(sx * 0.65, sz * 0.65, 3) * 0.14;
      scPos.setXYZ(
        i,
        sx * (1.0 + rimFactor * wave * 0.25),
        sy - rimFactor * (0.04 + wave * 0.26) + (1.0 - rimFactor) * wave * 0.08,
        sz * (1.0 + rimFactor * wave * 0.25)
      );
    }
    scPos.needsUpdate = true;
    snowConeGeo.computeVertexNormals();
    const snowCone = new THREE.Mesh(snowConeGeo, snowMat);
    snowCone.position.y = 5.14;
    snowCone.userData.noSnow = true;
    grp.add(snowCone);

    // 2. Watertight pillowed snow blanket riding along top of Coudé optical bridge tunnel
    const coudeSnowPivot = new THREE.Group();
    coudeSnowPivot.position.set(tunnelMid.x, tunnelMid.y + 0.28, tunnelMid.z);
    coudeSnowPivot.lookAt(tunnelEnd.x, tunnelEnd.y + 0.28, tunnelEnd.z);
    const coudeSnowCap = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.42, Math.max(0.2, tunnelLen - 0.8), 6, 12),
      snowMat
    );
    coudeSnowCap.rotation.x = Math.PI * 0.5;
    coudeSnowCap.scale.set(1.06, 1.0, 0.56);
    coudeSnowCap.userData.noSnow = true;
    coudeSnowPivot.add(coudeSnowCap);
    coudeSnowPivot.userData.noSnow = true;
    grp.add(coudeSnowPivot);

    // 3. Foundation snowbank drifts hugging the circular plinth & lower frosted glass rim
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2.0 + 0.4;
      const dist = 4.55 + hash2D(i, 7.7) * 0.55;
      const drift = createSnowDriftMound(
        1.75 + hash2D(i, 3.9) * 0.75,
        0.62 + hash2D(i, 1.2) * 0.36,
        1.65 + hash2D(i, 5.1) * 0.65,
        52.0 + i * 2.1,
        snowMat
      );
      drift.position.set(Math.cos(a) * dist, -0.08, Math.sin(a) * dist);
      grp.add(drift);
    }
  }

  // Precision Vibration-Isolated Optical Bench (kept snow-free inside glass pavilion!)
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.24, 2.5), benchMat);
  tableTop.position.set(0, 1.55, 0.2);
  tableTop.userData.noSnow = true;
  grp.add(tableTop);
  [
    [-2.1, -0.8],
    [2.1, -0.8],
    [-2.1, 0.8],
    [2.1, 0.8]
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.05, 10), pillarMat);
    leg.position.set(lx, 0.96, 0.2 + lz);
    leg.userData.noSnow = true;
    grp.add(leg);
  });

  // 19-Segment Symmetrical Honeycomb Deformable Mirror Array
  const mirrorBack = new THREE.Mesh(new THREE.CylinderGeometry(1.58, 1.66, 0.26, 24), pillarMat);
  mirrorBack.rotation.x = Math.PI * 0.5;
  mirrorBack.position.set(0, 2.85, -0.78);
  mirrorBack.userData.noSnow = true;
  grp.add(mirrorBack);

  const hexGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.08, 6);
  hexGeo.rotateX(Math.PI * 0.5);
  const hexPitch = 0.52;
  const hexCoords = [[0, 0]];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2.0;
    hexCoords.push([Math.cos(a) * hexPitch, Math.sin(a) * hexPitch]);
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2.0;
    const rad = i % 2 === 0 ? hexPitch * 2.0 : hexPitch * 1.732;
    hexCoords.push([Math.cos(a) * rad, Math.sin(a) * rad]);
  }
  const hexSegments = hexCoords.map(([hx, hy], idx) => {
    const seg = new THREE.Mesh(hexGeo, hexMirrorMat);
    seg.position.set(hx, 2.85 + hy, -0.60);
    seg.userData.noSnow = true;
    grp.add(seg);
    return { seg, baseZ: -0.60, phase: idx * 0.55 };
  });

  // Dual 2-Axis PAT Gimbal Mirrors flanking the optical bench
  const gimbals = [];
  [-1.75, 1.75].forEach((gx, idx) => {
    const gWrap = new THREE.Group();
    gWrap.position.set(gx, 2.35, 0.35);
    const yoke = new THREE.Mesh(
      new THREE.TorusGeometry(0.58, 0.055, 8, 20, Math.PI),
      pillarMat
    );
    yoke.rotation.z = Math.PI;
    yoke.userData.noSnow = true;
    gWrap.add(yoke);

    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.72, 10), pillarMat);
    post.position.y = -0.58;
    post.userData.noSnow = true;
    gWrap.add(post);

    const mirrorDisk = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.09, 20), benchMat);
    mirrorDisk.rotation.x = Math.PI * 0.5;
    mirrorDisk.rotation.z = idx === 0 ? 0.45 : -0.45;
    mirrorDisk.userData.noSnow = true;
    gWrap.add(mirrorDisk);

    const servo = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.20, 8), brassMat);
    servo.position.set(0.45 * (idx === 0 ? -1 : 1), 0.25, 0);
    servo.userData.noSnow = true;
    gWrap.add(servo);

    grp.add(gWrap);
    gimbals.push(gWrap);
  });

  // Internal Bench Optical Alignment Laser (Strictly INSIDE the glass pavilion!)
  const benchBeamMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const addBenchSeg = (pA, pB) => {
    const dv = new THREE.Vector3().subVectors(pB, pA);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, dv.length(), 8), benchBeamMat);
    m.position.addVectors(pA, pB).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dv.clone().normalize());
    m.userData.noSnow = true;
    grp.add(m);
  };
  addBenchSeg(new THREE.Vector3(-1.75, 2.35, 0.35), new THREE.Vector3(0, 2.85, -0.54));
  addBenchSeg(new THREE.Vector3(0, 2.85, -0.54), new THREE.Vector3(1.75, 2.35, 0.35));

  if (snowMat) {
    applyAlpineSnowToObject(grp, {
      snowAmount: 0.14,
      snowBaseY: 14.42,
      baseDriftHeight: 1.35
    });
  }

  // Permanent visible=true Lab Interior PointLight mounted directly on scene
  // (NEVER child of groundGroup -> hiding groundGroup at camY=108 causes ZERO WebGPU shader recompile!)
  const labLight = new THREE.PointLight(0x7dd3fc, 0.0, 18.0, 1.8);
  labLight.position.set(AO_PAT_LAB_POS.x, AO_PAT_LAB_POS.y + 3.3, AO_PAT_LAB_POS.z + 0.4);
  labLight.visible = true;

  return {
    group: grp,
    labLight,
    update(t, powVal) {
      const p = clamp01(powVal);
      benchBeamMat.opacity = p * (0.72 + 0.16 * Math.sin(t * 14.0));
      hexMirrorMat.emissiveIntensity = 0.14 + p * 0.58;
      labLight.intensity = 0.65 + p * 2.55;

      for (let i = 0; i < hexSegments.length; i++) {
        const hs = hexSegments[i];
        hs.seg.position.z = hs.baseZ + Math.sin(t * 6.5 + hs.phase) * 0.022 * p;
      }
      if (gimbals[0]) gimbals[0].rotation.y = 0.42 + Math.sin(t * 1.4) * 0.08 * p;
      if (gimbals[1]) gimbals[1].rotation.y = -0.42 - Math.cos(t * 1.3) * 0.08 * p;
    }
  };
}

/**
 * Hospital Relay Hub dome on the alpine spur (buried underground conduit routing —
 * ZERO cyan light beam poking out of the snow floor around the AO/PAT Lab!).
 */
function buildUserHubAndFiberBackbone(glowTex, snowMat) {
  void glowTex;
  const grp = new THREE.Group();

  const hubMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.36,
    metalness: 0.52
  });
  const hubBody = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.8, 2.6, 16), hubMat);
  hubBody.position.set(USER_HUB_POS.x, USER_HUB_POS.y + 1.3, USER_HUB_POS.z);
  grp.add(hubBody);

  const hubCap = new THREE.Mesh(
    new THREE.SphereGeometry(3.15, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.5),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.28, metalness: 0.74 })
  );
  hubCap.position.set(USER_HUB_POS.x, USER_HUB_POS.y + 2.55, USER_HUB_POS.z);
  grp.add(hubCap);

  if (snowMat) {
    // Wind-blown snow crown blanketing upper dome hemisphere
    const crownGeo = new THREE.SphereGeometry(3.26, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.39);
    const cPos = crownGeo.attributes.position;
    for (let i = 0; i < cPos.count; i++) {
      const cx = cPos.getX(i);
      const cy = cPos.getY(i);
      const cz = cPos.getZ(i);
      const n = 0.94 + fbm2D(cx * 0.55 + 1.7, cz * 0.55 - 2.3, 3) * 0.14;
      cPos.setXYZ(i, cx * n, cy * (0.98 + (n - 0.94) * 0.55), cz * n);
    }
    cPos.needsUpdate = true;
    crownGeo.computeVertexNormals();
    const crownMesh = new THREE.Mesh(crownGeo, snowMat);
    crownMesh.position.set(USER_HUB_POS.x, USER_HUB_POS.y + 2.58, USER_HUB_POS.z);
    crownMesh.rotation.set(0.08, 0.25, -0.07);
    crownMesh.userData.noSnow = true;
    grp.add(crownMesh);

    // 5 foundation snowbank drifts wrapping the hub base into the alpine spur (y=5.42m)
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2.0 + 0.3;
      const d = createSnowDriftMound(
        1.75 + hash2D(i, 2.7) * 0.65,
        0.72 + hash2D(i, 6.3) * 0.35,
        1.65 + hash2D(i, 8.9) * 0.55,
        70.0 + i * 1.8,
        snowMat
      );
      d.position.set(
        USER_HUB_POS.x + Math.cos(a) * 3.55,
        USER_HUB_POS.y - 0.08,
        USER_HUB_POS.z + Math.sin(a) * 3.55
      );
      grp.add(d);
    }

    applyAlpineSnowToObject(grp, {
      snowAmount: 0.15,
      snowBaseY: 5.42,
      baseDriftHeight: 1.65
    });
  }

  return {
    group: grp,
    update(t, powVal) {
      void t;
      void powVal;
    }
  };
}

function buildFallbackTdrsGateway() {
  const grp = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4a038,
    roughness: 0.34,
    metalness: 0.86
  });
  const dishMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    roughness: 0.42,
    metalness: 0.55,
    side: THREE.DoubleSide
  });
  const solarMat = new THREE.MeshStandardMaterial({
    color: 0x1e3a8a,
    roughness: 0.26,
    metalness: 0.78
  });

  const bus = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 4.2, 6), goldMat);
  grp.add(bus);

  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.8, 7.6), solarMat);
    wing.position.set(0, 0.2, side * 5.6);
    grp.add(wing);
  });

  // Dual Nadir-Pointing (Downward-Facing) Parabolic Dishes with Tripod Feed Horns
  const dishGeo = new THREE.SphereGeometry(3.2, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.42);
  [-4.8, 4.8].forEach((dx) => {
    const dWrap = new THREE.Group();
    dWrap.position.set(dx, -0.6, 0);
    dWrap.rotation.x = Math.PI;
    dWrap.rotation.z = dx < 0 ? -0.18 : 0.18;

    const dish = new THREE.Mesh(dishGeo, dishMat);
    dWrap.add(dish);

    const horn = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.75, 10), goldMat);
    horn.position.y = 1.65;
    dWrap.add(horn);

    const strutMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.8 });
    for (let s = 0; s < 3; s++) {
      const a = (s / 3) * Math.PI * 2.0;
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.35, 6), strutMat);
      strut.position.set(Math.cos(a) * 1.15, 1.35, Math.sin(a) * 1.15);
      strut.lookAt(0, 1.75, 0);
      strut.rotateX(Math.PI * 0.5);
      dWrap.add(strut);
    }

    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.4, 8), strutMat);
    boom.rotation.z = Math.PI * 0.5;
    boom.position.set(dx * 0.48, -0.4, 0);
    grp.add(boom);
    grp.add(dWrap);
  });

  const rxLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.75, 0.55, 0.5, 16),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc })
  );
  rxLens.position.y = -2.2;
  grp.add(rxLens);

  return grp;
}

function buildFallbackSpaceDataCenter() {
  const grp = new THREE.Group();
  const hullMat = new THREE.MeshStandardMaterial({
    color: 0xdbe5f0,
    roughness: 0.34,
    metalness: 0.80
  });
  const trussMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.45,
    metalness: 0.82
  });
  const solarMat = new THREE.MeshStandardMaterial({
    color: 0x172554,
    roughness: 0.22,
    metalness: 0.80
  });

  const core = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 14.5, 16), hullMat);
  core.rotation.z = Math.PI * 0.5;
  grp.add(core);

  const node = new THREE.Mesh(new THREE.SphereGeometry(2.6, 18, 14), hullMat);
  grp.add(node);

  const truss = new THREE.Mesh(new THREE.BoxGeometry(1.1, 22.0, 1.1), trussMat);
  grp.add(truss);

  [-8.6, 8.6].forEach((sy) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 8.2, 0.14), solarMat);
    wing.position.y = sy;
    grp.add(wing);
  });

  return grp;
}

function buildFallbackRelaySat() {
  const grp = new THREE.Group();
  const bus = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 2.2, 2.8),
    new THREE.MeshStandardMaterial({ color: 0xd9a13b, roughness: 0.34, metalness: 0.85 })
  );
  grp.add(bus);
  const solar = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.1, 2.1),
    new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.25, metalness: 0.75 })
  );
  grp.add(solar);
  return grp;
}

function buildDataCenterOpticalBooms() {
  const grp = new THREE.Group();
  const trussMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.42,
    metalness: 0.86
  });
  const podMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.34,
    metalness: 0.84
  });
  const lensCyan = new THREE.MeshBasicMaterial({ color: 0xbae6fd });
  const lensIce = new THREE.MeshBasicMaterial({ color: 0x93c5fd });

  const addBoomAndPod = (fromPt, toPt, lensMat, podRad = 0.24) => {
    const dv = new THREE.Vector3().subVectors(toPt, fromPt);
    const len = dv.length();
    if (len > 0.2) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, len, 8), trussMat);
      arm.position.addVectors(fromPt, toPt).multiplyScalar(0.5);
      arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dv.clone().normalize());
      grp.add(arm);
    }
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(podRad, podRad * 1.15, podRad * 1.6, 12), podMat);
    pod.position.copy(toPt);
    grp.add(pod);
    const emitter = new THREE.Mesh(new THREE.SphereGeometry(podRad * 0.56, 12, 10), lensMat);
    emitter.position.copy(toPt);
    grp.add(emitter);
  };

  addBoomAndPod(DATA_CENTER_POS, DATA_CENTER_RX_PORT, lensCyan, 0.22);
  addBoomAndPod(DATA_CENTER_RX_PORT, DATA_CENTER_TURRET, lensCyan, 0.26);
  addBoomAndPod(DATA_CENTER_POS, DATA_CENTER_DORSAL_PORT, lensIce, 0.20);
  addBoomAndPod(DATA_CENTER_POS, DATA_CENTER_AFT_PORT, lensCyan, 0.20);

  return grp;
}

/**
 * Stylized EMU fallback astronaut silhouette (center origin, height ~1.0 unit)
 * displayed cleanly if astronaut_clean.glb is still streaming or offline.
 */
function buildFallbackAstronaut() {
  const grp = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.68,
    metalness: 0.08
  });
  const darkJointMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.56,
    metalness: 0.35
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    roughness: 0.14,
    metalness: 0.94,
    emissive: 0x78350f,
    emissiveIntensity: 0.18
  });

  // Torso & PLSS Backpack
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.36, 0.20), suitMat);
  torso.position.set(0, 0.06, 0);
  grp.add(torso);

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.14), suitMat);
  pack.position.set(0, 0.08, -0.15);
  grp.add(pack);

  // Chest DCM Control Module
  const chestBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.07), darkJointMat);
  chestBox.position.set(0, 0.10, 0.12);
  grp.add(chestBox);

  // Helmet & Gold-Coated Visor (faces +Z)
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), suitMat);
  helmet.position.set(0, 0.35, 0.01);
  grp.add(helmet);

  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.108, 16, 12, -Math.PI * 0.42, Math.PI * 0.84, Math.PI * 0.24, Math.PI * 0.48),
    visorMat
  );
  visor.position.set(0, 0.35, 0.042);
  grp.add(visor);

  // Arms gently braced forward in zero-G posture
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.34, 10), suitMat);
    arm.position.set(side * 0.20, 0.06, 0.09);
    arm.rotation.set(-0.62, 0, side * -0.24);
    grp.add(arm);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), darkJointMat);
    glove.position.set(side * 0.24, -0.05, 0.20);
    grp.add(glove);

    // Legs softly bent in neutral buoyancy stance
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.054, 0.42, 10), suitMat);
    leg.position.set(side * 0.095, -0.27, side > 0 ? 0.05 : -0.02);
    leg.rotation.x = side > 0 ? -0.34 : -0.14;
    grp.add(leg);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.075, 0.16), darkJointMat);
    boot.position.set(side * 0.095, -0.46, side > 0 ? 0.14 : 0.04);
    grp.add(boot);
  });

  return grp;
}

/**
 * Zero-GC braided EVA Safety Tether connecting Space Data Center handrail
 * anchor -> drifting astronaut waist D-ring using a 20-segment InstancedMesh
 * along a live cubic Bezier catenary curve (true 3D thickness in WebGPU!).
 */
function buildEvaSafetyTether(segCount = 20) {
  const group = new THREE.Group();

  const cableGeo = new THREE.CylinderGeometry(0.032, 0.032, 1.0, 6, 1);
  const cableMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.16,
    roughness: 0.38,
    metalness: 0.62
  });
  const cableInst = new THREE.InstancedMesh(cableGeo, cableMat, segCount);
  cableInst.frustumCulled = false;
  group.add(cableInst);

  // Titanium carabiner clips welded at station handrail & astronaut waist harness
  const clipGeo = new THREE.CylinderGeometry(0.095, 0.095, 0.22, 10);
  const clipMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.32,
    metalness: 0.86
  });
  const anchorClip = new THREE.Mesh(clipGeo, clipMat);
  const waistClip = new THREE.Mesh(clipGeo, clipMat);
  group.add(anchorClip);
  group.add(waistClip);

  // Pre-allocated scratch objects for zero-GC per-frame curve updates
  const upY = new THREE.Vector3(0, 1, 0);
  const ctrl1 = new THREE.Vector3();
  const ctrl2 = new THREE.Vector3();
  const ptA = new THREE.Vector3();
  const ptB = new THREE.Vector3();
  const midPt = new THREE.Vector3();
  const segDir = new THREE.Vector3();
  const segQuat = new THREE.Quaternion();
  const segScale = new THREE.Vector3();
  const segMat4 = new THREE.Matrix4();

  function evalCubicBezier(p0, c1, c2, p1, s, out) {
    const inv = 1.0 - s;
    const b0 = inv * inv * inv;
    const b1 = 3.0 * inv * inv * s;
    const b2 = 3.0 * inv * s * s;
    const b3 = s * s * s;
    out.set(
      p0.x * b0 + c1.x * b1 + c2.x * b2 + p1.x * b3,
      p0.y * b0 + c1.y * b1 + c2.y * b2 + p1.y * b3,
      p0.z * b0 + c1.z * b1 + c2.z * b2 + p1.z * b3
    );
  }

  return {
    group,
    update(anchorPos, waistPos, t) {
      anchorClip.position.copy(anchorPos);
      waistClip.position.copy(waistPos);

      // Gentle zero-G tether slack sway in vacuum
      ctrl1.lerpVectors(anchorPos, waistPos, 0.32);
      ctrl1.x += Math.sin(t * 0.55) * 0.68 - 0.85;
      ctrl1.y -= 1.05 + Math.cos(t * 0.48) * 0.35;
      ctrl1.z += Math.sin(t * 0.41) * 0.45;

      ctrl2.lerpVectors(anchorPos, waistPos, 0.68);
      ctrl2.x += Math.cos(t * 0.51) * 0.55 - 0.42;
      ctrl2.y -= 0.72 + Math.sin(t * 0.44) * 0.30;
      ctrl2.z += Math.cos(t * 0.38) * 0.40;

      for (let i = 0; i < segCount; i++) {
        evalCubicBezier(anchorPos, ctrl1, ctrl2, waistPos, i / segCount, ptA);
        evalCubicBezier(anchorPos, ctrl1, ctrl2, waistPos, (i + 1) / segCount, ptB);

        segDir.subVectors(ptB, ptA);
        const segLen = Math.max(0.001, segDir.length());
        segDir.divideScalar(segLen);
        midPt.addVectors(ptA, ptB).multiplyScalar(0.5);
        segQuat.setFromUnitVectors(upY, segDir);
        segScale.set(1.0, segLen * 1.06, 1.0);
        segMat4.compose(midPt, segQuat, segScale);
        cableInst.setMatrixAt(i, segMat4);
      }
      cableInst.instanceMatrix.needsUpdate = true;
    }
  };
}

// ============================================================================
// 9. MAIN SPACE DATA CENTER & FSO TELECOM WORLD FACTORY
// ============================================================================
export function createSpaceDataCenter({
  scene,
  camera,
  glowTex,
  state,
  onModelAttached = null
}) {
  void state;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let isDisposed = false;

  const assetCfg =
    (typeof window !== 'undefined' && window.__COERJ_GLB_ASSETS) || {};
  const earthDiameter = Number(assetCfg.earthSize) || 770.0;
  const earthRadius = earthDiameter * 0.5;
  const earthCenter = new THREE.Vector3(0.0, 122.0 - earthRadius, 118.0);

  // Shared Procedural Textures
  const flareTex = createAnamorphicFlareTex();
  const cumulusTex = createVolumetricCumulusTex(isMobile ? 256 : 384);
  const billowTex = createCloudBillowSpriteTex();
  const alpineSnowTex = createAlpineSnowTexture(isMobile ? 192 : 256);
  const snowMats = createSharedSnowMaterials(alpineSnowTex);

  // Root Groups
  const groundGroup = new THREE.Group();
  groundGroup.visible = true;
  scene.add(groundGroup);

  const spaceGroup = new THREE.Group();
  spaceGroup.visible = false;
  spaceGroup.scale.setScalar(0.0001);
  scene.add(spaceGroup);

  // --------------------------------------------------------------------------
  // 9A. GROUND ALPINE OGS OBSERVATORY, 3D AO/PAT LAB & FIBER BACKBONE
  // --------------------------------------------------------------------------
  const ogsMount = new THREE.Group();
  ogsMount.position.copy(OGS_DOME_POS);
  ogsMount.rotation.y = typeof assetCfg.ogsRotY === 'number' ? assetCfg.ogsRotY : -1.52;
  groundGroup.add(ogsMount);

  const fallbackOgs = buildFallbackOgsObservatory(snowMats.snowDriftMat);
  ogsMount.add(fallbackOgs);

  // Persistent OGS plinth foundation snowbank ring (grounded for both fallback & GLB!)
  const ogsSnowDrifts = buildOgsSnowDrifts(snowMats.snowDriftMat);
  ogsSnowDrifts.position.copy(OGS_DOME_POS);
  groundGroup.add(ogsSnowDrifts);

  // Ground Station Operations Building (futuristic_building.glb) + OGS Walkway
  const stationBuildingMount = new THREE.Group();
  stationBuildingMount.position.copy(STATION_BUILDING_POS);
  groundGroup.add(stationBuildingMount);

  const fallbackStationBuilding = buildFallbackStationBuilding(snowMats.snowDriftMat);
  stationBuildingMount.add(fallbackStationBuilding);

  const stationWalkway = buildStationWalkwayToOgs(snowMats.snowDriftMat);
  groundGroup.add(stationWalkway);

  const aoPatLab = buildAerospaceAoPatLab(snowMats.snowDriftMat);
  groundGroup.add(aoPatLab.group);
  if (aoPatLab.labLight) scene.add(aoPatLab.labLight);

  const userHubAndFiber = buildUserHubAndFiberBackbone(glowTex, snowMats.snowDriftMat);
  groundGroup.add(userHubAndFiber.group);

  // --------------------------------------------------------------------------
  // 9B. STAGE 3 HOLLYWOOD VOLUMETRIC CLOUD-BREACH TUNNEL (ASCENT 360°)
  // --------------------------------------------------------------------------
  const cloudBreachSys = buildHollywoodCloudBreachSystem({
    cumulusTex,
    billowTex,
    glowTex,
    isMobile
  });
  scene.add(cloudBreachSys.group);

  // --------------------------------------------------------------------------
  // 9C. ORBITAL EARTH 8K, 2-LAYER RAYLEIGH LIMB, DEEP STARS, SUN & NASA FLEET
  // --------------------------------------------------------------------------
  const uEarthSunDir = uniform(ORBITAL_EARTH_SUN_DIR.clone());
  const uCloudVis = uniform(0.0);
  const procEarthMaps = createImaxEarthMaps(isMobile);

  const earthSpinGroup = new THREE.Group();
  earthSpinGroup.position.copy(earthCenter);
  // Orient Asia / Thailand / Europe cleanly upward into the orbital camera panorama
  earthSpinGroup.rotation.set(0.42, -1.95, 0.14);
  spaceGroup.add(earthSpinGroup);

  const segW = isMobile ? 96 : 128;
  const segH = isMobile ? 64 : 80;

  const earthSurfBundle = createTslImaxEarthMaterial({
    albedoTex: procEarthMaps.albedoTex,
    maskTex: procEarthMaps.maskTex,
    cloudTex: procEarthMaps.cloudTex,
    detailTex: cumulusTex,
    uSunDir: uEarthSunDir
  });
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, segW, segH),
    earthSurfBundle.mat
  );
  earthMesh.renderOrder = 1;
  earthMesh.frustumCulled = false;
  earthSpinGroup.add(earthMesh);

  const earthCloudBundle = createTslImaxCloudMaterial({
    cloudTex: procEarthMaps.cloudTex,
    detailTex: cumulusTex,
    uSunDir: uEarthSunDir,
    uVis: uCloudVis
  });
  const earthCloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.0055, segW, segH),
    earthCloudBundle.mat
  );
  earthCloudMesh.renderOrder = 2;
  earthCloudMesh.frustumCulled = false;
  earthSpinGroup.add(earthCloudMesh);

  const rayleighLimb = buildImaxRayleighLimb(earthRadius, uEarthSunDir, isMobile);
  rayleighLimb.position.copy(earthCenter);
  spaceGroup.add(rayleighLimb);

  // Deep Space Background Stars (Single StaticDrawUsage InstancedMesh — zero CPU overhead)
  const starCount = isMobile ? 220 : 480;
  const starGeo = new THREE.PlaneGeometry(2.6, 2.6);
  const starMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe2eeff,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const spaceStars = new THREE.InstancedMesh(starGeo, starMat, starCount);
  spaceStars.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  spaceStars.frustumCulled = false;
  const starDummy = new THREE.Object3D();
  for (let i = 0; i < starCount; i++) {
    const th = hash2D(i, 1.9) * Math.PI * 2.0;
    const ph = Math.acos(2.0 * hash2D(i, 4.3) - 1.0);
    const rad = 640.0 + hash2D(i, 7.1) * 280.0;
    starDummy.position.set(
      DATA_CENTER_POS.x + Math.sin(ph) * Math.cos(th) * rad,
      DATA_CENTER_POS.y + Math.abs(Math.cos(ph)) * rad * 0.78 - 80.0,
      DATA_CENTER_POS.z + Math.sin(ph) * Math.sin(th) * rad
    );
    starDummy.lookAt(DATA_CENTER_POS);
    starDummy.scale.setScalar(0.35 + Math.pow(hash2D(i, 9.7), 1.8) * 1.55);
    starDummy.updateMatrix();
    spaceStars.setMatrixAt(i, starDummy.matrix);
  }
  spaceStars.instanceMatrix.needsUpdate = true;
  spaceGroup.add(spaceStars);

  // Astrophysical Sun & 7-Element Camera Lens Flare System
  const sunSystem = buildAstrophysicalSunSystem({ glowTex, flareTex });
  spaceGroup.add(sunSystem.group);

  // Spacecraft Fleet Mounts (TDRS Gateway, Space Data Center + Exterior Booms, Relays, Orbiters)
  const gatewayMount = new THREE.Group();
  gatewayMount.position.copy(GATEWAY_SAT_POS);
  spaceGroup.add(gatewayMount);
  const fallbackGateway = buildFallbackTdrsGateway();
  gatewayMount.add(fallbackGateway);

  const dataCenterMount = new THREE.Group();
  dataCenterMount.position.copy(DATA_CENTER_POS);
  spaceGroup.add(dataCenterMount);
  const fallbackDataCenter = buildFallbackSpaceDataCenter();
  dataCenterMount.add(fallbackDataCenter);

  const dcOpticalBooms = buildDataCenterOpticalBooms();
  spaceGroup.add(dcOpticalBooms);

  // EVA Astronaut Spacewalk Pivot (floats beside Space Data Center +Z face)
  const astronautSize = Number(assetCfg.astronautSize) || 5.2;
  const astronautPivot = new THREE.Group();
  astronautPivot.position.copy(ASTRONAUT_BASE_POS);
  spaceGroup.add(astronautPivot);

  const astronautMount = new THREE.Group();
  astronautPivot.add(astronautMount);

  const fallbackAstronaut = buildFallbackAstronaut();
  fallbackAstronaut.scale.setScalar(astronautSize);
  astronautMount.add(fallbackAstronaut);

  // Subtle dual EVA helmet headlamp glow sprites (zero extra dynamic PointLight cost!)
  const astrLampSprites = [-1, 1].map((side) => {
    const lMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(lMat);
    sp.position.set(side * 0.088 * astronautSize, 0.37 * astronautSize, 0.085 * astronautSize);
    sp.scale.setScalar(0.68);
    sp.renderOrder = 6;
    astronautPivot.add(sp);
    return { sp, mat: lMat };
  });

  // Dynamic curved safety tether connecting station hull -> astronaut waist D-ring
  const evaTether = buildEvaSafetyTether(isMobile ? 14 : 20);
  spaceGroup.add(evaTether.group);

  // Pre-allocated zero-GC scratch vectors for EVA drift & tether tracking
  const astrWaistLocal = new THREE.Vector3(0.0, -0.06 * astronautSize, 0.12 * astronautSize);
  const astrWaistWorld = new THREE.Vector3();
  const tetherAnchorWorld = ASTRONAUT_TETHER_ANCHOR.clone();

  const relay1Mount = new THREE.Group();
  relay1Mount.position.copy(RELAY_1_POS);
  spaceGroup.add(relay1Mount);
  const fallbackRelay1 = buildFallbackRelaySat();
  relay1Mount.add(fallbackRelay1);

  const relay2Mount = new THREE.Group();
  relay2Mount.position.copy(RELAY_2_POS);
  spaceGroup.add(relay2Mount);
  const fallbackRelay2 = buildFallbackRelaySat();
  relay2Mount.add(fallbackRelay2);

  const orbiterMounts = [
    { angle: 0.85, speed: 0.085, radius: 58.0, yBase: 174.0 },
    { angle: 3.95, speed: -0.072, radius: 66.0, yBase: 168.0 }
  ].map((cfg) => {
    const mount = new THREE.Group();
    const fallback = buildFallbackRelaySat();
    fallback.scale.setScalar(0.68);
    mount.add(fallback);
    spaceGroup.add(mount);
    return { ...cfg, mount, fallback };
  });

  // --------------------------------------------------------------------------
  // 9D. ALL HARD SCI-FI ALTITUDE-MASKED HDR LASERS (COLD REALISM PALETTE)
  // --------------------------------------------------------------------------
  const uplinkAtmoExitPt = new THREE.Vector3().lerpVectors(OPT_EMITTER_POS, GATEWAY_RX_PORT, 0.74);
  const uplinkCloudImpactPt = new THREE.Vector3().lerpVectors(OPT_EMITTER_POS, GATEWAY_RX_PORT, 0.25);
  const uplinkBeam = buildHighEnergyUplinkLaser({
    startPos: OPT_EMITTER_POS,
    endPos: GATEWAY_RX_PORT,
    coreHex: 0xf4fbff,
    sheathHex: 0x38bdf8,
    coreRadius: 0.20,
    sheathRadius: 0.80,
    includeAirCone: true,
    planetCenter: earthCenter,
    planetRadius: earthRadius,
    atmosphereHeight: 26.0,
    isVacuumLink: false,
    entryPoint: uplinkAtmoExitPt,
    impactLightPos: uplinkCloudImpactPt,
    glowTex,
    flareTex,
    isMobile
  });
  scene.add(uplinkBeam.group);
  if (uplinkBeam.impactLight) scene.add(uplinkBeam.impactLight);
  // Narrow PAT Acquisition Beacon (OGS -> TDRS — Cold Ice-Blue Hard Sci-Fi Telemetry)
  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const beaconDir = new THREE.Vector3().subVectors(GATEWAY_RX_PORT, OPT_EMITTER_POS);
  const beaconBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.050, 0.050, beaconDir.length(), 8, 1, true),
    beaconMat
  );
  beaconBeam.position.addVectors(OPT_EMITTER_POS, GATEWAY_RX_PORT).multiplyScalar(0.5);
  beaconBeam.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), beaconDir.clone().normalize());
  scene.add(beaconBeam);

  // OISL Vacuum Inter-Satellite Links (Cold Ice-White/Cobalt-Blue — ZERO fantasy neon green!)
  const oislBeams = [
    buildHighEnergyUplinkLaser({
      startPos: GATEWAY_TX_PORT,
      endPos: DATA_CENTER_RX_PORT,
      coreHex: 0xf4fbff,
      sheathHex: 0x38bdf8,
      coreRadius: 0.14,
      sheathRadius: 0.48,
      includeAirCone: false,
      planetCenter: earthCenter,
      planetRadius: earthRadius,
      atmosphereHeight: 26.0,
      isVacuumLink: true,
      glowTex,
      flareTex,
      isMobile
    }),
    buildHighEnergyUplinkLaser({
      startPos: DATA_CENTER_DORSAL_PORT,
      endPos: RELAY_2_POS,
      coreHex: 0xeef6ff,
      sheathHex: 0x60a5fa,
      coreRadius: 0.14,
      sheathRadius: 0.48,
      includeAirCone: false,
      planetCenter: earthCenter,
      planetRadius: earthRadius,
      atmosphereHeight: 26.0,
      isVacuumLink: true,
      glowTex,
      flareTex,
      isMobile
    }),
    buildHighEnergyUplinkLaser({
      startPos: DATA_CENTER_AFT_PORT,
      endPos: RELAY_1_POS,
      coreHex: 0xf4fbff,
      sheathHex: 0x38bdf8,
      coreRadius: 0.13,
      sheathRadius: 0.44,
      includeAirCone: false,
      planetCenter: earthCenter,
      planetRadius: earthRadius,
      atmosphereHeight: 26.0,
      isVacuumLink: true,
      glowTex,
      flareTex,
      isMobile
    }),
    buildHighEnergyUplinkLaser({
      startPos: GATEWAY_TX_PORT,
      endPos: RELAY_2_POS,
      coreHex: 0xeef6ff,
      sheathHex: 0x60a5fa,
      coreRadius: 0.12,
      sheathRadius: 0.40,
      includeAirCone: false,
      planetCenter: earthCenter,
      planetRadius: earthRadius,
      atmosphereHeight: 26.0,
      isVacuumLink: true,
      glowTex,
      flareTex,
      isMobile
    })
  ];
  oislBeams.forEach((b) => spaceGroup.add(b.group));

  // Space Data Center Grazing Return Laser (Vacuum at Turret -> Ignites at Atmospheric Entry!)
  const returnEndPt = new THREE.Vector3().lerpVectors(DATA_CENTER_TURRET, DIAMOND_ANCHOR, 0.36);
  const returnAtmoEntryPt = new THREE.Vector3().lerpVectors(DATA_CENTER_TURRET, DIAMOND_ANCHOR, 0.145);
  const returnBeam = buildHighEnergyUplinkLaser({
    startPos: DATA_CENTER_TURRET,
    endPos: returnEndPt,
    coreHex: 0xf4fbff,
    sheathHex: 0x38bdf8,
    coreRadius: 0.20,
    sheathRadius: 0.82,
    includeAirCone: false,
    planetCenter: earthCenter,
    planetRadius: earthRadius,
    atmosphereHeight: 26.0,
    isVacuumLink: false,
    entryPoint: returnAtmoEntryPt,
    impactLightPos: DATA_CENTER_TURRET,
    glowTex,
    flareTex,
    isMobile
  });
  spaceGroup.add(returnBeam.group);
  if (returnBeam.impactLight) scene.add(returnBeam.impactLight);
  // --------------------------------------------------------------------------
  // 9E. WAVE-1 / WAVE-2 PARALLEL NASA .GLB LOADER + EARTH GLB INTEGRITY GUARD
  // --------------------------------------------------------------------------
  const gltfLoader = new GLTFLoader();
  try {
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    gltfLoader.setDRACOLoader(draco);
    if (MeshoptDecoder) gltfLoader.setMeshoptDecoder(MeshoptDecoder);
  } catch (_) {}

  const glbCache = Object.create(null);
  const glbCloudMeshes = [];

  function loadGlbCached(url) {
    if (!url) return Promise.resolve(null);
    if (!glbCache[url]) {
      glbCache[url] = new Promise((resolve) => {
        gltfLoader.load(
          url,
          (gltf) => resolve(gltf),
          undefined,
          (err) => {
            console.warn('[spaceDataCenter] GLB load fallback:', url, err);
            resolve(null);
          }
        );
      });
    }
    return glbCache[url];
  }

  function normalizeAndAttachGlb({
    gltf,
    mount,
    fallbackObj,
    targetSize,
    rotX = 0,
    rotY = 0,
    rotZ = 0,
    alignBottom = false,
    stripFlagMaterials = false,
    stripDefaultCube = false,
    applySnow = false,
    snowAmount = 0.12,
    snowBaseY = 14.42,
    addRoofSnowCap = false,
    snowLocalGroundY = 0.27
  }) {
    if (!gltf || !gltf.scene || !mount || isDisposed) return false;
    const clone = gltf.scene.clone(true);
    clone.updateMatrixWorld(true);

    // 1. Pre-scan & strip stray Blender Default Cube + national-flag meshes BEFORE sizing bounds
    if (stripDefaultCube || stripFlagMaterials) {
      const preBox = new THREE.Box3().setFromObject(clone);
      const preSize = new THREE.Vector3();
      preBox.getSize(preSize);
      const sceneMaxDim = Math.max(preSize.x, preSize.y, preSize.z, 1e-4);

      const tmpMeshBox = new THREE.Box3();
      const tmpMeshSize = new THREE.Vector3();
      const nodesToRemove = [];
      let remainingVerts = 0;

      clone.traverse((o) => {
        if (!o.isMesh || !o.geometry) return;
        const posAttr = o.geometry.attributes && o.geometry.attributes.position;
        const vCount = posAttr ? posAttr.count : 0;
        const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];

        // Reject Blender's 2x2x2 Default Cube (24/8 verts, untextured, cubical) swallowing the model
        if (stripDefaultCube && vCount <= 36) {
          const hasAnyMap = mats.some((m) =>
            Boolean(m && (m.map || m.normalMap || m.emissiveMap || m.roughnessMap))
          );
          tmpMeshBox.setFromObject(o);
          tmpMeshBox.getSize(tmpMeshSize);
          const mx = Math.max(tmpMeshSize.x, tmpMeshSize.y, tmpMeshSize.z);
          const mn = Math.max(1e-5, Math.min(tmpMeshSize.x, tmpMeshSize.y, tmpMeshSize.z));
          const isCubeShape = mx > 1e-4 && mx / mn <= 1.08;
          const isCubeNamed = /^cube(\.\d+)?$/i.test(String(o.name || '').trim());
          if (!hasAnyMap && isCubeShape && (isCubeNamed || mx >= sceneMaxDim * 0.82)) {
            nodesToRemove.push(o);
            return;
          }
        }

        // Remove national-flag / insignia primitives cleanly before bounding-box normalization
        if (stripFlagMaterials && mats.length > 0) {
          const hasFlagMat = mats.some((m) =>
            /09__badge|10__insignia|11__insignia|badge[\s_]?blue|insignia[\s_]?(white|red)/i.test(
              String((m && m.name) || '')
            )
          );
          if (hasFlagMat) {
            nodesToRemove.push(o);
            return;
          }
        }

        remainingVerts += vCount;
      });

      for (let i = 0; i < nodesToRemove.length; i++) {
        if (nodesToRemove[i].parent) {
          nodesToRemove[i].parent.remove(nodesToRemove[i]);
        } else {
          nodesToRemove[i].visible = false;
        }
      }

      // If the .glb contained ONLY Blender's Default Cube with no real astronaut, keep fallback EMU
      if (stripDefaultCube && remainingVerts < 150) {
        console.warn(
          '[spaceDataCenter] Astronaut GLB contained only a Blender Default Cube -> keeping stylized EMU astronaut.'
        );
        return false;
      }

      clone.updateMatrixWorld(true);
    }

    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z);
    if (!Number.isFinite(maxDim) || maxDim <= 1e-5) return false;

    const sc = targetSize / maxDim;
    const wrapper = new THREE.Group();
    clone.scale.setScalar(sc);

    if (alignBottom) {
      clone.position.set(-center.x * sc, -box.min.y * sc, -center.z * sc);
    } else {
      clone.position.set(-center.x * sc, -center.y * sc, -center.z * sc);
    }

    wrapper.add(clone);

    // Optional sculpted 3D roof snow blanket & base snowbanks matched to GLB silhouette
    if (addRoofSnowCap) {
      try {
        const glbSnowCap = buildGlbBuildingSnowCap(
          wrapper,
          clone,
          snowMats.snowDriftMat,
          snowLocalGroundY
        );
        wrapper.add(glbSnowCap);
      } catch (err) {
        console.warn('[spaceDataCenter] GLB roof snow cap notice:', err);
      }
    }

    wrapper.rotation.set(rotX, rotY, rotZ);

    clone.traverse((o) => {
      if (o.isMesh && o.material) {
        o.castShadow = false;
        o.receiveShadow = false;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (m.map) m.map.anisotropy = Math.max(m.map.anisotropy || 1, 4);
          // Give EVA suit & golden visor crisp orbital reflection against pitch-black space
          if (stripDefaultCube && typeof m.envMapIntensity === 'number') {
            m.envMapIntensity = Math.max(m.envMapIntensity, 1.6);
          }
        });
      }
    });

    // Apply TSL world-space alpine snow & frost coating to the GLB building materials
    if (applySnow) {
      applyAlpineSnowToObject(clone, {
        snowAmount,
        snowBaseY,
        baseDriftHeight: 2.15
      });
    }

    if (fallbackObj) fallbackObj.visible = false;
    mount.add(wrapper);
    if (typeof onModelAttached === 'function') {
      try {
        onModelAttached(wrapper);
      } catch (_) {}
    }
    return true;
  }

  async function attachRealEarthGlb(url) {
    const gltf = await loadGlbCached(url);
    if (!gltf || !gltf.scene || isDisposed) return false;

    const root = gltf.scene.clone(true);
    root.updateMatrixWorld(true);

    const moonRe = /moon|luna|lunar|satellite|orbit|star|skybox|galaxy/i;
    const atmoRe = /atmo|atmosphere|halo|glow|fresnel|aura|rim|outer_shell/i;
    const cloudRe = /cloud|clouds|weather|cyclone/i;

    const meshEntries = [];
    const tmpBox = new THREE.Box3();
    const tmpSize = new THREE.Vector3();
    const tmpCenter = new THREE.Vector3();

    root.traverse((obj) => {
      if (!obj.isMesh || !obj.geometry) return;
      const posAttr = obj.geometry.attributes && obj.geometry.attributes.position;
      const vertCount = posAttr ? posAttr.count : 0;
      tmpBox.setFromObject(obj);
      tmpBox.getSize(tmpSize);
      tmpBox.getCenter(tmpCenter);
      const diam = Math.max(tmpSize.x, tmpSize.y, tmpSize.z);
      const minAxis = Math.max(1e-5, Math.min(tmpSize.x, tmpSize.y, tmpSize.z));
      const aspect = diam / minAxis;

      const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
      const nameBlob = `${obj.name || ''} ${(mat && mat.name) || ''}`;
      const hasColorTex = Boolean(mat && (mat.map || mat.alphaMap));

      meshEntries.push({
        obj,
        mat,
        vertCount,
        diam,
        aspect,
        center: tmpCenter.clone(),
        isMoon: moonRe.test(nameBlob),
        isAtmo: atmoRe.test(nameBlob),
        isCloud: cloudRe.test(nameBlob),
        isTransparentMat: Boolean(mat && (mat.transparent || mat.alphaMap)),
        hasColorTex
      });
    });

    const solidCandidates = meshEntries.filter(
      (e) =>
        !e.isMoon &&
        !e.isAtmo &&
        e.vertCount >= 120 &&
        e.aspect <= 1.26 &&
        e.diam > 1e-4 &&
        e.hasColorTex
    );
    if (solidCandidates.length === 0) {
      console.warn('[spaceDataCenter] earth_8k.glb failed integrity check -> keeping procedural IMAX Earth.');
      return false;
    }

    solidCandidates.sort((a, b) => b.diam - a.diam);
    const largestDiam = solidCandidates[0].diam;
    const largestCenter = solidCandidates[0].center;
    const planetCluster = solidCandidates.filter(
      (e) => e.center.distanceTo(largestCenter) <= largestDiam * 0.22 && e.diam >= largestDiam * 0.85
    );
    planetCluster.sort((a, b) => {
      const scoreA = (a.isCloud || a.isTransparentMat ? 1 : 0) * 1000 + a.diam;
      const scoreB = (b.isCloud || b.isTransparentMat ? 1 : 0) * 1000 + b.diam;
      return scoreA - scoreB;
    });

    const primary = planetCluster[0] || solidCandidates[0];
    const pCenter = primary.center;
    const pDiam = primary.diam;
    const maxTexDim = isMobile ? 2048 : 4096;

    const primStats = primary.mat && primary.mat.map ? probeTextureStats(primary.mat.map) : null;
    if (primStats && primStats.isBlankSolid) {
      console.warn('[spaceDataCenter] earth_8k.glb primary map is blank solid -> keeping procedural IMAX Earth.');
      return false;
    }

    let attachedSurface = false;
    let attachedCloudCount = 0;

    for (let i = 0; i < meshEntries.length; i++) {
      const e = meshEntries[i];
      const dist = e.center.distanceTo(pCenter);
      const isOffCenter = dist > pDiam * 0.22;

      if (
        e.isMoon ||
        e.isAtmo ||
        isOffCenter ||
        e.vertCount < 120 ||
        e.aspect > 1.26 ||
        !e.hasColorTex
      ) {
        e.obj.visible = false;
        continue;
      }

      const isOuterShell =
        e.obj !== primary.obj && e.diam > pDiam * 1.001 && e.diam < pDiam * 1.08;
      const treatAsCloud =
        e.obj !== primary.obj && (e.isCloud || e.isTransparentMat || isOuterShell);

      if (treatAsCloud) {
        const cloudSrc = (e.mat && e.mat.alphaMap) || (e.mat && e.mat.map) || null;
        const cStats = cloudSrc ? probeTextureStats(cloudSrc) : null;
        if (cloudSrc && !(cStats && cStats.isBlankSolid)) {
          await yieldNextFrame();
          if (isDisposed) return false;
          const safeCloudTex = await maybeDownscaleTextureAsync(cloudSrc, 2048);
          const cldBundle = createTslImaxCloudMaterial({
            cloudTex: safeCloudTex,
            detailTex: cumulusTex,
            uSunDir: uEarthSunDir,
            uVis: uCloudVis
          });
          e.obj.material = cldBundle.mat;
          e.obj.renderOrder = 2;
          e.obj.frustumCulled = false;
          glbCloudMeshes.push({ mesh: e.obj, bundle: cldBundle });
          attachedCloudCount++;
        } else {
          e.obj.visible = false;
        }
      } else if (e.obj === primary.obj) {
        const rawMap = (e.mat && e.mat.map) || null;
        const rawNight =
          e.mat && e.mat.emissiveMap && e.mat.emissiveMap !== rawMap ? e.mat.emissiveMap : null;
        if (rawMap) {
          await yieldNextFrame();
          if (isDisposed) return false;
          const safeAlb = await maybeDownscaleTextureAsync(rawMap, maxTexDim);
          await yieldNextFrame();
          if (isDisposed) return false;
          const safeNight = rawNight
            ? await maybeDownscaleTextureAsync(rawNight, isMobile ? 1024 : 2048)
            : null;
          const surfBundle = createTslGlbEarthSurfaceMaterial({
            mapTex: safeAlb,
            nightTex: safeNight,
            detailTex: cumulusTex,
            uSunDir: uEarthSunDir
          });
          e.obj.material = surfBundle.mat;
          e.obj.renderOrder = 1;
          e.obj.frustumCulled = false;
          attachedSurface = true;
        } else {
          e.obj.visible = false;
        }
      } else {
        e.obj.visible = false;
      }
    }

    if (!attachedSurface) return false;

    const sc = earthDiameter / pDiam;
    const earthWrapper = new THREE.Group();
    root.scale.setScalar(sc);
    root.position.set(-pCenter.x * sc, -pCenter.y * sc, -pCenter.z * sc);
    earthWrapper.add(root);

    earthMesh.visible = false;
    if (attachedCloudCount > 0) {
      earthCloudMesh.visible = false;
    }

    earthSpinGroup.add(earthWrapper);
    if (typeof onModelAttached === 'function') {
      try {
        onModelAttached(earthWrapper);
      } catch (_) {}
    }
    return true;
  }

  // Kick off Wave-1 (OGS + TDRS + Space Data Center) immediately, then Wave-2 (Relays + Earth 8K)
  // Exposed via waitForReady() so main.js AAA Cutscene Pre-Load Lock finishes VRAM hydration before GO!
  const assetsReadyPromise = (async () => {
    try {
      const wave1Tasks = [];
      if (assetCfg.ogs) {
        wave1Tasks.push(
          loadGlbCached(assetCfg.ogs).then((gltf) =>
            normalizeAndAttachGlb({
              gltf,
              mount: ogsMount,
              fallbackObj: fallbackOgs,
              targetSize: Number(assetCfg.ogsSize) || 13.5,
              alignBottom: true,
              applySnow: true,
              snowAmount: 0.16,
              snowBaseY: 14.42
            })
          )
        );
      }
      const stationBuildingUrl =
        assetCfg.stationBuilding || encodeURI('./assets/futuristic_building.glb');
      if (stationBuildingUrl) {
        wave1Tasks.push(
          loadGlbCached(stationBuildingUrl).then((gltf) =>
            normalizeAndAttachGlb({
              gltf,
              mount: stationBuildingMount,
              fallbackObj: fallbackStationBuilding,
              targetSize: Number(assetCfg.stationBuildingSize) || 21.5,
              rotY:
                typeof assetCfg.stationBuildingRotY === 'number'
                  ? assetCfg.stationBuildingRotY
                  : 0.46,
              alignBottom: true,
              applySnow: true,
              snowAmount: 0.12,
              snowBaseY: 14.42,
              addRoofSnowCap: true,
              snowLocalGroundY: 0.27
            })
          )
        );
      }
      const stationBuildingUrl =
        assetCfg.stationBuilding || encodeURI('./assets/futuristic_building.glb');
      if (stationBuildingUrl) {
        wave1Tasks.push(
          loadGlbCached(stationBuildingUrl).then((gltf) =>
            normalizeAndAttachGlb({
              gltf,
              mount: stationBuildingMount,
              fallbackObj: fallbackStationBuilding,
              targetSize: Number(assetCfg.stationBuildingSize) || 21.5,
              rotY:
                typeof assetCfg.stationBuildingRotY === 'number'
                  ? assetCfg.stationBuildingRotY
                  : 0.46,
              alignBottom: true
            })
          )
        );
      }
      if (assetCfg.gateway) {
        wave1Tasks.push(
          loadGlbCached(assetCfg.gateway).then((gltf) =>
            normalizeAndAttachGlb({
              gltf,
              mount: gatewayMount,
              fallbackObj: fallbackGateway,
              targetSize: Number(assetCfg.gatewaySize) || 22.0,
              rotX: typeof assetCfg.gatewayRotX === 'number' ? assetCfg.gatewayRotX : 2.55,
              rotY: typeof assetCfg.gatewayRotY === 'number' ? assetCfg.gatewayRotY : 0.0
            })
          )
        );
      }
      if (assetCfg.dataCenter) {
        wave1Tasks.push(
          loadGlbCached(assetCfg.dataCenter).then((gltf) =>
            normalizeAndAttachGlb({
              gltf,
              mount: dataCenterMount,
              fallbackObj: fallbackDataCenter,
              targetSize: Number(assetCfg.dataCenterSize) || 42.0
            })
          )
        );
      }
      if (assetCfg.astronaut) {
        wave1Tasks.push(
          loadGlbCached(assetCfg.astronaut).then((gltf) =>
            normalizeAndAttachGlb({
              gltf,
              mount: astronautMount,
              fallbackObj: fallbackAstronaut,
              targetSize: astronautSize,
              rotY: -0.78, // 3/4 golden-visor profile angled toward optical turret & +Z orbit camera
              stripFlagMaterials: true,
              stripDefaultCube: true
            })
          )
        );
      }

      await Promise.allSettled(wave1Tasks);
      if (isDisposed) return;

      const wave2Tasks = [];
      if (assetCfg.relay) {
        wave2Tasks.push(
          loadGlbCached(assetCfg.relay).then((gltf) => {
            normalizeAndAttachGlb({
              gltf,
              mount: relay1Mount,
              fallbackObj: fallbackRelay1,
              targetSize: Number(assetCfg.relaySize) || 16.5
            });
            normalizeAndAttachGlb({
              gltf,
              mount: relay2Mount,
              fallbackObj: fallbackRelay2,
              targetSize: Number(assetCfg.relaySize) || 16.5
            });
          })
        );
      }
      if (Array.isArray(assetCfg.orbiting)) {
        assetCfg.orbiting.forEach((orbUrl, idx) => {
          const om = orbiterMounts[idx];
          if (!om || !orbUrl) return;
          wave2Tasks.push(
            loadGlbCached(orbUrl).then((gltf) =>
              normalizeAndAttachGlb({
                gltf,
                mount: om.mount,
                fallbackObj: om.fallback,
                targetSize: Number(assetCfg.orbitingSize) || 11.5
              })
            )
          );
        });
      }
      if (assetCfg.earth) {
        wave2Tasks.push(attachRealEarthGlb(assetCfg.earth));
      }

      await Promise.allSettled(wave2Tasks);
    } catch (err) {
      console.warn('[spaceDataCenter] Async NASA GLB hydration notice:', err);
    }
  })();

  // --------------------------------------------------------------------------
  // 9F. PUBLIC LIFECYCLE CONTROLLERS (100% API-COMPATIBLE WITH src/main.js)
  // --------------------------------------------------------------------------
  function updateIdle({ dt, t, cameraPos, chargeProgress }) {
    void dt;
    void cameraPos;
    groundGroup.visible = true;
    groundGroup.scale.setScalar(1.0);
    spaceGroup.visible = false;
    spaceGroup.scale.setScalar(0.0001);

    aoPatLab.update(t, chargeProgress * 0.55);
    userHubAndFiber.update(t, chargeProgress * 0.65);
    cloudBreachSys.update({ t, cloudBreach: 0.0, uplinkPower: 0.0, deckVis: 0.0 });
    uplinkBeam.update(t, 0.0, 0.0);
    beaconBeam.visible = false;
    beaconMat.opacity = 0.0;
    returnBeam.update(t, 0.0, 0.0);
    oislBeams.forEach((b) => b.update(t, 0.0, 0.0));
  }

  function updateLaunch({
    dt,
    t,
    cameraPos,
    cloudBreach = 0.0,
    sonicShock = 0.0,
    spaceFade = 1.0,
    fiberPower = 0.0,
    aoPatPower = 0.0,
    beaconPower = 0.0,
    uplinkPower = 0.0,
    oislPower = 0.0,
    returnBeamPower = 0.0
  }) {
    void dt;
    const camY = cameraPos ? cameraPos.y : 20.0;

    const gVis = camY < 108.0 && spaceFade > 0.02;
    groundGroup.visible = gVis;
    groundGroup.scale.setScalar(gVis ? 1.0 : 0.0001);
    if (gVis) {
      aoPatLab.update(t, aoPatPower);
      userHubAndFiber.update(t, fiberPower);
    } else if (aoPatLab.labLight) {
      aoPatLab.labLight.intensity = 0.0;
    }

    const cloudDeckVis =
      smoother01((camY - 22.0) / 14.0) * (1.0 - smoother01((camY - 82.0) / 22.0)) * spaceFade;
    cloudBreachSys.update({
      t,
      cloudBreach,
      uplinkPower,
      deckVis: cloudDeckVis
    });

    const sReveal = clamp01(spaceFade) * smoother01((camY - 34.0) / 28.0);
    const spaceActive = sReveal > 0.01;
    spaceGroup.visible = spaceActive;
    spaceGroup.scale.setScalar(spaceActive ? 1.0 : 0.0001);

    uplinkBeam.update(t, uplinkPower * spaceFade, Math.max(sonicShock, cloudBreach * 0.45));
    beaconBeam.visible = beaconPower > 0.01 && spaceFade > 0.01;
    beaconMat.opacity = clamp01(beaconPower) * spaceFade * (0.42 + 0.16 * Math.sin(t * 16.0));

    if (spaceActive) {
      earthSpinGroup.rotation.y = -1.95 + t * 0.0048;
      earthCloudMesh.rotation.y = t * 0.0068;
      uCloudVis.value = sReveal;
      for (let i = 0; i < glbCloudMeshes.length; i++) {
        glbCloudMeshes[i].mesh.rotation.y = t * 0.0022;
      }

      gatewayMount.position.y = GATEWAY_SAT_POS.y + Math.sin(t * 0.55) * 0.24;
      const dcBobY = Math.cos(t * 0.42) * 0.22;
      dataCenterMount.position.y = DATA_CENTER_POS.y + dcBobY;

      // Gentle zero-G EVA Astronaut floating & breathing attitude near Space Data Center
      astronautPivot.position.set(
        ASTRONAUT_BASE_POS.x + Math.sin(t * 0.28) * 0.42,
        ASTRONAUT_BASE_POS.y + Math.cos(t * 0.36) * 0.52,
        ASTRONAUT_BASE_POS.z + Math.sin(t * 0.22 + 1.2) * 0.34
      );
      astronautPivot.rotation.set(
        0.18 + Math.sin(t * 0.31) * 0.06,
        Math.sin(t * 0.19) * 0.14,
        -0.12 + Math.cos(t * 0.26) * 0.07
      );

      // Keep Safety Tether locked cleanly to moving hull anchor & waist harness
      tetherAnchorWorld.set(
        ASTRONAUT_TETHER_ANCHOR.x,
        ASTRONAUT_TETHER_ANCHOR.y + dcBobY,
        ASTRONAUT_TETHER_ANCHOR.z
      );
      astrWaistWorld
        .copy(astrWaistLocal)
        .applyQuaternion(astronautPivot.quaternion)
        .add(astronautPivot.position);
      evaTether.update(tetherAnchorWorld, astrWaistWorld, t);

      const lampPulse = 0.64 + 0.14 * Math.sin(t * 1.9);
      for (let i = 0; i < astrLampSprites.length; i++) {
        astrLampSprites[i].mat.opacity = lampPulse * sReveal;
      }

      relay1Mount.rotation.y = t * 0.14;
      relay2Mount.rotation.y = -t * 0.12;

      for (let i = 0; i < orbiterMounts.length; i++) {
        const om = orbiterMounts[i];
        const a = om.angle + t * om.speed;
        om.mount.position.set(
          DATA_CENTER_POS.x + Math.cos(a) * om.radius,
          om.yBase + Math.sin(a * 1.5) * 3.5,
          DATA_CENTER_POS.z + Math.sin(a) * om.radius
        );
        om.mount.rotation.y = -a;
      }

      const oPow = clamp01(oislPower) * sReveal;
      for (let i = 0; i < oislBeams.length; i++) {
        oislBeams[i].update(t, oPow, 0.0);
      }
      returnBeam.update(t, clamp01(returnBeamPower) * sReveal, clamp01(returnBeamPower) * 0.35);

      sunSystem.update({
        t,
        camera,
        earthCenter,
        earthRadius,
        spaceVis: sReveal
      });
    } else {
      returnBeam.update(t, 0.0, 0.0);
      oislBeams.forEach((b) => b.update(t, 0.0, 0.0));
      sunSystem.update({ t, camera, earthCenter, earthRadius, spaceVis: 0.0 });
    }
  }

  function updateCinema() {
    groundGroup.visible = false;
    groundGroup.scale.setScalar(0.0001);
    if (aoPatLab.labLight) aoPatLab.labLight.intensity = 0.0;
    spaceGroup.visible = false;
    spaceGroup.scale.setScalar(0.0001);
    cloudBreachSys.update({ t: 0, cloudBreach: 0, uplinkPower: 0, deckVis: 0 });
    uplinkBeam.update(0, 0, 0);
    beaconBeam.visible = false;
    beaconMat.opacity = 0.0;
    returnBeam.update(0, 0, 0);
    oislBeams.forEach((b) => b.update(0, 0, 0));
    sunSystem.update({ t: 0, camera, earthCenter, earthRadius, spaceVis: 0.0 });
  }

  function getSunGlare() {
    return sunSystem.getGlare();
  }

  function dispose() {
    isDisposed = true;
    try {
      flareTex.dispose();
      cumulusTex.dispose();
      billowTex.dispose();
      alpineSnowTex.dispose();
      snowMats.dispose();
      procEarthMaps.albedoTex.dispose();
      procEarthMaps.maskTex.dispose();
      procEarthMaps.cloudTex.dispose();
      cloudBreachSys.dispose();
      sunSystem.dispose();
      [groundGroup, spaceGroup, uplinkBeam.group].forEach((grp) => {
        grp.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) {
            const mats = Array.isArray(o.material) ? o.material : [o.material];
            mats.forEach((m) => m.dispose());
          }
        });
      });
      beaconBeam.geometry.dispose();
      beaconMat.dispose();
      if (aoPatLab.labLight) scene.remove(aoPatLab.labLight);
      if (uplinkBeam.impactLight) scene.remove(uplinkBeam.impactLight);
      if (returnBeam.impactLight) scene.remove(returnBeam.impactLight);
    } catch (_) {}
  }

  return {
    groundGroup,
    spaceGroup,
    waitForReady: () => assetsReadyPromise,
    updateIdle,
    updateLaunch,
    updateCinema,
    getSunGlare,
    dispose
  };
}
