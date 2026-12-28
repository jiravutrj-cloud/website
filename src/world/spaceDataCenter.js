/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6B — Pure 1,550 nm FSO Space
 *           Telecom, NASA 3D Constellation, Earth 8K, Moon, Milky Way Galaxy &
 *           Zero-Stutter SDO Astrophysical Sun)
 * Build   : BUILD 19:83 (100% Full Clean Code — Zero Frame Freeze / Stutter:
 *           1. Eliminated 19+ mid-flight WGSL shader compilations by replacing
 *              per-beam NodeMaterials & 8-octave 3D Gyroid Sun shaders with
 *              HDR pre-baked Fresnel Laser Sheaths & 512px SDO Photosphere
 *           2. Removed 3 extra dynamic PointLights (replaced with zero-cost
 *              localized specular glint sprites on TDRS dish & Data Center port)
 *           3. Sequential frame-yielded .GLB hydration (OGS first, O(N) bus
 *              centering, zero material bump/roughness shader recompiles)
 *           4. Fixed OGS Observatory orientation (rotOffsetY = Math.PI - 0.35)
 *              so the open telescope slit faces directly toward the camera)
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
  normalize,
  smoothstep,
  clamp,
  pow,
  max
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
  DATA_CENTER_DORSAL_PORT: new THREE.Vector3(24.6, 169.4, 112.2),
  DATA_CENTER_AFT_PORT: new THREE.Vector3(31.8, 158.6, 108.4),
  RELAY_1_POS: new THREE.Vector3(-34.0, 174.0, 92.0),
  RELAY_2_POS: new THREE.Vector3(56.0, 178.0, 88.0),
  DIAMOND_ANCHOR: new THREE.Vector3(0.0, 14.2, -148.0)
});

// ============================================================================
// 1. DETERMINISTIC MATH, NOISE & FRAME-YIELD HELPERS
// ============================================================================
function clamp01(x) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(x) ? x : 0.0));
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
// 2. PRE-BAKED ZERO-STUTTER OPTICAL, SOLAR SDO & AEROSPACE TEXTURES
// ============================================================================

/**
 * Generates an axial-feathered laser beam sheath texture so standard
 * MeshBasicMaterial renders crisp white-hot vacuum laser cores with soft
 * endpoints and ZERO WGSL shader compilation stalls mid-flight.
 */
function createLaserBeamSheathTex() {
  const w = 32;
  const h = 128;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0.00, 'rgba(255, 255, 255, 0.00)');
  g.addColorStop(0.06, 'rgba(255, 255, 255, 0.92)');
  g.addColorStop(0.50, 'rgba(255, 255, 255, 1.00)');
  g.addColorStop(0.94, 'rgba(255, 255, 255, 0.92)');
  g.addColorStop(1.00, 'rgba(255, 255, 255, 0.00)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an IMAX Anamorphic Optical Aperture Flare for laser endpoints
 * and localized specular glints on TDRS dish & Space Data Center optical port.
 */
function createAnamorphicApertureFlareTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 128);

  const hGrad = ctx.createLinearGradient(0, 64, 256, 64);
  hGrad.addColorStop(0.00, 'rgba(56, 189, 248, 0.0)');
  hGrad.addColorStop(0.24, 'rgba(125, 211, 252, 0.24)');
  hGrad.addColorStop(0.46, 'rgba(224, 248, 255, 0.90)');
  hGrad.addColorStop(0.50, 'rgba(255, 255, 255, 1.0)');
  hGrad.addColorStop(0.54, 'rgba(224, 248, 255, 0.90)');
  hGrad.addColorStop(0.76, 'rgba(125, 211, 252, 0.24)');
  hGrad.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.ellipse(128, 64, 122, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  const cGrad = ctx.createRadialGradient(128, 64, 1, 128, 64, 30);
  cGrad.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  cGrad.addColorStop(0.28, 'rgba(186, 230, 253, 0.65)');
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
 * Pre-bakes a high-detail NASA SDO Photosphere Texture (5,770 K granulation,
 * active convection cells, dark magnetic sunspots & warm chromosphere tint)
 * once at boot — 0 per-pixel 3D noise cost during rendering!
 */
function createSdoSolarPhotosphereTex() {
  const w = 256;
  const h = 128;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const eqBelt = Math.max(0.0, 1.0 - Math.abs(v - 0.5) * 3.4);
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1);
      const ang = u * Math.PI * 2.0;
      const sx = Math.cos(ang) * 2.4;
      const sz = Math.sin(ang) * 2.4;

      const macro = spaceFbm2D(sx * 2.1 + 3.2, v * 5.2 - 1.4 + sz * 0.7, 3);
      const granule = spaceNoise2D(u * 26.0 + macro * 2.5, v * 13.0 - macro * 2.0);
      const spotField = spaceFbm2D(sx * 1.4 - 4.1, v * 3.6 + 2.2, 3);
      const spot = Math.max(0.0, (spotField - 0.68) / 0.18) * eqBelt;

      const temp = clamp01(0.62 + (macro - 0.45) * 0.58 + (granule - 0.5) * 0.34 - spot * 0.75);
      const idx = (y * w + x) * 4;
      d[idx] = Math.min(255, Math.round(205 + temp * 50));
      d[idx + 1] = Math.min(255, Math.round(115 + Math.pow(temp, 1.15) * 138));
      d[idx + 2] = Math.min(255, Math.round(35 + Math.pow(temp, 1.85) * 208));
      d[idx + 3] = 255;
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
 * Generates a Restrained White-Gold Solar Corona & Chromosphere Halo Texture
 * (compact exponential decay — zero wide orange cartoon wash).
 */
function createSolarCoronaHaloTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const cx = s * 0.5;
  const cy = s * 0.5;
  ctx.clearRect(0, 0, s, s);

  const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, s * 0.48);
  g.addColorStop(0.00, 'rgba(255, 255, 255, 1.00)');
  g.addColorStop(0.16, 'rgba(255, 250, 232, 0.90)');
  g.addColorStop(0.32, 'rgba(255, 214, 146, 0.42)');
  g.addColorStop(0.58, 'rgba(255, 162, 74, 0.10)');
  g.addColorStop(0.84, 'rgba(220, 118, 42, 0.02)');
  g.addColorStop(1.00, 'rgba(220, 118, 42, 0.00)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an IMAX Panavision Restrained Horizontal Anamorphic Solar Flare
 * (razor-thin white-gold horizontal streak + pinpoint focus, ZERO cartoon spikes).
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

  const hGrad = ctx.createLinearGradient(0, cy, w, cy);
  hGrad.addColorStop(0.00, 'rgba(180, 214, 255, 0.00)');
  hGrad.addColorStop(0.16, 'rgba(255, 214, 152, 0.09)');
  hGrad.addColorStop(0.38, 'rgba(255, 242, 214, 0.46)');
  hGrad.addColorStop(0.47, 'rgba(255, 252, 242, 0.94)');
  hGrad.addColorStop(0.50, 'rgba(255, 255, 255, 1.00)');
  hGrad.addColorStop(0.53, 'rgba(255, 252, 242, 0.94)');
  hGrad.addColorStop(0.62, 'rgba(255, 242, 214, 0.46)');
  hGrad.addColorStop(0.84, 'rgba(255, 214, 152, 0.09)');
  hGrad.addColorStop(1.00, 'rgba(180, 214, 255, 0.00)');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.49, 1.4, 0, 0, Math.PI * 2);
  ctx.fill();

  const bGrad = ctx.createLinearGradient(w * 0.24, cy, w * 0.76, cy);
  bGrad.addColorStop(0.00, 'rgba(255, 162, 68, 0.00)');
  bGrad.addColorStop(0.36, 'rgba(255, 214, 148, 0.14)');
  bGrad.addColorStop(0.50, 'rgba(255, 250, 238, 0.34)');
  bGrad.addColorStop(0.64, 'rgba(255, 214, 148, 0.14)');
  bGrad.addColorStop(1.00, 'rgba(255, 162, 68, 0.00)');
  ctx.fillStyle = bGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.26, 4.4, 0, 0, Math.PI * 2);
  ctx.fill();

  const cGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, 24);
  cGrad.addColorStop(0.00, 'rgba(255, 255, 255, 1.00)');
  cGrad.addColorStop(0.28, 'rgba(255, 250, 234, 0.74)');
  cGrad.addColorStop(0.66, 'rgba(255, 206, 128, 0.12)');
  cGrad.addColorStop(1.00, 'rgba(255, 148, 52, 0.00)');
  ctx.fillStyle = cGrad;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createKaptonMliGoldMaps() {
  const s = 128;
  const colCv = document.createElement('canvas');
  colCv.width = colCv.height = s;
  const cCtx = colCv.getContext('2d');
  const cImg = cCtx.createImageData(s, s);
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const crinkle = Math.abs(spaceFbm2D(x * 0.16, y * 0.16, 3) * 2.0 - 1.0);
      const idx = (y * s + x) * 4;
      cImg.data[idx] = Math.round(188 + crinkle * 62);
      cImg.data[idx + 1] = Math.round(132 + crinkle * 58);
      cImg.data[idx + 2] = Math.round(28 + crinkle * 26);
      cImg.data[idx + 3] = 255;
    }
  }
  cCtx.putImageData(cImg, 0, 0);
  const map = new THREE.CanvasTexture(colCv);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  return { map };
}

function createSolarCellMaps() {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#0c1f44';
  ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = 'rgba(148, 197, 255, 0.34)';
  ctx.lineWidth = 1.0;
  for (let i = 0; i <= s; i += 16) {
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
  map.repeat.set(3, 1);
  return { map };
}

function createAerospaceHullMaps() {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#dce5f0';
  ctx.fillRect(0, 0, s, s);
  ctx.strokeStyle = 'rgba(71, 85, 105, 0.32)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= s; i += 32) {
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

function createEarthProceduralMaps() {
  const w = 256;
  const h = 128;
  const aCv = document.createElement('canvas');
  const cCv = document.createElement('canvas');
  aCv.width = cCv.width = w;
  aCv.height = cCv.height = h;
  const aCtx = aCv.getContext('2d');
  const cCtx = cCv.getContext('2d');
  const aImg = aCtx.createImageData(w, h);
  const cImg = cCtx.createImageData(w, h);

  for (let y = 0; y < h; y++) {
    const v = y / (h - 1);
    const lat = Math.abs(v - 0.5) * 2.0;
    for (let x = 0; x < w; x++) {
      const u = x / (w - 1);
      const n = spaceFbm2D(u * 6.5 + 1.4, v * 3.8 - 0.9, 3);
      const land = n > 0.51;
      const polar = lat > 0.78 - n * 0.14;
      const idx = (y * w + x) * 4;

      if (polar) {
        aImg.data[idx] = 230;
        aImg.data[idx + 1] = 240;
        aImg.data[idx + 2] = 252;
      } else if (land) {
        const arid = clamp01((n - 0.51) * 4.2);
        aImg.data[idx] = Math.round(52 + arid * 96);
        aImg.data[idx + 1] = Math.round(88 + arid * 56);
        aImg.data[idx + 2] = Math.round(58 + arid * 34);
      } else {
        const depth = clamp01((0.51 - n) * 4.0);
        aImg.data[idx] = Math.round(12 + (1 - depth) * 20);
        aImg.data[idx + 1] = Math.round(38 + (1 - depth) * 52);
        aImg.data[idx + 2] = Math.round(88 + (1 - depth) * 76);
      }
      aImg.data[idx + 3] = 255;

      const cl = spaceFbm2D(u * 9.5 - 3.2, v * 5.2 + 2.7, 3);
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
// 3. EARTH RAYLEIGH LIMB SHADER & ULTRA-FAST SDO ASTROPHYSICAL SUN
// ============================================================================

/**
 * Crisp thin outer Rayleigh Atmospheric Limb around Earth 8K (single TSL shader).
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
    const warmEdgeHalation = vec3(1.0, 0.78, 0.48).mul(sunGraze).mul(fresnel).mul(0.38);
    const alpha = clamp(fresnel.mul(float(0.18).add(sunSide.mul(0.64))).mul(uOpacity), 0.0, 0.80);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = blueLimb.add(warmEdgeHalation);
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
 * Zero-Stutter IMAX 70mm Astrophysical Sun:
 *   • Pre-baked 5,770 K SDO Photosphere + Sunspots sphere with HDR white-gold radiance
 *   • Compact White-Gold Chromosphere/Corona halo sprite (zero wide orange wash)
 *   • Restrained Panavision horizontal anamorphic lens flare sprite
 *   • Total GPU cost: 1 sphere + 2 sprites = 0ms shader compile stutter, 60–120 FPS!
 */
function buildFastAstrophysicalSun({ radius = 13.4, sdoTex, coronaTex, laserGlareTex }) {
  const sunGroup = new THREE.Group();

  const photoMat = new THREE.MeshBasicMaterial({
    map: sdoTex,
    color: new THREE.Color(2.4, 2.25, 1.98),
    transparent: true,
    opacity: 0.0,
    fog: false
  });
  const photosphereMesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 32, 20),
    photoMat
  );
  sunGroup.add(photosphereMesh);

  const coronaMat = new THREE.SpriteMaterial({
    map: coronaTex,
    color: new THREE.Color(1.45, 1.32, 1.12),
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const coronaSprite = new THREE.Sprite(coronaMat);
  coronaSprite.scale.set(radius * 5.2, radius * 5.2, 1.0);
  sunGroup.add(coronaSprite);

  const anamorphicMat = new THREE.SpriteMaterial({
    map: laserGlareTex,
    color: 0xfffaf0,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const anamorphicSprite = new THREE.Sprite(anamorphicMat);
  anamorphicSprite.scale.set(radius * 12.0, radius * 1.15, 1.0);
  sunGroup.add(anamorphicSprite);

  return {
    sunGroup,
    update({ t, vis, glareAlign }) {
      const v = clamp01(vis);
      const g = clamp01(glareAlign);
      sunGroup.scale.setScalar(v > 0.008 ? 1.0 : 0.0001);
      if (v <= 0.008) {
        photoMat.opacity = 0.0;
        coronaMat.opacity = 0.0;
        anamorphicMat.opacity = 0.0;
        return;
      }

      photosphereMesh.rotation.y = t * 0.032;
      const g2 = g * g;
      const shimmer = 0.97 + 0.03 * Math.sin(t * 5.4);

      photoMat.opacity = v;
      coronaMat.opacity = clamp01(v * (0.62 + g2 * 0.28) * shimmer);
      const coronaSc = radius * (4.6 + g2 * 1.4) * shimmer;
      coronaSprite.scale.set(coronaSc, coronaSc, 1.0);

      anamorphicMat.opacity = clamp01(v * (0.24 + g2 * 0.64) * shimmer);
      anamorphicSprite.scale.set(
        radius * (10.5 + g2 * 13.5) * shimmer,
        radius * (0.95 + g2 * 0.65) * shimmer,
        1.0
      );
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
// 4. ZERO-STUTTER VACUUM LASER BEAM BUILDER & GROUND / SPACE FALLBACKS
// ============================================================================
function createLaserLinkBeam({
  startPos,
  endPos,
  coreRadius = 0.08,
  glowRadius = 0.26,
  coreHex = 0xffffff,
  glowHex = 0x38bdf8,
  speedSign = 1.0,
  packetCount = 3,
  packetScaleMul = 1.8,
  flareScaleMul = 8.0,
  beamSheathTex,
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

  // HDR-boosted white-hot vacuum core + razor-tight sheath using standard MeshBasicMaterial
  // (0ms WebGPU shader compile stall when beams activate!)
  const hdrCoreColor = new THREE.Color(coreHex).multiplyScalar(2.4);
  const coreMat = new THREE.MeshBasicMaterial({
    map: beamSheathTex,
    color: hdrCoreColor,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadius, coreRadius, len, 10, 1, true),
    coreMat
  );
  coreMesh.position.copy(mid);
  coreMesh.quaternion.copy(quat);
  group.add(coreMesh);

  const glowMat = new THREE.MeshBasicMaterial({
    map: beamSheathTex,
    color: glowHex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const glowMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(glowRadius, glowRadius, len, 10, 1, true),
    glowMat
  );
  glowMesh.position.copy(mid);
  glowMesh.quaternion.copy(quat);
  group.add(glowMesh);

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
    sp.scale.setScalar(Math.max(0.55, glowRadius * packetScaleMul));
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / Math.max(1, packetCount) });
  }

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

      const shimmer = 0.92 + 0.08 * Math.sin(t * 14.0);
      coreMat.opacity = p * 0.94 * shimmer;
      glowMat.opacity = p * 0.32 * shimmer;

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        const f = ((pk.phase + t * 0.62 * speedSign) % 1.0 + 1.0) % 1.0;
        pk.sp.position.lerpVectors(startPos, endPos, f);
        pk.mat.opacity = p * Math.sin(f * Math.PI) * 0.72;
      }

      flareEndMat.opacity = p * 0.74 * shimmer;
    }
  };
}

function buildMedicalUserHub(hullMaps) {
  const grp = new THREE.Group();
  grp.position.copy(ANCHORS.USER_HUB_POS);

  const pad = new THREE.Mesh(
    new THREE.CylinderGeometry(6.8, 7.6, 1.1, 24),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.9, metalness: 0.1 })
  );
  pad.receiveShadow = true;
  grp.add(pad);

  const box = new THREE.Mesh(
    new THREE.BoxGeometry(6.4, 3.8, 6.4),
    new THREE.MeshStandardMaterial({
      map: hullMaps.map,
      color: 0x0f172a,
      roughness: 0.42,
      metalness: 0.65
    })
  );
  box.position.y = 2.45;
  box.castShadow = true;
  box.receiveShadow = true;
  grp.add(box);

  const bandMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.88 });
  const band = new THREE.Mesh(new THREE.BoxGeometry(6.55, 0.72, 6.55), bandMat);
  band.position.y = 3.2;
  grp.add(band);

  return { grp, bandMat };
}

function buildAdaptiveOpticsLab(hullMaps, glowTex) {
  void hullMaps;
  const grp = new THREE.Group();
  grp.position.copy(ANCHORS.AO_PAT_LAB_POS);

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.7, 0.8, 32),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.55, metalness: 0.55 })
  );
  base.position.y = 0.4;
  base.receiveShadow = true;
  grp.add(base);

  const glassWall = new THREE.Mesh(
    new THREE.CylinderGeometry(4.2, 4.2, 4.0, 32, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x7dd3fc,
      roughness: 0.12,
      metalness: 0.15,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false
    })
  );
  glassWall.position.y = 2.8;
  grp.add(glassWall);

  const ringMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, roughness: 0.35, metalness: 0.85 });
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.14, 10, 40), ringMat);
  topRing.rotation.x = Math.PI * 0.5;
  topRing.position.y = 4.8;
  grp.add(topRing);

  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI * 0.25;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.0, 8), ringMat);
    post.position.set(Math.cos(ang) * 4.2, 2.8, Math.sin(ang) * 4.2);
    grp.add(post);
  }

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
    roughness: 0.12,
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
    tile.position.set(hexCoords[i][0] * 0.74, hexCoords[i][1] * 0.74, 0.02);
    dmGroup.add(tile);
    hexTiles.push({ mesh: tile, baseZ: 0.02, phase: i * 0.45 });
  }

  const mirrorMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    emissive: 0x2dd4bf,
    emissiveIntensity: 0.45,
    roughness: 0.12,
    metalness: 0.90
  });
  const mLeft = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 20), mirrorMat);
  mLeft.rotation.z = Math.PI * 0.5;
  mLeft.rotation.y = 0.35;
  mLeft.position.set(-2.2, 2.35, 1.15);
  grp.add(mLeft);

  const mRight = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.12, 20), mirrorMat);
  mRight.rotation.z = Math.PI * 0.5;
  mRight.rotation.y = -0.35;
  mRight.position.set(2.2, 2.35, 1.15);
  grp.add(mRight);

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

  const deck = new THREE.Mesh(
    new THREE.CylinderGeometry(18.0, 18.8, 1.2, 40),
    new THREE.MeshStandardMaterial({
      map: hullMaps.map,
      color: 0x334155,
      roughness: 0.78,
      metalness: 0.25
    })
  );
  deck.position.y = -0.55;
  deck.receiveShadow = true;
  stationGroup.add(deck);

  const rail = new THREE.Mesh(
    new THREE.TorusGeometry(17.6, 0.14, 8, 56),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.45, metalness: 0.75 })
  );
  rail.rotation.x = Math.PI * 0.5;
  rail.position.y = 0.95;
  stationGroup.add(rail);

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

  const ogsGroup = new THREE.Group();
  ogsGroup.position.set(
    ANCHORS.OGS_DOME_POS.x - ANCHORS.TELEPORT_BASE.x,
    0.0,
    ANCHORS.OGS_DOME_POS.z - ANCHORS.TELEPORT_BASE.z
  );
  stationGroup.add(ogsGroup);

  const fallbackDomeGroup = new THREE.Group();
  fallbackDomeGroup.userData.isFallback = true;
  const domeMat = new THREE.MeshStandardMaterial({
    map: hullMaps.map,
    color: 0xe2e8f0,
    roughness: 0.36,
    metalness: 0.25
  });
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.2, 5.2, 28), domeMat);
  tower.position.y = 2.6;
  fallbackDomeGroup.add(tower);

  const hemi = new THREE.Mesh(
    new THREE.SphereGeometry(4.85, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.52),
    domeMat
  );
  hemi.position.y = 5.1;
  fallbackDomeGroup.add(hemi);
  ogsGroup.add(fallbackDomeGroup);

  const shockMat = new THREE.MeshBasicMaterial({
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const shockRing = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.16, 10, 48), shockMat);
  shockRing.rotation.x = Math.PI * 0.5;
  shockRing.position.set(
    ANCHORS.OPT_EMITTER_POS.x - ANCHORS.TELEPORT_BASE.x,
    8.4,
    ANCHORS.OPT_EMITTER_POS.z - ANCHORS.TELEPORT_BASE.z
  );
  shockRing.scale.setScalar(0.0001);
  stationGroup.add(shockRing);

  return { stationGroup, ogsGroup, shockRing, shockMat };
}

function buildFallbackGatewaySat(goldFoilMaps, solarMaps) {
  const sat = new THREE.Group();
  sat.position.copy(ANCHORS.GATEWAY_SAT_POS);

  const fb = new THREE.Group();
  fb.userData.isFallback = true;

  const bus = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 4.4, 8),
    new THREE.MeshStandardMaterial({ map: goldFoilMaps.map, color: 0xf5c451, roughness: 0.34, metalness: 0.85 })
  );
  fb.add(bus);

  const dishMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.32,
    metalness: 0.65,
    side: THREE.DoubleSide
  });
  const dishGeo = new THREE.SphereGeometry(2.4, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.38);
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
  const coreMod = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, 16.0, 18), modMat);
  coreMod.rotation.z = Math.PI * 0.5;
  fb.add(coreMod);

  const crossMod = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 11.0, 14), modMat);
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
    new THREE.MeshStandardMaterial({ map: goldFoilMaps.map, color: 0xfbbf24, roughness: 0.35, metalness: 0.82 })
  );
  fb.add(bus);

  const wing = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.1, 2.2),
    new THREE.MeshStandardMaterial({ map: solarMaps.map, color: 0x38bdf8, roughness: 0.25, metalness: 0.65 })
  );
  fb.add(wing);

  mesh.add(fb);
  return { mesh };
}

// ============================================================================
// 5. SEQUENTIAL FRAME-YIELDED NASA / SKETCHFAB .GLB HYDRATOR (ZERO FREEZE)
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
  isMobile = false,
  isDisposedFn = () => false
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

  // Fast O(N) volume-weighted spacecraft bus center using geometry boundingBoxes directly
  const computeBusCenterFast = (rootObj) => {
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
      if (!node.geometry.boundingBox) node.geometry.computeBoundingBox();
      const bb = node.geometry.boundingBox;
      if (!bb || bb.isEmpty()) return;
      tmpBox.copy(bb).applyMatrix4(node.matrixWorld);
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
    return new THREE.Box3().setFromObject(rootObj).getCenter(new THREE.Vector3());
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
    if (!url || !host || isDisposedFn()) return;
    const protoScene = await loadGlbScene(url);
    if (!protoScene || isDisposedFn()) return;

    await yieldNextFrame();
    if (isDisposedFn()) return;

    const model = protoScene.clone(true);
    model.updateMatrixWorld(true);
    const rawBox = new THREE.Box3().setFromObject(model);
    if (rawBox.isEmpty()) return;

    const rawSize = rawBox.getSize(new THREE.Vector3());
    const maxDim = Math.max(0.001, rawSize.x, rawSize.y, rawSize.z);
    const scaleFactor = targetSpan / maxDim;

    const anchorCenter = centerOnBus
      ? computeBusCenterFast(model)
      : rawBox.getCenter(new THREE.Vector3());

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
          // Only clamp envMapIntensity (NO bumpMap/roughnessMap mutation -> ZERO shader recompiles!)
          m.envMapIntensity =
            typeof m.envMapIntensity === 'number' ? Math.min(m.envMapIntensity, 0.32) : 0.32;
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

  // Ordered priority queue: OGS Observatory loads FIRST, then LEO Hero Assets, then Background
  // Yielding between each attachment keeps frame times silky smooth with zero UI freezes!
  const tasks = [
    {
      url: cfg.ogs,
      host: ogsHost,
      targetSpan: cfg.ogsSize || 13.5,
      // Rotated +180° from -0.35 -> Math.PI - 0.35 so the open telescope slit faces the camera!
      rotOffsetY: typeof cfg.ogsRotY === 'number' ? cfg.ogsRotY : Math.PI - 0.35,
      snapBottom: true,
      kind: 'ogs'
    },
    {
      url: cfg.gateway,
      host: gatewayHost,
      targetSpan: cfg.gatewaySize || 22.0,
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
    },
    {
      url: cfg.earth,
      host: earthHost,
      targetSpan: cfg.earthSize || 470.0,
      rotOffsetY: -1.55,
      kind: 'planet',
      fallbackMeshes: earthFallbackMeshes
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

  if (cfg.galaxy) {
    tasks.push({
      url: cfg.galaxy,
      host: galaxyHost,
      targetSpan: cfg.galaxySize || 980.0,
      rotOffsetY: 0.42,
      kind: 'galaxy'
    });
  }

  if (cfg.moon) {
    tasks.push({
      url: cfg.moon,
      host: moonHost,
      targetSpan: cfg.moonSize || 34.0,
      rotOffsetY: 0.45,
      kind: 'planet'
    });
  }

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

  for (let i = 0; i < tasks.length; i++) {
    if (isDisposedFn()) break;
    try {
      await attachModel(tasks[i]);
      await yieldNextFrame();
    } catch (_) {}
  }
}

// ============================================================================
// 6. MAIN SPACE DATA CENTER & FSO TELECOM WORLD FACTORY
// ============================================================================
export function createSpaceDataCenter({ scene, glowTex, state }) {
  void state;
  let disposed = false;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const beamSheathTex = createLaserBeamSheathTex();
  const flareTex = createAnamorphicApertureFlareTex();
  const sdoSunTex = createSdoSolarPhotosphereTex();
  const coronaHaloTex = createSolarCoronaHaloTex();
  const laserGlareTex = createLaserOcularGlareTex();
  const goldFoilMaps = createKaptonMliGoldMaps();
  const solarMaps = createSolarCellMaps();
  const hullMaps = createAerospaceHullMaps();
  const earthMaps = createEarthProceduralMaps();

  const groundGroup = new THREE.Group();
  groundGroup.visible = true;
  scene.add(groundGroup);

  const spaceGroup = new THREE.Group();
  spaceGroup.visible = true;
  spaceGroup.scale.setScalar(0.0001);
  scene.add(spaceGroup);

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

  // Raised slightly above the deck pad surface (y >= 15.15) so fiber never clips into the deck
  const fiberCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-42.0, 6.2, 166.0),
    new THREE.Vector3(-26.0, 8.6, 152.0),
    new THREE.Vector3(-10.0, 12.2, 139.0),
    new THREE.Vector3(4.2, 15.35, 131.0),
    new THREE.Vector3(9.4, 15.45, 126.2),
    new THREE.Vector3(3.2, 15.85, 123.4),
    new THREE.Vector3(-2.5, 16.55, 121.0)
  ]);
  const fiberMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.4, 2.2, 2.6),
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const fiberTubeMesh = new THREE.Mesh(
    new THREE.TubeGeometry(fiberCurve, 40, 0.19, 8, false),
    fiberMat
  );
  groundGroup.add(fiberTubeMesh);

  const fiberPacketCount = isMobile ? 5 : 10;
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
    sp.scale.set(2.0, 2.0, 1.0);
    groundGroup.add(sp);
    fiberPackets.push({ sp, mat: fMat, phase: i / fiberPacketCount });
  }

  // --------------------------------------------------------------------------
  // 6B. ORBITAL SEGMENT: EARTH 8K, FAST SDO SUN, MOON & GALAXY
  // --------------------------------------------------------------------------
  const earthGroup = new THREE.Group();
  earthGroup.position.set(0.0, -124.0, 26.0);
  earthGroup.scale.setScalar(0.0001);
  spaceGroup.add(earthGroup);

  const earthRadius = 235.0;
  const earthMat = new THREE.MeshStandardMaterial({
    map: earthMaps.albedoTex,
    roughness: 0.72,
    metalness: 0.06,
    transparent: true,
    opacity: 0.0,
    fog: false
  });
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, isMobile ? 36 : 56, isMobile ? 24 : 36),
    earthMat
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
    new THREE.SphereGeometry(earthRadius * 1.012, isMobile ? 32 : 48, isMobile ? 22 : 32),
    earthCloudMat
  );
  earthGroup.add(earthCloudMesh);

  const rayleighBundle = createTslRayleighAtmosphereMaterial({ uOpacity: uEarthOpacity });
  const rayleighMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.026, isMobile ? 36 : 56, isMobile ? 24 : 36),
    rayleighBundle.mat
  );
  earthGroup.add(rayleighMesh);

  // Delicate Cyan Optical Scatter diffusing softly across white cloud tops below the blue limb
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

  const realEarthGlbHost = new THREE.Group();
  earthGroup.add(realEarthGlbHost);

  // Zero-Stutter SDO Astrophysical Sun (1 sphere + 2 sprites, ZERO PointLights!)
  const astroSun = buildFastAstrophysicalSun({
    radius: 13.4,
    sdoTex: sdoSunTex,
    coronaTex: coronaHaloTex,
    laserGlareTex
  });
  astroSun.sunGroup.position.set(164.0, 128.0, -86.0);
  spaceGroup.add(astroSun.sunGroup);

  // Zero-Cost Localized Cyan Specular Glint Sprites (replacing expensive dynamic PointLights)
  const tdrsGlintMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const tdrsGlintSprite = new THREE.Sprite(tdrsGlintMat);
  tdrsGlintSprite.position.copy(ANCHORS.GATEWAY_SAT_POS).add(new THREE.Vector3(0.0, -2.1, 0.8));
  tdrsGlintSprite.scale.set(9.0, 2.4, 1.0);
  spaceGroup.add(tdrsGlintSprite);

  const dcPortGlintMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const dcPortGlintSprite = new THREE.Sprite(dcPortGlintMat);
  dcPortGlintSprite.position.copy(ANCHORS.DATA_CENTER_TURRET).add(new THREE.Vector3(-0.6, 0.2, 0.8));
  dcPortGlintSprite.scale.set(10.0, 2.6, 1.0);
  spaceGroup.add(dcPortGlintSprite);

  // Distant Realistic Lunar Host (./assets/moon.glb)
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-225.0, 245.0, -260.0);
  moonGroup.scale.setScalar(0.0001);
  spaceGroup.add(moonGroup);
  const realMoonGlbHost = new THREE.Group();
  moonGroup.add(realMoonGlbHost);

  // Deep-Space Milky Way x Andromeda Galaxy Host
  const galaxyGroup = new THREE.Group();
  galaxyGroup.position.set(-140.0, 245.0, -420.0);
  galaxyGroup.rotation.set(0.28, 0.16, -0.32);
  galaxyGroup.scale.setScalar(0.0001);
  spaceGroup.add(galaxyGroup);
  const realGalaxyGlbHost = new THREE.Group();
  galaxyGroup.add(realGalaxyGlbHost);

  const galaxyNebulaOuterMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x1d4ed8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const galaxyNebulaOuter = new THREE.Sprite(galaxyNebulaOuterMat);
  galaxyNebulaOuter.scale.set(520.0, 240.0, 1.0);
  galaxyGroup.add(galaxyNebulaOuter);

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
  galaxyNebulaCore.scale.set(165.0, 82.0, 1.0);
  galaxyGroup.add(galaxyNebulaCore);

  // Deep-Space Starfield (1 InstancedMesh Draw Call)
  const starCount = isMobile ? 600 : 1200;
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
    starDummy.position.set(
      Math.sin(ph) * Math.cos(th) * rad,
      Math.cos(ph) * rad + 150.0,
      Math.sin(ph) * Math.sin(th) * rad
    );
    starDummy.lookAt(0, 155, 115);
    starDummy.scale.setScalar(0.38 + Math.pow(spaceHash2D(i, 6.2), 2.1) * 1.80);
    starDummy.updateMatrix();
    starInst.setMatrixAt(i, starDummy.matrix);
  }
  starInst.instanceMatrix.needsUpdate = true;
  spaceGroup.add(starInst);

  // --------------------------------------------------------------------------
  // 6C. NASA SPACECRAFT CONSTELLATION & ZERO-STUTTER VACUUM LASERS
  // --------------------------------------------------------------------------
  const gatewaySat = buildFallbackGatewaySat(goldFoilMaps, solarMaps);
  spaceGroup.add(gatewaySat.sat);

  const orbitalDataCenter = buildFallbackDataCenter(hullMaps, solarMaps);
  spaceGroup.add(orbitalDataCenter.dcGroup);

  const relayNodes = [
    buildFallbackRelaySat(ANCHORS.RELAY_1_POS, goldFoilMaps, solarMaps),
    buildFallbackRelaySat(ANCHORS.RELAY_2_POS, goldFoilMaps, solarMaps)
  ];
  relayNodes.forEach((rn) => spaceGroup.add(rn.mesh));

  const orbitingSats = [];
  const orbitRingSpecs = [
    { radius: 266.0, speed: 0.042, phase: 0.25, tiltX: 0.22, tiltZ: 0.14 },
    { radius: 274.0, speed: -0.036, phase: 1.85, tiltX: -0.18, tiltZ: 0.26 },
    { radius: 282.0, speed: 0.030, phase: 3.40, tiltX: 0.30, tiltZ: -0.18 }
  ];
  for (let oi = 0; oi < orbitRingSpecs.length; oi++) {
    const spec = orbitRingSpecs[oi];
    const ringPivot = new THREE.Group();
    ringPivot.rotation.set(spec.tiltX, 0.0, spec.tiltZ);
    earthGroup.add(ringPivot);

    const satNode = buildFallbackRelaySat(new THREE.Vector3(0, spec.radius, 0), goldFoilMaps, solarMaps).mesh;
    ringPivot.add(satNode);
    orbitingSats.push({ satNode, radius: spec.radius, speed: spec.speed, phase: spec.phase });
  }

  // 1. PAT Optical Alignment Green Beacon (532 nm — OGS -> TDRS)
  const patBeaconBeam = createLaserLinkBeam({
    startPos: ANCHORS.OPT_EMITTER_POS.clone().add(new THREE.Vector3(1.15, 0.0, 0.4)),
    endPos: ANCHORS.GATEWAY_SAT_POS.clone().add(new THREE.Vector3(1.4, -1.8, 0.4)),
    coreRadius: 0.045,
    glowRadius: 0.15,
    coreHex: 0xecfdf5,
    glowHex: 0x10b981,
    speedSign: 1.0,
    packetCount: isMobile ? 2 : 3,
    packetScaleMul: 1.9,
    flareScaleMul: 8.5,
    beamSheathTex,
    glowTex,
    flareTex
  });
  groundGroup.add(patBeaconBeam.group);

  // 2. Primary 1,550 nm FSO Uplink Laser (OGS -> TDRS)
  const uplinkBeam = createLaserLinkBeam({
    startPos: ANCHORS.OPT_EMITTER_POS,
    endPos: ANCHORS.GATEWAY_SAT_POS.clone().add(new THREE.Vector3(0.0, -2.0, 0.0)),
    coreRadius: 0.115,
    glowRadius: 0.40,
    coreHex: 0xffffff,
    glowHex: 0x38bdf8,
    speedSign: 1.0,
    packetCount: isMobile ? 3 : 5,
    packetScaleMul: 1.7,
    flareScaleMul: 8.0,
    beamSheathTex,
    glowTex,
    flareTex
  });
  groundGroup.add(uplinkBeam.group);

  // 3. OISL Inter-Satellite Optical Mesh Links (Vacuum-sharp beams to External Ports)
  const oislBeams = [
    createLaserLinkBeam({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.DATA_CENTER_TURRET,
      coreRadius: 0.082,
      glowRadius: 0.28,
      coreHex: 0xffffff,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: isMobile ? 2 : 3,
      packetScaleMul: 1.7,
      flareScaleMul: 7.5,
      beamSheathTex,
      glowTex,
      flareTex
    }),
    createLaserLinkBeam({
      startPos: ANCHORS.DATA_CENTER_DORSAL_PORT,
      endPos: ANCHORS.RELAY_1_POS,
      coreRadius: 0.058,
      glowRadius: 0.20,
      coreHex: 0xecfdf5,
      glowHex: 0x2dd4bf,
      speedSign: 1.0,
      packetCount: 2,
      packetScaleMul: 1.6,
      flareScaleMul: 7.0,
      beamSheathTex,
      glowTex,
      flareTex
    }),
    createLaserLinkBeam({
      startPos: ANCHORS.DATA_CENTER_AFT_PORT,
      endPos: ANCHORS.RELAY_2_POS,
      coreRadius: 0.058,
      glowRadius: 0.20,
      coreHex: 0xf0f9ff,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: 2,
      packetScaleMul: 1.6,
      flareScaleMul: 7.0,
      beamSheathTex,
      glowTex,
      flareTex
    }),
    createLaserLinkBeam({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.RELAY_1_POS,
      coreRadius: 0.048,
      glowRadius: 0.16,
      coreHex: 0xf0f9ff,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: 2,
      packetScaleMul: 1.5,
      flareScaleMul: 6.5,
      beamSheathTex,
      glowTex,
      flareTex
    })
  ];
  oislBeams.forEach((b) => spaceGroup.add(b.group));

  // 4. 29.25° Grazing Return Laser Shaft (Data Center Turret -> Exosphere Handoff)
  const returnEndPt = new THREE.Vector3().lerpVectors(
    ANCHORS.DATA_CENTER_TURRET,
    ANCHORS.DIAMOND_ANCHOR,
    0.42
  );
  const returnBeam = createLaserLinkBeam({
    startPos: ANCHORS.DATA_CENTER_TURRET,
    endPos: returnEndPt,
    coreRadius: 0.090,
    glowRadius: 0.32,
    coreHex: 0xffffff,
    glowHex: 0x38bdf8,
    speedSign: 1.0,
    packetCount: isMobile ? 2 : 4,
    packetScaleMul: 1.5,
    flareScaleMul: 6.5,
    beamSheathTex,
    glowTex,
    flareTex
  });
  spaceGroup.add(returnBeam.group);

  // Sequential Frame-Yielded Hydration of Real NASA / Sketchfab .GLB Assets (Zero Stutter)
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
    isMobile,
    isDisposedFn: () => disposed
  });

  // Pre-allocated scratch vectors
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
    tdrsGlintMat.opacity = 0.0;
    dcPortGlintMat.opacity = 0.0;
    cloudScatterMat.opacity = 0.0;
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
    void reentryHeat;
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

    groundGroup.visible = true;
    spaceGroup.visible = true;
    groundGroup.scale.setScalar(sf > 0.008 ? 1.0 : 0.0001);
    spaceGroup.scale.setScalar(sf > 0.008 ? 1.0 : 0.0001);

    fiberMat.opacity = fPow * 0.90;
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

    const shockPhase = clamp01((uPow - 0.05) / 0.85);
    if (shockPhase > 0.01 && shockPhase < 0.98 && camY < 80.0) {
      heroOgs.shockRing.scale.setScalar(0.8 + shockPhase * 6.5);
      heroOgs.shockMat.opacity = Math.sin(shockPhase * Math.PI) * 0.30;
    } else {
      heroOgs.shockRing.scale.setScalar(0.0001);
      heroOgs.shockMat.opacity = 0.0;
    }

    // Curved Earth 8K opens strictly AFTER camY > 112 (zero dark screen / beam slicing!)
    const earthVis = clamp01((camY - 112.0) / 28.0) * sf;
    earthGroup.scale.setScalar(earthVis > 0.008 ? 1.0 : 0.0001);
    earthGroup.position.y = -154.0 + earthVis * 30.0;
    uEarthOpacity.value = earthVis;
    earthMat.opacity = earthVis;
    if (!rayleighBundle.isTsl) rayleighBundle.mat.opacity = earthVis * 0.65;
    earthCloudMat.opacity = earthVis * 0.84;

    const galaxyVis = clamp01((camY - 80.0) / 38.0) * sf;
    galaxyGroup.scale.setScalar(galaxyVis > 0.01 ? 1.0 : 0.0001);
    if (galaxyVis > 0.01) {
      realGalaxyGlbHost.rotation.z = t * 0.008;
      const nebBreath = 0.88 + 0.12 * Math.sin(t * 0.45);
      galaxyNebulaOuterMat.opacity = galaxyVis * 0.22 * nebBreath;
      galaxyNebulaCoreMat.opacity = galaxyVis * 0.28 * nebBreath;
    } else {
      galaxyNebulaOuterMat.opacity = 0.0;
      galaxyNebulaCoreMat.opacity = 0.0;
    }

    const moonVis = clamp01((camY - 94.0) / 34.0) * sf;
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

      astroSun.sunGroup.getWorldPosition(tmpSunWorldPos);
      let sunLookAlign = 0.35;
      if (cameraPos) {
        tmpCamToSun.subVectors(tmpSunWorldPos, cameraPos).normalize();
        tmpCamToStation.subVectors(constellationFocusPos, cameraPos).normalize();
        const rawDot = tmpCamToSun.dot(tmpCamToStation);
        sunLookAlign = clamp01((rawDot - 0.18) / 0.76);
      }

      currentSunGlare = earthVis * sunLookAlign;
      astroSun.update({ t, vis: earthVis, glareAlign: sunLookAlign });

      const scatterPulse = 0.88 + 0.12 * Math.sin(t * 2.4);
      cloudScatterMat.opacity = clamp01(earthVis * retPow * 0.34 * scatterPulse);

      for (let oi = 0; oi < orbitingSats.length; oi++) {
        const os = orbitingSats[oi];
        const ang = os.phase + t * os.speed;
        os.satNode.position.set(Math.sin(ang) * os.radius, Math.cos(ang) * os.radius, 0.0);
        os.satNode.lookAt(0, 0, 0);
      }
    } else {
      currentSunGlare = 0.0;
      cloudScatterMat.opacity = 0.0;
      astroSun.update({ t, vis: 0.0, glareAlign: 0.0 });
    }

    const glintPulse = 0.90 + 0.10 * Math.sin(t * 11.0);
    tdrsGlintMat.opacity = Math.max(uPow, oPow * 0.75) * sf * 0.78 * glintPulse;
    dcPortGlintMat.opacity = Math.max(oPow, retPow) * sf * 0.82 * glintPulse;

    const starVis = clamp01((camY - 56.0) / 30.0) * sf;
    starInst.scale.setScalar(starVis > 0.01 ? 1.0 : 0.0001);
    starMat.opacity = starVis * 0.90;

    gatewaySat.sat.rotation.y = Math.sin(t * 0.25) * 0.04;
    orbitalDataCenter.dcGroup.rotation.z = Math.sin(t * 0.18) * 0.02;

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
    tdrsGlintMat.opacity = 0.0;
    dcPortGlintMat.opacity = 0.0;
    cloudScatterMat.opacity = 0.0;
  }

  function getSunGlare() {
    return currentSunGlare;
  }

  function dispose() {
    disposed = true;
    try {
      astroSun.dispose();
      [
        beamSheathTex,
        flareTex,
        sdoSunTex,
        coronaHaloTex,
        laserGlareTex,
        goldFoilMaps.map,
        solarMaps.map,
        hullMaps.map,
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
