/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 8 of 10 — 100% Complete Full)
 * Build   : BUILD 20:79 (?v=20270102-1510 — Restored HDR Solar Coverglass
 *           Sun-Glint above Bloom Threshold + Enhanced Earthshine Bounce on
 *           Space Data Center ROSA, TDRS & GOES-R Solar Arrays)
 * Features: 1. Ground Station Summit Complex: OGS Observatory, futuristic_building.glb
 *              Operations Center, Walkway, AO/PAT Lab & User Hub Dome — all
 *              wrapped with TSL alpine snow & seamless concave snow skirts
 *           2. Stage 3 Hollywood 360° Volumetric Cloud-Breach Ascent Tunnel
 *           3. Orbital 8K Earth (with KTX2 CompressedTexture Guard & Blender
 *              Cube/Moon Integrity Guard), 3-Tier Rayleigh Limb, Astrophysical Sun
 *           4. NASA Fleet (TDRS Gateway, Gateway-Core Space Data Center, GOES-R,
 *              Landsat 8) + Hero Sunlit EVA Astronaut Spacewalk (`astronaut_clean.glb`)
 *              floating clearly in open sunlit space with curved EVA Safety Tether
 *           5. Hard Sci-Fi Altitude-Masked HDR Lasers (RGB > 6.0) & Permanent
 *              Zero-Recompile Scene PointLights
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
  fract,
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
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { UNIFIED_SUN_DIR } from '../engine/renderer.js';

// ============================================================================
// 1. AUTHORITATIVE 3D SPATIAL ANCHORS (LOCKED 1:1 WITH cameraDirector.js)
// ============================================================================
const OGS_DOME_POS = new THREE.Vector3(-2.5, 14.42, 121.0);
const STATION_BUILDING_POS = new THREE.Vector3(-14.6, 14.28, 113.8);
// Seated solidly into the 14.42m snow terrace so all 4 concrete piers & ladder rails anchor firmly
const AO_PAT_LAB_POS = new THREE.Vector3(9.4, 13.78, 126.2);
const USER_HUB_POS = new THREE.Vector3(-42.0, 5.42, 166.0);
const OPT_EMITTER_POS = new THREE.Vector3(-2.5, 22.8, 121.0);

const GATEWAY_SAT_POS = new THREE.Vector3(-12.0, 152.0, 120.0);
// Raised to physically kiss TDRS underside optical receiver dish (eliminates dark gap at 00:08-00:11)
const GATEWAY_RX_PORT = new THREE.Vector3(-12.0, 151.1, 120.0);
// Seated snugly against TDRS central bus so OISL Hop 1 fires directly from the spacecraft body
const GATEWAY_TX_PORT = new THREE.Vector3(-10.2, 153.2, 119.6);

const DATA_CENTER_POS = new THREE.Vector3(26.6, 164.4, 116.8);
// Hull-docked optical ports positioned cleanly on the pressurized modules (zero floating pods)
// Lowered slightly (159.4) to open clean dark space beneath the elevated EVA astronaut & safety tether
const DATA_CENTER_RX_PORT = new THREE.Vector3(21.2, 159.4, 116.2);
const DATA_CENTER_TURRET = new THREE.Vector3(18.8, 161.6, 114.5);
const DATA_CENTER_DORSAL_PORT = new THREE.Vector3(28.2, 169.8, 114.6);
// Port-side transmitter facing RELAY_1_POS (-48, 166, 96) so the beam exits outward without piercing the hull
const DATA_CENTER_PORT_RELAY1 = new THREE.Vector3(21.4, 165.4, 114.2);

const RELAY_1_POS = new THREE.Vector3(-48.0, 166.0, 96.0);
// Positioned along the inner chord of Stage 4A's wider 360° orbit so GOES-R sweeps
// dramatically across the lens (~12m safe skin-to-camera clearance, ZERO clipping!)
const RELAY_2_POS = new THREE.Vector3(48.0, 176.5, 79.0);
const DIAMOND_ANCHOR = new THREE.Vector3(0.0, 14.2, -148.0);

// Hero Sunlit Open-Space EVA Astronaut Position (Left-Front Flank):
//   • Elevated cleanly (y=169.0) so hands & safety tether sit well above the lower OISL beam
//     and boots float comfortably clear of the bottom subtitle bar
//   • > 15m clear of ALL 5 optical laser beams (all beams sit in z <= 119.4)
const ASTRONAUT_BASE_POS = new THREE.Vector3(12.6, 169.0, 131.0);
// Handrail anchor docked onto Space Data Center's pressurized central hull above the lower OISL port
const ASTRONAUT_TETHER_ANCHOR = new THREE.Vector3(25.2, 164.0, 117.2);
// Exact yaw angle (+Z front -> DATA_CENTER_POS) so the astronaut faces Space Data Center
const ASTRONAUT_FACE_DC_YAW = Math.atan2(
  DATA_CENTER_POS.x - ASTRONAUT_BASE_POS.x,
  DATA_CENTER_POS.z - ASTRONAUT_BASE_POS.z
);

const ORBITAL_EARTH_SUN_DIR = UNIFIED_SUN_DIR.clone();

// WGSL-Safe Descending Smoothstep (strictly enforces edge0 < edge1)
const tslRevSmooth = (lo, hi, x) => float(1.0).sub(smoothstep(lo, hi, x));

// ============================================================================
// 2. DETERMINISTIC MATH, NOISE & TEXTURE INTEGRITY UTILITIES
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

function yieldNextFrame() {
  return new Promise((resolve) => {
    if (typeof requestAnimationFrame === 'function') {
      requestAnimationFrame(() => resolve());
    } else {
      setTimeout(resolve, 16);
    }
  });
}

function probeTextureStats(tex) {
  try {
    // GPU-native KTX2 CompressedTextures hold pre-compressed blocks (BC7/ASTC/ETC2)
    // rather than an HTMLImageElement — skip 2D canvas probing so zero CPU overhead occurs
    if (!tex || tex.isCompressedTexture) return null;
    const img = tex.image;
    if (!img) return null;
    const cv = document.createElement('canvas');
    cv.width = 16;
    cv.height = 16;
    const ctx = cv.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, 16, 16);
    const d = ctx.getImageData(0, 0, 16, 16).data;
    let minL = 255;
    let maxL = 0;
    let minA = 255;
    let maxA = 0;
    for (let i = 0; i < d.length; i += 4) {
      const l = d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
      const a = d[i + 3];
      if (l < minL) minL = l;
      if (l > maxL) maxL = l;
      if (a < minA) minA = a;
      if (a > maxA) maxA = a;
    }
    return {
      minL,
      maxL,
      spanL: maxL - minL,
      minA,
      maxA,
      isBlankSolid: maxL - minL < 6 && maxA - minA < 6
    };
  } catch (_) {
    return null;
  }
}

async function maybeDownscaleTextureAsync(srcTex, maxDim = 8192) {
  try {
    // Preserve GPU-native KTX2 CompressedTextures directly in VRAM (4x-8x smaller than RGBA)
    if (!srcTex || srcTex.isCompressedTexture) return srcTex;
    const img = srcTex.image;
    if (!img) return srcTex;
    const w = img.width || img.naturalWidth || 0;
    const h = img.height || img.naturalHeight || 0;
    // Keep 100% untouched original GLB texture (zero canvas re-encoding!) whenever within maxDim
    if (w <= maxDim && h <= maxDim) return srcTex;

    const sc = maxDim / Math.max(w, h);
    const nw = Math.max(64, Math.round(w * sc));
    const nh = Math.max(64, Math.round(h * sc));
    const cv = document.createElement('canvas');
    cv.width = nw;
    cv.height = nh;
    const ctx = cv.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, nw, nh);
    const out = new THREE.CanvasTexture(cv);
    out.colorSpace = srcTex.colorSpace || THREE.SRGBColorSpace;
    out.wrapS = srcTex.wrapS;
    out.wrapT = srcTex.wrapT;
    out.needsUpdate = true;
    return out;
  } catch (_) {
    return srcTex;
  }
}

/**
 * Forces crisp trilinear mipmapping + maximum Anisotropic Filtering (16x on HIGH/ULTRA,
 * 2x on ECO to save memory bandwidth on integrated GPUs).
 */
function configureSharpPlanetaryTexture(tex, isEco = false) {
  if (!tex) return tex;
  if (tex.isCompressedTexture) {
    // KTX2 CompressedTextures ship with pre-baked mipmaps; WebGPU strictly requires
    // maxAnisotropy === 1 unless minFilter, magFilter & mipmapFilter are ALL linear!
    const hasMips = Array.isArray(tex.mipmaps) && tex.mipmaps.length > 1;
    tex.generateMipmaps = false;
    tex.minFilter = hasMips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.anisotropy = hasMips ? (isEco ? 2 : 8) : 1;
    tex.needsUpdate = true;
    return tex;
  }
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.anisotropy = isEco ? 2 : 16;
  tex.needsUpdate = true;
  return tex;
}

/**
 * WebGPU strictly mandates that every vertex buffer's arrayStride is a multiple of 4 bytes.
 * Meshopt quantization (KHR_mesh_quantization) stores POSITION/NORMAL as Int16/Int8; calling
 * toNonIndexed() or binding non-interleaved 3-component Int16 (6-byte) / Int8 (3-byte) buffers
 * fails WebGPU pipeline validation (frozen black screen!). Promoting unaligned or quantized
 * attributes into Float32Array preserves exact decoded geometry with 100% WebGPU compliance.
 */
function ensureWebGpuAlignedGeometry(geo, forceAllFloat32 = false) {
  if (!geo || !geo.attributes) return geo;
  const attrNames = Object.keys(geo.attributes);
  for (let i = 0; i < attrNames.length; i++) {
    const name = attrNames[i];
    if (name === 'skinIndex') continue;
    const attr = geo.attributes[name];
    if (!attr || !attr.array || !attr.count || !attr.itemSize) continue;

    const bpe = attr.array.BYTES_PER_ELEMENT || 4;
    const isInterleaved = Boolean(attr.isInterleavedBufferAttribute);
    const byteStride = isInterleaved
      ? attr.data && attr.data.stride
        ? attr.data.stride * bpe
        : 4
      : attr.itemSize * bpe;
    const needsFloat32 =
      forceAllFloat32 ||
      byteStride % 4 !== 0 ||
      (!isInterleaved && !(attr.array instanceof Float32Array));

    if (!needsFloat32) continue;

    const count = attr.count;
    const itemSize = attr.itemSize;
    const out = new Float32Array(count * itemSize);
    for (let v = 0; v < count; v++) {
      const base = v * itemSize;
      out[base] = attr.getX(v);
      if (itemSize > 1) out[base + 1] = attr.getY(v);
      if (itemSize > 2) out[base + 2] = attr.getZ(v);
      if (itemSize > 3) out[base + 3] = attr.getW(v);
    }
    geo.setAttribute(name, new THREE.BufferAttribute(out, itemSize, false));
  }
  return geo;
}

// ============================================================================
// 3. PROCEDURAL ANAMORPHIC FLARE, CUMULUS, BILLOW & ALPINE SNOW TEXTURES
// ============================================================================
function createAnamorphicFlareTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 64);

  // Smooth feathered elliptical anamorphic streak (zero hard top/bottom bar edges)
  ctx.save();
  ctx.translate(128, 32);
  ctx.scale(1.0, 0.14);
  const streakGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 120);
  streakGrad.addColorStop(0.00, 'rgba(255, 255, 255, 0.98)');
  streakGrad.addColorStop(0.24, 'rgba(219, 244, 255, 0.56)');
  streakGrad.addColorStop(0.58, 'rgba(125, 211, 252, 0.16)');
  streakGrad.addColorStop(0.88, 'rgba(56, 189, 248, 0.00)');
  streakGrad.addColorStop(1.00, 'rgba(56, 189, 248, 0.00)');
  ctx.fillStyle = streakGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 120, 0, Math.PI * 2.0);
  ctx.fill();
  ctx.restore();

  const coreGrad = ctx.createRadialGradient(128, 32, 0, 128, 32, 22);
  coreGrad.addColorStop(0.00, 'rgba(255, 255, 255, 1.00)');
  coreGrad.addColorStop(0.36, 'rgba(224, 242, 254, 0.50)');
  coreGrad.addColorStop(0.86, 'rgba(125, 211, 252, 0.00)');
  coreGrad.addColorStop(1.00, 'rgba(125, 211, 252, 0.00)');
  ctx.fillStyle = coreGrad;
  ctx.fillRect(0, 0, 256, 64);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates tileable volumetric cumulus & surface micro-detail noise texture
 * (R: low-freq billows, G: fine turbulent wisps, B: combined optical depth).
 */
function createVolumetricCumulusTex(size = 256) {
  const s = Math.max(64, size | 0);
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(s, s);
  const d = img.data;

  for (let y = 0; y < s; y++) {
    const v = y / s;
    for (let x = 0; x < s; x++) {
      const u = x / s;
      const n1 = fbm2D(u * 8.0, v * 8.0, 4);
      const n2 = fbm2D(u * 18.0 + 4.2, v * 18.0 - 2.7, 3);
      const idx = (y * s + x) * 4;
      d[idx] = Math.round(clamp01(n1) * 255);
      d[idx + 1] = Math.round(clamp01(n2) * 255);
      d[idx + 2] = Math.round(clamp01(n1 * 0.62 + n2 * 0.38) * 255);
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

/**
 * Generates soft radial cloud-billow & micro-RCS nitrogen vapor puff sprite.
 */
function createCloudBillowSpriteTex() {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0.00, 'rgba(255, 255, 255, 0.94)');
  g.addColorStop(0.42, 'rgba(232, 244, 255, 0.56)');
  g.addColorStop(0.76, 'rgba(204, 228, 252, 0.16)');
  g.addColorStop(1.00, 'rgba(204, 228, 252, 0.00)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates feathery cold-gas nitrogen (N2) plume texture for NASA SAFER
 * astronaut attitude thrusters (smooth wispy alpha with zero hard edges).
 */
function createColdGasPlumeTex() {
  const w = 128;
  const h = 256;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let py = 0; py < h; py++) {
    // Canvas top (py=0) maps to uv.y=1 (far dispersion tip), bottom maps to nozzle throat
    const vFromNozzle = 1.0 - py / (h - 1);
    const axial =
      smoother01(vFromNozzle / 0.16) * (1.0 - smoother01((vFromNozzle - 0.18) / 0.82));
    for (let px = 0; px < w; px++) {
      const u = px / w;
      const streak =
        0.64 +
        0.24 * Math.sin(u * Math.PI * 6.0 + vFromNozzle * 5.0) +
        0.12 * noise2D(u * 12.0 + 1.3, vFromNozzle * 14.0);
      const alpha = clamp01(axial * streak);
      const idx = (py * w + px) * 4;
      d[idx] = 240;
      d[idx + 1] = 249;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(alpha * 255);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crisp wind-sculpted Himalayan snow surface texture for station
 * roof blankets and seamless concave perimeter snow skirts.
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
      const drift = fbm2D(u * 6.0 + 1.7, v * 6.0 - 2.3, 4);
      const sparkle = noise2D(u * 38.0, v * 38.0);
      const lum = clamp01(0.84 + drift * 0.13 + (sparkle - 0.5) * 0.05);
      const idx = (py * s + px) * 4;
      d[idx] = Math.round(clamp01(lum * 0.96) * 255);
      d[idx + 1] = Math.round(clamp01(lum * 0.985) * 255);
      d[idx + 2] = Math.round(clamp01(lum * 1.02) * 255);
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates feathered radial contact-AO & directional ground shadow mask
 * (white RGB + smooth Gaussian alpha so material color tints shadows cleanly).
 */
function createSoftGroundShadowTex(size = 256) {
  const s = Math.max(64, size | 0);
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const c = s * 0.5;
  ctx.clearRect(0, 0, s, s);

  const g = ctx.createRadialGradient(c, c, s * 0.04, c, c, s * 0.49);
  g.addColorStop(0.00, 'rgba(255, 255, 255, 1.00)');
  g.addColorStop(0.38, 'rgba(255, 255, 255, 0.72)');
  g.addColorStop(0.72, 'rgba(255, 255, 255, 0.22)');
  g.addColorStop(1.00, 'rgba(255, 255, 255, 0.00)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates High-Definition NASA Triple-Junction Aerospace Photovoltaic Maps
 * (1024px HIGH/ULTRA, 512px ECO) matching Space Data Center's micro-detail:
 *   • Albedo    : Deep sapphire-indigo silicon wafers with chamfered corners,
 *                 fine silver collector grids, dual busbars, gold Kapton tabs &
 *                 anodized aluminum sub-panel hinge ribs
 *   • Roughness : Glossy AR-coated coverglass cells vs matte composite seams
 *   • Bump      : Recessed cell channels, raised frame rails & micro-busbars
 */
function createNasaSolarCellMaps(isEco = false) {
  const size = isEco ? 512 : 1024;

  const albCv = document.createElement('canvas');
  albCv.width = size;
  albCv.height = size;
  const aCtx = albCv.getContext('2d');

  const rghCv = document.createElement('canvas');
  rghCv.width = size;
  rghCv.height = size;
  const rCtx = rghCv.getContext('2d');

  const bmpCv = document.createElement('canvas');
  bmpCv.width = size;
  bmpCv.height = size;
  const bCtx = bmpCv.getContext('2d');

  // 1. Dark aerospace carbon-composite backing substrate
  aCtx.fillStyle = '#070d1c';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(196,196,196)';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(36,36,36)';
  bCtx.fillRect(0, 0, size, size);

  // 2. Sub-panel modular array layout (2 columns x 4 rows of hinged banks)
  const bankCols = 2;
  const bankRows = 4;
  const framePad = Math.max(4, Math.round(size * 0.012));
  const bankW = size / bankCols;
  const bankH = size / bankRows;

  // Draw crisp brushed-titanium / anodized structural ribs separating sub-panels
  aCtx.strokeStyle = '#475975';
  aCtx.lineWidth = Math.max(3, Math.round(size * 0.008));
  rCtx.strokeStyle = 'rgb(112,112,112)';
  rCtx.lineWidth = aCtx.lineWidth;
  bCtx.strokeStyle = 'rgb(240,240,240)';
  bCtx.lineWidth = aCtx.lineWidth;

  for (let c = 0; c <= bankCols; c++) {
    const x = Math.round(c * bankW);
    aCtx.beginPath();
    aCtx.moveTo(x, 0);
    aCtx.lineTo(x, size);
    aCtx.stroke();
    rCtx.beginPath();
    rCtx.moveTo(x, 0);
    rCtx.lineTo(x, size);
    rCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.lineTo(x, size);
    bCtx.stroke();
  }
  for (let r = 0; r <= bankRows; r++) {
    const y = Math.round(r * bankH);
    aCtx.beginPath();
    aCtx.moveTo(0, y);
    aCtx.lineTo(size, y);
    aCtx.stroke();
    rCtx.beginPath();
    rCtx.moveTo(0, y);
    rCtx.lineTo(size, y);
    rCtx.stroke();
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(size, y);
    bCtx.stroke();
  }

  // 3. Populate each sub-panel with crisp space-grade photovoltaic cells
  const cellsPerBankX = 6;
  const cellsPerBankY = 4;
  const cellGap = Math.max(1.5, size * 0.0032);
  const fineLineW = Math.max(0.7, size / 1024);

  for (let br = 0; br < bankRows; br++) {
    for (let bc = 0; bc < bankCols; bc++) {
      const bx = bc * bankW + framePad;
      const by = br * bankH + framePad;
      const bw = bankW - framePad * 2;
      const bh = bankH - framePad * 2;
      const cw = bw / cellsPerBankX;
      const ch = bh / cellsPerBankY;

      for (let cy = 0; cy < cellsPerBankY; cy++) {
        for (let cx = 0; cx < cellsPerBankX; cx++) {
          const x0 = bx + cx * cw + cellGap * 0.5;
          const y0 = by + cy * ch + cellGap * 0.5;
          const w = cw - cellGap;
          const h = ch - cellGap;
          const cut = Math.min(w, h) * 0.14;

          // Authentic NASA Triple-Junction GaAs cells: deep absorptive midnight-indigo
          // (absorbs ~97% of visible light; ultra-subtle per-wafer variance, zero checkerboard!)
          const seed = hash2D(bc * 13 + cx + 1.7, br * 19 + cy + 3.1);
          const rCol = Math.round(5 + seed * 3);
          const gCol = Math.round(11 + seed * 4);
          const bCol = Math.round(25 + seed * 8);

          const traceWafer = (ctx) => {
            ctx.beginPath();
            ctx.moveTo(x0 + cut, y0);
            ctx.lineTo(x0 + w - cut, y0);
            ctx.lineTo(x0 + w, y0 + cut);
            ctx.lineTo(x0 + w, y0 + h - cut);
            ctx.lineTo(x0 + w - cut, y0 + h);
            ctx.lineTo(x0 + cut, y0 + h);
            ctx.lineTo(x0, y0 + h - cut);
            ctx.lineTo(x0, y0 + cut);
            ctx.closePath();
          };

          // Wafer Albedo with slight diagonal AR-coating gradient
          const grad = aCtx.createLinearGradient(x0, y0, x0 + w, y0 + h);
          grad.addColorStop(0.0, `rgb(${rCol + 5},${gCol + 12},${bCol + 22})`);
          grad.addColorStop(0.5, `rgb(${rCol},${gCol},${bCol})`);
          grad.addColorStop(1.0, `rgb(${Math.max(4, rCol - 4)},${Math.max(12, gCol - 6)},${Math.max(36, bCol - 14)})`);
          traceWafer(aCtx);
          aCtx.fillStyle = grad;
          aCtx.fill();

          // Glossy AR-glass roughness (low value -> crisp sunlight & Earthshine glints)
          const rByte = Math.round(34 + seed * 18);
          traceWafer(rCtx);
          rCtx.fillStyle = `rgb(${rByte},${rByte},${rByte})`;
          rCtx.fill();

          // Elevated glass wafer in bump map
          traceWafer(bCtx);
          bCtx.fillStyle = 'rgb(184,184,184)';
          bCtx.fill();

          // Fine horizontal silver collector grid fingers (hairline aerospace micro-detail)
          aCtx.strokeStyle = 'rgba(176, 206, 240, 0.16)';
          aCtx.lineWidth = fineLineW * 0.78;
          bCtx.strokeStyle = 'rgb(206,206,206)';
          bCtx.lineWidth = fineLineW;
          const fingerCount = 5;
          for (let f = 1; f <= fingerCount; f++) {
            const fy = y0 + (h * f) / (fingerCount + 1);
            aCtx.beginPath();
            aCtx.moveTo(x0 + 1.5, fy);
            aCtx.lineTo(x0 + w - 1.5, fy);
            aCtx.stroke();
            bCtx.beginPath();
            bCtx.moveTo(x0 + 1.5, fy);
            bCtx.lineTo(x0 + w - 1.5, fy);
            bCtx.stroke();
          }

          // Dual crisp vertical silver busbars running across every silicon cell
          aCtx.fillStyle = 'rgba(202, 220, 242, 0.42)';
          rCtx.fillStyle = 'rgb(74,74,74)';
          bCtx.fillStyle = 'rgb(224,224,224)';
          const barW = Math.max(1.0, w * 0.032);
          [0.27, 0.73].forEach((fx) => {
            const bxLine = x0 + w * fx - barW * 0.5;
            aCtx.fillRect(bxLine, y0, barW, h);
            rCtx.fillRect(bxLine, y0, barW, h);
            bCtx.fillRect(bxLine, y0, barW, h);
          });

          // Tiny silver-gold corner interconnect tabs (signature space-grade GaAs cell detail)
          const tabSz = Math.max(1.4, cut * 0.52);
          aCtx.fillStyle = seed > 0.55 ? '#d8b46c' : '#cbd8e8';
          aCtx.fillRect(x0 + w - tabSz * 0.9, y0 + 0.5, tabSz * 0.85, tabSz * 0.85);
          aCtx.fillRect(x0 + 0.5, y0 + h - tabSz * 0.9, tabSz * 0.85, tabSz * 0.85);
        }
      }

      // Gold Kapton mechanical hinge clips along the sub-panel rail
      const clipW = Math.max(4, Math.round(size * 0.011));
      const clipH = Math.max(3, Math.round(size * 0.006));
      aCtx.fillStyle = '#d4a34f';
      rCtx.fillStyle = 'rgb(66,66,66)';
      bCtx.fillStyle = 'rgb(252,252,252)';
      [0.25, 0.75].forEach((frac) => {
        const cxPos = Math.round(bc * bankW + bankW * frac - clipW * 0.5);
        const cyPos = Math.round(br * bankH - clipH * 0.5);
        aCtx.fillRect(cxPos, Math.max(0, cyPos), clipW, clipH);
        rCtx.fillRect(cxPos, Math.max(0, cyPos), clipW, clipH);
        bCtx.fillRect(cxPos, Math.max(0, cyPos), clipW, clipH);
      });
    }
  }

  const albedoTex = new THREE.CanvasTexture(albCv);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.RepeatWrapping;
  configureSharpPlanetaryTexture(albedoTex, isEco);

  const roughnessTex = new THREE.CanvasTexture(rghCv);
  roughnessTex.colorSpace = THREE.NoColorSpace;
  roughnessTex.wrapS = THREE.RepeatWrapping;
  roughnessTex.wrapT = THREE.RepeatWrapping;
  configureSharpPlanetaryTexture(roughnessTex, isEco);

  const bumpTex = new THREE.CanvasTexture(bmpCv);
  bumpTex.colorSpace = THREE.NoColorSpace;
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  configureSharpPlanetaryTexture(bumpTex, isEco);

  return {
    albedoTex,
    roughnessTex,
    bumpTex,
    dispose() {
      albedoTex.dispose();
      roughnessTex.dispose();
      bumpTex.dispose();
    }
  };
}

/**
 * Builds a Physically-Based NASA Aerospace Coverglass Solar Array Material
 * (Authentic ISS / Lunar Gateway ROSA / TDRS orbital photography):
 *   • Optically flat anti-reflective coverglass with smooth sweeping solar
 *     specular reflection (ZERO blocky voxel/disco-ball pixel squares!)
 *   • Gentle macro-panel accordion ripple (~2m hinged bay folds) so sunlight
 *     glides naturally across real solar blankets during 360° orbital passes
 *   • Deep sapphire/copper color fidelity with subtle grazing Earthshine Fresnel
 */
function createSolarGlintNodeMaterial({
  name = 'nasa_solar_glint',
  origMat = null,
  solarMaps = null,
  useProceduralSolarMaps = false,
  isCopperWing = false,
  isEco = false
} = {}) {
  const baseColor = useProceduralSolarMaps
    ? new THREE.Color(0xffffff)
    : origMat && origMat.color
      ? origMat.color.clone()
      : new THREE.Color(0xdbeafe);

  const albedoMap = useProceduralSolarMaps
    ? solarMaps && solarMaps.albedoTex
    : (origMat && origMat.map) || (solarMaps && solarMaps.albedoTex) || null;
  const roughMap = useProceduralSolarMaps
    ? solarMaps && solarMaps.roughnessTex
    : (origMat && origMat.roughnessMap) || (solarMaps && solarMaps.roughnessTex) || null;
  const bumpMap = useProceduralSolarMaps
    ? solarMaps && solarMaps.bumpTex
    : (origMat && origMat.bumpMap) || (solarMaps && solarMaps.bumpTex) || null;
  const normalMap = !useProceduralSolarMaps && origMat && origMat.normalMap ? origMat.normalMap : null;

  if (isEco || typeof THREE.MeshStandardNodeMaterial !== 'function') {
    return new THREE.MeshStandardMaterial({
      name,
      color: baseColor,
      map: albedoMap,
      roughnessMap: roughMap,
      bumpMap,
      bumpScale: 0.032,
      normalMap,
      roughness: useProceduralSolarMaps ? 0.34 : 0.18,
      metalness: isCopperWing ? 0.48 : 0.58,
      envMapIntensity: 1.75,
      side: THREE.DoubleSide
    });
  }

  try {
    const nodeMat = new THREE.MeshStandardNodeMaterial({
      name,
      color: baseColor,
      map: albedoMap,
      roughnessMap: roughMap,
      bumpMap,
      bumpScale: 0.035,
      normalMap,
      roughness: useProceduralSolarMaps ? 0.36 : 0.16,
      metalness: isCopperWing ? 0.50 : 0.62,
      envMapIntensity: 1.85,
      side: THREE.DoubleSide
    });

    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const Lsun = normalize(vec3(UNIFIED_SUN_DIR.x, UNIFIED_SUN_DIR.y, UNIFIED_SUN_DIR.z));
    const Learth = normalize(vec3(0.06, -0.96, 0.27));

    // Smooth large-scale flexible blanket tension ripple (authentic ROSA / ISS hinged bays)
    const foldWaveA = sin(positionLocal.x.mul(1.25).add(positionLocal.y.mul(0.80))).mul(0.022);
    const foldWaveB = cos(positionLocal.z.mul(1.10).sub(positionLocal.y.mul(0.60))).mul(0.018);
    const Nglass = normalize(N.add(vec3(foldWaveA, foldWaveB, foldWaveA.negate().mul(0.5))));

    // Flip normal smoothly for DoubleSide geometry so ONLY the face struck by light reflects!
    // (Prevents fake solar glint from leaking onto the dark shadow back-side of panels)
    const viewSign = smoothstep(float(-0.001), float(0.001), dot(Nglass, V)).mul(2.0).sub(1.0);
    const Nf = normalize(Nglass.mul(viewSign));

    const ndv = clamp(dot(Nf, V), 0.0, 1.0);
    const sunFacing = smoothstep(float(0.0), float(0.14), dot(Nf, Lsun));
    const earthFacing = smoothstep(float(-0.08), float(0.24), dot(Nf, Learth));

    // Physical AR-coated fused-silica coverglass Fresnel (subtle grazing reflection only)
    const fresnel = pow(max(float(0.0001), float(1.0).sub(ndv)), float(4.2));

    // Physically masked dual-lobe optical sun reflection (strictly on sunlit side!)
    // Calibrated so direct AM0 coverglass sweeps cleanly trigger Selective HDR Bloom (> 1.32)
    // while keeping smooth anti-aliased lobes with ZERO blocky pixel fireflies
    const Hsun = normalize(Lsun.add(V));
    const ndhSun = max(float(0.0001), dot(Nf, Hsun));
    const broadGlassSheen = pow(ndhSun, float(22.0)).mul(0.30).mul(sunFacing);
    const mirrorSunFlash = pow(ndhSun, float(130.0)).mul(1.98).mul(sunFacing);

    // Realistic orbital Earthshine coverglass sheen across Earth-facing & shaded solar wings
    const Hearth = normalize(Learth.add(V));
    const ndhEarth = max(float(0.0001), dot(Nf, Hearth));
    const earthSheen = pow(ndhEarth, float(20.0)).mul(0.34).mul(earthFacing);

    const sunTint = isCopperWing ? vec3(1.18, 0.82, 0.46) : vec3(0.86, 0.95, 1.12);
    const flashWhite = isCopperWing ? vec3(1.62, 1.42, 1.14) : vec3(1.54, 1.66, 1.86);
    const earthBounce = isCopperWing ? vec3(0.28, 0.50, 0.78) : vec3(0.22, 0.56, 1.02);

    nodeMat.emissiveNode = sunTint
      .mul(broadGlassSheen)
      .add(flashWhite.mul(mirrorSunFlash))
      .add(earthBounce.mul(earthSheen.add(fresnel.mul(0.22).mul(earthFacing))));

    return nodeMat;
  } catch (_) {
    return new THREE.MeshStandardMaterial({
      name,
      color: baseColor,
      map: albedoMap,
      roughnessMap: roughMap,
      bumpMap,
      bumpScale: 0.032,
      normalMap,
      roughness: 0.18,
      metalness: isCopperWing ? 0.48 : 0.58,
      envMapIntensity: 1.75,
      side: THREE.DoubleSide
    });
  }
}

/**
 * Safely inspects an existing PBR material's linear color tone & saturation
 * so Space Data Center's copper ROSA wings vs dark sapphire wings vs white
 * thermal radiators are classified accurately without ever throwing.
 */
function probeMaterialTone(origMat) {
  const c = origMat && origMat.color ? origMat.color : new THREE.Color(0x888888);
  const r = c.r;
  const g = c.g;
  const b = c.b;
  const maxC = Math.max(r, g, b);
  const minC = Math.min(r, g, b);
  const luma = r * 0.299 + g * 0.587 + b * 0.114;
  const sat = maxC > 1e-4 ? (maxC - minC) / maxC : 0.0;
  return { r, g, b, luma, sat };
}

/**
 * Enhances ALL Solar Arrays on Space Data Center (`gateway-core.glb`) — both
 * the Copper-Orange ROSA wings AND the Dark Sapphire wings — with physically
 * masked NASA optical coverglass reflection while leaving pressurized modules
 * and bright white thermal radiators completely untouched.
 */
function enhanceDataCenterSolarArrays(wrapper, clone, solarMaps, isEco = false) {
  if (!wrapper || !clone) return;
  wrapper.updateMatrixWorld(true);

  const solarNameRe = /solar|array|panel|wing|rosa|pv|cell|blanket|kapton|orange|copper|blue/i;
  const excludeNameRe = /hull|module|hab|node|truss|dock|cyl|dome|pipe|tank|radiator|antenna|dish/i;

  const meshBox = new THREE.Box3();
  const meshSize = new THREE.Vector3();
  const matCache = new Map();

  clone.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.material) return;
    meshBox.setFromObject(o);
    meshBox.getSize(meshSize);
    const dims = [meshSize.x, meshSize.y, meshSize.z].sort((a, b) => a - b);
    const isFlatWingGeom =
      dims[2] >= 2.0 && dims[1] >= 0.75 && dims[0] <= dims[2] * 0.15 && dims[0] <= 0.72;

    const upgradeSingle = (origMat) => {
      if (!origMat) return origMat;
      const nameBlob = `${o.name || ''} ${origMat.name || ''}`;
      if (excludeNameRe.test(nameBlob)) return origMat;

      const isNamedSolar = solarNameRe.test(nameBlob);
      if (!isNamedSolar && !isFlatWingGeom) return origMat;

      const tone = probeMaterialTone(origMat);
      // Skip bright neutral white thermal radiators unless explicitly named solar
      const isWhiteRadiator = tone.luma > 0.68 && tone.sat < 0.14;
      if (isWhiteRadiator && !isNamedSolar) return origMat;

      const isCopperWing = tone.r > tone.b * 1.28 && tone.r > 0.24;
      const cacheKey = `${origMat.uuid}_${isCopperWing ? 'CU' : 'SI'}`;
      if (matCache.has(cacheKey)) return matCache.get(cacheKey);

      const glintMat = createSolarGlintNodeMaterial({
        name: `dc_solar_glint_${isCopperWing ? 'rosa' : 'sapphire'}`,
        origMat,
        solarMaps,
        useProceduralSolarMaps: false,
        isCopperWing,
        isEco
      });
      matCache.set(cacheKey, glintMat);
      return glintMat;
    };

    if (Array.isArray(o.material)) {
      o.material = o.material.map(upgradeSingle);
    } else {
      o.material = upgradeSingle(o.material);
    }
  });
}

/**
 * Upgrades BOTH the outer blue solar panels AND the flat grey middle panels of
 * NASA's TDRS (D) GLB into razor-sharp, Space Data Center-grade photovoltaic arrays
 * with clean planar world-scaled UVs while leaving dishes & central bus untouched.
 */
function upgradeTdrsSolarPanels(wrapper, clone, solarMaps, isEco = false) {
  if (!wrapper || !clone || !solarMaps) return;
  wrapper.updateMatrixWorld(true);

  const fullBox = new THREE.Box3().setFromObject(clone);
  const fullSize = new THREE.Vector3();
  fullBox.getSize(fullSize);

  // Longest axis of normalized TDRS (~22m) is the deployed solar wingspan
  const wingAxis =
    fullSize.x >= fullSize.y && fullSize.x >= fullSize.z
      ? 0
      : fullSize.y >= fullSize.z
        ? 1
        : 2;
  const otherA = (wingAxis + 1) % 3;
  const otherB = (wingAxis + 2) % 3;
  const halfSpan = Math.max(1.0, fullSize.getComponent(wingAxis) * 0.5);

  const solarMat = createSolarGlintNodeMaterial({
    name: 'tdrs_nasa_hd_solar_array',
    solarMaps,
    useProceduralSolarMaps: true,
    isCopperWing: false,
    isEco
  });

  const solarNameRe = /solar|panel|array|pv|cell|wing|blanket/i;
  const excludeNameRe = /dish|antenna|reflector|horn|gimbal|foil|bus|cylinder|cone|sphere/i;

  const invWrapper = new THREE.Matrix4().copy(wrapper.matrixWorld).invert();
  const toWrapMat = new THREE.Matrix4();
  const vScratch = new THREE.Vector3();

  function projectWingPlanarUvs(geo, meshToWrapMat, indexSubset = null) {
    ensureWebGpuAlignedGeometry(geo, false);
    const pos = geo.attributes && geo.attributes.position;
    if (!pos || pos.count < 3) return;

    // Always allocate a clean Float32Array UV buffer so we NEVER mutate a Meshopt-quantized
    // Uint16Array/Int16Array interleaved attribute in-place!
    let uvAttr = geo.attributes.uv;
    if (
      !uvAttr ||
      uvAttr.count !== pos.count ||
      uvAttr.isInterleavedBufferAttribute ||
      !(uvAttr.array instanceof Float32Array)
    ) {
      const freshUv = new Float32Array(pos.count * 2);
      if (uvAttr && uvAttr.count === pos.count) {
        for (let i = 0; i < pos.count; i++) {
          freshUv[i * 2] = uvAttr.getX(i);
          freshUv[i * 2 + 1] = uvAttr.getY(i);
        }
      }
      uvAttr = new THREE.BufferAttribute(freshUv, 2);
      geo.setAttribute('uv', uvAttr);
    }

    let minA = Infinity;
    let maxA = -Infinity;
    let minB = Infinity;
    let maxB = -Infinity;
    const visit = (vi) => {
      vScratch.fromBufferAttribute(pos, vi).applyMatrix4(meshToWrapMat);
      const ca = vScratch.getComponent(otherA);
      const cb = vScratch.getComponent(otherB);
      if (ca < minA) minA = ca;
      if (ca > maxA) maxA = ca;
      if (cb < minB) minB = cb;
      if (cb > maxB) maxB = cb;
    };

    if (indexSubset) {
      for (let i = 0; i < indexSubset.length; i++) visit(indexSubset[i]);
    } else {
      for (let i = 0; i < pos.count; i++) visit(i);
    }

    const chordAxis = maxA - minA >= maxB - minB ? otherA : otherB;
    const uvScale = 0.48; // Crisp high-density module scale along wing & chord

    const writeUv = (vi) => {
      vScratch.fromBufferAttribute(pos, vi).applyMatrix4(meshToWrapMat);
      uvAttr.setXY(
        vi,
        vScratch.getComponent(wingAxis) * uvScale,
        vScratch.getComponent(chordAxis) * uvScale
      );
    };

    if (indexSubset) {
      for (let i = 0; i < indexSubset.length; i++) writeUv(indexSubset[i]);
    } else {
      for (let i = 0; i < pos.count; i++) writeUv(i);
    }
    uvAttr.needsUpdate = true;
  }

  function isFlatWingBounds(box, nameBlob) {
    const sz = new THREE.Vector3();
    const ctr = new THREE.Vector3();
    box.getSize(sz);
    box.getCenter(ctr);

    const dims = [sz.x, sz.y, sz.z].sort((a, b) => a - b);
    const dMin = dims[0];
    const dMid = dims[1];
    const dMax = dims[2];

    if (dMax < 0.65 || dMid < 0.36) return false;
    if (excludeNameRe.test(nameBlob)) return false;

    const wMin = box.min.getComponent(wingAxis);
    const wMax = box.max.getComponent(wingAxis);
    const wingCenterAbs = Math.abs(ctr.getComponent(wingAxis));
    const wingExtentAbs = Math.max(Math.abs(wMin), Math.abs(wMax));
    const perpCenter = Math.hypot(ctr.getComponent(otherA), ctr.getComponent(otherB));

    const isFlatPanel = dMin <= 0.72 && dMin <= dMax * 0.22;
    const isInWingCorridor =
      perpCenter <= 2.45 &&
      dMid <= 3.8 &&
      (wingCenterAbs >= halfSpan * 0.20 || wingExtentAbs >= halfSpan * 0.46);

    if (!isFlatPanel || !isInWingCorridor) return false;
    return solarNameRe.test(nameBlob) || isInWingCorridor;
  }

  let upgradedCount = 0;
  const meshBox = new THREE.Box3();
  const groupBox = new THREE.Box3();

  clone.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.material) return;
    toWrapMat.multiplyMatrices(invWrapper, o.matrixWorld);

    const pos = o.geometry.attributes && o.geometry.attributes.position;
    if (!pos || pos.count < 3) return;

    if (
      Array.isArray(o.material) &&
      Array.isArray(o.geometry.groups) &&
      o.geometry.groups.length > 0
    ) {
      let clonedGeo = null;
      const newMats = o.material.slice();
      let meshModified = false;
      const idxAttr = o.geometry.index;

      for (let gIdx = 0; gIdx < o.geometry.groups.length; gIdx++) {
        const grp = o.geometry.groups[gIdx];
        const mIdx = grp.materialIndex;
        const m = newMats[mIdx];
        if (!m) continue;

        groupBox.makeEmpty();
        const usedIndices = [];
        const start = grp.start;
        const end = start + grp.count;
        for (let k = start; k < end; k++) {
          const vi = idxAttr ? idxAttr.getX(k) : k;
          usedIndices.push(vi);
          vScratch.fromBufferAttribute(pos, vi).applyMatrix4(toWrapMat);
          groupBox.expandByPoint(vScratch);
        }

        const nameBlob = `${o.name || ''} ${m.name || ''}`;
        if (isFlatWingBounds(groupBox, nameBlob)) {
          if (!clonedGeo) clonedGeo = o.geometry.clone();
          projectWingPlanarUvs(clonedGeo, toWrapMat, usedIndices);
          newMats[mIdx] = solarMat;
          meshModified = true;
          upgradedCount++;
        }
      }

      if (meshModified) {
        o.geometry = clonedGeo;
        o.material = newMats;
      }
    } else {
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      meshBox.makeEmpty();
      for (let i = 0; i < pos.count; i++) {
        vScratch.fromBufferAttribute(pos, i).applyMatrix4(toWrapMat);
        meshBox.expandByPoint(vScratch);
      }
      const nameBlob = `${o.name || ''} ${(m && m.name) || ''}`;
      if (isFlatWingBounds(meshBox, nameBlob)) {
        const clonedGeo = o.geometry.clone();
        projectWingPlanarUvs(clonedGeo, toWrapMat, null);
        o.geometry = clonedGeo;
        o.material = solarMat;
        upgradedCount++;
      }
    }
  });

  // Fallback for single-mesh/single-material merged TDRS GLB:
  // Extracts flat solar-wing triangles (both outer & grey middle bays) onto a crisp HD overlay
  if (upgradedCount === 0) {
    const ovPositions = [];
    const ovNormals = [];
    const ovUvs = [];
    const tv0 = new THREE.Vector3();
    const tv1 = new THREE.Vector3();
    const tv2 = new THREE.Vector3();
    const e1 = new THREE.Vector3();
    const e2 = new THREE.Vector3();
    const fNorm = new THREE.Vector3();

    clone.traverse((o) => {
      if (!o.isMesh || !o.geometry) return;
      const pos = o.geometry.attributes && o.geometry.attributes.position;
      if (!pos || pos.count < 3) return;
      toWrapMat.multiplyMatrices(invWrapper, o.matrixWorld);
      const idxAttr = o.geometry.index;
      const triCount = idxAttr ? Math.floor(idxAttr.count / 3) : Math.floor(pos.count / 3);

      for (let t = 0; t < triCount; t++) {
        const i0 = idxAttr ? idxAttr.getX(t * 3) : t * 3;
        const i1 = idxAttr ? idxAttr.getX(t * 3 + 1) : t * 3 + 1;
        const i2 = idxAttr ? idxAttr.getX(t * 3 + 2) : t * 3 + 2;

        tv0.fromBufferAttribute(pos, i0).applyMatrix4(toWrapMat);
        tv1.fromBufferAttribute(pos, i1).applyMatrix4(toWrapMat);
        tv2.fromBufferAttribute(pos, i2).applyMatrix4(toWrapMat);

        vScratch.set(
          (tv0.x + tv1.x + tv2.x) / 3.0,
          (tv0.y + tv1.y + tv2.y) / 3.0,
          (tv0.z + tv1.z + tv2.z) / 3.0
        );

        const wAbs = Math.abs(vScratch.getComponent(wingAxis));
        const perp = Math.hypot(vScratch.getComponent(otherA), vScratch.getComponent(otherB));
        if (wAbs < halfSpan * 0.24 || perp > 2.2) continue;

        e1.subVectors(tv1, tv0);
        e2.subVectors(tv2, tv0);
        fNorm.crossVectors(e1, e2);
        const area2 = fNorm.length();
        if (area2 < 0.002) continue;
        fNorm.divideScalar(area2);

        if (Math.abs(fNorm.getComponent(wingAxis)) > 0.35) continue;

        const chordAxis =
          Math.abs(fNorm.getComponent(otherA)) < Math.abs(fNorm.getComponent(otherB))
            ? otherA
            : otherB;

        const verts = [tv0, tv1, tv2];
        for (let k = 0; k < 3; k++) {
          const vt = verts[k];
          ovPositions.push(
            vt.x + fNorm.x * 0.014,
            vt.y + fNorm.y * 0.014,
            vt.z + fNorm.z * 0.014
          );
          ovNormals.push(fNorm.x, fNorm.y, fNorm.z);
          ovUvs.push(vt.getComponent(wingAxis) * 0.48, vt.getComponent(chordAxis) * 0.48);
        }
      }
    });

    if (ovPositions.length >= 9) {
      const ovGeo = new THREE.BufferGeometry();
      ovGeo.setAttribute('position', new THREE.Float32BufferAttribute(ovPositions, 3));
      ovGeo.setAttribute('normal', new THREE.Float32BufferAttribute(ovNormals, 3));
      ovGeo.setAttribute('uv', new THREE.Float32BufferAttribute(ovUvs, 2));
      const ovMesh = new THREE.Mesh(ovGeo, solarMat);
      wrapper.add(ovMesh);
    }
  }
}

/**
 * Generates High-Definition NASA Crinkled Gold Kapton MLI Thermal Blanket Maps
 * (1024px Desktop HIGH/ULTRA, 512px Mobile/ECO) so GOES-R matches Space Data
 * Center detail during close flybys without stalling the Main Thread.
 */
function fillNasaMliFoilRows(startRow, endRow, size, ad, rd, bd) {
  const quiltCells = 6.0;
  for (let py = startRow; py < endRow; py++) {
    const v = py / size;
    const qv = (v * quiltCells) % 1.0;
    const seamV = Math.min(qv, 1.0 - qv);
    for (let px = 0; px < size; px++) {
      const u = px / size;
      const qu = (u * quiltCells) % 1.0;
      const seamU = Math.min(qu, 1.0 - qu);

      // Multi-frequency crinkled foil creases (sharp angular Kapton folds)
      const c1 = 1.0 - Math.abs(fbm2D(u * 14.0 + 1.3, v * 14.0 - 2.1, 3) * 2.0 - 1.0);
      const c2 = 1.0 - Math.abs(fbm2D(u * 34.0 - 4.2, v * 34.0 + 3.7, 3) * 2.0 - 1.0);
      const c3 = noise2D(u * 76.0 + 2.4, v * 76.0 - 5.1);
      const crinkle = clamp01(Math.pow(c1, 1.35) * 0.50 + Math.pow(c2, 1.25) * 0.35 + c3 * 0.15);

      // Thermal blanket stitched quilt pillowing + recessed fold seams
      const seamDist = Math.min(seamU, seamV);
      const seamMask = smoother01((0.048 - seamDist) / 0.048);
      const pillow = Math.sin(qu * Math.PI) * Math.sin(qv * Math.PI);

      // Rich NASA Kapton gold-amber tone with subtle crease darkening
      const shade = (0.76 + crinkle * 0.34 + pillow * 0.10) * (1.0 - seamMask * 0.48);
      const r = Math.min(255, Math.max(0, Math.round(218 * shade)));
      const g = Math.min(255, Math.max(0, Math.round(166 * shade)));
      const b = Math.min(255, Math.max(0, Math.round(74 * shade)));

      const roughVal = clamp01(0.20 + (1.0 - crinkle) * 0.24 + seamMask * 0.42);
      const rByte = Math.round(roughVal * 255);

      const bumpVal = clamp01(
        (0.24 + crinkle * 0.54 + pillow * 0.22) * (1.0 - seamMask * 0.72)
      );
      const bByte = Math.round(bumpVal * 255);

      const idx = (py * size + px) * 4;
      ad[idx] = r;
      ad[idx + 1] = g;
      ad[idx + 2] = b;
      ad[idx + 3] = 255;

      rd[idx] = rByte;
      rd[idx + 1] = rByte;
      rd[idx + 2] = rByte;
      rd[idx + 3] = 255;

      bd[idx] = bByte;
      bd[idx + 1] = bByte;
      bd[idx + 2] = bByte;
      bd[idx + 3] = 255;
    }
  }
}

function finalizeNasaMliFoilTextures(
  size,
  isEco,
  albCv,
  aCtx,
  aImg,
  rghCv,
  rCtx,
  rImg,
  bmpCv,
  bCtx,
  bImg
) {
  const quiltCells = 6.0;
  aCtx.putImageData(aImg, 0, 0);
  rCtx.putImageData(rImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  // Add subtle Kapton tape strips, stitch ticks & titanium thermal grounding grommets
  const cellPx = size / quiltCells;
  aCtx.strokeStyle = 'rgba(255, 220, 138, 0.42)';
  aCtx.lineWidth = Math.max(2, Math.round(size * 0.004));
  for (let i = 0; i <= quiltCells; i++) {
    const pos = Math.round(i * cellPx);
    aCtx.beginPath();
    aCtx.moveTo(pos, 0);
    aCtx.lineTo(pos, size);
    aCtx.stroke();
    aCtx.beginPath();
    aCtx.moveTo(0, pos);
    aCtx.lineTo(size, pos);
    aCtx.stroke();
  }

  const gromRad = Math.max(2.2, size * 0.0052);
  for (let gy = 0; gy < quiltCells; gy++) {
    for (let gx = 0; gx < quiltCells; gx++) {
      const cx = (gx + 0.5) * cellPx;
      const cy = (gy + 0.5) * cellPx;
      aCtx.fillStyle = '#8b96a6';
      aCtx.beginPath();
      aCtx.arc(cx, cy, gromRad, 0, Math.PI * 2.0);
      aCtx.fill();
      aCtx.fillStyle = '#262d38';
      aCtx.beginPath();
      aCtx.arc(cx, cy, gromRad * 0.48, 0, Math.PI * 2.0);
      aCtx.fill();

      bCtx.fillStyle = 'rgb(245,245,245)';
      bCtx.beginPath();
      bCtx.arc(cx, cy, gromRad, 0, Math.PI * 2.0);
      bCtx.fill();
    }
  }

  const albedoTex = new THREE.CanvasTexture(albCv);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.RepeatWrapping;
  configureSharpPlanetaryTexture(albedoTex, isEco);

  const roughnessTex = new THREE.CanvasTexture(rghCv);
  roughnessTex.colorSpace = THREE.NoColorSpace;
  roughnessTex.wrapS = THREE.RepeatWrapping;
  roughnessTex.wrapT = THREE.RepeatWrapping;
  configureSharpPlanetaryTexture(roughnessTex, isEco);

  const bumpTex = new THREE.CanvasTexture(bmpCv);
  bumpTex.colorSpace = THREE.NoColorSpace;
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  configureSharpPlanetaryTexture(bumpTex, isEco);

  return {
    albedoTex,
    roughnessTex,
    bumpTex,
    dispose() {
      albedoTex.dispose();
      roughnessTex.dispose();
      bumpTex.dispose();
    }
  };
}

function createNasaMliFoilMaps(useLowRes = false) {
  const size = useLowRes ? 512 : 1024;
  const albCv = document.createElement('canvas');
  albCv.width = size;
  albCv.height = size;
  const aCtx = albCv.getContext('2d');
  const aImg = aCtx.createImageData(size, size);

  const rghCv = document.createElement('canvas');
  rghCv.width = size;
  rghCv.height = size;
  const rCtx = rghCv.getContext('2d');
  const rImg = rCtx.createImageData(size, size);

  const bmpCv = document.createElement('canvas');
  bmpCv.width = size;
  bmpCv.height = size;
  const bCtx = bmpCv.getContext('2d');
  const bImg = bCtx.createImageData(size, size);

  fillNasaMliFoilRows(0, size, size, aImg.data, rImg.data, bImg.data);
  return finalizeNasaMliFoilTextures(
    size,
    useLowRes,
    albCv,
    aCtx,
    aImg,
    rghCv,
    rCtx,
    rImg,
    bmpCv,
    bCtx,
    bImg
  );
}

/**
 * Time-Sliced Async MLI Foil Synthesis: processes 64 rows per frame (~1.5–3ms/slice)
 * to eliminate the hidden 150–400ms Main-Thread CPU spike on mobile & 120Hz displays!
 */
async function createNasaMliFoilMapsAsync(useLowRes = false, shouldAbort = null) {
  const size = useLowRes ? 512 : 1024;
  const albCv = document.createElement('canvas');
  albCv.width = size;
  albCv.height = size;
  const aCtx = albCv.getContext('2d');
  const aImg = aCtx.createImageData(size, size);

  const rghCv = document.createElement('canvas');
  rghCv.width = size;
  rghCv.height = size;
  const rCtx = rghCv.getContext('2d');
  const rImg = rCtx.createImageData(size, size);

  const bmpCv = document.createElement('canvas');
  bmpCv.width = size;
  bmpCv.height = size;
  const bCtx = bmpCv.getContext('2d');
  const bImg = bCtx.createImageData(size, size);

  const rowsPerSlice = 64;
  for (let startRow = 0; startRow < size; startRow += rowsPerSlice) {
    if (typeof shouldAbort === 'function' && shouldAbort()) return null;
    const endRow = Math.min(size, startRow + rowsPerSlice);
    fillNasaMliFoilRows(startRow, endRow, size, aImg.data, rImg.data, bImg.data);
    await yieldNextFrame();
  }

  if (typeof shouldAbort === 'function' && shouldAbort()) return null;
  return finalizeNasaMliFoilTextures(
    size,
    useLowRes,
    albCv,
    aCtx,
    aImg,
    rghCv,
    rCtx,
    rImg,
    bmpCv,
    bCtx,
    bImg
  );
}

/**
 * Generates High-Definition NASA Machined Titanium, Panel-Seam & Radiator Louver Maps
 * (1024px HIGH/ULTRA, 512px ECO) to replace flat untextured grey/white surfaces on GOES-R.
 */
function createNasaAerospaceHullMaps(isEco = false) {
  const size = isEco ? 512 : 1024;

  const albCv = document.createElement('canvas');
  albCv.width = size;
  albCv.height = size;
  const aCtx = albCv.getContext('2d');

  const rghCv = document.createElement('canvas');
  rghCv.width = size;
  rghCv.height = size;
  const rCtx = rghCv.getContext('2d');

  const bmpCv = document.createElement('canvas');
  bmpCv.width = size;
  bmpCv.height = size;
  const bCtx = bmpCv.getContext('2d');

  // Satin aerospace alloy base (white-neutral so each mesh's original material color tints it cleanly)
  aCtx.fillStyle = '#dde4ec';
  aCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = 'rgb(118,118,118)';
  rCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = 'rgb(168,168,168)';
  bCtx.fillRect(0, 0, size, size);

  const cols = 4;
  const rows = 4;
  const pw = size / cols;
  const ph = size / rows;
  const seamW = Math.max(2, Math.round(size * 0.0045));

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x0 = c * pw;
      const y0 = r * ph;
      const seed = hash2D(c * 7.3 + 1.1, r * 11.7 + 2.9);

      // Subtle per-panel anodized tone & brushed-metal roughness variance
      const shade = Math.round(212 + (seed - 0.5) * 32);
      aCtx.fillStyle = `rgb(${shade},${shade + 3},${shade + 7})`;
      aCtx.fillRect(x0 + seamW, y0 + seamW, pw - seamW * 2, ph - seamW * 2);

      const rByte = Math.round(88 + seed * 56);
      rCtx.fillStyle = `rgb(${rByte},${rByte},${rByte})`;
      rCtx.fillRect(x0 + seamW, y0 + seamW, pw - seamW * 2, ph - seamW * 2);

      // Fine directional machined grain lines across each aerospace hull plate
      aCtx.strokeStyle = 'rgba(255,255,255,0.06)';
      aCtx.lineWidth = 1;
      for (let ly = y0 + 8; ly < y0 + ph - 6; ly += 6) {
        aCtx.beginPath();
        aCtx.moveTo(x0 + seamW + 2, ly);
        aCtx.lineTo(x0 + pw - seamW - 2, ly);
        aCtx.stroke();
      }

      // Thermal radiator louver slats on select bays (authentic GOES-R / Gateway detail)
      if ((c + r) % 3 === 0) {
        const pad = pw * 0.16;
        const lCount = 10;
        const lStep = (ph - pad * 2) / lCount;
        for (let l = 0; l < lCount; l++) {
          const ly = y0 + pad + l * lStep;
          aCtx.fillStyle = 'rgba(42, 54, 72, 0.42)';
          aCtx.fillRect(x0 + pad, ly, pw - pad * 2, Math.max(2, lStep * 0.42));
          bCtx.fillStyle = 'rgb(64,64,64)';
          bCtx.fillRect(x0 + pad, ly, pw - pad * 2, Math.max(2, lStep * 0.42));
          rCtx.fillStyle = 'rgb(185,185,185)';
          rCtx.fillRect(x0 + pad, ly, pw - pad * 2, Math.max(2, lStep * 0.42));
        }
      }

      // Precision recessed panel groove & subtle highlight bevel
      aCtx.strokeStyle = 'rgba(30, 41, 59, 0.58)';
      aCtx.lineWidth = seamW;
      aCtx.strokeRect(x0 + seamW * 0.5, y0 + seamW * 0.5, pw - seamW, ph - seamW);

      bCtx.strokeStyle = 'rgb(34,34,34)';
      bCtx.lineWidth = seamW + 1;
      bCtx.strokeRect(x0 + seamW * 0.5, y0 + seamW * 0.5, pw - seamW, ph - seamW);

      // Corner titanium micro-rivets
      const rOff = Math.max(8, pw * 0.085);
      const rivR = Math.max(1.5, size * 0.0032);
      const corners = [
        [x0 + rOff, y0 + rOff],
        [x0 + pw - rOff, y0 + rOff],
        [x0 + rOff, y0 + ph - rOff],
        [x0 + pw - rOff, y0 + ph - rOff]
      ];
      for (let k = 0; k < corners.length; k++) {
        aCtx.fillStyle = 'rgba(51, 65, 85, 0.65)';
        aCtx.beginPath();
        aCtx.arc(corners[k][0], corners[k][1], rivR, 0, Math.PI * 2.0);
        aCtx.fill();

        bCtx.fillStyle = 'rgb(235,235,235)';
        bCtx.beginPath();
        bCtx.arc(corners[k][0], corners[k][1], rivR, 0, Math.PI * 2.0);
        bCtx.fill();
      }
    }
  }

  const albedoTex = new THREE.CanvasTexture(albCv);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.RepeatWrapping;
  configureSharpPlanetaryTexture(albedoTex, isEco);

  const roughnessTex = new THREE.CanvasTexture(rghCv);
  roughnessTex.colorSpace = THREE.NoColorSpace;
  roughnessTex.wrapS = THREE.RepeatWrapping;
  roughnessTex.wrapT = THREE.RepeatWrapping;
  configureSharpPlanetaryTexture(roughnessTex, isEco);

  const bumpTex = new THREE.CanvasTexture(bmpCv);
  bumpTex.colorSpace = THREE.NoColorSpace;
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  configureSharpPlanetaryTexture(bumpTex, isEco);

  return {
    albedoTex,
    roughnessTex,
    bumpTex,
    dispose() {
      albedoTex.dispose();
      roughnessTex.dispose();
      bumpTex.dispose();
    }
  };
}

/**
 * Upgrades GOES-R (and companion NASA relay spacecraft) to match Space Data Center's
 * ultra-crisp micro-detail via dominant-axis box-projected world UVs & 3-tier PBR maps:
 *   • Gold/tan/cream bus blankets -> Quilted crinkled Kapton MLI foil (Albedo + Roughness + Bump)
 *   • Solar arrays                -> HD Triple-Junction photovoltaic cells (matching TDRS)
 *   • White/grey dishes & hull    -> Machined aerospace panel seams, rivets & radiator louvers
 */
function upgradeGoesRSatelliteMaterials(wrapper, clone, { solarMaps, mliMaps, hullMaps, isEco = false }) {
  if (!wrapper || !clone || !mliMaps || !hullMaps) return;
  wrapper.updateMatrixWorld(true);

  const invWrapper = new THREE.Matrix4().copy(wrapper.matrixWorld).invert();
  const toWrapMat = new THREE.Matrix4();
  const normalToWrap = new THREE.Matrix3();
  const vPos = new THREE.Vector3();
  const vNorm = new THREE.Vector3();

  const solarRe = /solar|panel|array|pv|cell|wing|blanket_blue/i;
  const mliRe = /gold|foil|mli|kapton|thermal|yellow|tan|beige|cream|amber|insul|blanket/i;
  const glassRe = /lens|optic|glass|mirror|sensor_eye|aperture/i;

  const matCache = new Map();

  function buildBoxProjectedGeometry(srcGeo, meshToWrap) {
    // Non-indexed copy guarantees crisp per-face dominant-axis UVs; immediately promote
    // Meshopt-quantized Int16/Int8 attributes to 4-byte aligned Float32Array for WebGPU!
    const geo = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo.clone();
    ensureWebGpuAlignedGeometry(geo, true);
    const pos = geo.attributes && geo.attributes.position;
    if (!pos || pos.count < 3) return geo;
    if (!geo.attributes.normal) geo.computeVertexNormals();
    const norm = geo.attributes.normal;

    const uvArr = new Float32Array(pos.count * 2);
    normalToWrap.getNormalMatrix(meshToWrap);

    const uvDensity = 0.42; // Crisp macro/micro scale tuned for ~16.5m GOES-R close-up flyby
    for (let i = 0; i < pos.count; i++) {
      vPos.fromBufferAttribute(pos, i).applyMatrix4(meshToWrap);
      vNorm.fromBufferAttribute(norm, i).applyMatrix3(normalToWrap).normalize();

      const ax = Math.abs(vNorm.x);
      const ay = Math.abs(vNorm.y);
      const az = Math.abs(vNorm.z);

      let uCoord;
      let vCoord;
      if (ax >= ay && ax >= az) {
        uCoord = vPos.z * uvDensity;
        vCoord = vPos.y * uvDensity;
      } else if (ay >= ax && ay >= az) {
        uCoord = vPos.x * uvDensity;
        vCoord = vPos.z * uvDensity;
      } else {
        uCoord = vPos.x * uvDensity;
        vCoord = vPos.y * uvDensity;
      }
      uvArr[i * 2] = uCoord;
      uvArr[i * 2 + 1] = vCoord;
    }

    geo.setAttribute('uv', new THREE.BufferAttribute(uvArr, 2));
    return geo;
  }

  function classifyAndUpgradeMaterial(origMat, meshName, isFlatWing) {
    if (!origMat) return origMat;
    const cacheKey = `${origMat.uuid}_${isFlatWing ? 'W' : 'B'}`;
    if (matCache.has(cacheKey)) return matCache.get(cacheKey);

    const nameBlob = `${meshName || ''} ${origMat.name || ''}`;
    const col = origMat.color ? origMat.color.clone() : new THREE.Color(0xcbd5e1);
    const r = col.r;
    const g = col.g;
    const b = col.b;
    const hasExistingDetailMap = Boolean(origMat.map);

    // 1. Optical Telescope Lenses / Dark Glass Apertures -> Glossy Sapphire Coating (Specular AA floor >= 0.14)
    if (glassRe.test(nameBlob)) {
      const glassMat = origMat.clone();
      glassMat.roughness = 0.14;
      glassMat.metalness = 0.88;
      glassMat.envMapIntensity = 1.9;
      matCache.set(cacheKey, glassMat);
      return glassMat;
    }

    // 2. Solar Wing / Blue Photovoltaic Surfaces -> HD NASA Solar Cell Array with TSL Micro-Glint
    const isBlueish = b > r * 1.24 && b > g * 1.06;
    if (solarMaps && (solarRe.test(nameBlob) || isBlueish || (isFlatWing && b >= r * 1.05))) {
      const solarMat = createSolarGlintNodeMaterial({
        name: 'goesr_nasa_hd_solar',
        solarMaps,
        useProceduralSolarMaps: true,
        isCopperWing: false,
        isEco
      });
      matCache.set(cacheKey, solarMat);
      return solarMat;
    }

    // 3. Cream / Tan / Yellow / Gold MLI Thermal Blankets -> HD Crinkled Quilted Kapton Gold Foil!
    const isWarmTanGold = r > b * 1.16 && g > b * 1.06 && r > 0.30;
    if (!hasExistingDetailMap && (mliRe.test(nameBlob) || isWarmTanGold)) {
      const mliMat = new THREE.MeshStandardMaterial({
        name: 'goesr_nasa_hd_mli_foil',
        color: 0xffefd0,
        map: mliMaps.albedoTex,
        roughnessMap: mliMaps.roughnessTex,
        bumpMap: mliMaps.bumpTex,
        bumpScale: 0.095,
        roughness: 0.88,
        metalness: 0.78,
        envMapIntensity: 1.65,
        side: origMat.side !== undefined ? origMat.side : THREE.FrontSide
      });
      matCache.set(cacheKey, mliMat);
      return mliMat;
    }

    // 4. Flat Grey / White Dishes, Bus Frames, Instruments & Radiators -> Machined Aerospace Hull
    if (!hasExistingDetailMap) {
      const luma = r * 0.299 + g * 0.587 + b * 0.114;
      const isDarkCarbon = luma < 0.24;
      const hullMat = new THREE.MeshStandardMaterial({
        name: 'goesr_nasa_hd_hull',
        color: col,
        map: hullMaps.albedoTex,
        roughnessMap: hullMaps.roughnessTex,
        bumpMap: hullMaps.bumpTex,
        bumpScale: isDarkCarbon ? 0.040 : 0.062,
        roughness: isDarkCarbon ? 0.78 : 0.86,
        metalness: isDarkCarbon ? 0.76 : 0.54,
        envMapIntensity: 1.48,
        side: origMat.side !== undefined ? origMat.side : THREE.FrontSide
      });
      matCache.set(cacheKey, hullMat);
      return hullMat;
    }

    // 5. Already-textured NASA decals/meshes -> boost bump micro-relief & metallic sheen
    const enhanced = origMat.clone();
    if (!enhanced.bumpMap) {
      enhanced.bumpMap = hullMaps.bumpTex;
      enhanced.bumpScale = 0.032;
    }
    if (typeof enhanced.envMapIntensity === 'number') {
      enhanced.envMapIntensity = Math.max(enhanced.envMapIntensity, 1.35);
    }
    matCache.set(cacheKey, enhanced);
    return enhanced;
  }

  const meshBox = new THREE.Box3();
  const meshSize = new THREE.Vector3();

  clone.traverse((o) => {
    if (!o.isMesh || !o.geometry || !o.material) return;
    toWrapMat.multiplyMatrices(invWrapper, o.matrixWorld);

    meshBox.setFromObject(o);
    meshBox.getSize(meshSize);
    const dims = [meshSize.x, meshSize.y, meshSize.z].sort((a, b) => a - b);
    const isFlatWing = dims[2] > 2.2 && dims[1] > 0.7 && dims[0] <= dims[2] * 0.12;

    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const needsBoxUv = mats.some((m) => m && !m.map);

    if (needsBoxUv) {
      o.geometry = buildBoxProjectedGeometry(o.geometry, toWrapMat);
    }

    if (Array.isArray(o.material)) {
      o.material = o.material.map((m) => classifyAndUpgradeMaterial(m, o.name, isFlatWing));
    } else {
      o.material = classifyAndUpgradeMaterial(o.material, o.name, isFlatWing);
    }
  });
}

// ============================================================================
// 4. PROCEDURAL IMAX 70mm BLUE MARBLE EARTH & TSL ATMOSPHERE RAYLEIGH LIMB
// ============================================================================
function createImaxEarthMaps(isMobile = false, isEco = false) {
  const w = isEco ? 384 : isMobile ? 512 : 1024;
  const h = isEco ? 192 : isMobile ? 256 : 512;

  const albCv = document.createElement('canvas');
  albCv.width = w;
  albCv.height = h;
  const albCtx = albCv.getContext('2d');
  const albImg = albCtx.createImageData(w, h);
  const ad = albImg.data;

  const mskCv = document.createElement('canvas');
  mskCv.width = w;
  mskCv.height = h;
  const mskCtx = mskCv.getContext('2d');
  const mskImg = mskCtx.createImageData(w, h);
  const md = mskImg.data;

  const cldCv = document.createElement('canvas');
  cldCv.width = w;
  cldCv.height = h;
  const cldCtx = cldCv.getContext('2d');
  const cldImg = cldCtx.createImageData(w, h);
  const cd = cldImg.data;

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const lat = (0.5 - v) * Math.PI;
    const absLat = Math.abs(lat) / (Math.PI * 0.5);
    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const lon = u * Math.PI * 2.0;
      const sx = Math.cos(lat) * Math.cos(lon);
      const sy = Math.sin(lat);
      const sz = Math.cos(lat) * Math.sin(lon);

      const cont = fbm2D(sx * 2.4 + 3.1, sz * 2.4 + sy * 1.9 - 1.4, 4);
      const detail = fbm2D(sx * 7.5 - 2.2, sz * 7.5 + sy * 6.4, 3);
      const land = smoother01((cont + detail * 0.22 - 0.56) / 0.14);
      const iceCap = smoother01((absLat - 0.78) / 0.16);

      const desert = smoother01((1.0 - Math.abs(absLat - 0.28) * 3.8)) * smoother01((detail - 0.42) / 0.30);

      // Deep sapphire ocean vs lush continental emerald & desert ochre & polar ice
      let r = 10 + (1.0 - absLat) * 16;
      let g = 34 + (1.0 - absLat) * 36;
      let b = 88 + (1.0 - absLat) * 46;

      const lr = 38 + desert * 126 + detail * 28;
      const lg = 86 + desert * 62 + detail * 26;
      const lb = 42 + desert * 46 + detail * 16;

      r = r * (1.0 - land) + lr * land;
      g = g * (1.0 - land) + lg * land;
      b = b * (1.0 - land) + lb * land;

      r = r * (1.0 - iceCap) + 236 * iceCap;
      g = g * (1.0 - iceCap) + 244 * iceCap;
      b = b * (1.0 - iceCap) + 252 * iceCap;

      const idx = (py * w + px) * 4;
      ad[idx] = Math.min(255, Math.max(0, Math.round(r)));
      ad[idx + 1] = Math.min(255, Math.max(0, Math.round(g)));
      ad[idx + 2] = Math.min(255, Math.max(0, Math.round(b)));
      ad[idx + 3] = 255;

      // R: ocean specular mask, G: city-light mask along populated coasts
      const oceanMask = clamp01((1.0 - land) * (1.0 - iceCap));
      const coastBand = clamp01(land * (1.0 - land) * 4.2 * (1.0 - iceCap));
      const citySpark = coastBand * smoother01((noise2D(u * 68.0, v * 34.0) - 0.56) / 0.30);
      md[idx] = Math.round(oceanMask * 255);
      md[idx + 1] = Math.round(citySpark * 255);
      md[idx + 2] = Math.round(land * 255);
      md[idx + 3] = 255;

      // Swirling planetary cyclone clouds
      const swirl = fbm2D(sx * 3.8 + sy * 2.5 + 1.1, sz * 3.8 - sy * 2.1, 4);
      const wisp = fbm2D(sx * 11.0 - 4.0, sz * 11.0 + sy * 9.0, 3);
      const cldVal = smoother01((swirl * 0.70 + wisp * 0.30 - 0.48) / 0.32);
      const cvByte = Math.round(cldVal * 255);
      cd[idx] = cvByte;
      cd[idx + 1] = cvByte;
      cd[idx + 2] = cvByte;
      cd[idx + 3] = 255;
    }
  }

  albCtx.putImageData(albImg, 0, 0);
  mskCtx.putImageData(mskImg, 0, 0);
  cldCtx.putImageData(cldImg, 0, 0);

  const albedoTex = new THREE.CanvasTexture(albCv);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  configureSharpPlanetaryTexture(albedoTex, isEco);

  const maskTex = new THREE.CanvasTexture(mskCv);
  maskTex.colorSpace = THREE.NoColorSpace;
  maskTex.wrapS = THREE.RepeatWrapping;
  configureSharpPlanetaryTexture(maskTex, isEco);

  const cloudTex = new THREE.CanvasTexture(cldCv);
  cloudTex.colorSpace = THREE.NoColorSpace;
  cloudTex.wrapS = THREE.RepeatWrapping;
  configureSharpPlanetaryTexture(cloudTex, isEco);

  return { albedoTex, maskTex, cloudTex };
}

function createTslImaxEarthMaterial({
  albedoTex,
  maskTex,
  cloudTex,
  detailTex,
  uSunDir,
  uAtmoVeilCol,
  uAtmoVeilAmt
}) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const L = normalize(uSunDir);
    const V = normalize(cameraPosition.sub(positionWorld));

    const alb = texture(albedoTex, pUv).rgb;
    const msk = texture(maskTex, pUv);
    // Parallax offset casts soft elevated cloud shadows across oceans & continents
    const cldShadow = texture(cloudTex, pUv.add(vec2(-0.0022, 0.0010))).r;
    const micro = texture(detailTex, pUv.mul(36.0)).r;

    const ndlRaw = dot(N, L);
    const dayLit = smoothstep(-0.12, 0.24, ndlRaw);
    const diff = max(float(0.0), ndlRaw);
    const nightMask = tslRevSmooth(-0.14, 0.12, ndlRaw);

    // Golden-amber Rayleigh sunset band directly along Earth's day-night terminator
    const termArg = ndlRaw.sub(0.015).div(0.155);
    const termGlow = exp(termArg.mul(termArg).negate());

    // Ocean sun glint physically blocked beneath dense cloud cover
    const H = normalize(L.add(V));
    const ndh = max(float(0.0001), dot(N, H));
    const oceanSpec = pow(ndh, float(26.0))
      .mul(0.16)
      .add(pow(ndh, float(96.0)).mul(0.68))
      .mul(msk.r)
      .mul(dayLit)
      .mul(float(1.0).sub(cldShadow.mul(0.88)));

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    // Physical optical airmass: nadir stays crystal-clear while distant limbs haze softly
    const airmass = clamp(
      float(1.0).div(ndv.add(0.15)).sub(0.87).mul(0.175),
      0.0,
      0.74
    );
    const rim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(5.2));
    const horizonHazeCol = mix(
      vec3(0.18, 0.50, 0.96),
      vec3(0.70, 0.86, 1.04),
      pow(max(float(0.0001), airmass), float(1.35))
    );
    const atmoRimCol = vec3(0.24, 0.66, 1.28)
      .mul(rim)
      .mul(float(0.05).add(dayLit.mul(0.92)));
    const twilightRim = vec3(0.78, 0.36, 0.14).mul(termGlow).mul(rim).mul(0.55);

    const sunTint = mix(
      vec3(1.05, 1.03, 1.00),
      vec3(1.24, 0.78, 0.42),
      termGlow.mul(0.68)
    );
    const dayRgb = alb
      .mul(float(0.92).add(micro.mul(0.14)))
      .mul(float(1.0).sub(cldShadow.mul(0.38).mul(dayLit)))
      .mul(sunTint.mul(diff.mul(1.22)).add(vec3(0.005, 0.011, 0.026)));

    let surfaceRgb = dayRgb.add(vec3(0.98, 0.98, 1.04).mul(oceanSpec));
    surfaceRgb = mix(surfaceRgb, horizonHazeCol, airmass.mul(dayLit).mul(0.56));

    const cityLights = vec3(1.08, 0.78, 0.40)
      .mul(msk.g)
      .mul(nightMask)
      .mul(float(1.0).sub(cldShadow.mul(0.55)))
      .mul(0.95);
    let finalRgb = surfaceRgb.add(atmoRimCol).add(twilightRim).add(cityLights);
    if (uAtmoVeilCol && uAtmoVeilAmt) {
      finalRgb = mix(finalRgb, uAtmoVeilCol, clamp(uAtmoVeilAmt, 0.0, 1.0));
    }

    const mat = new THREE.MeshBasicNodeMaterial({ fog: false });
    mat.colorNode = clamp(finalRgb, vec3(0.0), vec3(1.18));
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshStandardMaterial({ map: albedoTex, roughness: 0.72, metalness: 0.08 }),
      isTsl: false
    };
  }
}

function createTslGlbEarthSurfaceMaterial({
  mapTex,
  nightTex,
  cloudTex = null,
  detailTex,
  uSunDir,
  uAtmoVeilCol,
  uAtmoVeilAmt,
  isEco = false
}) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const L = normalize(uSunDir);
    const V = normalize(cameraPosition.sub(positionWorld));

    let albSharp;
    let fineGrain;
    let microSpec;
    let landRelief;

    if (isEco) {
      // ECO Fast Path: 1 texture tap instead of 5-tap unsharp + detail taps
      albSharp = texture(mapTex, pUv).rgb;
      fineGrain = float(0.0);
      microSpec = float(0.5);
      landRelief = float(0.0);
    } else {
      // HIGH & ULTRA: Native 8K (8192x4096) 5-Tap Optical Unsharp Mask + Zero-Cost
      // Directional Continental Relief derived from the exact same 4 neighbor taps!
      const tx = float(1.0 / 8192.0);
      const ty = float(1.0 / 4096.0);
      const albC = texture(mapTex, pUv).rgb;
      const albE = texture(mapTex, pUv.add(vec2(tx, float(0.0)))).rgb;
      const albW = texture(mapTex, pUv.sub(vec2(tx, float(0.0)))).rgb;
      const albN = texture(mapTex, pUv.add(vec2(float(0.0), ty))).rgb;
      const albS = texture(mapTex, pUv.sub(vec2(float(0.0), ty))).rgb;
      const albAvg = albE.add(albW).add(albN).add(albS).mul(0.25);
      albSharp = clamp(albC.add(albC.sub(albAvg).mul(0.92)), vec3(0.0), vec3(1.0));

      const lumaW = vec3(0.299, 0.587, 0.114);
      const dLumX = dot(albE.sub(albW), lumaW);
      const dLumY = dot(albN.sub(albS), lumaW);
      landRelief = clamp(dLumX.mul(2.4).sub(dLumY.mul(1.2)), -0.16, 0.20);

      const microA = texture(detailTex, pUv.mul(64.0)).r;
      const microB = texture(detailTex, pUv.mul(168.0)).g;
      fineGrain = microA.mul(0.55).add(microB.mul(0.45)).sub(0.5).mul(0.11);
      microSpec = microB;
    }

    // Parallax Cloud Shadows cast from 12 km-high 8K cloud deck onto oceans & continents
    let cloudShadow = float(0.0);
    if (cloudTex) {
      const shUv = pUv.add(vec2(-0.0014, 0.0007));
      const shSample = texture(cloudTex, shUv);
      cloudShadow = clamp(shSample.r.mul(shSample.a), 0.0, 1.0);
    }

    const ndlRaw = dot(N, L);
    const dayLit = smoothstep(-0.12, 0.24, ndlRaw);
    const diff = max(float(0.0), ndlRaw);
    const nightMask = tslRevSmooth(-0.14, 0.12, ndlRaw);

    // Authentic ISS Rayleigh sunset transition right across the day-night terminator
    const termArg = ndlRaw.sub(0.015).div(0.155);
    const termGlow = exp(termArg.mul(termArg).negate());

    const oceanBlue = clamp(albSharp.b.sub(albSharp.r.mul(0.88)).mul(2.9), 0.0, 1.0);
    const landMask = float(1.0).sub(oceanBlue);

    // Two-lobe orbital Ocean Sun Glint (broad sunlit shimmer + crisp mirror core),
    // realistically occluded where clouds cast shadows over the water
    const H = normalize(L.add(V));
    const ndh = max(float(0.0001), dot(N, H));
    const glintOcc = float(1.0).sub(cloudShadow.mul(0.88));
    const oceanSpec = pow(ndh, float(26.0))
      .mul(0.16)
      .add(pow(ndh, float(108.0)).mul(0.68))
      .mul(oceanBlue)
      .mul(dayLit)
      .mul(glintOcc)
      .mul(float(0.76).add(microSpec.mul(0.28)));

    // Physical Optical Airmass Aerial Perspective (crystal-clear nadir -> azure horizon)
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const airmass = clamp(
      float(1.0).div(ndv.add(0.15)).sub(0.87).mul(0.165),
      0.0,
      0.74
    );
    const rim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(5.4));
    const horizonHazeCol = mix(
      vec3(0.16, 0.48, 0.96),
      vec3(0.70, 0.86, 1.04),
      pow(max(float(0.0001), airmass), float(1.38))
    );
    const atmoRim = vec3(0.24, 0.68, 1.32)
      .mul(rim)
      .mul(float(0.04).add(dayLit.mul(0.92)));
    const twilightRim = vec3(0.80, 0.36, 0.14).mul(termGlow).mul(rim).mul(0.58);

    // Subtle continental topographic micro-relief catching oblique orbital sunlight
    const reliefShade = float(1.0).add(landRelief.mul(landMask).mul(float(0.35).add(termGlow.mul(0.65))));
    const crispedAlb = clamp(
      albSharp
        .mul(float(1.0).add(fineGrain.mul(landMask)))
        .mul(reliefShade)
        .sub(vec3(0.014))
        .mul(1.045),
      vec3(0.0),
      vec3(1.0)
    );

    const sunTint = mix(
      vec3(1.06, 1.03, 1.00),
      vec3(1.24, 0.78, 0.42),
      termGlow.mul(0.68)
    );
    const cloudShadowFactor = float(1.0).sub(cloudShadow.mul(0.38).mul(dayLit));
    const dayRgb = crispedAlb
      .mul(cloudShadowFactor)
      .mul(sunTint.mul(diff.mul(1.24)).add(vec3(0.005, 0.011, 0.026)));

    let surfaceRgb = dayRgb.add(vec3(0.98, 0.98, 1.04).mul(oceanSpec));
    surfaceRgb = mix(surfaceRgb, horizonHazeCol, airmass.mul(dayLit).mul(0.56));

    let finalRgb = surfaceRgb.add(atmoRim).add(twilightRim);
    if (nightTex) {
      // Golden 8K city lights shine brightly on the dark side, softly dimmed by dense storms
      const nightCities = texture(nightTex, pUv)
        .rgb.mul(nightMask)
        .mul(float(1.0).sub(cloudShadow.mul(0.55)))
        .mul(1.18);
      finalRgb = finalRgb.add(nightCities);
    }
    if (uAtmoVeilCol && uAtmoVeilAmt) {
      finalRgb = mix(finalRgb, uAtmoVeilCol, clamp(uAtmoVeilAmt, 0.0, 1.0));
    }

    const mat = new THREE.MeshBasicNodeMaterial({ fog: false });
    mat.colorNode = clamp(finalRgb, vec3(0.0), vec3(1.20));
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshStandardMaterial({ map: mapTex, roughness: 0.72, metalness: 0.08 }),
      isTsl: false
    };
  }
}

function createTslImaxCloudMaterial({ cloudTex, detailTex, uSunDir, uVis, isEco = false }) {
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const L = normalize(uSunDir);

    let dens;
    let cloudRelief = float(0.0);

    if (isEco) {
      // ECO Fast Path: single texture read per pixel (cuts cloud shader bandwidth by 83%)
      const cSample = texture(cloudTex, pUv);
      dens = clamp(cSample.r.mul(cSample.a), 0.0, 1.0);
    } else {
      // HIGH & ULTRA: Native 8K 5-Tap Unsharp Mask + Sun-Stepped 3D Storm-Wall Relief
      const tx = float(1.0 / 8192.0);
      const ty = float(1.0 / 4096.0);
      const cSample = texture(cloudTex, pUv);
      const rawC = cSample.r.mul(cSample.a);
      const cN = texture(cloudTex, pUv.add(vec2(tx, float(0.0))));
      const cS = texture(cloudTex, pUv.sub(vec2(tx, float(0.0))));
      const cE = texture(cloudTex, pUv.add(vec2(float(0.0), ty)));
      const cW = texture(cloudTex, pUv.sub(vec2(float(0.0), ty)));
      const rawAvg = cN.r.mul(cN.a)
        .add(cS.r.mul(cS.a))
        .add(cE.r.mul(cE.a))
        .add(cW.r.mul(cW.a))
        .mul(0.25);

      // Sample slightly sunward to sculpt bright sunlit cloud crests & cool leeward self-shadows
      const cSun = texture(cloudTex, pUv.add(vec2(0.0008, -0.0004)));
      const cSunVal = cSun.r.mul(cSun.a);
      cloudRelief = clamp(rawC.sub(cSunVal).mul(3.4), -0.34, 0.42);

      const sharpCloud = clamp(rawC.add(rawC.sub(rawAvg).mul(0.95)), 0.0, 1.0);
      const micro = texture(detailTex, pUv.mul(58.0)).g;
      dens = clamp(sharpCloud.mul(float(0.90).add(micro.mul(0.24))), 0.0, 1.0);
    }

    const ndlRaw = dot(N, L);
    const ndl = max(float(0.0), ndlRaw);
    const dayLit = smoothstep(-0.14, 0.24, ndlRaw);

    // Warm sunset glow on high-altitude clouds crossing Earth's terminator
    const termArg = ndlRaw.sub(0.02).div(0.15);
    const termGlow = exp(termArg.mul(termArg).negate());

    const reliefFactor = clamp(float(0.84).add(cloudRelief.mul(0.48)), 0.56, 1.06);
    const sunlitCloud = mix(
      vec3(0.68, 0.78, 0.92),
      vec3(1.02, 1.02, 1.04),
      clamp(ndl.mul(0.55).add(0.45), 0.0, 1.0)
    ).mul(reliefFactor);
    const twilightCloud = vec3(1.06, 0.68, 0.40).mul(reliefFactor);
    const litCloud = mix(sunlitCloud, twilightCloud, termGlow.mul(0.64));

    // Night-side clouds stay deeply shadowed (never glow bright grey over dark cities)
    const cldCol = mix(vec3(0.010, 0.022, 0.048), litCloud, dayLit);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      fog: false
    });
    mat.colorNode = clamp(cldCol, vec3(0.0), vec3(1.12));
    mat.opacityNode = clamp(dens.mul(0.90).mul(uVis), 0.0, 0.92);
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshBasicMaterial({
        map: cloudTex,
        color: 0xf1f5f9,
        transparent: true,
        opacity: 0.65,
        depthWrite: false,
        fog: false
      }),
      isTsl: false
    };
  }
}

function buildImaxRayleighLimb(earthRadius, uSunDir, uVis, isMobile = false, isEco = false) {
  const grp = new THREE.Group();
  const segW = isEco ? 36 : isMobile ? 56 : 80;
  const segH = isEco ? 24 : isMobile ? 36 : 52;
  // Authentic 3-Tier Exponential ISS Cupola Atmosphere:
  //   1) Troposphere mist hugging surface (luminous pale-white cerulean)
  //   2) Stratosphere Rayleigh core (vivid ISS cobalt-cerulean band)
  //   3) Mesosphere/Exosphere outer edge (deep royal-indigo fading sharply into vacuum)
  const layers = isEco
    ? [{ scale: 1.016, isBack: true, powExp: 4.8, str: 0.92, col: [0.22, 0.62, 1.28], twilight: 0.45 }]
    : [
        { scale: 1.006, isBack: false, powExp: 5.8, str: 0.92, col: [0.58, 0.84, 1.22], twilight: 0.55 },
        { scale: 1.016, isBack: true, powExp: 4.8, str: 1.02, col: [0.16, 0.58, 1.38], twilight: 0.65 },
        { scale: 1.031, isBack: true, powExp: 6.4, str: 0.68, col: [0.06, 0.24, 0.96], twilight: 0.35 }
      ];

  for (let i = 0; i < layers.length; i++) {
    const l = layers[i];
    let mat;
    try {
      const N = normalize(normalWorld);
      const L = normalize(uSunDir);
      const V = normalize(cameraPosition.sub(positionWorld));
      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      const rim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(l.powExp));
      const ndlRaw = dot(N, L);
      const dayLit = smoothstep(-0.20, 0.28, ndlRaw);

      // Authentic golden-orange Rayleigh sunrise/sunset arc along Earth's limb terminator
      const termArg = ndlRaw.sub(0.01).div(0.22);
      const termGlow = exp(termArg.mul(termArg).negate());
      const baseLimb = vec3(l.col[0], l.col[1], l.col[2]);
      const sunsetLimb = vec3(1.12, 0.46, 0.14);
      const limbCol = mix(baseLimb, sunsetLimb, termGlow.mul(float(l.twilight)))
        .mul(float(0.04).add(dayLit.mul(1.06)));

      mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: l.isBack ? THREE.BackSide : THREE.FrontSide,
        fog: false
      });
      mat.colorNode = limbCol;
      mat.opacityNode = clamp(
        rim.mul(l.str).mul(float(0.05).add(dayLit.mul(0.95)).add(termGlow.mul(0.25))).mul(uVis),
        0.0,
        0.92
      );
    } catch (_) {
      mat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.14,
        blending: THREE.AdditiveBlending,
        side: l.isBack ? THREE.BackSide : THREE.FrontSide,
        depthWrite: false
      });
    }
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(earthRadius * l.scale, segW, segH), mat);
    mesh.renderOrder = 3;
    mesh.frustumCulled = false;
    grp.add(mesh);
  }

  return grp;
}

// ============================================================================
// 5. ASTROPHYSICAL SUN & 7-ELEMENT CAMERA LENS FLARE SYSTEM
// ============================================================================
function buildAstrophysicalSunSystem({ glowTex, flareTex }) {
  const group = new THREE.Group();
  const sunWorldPos = DATA_CENTER_POS.clone().addScaledVector(ORBITAL_EARTH_SUN_DIR, 680.0);

  const coreMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xfff8eb,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const coreSprite = new THREE.Sprite(coreMat);
  coreSprite.position.copy(sunWorldPos);
  coreSprite.scale.set(95.0, 95.0, 1.0);
  coreSprite.renderOrder = 4;
  group.add(coreSprite);

  const haloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const haloSprite = new THREE.Sprite(haloMat);
  haloSprite.position.copy(sunWorldPos);
  haloSprite.scale.set(220.0, 220.0, 1.0);
  haloSprite.renderOrder = 4;
  group.add(haloSprite);

  const streakMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const streakSprite = new THREE.Sprite(streakMat);
  streakSprite.position.copy(sunWorldPos);
  streakSprite.scale.set(360.0, 24.0, 1.0);
  streakSprite.renderOrder = 5;
  group.add(streakSprite);

  const camFwd = new THREE.Vector3();
  const toSun = new THREE.Vector3();
  let curGlare = 0.0;

  return {
    group,
    update({ t, camera, earthCenter, earthRadius, spaceVis }) {
      void t;
      void earthCenter;
      void earthRadius;
      const vis = clamp01(spaceVis);
      group.visible = vis > 0.01;
      if (!group.visible || !camera) {
        curGlare = 0.0;
        return;
      }

      camera.getWorldDirection(camFwd);
      toSun.subVectors(sunWorldPos, camera.position).normalize();
      const align = clamp01((camFwd.dot(toSun) - 0.65) / 0.35);
      curGlare = align * vis * 0.85;

      coreMat.opacity = vis * (0.88 + curGlare * 0.12);
      haloMat.opacity = vis * (0.32 + curGlare * 0.35);
      streakMat.opacity = vis * (0.38 + curGlare * 0.45);
    },
    getGlare: () => curGlare,
    dispose() {
      coreMat.dispose();
      haloMat.dispose();
      streakMat.dispose();
    }
  };
}

// ============================================================================
// 6. STAGE 3 HOLLYWOOD 360° VOLUMETRIC CLOUD-BREACH ASCENT TUNNEL
// ============================================================================
function buildHollywoodCloudBreachSystem({ cumulusTex, billowTex, glowTex, isMobile = false, isEco = false }) {
  const group = new THREE.Group();
  group.visible = false;

  const uTime = uniform(0.0);
  const uBreach = uniform(0.0);
  const uBeamEnergy = uniform(0.0);
  const uDeckVis = uniform(0.0);
  const uSpaceCool = uniform(0.0);

  const deckHeights = isEco ? [52.0, 64.0] : [46.0, 54.0, 62.0, 70.0];
  const decks = [];
  for (let i = 0; i < deckHeights.length; i++) {
    const yH = deckHeights[i];
    const frac = (yH - OPT_EMITTER_POS.y) / Math.max(1.0, GATEWAY_RX_PORT.y - OPT_EMITTER_POS.y);
    const cx = OPT_EMITTER_POS.x + (GATEWAY_RX_PORT.x - OPT_EMITTER_POS.x) * frac;
    const cz = OPT_EMITTER_POS.z + (GATEWAY_RX_PORT.z - OPT_EMITTER_POS.z) * frac;
    const seed = 1.5 + i * 2.1;

    let mat;
    let isTsl = false;
    try {
      const pUv = uv();
      const centered = pUv.sub(vec2(0.5, 0.5));
      const rDist = length(centered);

      const cA = texture(cumulusTex, pUv.mul(2.4).add(vec2(uTime.mul(0.015), float(seed))));
      const cB = texture(cumulusTex, pUv.mul(5.2).sub(vec2(uTime.mul(0.022), float(seed * 0.7))));
      const dens = clamp(cA.r.mul(0.64).add(cB.g.mul(0.36)), 0.0, 1.0);

      const rOrg = rDist.add(cB.g.sub(0.5).mul(0.028));
      const holeRad = float(0.020).add(uBreach.mul(0.115));
      const holeMask = smoothstep(holeRad, holeRad.add(0.085), rOrg);
      const outerMask = tslRevSmooth(0.34, 0.50, rDist);

      const rimDist = abs(rOrg.sub(holeRad.add(0.032)));
      const rimPileup = exp(rimDist.mul(rimDist).mul(-600.0)).mul(uBreach);

      const dayCloud = mix(vec3(0.46, 0.58, 0.74), vec3(0.95, 0.98, 1.0), dens);
      const twilightCloud = mix(vec3(0.06, 0.16, 0.34), vec3(0.28, 0.46, 0.72), dens);
      const cloudBase = mix(dayCloud, twilightCloud, uSpaceCool);
      const laserRim = vec3(0.24, 0.78, 1.48).mul(rimPileup.add(exp(max(float(0.0), rOrg.sub(holeRad)).mul(-18.0)))).mul(uBeamEnergy);

      mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false
      });
      mat.colorNode = clamp(cloudBase.add(laserRim), vec3(0.0), vec3(1.18));
      mat.opacityNode = clamp(
        smoothstep(0.16, 0.76, dens.add(rimPileup.mul(0.42)))
          .mul(holeMask)
          .mul(outerMask)
          .mul(0.76)
          .mul(uDeckVis),
        0.0,
        0.84
      );
      isTsl = true;
    } catch (_) {
      mat = new THREE.MeshBasicMaterial({
        color: 0xdce8f4,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    }

    const geo = new THREE.PlaneGeometry(180.0, 180.0);
    geo.rotateX(-Math.PI * 0.5);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(cx, yH, cz);
    mesh.renderOrder = 4;
    mesh.frustumCulled = false;
    group.add(mesh);
    decks.push({ mesh, geo, mat, isTsl });
  }

  const billowCount = isEco ? 6 : isMobile ? 10 : 16;
  const billows = [];
  for (let b = 0; b < billowCount; b++) {
    const ang = (b / billowCount) * Math.PI * 2.0 + hash2D(b, 2.3) * 0.4;
    const baseRad = 12.0 + hash2D(b, 5.1) * 14.0;
    const yH = 48.0 + hash2D(b, 7.9) * 20.0;
    const bMat = new THREE.SpriteMaterial({
      map: billowTex,
      color: 0xdbeafe,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(bMat);
    const sc = 18.0 + hash2D(b, 3.7) * 14.0;
    sp.scale.set(sc, sc, 1.0);
    sp.renderOrder = 4;
    group.add(sp);
    billows.push({ sp, mat: bMat, ang, baseRad, yH });
  }

  // Subtle vertically elongated cloud-scatter shimmer (replaces rigid torus ring & giant round orb)
  const glowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const glowSp = new THREE.Sprite(glowMat);
  glowSp.position.set(-5.4, 58.0, 120.7);
  glowSp.scale.set(7.5, 16.5, 1.0);
  glowSp.renderOrder = 5;
  group.add(glowSp);

  return {
    group,
    update({ t, cloudBreach = 0.0, uplinkPower = 0.0, deckVis = 0.0, spaceCool = 0.0 }) {
      const vis = clamp01(deckVis);
      group.visible = vis > 0.01;
      if (!group.visible) return;

      const br = clamp01(cloudBreach);
      const up = clamp01(uplinkPower);
      uTime.value = t;
      uBreach.value = br;
      uBeamEnergy.value = up;
      uDeckVis.value = vis;
      uSpaceCool.value = clamp01(spaceCool);

      for (let i = 0; i < decks.length; i++) {
        if (!decks[i].isTsl) decks[i].mat.opacity = vis * 0.36;
      }

      for (let b = 0; b < billows.length; b++) {
        const bl = billows[b];
        const rad = bl.baseRad + br * 10.5;
        bl.sp.position.set(
          -5.4 + Math.cos(bl.ang + t * 0.06) * rad,
          bl.yH,
          120.7 + Math.sin(bl.ang + t * 0.06) * rad
        );
        bl.mat.opacity = vis * 0.44;
      }

      glowMat.opacity = vis * up * 0.14;
    },
    dispose() {
      for (let i = 0; i < decks.length; i++) {
        decks[i].geo.dispose();
        decks[i].mat.dispose();
      }
      for (let b = 0; b < billows.length; b++) {
        billows[b].mat.dispose();
      }
      glowMat.dispose();
    }
  };
}

// ============================================================================
// 7. HARD SCI-FI ALTITUDE-MASKED HDR LASER ENGINE (UPLINK, OISL & RETURN)
// ============================================================================
function buildHighEnergyUplinkLaser({
  startPos,
  endPos,
  coreHex = 0xf4fbff,
  sheathHex = 0x38bdf8,
  coreRadius = 0.20,
  sheathRadius = 0.78,
  includeAirCone = false,
  planetCenter = new THREE.Vector3(0, -263, 118),
  planetRadius = 385.0,
  atmosphereHeight = 26.0,
  isVacuumLink = false,
  entryPoint = null,
  impactLightPos = null,
  impactLightScale = 1.0,
  impactLightDistance = 62.0,
  glowTex,
  flareTex,
  isMobile = false,
  isEco = false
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

  const cCore = new THREE.Color(coreHex);
  const cSheath = new THREE.Color(sheathHex);
  // Use uniform nodes instead of per-beam literal vec3 constants so all 4 OISL links
  // compile to the exact same WGSL shader graph and share GPU pipeline cache cleanly
  const uCoreHdr = uniform(new THREE.Vector3(cCore.r * 6.5, cCore.g * 8.4, cCore.b * 11.4));
  const uSheathHdr = uniform(new THREE.Vector3(cSheath.r * 2.2, cSheath.g * 2.8, cSheath.b * 4.4));
  const uPlanetCenter = uniform(planetCenter.clone());
  const uPlanetRadius = uniform(planetRadius);
  const uAtmoHeight = uniform(atmosphereHeight);
  const uIsVacuum = uniform(isVacuumLink ? 1.0 : 0.0);

  // 1. Core HDR Laser Shaft (Dual-Fresnel + Altitude Masking)
  let coreMat;
  let coreIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const coreFalloff = pow(max(float(0.0001), ndv), float(4.5));
    const haloFalloff = pow(max(float(0.0001), ndv), float(1.8));
    // Tight terminal fade (0.992->1.0) ensures laser physically seats inside TDRS receiver dish
    const endFade = smoothstep(0.0, 0.015, pUv.y).mul(tslRevSmooth(0.992, 1.0, pUv.y));

    const alt = max(float(0.0), length(positionWorld.sub(uPlanetCenter)).sub(uPlanetRadius));
    const atmoDensity = mix(
      float(1.0).sub(smoothstep(float(2.0), uAtmoHeight, alt)),
      float(0.22),
      uIsVacuum
    );
    const visWeight = mix(mix(float(0.32), float(1.0), atmoDensity), float(0.86), uIsVacuum);

    const pulse = sin(pUv.y.mul(48.0).sub(uTime.mul(36.0))).mul(0.14).add(0.86);
    const col = mix(uSheathHdr, uCoreHdr, coreFalloff)
      .mul(float(1.0).add(uSurge.mul(0.65)))
      .mul(pulse);

    coreMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false
    });
    coreMat.colorNode = col;
    coreMat.opacityNode = clamp(
      haloFalloff.mul(0.42).add(coreFalloff.mul(0.92)).mul(visWeight).mul(endFade).mul(uPower),
      0.0,
      0.98
    );
    coreIsTsl = true;
  } catch (_) {
    coreMat = new THREE.MeshBasicMaterial({
      color: coreHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
  }
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadius, coreRadius, totalLen, isEco ? 8 : 14, 1, true),
    coreMat
  );
  coreMesh.position.copy(midPt);
  coreMesh.quaternion.copy(beamQuat);
  coreMesh.renderOrder = 6;
  coreMesh.frustumCulled = false;
  group.add(coreMesh);

  // 2. Ionization Sheath (Restrained & Sleek in Vacuum OISL -> Bright Plasma in Atmosphere)
  let sheathMat;
  let sheathIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const soft = pow(max(float(0.0001), ndv), float(2.6));
    const endFade = smoothstep(0.0, 0.02, pUv.y).mul(tslRevSmooth(0.990, 1.0, pUv.y));
    const helix = sin(pUv.x.mul(12.5663).add(pUv.y.mul(38.0)).sub(uTime.mul(26.0)))
      .mul(0.5)
      .add(0.5);

    const alt = max(float(0.0), length(positionWorld.sub(uPlanetCenter)).sub(uPlanetRadius));
    const atmoDensity = mix(
      float(1.0).sub(smoothstep(float(2.0), uAtmoHeight, alt)),
      float(0.18),
      uIsVacuum
    );
    const sheathMask = mix(mix(float(0.16), float(0.85), atmoDensity), float(0.28), uIsVacuum);

    sheathMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    sheathMat.colorNode = uSheathHdr
      .mul(float(0.72).add(helix.mul(0.58)))
      .mul(float(1.0).add(uSurge.mul(0.60)));
    sheathMat.opacityNode = clamp(
      soft.mul(float(0.22).add(helix.mul(0.36))).mul(sheathMask).mul(endFade).mul(uPower),
      0.0,
      0.62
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
    new THREE.CylinderGeometry(sheathRadius, sheathRadius, totalLen, isEco ? 8 : 14, 1, true),
    sheathMat
  );
  sheathMesh.position.copy(midPt);
  sheathMesh.quaternion.copy(beamQuat);
  sheathMesh.renderOrder = 6;
  sheathMesh.frustumCulled = false;
  group.add(sheathMesh);

  // 3. Optional Lower-Atmosphere Rayleigh Air Cone (TSL Dual-Fade -> ZERO hard cylinder edge!)
  let airConeMesh = null;
  let airConeMat = null;
  let airConeIsTsl = false;
  if (includeAirCone) {
    const airLen = totalLen * 0.54;
    const airMid = new THREE.Vector3().lerpVectors(startPos, endPos, 0.27);
    try {
      const pUv = uv();
      const N = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));
      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      const radialSoft = pow(max(float(0.0001), ndv), float(3.2));
      const axialFade = smoothstep(0.0, 0.14, pUv.y).mul(tslRevSmooth(0.35, 1.0, pUv.y));
      const airPulse = sin(pUv.y.mul(18.0).sub(uTime.mul(14.0))).mul(0.12).add(0.88);

      airConeMat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      airConeMat.colorNode = uSheathHdr
        .mul(0.45)
        .mul(airPulse)
        .mul(float(1.0).add(uSurge.mul(0.45)));
      airConeMat.opacityNode = clamp(
        radialSoft.mul(axialFade).mul(uPower).mul(float(0.24).add(uSurge.mul(0.18))),
        0.0,
        0.38
      );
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
    airConeMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(2.4, 0.48, airLen, isEco ? 10 : 16, 1, true),
      airConeMat
    );
    airConeMesh.position.copy(airMid);
    airConeMesh.quaternion.copy(beamQuat);
    airConeMesh.renderOrder = 5;
    group.add(airConeMesh);
  }

  // 4. Blinding Optical Aperture Flares at Start & End Ports
  const startFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const startFlare = new THREE.Sprite(startFlareMat);
  startFlare.position.copy(startPos);
  startFlare.scale.set(isVacuumLink ? 5.2 : 10.5, isVacuumLink ? 0.72 : 1.35, 1.0);
  startFlare.renderOrder = 7;
  group.add(startFlare);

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
  // Crisp compact optical receiver glint directly on the satellite aperture (no floating wide bar)
  endFlare.scale.set(isVacuumLink ? 4.4 : 5.0, isVacuumLink ? 0.56 : 0.68, 1.0);
  endFlare.renderOrder = 7;
  group.add(endFlare);

  // 5. Optional Atmospheric Entry Glow (Sleek elongated plasma scatter along shaft — no giant orb)
  let entrySp = null;
  let entryMat = null;
  if (entryPoint) {
    entryMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    entrySp = new THREE.Sprite(entryMat);
    entrySp.position.copy(entryPoint);
    entrySp.scale.set(3.4, 10.5, 1.0);
    entrySp.renderOrder = 7;
    group.add(entrySp);
  }

  // 6. Photonic Pulse Packets racing along the beam
  const pktCount = isEco || isMobile ? 2 : 4;
  const packets = [];
  for (let i = 0; i < pktCount; i++) {
    const pMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xf0f9ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(pMat);
    sp.scale.setScalar(isVacuumLink ? 0.95 : 1.35);
    sp.renderOrder = 7;
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / pktCount });
  }
  // 7. Permanent visible=true Dynamic Impact Light (ECO skips PointLight shading via ecoOptional)
  let impactLight = null;
  if (impactLightPos) {
    impactLight = new THREE.PointLight(0x93c5fd, 0.0, impactLightDistance, 1.7);
    impactLight.position.copy(impactLightPos);
    impactLight.userData.ecoOptional = true;
    impactLight.visible = !isEco;
  }

  // Pre-allocated scratch vector for zero-GC live beam extension (startPos -> endPos)
  const curMidScratch = new THREE.Vector3();

  return {
    group,
    impactLight,
    update(t, powVal, surgeVal = 0.0, extend01 = 1.0) {
      const p = clamp01(powVal);
      const s = clamp01(surgeVal);
      const ext = clamp01(extend01);
      const active = p > 0.008 && ext > 0.005;
      group.visible = active;
      group.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) {
        if (impactLight) impactLight.intensity = 0.0;
        return;
      }

      uTime.value = t;
      uPower.value = p;
      uSurge.value = s;

      // Physically shoot the beam outward from startPos toward endPos as ext goes 0 -> 1
      if (ext < 0.999) {
        curMidScratch.copy(startPos).addScaledVector(dirVec, 0.5 * ext);
        coreMesh.position.copy(curMidScratch);
        coreMesh.scale.set(1.0, Math.max(0.001, ext), 1.0);
        sheathMesh.position.copy(curMidScratch);
        sheathMesh.scale.set(1.0, Math.max(0.001, ext), 1.0);
      } else {
        coreMesh.position.copy(midPt);
        coreMesh.scale.set(1.0, 1.0, 1.0);
        sheathMesh.position.copy(midPt);
        sheathMesh.scale.set(1.0, 1.0, 1.0);
      }

      const flicker = 0.88 + 0.12 * Math.sin(t * 44.0);
      if (!coreIsTsl) coreMat.opacity = p * 0.92 * flicker;
      if (!sheathIsTsl) sheathMat.opacity = p * 0.34 * flicker;
      if (airConeMat && !airConeIsTsl) airConeMat.opacity = p * (0.10 + s * 0.14) * flicker;

      // Receiver aperture flare ignites ONLY once the shooting laser tip hits endPos!
      const endHit = smoother01((ext - 0.88) / 0.12);
      startFlareMat.opacity = p * (0.72 + s * 0.24) * flicker;
      endFlareMat.opacity = p * endHit * (0.58 + s * 0.22) * flicker;
      if (entryMat) entryMat.opacity = p * endHit * (0.14 + s * 0.16) * flicker;

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        // Disable sci-fi "floating energy balls" on optical laser links: real 1,550 nm
        // coherent light travels at c (299,792 km/s) as a continuous precision beam!
        pk.sp.visible = false;
        pk.mat.opacity = 0.0;
      }

      if (impactLight && impactLight.visible) {
        impactLight.intensity = p * endHit * (4.0 + s * 18.0) * impactLightScale * flicker;
      }
    }
  };
}

// ============================================================================
// 8. ALPINE SNOW MATERIALS, SEAMLESS SNOW SKIRTS & GROUND STATION BUILDERS
// ============================================================================
function createSharedSnowMaterials(alpineSnowTex) {
  const snowDriftMat = new THREE.MeshStandardMaterial({
    map: alpineSnowTex,
    color: 0xeaf2fb,
    emissive: 0x243b55,
    emissiveIntensity: 0.28,
    roughness: 0.88,
    metalness: 0.02
  });

  let snowSkirtMat;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const L = normalize(vec3(UNIFIED_SUN_DIR.x, UNIFIED_SUN_DIR.y, UNIFIED_SUN_DIR.z));
    const ndl = max(float(0.0), dot(N, L));
    const wrapDiff = clamp(dot(N, L).mul(0.65).add(0.35), 0.0, 1.0);
    const sunCol = vec3(1.06, 1.01, 0.94).mul(ndl.mul(0.86));
    const skyAmb = mix(vec3(0.32, 0.45, 0.66), vec3(0.62, 0.75, 0.90), wrapDiff).mul(0.64);
    const snowTexCol = texture(alpineSnowTex, pUv.mul(vec2(6.0, 2.5))).rgb;
    const litSnow = snowTexCol.mul(sunCol.add(skyAmb));
    const outerFade = tslRevSmooth(0.22, 0.98, pUv.y);

    snowSkirtMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      fog: false
    });
    snowSkirtMat.colorNode = clamp(litSnow, vec3(0.0), vec3(1.04));
    snowSkirtMat.opacityNode = clamp(outerFade.mul(0.95), 0.0, 0.96);
  } catch (_) {
    snowSkirtMat = new THREE.MeshStandardMaterial({
      map: alpineSnowTex,
      color: 0xeaf2fb,
      roughness: 0.90,
      metalness: 0.01,
      transparent: true,
      opacity: 0.90
    });
  }

  return {
    snowDriftMat,
    snowSkirtMat,
    dispose() {
      snowDriftMat.dispose();
      snowSkirtMat.dispose();
    }
  };
}

/**
 * Continuous concave windblown snowbank apron hugging a building perimeter
 * and sloping smoothly down to ground level (eliminates discrete round snowballs).
 */
function createSeamlessSnowSkirt({
  innerRx,
  innerRz,
  outerRx,
  outerRz,
  maxHeight = 0.95,
  seed = 1.0,
  mat,
  radialSegs = 40,
  ringSegs = 6,
  yOffset = 0.02
}) {
  const cols = radialSegs + 1;
  const rows = ringSegs + 1;
  const positions = new Float32Array(cols * rows * 3);
  const uvs = new Float32Array(cols * rows * 2);
  const indices = [];

  for (let r = 0; r <= ringSegs; r++) {
    const v = r / ringSegs;
    for (let c = 0; c <= radialSegs; c++) {
      const u = c / radialSegs;
      const ang = u * Math.PI * 2.0;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);

      const driftWave = fbm2D(ca * 1.45 + seed * 2.3, sa * 1.45 - seed * 1.9, 3);
      const outerStretch = 0.86 + driftWave * 0.34;
      const rx = innerRx + (outerRx * outerStretch - innerRx) * v;
      const rz = innerRz + (outerRz * outerStretch - innerRz) * v;

      const localH = maxHeight * (0.58 + driftWave * 0.68);
      const concave = Math.pow(1.0 - v, 2.25);
      const ripple = Math.sin(ang * 3.0 + seed) * 0.04 * (1.0 - v);
      const y = yOffset + concave * localH + ripple;

      const idx = r * cols + c;
      positions[idx * 3] = ca * rx;
      positions[idx * 3 + 1] = y;
      positions[idx * 3 + 2] = sa * rz;
      uvs[idx * 2] = u;
      uvs[idx * 2 + 1] = v;
    }
  }

  for (let r = 0; r < ringSegs; r++) {
    for (let c = 0; c < radialSegs; c++) {
      const a = r * cols + c;
      const b = (r + 1) * cols + c;
      const d = (r + 1) * cols + (c + 1);
      const e = r * cols + (c + 1);
      indices.push(a, b, e, b, d, e);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 2;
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
 *   • Blankets upward-facing roofs, ledges, dome crowns & windward faces
 *     while letting vertical walls, warm facades & windows peek through
 *   • Preserves glass, glowing telemetry strips, mirrors & telescope optics
 */
function applyAlpineSnowToObject(
  rootObj,
  {
    snowAmount = 0.08,
    snowBaseY = 14.42,
    baseDriftHeight = 2.15,
    baseSnowStrength = 0.92,
    snowEmissiveScale = 0.45,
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

        const wA = sin(pw.x.mul(0.82).add(pw.z.mul(0.64))).mul(0.5).add(0.5);
        const wB = cos(pw.x.mul(2.10).sub(pw.z.mul(1.75)).add(pw.y.mul(1.35)))
          .mul(0.5)
          .add(0.5);
        const wC = sin(pw.y.mul(3.25).add(pw.x.mul(2.90))).mul(0.5).add(0.5);
        const driftN = wA.mul(0.46).add(wB.mul(0.34)).add(wC.mul(0.20));

        const windBias = max(float(0.0), dot(N, normalize(vec3(0.42, 0.0, 0.28)))).mul(0.16);
        const topMetric = N.y.add(windBias).add(driftN.sub(0.42).mul(0.26));
        const e0 = Math.max(0.04, 0.36 - snowAmount);
        const e1 = Math.max(e0 + 0.16, 0.64 - snowAmount);
        const topSnow = smoothstep(float(e0), float(e1), topMetric);

        const driftTop = float(snowBaseY + baseDriftHeight).add(
          driftN.mul(baseSnowStrength > 0.01 ? 0.85 : 0.08)
        );
        const baseSnow =
          baseSnowStrength > 0.01
            ? tslRevSmooth(float(snowBaseY - 0.12), driftTop, pw.y).mul(float(baseSnowStrength))
            : float(0.0);

        const rimeFace = max(float(0.0), dot(N, normalize(vec3(0.58, 0.12, 0.42))));
        const frostRime = smoothstep(
          float(0.46),
          float(0.90),
          driftN.mul(0.60).add(rimeFace.mul(0.50))
        ).mul(0.24);

        const snowMask = clamp(
          max(topSnow, baseSnow).add(frostRime).mul(float(intensity)),
          0.0,
          0.98
        );

        const snowCol = mix(
          vec3(0.76, 0.84, 0.94),
          vec3(0.95, 0.97, 1.00),
          clamp(wA.mul(0.55).add(wB.mul(0.45)), 0.0, 1.0)
        );

        const col = origMat.color || new THREE.Color(0xffffff);
        const colVec = vec3(col.r, col.g, col.b);
        const baseRgb = origMat.map ? texture(origMat.map).rgb.mul(colVec) : colVec;
        nodeMat.colorNode = mix(baseRgb, snowCol, snowMask);

        const emCol = origMat.emissive || new THREE.Color(0x000000);
        const emInt = typeof origMat.emissiveIntensity === 'number' ? origMat.emissiveIntensity : 0.0;
        const baseEmissive = origMat.emissiveMap
          ? texture(origMat.emissiveMap).rgb.mul(vec3(emCol.r, emCol.g, emCol.b)).mul(float(emInt))
          : vec3(emCol.r * emInt, emCol.g * emInt, emCol.b * emInt);
        // Keep snow shadow response natural instead of over-glowing in shaded crevices
        const emScale = Math.max(0.0, Number(snowEmissiveScale));
        nodeMat.emissiveNode = baseEmissive.add(
          vec3(0.14 * emScale, 0.19 * emScale, 0.26 * emScale).mul(snowMask)
        );

        const rScalar = typeof origMat.roughness === 'number' ? origMat.roughness : 0.68;
        const baseRough = origMat.roughnessMap
          ? texture(origMat.roughnessMap).g.mul(float(rScalar))
          : float(rScalar);
        nodeMat.roughnessNode = mix(baseRough, float(0.86), snowMask);

        const mScalar = typeof origMat.metalness === 'number' ? origMat.metalness : 0.1;
        const baseMetal = origMat.metalnessMap
          ? texture(origMat.metalnessMap).b.mul(float(mScalar))
          : float(mScalar);
        nodeMat.metalnessNode = mix(baseMetal, float(0.01), snowMask);

        convertedMats.set(origMat, nodeMat);
        return nodeMat;
      } catch (_) {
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

function buildGlbBuildingSnowCap(wrapper, clone, snowSkirtMat, localGroundY = 0.14) {
  const snowGrp = new THREE.Group();
  snowGrp.userData.noSnow = true;

  wrapper.updateMatrixWorld(true);
  const fullBox = new THREE.Box3().setFromObject(clone);
  const fullSize = new THREE.Vector3();
  const fullCenter = new THREE.Vector3();
  fullBox.getSize(fullSize);
  fullBox.getCenter(fullCenter);

  const halfW = Math.max(3.8, fullSize.x * 0.48);
  const halfD = Math.max(3.4, fullSize.z * 0.48);

  const baseSkirt = createSeamlessSnowSkirt({
    innerRx: halfW * 0.74,
    innerRz: halfD * 0.74,
    outerRx: halfW * 1.56,
    outerRz: halfD * 1.56,
    maxHeight: 1.02,
    seed: 11.4,
    mat: snowSkirtMat,
    yOffset: localGroundY + 0.02
  });
  baseSkirt.position.set(fullCenter.x, 0.0, fullCenter.z);
  snowGrp.add(baseSkirt);

  return snowGrp;
}

function buildOgsSnowDrifts(snowSkirtMat) {
  const grp = new THREE.Group();
  grp.userData.noSnow = true;
  const skirt = createSeamlessSnowSkirt({
    innerRx: 4.55,
    innerRz: 4.55,
    outerRx: 9.10,
    outerRz: 9.10,
    maxHeight: 1.05,
    seed: 21.3,
    mat: snowSkirtMat,
    yOffset: 0.02
  });
  grp.add(skirt);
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

function buildFallbackStationBuilding(snowMat, snowSkirtMat) {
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
    const roofCap = createSnowSlabBlanket(9.1, 0.56, 7.5, 7.1, snowMat);
    roofCap.position.set(0, 7.52, 0);
    grp.add(roofCap);

    const skirt = createSeamlessSnowSkirt({
      innerRx: 4.1,
      innerRz: 3.4,
      outerRx: 7.8,
      outerRz: 6.9,
      maxHeight: 0.88,
      seed: 31.2,
      mat: snowSkirtMat || snowMat,
      yOffset: 0.29
    });
    grp.add(skirt);

    applyAlpineSnowToObject(grp, {
      snowAmount: 0.18,
      snowBaseY: 14.42,
      baseDriftHeight: 1.85
    });
  }

  return grp;
}

function buildStationWalkwayToOgs(snowMat, snowSkirtMat, isEco = false) {
  const grp = new THREE.Group();

  // Bright pearl-white insulated architectural cladding harmonized with the OGS dome
  const claddingMat = new THREE.MeshStandardMaterial({
    color: 0xeaf0f6,
    roughness: 0.42,
    metalness: 0.16,
    envMapIntensity: 1.08
  });
  // Light anodized silver-grey aluminum frames, mullions & structural piers
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x9fb0c4,
    roughness: 0.36,
    metalness: 0.48,
    envMapIntensity: 1.15
  });
  // Recessed alpine double-glazed window band (named with 'glass' so snow skips it cleanly)
  const windowGlassMat = new THREE.MeshStandardMaterial({
    name: 'walkway_alpine_glass',
    color: 0x203a58,
    emissive: 0x3b6e9e,
    emissiveIntensity: 0.24,
    roughness: 0.12,
    metalness: 0.68,
    envMapIntensity: 1.35
  });
  const soffitTrimMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.50,
    metalness: 0.24,
    envMapIntensity: 1.05
  });

  const startPt = new THREE.Vector3(STATION_BUILDING_POS.x, 16.55, STATION_BUILDING_POS.z);
  const endPt = new THREE.Vector3(OGS_DOME_POS.x, 16.55, OGS_DOME_POS.z);
  const dirVec = new THREE.Vector3().subVectors(endPt, startPt);
  const fullDist = dirVec.length();
  const normDir = dirVec.clone().normalize();
  const spanLen = Math.max(2.6, fullDist - 7.0);
  const midPt = new THREE.Vector3()
    .copy(startPt)
    .addScaledVector(normDir, 3.5 + spanLen * 0.5);

  // Local-aligned skybridge assembly (+Z runs cleanly from Control Building -> OGS Dome)
  const bridgeRig = new THREE.Group();
  bridgeRig.position.copy(midPt);
  bridgeRig.lookAt(endPt);
  grp.add(bridgeRig);

  // 1. White insulated lower knee-wall & floor deck
  const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.72, spanLen), claddingMat);
  lowerWall.position.set(0, -0.56, 0);
  bridgeRig.add(lowerWall);

  // 2. Structural light-grey underside beam soffit
  const soffitBeam = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.18, spanLen * 0.98), soffitTrimMat);
  soffitBeam.position.set(0, -0.98, 0);
  bridgeRig.add(soffitBeam);

  // 3. Recessed architectural glass window gallery spanning both flanks
  const windowBand = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.80, spanLen - 0.14),
    windowGlassMat
  );
  windowBand.position.set(0, 0.20, 0);
  windowBand.userData.noSnow = true;
  bridgeRig.add(windowBand);

  // 4. White insulated upper roof fascia & subtle cornice overhang
  const upperFascia = new THREE.Mesh(new THREE.BoxGeometry(1.74, 0.34, spanLen), claddingMat);
  upperFascia.position.set(0, 0.77, 0);
  bridgeRig.add(upperFascia);

  // 5. Crisp silver-grey horizontal window sills (top & bottom of glass ribbon)
  const lowerSill = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.075, spanLen), frameMat);
  lowerSill.position.set(0, -0.20, 0);
  bridgeRig.add(lowerSill);

  const upperSill = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.075, spanLen), frameMat);
  upperSill.position.set(0, 0.60, 0);
  bridgeRig.add(upperSill);

  // 6. Vertical structural mullions framing the glass bays (matches OGS vertical panel rhythm)
  const bayCount = Math.max(4, Math.round(spanLen / 1.35));
  const mullionGeo = new THREE.BoxGeometry(1.72, 1.88, 0.10);
  for (let i = 0; i <= bayCount; i++) {
    const frac = i / bayCount;
    const zPos = (frac - 0.5) * (spanLen - 0.18);
    const mullion = new THREE.Mesh(mullionGeo, frameMat);
    mullion.position.set(0, 0.0, zPos);
    bridgeRig.add(mullion);
  }

  // 7. Light-grey paired support piers anchored cleanly into snow collars
  [0.34, 0.66].forEach((f, idx) => {
    const pierPos = new THREE.Vector3().lerpVectors(startPt, endPt, f);
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.25, 2.25, 10), frameMat);
    pier.position.set(pierPos.x, 15.15, pierPos.z);
    grp.add(pier);

    if (snowSkirtMat || snowMat) {
      const pierSkirt = createSeamlessSnowSkirt({
        innerRx: 0.20,
        innerRz: 0.20,
        outerRx: 1.45,
        outerRz: 1.45,
        maxHeight: 0.34,
        seed: 42.0 + idx * 3.1,
        mat: snowSkirtMat || snowMat,
        radialSegs: 16,
        ringSegs: 4,
        yOffset: 14.44
      });
      pierSkirt.position.set(pierPos.x, 0.0, pierPos.z);
      grp.add(pierSkirt);
    }
  });

  if (snowMat) {
    const walkwaySnowCap = createSnowSlabBlanket(1.88, 0.34, spanLen * 0.98, 3.4, snowMat);
    walkwaySnowCap.position.set(0, 1.02, 0);
    bridgeRig.add(walkwaySnowCap);

    if (!isEco) {
      applyAlpineSnowToObject(grp, {
        snowAmount: 0.12,
        snowBaseY: 14.42,
        baseDriftHeight: 0.72,
        baseSnowStrength: 0.36,
        snowEmissiveScale: 0.20
      });
    }
  }

  return grp;
}

function buildSatelliteDishSnowSkirt(snowSkirtMat) {
  const grp = new THREE.Group();
  grp.userData.noSnow = true;
  const skirt = createSeamlessSnowSkirt({
    innerRx: 2.35,
    innerRz: 2.35,
    outerRx: 5.80,
    outerRz: 5.80,
    maxHeight: 0.18,
    seed: 52.4,
    mat: snowSkirtMat,
    yOffset: 0.64
  });
  grp.add(skirt);
  return grp;
}

/**
 * Builds physically aligned soft glacial-blue cast shadows & contact AO directly
 * opposite UNIFIED_SUN_DIR (+0.76, +0.27, -0.34 -> shadow falls toward -X, +Z)
 * grounding OGS Dome, Control Building, Walkway, Satellite Piers & User Hub
 * onto the alpine snow terrace with ZERO ShadowMap GPU overhead on mobile!
 */
function buildGroundStationSnowShadows(shadowTex) {
  const grp = new THREE.Group();
  grp.userData.noSnow = true;

  // Horizontal unit vector opposite UNIFIED_SUN_DIR on XZ plane
  const sunXZLen = Math.hypot(UNIFIED_SUN_DIR.x, UNIFIED_SUN_DIR.z) || 1.0;
  const shDirX = -UNIFIED_SUN_DIR.x / sunXZLen; // ~ -0.913 (toward left)
  const shDirZ = -UNIFIED_SUN_DIR.z / sunXZLen; // ~ +0.408 (toward front)
  const shRotY = Math.atan2(-shDirZ, shDirX);

  const unitPlaneGeo = new THREE.PlaneGeometry(1.0, 1.0);
  unitPlaneGeo.rotateX(-Math.PI * 0.5);

  // ACESFilmic-calibrated deep glacial-cobalt alpine shadow palette (clearly legible on bright snow)
  const addShadowPatch = ({
    x,
    y = 14.475,
    z,
    len,
    wid,
    offsetDist = 0.0,
    opacity = 0.48,
    colorHex = 0x183154,
    rotY = shRotY
  }) => {
    const mat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      color: colorHex,
      transparent: true,
      opacity,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
      fog: false
    });
    const m = new THREE.Mesh(unitPlaneGeo, mat);
    m.position.set(x + shDirX * offsetDist, y, z + shDirZ * offsetDist);
    m.rotation.y = rotY;
    m.scale.set(len, 1.0, wid);
    m.renderOrder = 3;
    m.userData.noSnow = true;
    grp.add(m);
  };

  // 1. OGS Observatory Dome — Contact AO ring + long soft directional cast shadow
  addShadowPatch({
    x: OGS_DOME_POS.x,
    z: OGS_DOME_POS.z,
    len: 12.6,
    wid: 12.6,
    offsetDist: 0.4,
    opacity: 0.52,
    colorHex: 0x152b4a
  });
  addShadowPatch({
    x: OGS_DOME_POS.x,
    z: OGS_DOME_POS.z,
    len: 21.5,
    wid: 12.2,
    offsetDist: 6.2,
    opacity: 0.36,
    colorHex: 0x203c63
  });

  // 2. Operations Control Building (futuristic_building.glb) — Contact AO + cast shadow
  addShadowPatch({
    x: STATION_BUILDING_POS.x,
    z: STATION_BUILDING_POS.z,
    len: 14.8,
    wid: 13.4,
    offsetDist: 0.5,
    opacity: 0.54,
    colorHex: 0x142845
  });
  addShadowPatch({
    x: STATION_BUILDING_POS.x,
    z: STATION_BUILDING_POS.z,
    len: 24.0,
    wid: 13.6,
    offsetDist: 7.4,
    opacity: 0.36,
    colorHex: 0x203c63
  });

  // 3. Elevated Connecting Walkway Corridor — Soft ground strip shadow underneath
  const walkMidX = (STATION_BUILDING_POS.x + OGS_DOME_POS.x) * 0.5;
  const walkMidZ = (STATION_BUILDING_POS.z + OGS_DOME_POS.z) * 0.5;
  const walkAngle = Math.atan2(
    -(OGS_DOME_POS.z - STATION_BUILDING_POS.z),
    OGS_DOME_POS.x - STATION_BUILDING_POS.x
  );
  addShadowPatch({
    x: walkMidX,
    z: walkMidZ,
    len: 8.6,
    wid: 3.4,
    offsetDist: 1.4,
    opacity: 0.42,
    colorHex: 0x183052,
    rotY: walkAngle
  });

  // 4. Ground Satellite Dish (satellite.glb) — Deep Under-Platform Shade + 4 Pier Footprints + Ladder + Dish Cast Shadow
  addShadowPatch({
    x: AO_PAT_LAB_POS.x,
    z: AO_PAT_LAB_POS.z,
    len: 8.2,
    wid: 8.2,
    offsetDist: 0.65,
    opacity: 0.58,
    colorHex: 0x112440
  });
  // Tight contact AO pools directly around the 4 concrete pier footprints
  const pierOffsets = [
    [-1.48, -1.32],
    [1.48, -1.32],
    [-1.48, 1.32],
    [1.48, 1.32]
  ];
  for (let i = 0; i < pierOffsets.length; i++) {
    addShadowPatch({
      x: AO_PAT_LAB_POS.x + pierOffsets[i][0],
      z: AO_PAT_LAB_POS.z + pierOffsets[i][1],
      len: 2.55,
      wid: 2.55,
      offsetDist: 0.34,
      opacity: 0.62,
      colorHex: 0x0d1d36
    });
  }
  // Dedicated contact AO pool anchoring the steel access ladder & side railings to the snow
  addShadowPatch({
    x: AO_PAT_LAB_POS.x - 2.35,
    z: AO_PAT_LAB_POS.z + 1.45,
    len: 2.40,
    wid: 2.00,
    offsetDist: 0.38,
    opacity: 0.54,
    colorHex: 0x122644
  });
  // Directional cast shadow of the circular catwalk & giant parabolic dish on the snow
  addShadowPatch({
    x: AO_PAT_LAB_POS.x,
    z: AO_PAT_LAB_POS.z,
    len: 18.2,
    wid: 11.0,
    offsetDist: 5.9,
    opacity: 0.40,
    colorHex: 0x1e395e
  });

  // 5. Lower User Hub Dome — Contact AO + cast shadow
  addShadowPatch({
    x: USER_HUB_POS.x,
    y: USER_HUB_POS.y + 0.055,
    z: USER_HUB_POS.z,
    len: 8.6,
    wid: 8.6,
    offsetDist: 0.4,
    opacity: 0.50,
    colorHex: 0x152b4a
  });
  addShadowPatch({
    x: USER_HUB_POS.x,
    y: USER_HUB_POS.y + 0.055,
    z: USER_HUB_POS.z,
    len: 13.8,
    wid: 8.2,
    offsetDist: 4.2,
    opacity: 0.34,
    colorHex: 0x203c63
  });

  return grp;
}

function buildFallbackSatelliteDish(snowMat, snowSkirtMat) {
  const grp = new THREE.Group();
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.76,
    metalness: 0.18
  });
  const dishMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.44,
    metalness: 0.36,
    side: THREE.DoubleSide
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.42,
    metalness: 0.76
  });

  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.0, 3.6, 16), concreteMat);
  ped.position.y = 1.8;
  grp.add(ped);

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 0.32, 20), darkMetalMat);
  deck.position.y = 3.75;
  grp.add(deck);

  const dishPivot = new THREE.Group();
  dishPivot.position.set(0, 6.2, 0);
  dishPivot.rotation.set(-0.55, -0.42, 0);

  const dishGeo = new THREE.SphereGeometry(3.8, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.38);
  const dish = new THREE.Mesh(dishGeo, dishMat);
  dish.rotation.x = Math.PI;
  dish.position.y = 2.6;
  dishPivot.add(dish);

  const feedHorn = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.75, 12), darkMetalMat);
  feedHorn.position.y = 0.65;
  dishPivot.add(feedHorn);

  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2.0;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.55, 8), darkMetalMat);
    strut.position.set(Math.cos(a) * 1.15, 0.15, Math.sin(a) * 1.15);
    strut.lookAt(0, 0.65, 0);
    strut.rotateX(Math.PI * 0.5);
    dishPivot.add(strut);
  }

  grp.add(dishPivot);

  if (snowMat) {
    applyAlpineSnowToObject(grp, {
      snowAmount: 0.14,
      snowBaseY: 14.42,
      baseDriftHeight: 1.55
    });
  }

  void snowSkirtMat;
  return grp;
}

function buildUserHubAndFiberBackbone(glowTex, snowMat, snowSkirtMat) {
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

    const hubSkirt = createSeamlessSnowSkirt({
      innerRx: 3.15,
      innerRz: 3.15,
      outerRx: 6.40,
      outerRz: 6.40,
      maxHeight: 0.86,
      seed: 70.6,
      mat: snowSkirtMat || snowMat,
      yOffset: USER_HUB_POS.y - 0.02
    });
    hubSkirt.position.set(USER_HUB_POS.x, 0.0, USER_HUB_POS.z);
    grp.add(hubSkirt);

    applyAlpineSnowToObject(grp, {
      snowAmount: 0.18,
      snowBaseY: 5.42,
      baseDriftHeight: 1.5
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

// ============================================================================
// 9. SPACECRAFT FLEET & HERO EVA ASTRONAUT SPACEWALK BUILDERS
// ============================================================================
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

  addBoomAndPod(DATA_CENTER_POS, DATA_CENTER_RX_PORT, lensCyan, 0.20);
  addBoomAndPod(DATA_CENTER_RX_PORT, DATA_CENTER_TURRET, lensCyan, 0.22);
  addBoomAndPod(DATA_CENTER_POS, DATA_CENTER_DORSAL_PORT, lensIce, 0.18);
  addBoomAndPod(DATA_CENTER_POS, DATA_CENTER_PORT_RELAY1, lensCyan, 0.18);

  return grp;
}

/**
 * NASA ISS / Lunar Gateway Navigation & Rendezvous Beacons mounted strictly
 * on Space Data Center (`dataCenterMount` local space):
 *   • Port Red + Starboard Green pinpoint LEDs (steady slow breath)
 *   • Docking Aft + Dorsal Truss White Rendezvous Strobes (crisp slow double-blink)
 *   • Soft Amber EVA Airlock indicator on the astronaut-facing module flank
 * Zero per-frame GC allocations & zero GPU overhead (preserves locked 60 FPS).
 */
function buildDataCenterNavBeacons(glowTex) {
  const group = new THREE.Group();
  const diodeGeo = new THREE.SphereGeometry(0.08, 8, 6);

  const specs = [
    {
      name: 'portRed',
      pos: [-5.60, 1.35, 2.15],
      color: 0xff3b30,
      kind: 'nav',
      haloScale: 0.78,
      period: 2.8,
      phase: 0.0
    },
    {
      name: 'starboardGreen',
      pos: [6.35, -2.55, 1.85],
      color: 0x22c55e,
      kind: 'nav',
      haloScale: 0.78,
      period: 2.8,
      phase: 1.4
    },
    {
      name: 'dockingWhiteStrobe',
      pos: [2.65, -9.15, 1.75],
      color: 0xf8fafc,
      kind: 'strobe',
      haloScale: 1.18,
      period: 2.4,
      phase: 0.25
    },
    {
      // Seated directly onto the upper metallic cylindrical hull below the red ROSA solar array yoke
      name: 'dorsalWhiteStrobe',
      pos: [0.85, 4.35, -1.55],
      color: 0xe0f2fe,
      kind: 'strobe',
      haloScale: 1.05,
      period: 2.4,
      phase: 1.45
    },
    {
      name: 'evaAirlockAmber',
      pos: [-3.85, -0.85, 2.55],
      color: 0xfbbf24,
      kind: 'nav',
      haloScale: 0.62,
      period: 3.4,
      phase: 0.75
    }
  ];

  const beacons = specs.map((spec) => {
    const diodeMat = new THREE.MeshBasicMaterial({
      color: spec.color,
      transparent: true,
      opacity: 0.0,
      fog: false
    });
    const diode = new THREE.Mesh(diodeGeo, diodeMat);
    diode.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    diode.renderOrder = 6;
    group.add(diode);

    const haloMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: spec.color,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const halo = new THREE.Sprite(haloMat);
    halo.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    halo.scale.setScalar(0.0001);
    halo.renderOrder = 7;
    group.add(halo);

    return { spec, diode, diodeMat, halo, haloMat };
  });

  return {
    group,
    update(t, visibility = 0.0) {
      const vis = clamp01(visibility);
      const active = vis > 0.02;
      group.visible = active;
      if (!active) return;

      const time = t || 0.0;
      for (let i = 0; i < beacons.length; i++) {
        const b = beacons[i];
        const s = b.spec;
        const cyc = (((time + s.phase) % s.period) + s.period) % s.period;

        let pulse = 0.0;
        if (s.kind === 'strobe') {
          // Crisp authentic aerospace double-flash (0.09s + 0.07s) every 2.4s;
          // stays invisible between flashes so no grey sphere lingers on the hull
          const p1 = Math.exp(-Math.pow((cyc - 0.10) / 0.045, 2.0));
          const p2 = Math.exp(-Math.pow((cyc - 0.28) / 0.040, 2.0)) * 0.72;
          pulse = clamp01(Math.max(p1, p2));
          b.diode.visible = pulse > 0.03;
          b.diodeMat.opacity = clamp01(pulse * 0.96 * vis);
          const sc = pulse > 0.03 ? s.haloScale * (0.45 + pulse * 0.75) : 0.0001;
          b.halo.scale.setScalar(sc);
          b.haloMat.opacity = clamp01(pulse * 0.88 * vis);
        } else {
          // Pinpoint steady navigation LED with gentle slow telemetry pulse
          pulse = 0.72 + 0.28 * Math.sin((cyc / s.period) * Math.PI * 2.0);
          b.diodeMat.opacity = clamp01((0.68 + pulse * 0.30) * vis);
          b.halo.scale.setScalar(s.haloScale * (0.78 + pulse * 0.24));
          b.haloMat.opacity = clamp01(pulse * 0.56 * vis);
        }
      }
    }
  };
}

/**
 * Neutral EMU fallback astronaut silhouette (center origin, height ~1.0)
 * in a relaxed zero-G EVA posture with natural materials (zero orange tint).
 */
function buildFallbackAstronaut() {
  const grp = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.64,
    metalness: 0.06
  });
  const darkJointMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.56,
    metalness: 0.32
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.14,
    metalness: 0.92
  });

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.36, 0.20), suitMat);
  torso.position.set(0, 0.06, 0);
  grp.add(torso);

  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.34, 0.14), suitMat);
  pack.position.set(0, 0.08, -0.15);
  grp.add(pack);

  const chestBox = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.07), darkJointMat);
  chestBox.position.set(0, 0.10, 0.12);
  grp.add(chestBox);

  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), suitMat);
  helmet.position.set(0, 0.35, 0.01);
  grp.add(helmet);

  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(0.108, 16, 12, -Math.PI * 0.42, Math.PI * 0.84, Math.PI * 0.24, Math.PI * 0.48),
    visorMat
  );
  visor.position.set(0, 0.35, 0.042);
  grp.add(visor);

  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.34, 10), suitMat);
    arm.position.set(side * 0.20, 0.08, 0.12);
    arm.rotation.set(-0.85, 0, side * -0.26);
    grp.add(arm);

    const glove = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), darkJointMat);
    glove.position.set(side * 0.24, -0.02, 0.24);
    grp.add(glove);

    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.054, 0.42, 10), suitMat);
    leg.position.set(side * 0.095, -0.25, side > 0 ? 0.08 : -0.03);
    leg.rotation.x = side > 0 ? -0.46 : -0.18;
    grp.add(leg);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.075, 0.16), darkJointMat);
    boot.position.set(side * 0.095, -0.43, side > 0 ? 0.20 : 0.05);
    grp.add(boot);
  });

  return grp;
}

/**
 * Applies a subtle NASA Neutral Body Posture (relaxed microgravity float)
 * if the loaded astronaut GLB contains a rigged skeleton; safely no-ops on static meshes.
 */
function applyZeroGNeutralPosture(rootObj) {
  if (!rootObj) return;
  let posedBones = 0;
  rootObj.traverse((o) => {
    if (!o || !o.isBone) return;
    const n = String(o.name || '').toLowerCase();
    const isLeft = /left|\.l$|_l$|_l_/.test(n);
    const isRight = /right|\.r$|_r$|_r_/.test(n);
    const sgn = isLeft ? 1 : isRight ? -1 : 0;

    if (/spine|chest/.test(n)) {
      o.rotation.x += 0.08;
      posedBones++;
    } else if (/upperarm|arm$|shoulder/.test(n) && !/forearm|lower/.test(n) && sgn !== 0) {
      o.rotation.x -= 0.32;
      o.rotation.z += sgn * 0.24;
      posedBones++;
    } else if (/forearm|lowerarm/.test(n) && sgn !== 0) {
      o.rotation.x -= 0.42;
      posedBones++;
    } else if (/thigh|upleg/.test(n) && sgn !== 0) {
      o.rotation.x -= sgn > 0 ? 0.34 : 0.18;
      o.rotation.z += sgn * 0.08;
      posedBones++;
    } else if (/calf|shin|leg$|lowerleg/.test(n) && !/upleg/.test(n) && sgn !== 0) {
      o.rotation.x += sgn > 0 ? 0.42 : 0.26;
      posedBones++;
    }
  });
  if (posedBones > 0) rootObj.updateMatrixWorld(true);
}

/**
 * Zero-GC braided EVA Safety Tether connecting Space Data Center handrail
 * anchor -> drifting astronaut waist D-ring along a live cubic Bezier curve.
 */
function buildEvaSafetyTether(segCount = 28) {
  const group = new THREE.Group();

  const cableGeo = new THREE.CylinderGeometry(0.058, 0.058, 1.0, 6, 1);
  const cableMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    emissive: 0x7dd3fc,
    emissiveIntensity: 0.45,
    roughness: 0.34,
    metalness: 0.56
  });
  const cableInst = new THREE.InstancedMesh(cableGeo, cableMat, segCount);
  cableInst.frustumCulled = false;
  group.add(cableInst);

  const clipGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.32, 10);
  const clipMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.30,
    metalness: 0.86
  });
  const anchorClip = new THREE.Mesh(clipGeo, clipMat);
  const waistClip = new THREE.Mesh(clipGeo, clipMat);
  // Metallic hull handrail docking collar where the extended tether locks onto Space Data Center
  const hullCollar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.06, 8, 16), clipMat);
  group.add(anchorClip);
  group.add(hullCollar);
  group.add(waistClip);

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
      hullCollar.position.copy(anchorPos);
      hullCollar.lookAt(waistPos);
      waistClip.position.copy(waistPos);
      // Graceful zero-G catenary slack leading cleanly out from front waist D-ring
      // toward Space Data Center hull (stays clear of astronaut's legs & boots)
      ctrl1.lerpVectors(anchorPos, waistPos, 0.34);
      ctrl1.x += Math.sin(t * 0.52) * 0.52 - 0.35;
      ctrl1.y -= 0.72 + Math.cos(t * 0.46) * 0.24;
      ctrl1.z += Math.sin(t * 0.39) * 0.42 + 0.55;

      ctrl2.lerpVectors(anchorPos, waistPos, 0.68);
      ctrl2.x += Math.cos(t * 0.49) * 0.44 - 0.18;
      ctrl2.y -= 0.48 + Math.sin(t * 0.43) * 0.20;
      ctrl2.z += Math.cos(t * 0.36) * 0.36 + 0.42;

      for (let i = 0; i < segCount; i++) {
        evalCubicBezier(anchorPos, ctrl1, ctrl2, waistPos, i / segCount, ptA);
        evalCubicBezier(anchorPos, ctrl1, ctrl2, waistPos, (i + 1) / segCount, ptB);

        segDir.subVectors(ptB, ptA);
        const segLen = Math.max(0.001, segDir.length());
        segDir.divideScalar(segLen);
        midPt.addVectors(ptA, ptB).multiplyScalar(0.5);
        segQuat.setFromUnitVectors(upY, segDir);
        segScale.set(1.0, segLen * 1.08, 1.0);
        segMat4.compose(midPt, segQuat, segScale);
        cableInst.setMatrixAt(i, segMat4);
      }
      cableInst.instanceMatrix.needsUpdate = true;
    }
  };
}

/**
 * NASA SAFER-style Cold-Gas Nitrogen (N2) Micro-RCS Attitude Thrusters mounted
 * at the 4 outer corners of the astronaut's PLSS backpack:
 *   • Uses WebGPU TSL Fresnel Vapor Shader (pow(|N·V|, 2.4)) so outer edges melt
 *     completely into vacuum with ZERO hard flashlight/cone silhouettes
 *   • Fires crisp, short ice-white cold-gas bursts (0.76–0.86s) in coupled
 *     stabilization pairs every ~1.35s (zero rocket flames, 100% Hard Sci-Fi realism)
 *   • Zero per-frame GC allocations; cleanly hidden via scale 0.0001 when idle
 */
function buildAstronautColdGasRcs({
  astronautSize = 6.6,
  plumeTex,
  billowTex,
  glowTex,
  isMobile = false
}) {
  const group = new THREE.Group();
  const s = astronautSize;
  const upY = new THREE.Vector3(0, 1, 0);
  const uRcsTime = uniform(0.0);

  // Sleek NASA SAFER cold-gas dispersion cones (narrow throat at y=0, soft vacuum taper at y=+1)
  const outerConeGeo = new THREE.CylinderGeometry(0.16, 0.022, 1.0, 16, 1, true);
  outerConeGeo.translate(0.0, 0.5, 0.0);
  const innerConeGeo = new THREE.CylinderGeometry(0.085, 0.014, 1.0, 12, 1, true);
  innerConeGeo.translate(0.0, 0.5, 0.0);

  const createFresnelVaporMat = ({ uOp, colVec, fresnelPow, isCore = false }) => {
    try {
      const pUv = uv();
      const N = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));
      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      // Dissolves geometric left/right cone silhouette smoothly to 0 at grazing angles
      const edgeSoft = pow(max(float(0.0001), ndv), float(fresnelPow));
      const axialFade = smoothstep(0.0, 0.14, pUv.y).mul(tslRevSmooth(isCore ? 0.16 : 0.22, 1.0, pUv.y));
      const vaporTurb = sin(pUv.y.mul(16.0).sub(uRcsTime.mul(32.0)).add(pUv.x.mul(12.5663)))
        .mul(0.16)
        .add(0.84);
      const texAlpha = texture(plumeTex, pUv).a;

      const mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.FrontSide,
        fog: false
      });
      mat.colorNode = colVec.mul(vaporTurb);
      mat.opacityNode = clamp(
        edgeSoft.mul(axialFade).mul(texAlpha).mul(vaporTurb).mul(uOp),
        0.0,
        isCore ? 0.86 : 0.62
      );
      return { mat, isTsl: true };
    } catch (_) {
      return {
        mat: new THREE.MeshBasicMaterial({
          map: plumeTex,
          color: isCore ? 0xffffff : 0xdcf2ff,
          transparent: true,
          opacity: 0.0,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          depthWrite: false,
          fog: false
        }),
        isTsl: false
      };
    }
  };

  // 4 outer PLSS corner micro-nozzles positioned cleanly outside shoulder/hip silhouette
  // 4 outer PLSS corner micro-nozzles (authentic brief NASA SAFER N2 attitude micro-pulses)
  const nozzleSpecs = [
    {
      name: 'upperLeft',
      pos: new THREE.Vector3(0.172 * s, 0.205 * s, -0.135 * s),
      dir: new THREE.Vector3(0.92, 0.30, -0.16).normalize(),
      plumeLen: 0.22 * s,
      schedule: [
        { start: 0.35, dur: 0.42 },
        { start: 3.95, dur: 0.38 }
      ]
    },
    {
      name: 'upperRight',
      pos: new THREE.Vector3(-0.172 * s, 0.205 * s, -0.135 * s),
      dir: new THREE.Vector3(-0.92, 0.30, -0.16).normalize(),
      plumeLen: 0.22 * s,
      schedule: [
        { start: 2.15, dur: 0.40 },
        { start: 5.75, dur: 0.42 }
      ]
    },
    {
      name: 'lowerLeft',
      pos: new THREE.Vector3(0.164 * s, -0.025 * s, -0.135 * s),
      dir: new THREE.Vector3(0.93, -0.26, -0.16).normalize(),
      plumeLen: 0.20 * s,
      schedule: [
        { start: 2.15, dur: 0.40 },
        { start: 5.75, dur: 0.42 }
      ]
    },
    {
      name: 'lowerRight',
      pos: new THREE.Vector3(-0.164 * s, -0.025 * s, -0.135 * s),
      dir: new THREE.Vector3(-0.93, -0.26, -0.16).normalize(),
      plumeLen: 0.20 * s,
      schedule: [
        { start: 0.35, dur: 0.42 },
        { start: 3.95, dur: 0.38 }
      ]
    }
  ];

  const puffCount = isMobile ? 4 : 5;
  const nozzles = nozzleSpecs.map((spec, idx) => {
    const pivot = new THREE.Group();
    pivot.position.copy(spec.pos);
    pivot.quaternion.setFromUnitVectors(upY, spec.dir);
    group.add(pivot);

    const uPlumeOp = uniform(0.0);
    const plumeBundle = createFresnelVaporMat({
      uOp: uPlumeOp,
      colVec: vec3(0.84, 0.94, 1.04),
      fresnelPow: 2.45,
      isCore: false
    });
    const plumeMesh = new THREE.Mesh(outerConeGeo, plumeBundle.mat);
    plumeMesh.scale.setScalar(0.0001);
    plumeMesh.renderOrder = 6;
    pivot.add(plumeMesh);

    const uCoreOp = uniform(0.0);
    const coreBundle = createFresnelVaporMat({
      uOp: uCoreOp,
      colVec: vec3(1.0, 1.0, 1.06),
      fresnelPow: 3.10,
      isCore: true
    });
    const coreMesh = new THREE.Mesh(innerConeGeo, coreBundle.mat);
    coreMesh.scale.setScalar(0.0001);
    coreMesh.renderOrder = 7;
    pivot.add(coreMesh);

    const glintMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xffffff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const glintSp = new THREE.Sprite(glintMat);
    glintSp.position.set(0, 0.06, 0);
    glintSp.scale.setScalar(0.0001);
    glintSp.renderOrder = 7;
    pivot.add(glintSp);

    const puffs = [];
    for (let p = 0; p < puffCount; p++) {
      const pMat = new THREE.SpriteMaterial({
        map: billowTex,
        color: 0xdff2ff,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false
      });
      const sp = new THREE.Sprite(pMat);
      sp.scale.setScalar(0.0001);
      sp.renderOrder = 6;
      pivot.add(sp);
      puffs.push({
        sp,
        mat: pMat,
        offsetPhase: p / puffCount,
        jitterX: (hash2D(idx * 10 + p, 2.3) - 0.5) * 0.24,
        jitterZ: (hash2D(idx * 10 + p, 5.7) - 0.5) * 0.24
      });
    }

    return {
      spec,
      pivot,
      plumeMesh,
      plumeMat: plumeBundle.mat,
      plumeIsTsl: plumeBundle.isTsl,
      uPlumeOp,
      coreMesh,
      coreMat: coreBundle.mat,
      coreIsTsl: coreBundle.isTsl,
      uCoreOp,
      glintSp,
      glintMat,
      puffs
    };
  });

  const CYCLE_SEC = 7.4;

  function evalBurstProgress(cycT, schedule) {
    for (let i = 0; i < schedule.length; i++) {
      const slot = schedule[i];
      if (cycT >= slot.start && cycT <= slot.start + slot.dur) {
        return clamp01((cycT - slot.start) / slot.dur);
      }
    }
    return -1.0;
  }

  return {
    group,
    update(t, visibility = 0.0, turnBoost = 0.0) {
      const vis = clamp01(visibility);
      const activeVis = vis > 0.02;
      group.visible = activeVis;
      if (!activeVis) return;

      uRcsTime.value = t || 0.0;
      const cycT = ((t || 0.0) % CYCLE_SEC + CYCLE_SEC) % CYCLE_SEC;
      const boost = 1.0 + clamp01(turnBoost) * 0.28;

      for (let i = 0; i < nozzles.length; i++) {
        const nz = nozzles[i];
        const u = evalBurstProgress(cycT, nz.spec.schedule);

        if (u < 0.0) {
          nz.plumeMesh.scale.setScalar(0.0001);
          nz.uPlumeOp.value = 0.0;
          if (!nz.plumeIsTsl) nz.plumeMat.opacity = 0.0;
          nz.coreMesh.scale.setScalar(0.0001);
          nz.uCoreOp.value = 0.0;
          if (!nz.coreIsTsl) nz.coreMat.opacity = 0.0;
          nz.glintSp.scale.setScalar(0.0001);
          nz.glintMat.opacity = 0.0;
          for (let p = 0; p < nz.puffs.length; p++) {
            nz.puffs[p].sp.scale.setScalar(0.0001);
            nz.puffs[p].mat.opacity = 0.0;
          }
          continue;
        }

        // Crisp solenoid valve-open attack (0->0.14) followed by feathery vacuum dispersion (0.14->1.0)
        const attack = smoother01(u / 0.14);
        const decay = Math.pow(1.0 - u, 1.25);
        const env = clamp01(attack * decay * 1.55);
        const shimmer = 0.90 + 0.10 * Math.sin(t * 78.0 + i * 2.1);

        const radSc = (0.48 + env * 0.62) * (0.24 * s) * 0.62;
        const lenSc = nz.spec.plumeLen * (0.36 + Math.pow(u, 0.50) * 0.84) * boost;
        nz.plumeMesh.scale.set(radSc, lenSc, radSc);
        const pOp = clamp01(env * 0.36 * vis * shimmer);
        nz.uPlumeOp.value = pOp;
        if (!nz.plumeIsTsl) nz.plumeMat.opacity = pOp * 0.55;

        nz.coreMesh.scale.set(radSc * 0.58, lenSc * 0.64, radSc * 0.58);
        const cOp = clamp01(env * 0.44 * vis * shimmer);
        nz.uCoreOp.value = cOp;
        if (!nz.coreIsTsl) nz.coreMat.opacity = cOp * 0.65;

        nz.glintSp.scale.setScalar(0.16 + env * 0.28);
        nz.glintMat.opacity = clamp01(env * 0.28 * vis * shimmer);

        for (let p = 0; p < nz.puffs.length; p++) {
          const pf = nz.puffs[p];
          const localU = clamp01((u - pf.offsetPhase * 0.26) / 0.74);
          if (localU <= 0.005 || localU >= 0.995) {
            pf.sp.scale.setScalar(0.0001);
            pf.mat.opacity = 0.0;
            continue;
          }
          // Keep micro-vapor wisps tightly inside the expanding nitrogen cone (zero detached cotton balls!)
          const dist = (0.08 + Math.pow(localU, 0.72) * 0.66) * nz.spec.plumeLen * boost;
          const puffFade = Math.sin(localU * Math.PI) * (1.0 - localU * 0.62);
          const puffSz = (0.14 + localU * 0.36) * (0.14 * s);
          pf.sp.position.set(
            pf.jitterX * localU * 0.55,
            dist,
            pf.jitterZ * localU * 0.55
          );
          pf.sp.scale.setScalar(puffSz);
          pf.mat.opacity = clamp01(puffFade * 0.22 * vis);
        }
      }
    }
  };
}

// ============================================================================
// 10. MAIN SPACE DATA CENTER & FSO TELECOM WORLD FACTORY
// ============================================================================
export function createSpaceDataCenter({
  scene,
  camera,
  renderer = null,
  glowTex,
  state,
  onModelAttached = null
}) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;
  const isEco = Boolean(state && state.qualityTier === 'eco');

  let isDisposed = false;

  const assetCfg =
    (typeof window !== 'undefined' && window.__COERJ_GLB_ASSETS) || {};
  const earthDiameter = Number(assetCfg.earthSize) || 770.0;
  const earthRadius = earthDiameter * 0.5;
  const earthCenter = new THREE.Vector3(0.0, 122.0 - earthRadius, 118.0);

  // Shared Procedural Textures & Alpine Snow Materials
  const flareTex = createAnamorphicFlareTex();
  const cumulusTex = createVolumetricCumulusTex(isEco ? 192 : isMobile ? 256 : 384);
  const billowTex = createCloudBillowSpriteTex();
  const coldGasPlumeTex = createColdGasPlumeTex();
  const alpineSnowTex = createAlpineSnowTexture(isEco ? 128 : 256);
  const groundShadowTex = createSoftGroundShadowTex(isEco ? 128 : 256);
  // Defer heavy orbital PBR map synthesis (9 canvases) out of Wave-1 boot
  // using 512px on Mobile/ECO + Time-Sliced Async MLI Foil rows so Pearl Gate
  // and the 1989 Prologue NEVER experience a hidden Main-Thread CPU spike!
  const useCompactOrbitalMaps = isEco || isMobile;
  let tdrsSolarMaps = null;
  let nasaMliMaps = null;
  let nasaHullMaps = null;
  let orbitalMapsPromise = null;

  function ensureOrbitalPbrMapsAsync() {
    if (orbitalMapsPromise) return orbitalMapsPromise;
    orbitalMapsPromise = (async () => {
      if (isDisposed) return;
      if (!tdrsSolarMaps) {
        tdrsSolarMaps = createNasaSolarCellMaps(useCompactOrbitalMaps);
        await yieldNextFrame();
      }
      if (isDisposed) return;
      if (!nasaMliMaps) {
        nasaMliMaps = await createNasaMliFoilMapsAsync(
          useCompactOrbitalMaps,
          () => isDisposed
        );
        await yieldNextFrame();
      }
      if (isDisposed) return;
      if (!nasaHullMaps) {
        nasaHullMaps = createNasaAerospaceHullMaps(useCompactOrbitalMaps);
        await yieldNextFrame();
      }
    })();
    return orbitalMapsPromise;
  }

  const snowMats = createSharedSnowMaterials(alpineSnowTex);

  // Root Groups
  const groundGroup = new THREE.Group();
  groundGroup.visible = true;
  scene.add(groundGroup);

  // Projected Glacial-Blue Alpine Cast Shadows & Contact AO across the snow terrace (60 FPS safe)
  const groundSnowShadows = buildGroundStationSnowShadows(groundShadowTex);
  groundGroup.add(groundSnowShadows);

  const spaceGroup = new THREE.Group();
  spaceGroup.visible = false;
  spaceGroup.scale.setScalar(0.0001);
  scene.add(spaceGroup);

  // Zero-Stutter Staggered 1-by-1 In-Frame GPU Warmup Staging Group:
  // Renders each newly hydrated Wave-2/3 KTX2 GLB for 2 frames at invisible sub-pixel
  // scale (0.000001) inside the real PostProcessing (rgba16float) pass, spaced 3 frames
  // apart — pre-compiling all WGSL pipelines & uploading KTX2 VRAM textures silently
  // during Pearl Gate / 1989 Prologue so Stage 3 satellite OISL & 360° orbit stay 60+ FPS!
  const warmupStagingGroup = new THREE.Group();
  warmupStagingGroup.visible = false;
  warmupStagingGroup.scale.setScalar(0.000001);
  scene.add(warmupStagingGroup);

  const warmupQueue = [];
  let activeWarmup = null;
  let warmupCooldownFrames = 0;
  const warmupFwdScratch = new THREE.Vector3();

  function commitWarmupEntry(entry) {
    if (!entry || isDisposed) return;
    if (entry.wrapper && entry.wrapper.parent === warmupStagingGroup) {
      warmupStagingGroup.remove(entry.wrapper);
    }
    if (Array.isArray(entry.savedCull)) {
      for (let i = 0; i < entry.savedCull.length; i++) {
        entry.savedCull[i].mesh.frustumCulled = entry.savedCull[i].orig;
      }
    }
    if (typeof entry.onCommit === 'function') {
      try {
        entry.onCommit();
      } catch (_) {}
    } else {
      if (entry.fallbackObj) entry.fallbackObj.visible = false;
      if (entry.mount && entry.wrapper) entry.mount.add(entry.wrapper);
    }
    if (typeof onModelAttached === 'function' && entry.wrapper) {
      try {
        onModelAttached(entry.wrapper);
      } catch (_) {}
    }
  }

  function enqueueGpuWarmup({ wrapper, mount, fallbackObj = null, onCommit = null }) {
    if (!wrapper || isDisposed) return;
    warmupQueue.push({
      wrapper,
      mount,
      fallbackObj,
      onCommit,
      framesLeft: 2,
      savedCull: []
    });
  }

  function flushWarmupQueueImmediate() {
    if (activeWarmup) {
      const cur = activeWarmup;
      activeWarmup = null;
      commitWarmupEntry(cur);
    }
    while (warmupQueue.length > 0) {
      commitWarmupEntry(warmupQueue.shift());
    }
    warmupStagingGroup.visible = false;
    warmupCooldownFrames = 0;
  }

  function tickWarmup(cam = camera) {
    if (isDisposed) return;

    if (activeWarmup) {
      activeWarmup.framesLeft -= 1;
      if (activeWarmup.framesLeft <= 0) {
        const finished = activeWarmup;
        activeWarmup = null;
        commitWarmupEntry(finished);
        warmupCooldownFrames = 3;
      }
    }

    if (!activeWarmup) {
      if (warmupCooldownFrames > 0) {
        warmupCooldownFrames -= 1;
        warmupStagingGroup.visible = false;
        return;
      }
      if (warmupQueue.length === 0) {
        warmupStagingGroup.visible = false;
        return;
      }
      activeWarmup = warmupQueue.shift();
      activeWarmup.savedCull = [];
      activeWarmup.wrapper.traverse((o) => {
        if (o && (o.isMesh || o.isSprite || o.isPoints || o.isLine)) {
          activeWarmup.savedCull.push({ mesh: o, orig: o.frustumCulled });
          o.frustumCulled = false;
        }
      });
      warmupStagingGroup.add(activeWarmup.wrapper);
    }

    if (activeWarmup && cam && cam.position && typeof cam.getWorldDirection === 'function') {
      cam.getWorldDirection(warmupFwdScratch);
      warmupStagingGroup.position.copy(cam.position).addScaledVector(warmupFwdScratch, 12.0);
      warmupStagingGroup.scale.setScalar(0.000001);
      warmupStagingGroup.visible = true;
    } else {
      warmupStagingGroup.visible = false;
    }
  }

  // --------------------------------------------------------------------------
  // 10A. EVEREST GROUND STATION COMPLEX (OGS DOME, BUILDING, DISH & USER HUB)
  // --------------------------------------------------------------------------
  const ogsMount = new THREE.Group();
  ogsMount.position.copy(OGS_DOME_POS);
  groundGroup.add(ogsMount);

  const fallbackOgs = buildFallbackOgsObservatory(snowMats.snowDriftMat);
  ogsMount.add(fallbackOgs);
  ogsMount.add(buildOgsSnowDrifts(snowMats.snowSkirtMat));

  const stationBuildingMount = new THREE.Group();
  stationBuildingMount.position.copy(STATION_BUILDING_POS);
  groundGroup.add(stationBuildingMount);

  const fallbackStationBuilding = buildFallbackStationBuilding(
    snowMats.snowDriftMat,
    snowMats.snowSkirtMat
  );
  stationBuildingMount.add(fallbackStationBuilding);

  const stationWalkway = buildStationWalkwayToOgs(
    snowMats.snowDriftMat,
    snowMats.snowSkirtMat,
    isEco
  );
  groundGroup.add(stationWalkway);

  const satelliteDishMount = new THREE.Group();
  satelliteDishMount.position.copy(AO_PAT_LAB_POS);
  groundGroup.add(satelliteDishMount);

  const fallbackSatelliteDish = buildFallbackSatelliteDish(
    snowMats.snowDriftMat,
    snowMats.snowSkirtMat
  );
  satelliteDishMount.add(fallbackSatelliteDish);
  satelliteDishMount.add(buildSatelliteDishSnowSkirt(snowMats.snowSkirtMat));

  const userHubAndFiber = buildUserHubAndFiberBackbone(
    glowTex,
    snowMats.snowDriftMat,
    snowMats.snowSkirtMat
  );
  groundGroup.add(userHubAndFiber.group);

  const dishLight = new THREE.PointLight(0x38bdf8, 0.0, 28.0, 1.8);
  dishLight.position.copy(OPT_EMITTER_POS);
  dishLight.userData.ecoOptional = true;
  dishLight.visible = !isEco;
  scene.add(dishLight);

  // --------------------------------------------------------------------------
  // 10B. STAGE 3 HOLLYWOOD 360° VOLUMETRIC CLOUD-BREACH ASCENT TUNNEL
  // --------------------------------------------------------------------------
  const cloudBreachSys = buildHollywoodCloudBreachSystem({
    cumulusTex,
    billowTex,
    glowTex,
    isMobile,
    isEco
  });
  scene.add(cloudBreachSys.group);

  // --------------------------------------------------------------------------
  // 10C. ORBITAL EARTH 8K, 3-TIER RAYLEIGH LIMB, STARS & ASTROPHYSICAL SUN
  // --------------------------------------------------------------------------
  const uEarthSunDir = uniform(ORBITAL_EARTH_SUN_DIR.clone());
  const uCloudVis = uniform(0.0);
  const uRayleighVis = uniform(0.0);

  const cVeilDay = new THREE.Color(0x9bc4e8);
  const cVeilStrato = new THREE.Color(0x28568f);
  const cVeilMeso = new THREE.Color(0x0a1c3f);
  const cVeilSpace = new THREE.Color(0x020612);
  const uEarthAtmoVeilCol = uniform(cVeilDay.clone());
  const uEarthAtmoVeilAmt = uniform(1.0);

  const procEarthMaps = createImaxEarthMaps(isMobile, isEco);

  const earthSpinGroup = new THREE.Group();
  earthSpinGroup.position.copy(earthCenter);
  spaceGroup.add(earthSpinGroup);

  const earthSegW = isEco ? 36 : isMobile ? 56 : 80;
  const earthSegH = isEco ? 24 : isMobile ? 36 : 52;
  const earthSurfBundle = createTslImaxEarthMaterial({
    albedoTex: procEarthMaps.albedoTex,
    maskTex: procEarthMaps.maskTex,
    cloudTex: procEarthMaps.cloudTex,
    detailTex: cumulusTex,
    uSunDir: uEarthSunDir,
    uAtmoVeilCol: uEarthAtmoVeilCol,
    uAtmoVeilAmt: uEarthAtmoVeilAmt
  });
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, earthSegW, earthSegH),
    earthSurfBundle.mat
  );
  earthMesh.renderOrder = 1;
  earthMesh.frustumCulled = false;
  earthSpinGroup.add(earthMesh);

  const earthCloudBundle = createTslImaxCloudMaterial({
    cloudTex: procEarthMaps.cloudTex,
    detailTex: cumulusTex,
    uSunDir: uEarthSunDir,
    uVis: uCloudVis,
    isEco
  });
  const earthCloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.0035, earthSegW, earthSegH),
    earthCloudBundle.mat
  );
  earthCloudMesh.renderOrder = 2;
  earthCloudMesh.frustumCulled = false;
  earthSpinGroup.add(earthCloudMesh);

  // 3-Tier Exponential ISS Cupola Rayleigh Atmosphere Limb
  const rayleighLimb = buildImaxRayleighLimb(
    earthRadius,
    uEarthSunDir,
    uRayleighVis,
    isMobile,
    isEco
  );
  rayleighLimb.position.copy(earthCenter);
  spaceGroup.add(rayleighLimb);

  // Deep-Space Starfield (Restrained pinpoint exposure matching sunlit orbital photography)
  const starCount = isEco ? 260 : isMobile ? 480 : 900;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const u = hash2D(i, 1.37);
    const v = hash2D(i, 4.91);
    const theta = u * Math.PI * 2.0;
    const phi = Math.acos(2.0 * v - 1.0);
    const rad = 420.0 + hash2D(i, 8.23) * 220.0;
    starPositions[i * 3] = DATA_CENTER_POS.x + rad * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = DATA_CENTER_POS.y + rad * Math.cos(phi);
    starPositions[i * 3 + 2] = DATA_CENTER_POS.z + rad * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    map: glowTex,
    color: 0xe6f0ff,
    size: 1.15,
    sizeAttenuation: false,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const spaceStars = new THREE.Points(starGeo, starMat);
  spaceStars.frustumCulled = false;
  spaceGroup.add(spaceStars);

  const sunSystem = buildAstrophysicalSunSystem({ glowTex, flareTex });
  spaceGroup.add(sunSystem.group);

  // --------------------------------------------------------------------------
  // 10D. NASA SPACECRAFT FLEET, SUNLIT EVA ASTRONAUT & HDR OPTICAL LASERS
  // --------------------------------------------------------------------------
  const gatewayMount = new THREE.Group();
  gatewayMount.position.copy(GATEWAY_SAT_POS);
  gatewayMount.visible = false;
  spaceGroup.add(gatewayMount);

  const fallbackGateway = buildFallbackTdrsGateway();
  gatewayMount.add(fallbackGateway);

  const tdrsEarthshineLight = new THREE.PointLight(0x7dd3fc, 0.0, 56.0, 1.6);
  tdrsEarthshineLight.position.set(
    GATEWAY_SAT_POS.x,
    GATEWAY_SAT_POS.y - 16.0,
    GATEWAY_SAT_POS.z + 8.0
  );
  tdrsEarthshineLight.userData.ecoOptional = true;
  tdrsEarthshineLight.visible = !isEco;
  scene.add(tdrsEarthshineLight);

  const dataCenterMount = new THREE.Group();
  dataCenterMount.position.copy(DATA_CENTER_POS);
  dataCenterMount.visible = false;
  spaceGroup.add(dataCenterMount);

  const fallbackDataCenter = buildFallbackSpaceDataCenter();
  dataCenterMount.add(fallbackDataCenter);

  const dcNavBeacons = buildDataCenterNavBeacons(glowTex);
  dataCenterMount.add(dcNavBeacons.group);

  const dcOpticalBooms = buildDataCenterOpticalBooms();
  dcOpticalBooms.visible = false;
  spaceGroup.add(dcOpticalBooms);

  // Hero Sunlit EVA Astronaut, SAFER Cold-Gas RCS & Curved Safety Tether
  const astronautSize = Number(assetCfg.astronautSize) || 6.6;
  const astronautPivot = new THREE.Group();
  astronautPivot.position.copy(ASTRONAUT_BASE_POS);
  astronautPivot.visible = false;
  spaceGroup.add(astronautPivot);

  const astronautMount = new THREE.Group();
  astronautPivot.add(astronautMount);

  const fallbackAstronaut = buildFallbackAstronaut();
  fallbackAstronaut.scale.setScalar(astronautSize);
  astronautMount.add(fallbackAstronaut);

  const astrColdGasRcs = buildAstronautColdGasRcs({
    astronautSize,
    plumeTex: coldGasPlumeTex,
    billowTex,
    glowTex,
    isMobile
  });
  astronautPivot.add(astrColdGasRcs.group);

  const astrLampSprites = [];
  [-1, 1].forEach((side) => {
    const lMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const lSp = new THREE.Sprite(lMat);
    lSp.position.set(side * 0.085 * astronautSize, 0.365 * astronautSize, 0.085 * astronautSize);
    lSp.scale.setScalar(0.36);
    lSp.renderOrder = 6;
    astronautPivot.add(lSp);
    astrLampSprites.push({ sp: lSp, mat: lMat });
  });

  const astrRimHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const astrRimHalo = new THREE.Sprite(astrRimHaloMat);
  astrRimHalo.scale.setScalar(astronautSize * 1.15);
  astrRimHalo.renderOrder = 4;
  astronautPivot.add(astrRimHalo);

  const astrWaistLocal = new THREE.Vector3(0.0, -0.04 * astronautSize, 0.14 * astronautSize);
  const astrWaistWorld = new THREE.Vector3();
  const tetherAnchorWorld = new THREE.Vector3().copy(ASTRONAUT_TETHER_ANCHOR);
  let astrYawInit = false;
  let astrSmoothYaw = ASTRONAUT_FACE_DC_YAW;
  let astrSmoothPitch = -0.14;

  const evaTether = buildEvaSafetyTether(isEco ? 16 : 28);
  evaTether.group.visible = false;
  spaceGroup.add(evaTether.group);

  // GOES-R Relay Satellites & Companion Orbiters
  const relay1Mount = new THREE.Group();
  relay1Mount.position.copy(RELAY_1_POS);
  relay1Mount.visible = false;
  spaceGroup.add(relay1Mount);

  const fallbackRelay1 = buildFallbackRelaySat();
  relay1Mount.add(fallbackRelay1);

  const relay2Mount = new THREE.Group();
  relay2Mount.position.copy(RELAY_2_POS);
  relay2Mount.visible = false;
  spaceGroup.add(relay2Mount);

  const fallbackRelay2 = buildFallbackRelaySat();
  relay2Mount.add(fallbackRelay2);

  const orbiterSpecs = [
    { angle: 0.65, radius: 66.0, yBase: 176.0, speed: 0.055 },
    { angle: 3.75, radius: 74.0, yBase: 168.0, speed: -0.045 }
  ];
  const orbiterMounts = orbiterSpecs.map((spec) => {
    const mount = new THREE.Group();
    mount.visible = false;
    const fallback = buildFallbackRelaySat();
    fallback.scale.setScalar(0.75);
    mount.add(fallback);
    spaceGroup.add(mount);
    return { ...spec, mount, fallback };
  });

  // High-Energy 1,550 nm Ground-to-TDRS Uplink Laser & AO/PAT Guide Beacon
  const uplinkBeam = buildHighEnergyUplinkLaser({
    startPos: OPT_EMITTER_POS,
    endPos: GATEWAY_RX_PORT,
    coreHex: 0xf4fbff,
    sheathHex: 0x38bdf8,
    coreRadius: 0.22,
    sheathRadius: 0.72,
    includeAirCone: true,
    planetCenter: earthCenter,
    planetRadius: earthRadius,
    atmosphereHeight: 34.0,
    isVacuumLink: false,
    entryPoint: new THREE.Vector3(-6.2, 62.0, 120.6),
    impactLightPos: GATEWAY_RX_PORT,
    impactLightScale: 1.0,
    impactLightDistance: 54.0,
    glowTex,
    flareTex,
    isMobile,
    isEco
  });
  scene.add(uplinkBeam.group);
  if (uplinkBeam.impactLight) scene.add(uplinkBeam.impactLight);

  const beaconDir = new THREE.Vector3().subVectors(GATEWAY_RX_PORT, OPT_EMITTER_POS);
  const beaconLen = Math.max(0.1, beaconDir.length());
  const beaconMid = new THREE.Vector3().addVectors(OPT_EMITTER_POS, GATEWAY_RX_PORT).multiplyScalar(0.5);
  const beaconMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const beaconBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.06, beaconLen, 8, 1, true),
    beaconMat
  );
  beaconBeam.position.copy(beaconMid);
  beaconBeam.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    beaconDir.clone().normalize()
  );
  beaconBeam.visible = false;
  beaconBeam.renderOrder = 5;
  beaconBeam.frustumCulled = false;
  scene.add(beaconBeam);

  // 4 Vacuum Optical Inter-Satellite Links (OISL 3-Hop Cascade — Shared WGSL Pipeline!)
  const oislSpecs = [
    { startPos: GATEWAY_TX_PORT, endPos: DATA_CENTER_RX_PORT, coreRadius: 0.11, sheathRadius: 0.30 },
    { startPos: DATA_CENTER_DORSAL_PORT, endPos: RELAY_2_POS, coreRadius: 0.10, sheathRadius: 0.28 },
    { startPos: DATA_CENTER_PORT_RELAY1, endPos: RELAY_1_POS, coreRadius: 0.10, sheathRadius: 0.28 },
    { startPos: GATEWAY_TX_PORT, endPos: RELAY_1_POS, coreRadius: 0.095, sheathRadius: 0.26 }
  ];
  const oislBeams = oislSpecs.map((sp) => {
    const beam = buildHighEnergyUplinkLaser({
      startPos: sp.startPos,
      endPos: sp.endPos,
      coreHex: 0xf4fbff,
      sheathHex: 0x38bdf8,
      coreRadius: sp.coreRadius,
      sheathRadius: sp.sheathRadius,
      includeAirCone: false,
      planetCenter: earthCenter,
      planetRadius: earthRadius,
      atmosphereHeight: 26.0,
      isVacuumLink: true,
      glowTex,
      flareTex,
      isMobile,
      isEco
    });
    spaceGroup.add(beam.group);
    return beam;
  });

  // Stage 5 Return Laser Link (Space Data Center Turret -> Diamond Heart Anchor)
  const returnBeam = buildHighEnergyUplinkLaser({
    startPos: DATA_CENTER_TURRET,
    endPos: DIAMOND_ANCHOR,
    coreHex: 0xf4fbff,
    sheathHex: 0x38bdf8,
    coreRadius: 0.18,
    sheathRadius: 0.52,
    includeAirCone: false,
    planetCenter: earthCenter,
    planetRadius: earthRadius,
    atmosphereHeight: 28.0,
    isVacuumLink: true,
    impactLightPos: DATA_CENTER_TURRET,
    impactLightScale: 0.75,
    impactLightDistance: 44.0,
    glowTex,
    flareTex,
    isMobile,
    isEco
  });
  spaceGroup.add(returnBeam.group);
  if (returnBeam.impactLight) scene.add(returnBeam.impactLight);

  // --------------------------------------------------------------------------
  // 10E. WAVE-1 / WAVE-2 / WAVE-3 GPU-NATIVE .GLB LOADER (KTX2 + DRACO + MESHOPT)
  // --------------------------------------------------------------------------
  const gltfLoader = new GLTFLoader();
  let dracoLoader = null;
  let ktx2Loader = null;
  let ktx2Ready = false;
  try {
    dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    gltfLoader.setDRACOLoader(dracoLoader);
    if (MeshoptDecoder) gltfLoader.setMeshoptDecoder(MeshoptDecoder);
  } catch (_) {}

  try {
    ktx2Loader = new KTX2Loader();
    ktx2Loader.setTranscoderPath(
      'https://cdn.jsdelivr.net/npm/three@0.172.0/examples/jsm/libs/basis/'
    );
    if (typeof ktx2Loader.setWorkerLimit === 'function') {
      ktx2Loader.setWorkerLimit(isMobile ? 2 : 4);
    }
    gltfLoader.setKTX2Loader(ktx2Loader);
  } catch (ktxErr) {
    console.warn('[spaceDataCenter] KTX2Loader init notice:', ktxErr);
  }

  // On Three.js r172 WebGPURenderer, detectSupportAsync() must finish BEFORE the first
  // KTX2-compressed GLB begins transcoding so workerConfig holds valid GPU formats!
  const ktx2InitPromise = (async () => {
    if (!ktx2Loader || !renderer) return false;
    try {
      if (renderer.isWebGPURenderer && typeof ktx2Loader.detectSupportAsync === 'function') {
        await ktx2Loader.detectSupportAsync(renderer);
        ktx2Ready = true;
        return true;
      }
      if (typeof ktx2Loader.detectSupport === 'function') {
        ktx2Loader.detectSupport(renderer);
        ktx2Ready = true;
        return true;
      }
    } catch (detectErr) {
      console.warn('[spaceDataCenter] KTX2 detectSupport notice:', detectErr);
      try {
        if (typeof ktx2Loader.detectSupportAsync === 'function') {
          await ktx2Loader.detectSupportAsync(renderer);
          ktx2Ready = true;
          return true;
        }
      } catch (_) {}
    }
    return false;
  })();

  const glbCache = Object.create(null);
  const glbCloudMeshes = [];

  function loadGlbCached(url) {
    if (!url) return Promise.resolve(null);
    if (!glbCache[url]) {
      glbCache[url] = ktx2InitPromise.then(
        () =>
          new Promise((resolve) => {
            gltfLoader.load(
              url,
              (gltf) => resolve(gltf),
              undefined,
              (err) => {
                console.warn('[spaceDataCenter] GLB load fallback:', url, err);
                resolve(null);
              }
            );
          })
      );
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
    stripGroundPlane = false,
    stripMergedGroundTris = false,
    isAstronaut = false,
    upgradeTdrsSolar = false,
    upgradeGoesRDetail = false,
    enhanceDataCenterSolar = false,
    minEnvIntensity = 0.0,
    applySnow = false,
    snowAmount = 0.12,
    snowBaseY = 14.42,
    baseDriftHeight = 2.15,
    baseSnowStrength = 0.92,
    snowEmissiveScale = 0.45,
    addRoofSnowCap = false,
    snowLocalGroundY = 0.14,
    deferGpuWarmup = false
  }) {
    if (!gltf || !gltf.scene || !mount || isDisposed) return false;
    const clone = gltf.scene.clone(true);
    clone.updateMatrixWorld(true);

    let preStripMaxDim = 0;

    if (stripDefaultCube || stripFlagMaterials || stripGroundPlane || stripMergedGroundTris) {
      const preBox = new THREE.Box3().setFromObject(clone);
      const preSize = new THREE.Vector3();
      const preCenter = new THREE.Vector3();
      preBox.getSize(preSize);
      preBox.getCenter(preCenter);
      const sceneMaxDim = Math.max(preSize.x, preSize.y, preSize.z, 1e-4);
      const sceneMaxXZ = Math.max(preSize.x, preSize.z, 1e-4);
      const sceneH = Math.max(preSize.y, 1e-4);
      preStripMaxDim = sceneMaxDim;

      const tmpMeshBox = new THREE.Box3();
      const tmpMeshSize = new THREE.Vector3();
      const nodesToRemove = [];
      const groundCandidates = [];
      let totalVerts = 0;
      let remainingVerts = 0;

      clone.traverse((o) => {
        if (!o.isMesh || !o.geometry) return;
        const posAttr = o.geometry.attributes && o.geometry.attributes.position;
        const vCount = posAttr ? posAttr.count : 0;
        totalVerts += vCount;
        const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];

        if (stripDefaultCube && vCount <= 36) {
          const hasAnyMap = mats.some((m) =>
            Boolean(m && (m.map || m.normalMap || m.emissiveMap || m.roughnessMap))
          );
          tmpMeshBox.setFromObject(o);
          tmpMeshBox.getSize(tmpMeshSize);
          const mx = Math.max(tmpMeshSize.x, tmpMeshSize.y, tmpMeshSize.z);
          const mn = Math.max(1e-5, Math.min(tmpMeshSize.x, tmpMeshSize.y, tmpMeshSize.z));
          const isCubeShape = mx > 1e-4 && mx / mn <= 1.10;
          const isCubeNamed = /^cube(\.\d+)?$/i.test(String(o.name || '').trim());
          if (!hasAnyMap && isCubeShape && (isCubeNamed || mx >= sceneMaxDim * 0.80)) {
            nodesToRemove.push(o);
            return;
          }
        }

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

        // Strip baked flat ground planes / terrain squares at the base of GLB models
        // (checks lower 30% zone because concrete piers/ladders often extend below the baked ground plane)
        if (stripGroundPlane && vCount > 0) {
          tmpMeshBox.setFromObject(o);
          tmpMeshBox.getSize(tmpMeshSize);
          const mXZ = Math.max(tmpMeshSize.x, tmpMeshSize.z);
          const mH = tmpMeshSize.y;
          const sitsInLowerZone =
            tmpMeshBox.min.y <= preBox.min.y + sceneH * 0.24 &&
            tmpMeshBox.max.y <= preBox.min.y + sceneH * 0.30;
          const isFlatSlab = mXZ > 1e-4 && mH <= mXZ * 0.14 && mH <= sceneH * 0.16;
          const matBlob = mats.map((m) => String((m && m.name) || '')).join(' ');
          const nameBlob = `${o.name || ''} ${matBlob}`;
          const isGroundNamed =
            /ground|floor|plane|terrain|snow|landscape|yard|apron|pad|slab|foundation|surface|road|base_plane|concrete|sand|dirt|earth/i.test(
              nameBlob
            );
          const isWideBaseSlab = mXZ >= sceneMaxXZ * 0.50;
          const isThinBottomQuad = vCount <= 64 && mXZ >= sceneMaxXZ * 0.30 && mH <= mXZ * 0.08;

          if (sitsInLowerZone && isFlatSlab && (isGroundNamed || isWideBaseSlab || isThinBottomQuad)) {
            groundCandidates.push({ node: o, vCount });
            return;
          }
        }

        remainingVerts += vCount;
      });

      // Safely remove bottom ground planes (including high-subdivision terrain squares)
      // as long as the main structure remains intact (>= 120 vertices)
      const groundVerts = groundCandidates.reduce((acc, g) => acc + g.vCount, 0);
      if (groundCandidates.length > 0 && totalVerts - groundVerts >= 120) {
        for (let i = 0; i < groundCandidates.length; i++) {
          nodesToRemove.push(groundCandidates[i].node);
        }
      } else {
        remainingVerts += groundVerts;
      }

      for (let i = 0; i < nodesToRemove.length; i++) {
        if (nodesToRemove[i].parent) {
          nodesToRemove[i].parent.remove(nodesToRemove[i]);
        } else {
          nodesToRemove[i].visible = false;
        }
      }

      // Triangle-level fallback: strips flat horizontal ground-plane triangles even if the artist
      // merged the terrain square into the exact same Mesh as the satellite pillars/structure!
      if (stripMergedGroundTris) {
        const tv0 = new THREE.Vector3();
        const tv1 = new THREE.Vector3();
        const tv2 = new THREE.Vector3();
        const lowCeilY = preBox.min.y + sceneH * 0.28;
        const flatTolY = sceneH * 0.045;
        const largeEdgeMin = sceneMaxXZ * 0.22;
        const outerRadMin = sceneMaxXZ * 0.26;

        clone.traverse((o) => {
          if (!o.isMesh || !o.geometry || !o.visible) return;
          const srcPos = o.geometry.attributes && o.geometry.attributes.position;
          if (!srcPos || srcPos.count < 3) return;

          const idxAttr = o.geometry.index;
          const triCount = idxAttr ? Math.floor(idxAttr.count / 3) : Math.floor(srcPos.count / 3);
          const keptIndices = [];
          const usedVert = new Uint8Array(srcPos.count);
          let removedTris = 0;

          for (let t = 0; t < triCount; t++) {
            const i0 = idxAttr ? idxAttr.getX(t * 3) : t * 3;
            const i1 = idxAttr ? idxAttr.getX(t * 3 + 1) : t * 3 + 1;
            const i2 = idxAttr ? idxAttr.getX(t * 3 + 2) : t * 3 + 2;

            tv0.fromBufferAttribute(srcPos, i0).applyMatrix4(o.matrixWorld);
            tv1.fromBufferAttribute(srcPos, i1).applyMatrix4(o.matrixWorld);
            tv2.fromBufferAttribute(srcPos, i2).applyMatrix4(o.matrixWorld);

            const triMaxY = Math.max(tv0.y, tv1.y, tv2.y);
            const triMinY = Math.min(tv0.y, tv1.y, tv2.y);
            const isLowFlat = triMaxY <= lowCeilY && triMaxY - triMinY <= flatTolY;

            if (isLowFlat) {
              const e01 = Math.hypot(tv1.x - tv0.x, tv1.z - tv0.z);
              const e12 = Math.hypot(tv2.x - tv1.x, tv2.z - tv1.z);
              const e20 = Math.hypot(tv0.x - tv2.x, tv0.z - tv2.z);
              const maxEdge = Math.max(e01, e12, e20);
              const cx = (tv0.x + tv1.x + tv2.x) / 3.0;
              const cz = (tv0.z + tv1.z + tv2.z) / 3.0;
              const outerDist = Math.hypot(cx - preCenter.x, cz - preCenter.z);

              if (maxEdge >= largeEdgeMin || outerDist >= outerRadMin) {
                removedTris += 1;
                continue;
              }
            }

            keptIndices.push(i0, i1, i2);
            usedVert[i0] = 1;
            usedVert[i1] = 1;
            usedVert[i2] = 1;
          }

          if (removedTris > 0 && keptIndices.length >= 30) {
            const trimmedGeo = o.geometry.clone();
            trimmedGeo.setIndex(keptIndices);
            const posEdit = trimmedGeo.attributes.position;
            const refIdx = keptIndices[0];
            const rx = posEdit.getX(refIdx);
            const ry = posEdit.getY(refIdx);
            const rz = posEdit.getZ(refIdx);
            // Collapse orphaned ground-plane corner vertices so Box3 bounds hug only the real structure
            for (let v = 0; v < posEdit.count; v++) {
              if (!usedVert[v]) {
                posEdit.setXYZ(v, rx, ry, rz);
              }
            }
            posEdit.needsUpdate = true;
            trimmedGeo.computeBoundingBox();
            trimmedGeo.computeBoundingSphere();
            o.geometry = trimmedGeo;
          }
        });
      }

      if (stripDefaultCube && remainingVerts < 150) {
        console.warn(
          '[spaceDataCenter] Astronaut GLB contained no astronaut mesh after stripping Default Cube -> keeping stylized EMU.'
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

    // Keep consistent visual scale even after stripping wide built-in ground slabs
    const refMaxDim = stripGroundPlane ? Math.max(maxDim, preStripMaxDim * 0.88) : maxDim;
    const sc = targetSize / refMaxDim;
    const wrapper = new THREE.Group();
    clone.scale.setScalar(sc);

    if (alignBottom) {
      clone.position.set(-center.x * sc, -box.min.y * sc, -center.z * sc);
    } else {
      clone.position.set(-center.x * sc, -center.y * sc, -center.z * sc);
    }

    wrapper.add(clone);

    if (addRoofSnowCap) {
      try {
        const glbSnowCap = buildGlbBuildingSnowCap(
          wrapper,
          clone,
          snowMats.snowSkirtMat,
          snowLocalGroundY
        );
        wrapper.add(glbSnowCap);
      } catch (err) {
        console.warn('[spaceDataCenter] GLB snow skirt notice:', err);
      }
    }

    if (upgradeTdrsSolar) {
      try {
        if (!tdrsSolarMaps) tdrsSolarMaps = createNasaSolarCellMaps(useCompactOrbitalMaps);
        upgradeTdrsSolarPanels(wrapper, clone, tdrsSolarMaps, isEco);
      } catch (err) {
        console.warn('[spaceDataCenter] TDRS HD solar upgrade notice:', err);
      }
    }

    if (upgradeGoesRDetail) {
      try {
        if (!tdrsSolarMaps) tdrsSolarMaps = createNasaSolarCellMaps(useCompactOrbitalMaps);
        if (!nasaMliMaps) nasaMliMaps = createNasaMliFoilMaps(useCompactOrbitalMaps);
        if (!nasaHullMaps) nasaHullMaps = createNasaAerospaceHullMaps(useCompactOrbitalMaps);
        upgradeGoesRSatelliteMaterials(wrapper, clone, {
          solarMaps: tdrsSolarMaps,
          mliMaps: nasaMliMaps,
          hullMaps: nasaHullMaps,
          isEco
        });
      } catch (err) {
        console.warn('[spaceDataCenter] GOES-R HD PBR upgrade notice:', err);
      }
    }

    if (enhanceDataCenterSolar) {
      try {
        if (!tdrsSolarMaps) tdrsSolarMaps = createNasaSolarCellMaps(useCompactOrbitalMaps);
        enhanceDataCenterSolarArrays(wrapper, clone, tdrsSolarMaps, isEco);
      } catch (err) {
        console.warn('[spaceDataCenter] Space Data Center solar glint notice:', err);
      }
    }

    wrapper.rotation.set(rotX, rotY, rotZ);

    // Keep 100% original GLB PBR materials for astronaut (zero artificial orange/blue override)
    if (isAstronaut) {
      applyZeroGNeutralPosture(clone);
    }

    clone.traverse((o) => {
      if (o.isMesh && o.geometry) {
        ensureWebGpuAlignedGeometry(o.geometry, false);
      }
      if (o.isMesh && o.material) {
        o.castShadow = false;
        o.receiveShadow = false;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (m.map) {
            if (m.map.isCompressedTexture) {
              const hasMips = Array.isArray(m.map.mipmaps) && m.map.mipmaps.length > 1;
              m.map.generateMipmaps = false;
              m.map.minFilter = hasMips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter;
              m.map.anisotropy = hasMips && !isEco ? 4 : 1;
            } else {
              m.map.anisotropy = isEco ? 1 : Math.max(m.map.anisotropy || 1, 4);
            }
          }
          if (isAstronaut && typeof m.envMapIntensity === 'number') {
            m.envMapIntensity = Math.max(m.envMapIntensity, 1.05);
          }
          if (minEnvIntensity > 0.0 && typeof m.envMapIntensity === 'number') {
            m.envMapIntensity = Math.max(m.envMapIntensity, minEnvIntensity);
          }
        });
      }
    });

    // ECO skips per-mesh TSL snow node conversion on complex GLBs (huge FPS win on Intel UHD!)
    if (applySnow && !isEco) {
      applyAlpineSnowToObject(clone, {
        snowAmount,
        snowBaseY,
        baseDriftHeight,
        baseSnowStrength,
        snowEmissiveScale
      });
    }

    if (deferGpuWarmup) {
      enqueueGpuWarmup({ wrapper, mount, fallbackObj });
      return true;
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
    // ECO scales Earth maps to 2K (cuts VRAM/bandwidth by 93% on integrated PCs);
    // HIGH & ULTRA keep 100% Native Original 8K (8192px) untouched!
    const isSoftwareFallback = Boolean(
      state && state.deviceTierInfo && state.deviceTierInfo.isSoftwareGpu
    );
    const maxTexDim = isEco ? 2048 : isSoftwareFallback ? 4096 : 8192;
    const maxCloudDim = isEco ? 2048 : isSoftwareFallback ? 4096 : 8192;
    const maxNightDim = isEco ? 1024 : isSoftwareFallback ? 4096 : 8192;

    const primStats = primary.mat && primary.mat.map ? probeTextureStats(primary.mat.map) : null;
    if (primStats && primStats.isBlankSolid) {
      console.warn('[spaceDataCenter] earth_8k.glb primary map is blank solid -> keeping procedural IMAX Earth.');
      return false;
    }

    let attachedSurface = false;
    let attachedCloudCount = 0;

    // Pre-hydrate primary 8K cloud texture first so Earth's surface shader can cast
    // pixel-locked parallax cloud shadows onto oceans & continents below!
    let sharedSafeCloudTex = null;
    let sharedCloudSrcRef = null;
    for (let i = 0; i < meshEntries.length; i++) {
      const e = meshEntries[i];
      const isOffCenter = e.center.distanceTo(pCenter) > pDiam * 0.22;
      const isOuterShell =
        e.obj !== primary.obj && e.diam > pDiam * 1.001 && e.diam < pDiam * 1.08;
      const isValidCloud =
        e.obj !== primary.obj &&
        !e.isMoon &&
        !e.isAtmo &&
        !isOffCenter &&
        e.vertCount >= 120 &&
        e.aspect <= 1.26 &&
        e.hasColorTex &&
        (e.isCloud || e.isTransparentMat || isOuterShell);
      if (!isValidCloud) continue;
      const cSrc = (e.mat && e.mat.alphaMap) || (e.mat && e.mat.map) || null;
      const cSt = cSrc ? probeTextureStats(cSrc) : null;
      if (cSrc && !(cSt && cSt.isBlankSolid)) {
        await yieldNextFrame();
        if (isDisposed) return false;
        sharedCloudSrcRef = cSrc;
        sharedSafeCloudTex = configureSharpPlanetaryTexture(
          await maybeDownscaleTextureAsync(cSrc, maxCloudDim),
          isEco
        );
        break;
      }
    }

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
          let safeCloudTex = sharedSafeCloudTex;
          if (!safeCloudTex || cloudSrc !== sharedCloudSrcRef) {
            await yieldNextFrame();
            if (isDisposed) return false;
            safeCloudTex = configureSharpPlanetaryTexture(
              await maybeDownscaleTextureAsync(cloudSrc, maxCloudDim),
              isEco
            );
          }
          const cldBundle = createTslImaxCloudMaterial({
            cloudTex: safeCloudTex,
            detailTex: cumulusTex,
            uSunDir: uEarthSunDir,
            uVis: uCloudVis,
            isEco
          });
          ensureWebGpuAlignedGeometry(e.obj.geometry, false);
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
          const safeAlb = configureSharpPlanetaryTexture(
            await maybeDownscaleTextureAsync(rawMap, maxTexDim),
            isEco
          );
          await yieldNextFrame();
          if (isDisposed) return false;
          const safeNight = rawNight
            ? configureSharpPlanetaryTexture(
                await maybeDownscaleTextureAsync(rawNight, maxNightDim),
                isEco
              )
            : null;
          const surfBundle = createTslGlbEarthSurfaceMaterial({
            mapTex: safeAlb,
            nightTex: safeNight,
            cloudTex: sharedSafeCloudTex,
            detailTex: cumulusTex,
            uSunDir: uEarthSunDir,
            uAtmoVeilCol: uEarthAtmoVeilCol,
            uAtmoVeilAmt: uEarthAtmoVeilAmt,
            isEco
          });
          ensureWebGpuAlignedGeometry(e.obj.geometry, false);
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

    enqueueGpuWarmup({
      wrapper: earthWrapper,
      mount: earthSpinGroup,
      onCommit: () => {
        earthMesh.visible = false;
        if (attachedCloudCount > 0) {
          earthCloudMesh.visible = false;
        }
        earthSpinGroup.add(earthWrapper);
      }
    });
    return true;
  }

  // True 3-Wave Progressive Asset Hydration State:
  //   • Wave 1 (Immediate Boot): Everest Ground Complex (OGS, Operations Building, Dish)
  //     so Pearl Gate unlocks "GO" rapidly while showing the live 3D summit behind glass
  //   • Wave 2 (Background / Prologue): Orbital Hero Fleet (TDRS, Space Data Center, Astronaut)
  //   • Wave 3 (Background / Stage 1–2): Companion Relays (GOES-R, Landsat 8) & Native 8K Earth
  let wave1Done = false;
  let wave2Done = false;
  let wave3Done = false;
  let orbitalHydrationPromise = null;

  const groundReadyPromise = (async () => {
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
              rotY: typeof assetCfg.ogsRotY === 'number' ? assetCfg.ogsRotY : -1.52,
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
              stripGroundPlane: true,
              applySnow: true,
              snowAmount: 0.18,
              snowBaseY: 14.42,
              addRoofSnowCap: true,
              snowLocalGroundY: 0.14
            })
          )
        );
      }
      const satelliteDishUrl =
        assetCfg.satelliteDish || encodeURI('./assets/satellite.glb');
      if (satelliteDishUrl) {
        wave1Tasks.push(
          loadGlbCached(satelliteDishUrl).then((gltf) =>
            normalizeAndAttachGlb({
              gltf,
              mount: satelliteDishMount,
              fallbackObj: fallbackSatelliteDish,
              targetSize: Number(assetCfg.satelliteDishSize) || 13.5,
              rotY:
                typeof assetCfg.satelliteDishRotY === 'number'
                  ? assetCfg.satelliteDishRotY
                  : -0.55,
              alignBottom: true,
              stripDefaultCube: true,
              stripGroundPlane: true,
              stripMergedGroundTris: true,
              minEnvIntensity: 1.28,
              applySnow: true,
              snowAmount: 0.08,
              snowBaseY: 14.42,
              baseDriftHeight: 0.0,
              baseSnowStrength: 0.0,
              snowEmissiveScale: 0.14
            })
          )
        );
      }

      await Promise.allSettled(wave1Tasks);
    } catch (err) {
      console.warn('[spaceDataCenter] Wave-1 ground hydration notice:', err);
    } finally {
      wave1Done = true;
    }
  })();

  function beginOrbitalHydration() {
    if (orbitalHydrationPromise) return orbitalHydrationPromise;
    orbitalHydrationPromise = (async () => {
      try {
        await groundReadyPromise;
        if (isDisposed) return;
        await yieldNextFrame();
        // Hydrate procedural orbital PBR maps across staggered frames before attaching Wave 2 & 3
        await ensureOrbitalPbrMapsAsync();
        if (isDisposed) return;

        // Wave 2: Hero Orbital Fleet (TDRS, Space Data Center, Sunlit EVA Astronaut)
        const wave2Tasks = [];
        if (assetCfg.gateway) {
          wave2Tasks.push(
            loadGlbCached(assetCfg.gateway).then(async (gltf) => {
              await yieldNextFrame();
              return normalizeAndAttachGlb({
                gltf,
                mount: gatewayMount,
                fallbackObj: fallbackGateway,
                targetSize: Number(assetCfg.gatewaySize) || 22.0,
                rotX: typeof assetCfg.gatewayRotX === 'number' ? assetCfg.gatewayRotX : 2.55,
                rotY: typeof assetCfg.gatewayRotY === 'number' ? assetCfg.gatewayRotY : 0.0,
                minEnvIntensity: 1.15,
                upgradeTdrsSolar: true,
                deferGpuWarmup: true
              });
            })
          );
        }
        if (assetCfg.dataCenter) {
          wave2Tasks.push(
            loadGlbCached(assetCfg.dataCenter).then(async (gltf) => {
              await yieldNextFrame();
              return normalizeAndAttachGlb({
                gltf,
                mount: dataCenterMount,
                fallbackObj: fallbackDataCenter,
                targetSize: Number(assetCfg.dataCenterSize) || 42.0,
                minEnvIntensity: 1.25,
                enhanceDataCenterSolar: true,
                deferGpuWarmup: true
              });
            })
          );
        }
        const astronautUrl =
          assetCfg.astronaut || encodeURI('./assets/astronaut_clean.glb');
        if (astronautUrl) {
          wave2Tasks.push(
            loadGlbCached(astronautUrl).then(async (gltf) => {
              await yieldNextFrame();
              return normalizeAndAttachGlb({
                gltf,
                mount: astronautMount,
                fallbackObj: fallbackAstronaut,
                targetSize: astronautSize,
                rotY: typeof assetCfg.astronautRotY === 'number' ? assetCfg.astronautRotY : 0,
                stripFlagMaterials: true,
                stripDefaultCube: true,
                isAstronaut: true,
                deferGpuWarmup: true
              });
            })
          );
        }

        await Promise.allSettled(wave2Tasks);
        wave2Done = true;
        if (isDisposed) return;
        await yieldNextFrame();

        // Wave 3: Companion Relays (GOES-R, Landsat 8) & Native 8K Earth
        const wave3Tasks = [];
        if (assetCfg.relay) {
          wave3Tasks.push(
            loadGlbCached(assetCfg.relay).then(async (gltf) => {
              await yieldNextFrame();
              normalizeAndAttachGlb({
                gltf,
                mount: relay1Mount,
                fallbackObj: fallbackRelay1,
                targetSize: Number(assetCfg.relaySize) || 16.5,
                minEnvIntensity: 1.25,
                upgradeGoesRDetail: true,
                deferGpuWarmup: true
              });
              await yieldNextFrame();
              if (isDisposed) return;
              normalizeAndAttachGlb({
                gltf,
                mount: relay2Mount,
                fallbackObj: fallbackRelay2,
                targetSize: Number(assetCfg.relaySize) || 16.5,
                minEnvIntensity: 1.32,
                upgradeGoesRDetail: true,
                deferGpuWarmup: true
              });
            })
          );
        }
        if (Array.isArray(assetCfg.orbiting)) {
          assetCfg.orbiting.forEach((orbUrl, idx) => {
            const om = orbiterMounts[idx];
            if (!om || !orbUrl) return;
            wave3Tasks.push(
              loadGlbCached(orbUrl).then(async (gltf) => {
                await yieldNextFrame();
                return normalizeAndAttachGlb({
                  gltf,
                  mount: om.mount,
                  fallbackObj: om.fallback,
                  targetSize: Number(assetCfg.orbitingSize) || 11.5,
                  minEnvIntensity: 1.20,
                  upgradeGoesRDetail: true,
                  deferGpuWarmup: true
                });
              })
            );
          });
        }
        if (assetCfg.earth) {
          wave3Tasks.push(attachRealEarthGlb(assetCfg.earth));
        }

        await Promise.allSettled(wave3Tasks);
      } catch (err) {
        console.warn('[spaceDataCenter] Progressive orbital hydration notice:', err);
      } finally {
        wave3Done = true;
      }
    })();
    return orbitalHydrationPromise;
  }

  // Gently auto-stream Wave 2 & Wave 3 in the background 220ms after Ground Complex unlocks GO
  groundReadyPromise.then(() => {
    if (!isDisposed) {
      setTimeout(() => {
        if (!isDisposed) beginOrbitalHydration();
      }, 220);
    }
  });

  // --------------------------------------------------------------------------
  // 10F. PUBLIC LIFECYCLE CONTROLLERS (100% API-COMPATIBLE WITH src/main.js)
  // --------------------------------------------------------------------------
  function updateIdle({ dt, t, cameraPos, chargeProgress }) {
    void dt;
    void cameraPos;
    groundGroup.visible = true;
    groundGroup.scale.setScalar(1.0);
    spaceGroup.visible = false;
    spaceGroup.scale.setScalar(0.0001);

    // Keep artificial cyan point light off in sunlit alpine daylight
    dishLight.intensity = 0.0;
    tdrsEarthshineLight.intensity = 0.0;
    userHubAndFiber.update(t, chargeProgress * 0.65);
    cloudBreachSys.update({ t, cloudBreach: 0.0, uplinkPower: 0.0, deckVis: 0.0, spaceCool: 0.0 });
    uRayleighVis.value = 0.0;
    uEarthAtmoVeilAmt.value = 1.0;
    starMat.opacity = 0.0;
    uplinkBeam.update(t, 0.0, 0.0);
    beaconBeam.visible = false;
    beaconMat.opacity = 0.0;
    returnBeam.update(t, 0.0, 0.0);
    oislBeams.forEach((b) => b.update(t, 0.0, 0.0));
    astrYawInit = false;
    astrColdGasRcs.update(0.0, 0.0, 0.0);
    dcNavBeacons.update(0.0, 0.0);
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
    oislHops = null,
    returnBeamPower = 0.0
  }) {
    const safeDt = Math.min(0.05, Math.max(0.001, Number(dt) || 0.016));
    const camY = cameraPos ? cameraPos.y : 20.0;

    // Guarantee all loaded orbital GLBs are attached into their real mounts before ascent reveal
    if (camY > 56.0 && (activeWarmup || warmupQueue.length > 0)) {
      flushWarmupQueueImmediate();
    }

    const gVis = camY < 118.0 && spaceFade > 0.02;
    groundGroup.visible = gVis;
    groundGroup.scale.setScalar(gVis ? 1.0 : 0.0001);
    if (gVis) {
      // Natural sunlit alpine lighting only (eliminates artificial cyan glow on satellite gimbal)
      dishLight.intensity = 0.0;
      userHubAndFiber.update(t, fiberPower);
    } else {
      dishLight.intensity = 0.0;
    }

    // Extended smooth cloud-breach fade & twilight cooling as camera climbs into upper atmosphere
    const cloudSpaceCool = smoother01((camY - 50.0) / 56.0);
    const cloudDeckVis =
      smoother01((camY - 22.0) / 14.0) * (1.0 - smoother01((camY - 72.0) / 46.0)) * spaceFade;
    cloudBreachSys.update({
      t,
      cloudBreach,
      uplinkPower,
      deckVis: cloudDeckVis,
      spaceCool: cloudSpaceCool
    });

    // Staggered, silky atmospheric-to-orbital dissolves (NO sudden pop of Earth, Rayleigh limb, or stars!)
    const sReveal = clamp01(spaceFade) * smoother01((camY - 38.0) / 86.0);
    const earthReveal = clamp01(spaceFade) * smoother01((camY - 44.0) / 76.0);
    const limbReveal = clamp01(spaceFade) * smoother01((camY - 56.0) / 84.0);
    const starReveal = clamp01(spaceFade) * smoother01((camY - 76.0) / 74.0);
    const sunReveal = clamp01(spaceFade) * smoother01((camY - 68.0) / 76.0);
    // Keep orbital spacecraft hidden during low daytime blue-sky ascent (00:06),
    // revealing TDRS first and staggering each fleet vessel across ascent altitudes
    // so zero single-frame draw-call burst occurs at the TDRS -> 360° orbit handoff!
    const gatewayReveal = clamp01(spaceFade) * smoother01((camY - 66.0) / 24.0);
    const dcReveal = clamp01(spaceFade) * smoother01((camY - 72.0) / 30.0);
    const astrReveal = clamp01(spaceFade) * smoother01((camY - 78.0) / 32.0);
    const relay1Reveal = clamp01(spaceFade) * smoother01((camY - 82.0) / 34.0);
    const relay2Reveal = clamp01(spaceFade) * smoother01((camY - 86.0) / 34.0);
    const orbiterReveal = clamp01(spaceFade) * smoother01((camY - 90.0) / 34.0);
    const fleetReveal = dcReveal;

    const spaceActive = sReveal > 0.008;
    spaceGroup.visible = spaceActive;
    spaceGroup.scale.setScalar(spaceActive ? 1.0 : 0.0001);

    uplinkBeam.update(t, uplinkPower * spaceFade, Math.max(sonicShock, cloudBreach * 0.45));
    beaconBeam.visible = beaconPower > 0.01 && spaceFade > 0.01;
    beaconMat.opacity = clamp01(beaconPower) * spaceFade * (0.42 + 0.16 * Math.sin(t * 16.0));

    if (spaceActive) {
      earthSpinGroup.rotation.y = -1.95 + t * 0.0048;
      // Lock clouds 1:1 with Earth rotation during the 52s LEO pass so parallax cloud shadows
      // stay pixel-locked directly beneath every cyclone & cloud formation!
      earthCloudMesh.rotation.y = 0.0;
      uCloudVis.value = earthReveal;
      uRayleighVis.value = limbReveal;
      uEarthAtmoVeilAmt.value = 1.0 - earthReveal;
      uEarthAtmoVeilCol.value
        .copy(cVeilDay)
        .lerp(cVeilStrato, smoother01((camY - 32.0) / 42.0))
        .lerp(cVeilMeso, smoother01((camY - 64.0) / 46.0))
        .lerp(cVeilSpace, smoother01((camY - 98.0) / 52.0));
      starMat.opacity = 0.28 * starReveal;
      for (let i = 0; i < glbCloudMeshes.length; i++) {
        glbCloudMeshes[i].mesh.rotation.y = 0.0;
      }

      gatewayMount.visible = gatewayReveal > 0.01;
      gatewayMount.position.y = GATEWAY_SAT_POS.y + Math.sin(t * 0.55) * 0.24;
      if (tdrsEarthshineLight.visible) {
        tdrsEarthshineLight.intensity = gatewayReveal * 15.0;
      }

      dataCenterMount.visible = dcReveal > 0.01;
      dcOpticalBooms.visible = dcReveal > 0.01;
      astronautPivot.visible = astrReveal > 0.01;
      evaTether.group.visible = astrReveal > 0.01;
      relay1Mount.visible = relay1Reveal > 0.01;
      relay2Mount.visible = relay2Reveal > 0.01;

      const dcBobY = Math.cos(t * 0.42) * 0.22;
      dataCenterMount.position.y = DATA_CENTER_POS.y + dcBobY;
      dcOpticalBooms.position.y = dcBobY;
      dcNavBeacons.update(t, dcReveal);

      // Realistic Zero-G EVA Spacewalk float + Intimate Eye-Contact Gaze Lock:
      //   • As camera glides close for Stage 5 eye-contact, drift calms serenely and
      //     the astronaut's gold visor locks dead-on into the viewer's lens!
      const liveCamPos = camera && camera.position ? camera.position : cameraPos;
      const proxDist = liveCamPos
        ? Math.hypot(
            liveCamPos.x - ASTRONAUT_BASE_POS.x,
            liveCamPos.y - (ASTRONAUT_BASE_POS.y + 2.3),
            liveCamPos.z - ASTRONAUT_BASE_POS.z
          )
        : 40.0;
      const eyeContactProx = smoother01((24.0 - proxDist) / 14.0);
      const driftCalm = 1.0 - eyeContactProx * 0.68;

      const astrX =
        ASTRONAUT_BASE_POS.x + (Math.sin(t * 0.24) * 0.72 + Math.cos(t * 0.13) * 0.24) * driftCalm;
      const astrY =
        ASTRONAUT_BASE_POS.y + (Math.cos(t * 0.31) * 0.68 + Math.sin(t * 0.16) * 0.20) * driftCalm;
      const astrZ =
        ASTRONAUT_BASE_POS.z + Math.sin(t * 0.19 + 1.1) * 0.56 * driftCalm;
      astronautPivot.position.set(astrX, astrY, astrZ);

      let targetAstrYaw = ASTRONAUT_FACE_DC_YAW;
      let targetAstrPitch = -0.14;
      if (liveCamPos) {
        const dxCam = liveCamPos.x - astrX;
        const dyVisor = liveCamPos.y - (astrY + 2.25);
        const dzCam = liveCamPos.z - astrZ;
        const horizCam = Math.max(1.0, Math.hypot(dxCam, dzCam));
        // Fade side-glance (+0.14 rad) smoothly to 0.00 rad for direct dead-center eye contact!
        const glanceOffset = 0.14 * (1.0 - eyeContactProx);
        targetAstrYaw = Math.atan2(dxCam, dzCam) + glanceOffset;
        targetAstrPitch = Math.max(
          -0.34,
          Math.min(0.28, -Math.atan2(dyVisor, horizCam) * (0.72 + eyeContactProx * 0.24))
        );
      }

      let turnActivity = 0.0;
      if (!astrYawInit) {
        astrSmoothYaw = targetAstrYaw;
        astrSmoothPitch = targetAstrPitch;
        astrYawInit = true;
      } else {
        let yawDelta = targetAstrYaw - astrSmoothYaw;
        while (yawDelta > Math.PI) yawDelta -= Math.PI * 2.0;
        while (yawDelta < -Math.PI) yawDelta += Math.PI * 2.0;
        turnActivity = clamp01(Math.abs(yawDelta) * 1.8);
        const gazeTrackRate = 3.0 + eyeContactProx * 2.4;
        astrSmoothYaw += yawDelta * (1.0 - Math.exp(-safeDt * gazeTrackRate));
        astrSmoothPitch +=
          (targetAstrPitch - astrSmoothPitch) * (1.0 - Math.exp(-safeDt * (2.6 + eyeContactProx * 2.0)));
      }

      const poiseScale = 1.0 - eyeContactProx * 0.58;
      astronautPivot.rotation.set(
        astrSmoothPitch + Math.sin(t * 0.27) * 0.055 * poiseScale,
        astrSmoothYaw + Math.sin(t * 0.17) * 0.050 * poiseScale,
        (0.12 + Math.cos(t * 0.22 + 0.5) * 0.070) * poiseScale
      );

      astrColdGasRcs.update(t, astrReveal, turnActivity);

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

      const lampPulse = 0.32 + 0.08 * Math.sin(t * 1.9);
      for (let i = 0; i < astrLampSprites.length; i++) {
        astrLampSprites[i].mat.opacity = lampPulse * sReveal;
      }
      astrRimHaloMat.opacity = 0.08 * sReveal;

      relay1Mount.rotation.y = t * 0.14;
      // Heroic 3/4 dynamic orientation on GOES-R (RELAY_2) so quilted gold MLI bus,
      // optical instruments & HD solar wing slice cleanly past the camera lens!
      relay2Mount.rotation.set(0.20, -0.78 - t * 0.045, -0.14);

      for (let i = 0; i < orbiterMounts.length; i++) {
        const om = orbiterMounts[i];
        om.mount.visible = orbiterReveal > 0.01;
        const a = om.angle + t * om.speed;
        om.mount.position.set(
          DATA_CENTER_POS.x + Math.cos(a) * om.radius,
          om.yBase + Math.sin(a * 1.5) * 3.5,
          DATA_CENTER_POS.z + Math.sin(a) * om.radius
        );
        om.mount.rotation.y = -a + Math.PI * 0.5;
      }

      // Sequential 3-Hop OISL Cascade (TDRS -> Space Data Center -> Relays -> Cross-Mesh)
      // Staggers GPU activation across frames & shoots each beam physically from TX -> RX!
      for (let i = 0; i < oislBeams.length; i++) {
        const hop = Array.isArray(oislHops) && oislHops[i] ? oislHops[i] : null;
        const hopPow = (hop ? clamp01(hop.power) : clamp01(oislPower)) * fleetReveal;
        const hopExt = hop ? clamp01(hop.extend) : 1.0;
        oislBeams[i].update(t, hopPow, 0.0, hopExt);
      }
      returnBeam.update(t, clamp01(returnBeamPower) * sReveal, clamp01(returnBeamPower) * 0.35);

      sunSystem.update({
        t,
        camera,
        earthCenter,
        earthRadius,
        spaceVis: sunReveal
      });
    } else {
      uRayleighVis.value = 0.0;
      uEarthAtmoVeilAmt.value = 1.0;
      starMat.opacity = 0.0;
      tdrsEarthshineLight.intensity = 0.0;
      returnBeam.update(t, 0.0, 0.0);
      oislBeams.forEach((b) => b.update(t, 0.0, 0.0));
      astrColdGasRcs.update(t, 0.0, 0.0);
      dcNavBeacons.update(t, 0.0);
      sunSystem.update({ t, camera, earthCenter, earthRadius, spaceVis: 0.0 });
    }
  }

  function updateCinema() {
    groundGroup.visible = false;
    groundGroup.scale.setScalar(0.0001);
    spaceGroup.visible = false;
    spaceGroup.scale.setScalar(0.0001);
    dishLight.intensity = 0.0;
    tdrsEarthshineLight.intensity = 0.0;
    cloudBreachSys.update({ t: 0.0, cloudBreach: 0.0, uplinkPower: 0.0, deckVis: 0.0, spaceCool: 0.0 });
    uRayleighVis.value = 0.0;
    uEarthAtmoVeilAmt.value = 1.0;
    starMat.opacity = 0.0;
    uplinkBeam.update(0.0, 0.0, 0.0);
    beaconBeam.visible = false;
    beaconMat.opacity = 0.0;
    returnBeam.update(0.0, 0.0, 0.0);
    oislBeams.forEach((b) => b.update(0.0, 0.0, 0.0));
    astrColdGasRcs.update(0.0, 0.0, 0.0);
    dcNavBeacons.update(0.0, 0.0);
    sunSystem.update({ t: 0.0, camera, earthCenter, earthRadius, spaceVis: 0.0 });
  }

  function setWarmupVisible(enabled = true) {
    const on = Boolean(enabled);
    spaceGroup.visible = on;
    spaceGroup.scale.setScalar(on ? 1.0 : 0.0001);
    gatewayMount.visible = on;
    dataCenterMount.visible = on;
    dcOpticalBooms.visible = on;
    dcNavBeacons.group.visible = on;
    astronautPivot.visible = on;
    astrColdGasRcs.group.visible = on;
    evaTether.group.visible = on;
    relay1Mount.visible = on;
    relay2Mount.visible = on;
    for (let i = 0; i < orbiterMounts.length; i++) {
      orbiterMounts[i].mount.visible = on;
    }
    cloudBreachSys.group.visible = on;
    beaconBeam.visible = on;
    beaconMat.opacity = on ? 0.2 : 0.0;
    uplinkBeam.update(0.0, on ? 0.25 : 0.0, 0.0, 1.0);
    returnBeam.update(0.0, on ? 0.25 : 0.0, 0.0, 1.0);
    for (let i = 0; i < oislBeams.length; i++) {
      oislBeams[i].update(0.0, on ? 0.25 : 0.0, 0.0, 1.0);
    }
  }

  function getSunGlare() {
    return sunSystem.getGlare();
  }

  function dispose() {
    isDisposed = true;
    warmupQueue.length = 0;
    activeWarmup = null;
    try {
      flareTex.dispose();
      cumulusTex.dispose();
      billowTex.dispose();
      coldGasPlumeTex.dispose();
      alpineSnowTex.dispose();
      groundShadowTex.dispose();
      if (tdrsSolarMaps) tdrsSolarMaps.dispose();
      if (nasaMliMaps) nasaMliMaps.dispose();
      if (nasaHullMaps) nasaHullMaps.dispose();
      if (dracoLoader && typeof dracoLoader.dispose === 'function') dracoLoader.dispose();
      if (ktx2Loader && typeof ktx2Loader.dispose === 'function') ktx2Loader.dispose();
      snowMats.dispose();
      procEarthMaps.albedoTex.dispose();
      procEarthMaps.maskTex.dispose();
      procEarthMaps.cloudTex.dispose();
      cloudBreachSys.dispose();
      sunSystem.dispose();
      [groundGroup, spaceGroup, warmupStagingGroup, uplinkBeam.group].forEach((grp) => {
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
      scene.remove(groundGroup);
      scene.remove(spaceGroup);
      scene.remove(warmupStagingGroup);
      scene.remove(cloudBreachSys.group);
      scene.remove(uplinkBeam.group);
      scene.remove(beaconBeam);
      scene.remove(dishLight);
      scene.remove(tdrsEarthshineLight);
      if (uplinkBeam.impactLight) scene.remove(uplinkBeam.impactLight);
      if (returnBeam.impactLight) scene.remove(returnBeam.impactLight);
    } catch (_) {}
  }

  return {
    groundGroup,
    spaceGroup,
    waitForReady: () => groundReadyPromise,
    waitForWave1Ready: () => groundReadyPromise,
    waitForGroundReady: () => groundReadyPromise,
    waitForAllReady: () => beginOrbitalHydration(),
    startBackgroundWaves: () => beginOrbitalHydration(),
    beginOrbitalHydration,
    isKtx2Ready: () => ktx2Ready,
    getHydrationProgress: () => ({ wave1Done, wave2Done, wave3Done }),
    setWarmupVisible,
    tickWarmup,
    updateIdle,
    updateLaunch,
    updateCinema,
    getSunGlare,
    dispose
  };
}
