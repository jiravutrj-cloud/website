/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6.5 of 10 — Engineering-Grade
 *           PBR OGS Observatory, NASA-Class Satellites & Space Data Center,
 *           Specular-Ocean TSL Earth & 4-Layer Volumetric Fresnel TSL Lasers)
 * Build   : BUILD 19:61 (100% Clean — Single earthVis, IMAX Galaxy & Full OGS)
 * Purpose : Eliminates every CAD/plastic/floating artifact seen in BUILD 18:00:
 *             1. ZERO FLOATING OGS CONE (00:20–00:30):
 *                  • Removes the old floating grey cone (`rockApron` / `hubFooting`)
 *                    permanently! Embeds reinforced concrete retaining plinths,
 *                    structural buttresses, weathered alpine granite boulders,
 *                    and snowdrift aprons directly into the sculpted DEM bench
 *                    created by everestWorld.js (y = 14.12 / y = 5.15).
 *             2. ENGINEERING-GRADE PBR STRUCTURES + OPTIONAL REAL .GLB LOADER:
 *                  • Procedural Panel-Seam / Rivet Normal & Roughness maps for
 *                    OGS Dome, Adaptive Optics Lab, Medical Hub, LCRD-Class
 *                    Gateway Satellite & ISS/Axiom-Class Modular Space Data
 *                    Center (cross-braced open truss spine, Kapton MLI crinkled
 *                    gold foil bump map, cryo radiators, thruster quads, star
 *                    trackers & segmented photovoltaic wings).
 *                  • Optional zero-overhead GLTFLoader hook (`window.__COERJ_GLB_ASSETS`)
 *                    allowing instant swap-in of real NASA/Observatory .glb models.
 *             3. ZERO FAKE BLUE BALL BEHIND SATELLITE & NASA-CLASS EARTH (00:37):
 *                  • Removes the blurry 2D blue halo orb behind the Gateway
 *                    Satellite and the oversized 2D Earth wash sprite.
 *                  • TSL Day/Night Earth with Solar Specular Ocean Glint, Night
 *                    City Nodes, separate Cloud Deck, and a razor-thin TSL
 *                    Fresnel Rayleigh Limb in pitch-black NASA space vacuum!
 *             4. 4-LAYER VOLUMETRIC TSL LASER ENERGY STACK (00:30–00:52):
 *                  • True View-Dependent Fresnel Edge Falloff `pow(|N·V|, 3.5+)`
 *                    + HDR Core (zero hard plastic neon edges & zero sharp cones!)
 *                  • High-Speed Optical Modulation Data Pulses + 3D Gyroid Flow
 *                  • OGS Dome Opening Shockwave Ring + Atmospheric Snow Scatter
 *                  • IMAX Anamorphic Horizontal Lens Flares & Photon Impact Sparks
 *                    at every optical aperture & OISL junction!
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
  texture,
  positionWorld,
  normalWorld,
  cameraPosition,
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
  max
} from 'three/tsl';

// Unified Master Sun Vector (+0.76, +0.27, -0.34) locked across all modules
const MASTER_SUN_VEC = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

// WGSL-Safe Descending Smoothstep (strictly enforces edge0 < edge1)
const revSmoothstep = (low, high, x) => float(1.0).sub(smoothstep(low, high, x));

// Shared 3D Spatial Anchor Coordinates locked 1:1 with cameraDirector.js & everestWorld.js
export const SPACE_CONSTANTS = Object.freeze({
  DOCK_BASE: new THREE.Vector3(0.0, 125.0, 250.0),
  TELEPORT_BASE: new THREE.Vector3(0.0, 14.5, 122.0),
  OGS_DOME_POS: new THREE.Vector3(-2.5, 14.5, 121.0),
  AO_PAT_LAB_POS: new THREE.Vector3(9.4, 14.5, 126.2),
  USER_HUB_POS: new THREE.Vector3(-42.0, 5.5, 166.0),
  GATEWAY_SAT_POS: new THREE.Vector3(-12.0, 152.0, 120.0),
  DATA_CENTER_POS: new THREE.Vector3(24.0, 162.0, 114.0),
  OPT_EMITTER_POS: new THREE.Vector3(-2.5, 22.8, 121.0),
  BEACON_EMITTER_POS: new THREE.Vector3(-0.3, 22.4, 121.6),
  // Collinear 29.25° Atmospheric Entry Impact Point directly inside Earth's cloud deck
  EARTH_ATMO_RETURN_IMPACT: new THREE.Vector3(10.41, 104.72, 13.34),
  // Unbroken 29.25° Grazing Ray Endpoint -> Diamond Heart Core
  EVEREST_RETURN_ENTRY: new THREE.Vector3(0.0, 14.2, -148.0),
  GRAZING_RETURN_TARGET: new THREE.Vector3(0.0, 14.2, -148.0)
});

// ============================================================================
// 1. DETERMINISTIC NOISE & ENGINEERING-GRADE PROCEDURAL PBR TEXTURES
// ============================================================================
function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
}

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
    const nx = x * 1.92 - y * 0.68 + 4.3;
    const ny = x * 0.68 + y * 1.92 + 7.1;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return val;
}

/**
 * Generates an IMAX Horizontal Anamorphic Optical Lens Flare sprite texture
 * (razor-thin cinema streak + tight bright aperture star) used at every laser
 * emitter & satellite transceiver instead of giant blurry round glow blobs!
 */
function createAnamorphicApertureFlareTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 128);

  // Razor-thin wide anamorphic horizontal streak
  const hGrad = ctx.createLinearGradient(0, 64, 256, 64);
  hGrad.addColorStop(0.00, 'rgba(56, 189, 248, 0.0)');
  hGrad.addColorStop(0.18, 'rgba(56, 189, 248, 0.24)');
  hGrad.addColorStop(0.45, 'rgba(224, 248, 255, 0.90)');
  hGrad.addColorStop(0.50, 'rgba(255, 255, 255, 1.0)');
  hGrad.addColorStop(0.55, 'rgba(224, 248, 255, 0.90)');
  hGrad.addColorStop(0.82, 'rgba(56, 189, 248, 0.24)');
  hGrad.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.ellipse(128, 64, 126, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Secondary subtle vertical diffraction spike
  const vGrad = ctx.createLinearGradient(128, 12, 128, 116);
  vGrad.addColorStop(0.00, 'rgba(186, 230, 253, 0.0)');
  vGrad.addColorStop(0.44, 'rgba(224, 248, 255, 0.52)');
  vGrad.addColorStop(0.50, 'rgba(255, 255, 255, 0.92)');
  vGrad.addColorStop(0.56, 'rgba(224, 248, 255, 0.52)');
  vGrad.addColorStop(1.00, 'rgba(186, 230, 253, 0.0)');
  ctx.fillStyle = vGrad;
  ctx.beginPath();
  ctx.ellipse(128, 64, 3.0, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tight optical focus core
  const cGrad = ctx.createRadialGradient(128, 64, 1, 128, 64, 28);
  cGrad.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  cGrad.addColorStop(0.32, 'rgba(186, 230, 253, 0.65)');
  cGrad.addColorStop(0.70, 'rgba(56, 189, 248, 0.14)');
  cGrad.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = cGrad;
  ctx.fillRect(0, 0, 256, 128);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an authentic ISS / IMAX 65mm Golden-Orange Orbital Sunrise Starburst
 * texture (white-hot solar core + rich amber-orange atmospheric corona + 16 crisp
 * optical lens diffraction spikes) for backlighting spacecraft solar arrays.
 */
function createOrbitalSunriseStarburstTex() {
  const s = 512;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const cx = s * 0.5;
  const cy = s * 0.5;
  ctx.clearRect(0, 0, s, s);

  // 1. Deep Fiery Amber-Orange Outer Atmospheric Scattering Corona
  const outer = ctx.createRadialGradient(cx, cy, 4, cx, cy, s * 0.49);
  outer.addColorStop(0.00, 'rgba(255, 255, 255, 1.00)');
  outer.addColorStop(0.08, 'rgba(255, 245, 214, 0.96)');
  outer.addColorStop(0.18, 'rgba(255, 192, 76, 0.78)');
  outer.addColorStop(0.36, 'rgba(255, 118, 18, 0.42)');
  outer.addColorStop(0.62, 'rgba(204, 58, 0, 0.14)');
  outer.addColorStop(1.00, 'rgba(120, 24, 0, 0.00)');
  ctx.fillStyle = outer;
  ctx.fillRect(0, 0, s, s);

  // 2. 16-Ray Optical Lens Aperture Diffraction Starburst Spikes
  ctx.save();
  ctx.translate(cx, cy);
  ctx.globalCompositeOperation = 'lighter';
  const rayCount = 16;
  for (let i = 0; i < rayCount; i++) {
    const isMajor = i % 2 === 0;
    const ang = (i / rayCount) * Math.PI * 2.0 + 0.14;
    const len = isMajor ? s * 0.48 : s * 0.34;
    const thick = isMajor ? 4.4 : 2.4;

    ctx.save();
    ctx.rotate(ang);
    const rg = ctx.createLinearGradient(0, 0, len, 0);
    rg.addColorStop(0.00, 'rgba(255, 252, 238, 0.92)');
    rg.addColorStop(0.22, 'rgba(255, 206, 98, 0.65)');
    rg.addColorStop(0.58, 'rgba(255, 118, 18, 0.24)');
    rg.addColorStop(1.00, 'rgba(220, 62, 0, 0.00)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(0, -thick);
    ctx.lineTo(len, 0);
    ctx.lineTo(0, thick);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // 3. Blazing White-Gold Solar Disk Core
  const core = ctx.createRadialGradient(cx, cy, 1, cx, cy, s * 0.13);
  core.addColorStop(0.00, 'rgba(255, 255, 255, 1.00)');
  core.addColorStop(0.45, 'rgba(255, 248, 224, 0.92)');
  core.addColorStop(1.00, 'rgba(255, 198, 86, 0.00)');
  ctx.fillStyle = core;
  ctx.fillRect(0, 0, s, s);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates Procedural Aerospace Panel-Seam, Micro-Rivet & Brushed Hull PBR Maps
 * (Albedo + Bump/Normal) so the OGS Observatory Dome, Pressurized Space Modules,
 * and Titanium Structural Hulls show authentic engineering seams instead of flat CAD!
 */
function createAerospaceHullMaps(baseHex = '#e6eef7', seamRgba = 'rgba(30,41,59,0.28)') {
  const s = 512;
  const albCv = document.createElement('canvas');
  albCv.width = s;
  albCv.height = s;
  const ctx = albCv.getContext('2d');

  const bumpCv = document.createElement('canvas');
  bumpCv.width = s;
  bumpCv.height = s;
  const bctx = bumpCv.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, s, s);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, s, s);

  // Subtle multi-panel tonal variation + brushed grain
  const cols = 4;
  const rows = 8;
  const pw = s / cols;
  const ph = s / rows;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = (spaceHash2D(c * 3.1, r * 5.7) - 0.5) * 14;
      ctx.fillStyle = shade >= 0 ? `rgba(255,255,255,${(shade / 255).toFixed(3)})` : `rgba(15,23,42,${(-shade / 255).toFixed(3)})`;
      ctx.fillRect(c * pw + 2, r * ph + 2, pw - 4, ph - 4);

      const bVal = Math.round(128 + shade * 1.4);
      bctx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bctx.fillRect(c * pw + 2, r * ph + 2, pw - 4, ph - 4);

      // Panel seams
      ctx.strokeStyle = seamRgba;
      ctx.lineWidth = 2;
      ctx.strokeRect(c * pw + 1, r * ph + 1, pw - 2, ph - 2);

      bctx.strokeStyle = '#383838';
      bctx.lineWidth = 3;
      bctx.strokeRect(c * pw + 1, r * ph + 1, pw - 2, ph - 2);

      // Micro-fastener rivets along panel edges
      ctx.fillStyle = 'rgba(51, 65, 85, 0.35)';
      bctx.fillStyle = '#b4b4b4';
      for (let k = 1; k <= 3; k++) {
        const rx = c * pw + (pw * k) / 4;
        ctx.fillRect(rx - 1, r * ph + 5, 2, 2);
        ctx.fillRect(rx - 1, (r + 1) * ph - 7, 2, 2);
        bctx.fillRect(rx - 1, r * ph + 5, 2, 2);
        bctx.fillRect(rx - 1, (r + 1) * ph - 7, 2, 2);
      }
    }
  }

  // Subtle thermal weathering streaks
  for (let i = 0; i < 180; i++) {
    const x = spaceHash2D(i, 1.1) * s;
    const y = spaceHash2D(i, 2.7) * s;
    const w = 14 + spaceHash2D(i, 4.9) * 38;
    ctx.fillStyle = 'rgba(30, 41, 59, 0.035)';
    ctx.fillRect(x, y, w, 2);
  }

  const map = new THREE.CanvasTexture(albCv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCv);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 8;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Generates authentic NASA Multi-Layer Insulation (MLI) Crinkled Gold Kapton
 * Foil Albedo + High-Contrast Crinkle Bump Map!
 */
function createKaptonMliGoldMaps() {
  const s = 256;
  const albCv = document.createElement('canvas');
  albCv.width = s;
  albCv.height = s;
  const ctx = albCv.getContext('2d');
  const img = ctx.createImageData(s, s);
  const d = img.data;

  const bmpCv = document.createElement('canvas');
  bmpCv.width = s;
  bmpCv.height = s;
  const bctx = bmpCv.getContext('2d');
  const bimg = bctx.createImageData(s, s);
  const bd = bimg.data;

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      // Faceted foil crinkle triangles + thermal quilt stitching
      const c1 = Math.abs(spaceNoise2D(x * 0.11 + 1.4, y * 0.11 - 2.3) * 2.0 - 1.0);
      const c2 = Math.abs(spaceNoise2D(x * 0.24 - 3.7, y * 0.24 + 4.1) * 2.0 - 1.0);
      const c3 = spaceFbm2D(x * 0.065, y * 0.065, 3);
      const crinkle = clamp01(c1 * 0.48 + c2 * 0.32 + c3 * 0.35);

      const quiltSeam = x % 64 < 2 || y % 64 < 2 ? 0.62 : 1.0;
      const v = crinkle * quiltSeam;

      const idx = (y * s + x) * 4;
      d[idx] = Math.round(145 + v * 108);
      d[idx + 1] = Math.round(98 + v * 96);
      d[idx + 2] = Math.round(18 + v * 46);
      d[idx + 3] = 255;

      const bv = Math.round(clamp01(crinkle * quiltSeam) * 255);
      bd[idx] = bv;
      bd[idx + 1] = bv;
      bd[idx + 2] = bv;
      bd[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  bctx.putImageData(bimg, 0, 0);

  const map = new THREE.CanvasTexture(albCv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bmpCv);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = 8;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Generates weathered alpine concrete foundation pad texture with snow-dusted
 * perimeter, concrete expansion joints, drain grates & optical safety markings.
 */
function createWeatheredConcretePadMaps() {
  const s = 512;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');

  const bmpCv = document.createElement('canvas');
  bmpCv.width = s;
  bmpCv.height = s;
  const bctx = bmpCv.getContext('2d');

  // Granular concrete aggregate base
  const img = ctx.createImageData(s, s);
  const d = img.data;
  const bimg = bctx.createImageData(s, s);
  const bd = bimg.data;

  for (let y = 0; y < s; y++) {
    const ny = (y / (s - 1)) * 2.0 - 1.0;
    for (let x = 0; x < s; x++) {
      const nx = (x / (s - 1)) * 2.0 - 1.0;
      const rad = Math.hypot(nx, ny);
      const grain = spaceFbm2D(x * 0.08 + 2.1, y * 0.08 - 1.5, 4);
      const fine = (spaceHash2D(x * 1.7, y * 1.9) - 0.5) * 0.16;

      // Wind-blown snow dusting around the outer perimeter of the alpine deck
      const snowDust = clamp01((rad - 0.72 + (grain - 0.5) * 0.28) / 0.26);

      const baseR = 54 + grain * 28 + fine * 24;
      const baseG = 63 + grain * 28 + fine * 24;
      const baseB = 74 + grain * 30 + fine * 26;

      const idx = (y * s + x) * 4;
      d[idx] = Math.round(baseR * (1.0 - snowDust) + 226 * snowDust);
      d[idx + 1] = Math.round(baseG * (1.0 - snowDust) + 235 * snowDust);
      d[idx + 2] = Math.round(baseB * (1.0 - snowDust) + 245 * snowDust);
      d[idx + 3] = 255;

      const bv = Math.round(clamp01(0.45 + grain * 0.35 + fine) * 255);
      bd[idx] = bv;
      bd[idx + 1] = bv;
      bd[idx + 2] = bv;
      bd[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  bctx.putImageData(bimg, 0, 0);

  // Concrete expansion slab joints
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
  ctx.lineWidth = 2;
  bctx.strokeStyle = '#1e1e1e';
  bctx.lineWidth = 3;
  for (let i = 0; i <= s; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(s, i);
    ctx.stroke();

    bctx.beginPath();
    bctx.moveTo(i, 0);
    bctx.lineTo(i, s);
    bctx.stroke();
    bctx.beginPath();
    bctx.moveTo(0, i);
    bctx.lineTo(s, i);
    bctx.stroke();
  }

  // Subtle high-altitude safety perimeter striping
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.34)';
  ctx.lineWidth = 3;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.5, s * 0.42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bmpCv);
  bumpMap.anisotropy = 8;
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

function createServerModuleMaps() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#0c1424';
  ctx.fillRect(0, 0, 512, 512);

  const emCv = document.createElement('canvas');
  emCv.width = 512;
  emCv.height = 512;
  const ectx = emCv.getContext('2d');
  ectx.fillStyle = '#000000';
  ectx.fillRect(0, 0, 512, 512);

  // Micrometeoroid Whipple shield armor plating + recessed optical telemetry slits
  const cols = 8;
  const rows = 24;
  const cw = 512 / cols;
  const rh = 512 / rows;
  for (let c = 0; c < cols; c++) {
    const x0 = c * cw;
    ctx.fillStyle = '#243248';
    ctx.fillRect(x0 + 2, 0, 5, 512);
    ctx.fillRect(x0 + cw - 7, 0, 5, 512);

    for (let r = 0; r < rows; r++) {
      const y0 = r * rh;
      ctx.fillStyle = r % 2 === 0 ? '#182438' : '#111b2c';
      ctx.fillRect(x0 + 8, y0 + 2, cw - 16, rh - 4);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
      ctx.strokeRect(x0 + 8, y0 + 2, cw - 16, rh - 4);

      const rnd = spaceHash2D(c * 4.3, r * 6.7);
      if (rnd > 0.48) {
        const col = rnd > 0.86 ? '#34d399' : '#38bdf8';
        ectx.fillStyle = col;
        ectx.fillRect(x0 + 13, y0 + rh * 0.42, 4, 2.5);
        if (rnd > 0.66) {
          ectx.fillStyle = 'rgba(125, 211, 252, 0.72)';
          ectx.fillRect(x0 + 21, y0 + rh * 0.44, (cw - 34) * (0.25 + rnd * 0.55), 2);
        }
      }
    }
  }

  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.anisotropy = 8;
  map.needsUpdate = true;

  const emissiveMap = new THREE.CanvasTexture(emCv);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.wrapS = THREE.RepeatWrapping;
  emissiveMap.wrapT = THREE.RepeatWrapping;
  emissiveMap.anisotropy = 8;
  emissiveMap.needsUpdate = true;

  return { map, emissiveMap };
}

function createSolarArrayMaps() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const ctx = cv.getContext('2d');

  // Deep Gallium-Arsenide space photovoltaic cells with copper-gold busbars
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#07132c');
  grad.addColorStop(0.5, '#0c2758');
  grad.addColorStop(1, '#050e24');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Fine photovoltaic wafer grid
  ctx.strokeStyle = 'rgba(148, 197, 255, 0.28)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 512; x += 16) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 16) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Structural copper-gold hinge ribs dividing blanket sections
  ctx.strokeStyle = 'rgba(217, 155, 38, 0.85)';
  ctx.lineWidth = 3;
  for (let x = 128; x < 512; x += 128) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 252);

  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  map.needsUpdate = true;
  return map;
}

/**
 * Generates NASA-Class 2K Earth Albedo + Water/Night-City Mask Textures:
 *   • Albedo: realistic ocean depths, continental topography, Himalayan snow
 *   • Mask:   R = Specular Ocean Water Mask (sun glints on water only!)
 *             G = Night-Side Golden City Lights & Cyan Optical Ground Hubs
 */
function createNasaEarthMaps2K() {
  const w = 1024;
  const h = 512;

  const albCv = document.createElement('canvas');
  albCv.width = w;
  albCv.height = h;
  const ctx = albCv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  const maskCv = document.createElement('canvas');
  maskCv.width = w;
  maskCv.height = h;
  const mctx = maskCv.getContext('2d');
  const mimg = mctx.createImageData(w, h);
  const md = mimg.data;

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const lat = (0.5 - v) * 180.0;
    const absLat = Math.abs(lat);
    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const macro = spaceFbm2D(u * 6.5 + 1.3, v * 3.8 + 0.9, 5);
      const detail = spaceFbm2D(u * 20.0 - 2.2, v * 11.0 + 3.4, 3);
      const polar = clamp01((absLat - 71.0) / 11.0);
      const land = macro > 0.495 && absLat < 77.0;

      let r, g, b;
      let isWater = 0.0;
      if (polar > 0.44) {
        r = 216 + detail * 32;
        g = 230 + detail * 22;
        b = 246 + detail * 9;
      } else if (land) {
        const himalaya = Math.exp(
          -Math.pow((u - 0.53) / 0.10, 2.0) - Math.pow((v - 0.35) / 0.08, 2.0)
        );
        const snow = clamp01(himalaya * 1.25 + (detail - 0.54) * 1.15 * himalaya);
        const arid = clamp01(1.0 - Math.abs(absLat - 25.0) / 14.0) * detail * (1.0 - himalaya);
        const baseR = 32 + detail * 54 + arid * 96;
        const baseG = 62 + detail * 46 + arid * 56;
        const baseB = 40 + detail * 24 + arid * 22;
        r = baseR * (1.0 - snow) + 236 * snow;
        g = baseG * (1.0 - snow) + 244 * snow;
        b = baseB * (1.0 - snow) + 255 * snow;
      } else {
        isWater = 1.0;
        const shelf = clamp01((macro - 0.39) / 0.11);
        r = 5 + shelf * 14 + detail * 5;
        g = 22 + shelf * 42 + detail * 10;
        b = 58 + shelf * 58 + detail * 18;
      }

      const idx = (py * w + px) * 4;
      d[idx] = Math.min(255, Math.round(r));
      d[idx + 1] = Math.min(255, Math.round(g));
      d[idx + 2] = Math.min(255, Math.round(b));
      d[idx + 3] = 255;

      md[idx] = Math.round(isWater * 255);
      md[idx + 1] = 0;
      md[idx + 2] = 0;
      md[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  mctx.putImageData(mimg, 0, 0);

  // Paint delicate continental night-side city light clusters into mask Green channel
  mctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 85; i++) {
    const cx = (0.14 + spaceHash2D(i, 1.9) * 0.72) * w;
    const cy = (0.20 + spaceHash2D(i, 4.7) * 0.56) * h;
    const rad = 2.5 + spaceHash2D(i, 8.3) * 6.5;
    const g = mctx.createRadialGradient(cx, cy, 0.4, cx, cy, rad);
    g.addColorStop(0, 'rgba(0, 255, 0, 0.92)');
    g.addColorStop(1, 'rgba(0, 0, 0, 0)');
    mctx.fillStyle = g;
    mctx.beginPath();
    mctx.arc(cx, cy, rad, 0, Math.PI * 2);
    mctx.fill();
  }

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
  maskTex.needsUpdate = true;

  // Non-blocking upgrade to real ESRI World Imagery 2K satellite globe
  const imgRemote = new Image();
  imgRemote.crossOrigin = 'anonymous';
  imgRemote.onload = () => {
    try {
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(imgRemote, 0, 0, w, h);
      albedoTex.needsUpdate = true;
    } catch (_) {}
  };
  imgRemote.src =
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=-180,-90,180,90&bboxSR=4326&size=1024,512&imageSR=4326&format=jpg&f=image';

  return { albedoTex, maskTex };
}

function createEarthCloudsTex() {
  const w = 1024;
  const h = 512;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const w1 = spaceFbm2D(u * 8.4 + 2.1, v * 4.8 - 1.2, 4);
      const w2 = spaceFbm2D(u * 19.0 - 3.4, v * 10.0 + 2.7, 3);
      const alpha = clamp01(((w1 * 0.70 + w2 * 0.30) - 0.48) / 0.34);
      const idx = (py * w + px) * 4;
      d[idx] = 248;
      d[idx + 1] = 252;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(Math.pow(alpha, 1.32) * 218);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 6;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 2. NASA-CLASS TSL EARTH SHADER (SPECULAR OCEAN + NIGHT TERMINATOR +
//    RAZOR-THIN FRESNEL RAYLEIGH ATMOSPHERE LIMB)
// ============================================================================
function createTslNasaEarthMaterial({ albedoTex, maskTex, uOpacity }) {
  try {
    const pUv = uv();
    const alb = texture(albedoTex, pUv).rgb;
    const msk = texture(maskTex, pUv);
    const waterMask = msk.r;
    const cityMask = msk.g;

    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z);
    const H = normalize(L.add(V));

    const ndl = dot(N, L);
    const dayMask = smoothstep(-0.12, 0.22, ndl);
    const sunDiffuse = max(float(0.0), ndl).mul(1.18).add(0.03);

    // Crisp NASA-style Solar Specular Glint exclusively on Ocean water!
    const oceanSpec = pow(max(float(0.0001), dot(N, H)), float(42.0))
      .mul(waterMask)
      .mul(dayMask)
      .mul(0.85);

    // Subtle Rayleigh blue scatter hugging the sunlit limb
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const limbRim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.2))
      .mul(smoothstep(-0.18, 0.35, ndl));

    // Warm golden city lights glowing on the dark shadowed hemisphere
    const nightLights = vec3(1.0, 0.78, 0.42).mul(cityMask).mul(float(1.0).sub(dayMask)).mul(0.95);

    const litEarth = alb
      .mul(sunDiffuse)
      .add(vec3(1.0, 0.95, 0.88).mul(oceanSpec))
      .add(vec3(0.22, 0.58, 1.0).mul(limbRim).mul(0.55))
      .add(nightLights);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: true
    });
    mat.colorNode = litEarth;
    mat.opacityNode = uOpacity;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshStandardMaterial({
        map: albedoTex,
        roughness: 0.72,
        metalness: 0.08,
        transparent: true,
        opacity: 0.0
      }),
      isTsl: false
    };
  }
}

/**
 * Razor-Thin Physical Fresnel Rayleigh Scattering Atmosphere Limb Shell
 * (replaces the old washed-out 2D blue halo sprite so space stays pitch-black!)
 */
function createTslRayleighLimbMaterial({ uOpacity }) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z);

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    // Razor-thin ISS-grade Rayleigh horizon hugging Earth's curvature with soft outer feather
    const rim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(5.4));
    const outerFeather = smoothstep(0.0, 0.16, ndv);
    const sunSide = smoothstep(-0.20, 0.40, dot(N, L));
    const col = mix(vec3(0.10, 0.44, 0.98), vec3(0.66, 0.90, 1.0), rim).mul(1.38);
    const alpha = clamp(rim.mul(outerFeather).mul(sunSide).mul(0.88).mul(uOpacity), 0.0, 0.85);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide
    });
    mat.colorNode = col;
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }),
      isTsl: false
    };
  }
}

// ============================================================================
// 3. 4-LAYER VOLUMETRIC TSL LASER ENERGY STACK (ZERO HARD PLASTIC CYLINDERS!)
//    Layer 1: View-Dependent Fresnel HDR Core `pow(|N·V|, 4.6)` * HDR 3.0+
//    Layer 2: Fresnel Volumetric Sheath `pow(|N·V|, 3.2)` + Optical Data Pulses
//             + 3D Gyroid Photon Turbulence
//    Layer 3: Travelling Photonic Wave Packets along the shaft
//    Layer 4: IMAX Anamorphic Horizontal Lens Flares at both optical apertures!
// ============================================================================
function tslSpaceGyroid3D(p) {
  const g1 = dot(sin(p), cos(vec3(p.y, p.z, p.x)));
  const p2 = p.mul(2.05).add(vec3(g1.mul(0.82), g1.mul(-0.68), g1.mul(0.74)));
  const g2 = dot(sin(p2), cos(vec3(p2.y, p2.z, p2.x)));
  return clamp(g1.mul(0.56).add(g2.mul(0.44)).mul(0.35).add(0.5), 0.0, 1.0);
}

function createTslFresnelLaserMaterial({
  uTime,
  uPower,
  uFireMix,
  coreColorHex = 0xf4fcff,
  glowColorHex = 0x38bdf8,
  speedSign = 1.0,
  fresnelPower = 3.5,
  hdrBoost = 2.6,
  isCore = false
}) {
  try {
    const pUv = uv();
    const axial = pUv.y;

    // TRUE View-Dependent Fresnel Silhouette Falloff:
    // Center of laser = 1.0, side edges smoothly fade to 0.0 from ANY camera angle!
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fresnelProfile = pow(max(float(0.0001), ndv), float(fresnelPower));

    // Smooth entry/exit longitudinal fade so ends never clip hard
    const endFade = smoothstep(0.0, 0.035, axial).mul(revSmoothstep(0.955, 1.0, axial));

    // High-speed 1,550 nm Optical Modulation Data Pulses streaming at light speed
    const dataWave1 = pow(
      max(float(0.0001), sin(axial.mul(44.0).sub(uTime.mul(30.0 * speedSign))).mul(0.5).add(0.5)),
      float(4.5)
    );
    const dataWave2 = pow(
      max(float(0.0001), sin(axial.mul(19.0).sub(uTime.mul(16.0 * speedSign)).add(1.3)).mul(0.5).add(0.5)),
      float(3.0)
    );
    const modPulse = dataWave1.mul(0.65).add(dataWave2.mul(0.35));

    // Subtle 3D volumetric photon filaments for the outer sheath
    let filaments = float(0.65);
    if (!isCore) {
      const flow = vec3(
        cos(pUv.x.mul(6.28318)).mul(2.0),
        sin(pUv.x.mul(6.28318)).mul(2.0),
        axial.mul(22.0).sub(uTime.mul(18.0 * speedSign))
      );
      filaments = pow(max(float(0.0001), tslSpaceGyroid3D(flow)), float(1.35));
    }

    const cCore = new THREE.Color(coreColorHex);
    const cGlow = new THREE.Color(glowColorHex);
    const vCore = vec3(cCore.r, cCore.g, cCore.b);
    const vGlow = vec3(cGlow.r, cGlow.g, cGlow.b);

    // HDR Emission (>1.0 triggers Selective Bloom on PC WebGPU Ultra!)
    const optCol = mix(
      vGlow,
      vCore,
      clamp(fresnelProfile.mul(0.75).add(modPulse.mul(0.45)), 0.0, 1.0)
    ).mul(float(hdrBoost).add(modPulse.mul(isCore ? 1.45 : 1.05)));

    const fireCol = mix(
      vec3(1.25, 0.32, 0.06),
      vec3(2.4, 1.85, 1.25),
      clamp(fresnelProfile.mul(0.85).add(modPulse.mul(0.35)), 0.0, 1.0)
    );
    const finalCol = mix(optCol, fireCol, uFireMix);

    const alphaBase = isCore
      ? fresnelProfile.mul(float(0.78).add(modPulse.mul(0.22)))
      : fresnelProfile.mul(float(0.28).add(filaments.mul(0.48)).add(modPulse.mul(0.38)));

    const finalAlpha = clamp(alphaBase.mul(endFade).mul(uPower), 0.0, isCore ? 0.96 : 0.78);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = finalCol;
    mat.opacityNode = finalAlpha;
    return { mat, isTsl: true };
  } catch (err) {
    console.warn('[spaceDataCenter] TSL Fresnel Laser fallback active:', err);
    return {
      mat: new THREE.MeshBasicMaterial({
        color: isCore ? coreColorHex : glowColorHex,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      }),
      isTsl: false
    };
  }
}

function createVolumetricOpticalLink({
  startVec,
  endVec,
  coreRadius = 0.22,
  sheathRadius = 0.95,
  coreColor = 0xf4fcff,
  glowColor = 0x38bdf8,
  speedSign = 1.0,
  packetCount = 12,
  glowTex,
  flareTex,
  addEndFlares = true,
  flareScale = 9.0
}) {
  const group = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(endVec, startVec);
  const len = Math.max(0.1, dir.length());
  const mid = new THREE.Vector3().addVectors(startVec, endVec).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );

  const uTime = uniform(0.0);
  const uPower = uniform(0.0);
  const uFireMix = uniform(0.0);

  const beamRig = new THREE.Group();
  beamRig.position.copy(mid);
  beamRig.quaternion.copy(quat);

  // Layer 1: Soft-Edged HDR Fresnel Core (ZERO hard plastic edges!)
  const coreBundle = createTslFresnelLaserMaterial({
    uTime,
    uPower,
    uFireMix,
    coreColorHex: coreColor,
    glowColorHex: glowColor,
    speedSign,
    fresnelPower: 4.5,
    hdrBoost: 3.1,
    isCore: true
  });
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadius, coreRadius, len, 18, 1, true),
    coreBundle.mat
  );
  beamRig.add(coreMesh);

  // Layer 2: Fresnel Volumetric Modulated Photon Sheath (pow(|N·V|, 3.4))
  const sheathBundle = createTslFresnelLaserMaterial({
    uTime,
    uPower,
    uFireMix,
    coreColorHex: coreColor,
    glowColorHex: glowColor,
    speedSign,
    fresnelPower: 3.4,
    hdrBoost: 1.55,
    isCore: false
  });
  const sheathMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(sheathRadius, sheathRadius, len, 22, 1, true),
    sheathBundle.mat
  );
  beamRig.add(sheathMesh);
  group.add(beamRig);

  // Layer 3: High-Speed Travelling Photonic Data Bursts
  const mobileLinkMode =
    typeof window !== 'undefined' &&
    (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
      Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768);
  const effPacketCount = mobileLinkMode ? Math.max(4, Math.round(packetCount * 0.5)) : packetCount;
  const packets = [];
  for (let i = 0; i < effPacketCount; i++) {
    const pMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: glowColor,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(pMat);
    sp.scale.setScalar(0.0001);
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / effPacketCount, speed: 0.42 + (i % 3) * 0.08 });
  }

  // Layer 4: IMAX Horizontal Anamorphic Lens Flares at Optical Junctions (kills rigid pipe joints!)
  let startFlare = null;
  let endFlare = null;
  if (addEndFlares && flareTex) {
    const sfMat = new THREE.SpriteMaterial({
      map: flareTex,
      color: glowColor,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    startFlare = new THREE.Sprite(sfMat);
    startFlare.position.copy(startVec);
    startFlare.scale.setScalar(0.0001);
    group.add(startFlare);

    const efMat = new THREE.SpriteMaterial({
      map: flareTex,
      color: glowColor,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    endFlare = new THREE.Sprite(efMat);
    endFlare.position.copy(endVec);
    endFlare.scale.setScalar(0.0001);
    group.add(endFlare);
  }

  const tmpPos = new THREE.Vector3();

  return {
    group,
    update(t, power, fireMix = 0.0) {
      const p = clamp01(power);
      const fm = clamp01(fireMix);
      group.scale.setScalar(p > 0.008 ? 1.0 : 0.0001);
      if (p <= 0.008) return;

      uTime.value = t;
      uPower.value = p;
      uFireMix.value = fm;

      const pulse = 0.88 + 0.12 * Math.sin(t * 22.0);
      if (!coreBundle.isTsl) {
        coreBundle.mat.opacity = p * 0.85 * pulse;
      }
      if (!sheathBundle.isTsl) {
        sheathBundle.mat.opacity = p * 0.30 * pulse;
      }

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        let frac = (pk.phase + t * pk.speed) % 1.0;
        if (speedSign < 0) frac = 1.0 - frac;
        tmpPos.lerpVectors(startVec, endVec, frac);
        pk.sp.position.copy(tmpPos);
        const env = Math.sin(frac * Math.PI);
        const sz = sheathRadius * (1.28 + fm * 0.85) * (0.55 + env * 0.50);
        pk.sp.scale.set(sz, sz, 1.0);
        pk.mat.color.setHex(fm > 0.5 ? 0xffb35c : glowColor);
        pk.mat.opacity = p * env * 0.64;
      }

      if (startFlare && endFlare) {
        const fw = flareScale * (0.85 + 0.25 * pulse);
        const fh = fw * 0.34;
        startFlare.scale.set(fw, fh, 1.0);
        startFlare.material.opacity = p * 0.86 * pulse;
        endFlare.scale.set(fw * 0.9, fh * 0.9, 1.0);
        endFlare.material.opacity = p * 0.82 * pulse;
      }
    }
  };
}

// ============================================================================
// 4. EMBEDDED ALPINE OGS OBSERVATORY (ZERO FLOATING CONE! + STRUCTURAL PBR +
//    OPEN CLAMSHELL DOME + CONCAVE PRIMARY MIRROR + ATMOSPHERIC SHOCKWAVE)
// ============================================================================
function buildEmbeddedAlpinePadDetails({ matSteel, matDarkIron, matConcreteWall }) {
  const detGroup = new THREE.Group();

  // Deeply Embedded Reinforced-Concrete Retaining Foundation Ring (sinks 4.5m into DEM!)
  const retainingWall = new THREE.Mesh(
    new THREE.CylinderGeometry(18.0, 19.6, 4.6, 28),
    matConcreteWall
  );
  retainingWall.position.y = -2.4;
  detGroup.add(retainingWall);

  // 14 Heavy Concrete Retaining Buttresses anchoring the pad into the Himalayan granite ridge
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2.0;
    const buttress = new THREE.Mesh(new THREE.BoxGeometry(1.1, 4.2, 2.6), matConcreteWall);
    buttress.position.set(Math.cos(a) * 18.8, -2.3, Math.sin(a) * 18.8);
    buttress.rotation.y = -a + Math.PI * 0.5;
    detGroup.add(buttress);
  }

  // Low Angular Concrete & Granite Foundation Skirt (replaces floating egg-shaped snow blobs!)
  const foundationSkirt = new THREE.Mesh(
    new THREE.CylinderGeometry(18.6, 21.8, 3.2, 16),
    matConcreteWall
  );
  foundationSkirt.position.y = -2.1;
  detGroup.add(foundationSkirt);

  // Industrial Steel Perimeter Safety Railing & Hazard Stanchions around the OGS Deck
  const railTop = new THREE.Mesh(new THREE.TorusGeometry(17.7, 0.06, 8, 56), matSteel);
  railTop.rotation.x = Math.PI * 0.5;
  railTop.position.y = 1.05;
  detGroup.add(railTop);

  const railMid = new THREE.Mesh(new THREE.TorusGeometry(17.7, 0.04, 6, 56), matSteel);
  railMid.rotation.x = Math.PI * 0.5;
  railMid.position.y = 0.56;
  detGroup.add(railMid);

  for (let p = 0; p < 28; p++) {
    const a = (p / 28) * Math.PI * 2.0;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.05, 6), matDarkIron);
    post.position.set(Math.cos(a) * 17.7, 0.55, Math.sin(a) * 17.7);
    detGroup.add(post);
  }

  // Twin Cryo-Cooling Liquid Nitrogen Tanks & Piping next to Control Bunker
  [-1.0, 1.0].forEach((zOff) => {
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 3.4, 16), matSteel);
    tank.position.set(-13.8, 1.8, 1.8 + zOff * 1.9);
    detGroup.add(tank);
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 10), matSteel);
    dome.position.set(-13.8, 3.5, 1.8 + zOff * 1.9);
    detGroup.add(dome);
  });

  return detGroup;
}

function buildOpticalGroundStationObservatory({
  matSteel,
  matDarkIron,
  matDomeWhite,
  matPrimaryMirror,
  flareTex
}) {
  const ogsGroup = new THREE.Group();

  // Engineering-Grade Ribbed Observatory Drum with Panel Seams & Louver Vents
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(5.55, 5.95, 4.1, 32), matDomeWhite);
  drum.position.y = 2.05;
  ogsGroup.add(drum);

  // Exterior Steel Service Catwalk encircling the Observatory Drum
  const catwalk = new THREE.Mesh(new THREE.TorusGeometry(6.35, 0.28, 6, 36), matDarkIron);
  catwalk.rotation.x = Math.PI * 0.5;
  catwalk.scale.set(1.0, 1.0, 0.25);
  catwalk.position.y = 3.85;
  ogsGroup.add(catwalk);

  const catwalkRail = new THREE.Mesh(new THREE.TorusGeometry(6.62, 0.045, 6, 36), matSteel);
  catwalkRail.rotation.x = Math.PI * 0.5;
  catwalkRail.position.y = 4.65;
  ogsGroup.add(catwalkRail);

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.9, 0.48), matSteel);
    rib.position.set(Math.cos(a) * 5.72, 2.05, Math.sin(a) * 5.72);
    rib.rotation.y = -a;
    ogsGroup.add(rib);

    // Thermal ventilation louver plates between ribs
    if (i % 2 === 0) {
      const vent = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.85, 0.16), matDarkIron);
      vent.position.set(Math.cos(a + 0.19) * 5.78, 1.45, Math.sin(a + 0.19) * 5.78);
      vent.rotation.y = -(a + 0.19) + Math.PI * 0.5;
      ogsGroup.add(vent);
    }
  }

  const azimuthRing = new THREE.Mesh(new THREE.TorusGeometry(5.58, 0.24, 12, 48), matDarkIron);
  azimuthRing.rotation.x = Math.PI / 2;
  azimuthRing.position.y = 4.12;
  ogsGroup.add(azimuthRing);

  // Wide-Open Clamshell Dome exposing Large Concave Primary Mirror straight to Zenith
  const domePivot = new THREE.Group();
  domePivot.position.y = 4.05;
  ogsGroup.add(domePivot);

  const innerPit = new THREE.Mesh(new THREE.CylinderGeometry(5.3, 5.3, 0.35, 28), matDarkIron);
  innerPit.position.y = -0.15;
  domePivot.add(innerPit);

  // Correctly oriented Clamshell Dome halves that retract OUTWARD to expose the Concave Primary Mirror
  const matDomeShell = matDomeWhite.clone();
  matDomeShell.side = THREE.DoubleSide;

  const domeShellLeft = new THREE.Mesh(
    new THREE.SphereGeometry(5.58, 28, 20, -Math.PI * 0.42, Math.PI * 0.84, 0.0, Math.PI * 0.52),
    matDomeShell
  );
  domeShellLeft.position.x = -1.05;
  domeShellLeft.rotation.z = 0.44;
  domePivot.add(domeShellLeft);

  const domeShellRight = new THREE.Mesh(
    new THREE.SphereGeometry(5.58, 28, 20, Math.PI * 0.58, Math.PI * 0.84, 0.0, Math.PI * 0.52),
    matDomeShell
  );
  domeShellRight.position.x = 1.05;
  domeShellRight.rotation.z = -0.44;
  domePivot.add(domeShellRight);

  [-2.38, 2.38].forEach((xOff) => {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(5.28, 0.17, 10, 36, Math.PI), matSteel);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(xOff, 0.1, 0.0);
    domePivot.add(arch);
  });

  // Precision Alt-Azimuth Fork Mount + Ritchey-Chrétien Optical Telescope
  const telescopePivot = new THREE.Group();
  telescopePivot.position.set(0, 4.4, 0);
  ogsGroup.add(telescopePivot);

  const mirrorCell = new THREE.Mesh(new THREE.CylinderGeometry(2.38, 2.52, 0.88, 28), matDarkIron);
  mirrorCell.rotation.x = Math.PI / 2;
  mirrorCell.position.z = -0.35;
  telescopePivot.add(mirrorCell);

  const mirrorPts = [];
  for (let i = 0; i <= 14; i++) {
    const r = 0.42 + (i / 14) * 1.84;
    const z = r * r * 0.095;
    mirrorPts.push(new THREE.Vector2(r, z));
  }
  const primaryMirrorGeo = new THREE.LatheGeometry(mirrorPts, 40);
  primaryMirrorGeo.rotateX(Math.PI / 2);
  const primaryMirrorMesh = new THREE.Mesh(primaryMirrorGeo, matPrimaryMirror);
  primaryMirrorMesh.position.z = 0.08;
  telescopePivot.add(primaryMirrorMesh);

  const mirrorRimGlow = new THREE.Mesh(
    new THREE.TorusGeometry(2.28, 0.06, 10, 44),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 })
  );
  mirrorRimGlow.position.z = 0.42;
  telescopePivot.add(mirrorRimGlow);

  const baffle = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 1.38, 18), matDarkIron);
  baffle.rotation.x = Math.PI / 2;
  baffle.position.z = 0.72;
  telescopePivot.add(baffle);

  const coreLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xe0f8ff })
  );
  coreLens.position.z = 1.32;
  telescopePivot.add(coreLens);

  // 8-Member Serrurier Truss + Secondary Mirror Cage
  const secRing = new THREE.Mesh(new THREE.TorusGeometry(2.18, 0.11, 10, 36), matSteel);
  secRing.position.z = 3.88;
  telescopePivot.add(secRing);

  for (let s = 0; s < 4; s++) {
    const a = (s / 4) * Math.PI * 2 + Math.PI * 0.25;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.92, 6), matSteel);
    strut.rotation.x = Math.PI / 2;
    strut.position.set(Math.cos(a) * 2.18, Math.sin(a) * 2.18, 1.9);
    telescopePivot.add(strut);

    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.055, 2.08, 0.14), matDarkIron);
    vane.position.set(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 3.88);
    vane.rotation.z = a - Math.PI * 0.5;
    telescopePivot.add(vane);
  }

  const secHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.58, 20), matDarkIron);
  secHousing.rotation.x = Math.PI / 2;
  secHousing.position.z = 3.88;
  telescopePivot.add(secHousing);

  // Side PAT Acquisition Beacon Laser Tube
  const beaconTube = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 2.85, 12), matSteel);
  beaconTube.rotation.x = Math.PI / 2;
  beaconTube.position.set(2.28, -0.35, 1.75);
  telescopePivot.add(beaconTube);

  const beaconAperture = new THREE.Mesh(
    new THREE.SphereGeometry(0.20, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  beaconAperture.position.set(2.28, -0.35, 3.22);
  telescopePivot.add(beaconAperture);

  // Layer 3 Atmospheric Scatter Shaft & Dome Firing Shockwave Ring!
  // Soft-Gradient Volumetric TSL Shader (eliminates hard 24-sided circular top rim!)
  const uScatterPower = uniform(0.0);
  const scatterGradCv = document.createElement('canvas');
  scatterGradCv.width = 16;
  scatterGradCv.height = 256;
  const sgCtx = scatterGradCv.getContext('2d');
  const sg = sgCtx.createLinearGradient(0, 0, 0, 256);
  sg.addColorStop(0.00, 'rgba(125, 211, 252, 0.00)');
  sg.addColorStop(0.32, 'rgba(125, 211, 252, 0.14)');
  sg.addColorStop(0.76, 'rgba(186, 230, 253, 0.62)');
  sg.addColorStop(0.92, 'rgba(224, 248, 255, 0.45)');
  sg.addColorStop(1.00, 'rgba(224, 248, 255, 0.00)');
  sgCtx.fillStyle = sg;
  sgCtx.fillRect(0, 0, 16, 256);
  const scatterGradTex = new THREE.CanvasTexture(scatterGradCv);
  scatterGradTex.colorSpace = THREE.SRGBColorSpace;
  scatterGradTex.needsUpdate = true;

  let scatterMat;
  let scatterIsTsl = false;
  try {
    const sUv = uv();
    const sN = normalize(normalWorld);
    const sV = normalize(cameraPosition.sub(positionWorld));
    const sNdv = clamp(abs(dot(sN, sV)), 0.0, 1.0);
    // Smooth Fresnel silhouette fade + silky vertical gradient (zero top/bottom/side rim!)
    const sSideSoft = pow(max(float(0.0001), sNdv), float(2.85));
    const sVertGrad = smoothstep(0.0, 0.16, sUv.y).mul(
      pow(max(float(0.0001), float(1.0).sub(sUv.y)), float(2.35))
    );
    const sCol = mix(vec3(0.28, 0.72, 1.0), vec3(0.86, 0.96, 1.0), sSideSoft.mul(0.65)).mul(1.25);
    const sAlpha = clamp(sSideSoft.mul(sVertGrad).mul(uScatterPower), 0.0, 0.42);

    scatterMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      fog: false
    });
    scatterMat.colorNode = sCol;
    scatterMat.opacityNode = sAlpha;
    scatterIsTsl = true;
  } catch (_) {
    scatterMat = new THREE.MeshBasicMaterial({
      map: scatterGradTex,
      color: 0x7dd3fc,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      depthWrite: false
    });
  }
  const scatterCone = new THREE.Mesh(
    new THREE.CylinderGeometry(7.2, 2.3, 24.0, 48, 1, true),
    scatterMat
  );
  scatterCone.position.set(0.0, 19.2, 0.0);
  scatterCone.userData.keepOnGlbSwap = true;
  ogsGroup.add(scatterCone);

  const shockRingMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const shockRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.09, 10, 48), shockRingMat);
  shockRing.rotation.x = Math.PI * 0.5;
  shockRing.position.set(0.0, 9.2, 0.0);
  shockRing.scale.setScalar(0.0001);
  shockRing.userData.keepOnGlbSwap = true;
  ogsGroup.add(shockRing);

  // Razor-Sharp IMAX Anamorphic Aperture Flares (replaces blurry round balls)
  const optFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const optFlare = new THREE.Sprite(optFlareMat);
  optFlare.position.y = 8.4;
  optFlare.scale.set(14.5, 4.6, 1.0);
  optFlare.userData.keepOnGlbSwap = true;
  ogsGroup.add(optFlare);

  const beaconFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0x34d399,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const beaconFlare = new THREE.Sprite(beaconFlareMat);
  beaconFlare.position.set(2.1, 7.9, 0.5);
  beaconFlare.scale.set(7.8, 2.6, 1.0);
  beaconFlare.userData.keepOnGlbSwap = true;
  ogsGroup.add(beaconFlare);

  return {
    ogsGroup,
    domePivot,
    telescopePivot,
    optFlareMat,
    beaconFlareMat,
    scatterMat,
    uScatterPower,
    scatterIsTsl,
    shockRing,
    shockRingMat
  };
}

function buildAdaptiveOpticsPatLab({ matSteel, matDarkIron, matPrimaryMirror, flareTex }) {
  const labGroup = new THREE.Group();

  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(4.65, 5.1, 0.72, 28), matDarkIron);
  baseRing.position.y = 0.36;
  labGroup.add(baseRing);

  // Optical Vibration-Isolation Granite Bench + Precision Rail Frame
  const benchTable = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.42, 4.2), matSteel);
  benchTable.position.y = 1.22;
  labGroup.add(benchTable);

  [-2.2, 2.2].forEach((xLeg) => {
    [-1.5, 1.5].forEach((zLeg) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.85, 10), matDarkIron);
      leg.position.set(xLeg, 0.78, zLeg);
      labGroup.add(leg);
    });
  });

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    emissive: 0x072442,
    emissiveIntensity: 0.20,
    roughness: 0.06,
    metalness: 0.14,
    transparent: true,
    opacity: 0.24,
    depthWrite: false
  });
  const glassWall = new THREE.Mesh(new THREE.CylinderGeometry(4.38, 4.48, 3.95, 28, 1, true), glassMat);
  glassWall.position.y = 2.62;
  labGroup.add(glassWall);

  const roofRim = new THREE.Mesh(new THREE.TorusGeometry(4.40, 0.16, 10, 44), matSteel);
  roofRim.rotation.x = Math.PI / 2;
  roofRim.position.y = 4.60;
  labGroup.add(roofRim);

  // Structural Geodesic Mullions + Cross-Bracing
  for (let p = 0; p < 8; p++) {
    const a = (p / 8) * Math.PI * 2;
    const mullion = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 4.05, 8), matDarkIron);
    mullion.position.set(Math.cos(a) * 4.40, 2.58, Math.sin(a) * 4.40);
    labGroup.add(mullion);
  }

  // 1. LIVE 19-SEGMENT HEXAGONAL DEFORMABLE MIRROR + PIEZO ACTUATOR PINS
  const dmGroup = new THREE.Group();
  dmGroup.position.set(0.0, 2.38, 0.0);
  dmGroup.rotation.x = -0.45;
  labGroup.add(dmGroup);

  const dmBackplate = new THREE.Mesh(new THREE.CylinderGeometry(1.82, 1.90, 0.28, 6), matDarkIron);
  dmBackplate.rotation.x = Math.PI / 2;
  dmBackplate.position.z = -0.26;
  dmGroup.add(dmBackplate);

  const dmHexGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.10, 6);
  dmHexGeo.rotateX(Math.PI / 2);
  const dmSegments = [];
  const hexR = 0.62;
  const axialCoords = [[0, 0]];
  for (let ring = 1; ring <= 2; ring++) {
    for (let side = 0; side < 6; side++) {
      for (let stepIdx = 0; stepIdx < ring; stepIdx++) {
        const a1 = (side / 6) * Math.PI * 2;
        const a2 = ((side + 2) / 6) * Math.PI * 2;
        const cx = Math.cos(a1) * ring * hexR + Math.cos(a2) * stepIdx * hexR;
        const cy = Math.sin(a1) * ring * hexR + Math.sin(a2) * stepIdx * hexR;
        axialCoords.push([cx, cy]);
      }
    }
  }

  const dmSegMat = new THREE.MeshStandardMaterial({
    color: 0xe6f8ff,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.45,
    roughness: 0.05,
    metalness: 0.94
  });

  for (let i = 0; i < axialCoords.length; i++) {
    const [hx, hy] = axialCoords[i];
    const seg = new THREE.Mesh(dmHexGeo, dmSegMat);
    seg.position.set(hx, hy, 0.0);
    dmGroup.add(seg);
    dmSegments.push({ mesh: seg, hx, hy, phase: i * 0.52 });
  }

  // 2. DUAL FAST STEERING MIRRORS (PAT)
  const fsmMirrors = [];
  [
    { x: -1.95, y: 2.35, z: 0.72 },
    { x: 1.95, y: 2.35, z: -0.72 }
  ].forEach((pos, idx) => {
    const mount = new THREE.Group();
    mount.position.set(pos.x, pos.y, pos.z);
    const gimbal = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 8, 24), matSteel);
    mount.add(gimbal);

    const fsmDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.09, 20), matPrimaryMirror);
    fsmDisc.rotation.x = Math.PI / 2;
    mount.add(fsmDisc);

    const ringGlow = new THREE.Mesh(
      new THREE.TorusGeometry(0.50, 0.03, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.85 })
    );
    mount.add(ringGlow);
    labGroup.add(mount);
    fsmMirrors.push({ mount, idx });
  });

  // 3. SHACK-HARTMANN WAVEFRONT SENSOR (WFS) BENCH MODULE
  const wfsBox = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.86, 0.98), matDarkIron);
  wfsBox.position.set(0.0, 1.85, 1.55);
  labGroup.add(wfsBox);

  const wfsLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  wfsLens.position.set(0.0, 2.02, 1.05);
  labGroup.add(wfsLens);

  const benchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.95, 2.35, 0.72),
    new THREE.Vector3(0.0, 2.38, 0.05),
    new THREE.Vector3(1.95, 2.35, -0.72)
  ]);
  const benchBeamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  labGroup.add(new THREE.Mesh(new THREE.TubeGeometry(benchCurve, 24, 0.065, 8, false), benchBeamMat));

  const wfsCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 2.02, 1.05),
    new THREE.Vector3(0.0, 2.38, 0.05)
  ]);
  const wfsBeamMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  labGroup.add(new THREE.Mesh(new THREE.TubeGeometry(wfsCurve, 10, 0.048, 6, false), wfsBeamMat));

  const labLight = new THREE.PointLight(0x38bdf8, 2.0, 22.0);
  labLight.position.set(0, 3.1, 0);
  labGroup.add(labLight);

  const labFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.32,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const labFlare = new THREE.Sprite(labFlareMat);
  labFlare.position.set(0, 2.45, 0);
  labFlare.scale.set(6.4, 2.2, 1.0);
  labGroup.add(labFlare);

  return {
    labGroup,
    dmSegments,
    dmSegMat,
    fsmMirrors,
    benchBeamMat,
    wfsBeamMat,
    labLight,
    labFlareMat
  };
}

// ============================================================================
// 5. NASA LCRD-CLASS ALL-OPTICAL GATEWAY SATELLITE & ISS/AXIOM-CLASS MODULAR
//    SPACE DATA CENTER (NO FAKE BLUE BACK-ORB! OPEN TRUSSES + MLI GOLD FOIL!)
// ============================================================================
function buildOpenTrussSection({ length = 36.0, width = 1.25, bays = 12, matSteel }) {
  const truss = new THREE.Group();
  const halfL = length * 0.5;
  const halfW = width * 0.5;
  const bayLen = length / bays;

  // 4 Longitudinal Chord Rails
  const railGeo = new THREE.CylinderGeometry(0.07, 0.07, length, 6);
  railGeo.rotateZ(Math.PI * 0.5);
  [
    [halfW, halfW],
    [halfW, -halfW],
    [-halfW, halfW],
    [-halfW, -halfW]
  ].forEach(([yOff, zOff]) => {
    const rail = new THREE.Mesh(railGeo, matSteel);
    rail.position.set(0, yOff, zOff);
    truss.add(rail);
  });

  // Cross-bracing bay frames & diagonals
  const frameGeo = new THREE.BoxGeometry(0.08, width, width);
  const diagLen = Math.hypot(bayLen, width);
  const diagGeo = new THREE.CylinderGeometry(0.042, 0.042, diagLen, 5);
  const diagAngle = Math.atan2(width, bayLen);

  for (let i = 0; i <= bays; i++) {
    const xPos = -halfL + i * bayLen;
    if (i < bays) {
      const midX = xPos + bayLen * 0.5;
      [-halfW, halfW].forEach((zOff, idx) => {
        const dStrut = new THREE.Mesh(diagGeo, matSteel);
        dStrut.position.set(midX, 0, zOff);
        dStrut.rotation.z = (i + idx) % 2 === 0 ? Math.PI * 0.5 - diagAngle : Math.PI * 0.5 + diagAngle;
        truss.add(dStrut);
      });
    }
    if (i % 2 === 0) {
      const batten = new THREE.Mesh(frameGeo, matSteel);
      batten.position.set(xPos, 0, 0);
      truss.add(batten);
    }
  }
  return truss;
}

function buildAllOpticalGatewaySatellite({ matGoldFoil, matSteel, matDarkIron, matSolar, flareTex }) {
  const sat = new THREE.Group();

  // Multi-tier LCRD-class spacecraft bus with crinkled Gold Kapton MLI + radiator panels
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(1.95, 2.15, 3.65, 8), matGoldFoil);
  sat.add(bus);

  const upperDeck = new THREE.Mesh(new THREE.CylinderGeometry(1.65, 1.98, 0.72, 8), matDarkIron);
  upperDeck.position.y = 2.15;
  sat.add(upperDeck);

  // Structural solar-wing yokes + segmented photovoltaic arrays with support ribs
  [-1, 1].forEach((side) => {
    const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.2, 8), matSteel);
    yoke.rotation.z = Math.PI * 0.5;
    yoke.position.set(side * 2.8, 0.0, 0.0);
    sat.add(yoke);

    const wing = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.09, 2.75), matSolar);
    wing.position.x = side * 8.2;
    wing.rotation.x = 0.22;
    sat.add(wing);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(9.72, 0.14, 0.14), matSteel);
    frame.position.set(side * 8.2, 0.0, 0.0);
    sat.add(frame);
  });

  // Precision Star Tracker baffles & RCS thruster quads on corners
  [-1, 1].forEach((sx) => {
    [-1, 1].forEach((sz) => {
      const rcs = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.48, 8), matSteel);
      rcs.position.set(sx * 1.92, 1.55, sz * 1.15);
      rcs.rotation.z = -sx * 0.65;
      sat.add(rcs);
    });
  });

  // Bottom 1,550 nm FSO Optical Receiver Telescope & Gimbal Collar
  const rxGimb = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.12, 10, 28), matSteel);
  rxGimb.rotation.x = Math.PI * 0.5;
  rxGimb.position.y = -2.1;
  sat.add(rxGimb);

  const rxTelescope = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 1.05, 1.75, 18), matDarkIron);
  rxTelescope.position.set(0.0, -2.65, 0.0);
  sat.add(rxTelescope);

  const rxLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.60, 16, 10),
    new THREE.MeshBasicMaterial({ color: 0xe0f8ff })
  );
  rxLens.position.set(0.0, -3.45, 0.0);
  sat.add(rxLens);

  // Side Emerald PAT Optical Sensor Pod
  const patPod = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.2, 12), matSteel);
  patPod.position.set(1.25, -2.35, 0.35);
  sat.add(patPod);

  const patLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 8),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  patLens.position.set(1.25, -2.98, 0.35);
  sat.add(patLens);

  // Side OISL Inter-Satellite Gimbaled Optical Head
  const oislHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 1.2, 14), matSteel);
  oislHousing.rotation.z = Math.PI * 0.5;
  oislHousing.position.set(2.25, 0.35, -0.2);
  sat.add(oislHousing);

  const oislHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.54, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd })
  );
  oislHead.position.set(2.85, 0.35, -0.2);
  sat.add(oislHead);

  // Tight Anamorphic Aperture Streak ONLY at the receiver lens (ZERO giant fake blue back-ball!)
  const rxFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const rxFlare = new THREE.Sprite(rxFlareMat);
  rxFlare.position.set(0.0, -3.45, 0.0);
  rxFlare.scale.set(9.5, 2.8, 1.0);
  sat.add(rxFlare);

  return { sat, rxFlareMat };
}

function buildRealisticSpaceDataCenter({
  matGoldFoil,
  matSteel,
  matDarkIron,
  matWhiteAero,
  matServer,
  matSolar,
  flareTex
}) {
  const dcGroup = new THREE.Group();

  // Pressurized White Whipple-Shielded Main Compute Core with Panel Seams & Docking Rings
  const mainCylinder = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.65, 13.8, 28), matWhiteAero);
  mainCylinder.rotation.z = Math.PI / 2;
  dcGroup.add(mainCylinder);

  [-6.8, -3.2, 3.2, 6.8].forEach((xRing) => {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(2.74, 0.16, 10, 32), matSteel);
    collar.rotation.y = Math.PI * 0.5;
    collar.position.x = xRing;
    dcGroup.add(collar);
  });

  // Central Crinkled Gold MLI Node Hub
  const centralHub = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.45, 3.6, 12), matGoldFoil);
  centralHub.rotation.z = Math.PI / 2;
  dcGroup.add(centralHub);

  // Authentic ISS-Class Open Cross-Braced Structural Truss Spine (38m span!)
  const openTruss = buildOpenTrussSection({ length: 38.0, width: 1.35, bays: 14, matSteel });
  dcGroup.add(openTruss);

  // Rotating Quad Compute Vault Centrifuge (Armor-plated Server Modules + Gold MLI Caps)
  const podGroup = new THREE.Group();
  dcGroup.add(podGroup);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const rad = 5.45;
    const pod = new THREE.Group();
    pod.position.set(0.0, Math.cos(a) * rad, Math.sin(a) * rad);

    // Twin structural docking struts per compute vault
    [-1.8, 1.8].forEach((xOff) => {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.3, 8), matSteel);
      strut.position.set(xOff, -Math.cos(a) * 1.8, -Math.sin(a) * 1.8);
      strut.rotation.x = a;
      pod.add(strut);
    });

    const vault = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 7.6, 20), matServer);
    vault.rotation.z = Math.PI / 2;
    pod.add(vault);

    [-3.95, 3.95].forEach((xCap) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.75, 0.68, 20), matGoldFoil);
      cap.rotation.z = Math.PI / 2;
      cap.position.x = xCap;
      pod.add(cap);
    });

    const ringBand = new THREE.Mesh(new THREE.TorusGeometry(1.82, 0.08, 8, 28), matDarkIron);
    ringBand.rotation.y = Math.PI * 0.5;
    pod.add(ringBand);

    podGroup.add(pod);
  }

  // Quad Articulated Photovoltaic Solar Wing Arrays with Rotary Alpha-Gimbals
  [-14.2, 14.2].forEach((xSide) => {
    const gimbal = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.2, 12), matGoldFoil);
    gimbal.rotation.z = Math.PI * 0.5;
    gimbal.position.set(xSide, 0.0, 0.0);
    dcGroup.add(gimbal);

    [-5.0, 5.0].forEach((zOff) => {
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.10, 10.6, 6), matSteel);
      mast.rotation.x = Math.PI * 0.5;
      mast.position.set(xSide, 0.0, zOff * 0.5);
      dcGroup.add(mast);

      const wing = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.08, 6.2), matSolar);
      wing.position.set(xSide, 0.0, zOff);
      wing.rotation.x = 0.22;
      dcGroup.add(wing);
    });
  });

  // White Accordion Cryo-Thermal Radiator Panels (Space Data Center Heat Rejection!)
  [-7.8, 7.8].forEach((xSide) => {
    const radBoom = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 7.6, 6), matSteel);
    radBoom.rotation.x = Math.PI * 0.5;
    radBoom.position.set(xSide, -2.4, 4.8);
    dcGroup.add(radBoom);

    const radWing = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.07, 8.2), matWhiteAero);
    radWing.position.set(xSide, -2.4, 5.4);
    radWing.rotation.x = -0.35;
    dcGroup.add(radWing);
  });

  // Left-Side OISL Acquisition & 29.25° Grazing Downlink Optical Turret
  const turret = new THREE.Mesh(new THREE.SphereGeometry(1.38, 20, 16), matDarkIron);
  turret.position.set(-6.4, -0.6, 0.0);
  dcGroup.add(turret);

  const turretCollar = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.12, 10, 28), matGoldFoil);
  turretCollar.rotation.y = Math.PI * 0.5;
  turretCollar.position.set(-6.85, -0.72, 0.0);
  dcGroup.add(turretCollar);

  const turretEmitterMat = new THREE.MeshBasicMaterial({ color: 0xe0f8ff });
  const turretEmitter = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 12), turretEmitterMat);
  turretEmitter.position.set(-7.1, -0.8, 0.0);
  dcGroup.add(turretEmitter);

  const turretFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const turretFlare = new THREE.Sprite(turretFlareMat);
  turretFlare.position.set(-7.1, -0.8, 0.0);
  turretFlare.scale.set(16.0, 4.8, 1.0);
  dcGroup.add(turretFlare);

  return { dcGroup, podGroup, turretEmitterMat, turretFlareMat };
}

function buildRelayNode({ matSteel, matGoldFoil, matSolar, flareTex }) {
  const node = new THREE.Group();
  node.add(new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.05, 1.85, 6), matGoldFoil));
  [-1, 1].forEach((s) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.07, 1.25), matSolar);
    w.position.x = s * 3.1;
    node.add(w);
  });
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.35, 10, 8), matSteel);
  lens.position.z = 1.0;
  node.add(lens);

  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: flareTex,
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  sp.scale.set(5.6, 1.8, 1.0);
  node.add(sp);
  return node;
}

/**
 * Optional Non-Blocking Real 3D .GLB Asset Upgrade Hook.
 * Supports OGS Observatory, Gateway Satellite (TDRS), Space Data Center,
 * Relay Satellites, Earth 8K, Milky Way x Andromeda Galaxy Collision,
 * and Orbiting LEO/MEO Constellation (GOES-R / Landsat 8).
 */
async function tryAttachOptionalGlbAssets({
  ogsHost,
  gatewayHost,
  dataCenterHost,
  relayHosts = [],
  earthHost = null,
  earthFallbackMeshes = [],
  galaxyHost = null,
  orbitingHosts = [],
  glowTex = null,
  isMobile = false
}) {
  const cfg = typeof window !== 'undefined' ? window.__COERJ_GLB_ASSETS : null;
  if (!cfg || typeof cfg !== 'object') return;

  const relayUrl =
    typeof cfg.relay === 'string' && cfg.relay.trim().length > 0
      ? cfg.relay.trim()
      : cfg.gateway;

  const orbitingUrls = Array.isArray(cfg.orbiting)
    ? cfg.orbiting.filter((u) => typeof u === 'string' && u.trim().length > 0)
    : typeof cfg.orbiting === 'string' && cfg.orbiting.trim().length > 0
      ? [cfg.orbiting.trim()]
      : [relayUrl].filter(Boolean);

  const targets = [
    {
      url: cfg.earth,
      fallbackUrl: null,
      host: earthHost,
      targetSpan: cfg.earthSize || 470.0,
      rotOffsetY: -1.58,
      kind: 'planet',
      hideOnLoad: earthFallbackMeshes
    },
    {
      url: cfg.ogs,
      fallbackUrl: null,
      host: ogsHost,
      targetSpan: cfg.ogsSize || 13.5,
      rotOffsetY: typeof cfg.ogsRotY === 'number' ? cfg.ogsRotY : Math.PI + 0.52,
      kind: 'spacecraft',
      snapBottomToGround: true
    },
    {
      url: cfg.gateway,
      fallbackUrl: null,
      host: gatewayHost,
      targetSpan: cfg.gatewaySize || 22.0,
      // Flip NASA TDRS parabolic dishes downward toward Earth (Nadir) to receive the 1,550 nm uplink
      rotOffsetX: typeof cfg.gatewayRotX === 'number' ? cfg.gatewayRotX : Math.PI - 0.16,
      rotOffsetY: typeof cfg.gatewayRotY === 'number' ? cfg.gatewayRotY : 0.42,
      rotOffsetZ: typeof cfg.gatewayRotZ === 'number' ? cfg.gatewayRotZ : 0.0,
      kind: 'spacecraft'
    },
    { url: cfg.dataCenter, fallbackUrl: null, host: dataCenterHost, targetSpan: cfg.dataCenterSize || 42.0, rotOffsetY: 0.0, kind: 'spacecraft' },
    {
      url: cfg.galaxy,
      fallbackUrl: null,
      host: galaxyHost,
      targetSpan: cfg.galaxySize || 980.0,
      rotOffsetY: 0.42,
      kind: 'galaxy'
    },
    ...(Array.isArray(relayHosts)
      ? relayHosts.map((rh, idx) => ({
          url: relayUrl,
          fallbackUrl: cfg.gateway || null,
          host: rh,
          targetSpan: cfg.relaySize || 16.5,
          rotOffsetY: 0.55 + idx * 0.95,
          kind: 'spacecraft'
        }))
      : []),
    ...(Array.isArray(orbitingHosts) && orbitingUrls.length > 0
      ? orbitingHosts.map((oh, idx) => ({
          url: orbitingUrls[idx % orbitingUrls.length],
          fallbackUrl: relayUrl || cfg.gateway || null,
          host: oh,
          targetSpan: cfg.orbitingSize || 11.5,
          rotOffsetY: idx * 1.15,
          kind: 'spacecraft'
        }))
      : [])
  ].filter((t) => typeof t.url === 'string' && t.url.trim().length > 0 && t.host);

  if (targets.length === 0) return;

  try {
    const [{ GLTFLoader }, { DRACOLoader }] = await Promise.all([
      import('three/addons/loaders/GLTFLoader.js'),
      import('three/addons/loaders/DRACOLoader.js')
    ]);
    const loader = new GLTFLoader();
    const dracoLoader = new DRACOLoader();
    dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    dracoLoader.setDecoderConfig({ type: 'js' });
    loader.setDRACOLoader(dracoLoader);

    // Deduplicated per-URL promise cache so each .glb downloads once and attaches immediately!
    const scenePromiseByUrl = new Map();
    const fetchNormalizedScene = (rawUrl) => {
      if (!rawUrl) return Promise.resolve(null);
      const safeUrl = encodeURI(decodeURI(rawUrl));
      if (!scenePromiseByUrl.has(safeUrl)) {
        scenePromiseByUrl.set(
          safeUrl,
          new Promise((resolve) => {
            loader.load(
              safeUrl,
              (gltf) => {
                if (gltf && gltf.scene) {
                  gltf.scene.updateMatrixWorld(true);
                  resolve(gltf.scene);
                } else {
                  resolve(null);
                }
              },
              undefined,
              (loadErr) => {
                console.warn('[spaceDataCenter] Failed to load 3D GLB:', safeUrl, loadErr);
                resolve(null);
              }
            );
          })
        );
      }
      return scenePromiseByUrl.get(safeUrl);
    };

    const mountCloneToHost = (baseScene, targetSpec, sourceLabel) => {
      const model = baseScene.clone(true);
      model.updateMatrixWorld(true);

      // WebGPU-Safe PointCloud Converter (e.g., galaxy_collision_2_-_milky_way_x_andromeda.glb):
      // Three.js r172 WebGPURenderer can fail/halt when rendering glTF THREE.Points directly!
      // Convert any THREE.Points into a single-draw-call InstancedMesh of glowing star sprites.
      const pointNodes = [];
      let meshCount = 0;
      model.traverse((node) => {
        if (node.isPoints && node.geometry && node.geometry.attributes && node.geometry.attributes.position) {
          pointNodes.push(node);
        } else if (node.isMesh) {
          meshCount += 1;
        }
      });

      if (pointNodes.length > 0 && meshCount === 0) {
        const starPositions = [];
        const starColors = [];
        const tmpP = new THREE.Vector3();
        const tmpC = new THREE.Color();
        // Balanced star budget for locked 60–120 FPS (eliminates mobile additive overdraw stutter!)
        const maxStars = isMobile ? 720 : 2600;

        let totalVerts = 0;
        pointNodes.forEach((pn) => {
          totalVerts += pn.geometry.attributes.position.count;
        });
        const stride = Math.max(1, Math.floor(totalVerts / maxStars));

        pointNodes.forEach((pn) => {
          const posAttr = pn.geometry.attributes.position;
          const colAttr = pn.geometry.attributes.color;
          const matCol =
            pn.material && pn.material.color ? pn.material.color : new THREE.Color(0xc4b5fd);
          for (let i = 0; i < posAttr.count; i += stride) {
            tmpP.fromBufferAttribute(posAttr, i).applyMatrix4(pn.matrixWorld);
            starPositions.push(tmpP.x, tmpP.y, tmpP.z);
            if (colAttr) {
              tmpC.setRGB(colAttr.getX(i), colAttr.getY(i), colAttr.getZ(i));
            } else {
              tmpC.copy(matCol);
            }
            starColors.push(tmpC.r, tmpC.g, tmpC.b);
          }
        });

        const count = Math.floor(starPositions.length / 3);
        if (count > 0) {
          const box = new THREE.Box3();
          for (let i = 0; i < count; i++) {
            tmpP.set(starPositions[i * 3], starPositions[i * 3 + 1], starPositions[i * 3 + 2]);
            box.expandByPoint(tmpP);
          }
          const size = new THREE.Vector3();
          const center = new THREE.Vector3();
          box.getSize(size);
          box.getCenter(center);
          const maxDim = Math.max(0.001, size.x, size.y, size.z);
          const normScale = targetSpec.targetSpan / maxDim;

          const starGeo = new THREE.PlaneGeometry(1.32, 1.32);
          const starMat = new THREE.MeshBasicMaterial({
            map: glowTex || null,
            color: 0xffffff,
            transparent: true,
            opacity: 0.86,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
            depthWrite: false,
            fog: false
          });
          const inst = new THREE.InstancedMesh(starGeo, starMat, count);
          inst.frustumCulled = false;

          // Rich Hubble / JWST Cosmic Palette: Warm Gold Core -> Violet-Magenta Arms -> Starlight Cyan Halo
          const colCoreWarm = new THREE.Color(0xfff1d6);
          const colArmViolet = new THREE.Color(0xc084fc);
          const colArmCyan = new THREE.Color(0x7dd3fc);
          const dummy = new THREE.Object3D();

          for (let i = 0; i < count; i++) {
            const sx = (starPositions[i * 3] - center.x) * normScale;
            const sy = (starPositions[i * 3 + 1] - center.y) * normScale;
            const sz = (starPositions[i * 3 + 2] - center.z) * normScale;
            const radNorm = clamp01(Math.hypot(sx, sy, sz) / (targetSpec.targetSpan * 0.44));
            const coreBias = Math.pow(1.0 - radNorm, 2.2);

            dummy.position.set(sx, sy, sz);
            dummy.lookAt(0, 0, 320);

            const rnd = spaceHash2D(i, 4.7);
            const isHeroStar = rnd > 0.94;
            const sc = isHeroStar
              ? 1.65 + spaceHash2D(i, 8.3) * 1.35
              : 0.38 + Math.pow(rnd, 1.6) * 1.15 + coreBias * 0.72;
            dummy.scale.setScalar(sc);
            dummy.updateMatrix();
            inst.setMatrixAt(i, dummy.matrix);

            // Blend original GLB vertex colors with vibrant cosmic core/spiral tints
            tmpC.setRGB(
              starColors[i * 3],
              starColors[i * 3 + 1],
              starColors[i * 3 + 2]
            );
            const tint = i % 3 === 0 ? colArmCyan : colArmViolet;
            tmpC.lerp(tint, 0.36).lerp(colCoreWarm, coreBias * 0.62);
            tmpC.multiplyScalar(1.08 + coreBias * 0.35);
            inst.setColorAt(i, tmpC);
          }
          inst.instanceMatrix.needsUpdate = true;
          if (inst.instanceColor) inst.instanceColor.needsUpdate = true;

          targetSpec.host.clear();
          targetSpec.host.add(inst);
          console.info(
            '[spaceDataCenter] Converted PointCloud GLB to IMAX WebGPU Galaxy:',
            sourceLabel,
            'stars:',
            count
          );
        }
        return;
      }

      // Remove any stray THREE.Points inside mixed GLBs so WebGPU never stalls
      pointNodes.forEach((pn) => {
        if (pn.parent) pn.parent.remove(pn);
      });

      // Apply astrophysically accurate material & shadow rules per celestial body type
      model.traverse((node) => {
        if (!node.isMesh) return;
        const mats = Array.isArray(node.material) ? node.material : [node.material];

        if (targetSpec.kind === 'star') {
          // Sun is a self-luminous star: NEVER casts/receives dark shadows!
          node.castShadow = false;
          node.receiveShadow = false;
          mats.forEach((m) => {
            if (!m) return;
            if (m.map && !m.emissiveMap) m.emissiveMap = m.map;
            if (m.emissive) m.emissive.setHex(0xffd88a);
            if (typeof m.emissiveIntensity === 'number') m.emissiveIntensity = 1.75;
            if (typeof m.roughness === 'number') m.roughness = 0.95;
            m.fog = false;
          });
        } else if (targetSpec.kind === 'galaxy') {
          node.castShadow = false;
          node.receiveShadow = false;
          node.frustumCulled = false;
          mats.forEach((m) => {
            if (!m) return;
            m.fog = false;
            if (m.transparent) {
              m.depthWrite = false;
              m.blending = THREE.AdditiveBlending;
            }
          });
        } else if (targetSpec.kind === 'planet') {
          // Earth 8K: crisp astrophysical Sun-driven Day/Night terminator
          node.castShadow = false;
          node.receiveShadow = false;
          mats.forEach((m) => {
            if (!m) return;
            m.fog = false;
            if (typeof m.envMapIntensity === 'number') {
              m.envMapIntensity = 0.08;
            }
          });
        } else {
          // Only ground OGS casts shadows on Desktop; disable shadow casting on mobile & orbital spacecraft GLBs
          const isGroundStructure = !isMobile && Boolean(targetSpec.snapBottomToGround);
          node.castShadow = isGroundStructure;
          node.receiveShadow = isGroundStructure;
        }
      });

      let box = new THREE.Box3().setFromObject(model);
      // Fix for multi-body Earth+Moon+Atmosphere GLBs (like earth_8k.glb):
      // Measure ONLY the solid opaque Earth surface sphere so it fits 1:1 inside rayleighShell!
      if (targetSpec.kind === 'planet' && targetSpec.targetSpan > 150.0) {
        const meshBoxes = [];
        model.traverse((n) => {
          if (n.isMesh) {
            const mb = new THREE.Box3().setFromObject(n);
            const ms = new THREE.Vector3();
            mb.getSize(ms);
            const diag = ms.length();
            const mat = Array.isArray(n.material) ? n.material[0] : n.material;
            const isTransparent = Boolean(mat && (mat.transparent || (typeof mat.opacity === 'number' && mat.opacity < 0.95)));
            if (diag > 0.0001) meshBoxes.push({ node: n, box: mb, diag, isTransparent });
          }
        });
        if (meshBoxes.length > 0) {
          const opaqueMeshes = meshBoxes.filter((m) => !m.isTransparent);
          const pool = opaqueMeshes.length > 0 ? opaqueMeshes : meshBoxes;
          pool.sort((a, b) => b.diag - a.diag);
          const primary = pool[0];
          const primaryCenter = new THREE.Vector3();
          primary.box.getCenter(primaryCenter);
          // Hide any distant companion moon attached inside earth_8k.glb
          meshBoxes.forEach((item) => {
            const c = new THREE.Vector3();
            item.box.getCenter(c);
            if (c.distanceTo(primaryCenter) > primary.diag * 0.85) {
              item.node.visible = false;
            }
          });
          // Lock bounding box strictly to the solid Earth surface sphere (zero blue-halo gap!)
          box = primary.box.clone();
        }
      }
      const size = new THREE.Vector3();
      const center = new THREE.Vector3();
      box.getSize(size);
      box.getCenter(center);
      const maxDim = Math.max(0.001, size.x, size.y, size.z);
      const normScale = targetSpec.targetSpan / maxDim;

      const wrapper = new THREE.Group();
      if (targetSpec.snapBottomToGround) {
        model.position.set(-center.x, -box.min.y, -center.z);
      } else {
        model.position.sub(center);
      }
      wrapper.add(model);
      wrapper.scale.setScalar(normScale);
      if (targetSpec.rotOffsetX) wrapper.rotation.x = targetSpec.rotOffsetX;
      if (targetSpec.rotOffsetY) wrapper.rotation.y = targetSpec.rotOffsetY;
      if (targetSpec.rotOffsetZ) wrapper.rotation.z = targetSpec.rotOffsetZ;

      if (targetSpec.kind === 'planet' || targetSpec.kind === 'star' || targetSpec.kind === 'galaxy') {
        targetSpec.host.clear();
        targetSpec.host.add(wrapper);
        if (Array.isArray(targetSpec.hideOnLoad)) {
          targetSpec.hideOnLoad.forEach((m) => {
            if (m) m.visible = false;
          });
        }
      } else {
        const keepFx = [];
        targetSpec.host.children.forEach((ch) => {
          if (ch.isSprite || (ch.userData && ch.userData.keepOnGlbSwap)) {
            keepFx.push(ch);
          }
        });
        targetSpec.host.clear();
        targetSpec.host.add(wrapper);
        keepFx.forEach((fx) => targetSpec.host.add(fx));
      }
      console.info('[spaceDataCenter] Mounted real 3D GLB:', sourceLabel);
    };

    // 2-Batch Priority Loader:
    //   Batch 1: Download Moon, Sun, OGS & Satellites FIRST with 100% bandwidth (finishes at GO Gate!)
    //   Batch 2: Download heavy Earth 8K & Galaxy AFTER Batch 1 so Moon is never starved!
    const isHeavyTarget = (t) =>
      t.kind === 'galaxy' || (t.kind === 'planet' && t.targetSpan > 150.0);
    const priorityBatch = targets.filter((t) => !isHeavyTarget(t));
    const heavyBatch = targets.filter((t) => isHeavyTarget(t));

    const loadBatch = async (batch) => {
      await Promise.all(
        batch.map(async (t) => {
          try {
            let baseScene = await fetchNormalizedScene(t.url);
            let usedUrl = t.url;
            if (!baseScene && t.fallbackUrl && t.fallbackUrl !== t.url) {
              baseScene = await fetchNormalizedScene(t.fallbackUrl);
              usedUrl = t.fallbackUrl;
            }
            if (baseScene) {
              mountCloneToHost(baseScene, t, usedUrl);
            }
          } catch (mountErr) {
            console.warn('[spaceDataCenter] Skipped problematic GLB:', t.url, mountErr);
          }
        })
      );
    };

    await loadBatch(priorityBatch);
    await loadBatch(heavyBatch);

    dracoLoader.dispose();
  } catch (err) {
    console.warn('[spaceDataCenter] Optional GLB asset loader skipped:', err);
  }
}

// ============================================================================
// 6. MAIN PURE 1,550 nm FSO SPACE TELECOM & GRAZING RETURN WORLD FACTORY
// ============================================================================
export function createSpaceDataCenter({ scene, glowTex, state }) {
  void state;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const flareTex = createAnamorphicApertureFlareTex();
  const sunriseStarTex = createOrbitalSunriseStarburstTex();
  const goldFoilMaps = createKaptonMliGoldMaps();
  const whiteHullMaps = createAerospaceHullMaps('#eef4fa', 'rgba(30, 41, 59, 0.25)');
  const steelHullMaps = createAerospaceHullMaps('#3b4a5e', 'rgba(15, 23, 42, 0.42)');
  const concretePadMaps = createWeatheredConcretePadMaps();
  const serverMaps = createServerModuleMaps();
  const solarTex = createSolarArrayMaps();

  const matSteel = new THREE.MeshStandardMaterial({
    map: steelHullMaps.map,
    bumpMap: steelHullMaps.bumpMap,
    bumpScale: 0.04,
    roughness: 0.34,
    metalness: 0.84
  });
  const matDarkIron = new THREE.MeshStandardMaterial({
    color: 0x162030,
    bumpMap: steelHullMaps.bumpMap,
    bumpScale: 0.03,
    roughness: 0.44,
    metalness: 0.78
  });
  const matDomeWhite = new THREE.MeshStandardMaterial({
    map: whiteHullMaps.map,
    bumpMap: whiteHullMaps.bumpMap,
    bumpScale: 0.035,
    roughness: 0.28,
    metalness: 0.24
  });
  const matConcreteWall = new THREE.MeshStandardMaterial({
    map: concretePadMaps.map,
    bumpMap: concretePadMaps.bumpMap,
    bumpScale: 0.08,
    roughness: 0.90,
    metalness: 0.06
  });
  const matPrimaryMirror = new THREE.MeshStandardMaterial({
    color: 0xeaf8ff,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.28,
    roughness: 0.04,
    metalness: 0.98,
    side: THREE.DoubleSide
  });
  const matGoldFoil = new THREE.MeshStandardMaterial({
    map: goldFoilMaps.map,
    bumpMap: goldFoilMaps.bumpMap,
    bumpScale: 0.14,
    color: 0xf4c44e,
    roughness: 0.26,
    metalness: 0.92
  });
  const matServer = new THREE.MeshStandardMaterial({
    map: serverMaps.map,
    emissive: 0x38bdf8,
    emissiveMap: serverMaps.emissiveMap,
    emissiveIntensity: 1.35,
    roughness: 0.36,
    metalness: 0.72
  });
  const matSolar = new THREE.MeshStandardMaterial({
    map: solarTex,
    roughness: 0.20,
    metalness: 0.78,
    side: THREE.DoubleSide
  });

  // Root Container Groups (WebGPU-safe scale(0.0001) visibility control)
  const spaceGroup = new THREE.Group();
  spaceGroup.visible = true;
  spaceGroup.scale.setScalar(0.0001);
  scene.add(spaceGroup);

  const groundGroup = new THREE.Group();
  groundGroup.visible = true;
  groundGroup.scale.setScalar(0.0001);
  scene.add(groundGroup);

  // ==========================================================================
  // 6A. EMBEDDED ALPINE OGS OBSERVATORY PEAK, ADAPTIVE OPTICS LAB & CONTROL HUB
  // ==========================================================================
  const teleportGroup = new THREE.Group();
  teleportGroup.position.copy(SPACE_CONSTANTS.TELEPORT_BASE);
  groundGroup.add(teleportGroup);

  // Weathered Concrete Foundation Pad sitting flush on sculpted Everest DEM bench
  const padMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(17.9, 18.2, 0.72, 36),
    matConcreteWall
  );
  padMesh.position.y = -0.22;
  padMesh.receiveShadow = true;
  teleportGroup.add(padMesh);

  const alpinePadDetails = buildEmbeddedAlpinePadDetails({
    matSteel,
    matDarkIron,
    matConcreteWall
  });
  teleportGroup.add(alpinePadDetails);

  // Control Bunker & Telemetry Mast on West side of OGS Pad
  const bunker = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.9, 5.2), matDarkIron);
  bunker.position.set(-10.4, 1.55, 5.8);
  bunker.castShadow = true;
  bunker.receiveShadow = true;
  teleportGroup.add(bunker);

  const bunkerRoof = new THREE.Mesh(new THREE.BoxGeometry(6.7, 0.24, 5.5), matDomeWhite);
  bunkerRoof.position.set(-10.4, 3.12, 5.8);
  teleportGroup.add(bunkerRoof);

  const bunkerWindow = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 0.65, 0.12),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  bunkerWindow.position.set(-10.4, 2.05, 8.42);
  teleportGroup.add(bunkerWindow);

  const commMast = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 9.2, 8), matSteel);
  commMast.position.set(-11.8, 4.7, -5.6);
  teleportGroup.add(commMast);

  const mastCross = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.12), matSteel);
  mastCross.position.set(-11.8, 7.6, -5.6);
  teleportGroup.add(mastCross);

  const mastBeaconMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
  const mastBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), mastBeaconMat);
  mastBeacon.position.set(-11.8, 9.45, -5.6);
  teleportGroup.add(mastBeacon);

  // Hero Optical Ground Station (OGS) Observatory Dome (swapped to ogs-observatory.glb)
  const heroOgs = buildOpticalGroundStationObservatory({
    matSteel,
    matDarkIron,
    matDomeWhite,
    matPrimaryMirror,
    flareTex
  });
  heroOgs.ogsGroup.position.set(
    SPACE_CONSTANTS.OGS_DOME_POS.x - SPACE_CONSTANTS.TELEPORT_BASE.x,
    0.0,
    SPACE_CONSTANTS.OGS_DOME_POS.z - SPACE_CONSTANTS.TELEPORT_BASE.z
  );
  teleportGroup.add(heroOgs.ogsGroup);

  // Glass-Walled Adaptive Optics (19-Segment Deformable Mirror) & PAT Lab
  const aoPatLab = buildAdaptiveOpticsPatLab({
    matSteel,
    matDarkIron,
    matPrimaryMirror,
    flareTex
  });
  aoPatLab.labGroup.position.set(
    SPACE_CONSTANTS.AO_PAT_LAB_POS.x - SPACE_CONSTANTS.TELEPORT_BASE.x,
    0.0,
    SPACE_CONSTANTS.AO_PAT_LAB_POS.z - SPACE_CONSTANTS.TELEPORT_BASE.z
  );
  teleportGroup.add(aoPatLab.labGroup);

  // Coudé Optical Relay Path linking Adaptive Optics Lab -> Hero OGS Telescope Base
  const coudeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(
      SPACE_CONSTANTS.AO_PAT_LAB_POS.x - SPACE_CONSTANTS.TELEPORT_BASE.x,
      2.35,
      SPACE_CONSTANTS.AO_PAT_LAB_POS.z - SPACE_CONSTANTS.TELEPORT_BASE.z
    ),
    new THREE.Vector3(3.4, 2.15, 2.2),
    new THREE.Vector3(
      SPACE_CONSTANTS.OGS_DOME_POS.x - SPACE_CONSTANTS.TELEPORT_BASE.x,
      2.65,
      SPACE_CONSTANTS.OGS_DOME_POS.z - SPACE_CONSTANTS.TELEPORT_BASE.z
    )
  ]);
  const coudeBeamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  teleportGroup.add(new THREE.Mesh(new THREE.TubeGeometry(coudeCurve, 24, 0.14, 8, false), coudeBeamMat));

  // ==========================================================================
  // 6B. MEDICAL USER HUB & SUBTERRANEAN 1,550 NM OPTICAL FIBER BACKBONE
  // ==========================================================================
  const userHubGroup = new THREE.Group();
  userHubGroup.position.copy(SPACE_CONSTANTS.USER_HUB_POS);
  groundGroup.add(userHubGroup);

  const hubPlinth = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.6, 2.6, 12), matConcreteWall);
  hubPlinth.position.y = -1.2;
  userHubGroup.add(hubPlinth);

  const hubCore = new THREE.Mesh(new THREE.BoxGeometry(5.6, 4.2, 5.6), matDarkIron);
  hubCore.position.y = 2.1;
  userHubGroup.add(hubCore);

  const hubGlassBand = new THREE.Mesh(
    new THREE.BoxGeometry(5.82, 1.35, 5.82),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 })
  );
  hubGlassBand.position.y = 2.65;
  userHubGroup.add(hubGlassBand);

  const userHalo = new THREE.Mesh(
    new THREE.TorusGeometry(6.2, 0.11, 8, 44),
    new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.80,
      blending: THREE.AdditiveBlending
    })
  );
  userHalo.rotation.x = Math.PI * 0.5;
  userHalo.position.y = 0.25;
  userHubGroup.add(userHalo);

  // Terminate subterranean 1,550 nm fiber neatly inside the outer concrete foundation wall
  // (y = 11.4, 3.1m below the pad deck) so it NEVER pierces up through the station floor or glass lab!
  const fiberCurve = new THREE.CatmullRomCurve3([
    SPACE_CONSTANTS.USER_HUB_POS.clone().add(new THREE.Vector3(0.0, 1.2, 0.0)),
    new THREE.Vector3(-32.0, 8.2, 155.5),
    new THREE.Vector3(-21.5, 10.2, 144.5),
    new THREE.Vector3(-12.6, 11.4, 135.2)
  ]);

  const fiberTubeMats = [];
  const fiberCoreMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const fiberSheathMat = new THREE.MeshBasicMaterial({
    color: 0x0284c7,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  fiberTubeMats.push(fiberCoreMat, fiberSheathMat);

  groundGroup.add(new THREE.Mesh(new THREE.TubeGeometry(fiberCurve, 48, 0.18, 8, false), fiberCoreMat));
  groundGroup.add(new THREE.Mesh(new THREE.TubeGeometry(fiberCurve, 48, 0.52, 8, false), fiberSheathMat));

  const fiberPackets = [];
  const fiberPacketCount = isMobile ? 8 : 14;
  for (let fp = 0; fp < fiberPacketCount; fp++) {
    const fpMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: fp % 3 === 0 ? 0x34d399 : 0x7dd3fc,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(fpMat);
    sp.scale.setScalar(0.0001);
    groundGroup.add(sp);
    fiberPackets.push({
      curve: fiberCurve,
      sp,
      mat: fpMat,
      phase: fp / fiberPacketCount,
      speed: 0.34 + (fp % 3) * 0.06
    });
  }

  // ==========================================================================
  // 6C. ASTROPHYSICAL CELESTIAL SYSTEM: EARTH 8K + IMAX GALAXY + ORBITING SATS
  // ==========================================================================
  const earthGroup = new THREE.Group();
  const earthRadius = 235.0;
  earthGroup.position.set(4.0, -124.0, 52.0);
  spaceGroup.add(earthGroup);

  const earthMaps = createNasaEarthMaps2K();
  const earthCloudsTex = createEarthCloudsTex();
  const uEarthOpacity = uniform(0.0);

  const earthMatBundle = createTslNasaEarthMaterial({
    albedoTex: earthMaps.albedoTex,
    maskTex: earthMaps.maskTex,
    uOpacity: uEarthOpacity
  });
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, 72, 48),
    earthMatBundle.mat
  );
  earthMesh.rotation.set(0.28, -1.58, 0.05);
  earthGroup.add(earthMesh);

  const earthCloudMat = new THREE.MeshStandardMaterial({
    map: earthCloudsTex,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    roughness: 0.92,
    metalness: 0.0
  });
  const earthCloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.010, 56, 36),
    earthCloudMat
  );
  earthGroup.add(earthCloudMesh);

  // Razor-thin Fresnel Rayleigh Atmospheric Limb Shell hugging Earth 8K tightly (1.011x)
  const rayleighBundle = createTslRayleighLimbMaterial({ uOpacity: uEarthOpacity });
  const rayleighShell = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.011, 64, 42),
    rayleighBundle.mat
  );
  earthGroup.add(rayleighShell);

  const realEarthGlbHost = new THREE.Group();
  earthGroup.add(realEarthGlbHost);

  // ISS-Grade Golden-Orange Orbital Sunrise peeking directly over Earth's visible curved Rayleigh limb
  // Placed along the orbital horizon tangent so the 360° camera sweeps straight into backlit solar panels!
  const solarEclipseGroup = new THREE.Group();
  const eclipseDir = new THREE.Vector3(0.525, 0.845, -0.100).normalize();
  solarEclipseGroup.position.copy(eclipseDir).multiplyScalar(earthRadius * 1.036);
  earthGroup.add(solarEclipseGroup);

  // Layer 1: 16-Ray Golden-Orange Starburst Diffraction Core (ISS Lens Flare)
  const solarSunriseStarMat = new THREE.SpriteMaterial({
    map: sunriseStarTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const solarSunriseStar = new THREE.Sprite(solarSunriseStarMat);
  solarSunriseStar.scale.set(175.0, 175.0, 1.0);
  solarEclipseGroup.add(solarSunriseStar);

  // Layer 2: Wide Warm-Amber Anamorphic Horizon Streak hugging Earth's blue atmosphere edge
  const solarEclipseStreakMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xffb347,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const solarEclipseStreak = new THREE.Sprite(solarEclipseStreakMat);
  solarEclipseStreak.scale.set(340.0, 48.0, 1.0);
  solarEclipseGroup.add(solarEclipseStreak);

  // Layer 3: Deep Fiery-Orange Atmospheric Horizon Scattering Corona
  const solarEclipseCoronaMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xff6e1a,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const solarEclipseCorona = new THREE.Sprite(solarEclipseCoronaMat);
  solarEclipseCorona.scale.set(220.0, 140.0, 1.0);
  solarEclipseGroup.add(solarEclipseCorona);

  // Warm Golden-Orange Orbital Sunrise Backlight kissing the spacecraft solar arrays during 360° sweep
  const sunriseRimLight = new THREE.PointLight(0xff8a24, 0.0, 340.0, 1.05);
  sunriseRimLight.position.set(112.0, 134.0, 52.0);
  spaceGroup.add(sunriseRimLight);

  // Grand IMAX Milky Way x Andromeda Galaxy Collision Backdrop + Volumetric Nebula Core Glow
  const galaxyGroup = new THREE.Group();
  galaxyGroup.position.set(-72.0, 224.0, -330.0);
  galaxyGroup.rotation.set(0.32, 0.42, -0.24);
  galaxyGroup.scale.setScalar(0.0001);
  spaceGroup.add(galaxyGroup);

  const realGalaxyGlbHost = new THREE.Group();
  galaxyGroup.add(realGalaxyGlbHost);

  // 3-Layer Soft Additive Nebula Halos giving the 3D Point-Cloud Galaxy true Hubble/JWST depth!
  const galaxyNebulaOuterMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7c3aed,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const galaxyNebulaOuter = new THREE.Sprite(galaxyNebulaOuterMat);
  galaxyNebulaOuter.scale.set(560.0, 240.0, 1.0);
  galaxyGroup.add(galaxyNebulaOuter);

  const galaxyNebulaMidMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const galaxyNebulaMid = new THREE.Sprite(galaxyNebulaMidMat);
  galaxyNebulaMid.position.set(42.0, 14.0, 6.0);
  galaxyNebulaMid.scale.set(340.0, 165.0, 1.0);
  galaxyGroup.add(galaxyNebulaMid);

  const galaxyNebulaCoreMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffedd5,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const galaxyNebulaCore = new THREE.Sprite(galaxyNebulaCoreMat);
  galaxyNebulaCore.scale.set(170.0, 105.0, 1.0);
  galaxyGroup.add(galaxyNebulaCore);

  // Orbiting Satellite Constellation circling Earth along tilted LEO/MEO planes (GOES-R & Landsat 8)
  const orbitingGroup = new THREE.Group();
  earthGroup.add(orbitingGroup);

  const orbitSpecs = [
    { radius: earthRadius + 28.0, inclX:  0.18, inclZ: -0.22, speed:  0.075, phase:  0.35 },
    { radius: earthRadius + 34.0, inclX: -0.26, inclZ:  0.16, speed: -0.064, phase:  1.42 },
    { radius: earthRadius + 40.0, inclX:  0.34, inclZ:  0.28, speed:  0.056, phase:  2.55 },
    { radius: earthRadius + 31.0, inclX: -0.14, inclZ: -0.32, speed:  0.068, phase: -0.82 },
    { radius: earthRadius + 46.0, inclX:  0.22, inclZ:  0.12, speed: -0.050, phase:  4.10 }
  ];
  const orbitingSats = orbitSpecs.map((os, idx) => {
    const plane = new THREE.Group();
    plane.rotation.set(os.inclX, 0.0, os.inclZ);
    orbitingGroup.add(plane);

    const satNode = buildRelayNode({ matSteel, matGoldFoil, matSolar, flareTex });
    satNode.scale.setScalar(0.85);
    plane.add(satNode);

    return {
      plane,
      satNode,
      radius: os.radius,
      speed: os.speed,
      phase: os.phase,
      idx
    };
  });

  // Crisp Pinpoint Deep-Space Starfield (realistic IMAX star magnitudes, zero big fuzzy blobs!)
  const starCount = isMobile ? 280 : 620;
  const starGeo = new THREE.PlaneGeometry(0.46, 0.46);
  const starMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xf0f8ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const starInst = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starInst.frustumCulled = false;
  const starDummy = new THREE.Object3D();
  for (let i = 0; i < starCount; i++) {
    const th = spaceHash2D(i, 1.4) * Math.PI * 2;
    const ph = Math.acos(2.0 * spaceHash2D(i, 4.9) - 1.0);
    const rad = 210.0 + spaceHash2D(i, 8.2) * 240.0;
    starDummy.position.set(
      Math.sin(ph) * Math.cos(th) * rad,
      165.0 + Math.cos(ph) * rad * 0.72,
      115.0 + Math.sin(ph) * Math.sin(th) * rad
    );
    starDummy.lookAt(0, 160, 115);
    starDummy.scale.setScalar(0.28 + Math.pow(spaceHash2D(i, 6.7), 2.2) * 1.05);
    starDummy.updateMatrix();
    starInst.setMatrixAt(i, starDummy.matrix);
  }
  starInst.instanceMatrix.needsUpdate = true;
  spaceGroup.add(starInst);

  // ==========================================================================
  // 6D. ALL-OPTICAL GATEWAY SATELLITE, OISL RELAYS & MODULAR SPACE DATA CENTER
  // ==========================================================================
  const gatewayPos = SPACE_CONSTANTS.GATEWAY_SAT_POS;
  const dataCenterPos = SPACE_CONSTANTS.DATA_CENTER_POS;
  const dataCenterTurretWorld = dataCenterPos.clone().add(new THREE.Vector3(-7.1, -0.8, 0.0));

  const gatewaySat = buildAllOpticalGatewaySatellite({
    matGoldFoil,
    matSteel,
    matDarkIron,
    matSolar,
    flareTex
  });
  gatewaySat.sat.position.copy(gatewayPos);
  spaceGroup.add(gatewaySat.sat);

  const orbitalDataCenter = buildRealisticSpaceDataCenter({
    matGoldFoil,
    matSteel,
    matDarkIron,
    matWhiteAero: matDomeWhite,
    matServer,
    matSolar,
    flareTex
  });
  orbitalDataCenter.dcGroup.position.copy(dataCenterPos);
  spaceGroup.add(orbitalDataCenter.dcGroup);

  const relayCoords = [
    new THREE.Vector3(-42.0, 174.0, 96.0),
    new THREE.Vector3(2.0, 192.0, 86.0),
    new THREE.Vector3(56.0, 166.0, 128.0)
  ];
  const relayNodes = relayCoords.map((pos, idx) => {
    const mesh = buildRelayNode({ matSteel, matGoldFoil, matSolar, flareTex });
    mesh.position.copy(pos);
    mesh.lookAt(dataCenterPos);
    spaceGroup.add(mesh);
    return { mesh, basePos: pos.clone(), phase: idx * 1.9 };
  });

  // Non-blocking optional NASA / Sketchfab .GLB asset swap hook (zero overhead if unconfigured)
  tryAttachOptionalGlbAssets({
    ogsHost: heroOgs.ogsGroup,
    gatewayHost: gatewaySat.sat,
    dataCenterHost: orbitalDataCenter.dcGroup,
    relayHosts: relayNodes.map((rn) => rn.mesh),
    earthHost: realEarthGlbHost,
    earthFallbackMeshes: [earthMesh, earthCloudMesh],
    galaxyHost: realGalaxyGlbHost,
    orbitingHosts: orbitingSats.map((os) => os.satNode),
    glowTex,
    isMobile
  });

  // ==========================================================================
  // 6E. 4-LAYER VOLUMETRIC FRESNEL TSL OPTICAL LINKS (ZERO PLASTIC TUBES!)
  // ==========================================================================
  // 1. Emerald PAT Acquisition Beacon Laser (OGS Side Projector -> LEO Gateway)
  const patBeaconLink = createVolumetricOpticalLink({
    startVec: SPACE_CONSTANTS.BEACON_EMITTER_POS,
    endVec: gatewayPos.clone().add(new THREE.Vector3(1.25, -2.98, 0.35)),
    coreRadius: 0.14,
    sheathRadius: 0.48,
    coreColor: 0xd1fae5,
    glowColor: 0x34d399,
    speedSign: 1.0,
    packetCount: 10,
    glowTex,
    flareTex,
    addEndFlares: true,
    flareScale: 6.5
  });
  spaceGroup.add(patBeaconLink.group);

  // 2. Primary 1,550 nm FSO Optical Laser Uplink (OGS Primary Mirror -> LEO Gateway)
  const fsoUplinkBeam = createVolumetricOpticalLink({
    startVec: SPACE_CONSTANTS.OPT_EMITTER_POS,
    endVec: gatewayPos.clone().add(new THREE.Vector3(0.0, -3.45, 0.0)),
    coreRadius: 0.32,
    sheathRadius: 1.38,
    coreColor: 0xf8fdff,
    glowColor: 0x38bdf8,
    speedSign: 1.0,
    packetCount: 18,
    glowTex,
    flareTex,
    addEndFlares: true,
    flareScale: 12.5
  });
  spaceGroup.add(fsoUplinkBeam.group);

  // 3. Primary OISL Inter-Satellite Laser Link (Gateway Satellite -> Space Data Center)
  const oislPrimaryLink = createVolumetricOpticalLink({
    startVec: gatewayPos.clone().add(new THREE.Vector3(2.85, 0.35, -0.2)),
    endVec: dataCenterTurretWorld,
    coreRadius: 0.26,
    sheathRadius: 1.12,
    coreColor: 0xf0f9ff,
    glowColor: 0x2dd4bf,
    speedSign: 1.0,
    packetCount: 14,
    glowTex,
    flareTex,
    addEndFlares: true,
    flareScale: 10.5
  });
  spaceGroup.add(oislPrimaryLink.group);

  // 4. Secondary Constellation OISL Mesh Links (with clean aperture flares at every node!)
  const oislMeshLinks = [
    [gatewayPos, relayCoords[0]],
    [relayCoords[0], relayCoords[1]],
    [relayCoords[1], dataCenterPos],
    [dataCenterPos, relayCoords[2]],
    [relayCoords[2], gatewayPos]
  ].map(([a, b], idx) => {
    const lk = createVolumetricOpticalLink({
      startVec: a,
      endVec: b,
      coreRadius: 0.12,
      sheathRadius: 0.44,
      coreColor: 0xe0f2fe,
      glowColor: idx % 2 === 0 ? 0x38bdf8 : 0x14b8a6,
      speedSign: 1.0,
      packetCount: 7,
      glowTex,
      flareTex,
      addEndFlares: true,
      flareScale: 6.0
    });
    spaceGroup.add(lk.group);
    return lk;
  });

  // 5. Unbroken 29.25° Grazing 1,550 nm Optical Return Downlink
  //    Plunges directly INTO Earth's sunlit atmosphere & cloud deck (zero space overshoot!)
  const returnGrazingDownlink = createVolumetricOpticalLink({
    startVec: dataCenterTurretWorld,
    endVec: SPACE_CONSTANTS.EARTH_ATMO_RETURN_IMPACT,
    coreRadius: 0.34,
    sheathRadius: 1.56,
    coreColor: 0xf8fdff,
    glowColor: 0x38bdf8,
    speedSign: 1.0,
    packetCount: 16,
    glowTex,
    flareTex,
    addEndFlares: true,
    flareScale: 15.0
  });
  spaceGroup.add(returnGrazingDownlink.group);

  // Luminous Atmospheric-Entry Bloom right where the 29.25° laser pierces Earth's Rayleigh limb
  const atmoEntryFlareMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const atmoEntryFlare = new THREE.Sprite(atmoEntryFlareMat);
  atmoEntryFlare.position.set(11.15, 111.3, 25.0);
  atmoEntryFlare.scale.setScalar(0.0001);
  spaceGroup.add(atmoEntryFlare);

  // ==========================================================================
  // 6F. RUNTIME STATE & CUMULATIVE SMOOTH ANIMATION CLOCKS
  // ==========================================================================
  const tmpFiberPos = new THREE.Vector3();
  const tmpSunWorldPos = new THREE.Vector3();
  const tmpCamToSun = new THREE.Vector3();
  const tmpCamToStation = new THREE.Vector3();
  const constellationFocusPos = new THREE.Vector3(10.0, 158.0, 116.0);
  let podSpinAngle = 0.0;
  let dmPhaseClock = 0.0;
  let shockwaveClock = 0.0;
  let shockwaveFired = false;

  function updateIdle({ dt, t, cameraPos, chargeProgress }) {
    void chargeProgress;
    updateLaunch({
      dt: dt || 0.016,
      t: t || 0.0,
      cameraPos,
      spaceFade: 1.0,
      fiberPower: 0.55,
      aoPatPower: 0.72,
      beaconPower: 0.45,
      uplinkPower: 0.0,
      oislPower: 0.0,
      returnBeamPower: 0.0,
      plungeProgress: 0.0,
      reentryHeat: 0.0,
      meteorTail: 0.0
    });
  }

  function updateLaunch({
    dt = 0.016,
    t = 0.0,
    cameraPos = null,
    dronePos = null,
    droneQuat = null,
    velDir = null,
    clampRetract = 0.0,
    plungeProgress = 0.0,
    reentryHeat = 0.0,
    meteorTail = 0.0,
    sonicShock = 0.0,
    reentryBackdrop = 0.0,
    snowWindIntensity = 0.0,
    cloudBreach = 0.0,
    spaceFade = 1.0,
    fiberPower = 0.0,
    aoPatPower = 0.0,
    modPower = 0.0,
    beaconPower = 0.0,
    uplinkPower = 0.0,
    oislPower = 0.0,
    returnBeamPower = 0.0
  } = {}) {
    void dronePos;
    void droneQuat;
    void velDir;
    void clampRetract;
    void sonicShock;
    void reentryBackdrop;
    void snowWindIntensity;
    void cloudBreach;

    const safeDt = Math.min(0.05, Math.max(0.001, Number(dt) || 0.016));
    const sf = clamp01(spaceFade);
    const fPow = clamp01(fiberPower);
    const aoPow = clamp01(Math.max(aoPatPower, modPower));
    const bPow = clamp01(beaconPower);
    const uPow = clamp01(uplinkPower);
    const oPow = clamp01(oislPower);
    const heat = clamp01(reentryHeat);
    const mTail = clamp01(meteorTail);
    const pProg = clamp01(plungeProgress);
    const retPow = clamp01(Math.max(returnBeamPower, pProg * 0.92, mTail * 0.65));

    const camY = cameraPos ? cameraPos.y : 20.0;
    const groundVis = sf * (1.0 - clamp01((camY - 98.0) / 30.0)) * (1.0 - clamp01(pProg * 2.5));
    // Keep .visible = true permanently and gate via scale(0.0001) to prevent WebGPU pipeline-rebuild stutters at seams!
    spaceGroup.visible = true;
    groundGroup.visible = true;
    spaceGroup.scale.setScalar(sf > 0.005 ? 1.0 : 0.0001);
      // Animate ISS-Grade Golden-Orange Orbital Sunrise along Earth's curved Rayleigh horizon
      // Dynamically swells with starburst rays & warm amber solar-panel backlight when the 360° camera faces the Sun!
      solarEclipseGroup.getWorldPosition(tmpSunWorldPos);
      let sunLookAlign = 0.52;
      if (cameraPos) {
        tmpCamToSun.subVectors(tmpSunWorldPos, cameraPos).normalize();
        tmpCamToStation.subVectors(constellationFocusPos, cameraPos).normalize();
        const rawDot = tmpCamToSun.dot(tmpCamToStation);
        sunLookAlign = clamp01((rawDot - 0.15) / 0.78);
      }

      const eclipsePulse = 0.92 + 0.08 * Math.sin(t * 2.4);
      const sunriseDrama = earthVis * (0.34 + sunLookAlign * 0.66);

      solarSunriseStarMat.opacity = clamp01(sunriseDrama * 0.96 * eclipsePulse);
      solarEclipseStreakMat.opacity = clamp01(sunriseDrama * 0.90 * eclipsePulse);
      solarEclipseCoronaMat.opacity = clamp01(sunriseDrama * 0.64 * eclipsePulse);

      const starSpan = (145.0 + sunLookAlign * 105.0 + oPow * 24.0) * eclipsePulse;
      solarSunriseStar.scale.set(starSpan, starSpan, 1.0);
      solarEclipseStreak.scale.set(
        (260.0 + sunLookAlign * 155.0 + oPow * 40.0) * eclipsePulse,
        (34.0 + sunLookAlign * 20.0) * eclipsePulse,
        1.0
      );
      solarEclipseCorona.scale.set(
        (175.0 + sunLookAlign * 95.0) * eclipsePulse,
        (115.0 + sunLookAlign * 55.0) * eclipsePulse,
        1.0
      );

      // Warm golden-amber ISS backlight bathing solar wing edges during the backlit sunrise pass
      sunriseRimLight.intensity = earthVis * (0.55 + sunLookAlign * sunLookAlign * 3.85);

      // Advance orbiting satellites smoothly around the curved Earth horizon
      for (let oi = 0; oi < orbitingSats.length; oi++) {
        const os = orbitingSats[oi];
        const ang = os.phase + t * os.speed;
        os.satNode.position.set(
          Math.sin(ang) * os.radius,
          Math.cos(ang) * os.radius,
          0.0
        );
        os.satNode.lookAt(0, 0, 0);
      }
    } else {
      sunriseRimLight.intensity = 0.0;
    }

    const starVis = clamp01((camY - 54.0) / 38.0) * sf;
    starInst.scale.setScalar(starVis > 0.01 ? 1.0 : 0.0001);
    starMat.opacity = starVis * 0.94;

    // 2. Subterranean 1,550 nm Optical Fiber Backbone & Medical User Hub
    userHalo.rotation.z = t * 1.1;
    mastBeaconMat.color.setHex(Math.sin(t * 5.0) > 0.2 ? 0x34d399 : 0x064e3b);
    const fiberVis = Math.max(fPow, retPow * 0.55) * groundVis;
    for (let i = 0; i < fiberTubeMats.length; i++) {
      fiberTubeMats[i].opacity = fiberVis * (i === 0 ? 0.85 : 0.55);
    }
    for (let i = 0; i < fiberPackets.length; i++) {
      const pk = fiberPackets[i];
      const u = (pk.phase + t * pk.speed) % 1.0;
      pk.curve.getPointAt(u, tmpFiberPos);
      pk.sp.position.copy(tmpFiberPos);
      const env = Math.sin(u * Math.PI);
      const sz = fiberVis > 0.02 ? 2.2 + env * 1.4 : 0.0001;
      pk.sp.scale.set(sz, sz, 1.0);
      pk.mat.opacity = fiberVis * env * 0.86;
    }

    // 3. Hero OGS Observatory Telescope, Atmospheric Scatter, Dome Firing Shockwave & AO/PAT Lab
    heroOgs.telescopePivot.lookAt(gatewayPos);
    heroOgs.domePivot.rotation.y =
      Math.atan2(
        gatewayPos.x - SPACE_CONSTANTS.OGS_DOME_POS.x,
        gatewayPos.z - SPACE_CONSTANTS.OGS_DOME_POS.z
      ) + 0.35;

    // One-shot atmospheric air-shockwave ring when the 1,550 nm FSO laser ignites out of the dome!
    if (uPow > 0.18 && !shockwaveFired) {
      shockwaveFired = true;
      shockwaveClock = 0.001;
    } else if (uPow < 0.02) {
      shockwaveFired = false;
      shockwaveClock = 0.0;
    }
    if (shockwaveClock > 0.0 && shockwaveClock < 1.0) {
      shockwaveClock = Math.min(1.0, shockwaveClock + safeDt * 0.95);
      const se = 1.0 - Math.pow(1.0 - shockwaveClock, 3.0);
      heroOgs.shockRing.scale.setScalar(0.65 + se * 5.2);
      heroOgs.shockRing.position.y = 8.6 + se * 5.5;
      heroOgs.shockRingMat.opacity = Math.sin(shockwaveClock * Math.PI) * 0.72 * groundVis;
    } else {
      heroOgs.shockRing.scale.setScalar(0.0001);
      heroOgs.shockRingMat.opacity = 0.0;
    }

    const scatterVal = uPow * groundVis * (0.28 + 0.06 * Math.sin(t * 12.0));
    heroOgs.uScatterPower.value = scatterVal;
    if (!heroOgs.scatterIsTsl) {
      heroOgs.scatterMat.opacity = scatterVal * 0.48;
    }

    const optEnergy = Math.max(aoPow, bPow, uPow);
    dmPhaseClock += safeDt * (2.6 + optEnergy * 3.2);
    for (let i = 0; i < aoPatLab.dmSegments.length; i++) {
      const seg = aoPatLab.dmSegments[i];
      const wave =
        Math.sin(dmPhaseClock + seg.hx * 2.4 + seg.hy * 1.8 + seg.phase) *
        (0.03 + optEnergy * 0.085);
      seg.mesh.position.z = wave;
      seg.mesh.rotation.x = Math.cos(dmPhaseClock * 0.85 + seg.phase) * 0.06 * optEnergy;
      seg.mesh.rotation.y = Math.sin(dmPhaseClock * 0.72 + seg.phase) * 0.06 * optEnergy;
    }
    aoPatLab.dmSegMat.emissiveIntensity = 0.40 + optEnergy * 0.90;

    for (let m = 0; m < aoPatLab.fsmMirrors.length; m++) {
      const fsm = aoPatLab.fsmMirrors[m];
      const sgn = fsm.idx === 0 ? 1 : -1;
      fsm.mount.rotation.y = sgn * 0.62 + Math.sin(t * 7.5 + fsm.idx * 2.1) * 0.08 * optEnergy;
      fsm.mount.rotation.x = Math.cos(t * 6.2 + fsm.idx * 1.7) * 0.06 * optEnergy;
    }

    aoPatLab.benchBeamMat.opacity = (0.22 + optEnergy * 0.76) * groundVis;
    aoPatLab.wfsBeamMat.opacity = (0.20 + Math.max(aoPow, bPow) * 0.76) * groundVis;
    aoPatLab.labLight.intensity = (1.1 + optEnergy * 2.8) * groundVis;
    aoPatLab.labFlareMat.opacity = (0.16 + optEnergy * 0.45) * groundVis;
    coudeBeamMat.opacity = (0.20 + optEnergy * 0.78) * groundVis;

    heroOgs.optFlareMat.opacity = uPow * groundVis * (0.76 + 0.22 * Math.sin(t * 14.0));
    heroOgs.beaconFlareMat.opacity = bPow * groundVis * (0.68 + 0.25 * Math.sin(t * 16.0));

    // 4. LEO All-Optical Gateway Satellite, Relays & ISS-Class Space Data Center
    gatewaySat.sat.rotation.y = Math.sin(t * 0.35) * 0.14;
    gatewaySat.rxFlareMat.opacity =
      Math.max(bPow * 0.5, uPow, oPow * 0.85) * sf * (0.72 + 0.20 * Math.sin(t * 15.0));
    gatewaySat.rxFlareMat.color.setHex(bPow > 0.3 && uPow < 0.2 ? 0x34d399 : 0x7dd3fc);

    podSpinAngle += safeDt * (0.12 + oPow * 0.14 + retPow * 0.10);
    orbitalDataCenter.podGroup.rotation.x = podSpinAngle;
    matServer.emissiveIntensity = 0.92 + Math.max(oPow, retPow) * 1.15;
    orbitalDataCenter.turretEmitterMat.color.setHex(retPow > 0.25 ? 0xe0faff : 0xbbe8ff);
    orbitalDataCenter.turretFlareMat.opacity =
      retPow * sf * (0.82 + 0.18 * Math.sin(t * 18.0));

    for (let r = 0; r < relayNodes.length; r++) {
      const rn = relayNodes[r];
      rn.mesh.position.y = rn.basePos.y + Math.sin(t * 0.7 + rn.phase) * 1.2;
    }

    // 5. 4-Layer Volumetric Fresnel TSL Beams: PAT Beacon -> FSO Uplink -> OISL -> 29.25° Grazing Return
    patBeaconLink.update(t, bPow * sf, 0.0);
    fsoUplinkBeam.update(t, uPow * sf, 0.0);
    oislPrimaryLink.update(t, oPow * sf, 0.0);
    for (let m = 0; m < oislMeshLinks.length; m++) {
      oislMeshLinks[m].update(t, oPow * 0.85 * sf, 0.0);
    }
    returnGrazingDownlink.update(t, retPow * sf, clamp01(heat * 0.28));

    const entryGlow = retPow * sf * earthVis;
    if (entryGlow > 0.01) {
      const pulseE = 0.88 + 0.12 * Math.sin(t * 16.0);
      atmoEntryFlare.scale.set(22.0 * pulseE, 14.0 * pulseE, 1.0);
      atmoEntryFlareMat.opacity = entryGlow * 0.78 * pulseE;
    } else {
      atmoEntryFlare.scale.setScalar(0.0001);
      atmoEntryFlareMat.opacity = 0.0;
    }
  }

  function updateCinema() {
    spaceGroup.visible = true;
    groundGroup.visible = true;
    spaceGroup.scale.setScalar(0.0001);
    groundGroup.scale.setScalar(0.0001);
    sunriseRimLight.intensity = 0.0;
  }

  function dispose() {
    try {
      [
        flareTex,
        sunriseStarTex,
        earthMaps.albedoTex,
        earthMaps.maskTex,
        earthCloudsTex,
        goldFoilMaps.map,
        goldFoilMaps.bumpMap,
        whiteHullMaps.map,
        whiteHullMaps.bumpMap,
        steelHullMaps.map,
        steelHullMaps.bumpMap,
        concretePadMaps.map,
        concretePadMaps.bumpMap,
        serverMaps.map,
        serverMaps.emissiveMap,
        solarTex
      ].forEach((tx) => {
        if (tx) tx.dispose();
      });
      [spaceGroup, groundGroup].forEach((grp) => {
        grp.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) obj.material.dispose();
        });
      });
    } catch (_) {}
  }

  return {
    spaceGroup,
    groundGroup,
    updateIdle,
    updateLaunch,
    updateCinema,
    dispose
  };
}
