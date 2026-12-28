/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6B — Pure 1,550 nm FSO Space
 *           Telecom, NASA 3D Constellation, Earth 8K, Moon, Milky Way Galaxy &
 *           6-Layer Astrophysical WebGPU TSL Sun)
 * Build   : BUILD 19:82 (IMAX 70mm / Panavision Anamorphic Space Overhaul:
 *           1. Shot 1 (00:04–00:06): Razor-thin vacuum 1,550 nm / 532 nm laser
 *              cores (zero atmospheric fog sheath) + localized cyan specular
 *              PointLight glints on TDRS dish & Space Data Center optical port
 *           2. Shot 2 (00:07–00:19): Compact blinding white-gold Astrophysical
 *              Sun + restrained Panavision horizontal anamorphic flare (zero
 *              overpowering orange wash) + weathered photovoltaic cell seam &
 *              metallic roughness micro-detail injected onto NASA .GLB hulls
 *           3. Shot 3 (00:20–00:24): Razor-thin Rayleigh blue Earth limb +
 *              delicate cyan cloud-top optical scatter without blown highlights)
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
  min,
  length
} from 'three/tsl';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

// Unified Master Sun Vector (+0.76, +0.27, -0.34) locked across all modules
const MASTER_SUN_VEC = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

// Exact 3D Spatial Anchors locked 1:1 with cameraDirector.js & everestWorld.js
const ANCHORS = Object.freeze({
  TELEPORT_BASE: new THREE.Vector3(0.0, 14.5, 122.0),
  OGS_DOME_POS: new THREE.Vector3(-2.5, 14.5, 121.0),
  OPT_EMITTER_POS: new THREE.Vector3(-2.5, 22.8, 121.0),
  AO_PAT_LAB_POS: new THREE.Vector3(9.4, 14.5, 126.2),
  USER_HUB_POS: new THREE.Vector3(-42.0, 5.5, 166.0),
  GATEWAY_SAT_POS: new THREE.Vector3(-12.0, 152.0, 120.0),
  DATA_CENTER_POS: new THREE.Vector3(24.0, 162.0, 114.0),
  DATA_CENTER_TURRET: new THREE.Vector3(16.9, 161.2, 114.0),
  // External Optical Ports on Space Data Center so OISL beams never clip interior modules or solar arrays
  DATA_CENTER_DORSAL_PORT: new THREE.Vector3(24.6, 169.4, 112.2),
  DATA_CENTER_AFT_PORT: new THREE.Vector3(31.8, 158.6, 108.4),
  RELAY_1_POS: new THREE.Vector3(-34.0, 174.0, 92.0),
  RELAY_2_POS: new THREE.Vector3(56.0, 178.0, 88.0),
  DIAMOND_ANCHOR: new THREE.Vector3(0.0, 14.2, -148.0)
});

// WGSL-Safe Descending Smoothstep (strictly enforces edge0 < edge1)
const revSmoothstep = (low, high, x) => float(1.0).sub(smoothstep(low, high, x));

// ============================================================================
// 1. DETERMINISTIC MATH, NOISE & TSL 3D GYROID HELPERS
// ============================================================================
function clamp01(x) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(x) ? x : 0.0));
}

function smoother01(x) {
  const c = clamp01(x);
  return c * c * c * (c * (c * 6.0 - 15.0) + 10.0);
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
  let v = 0.0;
  let amp = 0.52;
  for (let i = 0; i < octaves; i++) {
    v += spaceNoise2D(x, y) * amp;
    const nx = x * 1.92 - y * 0.70 + 3.4;
    const ny = x * 0.70 + y * 1.92 + 6.1;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return v;
}

/**
 * 3D Seamless Gyroid Turbulence in TSL (zero UV seams on spheres & plumes).
 */
function tslSpaceGyroid3D(p) {
  const g1 = dot(sin(p), cos(vec3(p.y, p.z, p.x)));
  const p2 = p.mul(2.04).add(vec3(g1.mul(0.82), g1.mul(-0.68), g1.mul(0.74)));
  const g2 = dot(sin(p2), cos(vec3(p2.y, p2.z, p2.x)));
  return clamp(g1.mul(0.56).add(g2.mul(0.44)).mul(0.35).add(0.5), 0.0, 1.0);
}

// ============================================================================
// 2. PROCEDURAL OPTICAL FLARE, PBR AEROSPACE & EARTH TEXTURE GENERATORS
// ============================================================================

/**
 * Generates an IMAX Panavision Restrained Horizontal Anamorphic Solar Flare
 * (blinding white-gold pinpoint focus + razor-thin horizontal streak, ZERO wide orange spikes).
 */
function createLaserOcularGlareTex() {
  const w = 512;
  const h = 128;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const cx = w * 0.5;
  const cy = h * 0.5;
  ctx.clearRect(0, 0, w, h);

  // 1. Hairline Panavision Horizontal Anamorphic Streak (white-gold core -> subtle amber-cyan tips)
  const hGrad = ctx.createLinearGradient(0, cy, w, cy);
  hGrad.addColorStop(0.00, 'rgba(180, 214, 255, 0.00)');
  hGrad.addColorStop(0.14, 'rgba(255, 214, 152, 0.10)');
  hGrad.addColorStop(0.36, 'rgba(255, 242, 214, 0.48)');
  hGrad.addColorStop(0.47, 'rgba(255, 252, 242, 0.94)');
  hGrad.addColorStop(0.50, 'rgba(255, 255, 255, 1.00)');
  hGrad.addColorStop(0.53, 'rgba(255, 252, 242, 0.94)');
  hGrad.addColorStop(0.64, 'rgba(255, 242, 214, 0.48)');
  hGrad.addColorStop(0.86, 'rgba(255, 214, 152, 0.10)');
  hGrad.addColorStop(1.00, 'rgba(180, 214, 255, 0.00)');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.49, 1.45, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Subtle Warm Kodak Halation Glow hugging only the horizontal focal axis
  const bGrad = ctx.createLinearGradient(w * 0.22, cy, w * 0.78, cy);
  bGrad.addColorStop(0.00, 'rgba(255, 162, 68, 0.00)');
  bGrad.addColorStop(0.36, 'rgba(255, 214, 148, 0.14)');
  bGrad.addColorStop(0.50, 'rgba(255, 250, 238, 0.34)');
  bGrad.addColorStop(0.64, 'rgba(255, 214, 148, 0.14)');
  bGrad.addColorStop(1.00, 'rgba(255, 162, 68, 0.00)');
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.28, 4.8, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Compact Blinding White-Gold Pinpoint Core
  const cGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, 26);
  cGrad.addColorStop(0.00, 'rgba(255, 255, 255, 1.00)');
  cGrad.addColorStop(0.28, 'rgba(255, 250, 234, 0.76)');
  cGrad.addColorStop(0.65, 'rgba(255, 206, 128, 0.14)');
  cGrad.addColorStop(1.00, 'rgba(255, 148, 52, 0.00)');
  ctx.fillStyle = cGrad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an IMAX Laser-Grade Solar Ocular Glare Streak texture
 * (blinding pinpoint white-hot focus + hairline anamorphic lens flare, ZERO cartoon triangles).
 */
function createLaserOcularGlareTex() {
  const w = 512;
  const h = 128;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const cx = w * 0.5;
  const cy = h * 0.5;
  ctx.clearRect(0, 0, w, h);

  // 1. Hairline Horizontal Panavision Anamorphic Laser-Glare Filament
  const hGrad = ctx.createLinearGradient(0, cy, w, cy);
  hGrad.addColorStop(0.00, 'rgba(255, 168, 72, 0.00)');
  hGrad.addColorStop(0.18, 'rgba(255, 198, 118, 0.16)');
  hGrad.addColorStop(0.40, 'rgba(255, 244, 218, 0.72)');
  hGrad.addColorStop(0.50, 'rgba(255, 255, 255, 1.00)');
  hGrad.addColorStop(0.60, 'rgba(255, 244, 218, 0.72)');
  hGrad.addColorStop(0.82, 'rgba(255, 198, 118, 0.16)');
  hGrad.addColorStop(1.00, 'rgba(255, 168, 72, 0.00)');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.49, 2.2, 0, 0, Math.PI * 2);
  ctx.fill();

  // 2. Warm Thermal Bloom Band along Horizontal Axis
  const bGrad = ctx.createLinearGradient(w * 0.12, cy, w * 0.88, cy);
  bGrad.addColorStop(0.00, 'rgba(255, 132, 36, 0.00)');
  bGrad.addColorStop(0.35, 'rgba(255, 194, 102, 0.22)');
  bGrad.addColorStop(0.50, 'rgba(255, 248, 232, 0.52)');
  bGrad.addColorStop(0.65, 'rgba(255, 194, 102, 0.22)');
  bGrad.addColorStop(1.00, 'rgba(255, 132, 36, 0.00)');
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.36, 8.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3. Blinding Laser-Hot Central Ocular Focus Core
  const cGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, 44);
  cGrad.addColorStop(0.00, 'rgba(255, 255, 255, 1.00)');
  cGrad.addColorStop(0.22, 'rgba(255, 250, 235, 0.86)');
  cGrad.addColorStop(0.55, 'rgba(255, 192, 92, 0.24)');
  cGrad.addColorStop(1.00, 'rgba(255, 118, 24, 0.00)');
  ctx.fillStyle = cGrad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates crinkled NASA Kapton MLI Gold Thermal Blanket albedo & bump maps.
 */
function createKaptonMliGoldMaps() {
  const s = 256;
  const colCv = document.createElement('canvas');
  const bumpCv = document.createElement('canvas');
  colCv.width = bumpCv.width = s;
  colCv.height = bumpCv.height = s;
  const cCtx = colCv.getContext('2d');
  const bCtx = bumpCv.getContext('2d');
  const cImg = cCtx.createImageData(s, s);
  const bImg = bCtx.createImageData(s, s);

  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const crinkle = Math.abs(spaceFbm2D(x * 0.09, y * 0.09, 3) * 2.0 - 1.0);
      const fine = spaceNoise2D(x * 0.28, y * 0.28);
      const h = clamp01(crinkle * 0.72 + fine * 0.28);
      const idx = (y * s + x) * 4;
      cImg.data[idx] = Math.round(188 + h * 62);
      cImg.data[idx + 1] = Math.round(132 + h * 58);
      cImg.data[idx + 2] = Math.round(28 + h * 26);
      cImg.data[idx + 3] = 255;

      const bv = Math.round(h * 255);
      bImg.data[idx] = bv;
      bImg.data[idx + 1] = bv;
      bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const map = new THREE.CanvasTexture(colCv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  const bumpMap = new THREE.CanvasTexture(bumpCv);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

/**
 * Generates High-Detail Photovoltaic Solar Array grid maps.
 */
function createSolarCellMaps() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const ctx = cv.getContext('2d');

  ctx.fillStyle = '#0c1f44';
  ctx.fillRect(0, 0, s, s);

  // Subtle metallic cell grid lines
  ctx.strokeStyle = 'rgba(148, 197, 255, 0.34)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i <= s; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, s);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
  ctx.lineWidth = 1.6;
  for (let j = 0; j <= s; j += 32) {
    ctx.beginPath();
    ctx.moveTo(0, j);
    ctx.lineTo(s, j);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 1);
  return { map };
}

/**
 * Generates Procedural Aerospace Panel-Seam, Micro-Rivet & Brushed Hull PBR Maps.
 */
function createAerospaceHullMaps() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#dce5f0';
  ctx.fillRect(0, 0, s, s);

  ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= s; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(s, i);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(cv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return { map };
}

/**
 * Generates weathered aerospace metal panel seams & photovoltaic cell grid
 * micro-roughness + bump maps injected onto real NASA .GLB spacecraft meshes
 * so dark solar panels & hulls show uneven specular Earthshine reflections
 * instead of flat uniform shading (Shot 2, 00:15).
 */
function createWeatheredSpacecraftMaps() {
  const s = 256;
  const roughCv = document.createElement('canvas');
  const bumpCv = document.createElement('canvas');
  roughCv.width = bumpCv.width = s;
  roughCv.height = bumpCv.height = s;
  const rCtx = roughCv.getContext('2d');
  const bCtx = bumpCv.getContext('2d');

  const rImg = rCtx.createImageData(s, s);
  const bImg = bCtx.createImageData(s, s);
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const idx = (y * s + x) * 4;
      const cellX = Math.floor(x / 32);
      const cellY = Math.floor(y / 32);
      const cellTilt = (spaceHash2D(cellX, cellY) - 0.5) * 42.0;
      const microWear = (spaceFbm2D(x * 0.08, y * 0.08, 3) - 0.5) * 58.0;
      const isMajorSeam = x % 64 < 2 || y % 64 < 2;
      const isCellGrid = x % 16 === 0 || y % 16 === 0;

      let roughVal = 122 + cellTilt + microWear;
      let bumpVal = 148 + cellTilt * 0.4 + microWear * 0.35;
      if (isMajorSeam) {
        roughVal = 228;
        bumpVal = 42;
      } else if (isCellGrid) {
        roughVal = Math.min(240, roughVal + 52);
        bumpVal = 92;
      }
      const rv = Math.max(38, Math.min(245, Math.round(roughVal)));
      const bv = Math.max(18, Math.min(245, Math.round(bumpVal)));
      rImg.data[idx] = rImg.data[idx + 1] = rImg.data[idx + 2] = rv;
      rImg.data[idx + 3] = 255;
      bImg.data[idx] = bImg.data[idx + 1] = bImg.data[idx + 2] = bv;
      bImg.data[idx + 3] = 255;
    }
  }
  rCtx.putImageData(rImg, 0, 0);
  bCtx.putImageData(bImg, 0, 0);

  const roughnessMap = new THREE.CanvasTexture(roughCv);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.repeat.set(4, 4);
  roughnessMap.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCv);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(4, 4);
  bumpMap.needsUpdate = true;

  return { roughnessMap, bumpMap };
}
      aImg.data[idx + 3] = 255;

      const cl = spaceFbm2D(u * 9.5 - 3.2, v * 5.2 + 2.7, 4);
      const clAlpha = clamp01((cl - 0.48) * 3.4);
      cImg.data[idx] = 242;
      cImg.data[idx + 1] = 248;
      cImg.data[idx + 2] = 255;
      cImg.data[idx + 3] = Math.round(clAlpha * 230);
    }
  }
  aCtx.putImageData(aImg, 0, 0);
  cCtx.putImageData(cImg, 0, 0);

  const albedoTex = new THREE.CanvasTexture(aCv);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  const cloudTex = new THREE.CanvasTexture(cCv);
  cloudTex.colorSpace = THREE.SRGBColorSpace;
  return { albedoTex, cloudTex };
}

// ============================================================================
// 3. WEBGPU TSL FRESNEL LASER, EARTH RAYLEIGH & 6-LAYER ASTROPHYSICAL SUN
// ============================================================================

/**
 * NASA-Grade Thin Outer Rayleigh Atmospheric Limb Scattering Halo around Earth 8K
 * (Crisp thin blue horizon transition into pitch-black space + warm solar grazing halation).
 */
function createTslRayleighAtmosphereMaterial({ uOpacity }) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z);

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fresnel = pow(max(float(0.0001), float(1.0).sub(ndv)), float(4.8));
    const sunSide = smoothstep(-0.30, 0.52, dot(N, L));
    const sunGraze = pow(max(float(0.0001), dot(N, L)), float(5.5));

    const blueLimb = mix(
      vec3(0.06, 0.30, 0.86),
      vec3(0.52, 0.84, 1.0),
      fresnel.mul(0.72).add(sunSide.mul(0.28))
    );
    const warmEdgeHalation = vec3(1.0, 0.78, 0.48).mul(sunGraze).mul(fresnel).mul(0.42);
    const col = blueLimb.add(warmEdgeHalation);
    const alpha = clamp(fresnel.mul(float(0.18).add(sunSide.mul(0.66))).mul(uOpacity), 0.0, 0.82);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      fog: false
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
        depthWrite: false,
        fog: false
      }),
      isTsl: false
    };
  }
}

/**
 * Builds a Scientifically Structured Multi-Layer WebGPU TSL Sun tuned for
 * IMAX 70mm / Panavision Anamorphic Optics (Shot 2: blinding white-gold crisp
 * solar disc + restrained horizontal anamorphic flare + soft halation, ZERO
 * wide spiky orange wash obscuring space station trusses).
 */
function buildAstrophysicalTslSun({ radius = 13.8, glowTex, laserGlareTex, isMobile = false }) {
  const sunGroup = new THREE.Group();
  const uSunTime = uniform(0.0);
  const uSunVis = uniform(0.0);
  const uGlareBoost = uniform(0.0);

  // --------------------------------------------------------------------------
  // LAYER 1: PHOTOSPHERE (5,770 K) + BOILING CONVECTION ZONE + SUNSPOTS
  // --------------------------------------------------------------------------
  let photoMat;
  let photoIsTsl = false;
  try {
    const dir = normalize(positionLocal);
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    const pMacro = dir.mul(6.2).add(vec3(uSunTime.mul(0.22), uSunTime.mul(-0.16), uSunTime.mul(0.19)));
    const pGranule = dir.mul(18.0).add(vec3(uSunTime.mul(-0.42), uSunTime.mul(0.34), uSunTime.mul(-0.28)));
    const pFine = dir.mul(34.0).add(vec3(uSunTime.mul(0.58), uSunTime.mul(0.46), uSunTime.mul(-0.52)));

    const cellA = tslSpaceGyroid3D(pMacro);
    const cellB = tslSpaceGyroid3D(pGranule);
    const cellC = tslSpaceGyroid3D(pFine);
    const boilingPlasma = clamp(cellA.mul(0.42).add(cellB.mul(0.38)).add(cellC.mul(0.20)), 0.0, 1.0);

    const eqBelt = smoothstep(0.10, 0.44, float(1.0).sub(abs(dir.y)));
    const spotField = tslSpaceGyroid3D(dir.mul(4.8).add(vec3(2.4, -1.7, uSunTime.mul(0.04))));
    const sunspotMask = smoothstep(0.79, 0.91, spotField).mul(eqBelt);

    // Authentic white-gold orbital solar spectrum (in vacuum outside Earth's atmosphere, sunlight is blinding white-gold!)
    const limbDark = pow(max(float(0.0001), ndv), float(0.46));
    const tempField = clamp(
      boilingPlasma.mul(0.58).add(limbDark.mul(0.62)).sub(sunspotMask.mul(0.52)),
      0.0,
      1.0
    );

    const cUmbra = vec3(0.62, 0.14, 0.03);
    const cChromGold = vec3(2.15, 0.92, 0.22);
    const cPhotoWarmWhite = vec3(3.45, 2.85, 1.92);
    const cBlindingWhiteGold = vec3(5.40, 5.18, 4.72);

    let surfCol = mix(cUmbra, cChromGold, smoothstep(0.04, 0.26, tempField));
    surfCol = mix(surfCol, cPhotoWarmWhite, smoothstep(0.26, 0.58, tempField));
    surfCol = mix(surfCol, cBlindingWhiteGold, smoothstep(0.58, 0.92, tempField));

    const flareHotspot = pow(max(float(0.0001), boilingPlasma), float(5.5)).mul(1.8);
    const finalPhotoCol = surfCol
      .add(vec3(3.2, 3.05, 2.75).mul(flareHotspot))
      .mul(float(1.0).add(uGlareBoost.mul(0.28)));

    photoMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: true,
      fog: false
    });
    photoMat.colorNode = finalPhotoCol;
    photoMat.opacityNode = uSunVis;
    photoIsTsl = true;
  } catch (_) {
    photoMat = new THREE.MeshBasicMaterial({
      color: 0xfff8e8,
      transparent: true,
      opacity: 0.0,
      fog: false
    });
  }
  const photosphereMesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, isMobile ? 36 : 56, isMobile ? 24 : 36),
    photoMat
  );
  sunGroup.add(photosphereMesh);

  // --------------------------------------------------------------------------
  // LAYER 2: CHROMOSPHERE (25,000 K) — CRISP GOLDEN-CRIMSON LIMB HALATION
  // --------------------------------------------------------------------------
  let chromoMat;
  let chromoIsTsl = false;
  try {
    const dir = normalize(positionLocal);
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    const spiculeNoise = tslSpaceGyroid3D(
      dir.mul(24.0).add(vec3(uSunTime.mul(0.85), uSunTime.mul(-0.70), uSunTime.mul(0.76)))
    );
    const limbEdge = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.8));
    const outerFeather = smoothstep(0.0, 0.24, ndv);

    const hAlphaCol = mix(vec3(2.1, 0.58, 0.12), vec3(4.0, 3.35, 2.25), spiculeNoise);
    const alpha = clamp(
      limbEdge.mul(outerFeather).mul(float(0.55).add(spiculeNoise.mul(0.72))).mul(uSunVis),
      0.0,
      0.86
    );

    chromoMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.FrontSide,
      fog: false
    });
    chromoMat.colorNode = hAlphaCol;
    chromoMat.opacityNode = alpha;
    chromoIsTsl = true;
  } catch (_) {
    chromoMat = new THREE.MeshBasicMaterial({
      color: 0xffc278,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const chromosphereMesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.045, isMobile ? 32 : 48, isMobile ? 20 : 32),
    chromoMat
  );
  sunGroup.add(chromosphereMesh);

  // --------------------------------------------------------------------------
  // LAYER 3: RESTRAINED WHITE-GOLD SOLAR CORONA & SOFT HALATION (ZERO WASH)
  // --------------------------------------------------------------------------
  let coronaMat;
  let coronaIsTsl = false;
  try {
    const pUv = uv();
    const centered = pUv.sub(vec2(0.5, 0.5)).mul(2.0);
    const r = length(centered);
    const safeR = max(float(0.0001), r);
    const dir2 = centered.div(safeR);

    const raySampleA = vec3(dir2.x.mul(3.2), dir2.y.mul(3.2), r.mul(1.6).sub(uSunTime.mul(0.26)));
    const streamers = tslSpaceGyroid3D(raySampleA);

    // Steep exponential falloff keeps corona tight around the sun so station trusses stay razor-sharp!
    const innerBlaze = exp(r.mul(r).mul(-18.5)).mul(2.2);
    const softHalation = exp(r.mul(-5.2)).mul(float(0.34).add(streamers.mul(0.48)));
    const edgeKill = revSmoothstep(0.58, 0.96, r);

    const coronaCol = mix(
      vec3(1.38, 0.78, 0.28),
      vec3(3.60, 3.42, 3.05),
      clamp(innerBlaze.mul(0.85).add(softHalation.mul(0.45)), 0.0, 1.0)
    );
    const coronaAlpha = clamp(
      innerBlaze
        .add(softHalation)
        .mul(edgeKill)
        .mul(float(0.64).add(uGlareBoost.mul(0.24)))
        .mul(uSunVis),
      0.0,
      0.86
    );

    coronaMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false
    });
    coronaMat.colorNode = coronaCol;
    coronaMat.opacityNode = coronaAlpha;
    coronaIsTsl = true;
  } catch (_) {
    coronaMat = new THREE.MeshBasicMaterial({
      map: glowTex,
      color: 0xffe2b0,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const coronaPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 6.4, radius * 6.4),
    coronaMat
  );
  sunGroup.add(coronaPlane);

  // --------------------------------------------------------------------------
  // LAYER 4: MAGNETIC PROMINENCE & CME PLASMA ARCS (TIGHT TO CHROMOSPHERE)
  // --------------------------------------------------------------------------
  const cmeGroup = new THREE.Group();
  sunGroup.add(cmeGroup);

  const cmeLoopSpecs = [
    { lat:  0.20, lon:  0.45, span: 0.36, archH: 0.22, thick: 0.22 },
    { lat: -0.24, lon:  1.80, span: 0.40, archH: 0.26, thick: 0.24 },
    { lat:  0.14, lon:  3.15, span: 0.32, archH: 0.19, thick: 0.18 },
    { lat: -0.16, lon:  4.50, span: 0.42, archH: 0.27, thick: 0.24 }
  ];

  const cmeMatBundle = createTslFresnelLaserMaterial({
    uTime: uSunTime,
    uPower: uSunVis,
    uFireMix: uniform(0.85),
    coreColorHex: 0xfff8e6,
    glowColorHex: 0xff8a32,
    speedSign: 1.0,
    fresnelPower: 2.8,
    hdrBoost: 2.2,
    isCore: false
  });

  for (let i = 0; i < cmeLoopSpecs.length; i++) {
    const sp = cmeLoopSpecs[i];
    const pts = [];
    const segs = 12;
    for (let k = 0; k <= segs; k++) {
      const f = k / segs;
      const aLat = sp.lat + (f - 0.5) * sp.span * 0.40;
      const aLon = sp.lon + (f - 0.5) * sp.span;
      const lift = Math.sin(f * Math.PI) * radius * sp.archH;
      const rr = radius * 0.97 + lift;
      pts.push(
        new THREE.Vector3(
          Math.cos(aLat) * Math.cos(aLon) * rr,
          Math.sin(aLat) * rr,
          Math.cos(aLat) * Math.sin(aLon) * rr
        )
      );
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const tubeMesh = new THREE.Mesh(
      new THREE.TubeGeometry(curve, isMobile ? 14 : 22, sp.thick, 8, false),
      cmeMatBundle.mat
    );
    cmeGroup.add(tubeMesh);
  }

  // --------------------------------------------------------------------------
  // LAYER 5: SUBTLE HELIOSPHERE & SOLAR WIND PLASMA FILAMENTS (INSTANCED)
  // --------------------------------------------------------------------------
  const windCount = isMobile ? 55 : 120;
  const windGeo = new THREE.PlaneGeometry(0.28, 2.8);
  const windMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xffe6ba,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const windInst = new THREE.InstancedMesh(windGeo, windMat, windCount);
  windInst.frustumCulled = false;
  sunGroup.add(windInst);

  const windSeeds = [];
  const windDummy = new THREE.Object3D();
  const windUp = new THREE.Vector3(0, 1, 0);
  const windDir = new THREE.Vector3();
  const windQuat = new THREE.Quaternion();
  for (let i = 0; i < windCount; i++) {
    const th = spaceHash2D(i, 2.3) * Math.PI * 2.0;
    const ph = Math.acos(2.0 * spaceHash2D(i, 6.1) - 1.0);
    windSeeds.push({
      dx: Math.sin(ph) * Math.cos(th),
      dy: Math.cos(ph),
      dz: Math.sin(ph) * Math.sin(th),
      phase: spaceHash2D(i, 9.7),
      speed: 0.18 + spaceHash2D(i, 4.4) * 0.22,
      lenScale: 0.65 + spaceHash2D(i, 7.2) * 1.15
    });
  }

  // --------------------------------------------------------------------------
  // LAYER 6: RESTRAINED PANAVISION HORIZONTAL ANAMORPHIC LENS FLARE
  // --------------------------------------------------------------------------
  const laserGlareMat = new THREE.SpriteMaterial({
    map: laserGlareTex,
    color: 0xfffaf0,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const laserGlareSprite = new THREE.Sprite(laserGlareMat);
  laserGlareSprite.scale.set(radius * 14.0, radius * 1.4, 1.0);
  sunGroup.add(laserGlareSprite);

  return {
    sunGroup,
    update({ t, vis, glareAlign, cameraPos }) {
      const v = clamp01(vis);
      const g = clamp01(glareAlign);
      sunGroup.scale.setScalar(v > 0.008 ? 1.0 : 0.0001);
      if (v <= 0.008) {
        uSunVis.value = 0.0;
        windMat.opacity = 0.0;
        laserGlareMat.opacity = 0.0;
        return;
      }

      uSunTime.value = t;
      uSunVis.value = v;
      uGlareBoost.value = g;

      photosphereMesh.rotation.y = t * 0.036;
      chromosphereMesh.rotation.y = t * 0.048;
      cmeGroup.rotation.y = t * 0.036;

      if (!photoIsTsl) photoMat.opacity = v;
      if (!chromoIsTsl) chromoMat.opacity = v * 0.58;
      if (!coronaIsTsl) coronaMat.opacity = v * (0.36 + g * 0.30);
      if (!cmeMatBundle.isTsl) cmeMatBundle.mat.opacity = v * 0.68;

      if (cameraPos) {
        coronaPlane.lookAt(cameraPos);
      }

      const flarePulse = 0.96 + 0.04 * Math.sin(t * 6.2);
      const glarePow = g * g;
      laserGlareMat.opacity = clamp01(v * (0.24 + glarePow * 0.68) * flarePulse);
      laserGlareSprite.scale.set(
        radius * (11.0 + glarePow * 14.0) * flarePulse,
        radius * (1.05 + glarePow * 0.75) * flarePulse,
        1.0
      );

      windMat.opacity = v * (0.20 + g * 0.24);
      for (let i = 0; i < windCount; i++) {
        const ws = windSeeds[i];
        const frac = (ws.phase + t * ws.speed) % 1.0;
        const dist = radius * (1.08 + frac * 2.85);
        windDir.set(ws.dx, ws.dy, ws.dz);
        windDummy.position.copy(windDir).multiplyScalar(dist);
        windQuat.setFromUnitVectors(windUp, windDir);
        windDummy.quaternion.copy(windQuat);
        const env = Math.sin(frac * Math.PI);
        windDummy.scale.set(0.55 + env * 0.40, ws.lenScale * (0.50 + env * 1.05), 1.0);
        windDummy.updateMatrix();
        windInst.setMatrixAt(i, windDummy.matrix);
      }
      windInst.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      sunGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    }
  };
}

// ============================================================================
// 4. VACUUM-CRISP LASER BEAM BUILDER & GROUND / SPACE FALLBACK ARCHITECTURES
// ============================================================================
function createLaserLinkBeam({
  startPos,
  endPos,
  coreRadius = 0.085,
  glowRadius = 0.30,
  uTime,
  uPower,
  uFireMix,
  coreHex = 0xffffff,
  glowHex = 0x38bdf8,
  speedSign = 1.0,
  packetCount = 4,
  packetScaleMul = 1.85,
  flareScaleMul = 8.5,
  glowTex,
  flareTex
}) {
  const group = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(endPos, startPos);
  const len = Math.max(0.01, dir.length());
  const mid = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );

  // Vacuum Laser Physics: white-hot razor core + restrained tight sheath (zero foggy aura)
  const coreBundle = createTslFresnelLaserMaterial({
    uTime,
    uPower,
    uFireMix,
    coreColorHex: coreHex,
    glowColorHex: glowHex,
    speedSign,
    fresnelPower: 3.6,
    hdrBoost: 3.35,
    isCore: true
  });
  const glowBundle = createTslFresnelLaserMaterial({
    uTime,
    uPower,
    uFireMix,
    coreColorHex: coreHex,
    glowColorHex: glowHex,
    speedSign,
    fresnelPower: 5.0,
    hdrBoost: 1.55,
    isCore: false
  });

  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadius, coreRadius, len, 12, 1, true),
    coreBundle.mat
  );
  coreMesh.position.copy(mid);
  coreMesh.quaternion.copy(quat);
  group.add(coreMesh);

  const glowMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(glowRadius, glowRadius, len, 14, 1, true),
    glowBundle.mat
  );
  glowMesh.position.copy(mid);
  glowMesh.quaternion.copy(quat);
  group.add(glowMesh);

  // Sleek travelling high-speed photonic data pulses (restrained scale so clouds & dishes stay crisp)
  const packets = [];
  for (let i = 0; i < packetCount; i++) {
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
    sp.scale.setScalar(Math.max(0.65, glowRadius * packetScaleMul));
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / Math.max(1, packetCount) });
  }

  // Localized endpoint optical receiver glint (strictly focused on dish/port)
  const flareEndMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: glowHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const flareEnd = new THREE.Sprite(flareEndMat);
  flareEnd.position.copy(endPos);
  flareEnd.scale.set(glowRadius * flareScaleMul, glowRadius * (flareScaleMul * 0.24), 1.0);
  group.add(flareEnd);

  return {
    group,
    update(t, powVal) {
      const p = clamp01(powVal);
      group.scale.setScalar(p > 0.008 ? 1.0 : 0.0001);
      if (p <= 0.008) return;

      if (!coreBundle.isTsl) coreBundle.mat.opacity = p * 0.92;
      if (!glowBundle.isTsl) glowBundle.mat.opacity = p * 0.24;

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        const f = ((pk.phase + t * 0.62 * speedSign) % 1.0 + 1.0) % 1.0;
        pk.sp.position.lerpVectors(startPos, endPos, f);
        const env = Math.sin(f * Math.PI);
        pk.mat.opacity = p * env * 0.78;
      }

      const pulse = 0.90 + 0.10 * Math.sin(t * 9.0);
      flareEndMat.opacity = p * 0.76 * pulse;
    }
  };
}

// ============================================================================
// 4. LASER BEAM BUILDER & GROUND / SPACE FALLBACK ARCHITECTURES
// ============================================================================
function createLaserLinkBeam({
  startPos,
  endPos,
  coreRadius = 0.14,
  glowRadius = 0.62,
  uTime,
  uPower,
  uFireMix,
  coreHex = 0xe8fbff,
  glowHex = 0x38bdf8,
  speedSign = 1.0,
  packetCount = 5,
  glowTex,
  flareTex
}) {
  const group = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(endPos, startPos);
  const len = Math.max(0.01, dir.length());
  const mid = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );

  const coreBundle = createTslFresnelLaserMaterial({
    uTime,
    uPower,
    uFireMix,
    coreColorHex: coreHex,
    glowColorHex: glowHex,
    speedSign,
    fresnelPower: 2.2,
    hdrBoost: 2.7,
    isCore: true
  });
  const glowBundle = createTslFresnelLaserMaterial({
    uTime,
    uPower,
    uFireMix,
    coreColorHex: coreHex,
    glowColorHex: glowHex,
    speedSign,
    fresnelPower: 3.1,
    hdrBoost: 1.9,
    isCore: false
  });

  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadius, coreRadius, len, 12, 1, true),
    coreBundle.mat
  );
  coreMesh.position.copy(mid);
  coreMesh.quaternion.copy(quat);
  group.add(coreMesh);

  const glowMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(glowRadius, glowRadius, len, 14, 1, true),
    glowBundle.mat
  );
  glowMesh.position.copy(mid);
  glowMesh.quaternion.copy(quat);
  group.add(glowMesh);

  // Travelling high-speed photonic data packets
  const packets = [];
  for (let i = 0; i < packetCount; i++) {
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
    sp.scale.setScalar(Math.max(1.2, glowRadius * 3.2));
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / Math.max(1, packetCount) });
  }

  // Endpoint optical aperture flares
  const flareEndMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: glowHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const flareEnd = new THREE.Sprite(flareEndMat);
  flareEnd.position.copy(endPos);
  flareEnd.scale.set(glowRadius * 14.0, glowRadius * 3.8, 1.0);
  group.add(flareEnd);

  return {
    group,
    update(t, powVal) {
      const p = clamp01(powVal);
      group.scale.setScalar(p > 0.008 ? 1.0 : 0.0001);
      if (p <= 0.008) return;

      if (!coreBundle.isTsl) coreBundle.mat.opacity = p * 0.90;
      if (!glowBundle.isTsl) glowBundle.mat.opacity = p * 0.42;

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        const f = ((pk.phase + t * 0.62 * speedSign) % 1.0 + 1.0) % 1.0;
        pk.sp.position.lerpVectors(startPos, endPos, f);
        const env = Math.sin(f * Math.PI);
        pk.mat.opacity = p * env * 0.92;
      }

      const pulse = 0.88 + 0.12 * Math.sin(t * 9.0);
      flareEndMat.opacity = p * 0.85 * pulse;
    }
  };
}

function buildMedicalUserHub(hullMaps) {
  const grp = new THREE.Group();
  grp.position.copy(ANCHORS.USER_HUB_POS);

  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.9,
    metalness: 0.1
  });
  const pad = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.6, 1.1, 24), concreteMat);
  pad.position.y = 0.0;
  pad.receiveShadow = true;
  grp.add(pad);

  const hubMat = new THREE.MeshStandardMaterial({
    map: hullMaps.map,
    color: 0x0f172a,
    roughness: 0.42,
    metalness: 0.65
  });
  const box = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.8, 6.4), hubMat);
  box.position.y = 2.45;
  box.castShadow = true;
  box.receiveShadow = true;
  grp.add(box);

  const bandMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.88
  });
  const band = new THREE.Mesh(new THREE.BoxGeometry(6.55, 0.72, 6.55), bandMat);
  band.position.y = 3.2;
  grp.add(band);

  return { grp, bandMat };
}

function buildAdaptiveOpticsLab(hullMaps, glowTex) {
  const grp = new THREE.Group();
  grp.position.copy(ANCHORS.AO_PAT_LAB_POS);

  // Dark circular pedestal base
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.55,
    metalness: 0.55
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 4.7, 0.8, 32), baseMat);
  base.position.y = 0.4;
  base.receiveShadow = true;
  grp.add(base);

  // Transparent Cylindrical Optical Lab Enclosure + Upper & Lower Steel Rings
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    roughness: 0.08,
    metalness: 0.05,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const glassWall = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 4.0, 36, 1, true), glassMat);
  glassWall.position.y = 2.8;
  grp.add(glassWall);

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x0b1220,
    roughness: 0.35,
    metalness: 0.85
  });
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.14, 12, 48), ringMat);
  topRing.rotation.x = Math.PI * 0.5;
  topRing.position.y = 4.8;
  grp.add(topRing);

  // 4 Vertical Structural Mullions
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.0, 8), ringMat);
    post.position.set(Math.cos(ang) * 4.2, 2.8, Math.sin(ang) * 4.2);
    grp.add(post);
  }

  // 19-Hexagon Adaptive Optics Deformable Mirror (DM-19) Array
  const dmGroup = new THREE.Group();
  dmGroup.position.set(0.0, 2.65, -0.45);
  dmGroup.rotation.y = 0.22;
  grp.add(dmGroup);

  const dmBackplate = new THREE.Mesh(
    new THREE.BoxGeometry(3.6, 3.2, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.45, metalness: 0.75 })
  );
  dmBackplate.position.z = -0.3;
  dmGroup.add(dmBackplate);

  const hexGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.14, 6);
  hexGeo.rotateX(Math.PI * 0.5);
  const hexMat = new THREE.MeshStandardMaterial({
    color: 0xbae6fd,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.72,
    roughness: 0.10,
    metalness: 0.85
  });

  const hexCoords = [
    [0, 0],
    [1, 0], [-1, 0], [0.5, 0.866], [-0.5, 0.866], [0.5, -0.866], [-0.5, -0.866],
    [2, 0], [-2, 0], [1.5, 0.866], [-1.5, 0.866], [1.5, -0.866], [-1.5, -0.866],
    [1, 1.732], [-1, 1.732], [0, 1.732], [1, -1.732], [-1, -1.732], [0, -1.732]
  ];
  const hexTiles = [];
  for (let i = 0; i < hexCoords.length; i++) {
    const tile = new THREE.Mesh(hexGeo, hexMat);
    const tx = hexCoords[i][0] * 0.74;
    const ty = hexCoords[i][1] * 0.74;
    tile.position.set(tx, ty, 0.02);
    dmGroup.add(tile);
    hexTiles.push({ mesh: tile, baseZ: 0.02, phase: i * 0.45 });
  }

  // Dual Relay Steering Mirrors inside AO Lab
  const mirrorMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.90
  });
  const mLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 24), mirrorMat);
  mLeft.rotation.z = Math.PI * 0.5;
  mLeft.rotation.y = 0.35;
  mLeft.position.set(-2.2, 2.35, 1.15);
  grp.add(mLeft);

  const mRight = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 24), mirrorMat);
  mRight.rotation.z = Math.PI * 0.5;
  mRight.rotation.y = -0.35;
  mRight.position.set(2.2, 2.35, 1.15);
  grp.add(mRight);

  // Internal Laser Calibration Beam bouncing between Mirrors & DM-19
  const calBeamMat = new THREE.MeshBasicMaterial({
    color: 0xa5f3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const calBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4.4, 8), calBeamMat);
  calBeam.rotation.z = Math.PI * 0.5;
  calBeam.position.set(0.0, 2.35, 1.15);
  grp.add(calBeam);

  const aoGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const aoGlow = new THREE.Sprite(aoGlowMat);
  aoGlow.position.set(0.0, 2.55, 0.55);
  aoGlow.scale.set(4.5, 4.5, 1.0);
  grp.add(aoGlow);

  return {
    grp,
    update(t, pow) {
      const p = clamp01(pow);
      hexMat.emissiveIntensity = 0.28 + p * 1.15;
      calBeamMat.opacity = p * 0.90;
      aoGlowMat.opacity = p * 0.65;
      for (let i = 0; i < hexTiles.length; i++) {
        const ht = hexTiles[i];
        ht.mesh.position.z = ht.baseZ + Math.sin(t * 4.5 + ht.phase) * 0.09 * p;
        ht.mesh.rotation.x = Math.cos(t * 3.2 + ht.phase) * 0.08 * p;
        ht.mesh.rotation.y = Math.sin(t * 2.8 + ht.phase) * 0.08 * p;
      }
    }
  };
}

function buildHeroOgsObservatory(hullMaps) {
  const stationGroup = new THREE.Group();
  stationGroup.position.copy(ANCHORS.TELEPORT_BASE);

  // Main Alpine Observatory Concrete/Steel Platform Deck
  const deckMat = new THREE.MeshStandardMaterial({
    map: hullMaps.map,
    color: 0x334155,
    roughness: 0.78,
    metalness: 0.25
  });
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(18.0, 18.8, 1.2, 48), deckMat);
  deck.position.y = -0.55;
  deck.receiveShadow = true;
  stationGroup.add(deck);

  // Perimeter Safety Rail Ring
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.45,
    metalness: 0.75
  });
  const rail = new THREE.Mesh(new THREE.TorusGeometry(17.6, 0.14, 10, 64), railMat);
  rail.rotation.x = Math.PI * 0.5;
  rail.position.y = 0.95;
  stationGroup.add(rail);

  // Control Bunker adjacent to OGS Dome
  const bunker = new THREE.Mesh(
    new THREE.BoxGeometry(5.6, 2.8, 4.4),
    new THREE.MeshStandardMaterial({ map: hullMaps.map, color: 0x1e293b, roughness: 0.55, metalness: 0.45 })
  );
  bunker.position.set(-9.5, 1.4, 5.2);
  bunker.castShadow = true;
  bunker.receiveShadow = true;
  stationGroup.add(bunker);

  const bunkerWin = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.75, 4.5),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  bunkerWin.position.set(-9.5, 1.85, 5.2);
  stationGroup.add(bunkerWin);

  // Dedicated Host for ./assets/ogs-observatory.glb (offset to OGS_DOME_POS relative to TELEPORT_BASE)
  const ogsGroup = new THREE.Group();
  ogsGroup.position.set(
    ANCHORS.OGS_DOME_POS.x - ANCHORS.TELEPORT_BASE.x,
    0.0,
    ANCHORS.OGS_DOME_POS.z - ANCHORS.TELEPORT_BASE.z
  );
  stationGroup.add(ogsGroup);

  // Procedural Clamshell Observatory Fallback (auto-hidden when ogs-observatory.glb finishes loading)
  const fallbackDomeGroup = new THREE.Group();
  fallbackDomeGroup.userData.isFallback = true;
  const domeMat = new THREE.MeshStandardMaterial({
    map: hullMaps.map,
    color: 0xe2e8f0,
    roughness: 0.36,
    metalness: 0.25
  });
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.2, 5.2, 32), domeMat);
  tower.position.y = 2.6;
  tower.castShadow = true;
  tower.receiveShadow = true;
  fallbackDomeGroup.add(tower);

  const hemi = new THREE.Mesh(
    new THREE.SphereGeometry(4.85, 32, 18, 0, Math.PI * 2, 0, Math.PI * 0.52),
    domeMat
  );
  hemi.position.y = 5.1;
  hemi.castShadow = true;
  fallbackDomeGroup.add(hemi);
  ogsGroup.add(fallbackDomeGroup);

  // Subtle Atmospheric Shockwave Ring on OGS Ignition (softened opacity so it never streaks harshly across top edge)
  const shockMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const shockRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.16, 12, 64), shockMat);
  shockRing.rotation.x = Math.PI * 0.5;
  shockRing.position.set(
    ANCHORS.OPT_EMITTER_POS.x - ANCHORS.TELEPORT_BASE.x,
    8.4,
    ANCHORS.OPT_EMITTER_POS.z - ANCHORS.TELEPORT_BASE.z
  );
  shockRing.scale.setScalar(0.0001);
  stationGroup.add(shockRing);

  return {
    stationGroup,
    ogsGroup,
    shockRing,
    shockMat
  };
}

function buildFallbackGatewaySat(goldFoilMaps, solarMaps) {
  const sat = new THREE.Group();
  sat.position.copy(ANCHORS.GATEWAY_SAT_POS);

  const fb = new THREE.Group();
  fb.userData.isFallback = true;

  const busMat = new THREE.MeshStandardMaterial({
    map: goldFoilMaps.map,
    bumpMap: goldFoilMaps.bumpMap,
    bumpScale: 0.08,
    color: 0xf5c451,
    roughness: 0.34,
    metalness: 0.85
  });
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 4.4, 8), busMat);
  fb.add(bus);

  const dishMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.32,
    metalness: 0.65,
    side: THREE.DoubleSide
  });
  const dishGeo = new THREE.SphereGeometry(2.4, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.38);
  const dishL = new THREE.Mesh(dishGeo, dishMat);
  dishL.position.set(-3.4, -2.0, 0);
  dishL.rotation.x = Math.PI;
  fb.add(dishL);

  const dishR = new THREE.Mesh(dishGeo, dishMat);
  dishR.position.set(3.4, -2.0, 0);
  dishR.rotation.x = Math.PI;
  fb.add(dishR);

  const solarMat = new THREE.MeshStandardMaterial({
    map: solarMaps.map,
    color: 0x3b82f6,
    roughness: 0.25,
    metalness: 0.65,
    side: THREE.DoubleSide
  });
  const wingGeo = new THREE.BoxGeometry(9.5, 0.12, 2.6);
  const wingL = new THREE.Mesh(wingGeo, solarMat);
  wingL.position.set(-7.6, 0.4, 0);
  fb.add(wingL);

  const wingR = new THREE.Mesh(wingGeo, solarMat);
  wingR.position.set(7.6, 0.4, 0);
  fb.add(wingR);

  sat.add(fb);
  return { sat };
}

function buildFallbackDataCenter(hullMaps, solarMaps) {
  const dcGroup = new THREE.Group();
  dcGroup.position.copy(ANCHORS.DATA_CENTER_POS);

  const fb = new THREE.Group();
  fb.userData.isFallback = true;

  const modMat = new THREE.MeshStandardMaterial({
    map: hullMaps.map,
    color: 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.72
  });
  const coreMod = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 16.0, 20), modMat);
  coreMod.rotation.z = Math.PI * 0.5;
  fb.add(coreMod);

  const crossMod = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 11.0, 16), modMat);
  crossMod.position.set(3.0, 0, 0);
  fb.add(crossMod);

  const solarMat = new THREE.MeshStandardMaterial({
    map: solarMaps.map,
    color: 0x2563eb,
    roughness: 0.22,
    metalness: 0.70,
    side: THREE.DoubleSide
  });
  const wingGeo = new THREE.BoxGeometry(4.2, 22.0, 0.16);
  const wingL = new THREE.Mesh(wingGeo, solarMat);
  wingL.position.set(-6.5, 0, 0);
  fb.add(wingL);

  const wingR = new THREE.Mesh(wingGeo, solarMat);
  wingR.position.set(8.5, 0, 0);
  fb.add(wingR);

  dcGroup.add(fb);
  return { dcGroup };
}

function buildFallbackRelaySat(pos, goldFoilMaps, solarMaps) {
  const mesh = new THREE.Group();
  mesh.position.copy(pos);

  const fb = new THREE.Group();
  fb.userData.isFallback = true;

  const bus = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2.4, 2.8),
    new THREE.MeshStandardMaterial({
      map: goldFoilMaps.map,
      color: 0xfbbf24,
      roughness: 0.35,
      metalness: 0.82
    })
  );
  fb.add(bus);

  const wing = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.1, 2.2),
    new THREE.MeshStandardMaterial({
      map: solarMaps.map,
      color: 0x38bdf8,
      roughness: 0.25,
      metalness: 0.65
    })
  );
  fb.add(wing);

  mesh.add(fb);
  return { mesh };
}

// ============================================================================
// 5. OPTIONAL REAL NASA / SKETCHFAB .GLB HYDRATOR (DRACO-ENABLED)
// ============================================================================
async function tryAttachOptionalGlbAssets({
  ogsHost,
  gatewayHost,
  dataCenterHost,
  relayHosts = [],
  earthHost = null,
  earthFallbackMeshes = [],
  moonHost = null,
  galaxyHost = null,
  orbitingHosts = [],
  weatheredMaps = null,
  isMobile = false
}) {
  const cfg = typeof window !== 'undefined' ? window.__COERJ_GLB_ASSETS : null;
  if (!cfg || typeof cfg !== 'object') return;

  const loader = new GLTFLoader();
  try {
    const draco = new DRACOLoader();
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
    loader.setDRACOLoader(draco);
  } catch (_) {}

  const glbCache = new Map();
  const loadGlbScene = (url) => {
    if (!url) return Promise.resolve(null);
    if (glbCache.has(url)) return glbCache.get(url);
    const p = new Promise((resolve) => {
      loader.load(
        url,
        (gltf) => resolve(gltf && gltf.scene ? gltf.scene : null),
        undefined,
        () => resolve(null)
      );
    });
    glbCache.set(url, p);
    return p;
  };

  /**
   * Computes volume-weighted bus center so spacecraft with long thin antennas
   * (like GOES-R) center strictly on their main spacecraft bus rather than empty space!
   */
  const computeBusCenter = (rootObj) => {
    rootObj.updateMatrixWorld(true);
    let sumX = 0;
    let sumY = 0;
    let sumZ = 0;
    let totalWeight = 0;
    const tmpBox = new THREE.Box3();
    const tmpSize = new THREE.Vector3();
    const tmpCen = new THREE.Vector3();

    rootObj.traverse((node) => {
      if (!node.isMesh || !node.geometry) return;
      tmpBox.setFromObject(node);
      if (tmpBox.isEmpty()) return;
      tmpBox.getSize(tmpSize);
      tmpBox.getCenter(tmpCen);
      const vol = Math.max(0.0001, tmpSize.x * tmpSize.y * tmpSize.z);
      sumX += tmpCen.x * vol;
      sumY += tmpCen.y * vol;
      sumZ += tmpCen.z * vol;
      totalWeight += vol;
    });

    if (totalWeight > 0) {
      return new THREE.Vector3(sumX / totalWeight, sumY / totalWeight, sumZ / totalWeight);
    }
    const fallbackBox = new THREE.Box3().setFromObject(rootObj);
    return fallbackBox.getCenter(new THREE.Vector3());
  };

  const attachModel = async ({
    url,
    host,
    targetSpan = 16.0,
    rotOffsetX = 0.0,
    rotOffsetY = 0.0,
    rotOffsetZ = 0.0,
    snapBottom = false,
    centerOnBus = false,
    kind = 'spacecraft',
    fallbackMeshes = []
  }) => {
    if (!url || !host) return;
    const protoScene = await loadGlbScene(url);
    if (!protoScene) return;

    const model = protoScene.clone(true);
    model.updateMatrixWorld(true);
    const rawBox = new THREE.Box3().setFromObject(model);
    if (rawBox.isEmpty()) return;

    const rawSize = rawBox.getSize(new THREE.Vector3());
    const maxDim = Math.max(0.001, rawSize.x, rawSize.y, rawSize.z);
    const scaleFactor = targetSpan / maxDim;

    const anchorCenter = centerOnBus ? computeBusCenter(model) : rawBox.getCenter(new THREE.Vector3());

    const wrapper = new THREE.Group();
    model.scale.setScalar(scaleFactor);
    model.position.set(
      -anchorCenter.x * scaleFactor,
      snapBottom ? -rawBox.min.y * scaleFactor : -anchorCenter.y * scaleFactor,
      -anchorCenter.z * scaleFactor
    );

    model.traverse((node) => {
      if (!node.isMesh) return;
      if (kind === 'ogs') {
        node.castShadow = !isMobile;
        node.receiveShadow = !isMobile;
      } else {
        node.castShadow = false;
        node.receiveShadow = false;
      }
      if (kind === 'spacecraft' && node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m) => {
          // Restrain environment reflection on orbital spacecraft so unlit flanks stay pitch-black
          // while weathered solar panels & metal hulls catch uneven blue Earthshine (Shot 2, 00:15)!
          if (typeof m.envMapIntensity === 'number') {
            m.envMapIntensity = Math.min(m.envMapIntensity, 0.34);
          } else {
            m.envMapIntensity = 0.34;
          }
          if (weatheredMaps && (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial)) {
            if (!m.roughnessMap) {
              m.roughnessMap = weatheredMaps.roughnessMap;
              m.roughness = Math.max(0.38, Math.min(0.86, typeof m.roughness === 'number' ? m.roughness : 0.58));
            }
            if (!m.normalMap && !m.bumpMap) {
              m.bumpMap = weatheredMaps.bumpMap;
              m.bumpScale = 0.035;
            }
            m.needsUpdate = true;
          }
        });
      }
      if (kind === 'galaxy' && node.material) {
        const mats = Array.isArray(node.material) ? node.material : [node.material];
        mats.forEach((m) => {
          m.fog = false;
          m.depthWrite = false;
          if (m.transparent) m.blending = THREE.AdditiveBlending;
        });
      }
    });

    wrapper.add(model);
    wrapper.rotation.set(rotOffsetX, rotOffsetY, rotOffsetZ);

    // Hide procedural fallback meshes inside host cleanly
    host.children.forEach((ch) => {
      if (ch.userData && ch.userData.isFallback) {
        ch.visible = false;
        ch.scale.setScalar(0.0001);
      }
    });
    fallbackMeshes.forEach((fm) => {
      if (fm) {
        fm.visible = false;
        fm.scale.setScalar(0.0001);
      }
    });

    host.add(wrapper);
  };

  const tasks = [
    {
      url: cfg.ogs,
      host: ogsHost,
      targetSpan: cfg.ogsSize || 13.5,
      rotOffsetY: -0.35,
      snapBottom: true,
      kind: 'ogs'
    },
    {
      url: cfg.earth,
      host: earthHost,
      targetSpan: cfg.earthSize || 470.0,
      rotOffsetY: -1.55,
      kind: 'planet',
      fallbackMeshes: earthFallbackMeshes
    },
    {
      url: cfg.moon,
      host: moonHost,
      targetSpan: cfg.moonSize || 34.0,
      rotOffsetY: 0.45,
      kind: 'planet'
    },
    {
      url: cfg.galaxy,
      host: galaxyHost,
      targetSpan: cfg.galaxySize || 980.0,
      rotOffsetY: 0.42,
      kind: 'galaxy'
    },
    {
      url: cfg.gateway,
      host: gatewayHost,
      targetSpan: cfg.gatewaySize || 22.0,
      // NASA TDRS Nadir Orientation: flip +Y parabolic dishes downward toward Earth!
      rotOffsetX: typeof cfg.gatewayRotX === 'number' ? cfg.gatewayRotX : Math.PI - 0.16,
      rotOffsetY: typeof cfg.gatewayRotY === 'number' ? cfg.gatewayRotY : 0.42,
      kind: 'spacecraft'
    },
    {
      url: cfg.dataCenter,
      host: dataCenterHost,
      targetSpan: cfg.dataCenterSize || 42.0,
      rotOffsetY: 0.0,
      kind: 'spacecraft'
    }
  ];

  relayHosts.forEach((rh, idx) => {
    tasks.push({
      url: cfg.relay,
      host: rh,
      targetSpan: cfg.relaySize || 16.5,
      rotOffsetY: idx === 0 ? 0.65 : -0.75,
      centerOnBus: true,
      kind: 'spacecraft'
    });
  });

  if (Array.isArray(cfg.orbiting) && cfg.orbiting.length > 0) {
    orbitingHosts.forEach((oh, idx) => {
      tasks.push({
        url: cfg.orbiting[idx % cfg.orbiting.length],
        host: oh,
        targetSpan: cfg.orbitingSize || 11.5,
        rotOffsetY: idx * 1.2,
        centerOnBus: true,
        kind: 'spacecraft'
      });
    });
  }

  await Promise.allSettled(tasks.map((t) => attachModel(t)));
}

// ============================================================================
// 6. MAIN SPACE DATA CENTER & FSO TELECOM WORLD FACTORY
// ============================================================================
export function createSpaceDataCenter({ scene, glowTex, state }) {
  void state;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const flareTex = createAnamorphicApertureFlareTex();
  const laserGlareTex = createLaserOcularGlareTex();
  const goldFoilMaps = createKaptonMliGoldMaps();
  const solarMaps = createSolarCellMaps();
  const hullMaps = createAerospaceHullMaps();
  const weatheredMaps = createWeatheredSpacecraftMaps();
  const earthMaps = createEarthProceduralMaps();

  const groundGroup = new THREE.Group();
  groundGroup.visible = true;
  scene.add(groundGroup);

  const spaceGroup = new THREE.Group();
  spaceGroup.visible = true;
  spaceGroup.scale.setScalar(0.0001);
  scene.add(spaceGroup);

  // Shared TSL Uniforms
  const uTime = uniform(0.0);
  const uFiberPow = uniform(0.0);
  const uBeaconPow = uniform(0.0);
  const uUplinkPow = uniform(0.0);
  const uOislPow = uniform(0.0);
  const uReturnPow = uniform(0.0);
  const uFireMix = uniform(0.0);
  const uEarthOpacity = uniform(0.0);

  // --------------------------------------------------------------------------
  // 6A. GROUND SEGMENT: MEDICAL HUB -> 1,550 NM FIBER -> AO/PAT LAB -> OGS DOME
  // --------------------------------------------------------------------------
  const medicalHub = buildMedicalUserHub(hullMaps);
  groundGroup.add(medicalHub.grp);

  const aoLab = buildAdaptiveOpticsLab(hullMaps, glowTex);
  groundGroup.add(aoLab.grp);

  const heroOgs = buildHeroOgsObservatory(hullMaps);
  groundGroup.add(heroOgs.stationGroup);

  // Ground Optical Fiber Trunk Curve (Medical Hub -> AO Lab -> OGS Dome)
  const fiberCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-42.0, 6.2, 166.0),
    new THREE.Vector3(-26.0, 8.2, 152.0),
    new THREE.Vector3(-10.0, 11.4, 139.0),
    new THREE.Vector3(4.2, 14.9, 130.5),
    new THREE.Vector3(9.4, 15.2, 126.2),
    new THREE.Vector3(3.2, 15.6, 123.4),
    new THREE.Vector3(-2.5, 16.4, 121.0)
  ]);
  const fiberMatBundle = createTslFresnelLaserMaterial({
    uTime,
    uPower: uFiberPow,
    uFireMix: uniform(0.0),
    coreColorHex: 0xe0f8ff,
    glowColorHex: 0x38bdf8,
    speedSign: 1.0,
    fresnelPower: 1.8,
    hdrBoost: 2.3,
    isCore: true
  });
  const fiberTubeMesh = new THREE.Mesh(
    new THREE.TubeGeometry(fiberCurve, 48, 0.22, 8, false),
    fiberMatBundle.mat
  );
  groundGroup.add(fiberTubeMesh);

  const fiberPacketCount = isMobile ? 6 : 12;
  const fiberPackets = [];
  for (let i = 0; i < fiberPacketCount; i++) {
    const fMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xe0f8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(fMat);
    sp.scale.set(2.2, 2.2, 1.0);
    groundGroup.add(sp);
    fiberPackets.push({ sp, mat: fMat, phase: i / fiberPacketCount });
  }

  // --------------------------------------------------------------------------
  // 6B. ORBITAL SEGMENT: EARTH 8K, 6-LAYER ASTROPHYSICAL SUN, MOON & GALAXY
  // --------------------------------------------------------------------------
  const earthGroup = new THREE.Group();
  earthGroup.position.set(0.0, -124.0, 26.0);
  earthGroup.scale.setScalar(0.0001);
  spaceGroup.add(earthGroup);

  const earthRadius = 235.0;
  const earthMatBundle = createTslEarthMaterial({
    albedoTex: earthMaps.albedoTex,
    uOpacity: uEarthOpacity
  });
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, isMobile ? 48 : 72, isMobile ? 32 : 48),
    earthMatBundle.mat
  );
  earthGroup.add(earthMesh);

  const earthCloudMat = new THREE.MeshBasicMaterial({
    map: earthMaps.cloudTex,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    fog: false
  });
  const earthCloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.012, isMobile ? 40 : 60, isMobile ? 28 : 40),
    earthCloudMat
  );
  earthGroup.add(earthCloudMesh);

  const rayleighBundle = createTslRayleighAtmosphereMaterial({ uOpacity: uEarthOpacity });
  // Razor-thin atmospheric limb (1.026x radius) for authentic sharp horizon-to-black-space transition (Shot 3)
  const rayleighMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.026, isMobile ? 40 : 64, isMobile ? 28 : 44),
    rayleighBundle.mat
  );
  earthGroup.add(rayleighMesh);

  // Delicate Cyan Optical Scatter diffusing softly across white cloud tops below the blue limb (Shot 3, 00:21–00:24)
  const cloudScatterMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const cloudScatterSprite = new THREE.Sprite(cloudScatterMat);
  cloudScatterSprite.position.set(6.0, 232.0, 36.0);
  cloudScatterSprite.scale.set(68.0, 38.0, 1.0);
  earthGroup.add(cloudScatterSprite);

  // Host for ./assets/earth_8k.glb
  const realEarthGlbHost = new THREE.Group();
  earthGroup.add(realEarthGlbHost);

  // 6-Layer Astrophysical WebGPU TSL Sun tuned for blinding white-gold IMAX 70mm Panavision Optics
  const astroSun = buildAstrophysicalTslSun({
    radius: 13.8,
    glowTex,
    laserGlareTex,
    isMobile
  });
  astroSun.sunGroup.position.set(164.0, 128.0, -86.0);
  spaceGroup.add(astroSun.sunGroup);

  // Restrained Golden-White Solar Rim Backlight (prevents blown white highlights on station at 00:17–00:19)
  const sunriseRimLight = new THREE.PointLight(0xffd298, 0.0, 380.0, 1.1);
  sunriseRimLight.position.set(138.0, 136.0, -34.0);
  spaceGroup.add(sunriseRimLight);

  // Localized Cyan/Emerald Specular Glint Lights where lasers strike TDRS dish & Data Center port (Shot 1)
  const tdrsGlintLight = new THREE.PointLight(0x38bdf8, 0.0, 22.0, 1.8);
  tdrsGlintLight.position.copy(ANCHORS.GATEWAY_SAT_POS).add(new THREE.Vector3(0.0, -2.2, 1.2));
  spaceGroup.add(tdrsGlintLight);

  const dcPortGlintLight = new THREE.PointLight(0x38bdf8, 0.0, 24.0, 1.8);
  dcPortGlintLight.position.copy(ANCHORS.DATA_CENTER_TURRET).add(new THREE.Vector3(-1.5, 0.4, 1.4));
  spaceGroup.add(dcPortGlintLight);
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const galaxyNebulaOuter = new THREE.Sprite(galaxyNebulaOuterMat);
  galaxyNebulaOuter.scale.set(520.0, 240.0, 1.0);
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
  galaxyNebulaMid.scale.set(320.0, 145.0, 1.0);
  galaxyGroup.add(galaxyNebulaMid);

  const galaxyNebulaCoreMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const galaxyNebulaCore = new THREE.Sprite(galaxyNebulaCoreMat);
  galaxyNebulaCore.scale.set(160.0, 78.0, 1.0);
  galaxyGroup.add(galaxyNebulaCore);

  // Deep-Space Starfield (Mobile-tuned count for smooth 60 FPS without overdraw)
  const starCount = isMobile ? 720 : 1650;
  const starGeo = new THREE.PlaneGeometry(0.95, 0.95);
  const starMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe2f1ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const starInst = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starInst.frustumCulled = false;
  const starDummy = new THREE.Object3D();
  for (let i = 0; i < starCount; i++) {
    const th = spaceHash2D(i, 1.7) * Math.PI * 2.0;
    const ph = Math.acos(2.0 * spaceHash2D(i, 4.3) - 1.0);
    const rad = 420.0 + spaceHash2D(i, 8.9) * 340.0;
    const sx = Math.sin(ph) * Math.cos(th) * rad;
    const sy = Math.cos(ph) * rad + 150.0;
    const sz = Math.sin(ph) * Math.sin(th) * rad;
    starDummy.position.set(sx, sy, sz);
    starDummy.lookAt(0, 155, 115);
    starDummy.scale.setScalar(0.38 + Math.pow(spaceHash2D(i, 6.2), 2.1) * 1.85);
    starDummy.updateMatrix();
    starInst.setMatrixAt(i, starDummy.matrix);
  }
  starInst.instanceMatrix.needsUpdate = true;
  spaceGroup.add(starInst);

  // --------------------------------------------------------------------------
  // 6C. NASA SPACECRAFT CONSTELLATION & 1,550 NM FSO / OISL LASER LINKS
  // --------------------------------------------------------------------------
  const gatewaySat = buildFallbackGatewaySat(goldFoilMaps, solarMaps);
  spaceGroup.add(gatewaySat.sat);

  const orbitalDataCenter = buildFallbackDataCenter(hullMaps, solarMaps);
  spaceGroup.add(orbitalDataCenter.dcGroup);

  // Relay Satellites locked at exact coordinates (zero drift from laser endpoints!)
  const relayNodes = [
    buildFallbackRelaySat(ANCHORS.RELAY_1_POS, goldFoilMaps, solarMaps),
    buildFallbackRelaySat(ANCHORS.RELAY_2_POS, goldFoilMaps, solarMaps)
  ];
  relayNodes.forEach((rn) => spaceGroup.add(rn.mesh));

  // Background Orbiting Constellation Satellites (GOES-R & Landsat 8)
  const orbitingSats = [];
  const orbitRingSpecs = [
  // 1. PAT Optical Alignment Green Beacon (532 nm — OGS -> TDRS Gateway: razor-thin vacuum beam)
  const patBeaconStart = ANCHORS.OPT_EMITTER_POS.clone().add(new THREE.Vector3(1.15, 0.0, 0.4));
  const patBeaconEnd = ANCHORS.GATEWAY_SAT_POS.clone().add(new THREE.Vector3(1.4, -1.8, 0.4));
  const patBeaconBeam = createLaserLinkBeam({
    startPos: patBeaconStart,
    endPos: patBeaconEnd,
    coreRadius: 0.045,
    glowRadius: 0.16,
    uTime,
    uPower: uBeaconPow,
    uFireMix: uniform(0.0),
    coreHex: 0xecfdf5,
    glowHex: 0x10b981,
    speedSign: 1.0,
    packetCount: isMobile ? 2 : 4,
    packetScaleMul: 2.0,
    flareScaleMul: 9.0,
    glowTex,
    flareTex
  });
  groundGroup.add(patBeaconBeam.group);

  // 2. Primary 1,550 nm FSO Uplink Laser (OGS Observatory -> NASA TDRS Gateway: white-hot core + crisp sheath)
  const uplinkBeam = createLaserLinkBeam({
    startPos: ANCHORS.OPT_EMITTER_POS,
    endPos: ANCHORS.GATEWAY_SAT_POS.clone().add(new THREE.Vector3(0.0, -2.0, 0.0)),
    coreRadius: 0.125,
    glowRadius: 0.44,
    uTime,
    uPower: uUplinkPow,
    uFireMix: uniform(0.0),
    coreHex: 0xffffff,
    glowHex: 0x38bdf8,
    speedSign: 1.0,
    packetCount: isMobile ? 3 : 6,
    packetScaleMul: 1.8,
    flareScaleMul: 8.5,
    glowTex,
    flareTex
  });
  groundGroup.add(uplinkBeam.group);

  // 3. OISL Inter-Satellite Optical Mesh Links (Vacuum-sharp beams routed to External Optical Ports!)
  const oislPacketCnt = isMobile ? 2 : 4;
  const oislBeams = [
    // TDRS Gateway -> Space Data Center Main Port Turret
    createLaserLinkBeam({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.DATA_CENTER_TURRET,
      coreRadius: 0.085,
      glowRadius: 0.30,
      uTime,
      uPower: uOislPow,
      uFireMix: uniform(0.0),
      coreHex: 0xffffff,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: oislPacketCnt,
      packetScaleMul: 1.8,
      flareScaleMul: 8.0,
      glowTex,
      flareTex
    }),
    // Space Data Center Dorsal Optical Port -> Relay 1 (clear of modules & solar arrays)
    createLaserLinkBeam({
      startPos: ANCHORS.DATA_CENTER_DORSAL_PORT,
      endPos: ANCHORS.RELAY_1_POS,
      coreRadius: 0.062,
      glowRadius: 0.22,
      uTime,
      uPower: uOislPow,
      uFireMix: uniform(0.0),
      coreHex: 0xecfdf5,
      glowHex: 0x2dd4bf,
      speedSign: 1.0,
      packetCount: Math.max(2, oislPacketCnt - 1),
      packetScaleMul: 1.7,
      flareScaleMul: 7.5,
      glowTex,
      flareTex
    }),
    // Space Data Center Aft Optical Port -> Relay 2 (clear of modules & solar arrays)
    createLaserLinkBeam({
      startPos: ANCHORS.DATA_CENTER_AFT_PORT,
      endPos: ANCHORS.RELAY_2_POS,
      coreRadius: 0.062,
      glowRadius: 0.22,
      uTime,
      uPower: uOislPow,
      uFireMix: uniform(0.0),
      coreHex: 0xf0f9ff,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: Math.max(2, oislPacketCnt - 1),
      packetScaleMul: 1.7,
      flareScaleMul: 7.5,
      glowTex,
      flareTex
    }),
    // TDRS Gateway -> Relay 1 Backup Mesh Link
    createLaserLinkBeam({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.RELAY_1_POS,
      coreRadius: 0.052,
      glowRadius: 0.18,
      uTime,
      uPower: uOislPow,
      uFireMix: uniform(0.0),
      coreHex: 0xf0f9ff,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: 2,
      packetScaleMul: 1.6,
      flareScaleMul: 7.0,
      glowTex,
      flareTex
    })
  ];
  oislBeams.forEach((b) => spaceGroup.add(b.group));

  // 4. 29.25° Grazing Return Laser Shaft (Data Center Turret -> Exosphere Handoff: crisp & restrained over clouds)
  const returnEndPt = new THREE.Vector3().lerpVectors(
    ANCHORS.DATA_CENTER_TURRET,
    ANCHORS.DIAMOND_ANCHOR,
    0.42
  );
  const returnBeam = createLaserLinkBeam({
    startPos: ANCHORS.DATA_CENTER_TURRET,
    endPos: returnEndPt,
    coreRadius: 0.095,
    glowRadius: 0.34,
    uTime,
    uPower: uReturnPow,
    uFireMix,
    coreHex: 0xffffff,
    glowHex: 0x38bdf8,
    speedSign: 1.0,
    packetCount: isMobile ? 3 : 5,
    packetScaleMul: 1.5,
    flareScaleMul: 6.5,
    glowTex,
    flareTex
  });
  spaceGroup.add(returnBeam.group);

  // Trigger Asynchronous Non-Blocking Hydration of Real NASA / Sketchfab .GLB Assets
  tryAttachOptionalGlbAssets({
    ogsHost: heroOgs.ogsGroup,
    gatewayHost: gatewaySat.sat,
    dataCenterHost: orbitalDataCenter.dcGroup,
    relayHosts: relayNodes.map((rn) => rn.mesh),
    earthHost: realEarthGlbHost,
    earthFallbackMeshes: [earthMesh, earthCloudMesh],
    moonHost: realMoonGlbHost,
    galaxyHost: realGalaxyGlbHost,
    orbitingHosts: orbitingSats.map((os) => os.satNode),
    weatheredMaps,
    isMobile
  });

  // Pre-allocated scratch vectors (zero per-frame GC allocations)
  const tmpFiberPos = new THREE.Vector3();
  const tmpSunWorldPos = new THREE.Vector3();
  const tmpCamToSun = new THREE.Vector3();
  const tmpCamToStation = new THREE.Vector3();
  const constellationFocusPos = new THREE.Vector3(10.0, 158.0, 116.0);
  let currentSunGlare = 0.0;

  // --------------------------------------------------------------------------
  // 6D. PUBLIC LIFECYCLE CONTROLLERS (100% COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function updateIdle({ dt, t, cameraPos, chargeProgress }) {
    void dt;
    void cameraPos;
    groundGroup.visible = true;
    spaceGroup.visible = true;
    groundGroup.scale.setScalar(1.0);
    spaceGroup.scale.setScalar(0.0001);
    currentSunGlare = 0.0;
    sunriseRimLight.intensity = 0.0;
    tdrsGlintLight.intensity = 0.0;
    dcPortGlintLight.intensity = 0.0;
    cloudScatterMat.opacity = 0.0;
    uBeaconPow.value = 0.0;
    uUplinkPow.value = 0.0;
    uOislPow.value = 0.0;
    uReturnPow.value = 0.0;
    aoLab.update(t || 0.0, clamp01(chargeProgress || 0.0) * 0.5);
    patBeaconBeam.update(t || 0.0, 0.0);
    uplinkBeam.update(t || 0.0, 0.0);
  }

  function updateLaunch({
    dt,
    t,
    cameraPos,
    dronePos,
    droneQuat,
    velDir,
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
  }) {
    void dt;
    void dronePos;
    void droneQuat;
    void velDir;
    void clampRetract;
    void plungeProgress;
    void meteorTail;
    void sonicShock;
    void reentryBackdrop;
    void snowWindIntensity;
    void cloudBreach;

    const sf = clamp01(spaceFade);
    const fPow = clamp01(fiberPower);
    const aoPow = clamp01(Math.max(aoPatPower, modPower));
    const bPow = clamp01(beaconPower);
    const uPow = clamp01(uplinkPower);
    const oPow = clamp01(oislPower);
    const retPow = clamp01(returnBeamPower);
    const camY = cameraPos ? cameraPos.y : 25.0;

    uTime.value = t;
    uFiberPow.value = fPow;
    uBeaconPow.value = bPow * sf;
    uUplinkPow.value = uPow * sf;
    uOislPow.value = oPow * sf;
    uReturnPow.value = retPow * sf;
    uFireMix.value = clamp01(reentryHeat);

    groundGroup.visible = true;
    spaceGroup.visible = true;
    groundGroup.scale.setScalar(sf > 0.008 ? 1.0 : 0.0001);
    spaceGroup.scale.setScalar(sf > 0.008 ? 1.0 : 0.0001);

    // Ground Fiber Backbone & AO Lab
    if (!fiberMatBundle.isTsl) fiberMatBundle.mat.opacity = fPow * 0.90;
    fiberTubeMesh.scale.setScalar(fPow > 0.01 ? 1.0 : 0.0001);
    for (let i = 0; i < fiberPackets.length; i++) {
      const fp = fiberPackets[i];
      if (fPow > 0.01) {
        const frac = (fp.phase + t * 0.42) % 1.0;
        fiberCurve.getPointAt(frac, tmpFiberPos);
        fp.sp.position.copy(tmpFiberPos);
        fp.mat.opacity = fPow * Math.sin(frac * Math.PI) * 0.95;
      } else {
        fp.mat.opacity = 0.0;
      }
    }
    aoLab.update(t, aoPow);

    // Subtle OGS Ignition Shockwave Ring
    const shockPhase = clamp01((uPow - 0.05) / 0.85);
    if (shockPhase > 0.01 && shockPhase < 0.98 && camY < 80.0) {
      heroOgs.shockRing.scale.setScalar(0.8 + shockPhase * 6.5);
      heroOgs.shockMat.opacity = Math.sin(shockPhase * Math.PI) * 0.30;
    } else {
      heroOgs.shockRing.scale.setScalar(0.0001);
      heroOgs.shockMat.opacity = 0.0;
    }

    // 1. Curved Earth 8K (fades in strictly AFTER camY clears top shell y=112 so Stage 3
    //    uplink NEVER goes dark or slices the laser beam!) + 6-Layer Astrophysical Sun + Moon + Galaxy
    const earthVis = clamp01((camY - 112.0) / 28.0) * sf;
    earthGroup.scale.setScalar(earthVis > 0.008 ? 1.0 : 0.0001);
    earthGroup.position.y = -154.0 + earthVis * 30.0;
    uEarthOpacity.value = earthVis;
    if (!earthMatBundle.isTsl) earthMatBundle.mat.opacity = earthVis;
    if (!rayleighBundle.isTsl) rayleighBundle.mat.opacity = earthVis * 0.65;
    earthCloudMat.opacity = earthVis * 0.84;

    const galaxyVis = clamp01((camY - 82.0) / 42.0) * sf;
    galaxyGroup.scale.setScalar(galaxyVis > 0.01 ? 1.0 : 0.0001);
    if (galaxyVis > 0.01) {
      realGalaxyGlbHost.rotation.z = t * 0.008;
      const nebBreath = 0.88 + 0.12 * Math.sin(t * 0.45);
      galaxyNebulaOuterMat.opacity = galaxyVis * 0.24 * nebBreath;
      galaxyNebulaMidMat.opacity = galaxyVis * 0.20 * nebBreath;
      galaxyNebulaCoreMat.opacity = galaxyVis * 0.30 * nebBreath;
    } else {
      galaxyNebulaOuterMat.opacity = 0.0;
      galaxyNebulaMidMat.opacity = 0.0;
      galaxyNebulaCoreMat.opacity = 0.0;
    }

    const moonVis = clamp01((camY - 96.0) / 36.0) * sf;
    moonGroup.scale.setScalar(moonVis > 0.01 && realMoonGlbHost.children.length > 0 ? 1.0 : 0.0001);
    if (moonVis > 0.01) {
      realMoonGlbHost.rotation.y = t * 0.004;
    }

    if (earthVis > 0.008) {
      earthMesh.rotation.y = -1.58 + t * 0.0055;
      earthCloudMesh.rotation.y = -1.58 + t * 0.0075;
      if (realEarthGlbHost.children.length > 0) {
        realEarthGlbHost.rotation.y = t * 0.0055;
      }

      // Compute ocular alignment with the 3D Astrophysical Sun (drives blinding glare & heat!)
      astroSun.sunGroup.getWorldPosition(tmpSunWorldPos);
      let sunLookAlign = 0.35;
      if (cameraPos) {
        tmpCamToSun.subVectors(tmpSunWorldPos, cameraPos).normalize();
        tmpCamToStation.subVectors(constellationFocusPos, cameraPos).normalize();
        const rawDot = tmpCamToSun.dot(tmpCamToStation);
        sunLookAlign = clamp01((rawDot - 0.18) / 0.76);
      }

      currentSunGlare = earthVis * sunLookAlign;
      astroSun.update({
        t,
        vis: earthVis,
      // Restrained golden-white solar backlight (never blows out station hulls at 00:17–00:19!)
      sunriseRimLight.intensity = earthVis * (0.45 + sunLookAlign * sunLookAlign * 1.95);

      // Soft cyan optical scatter glowing gently inside white cloud tops beneath the thin Rayleigh limb (Shot 3)
      const scatterPulse = 0.88 + 0.12 * Math.sin(t * 2.4);
      cloudScatterMat.opacity = clamp01(earthVis * retPow * 0.34 * scatterPulse);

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
      currentSunGlare = 0.0;
      sunriseRimLight.intensity = 0.0;
      cloudScatterMat.opacity = 0.0;
      astroSun.update({ t, vis: 0.0, glareAlign: 0.0, cameraPos });
    }

    // Localized cyan specular glints cast onto TDRS parabolic dish & Space Data Center optical port (Shot 1)
    tdrsGlintLight.intensity = Math.max(uPow, oPow * 0.75) * sf * 3.2;
    dcPortGlintLight.intensity = Math.max(oPow, retPow) * sf * 3.6;

    // Deep-Space Starfield
    const starVis = clamp01((camY - 68.0) / 36.0) * sf;
    starInst.scale.setScalar(starVis > 0.01 ? 1.0 : 0.0001);
    starMat.opacity = starVis * 0.88;

    // Gentle orbital station attitude micro-motion (Relay positions remain pinned to laser endpoints!)
    gatewaySat.sat.rotation.y = Math.sin(t * 0.25) * 0.04;
    orbitalDataCenter.dcGroup.rotation.z = Math.sin(t * 0.18) * 0.02;

    // Update Laser Links
    patBeaconBeam.update(t, bPow * sf);
    uplinkBeam.update(t, uPow * sf);
    for (let i = 0; i < oislBeams.length; i++) {
      oislBeams[i].update(t, oPow * sf);
    }
    returnBeam.update(t, retPow * sf);
  }

  function updateCinema() {
    spaceGroup.visible = true;
    groundGroup.visible = true;
    spaceGroup.scale.setScalar(0.0001);
    groundGroup.scale.setScalar(0.0001);
    currentSunGlare = 0.0;
    sunriseRimLight.intensity = 0.0;
    tdrsGlintLight.intensity = 0.0;
    dcPortGlintLight.intensity = 0.0;
    cloudScatterMat.opacity = 0.0;
  }

  function getSunGlare() {
    return currentSunGlare;
  }

  function dispose() {
    try {
      astroSun.dispose();
      [
        flareTex,
        laserGlareTex,
        goldFoilMaps.map,
        goldFoilMaps.bumpMap,
        solarMaps.map,
        hullMaps.map,
        weatheredMaps.roughnessMap,
        weatheredMaps.bumpMap,
        earthMaps.albedoTex,
        earthMaps.cloudTex
      ].forEach((tx) => {
        if (tx && typeof tx.dispose === 'function') tx.dispose();
      });
      [groundGroup, spaceGroup].forEach((grp) => {
        grp.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
            else obj.material.dispose();
          }
        });
      });
    } catch (_) {}
  }

  return {
    spaceGroup,
    groundGroup,
    getSunGlare,
    updateIdle,
    updateLaunch,
    updateCinema,
    dispose
  };
}
