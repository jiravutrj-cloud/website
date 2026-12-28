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
 * Build   : BUILD 19:81 (100% Complete Full Code — Zero Placeholders:
 *           1. 6-Layer Astrophysical WebGPU TSL Sun: Photosphere (5,770 K) +
 *              3D Boiling Convection Granulation + Sunspots + Limb Darkening +
 *              Chromosphere (25,000 K) + Million-Kelvin Corona + 5 CME Plasma
 *              Loops + Heliosphere Solar Wind + Laser-Grade Ocular Glare
 *           2. Zero Dark-Frame / Laser-Clip during Stage 3 Uplink (Earth 8K
 *              reveals strictly after camY clears top shell y=112)
 *           3. NASA TDRS Nadir Orientation (parabolic dishes face Earth)
 *           4. Volume-Weighted Bus Centering for GOES-R Relays & External
 *              Dorsal/Aft Optical Ports on Gateway Space Data Center
 *           5. Exact GitHub website/assets/ GLB Hydration including moon.glb)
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
 * Generates an IMAX Horizontal Cyan-White Anamorphic Optical Aperture Flare
 * for 1,550 nm FSO laser endpoints and satellite optical terminals.
 */
function createAnamorphicApertureFlareTex() {
  const w = 256;
  const h = 128;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const cx = w * 0.5;
  const cy = h * 0.5;
  ctx.clearRect(0, 0, w, h);

  // Horizontal Panavision optical streak
  const hGrad = ctx.createLinearGradient(0, cy, w, cy);
  hGrad.addColorStop(0.00, 'rgba(56, 189, 248, 0.00)');
  hGrad.addColorStop(0.22, 'rgba(125, 211, 252, 0.24)');
  hGrad.addColorStop(0.45, 'rgba(224, 248, 255, 0.88)');
  hGrad.addColorStop(0.50, 'rgba(255, 255, 255, 1.00)');
  hGrad.addColorStop(0.55, 'rgba(224, 248, 255, 0.88)');
  hGrad.addColorStop(0.78, 'rgba(125, 211, 252, 0.24)');
  hGrad.addColorStop(1.00, 'rgba(56, 189, 248, 0.00)');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.48, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp optical focus core
  const cGrad = ctx.createRadialGradient(cx, cy, 1, cx, cy, 34);
  cGrad.addColorStop(0.00, 'rgba(255, 255, 255, 1.00)');
  cGrad.addColorStop(0.28, 'rgba(186, 230, 253, 0.65)');
  cGrad.addColorStop(0.68, 'rgba(56, 189, 248, 0.14)');
  cGrad.addColorStop(1.00, 'rgba(56, 189, 248, 0.00)');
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
 * Generates Fallback Procedural Earth 8K-style Albedo & Swirled Cloud Maps
 * (displayed instantly while ./assets/earth_8k.glb hydrates in background).
 */
function createEarthProceduralMaps() {
  const w = 512;
  const h = 256;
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
      const cont = spaceFbm2D(u * 6.4 + 2.1, v * 3.8 + 1.4, 4);
      const isIce = lat > 0.78 + (cont - 0.5) * 0.14;
      const isLand = !isIce && cont > 0.54;
      const idx = (y * w + x) * 4;

      if (isIce) {
        aImg.data[idx] = 228;
        aImg.data[idx + 1] = 238;
        aImg.data[idx + 2] = 248;
      } else if (isLand) {
        const arid = clamp01((cont - 0.54) * 3.0);
        aImg.data[idx] = Math.round(48 + arid * 92);
        aImg.data[idx + 1] = Math.round(78 + arid * 54);
        aImg.data[idx + 2] = Math.round(52 + arid * 30);
      } else {
        const depth = clamp01(cont / 0.54);
        aImg.data[idx] = Math.round(10 + depth * 18);
        aImg.data[idx + 1] = Math.round(32 + depth * 42);
        aImg.data[idx + 2] = Math.round(76 + depth * 64);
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
 * View-Dependent Fresnel Volumetric 1,550 nm FSO Laser & Plasma-CME Shader:
 *   • Smooth axial taper + `pow(|N·V|, fresnelPower)` eliminates hard cylinder edges
 *   • Light-speed optical modulation pulses + HDR glow (>2.2) trigger Selective Bloom
 */
function createTslFresnelLaserMaterial({
  uTime,
  uPower,
  uFireMix,
  coreColorHex = 0xe8fbff,
  glowColorHex = 0x38bdf8,
  speedSign = 1.0,
  fresnelPower = 2.6,
  hdrBoost = 2.4,
  isCore = false
}) {
  try {
    const pUv = uv();
    const axial = pUv.y;
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fresnel = pow(max(float(0.0001), ndv), float(fresnelPower));

    const endFade = smoothstep(0.0, 0.08, axial).mul(revSmoothstep(0.92, 1.0, axial));
    const wave = pow(
      max(
        float(0.0001),
        sin(axial.mul(22.0).sub(uTime.mul(18.0 * speedSign))).mul(0.5).add(0.5)
      ),
      float(3.5)
    );

    const cCore = new THREE.Color(coreColorHex);
    const cGlow = new THREE.Color(glowColorHex);
    const colBase = mix(
      vec3(cGlow.r, cGlow.g, cGlow.b),
      vec3(cCore.r, cCore.g, cCore.b),
      clamp(fresnel.mul(0.75).add(wave.mul(0.35)), 0.0, 1.0)
    );
    const fireTint = vec3(1.0, 0.56, 0.16);
    const finalCol = mix(colBase, fireTint, uFireMix.mul(0.35)).mul(
      float(hdrBoost).add(wave.mul(isCore ? 1.35 : 0.75))
    );

    const alpha = clamp(
      fresnel
        .mul(float(isCore ? 0.82 : 0.44).add(wave.mul(0.32)))
        .mul(endFade)
        .mul(uPower),
      0.0,
      isCore ? 0.96 : 0.74
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = finalCol;
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (_) {
    const fb = new THREE.MeshBasicMaterial({
      color: isCore ? coreColorHex : glowColorHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    return { mat: fb, isTsl: false };
  }
}

/**
 * Fallback TSL Earth Material with authentic Day/Night terminator & Rayleigh edge sheen.
 */
function createTslEarthMaterial({ albedoTex, uOpacity }) {
  try {
    const pUv = uv();
    const baseCol = texture(albedoTex, pUv).rgb;
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z);

    const ndl = clamp(dot(N, L), -0.2, 1.0);
    const dayMask = smoothstep(-0.14, 0.26, ndl);
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const limb = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.2));

    const nightCol = baseCol.mul(0.06).add(vec3(0.01, 0.03, 0.08));
    const litCol = baseCol.mul(float(0.28).add(max(float(0.0), ndl).mul(1.18)));
    const atmosRim = vec3(0.28, 0.66, 1.0).mul(limb).mul(float(0.35).add(dayMask.mul(0.75)));
    const finalCol = mix(nightCol, litCol, dayMask).add(atmosRim);

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: true,
      fog: false
    });
    mat.colorNode = finalCol;
    mat.opacityNode = uOpacity;
    return { mat, isTsl: true };
  } catch (_) {
    return {
      mat: new THREE.MeshStandardMaterial({
        map: albedoTex,
        roughness: 0.85,
        metalness: 0.05,
        transparent: true,
        opacity: 0.0
      }),
      isTsl: false
    };
  }
}

/**
 * NASA-Grade Outer Rayleigh Atmospheric Limb Scattering Halo around Earth 8K.
 */
function createTslRayleighAtmosphereMaterial({ uOpacity }) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const L = vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z);

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fresnel = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.6));
    const sunSide = smoothstep(-0.35, 0.55, dot(N, L));

    const col = mix(vec3(0.08, 0.34, 0.88), vec3(0.56, 0.84, 1.0), fresnel.mul(0.65).add(sunSide.mul(0.35)));
    const alpha = clamp(fresnel.mul(float(0.26).add(sunSide.mul(0.68))).mul(uOpacity), 0.0, 0.86);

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
 * Builds a Scientifically Structured Multi-Layer WebGPU TSL Sun:
 *   • Layer 1 — Photosphere & Boiling Convection Zone (5,770–5,800 K):
 *               3D Gyroid granulation cells, physical limb darkening, drifting
 *               dark magnetic sunspots & laser-grade HDR radiance (>4.5x)
 *   • Layer 2 — Chromosphere (25,000 K): turbulent H-alpha crimson-gold spicule flare shell
 *   • Layer 3 — Million-Kelvin Solar Corona: silky volumetric radial coronal streamers
 *   • Layer 4 — Magnetic Prominence / CME Loops: 5 curved 3D TSL Fresnel plasma-laser arcs
 *   • Layer 5 — Heliosphere & Solar Wind: streaming outward plasma filaments
 *   • Layer 6 — Laser-Grade Ocular Glare Streak ("ร้อนเมื่ออยู่ใกล้ แสบตาเมื่อมอง")
 */
function buildAstrophysicalTslSun({ radius = 17.5, glowTex, laserGlareTex, isMobile = false }) {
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

    // Multi-scale 3D boiling plasma convection cells (zero UV pole seams!)
    const pMacro = dir.mul(5.8).add(vec3(uSunTime.mul(0.24), uSunTime.mul(-0.18), uSunTime.mul(0.21)));
    const pGranule = dir.mul(16.5).add(vec3(uSunTime.mul(-0.46), uSunTime.mul(0.38), uSunTime.mul(-0.32)));
    const pFine = dir.mul(32.0).add(vec3(uSunTime.mul(0.65), uSunTime.mul(0.52), uSunTime.mul(-0.58)));

    const cellA = tslSpaceGyroid3D(pMacro);
    const cellB = tslSpaceGyroid3D(pGranule);
    const cellC = tslSpaceGyroid3D(pFine);
    const boilingPlasma = clamp(cellA.mul(0.42).add(cellB.mul(0.38)).add(cellC.mul(0.20)), 0.0, 1.0);

    // Magnetic Sunspots (cooler ~3,800 K dark umbra + fiery penumbra in equatorial active belts)
    const eqBelt = smoothstep(0.08, 0.42, float(1.0).sub(abs(dir.y)));
    const spotField = tslSpaceGyroid3D(dir.mul(4.6).add(vec3(2.4, -1.7, uSunTime.mul(0.05))));
    const sunspotMask = smoothstep(0.76, 0.89, spotField).mul(eqBelt);

    // Authentic Solar Limb Darkening: center sees hotter deeper layers, edges turn fiery orange-red
    const limbDark = pow(max(float(0.0001), ndv), float(0.58));
    const tempField = clamp(
      boilingPlasma.mul(0.78).add(limbDark.mul(0.46)).sub(sunspotMask.mul(0.62)),
      0.0,
      1.0
    );

    const cUmbra = vec3(0.45, 0.06, 0.01);
    const cChromRed = vec3(1.55, 0.28, 0.02);
    const cPhotoGold = vec3(2.85, 1.48, 0.24);
    const cBlindingCore = vec3(5.20, 4.75, 4.15);

    let surfCol = mix(cUmbra, cChromRed, smoothstep(0.05, 0.30, tempField));
    surfCol = mix(surfCol, cPhotoGold, smoothstep(0.30, 0.68, tempField));
    surfCol = mix(surfCol, cBlindingCore, smoothstep(0.68, 0.96, tempField));

    const flareHotspot = pow(max(float(0.0001), boilingPlasma), float(5.0)).mul(2.4);
    const finalPhotoCol = surfCol
      .add(vec3(3.6, 3.2, 2.5).mul(flareHotspot))
      .mul(float(1.0).add(uGlareBoost.mul(0.45)));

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
      color: 0xfff3d6,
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
  // LAYER 2: CHROMOSPHERE (25,000 K) — SPICULE FLARE RIM & ACTIVE LIMB FIRE
  // --------------------------------------------------------------------------
  let chromoMat;
  let chromoIsTsl = false;
  try {
    const dir = normalize(positionLocal);
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);

    const spiculeNoise = tslSpaceGyroid3D(
      dir.mul(22.0).add(vec3(uSunTime.mul(0.95), uSunTime.mul(-0.78), uSunTime.mul(0.84)))
    );
    const limbEdge = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.2));
    const outerFeather = smoothstep(0.0, 0.22, ndv);

    const hAlphaCol = mix(vec3(2.2, 0.24, 0.04), vec3(4.2, 2.35, 0.65), spiculeNoise);
    const alpha = clamp(
      limbEdge.mul(outerFeather).mul(float(0.65).add(spiculeNoise.mul(0.95))).mul(uSunVis),
      0.0,
      0.92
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
      color: 0xff6a1a,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const chromosphereMesh = new THREE.Mesh(
    new THREE.SphereGeometry(radius * 1.055, isMobile ? 32 : 48, isMobile ? 20 : 32),
    chromoMat
  );
  sunGroup.add(chromosphereMesh);

  // --------------------------------------------------------------------------
  // LAYER 3: MILLION-KELVIN SOLAR CORONA — SILKY VOLUMETRIC RADIAL STREAMERS
  // --------------------------------------------------------------------------
  let coronaMat;
  let coronaIsTsl = false;
  try {
    const pUv = uv();
    const centered = pUv.sub(vec2(0.5, 0.5)).mul(2.0);
    const r = length(centered);
    const safeR = max(float(0.0001), r);
    const dir2 = centered.div(safeR);

    const raySampleA = vec3(dir2.x.mul(3.6), dir2.y.mul(3.6), r.mul(1.8).sub(uSunTime.mul(0.32)));
    const raySampleB = vec3(dir2.x.mul(7.2), dir2.y.mul(7.2), r.mul(2.6).sub(uSunTime.mul(0.55)));
    const streamers = tslSpaceGyroid3D(raySampleA).mul(0.62).add(tslSpaceGyroid3D(raySampleB).mul(0.38));

    const innerBlaze = exp(r.mul(r).mul(-12.5)).mul(2.4);
    const midCorona = exp(r.mul(-3.35)).mul(float(0.42).add(streamers.mul(1.15)));
    const edgeKill = revSmoothstep(0.68, 0.99, r);

    const coronaCol = mix(
      vec3(1.35, 0.42, 0.06),
      vec3(3.40, 2.95, 2.35),
      clamp(innerBlaze.mul(0.75).add(midCorona.mul(0.45)), 0.0, 1.0)
    );
    const coronaAlpha = clamp(
      innerBlaze
        .add(midCorona)
        .mul(edgeKill)
        .mul(float(0.78).add(uGlareBoost.mul(0.32)))
        .mul(uSunVis),
      0.0,
      0.95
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
      color: 0xffae42,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const coronaPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 9.8, radius * 9.8),
    coronaMat
  );
  sunGroup.add(coronaPlane);

  // --------------------------------------------------------------------------
  // LAYER 4: MAGNETIC PROMINENCE & CORONAL MASS EJECTION (CME) PLASMA LOOPS
  // --------------------------------------------------------------------------
  const cmeGroup = new THREE.Group();
  sunGroup.add(cmeGroup);

  const cmeLoopSpecs = [
    { lat:  0.22, lon:  0.40, span: 0.42, archH: 0.34, thick: 0.38 },
    { lat: -0.28, lon:  1.75, span: 0.48, archH: 0.40, thick: 0.42 },
    { lat:  0.14, lon:  3.05, span: 0.36, archH: 0.28, thick: 0.30 },
    { lat: -0.18, lon:  4.45, span: 0.52, archH: 0.44, thick: 0.44 },
    { lat:  0.34, lon:  5.55, span: 0.38, archH: 0.30, thick: 0.32 }
  ];

  const cmeMatBundle = createTslFresnelLaserMaterial({
    uTime: uSunTime,
    uPower: uSunVis,
    uFireMix: uniform(1.0),
    coreColorHex: 0xfff5d6,
    glowColorHex: 0xff6210,
    speedSign: 1.0,
    fresnelPower: 2.2,
    hdrBoost: 2.6,
    isCore: false
  });

  for (let i = 0; i < cmeLoopSpecs.length; i++) {
    const sp = cmeLoopSpecs[i];
    const pts = [];
    const segs = 12;
    for (let k = 0; k <= segs; k++) {
      const f = k / segs;
      const aLat = sp.lat + (f - 0.5) * sp.span * 0.42;
      const aLon = sp.lon + (f - 0.5) * sp.span;
      const lift = Math.sin(f * Math.PI) * radius * sp.archH;
      const rr = radius * 0.96 + lift;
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
      new THREE.TubeGeometry(curve, isMobile ? 16 : 24, sp.thick, 8, false),
      cmeMatBundle.mat
    );
    cmeGroup.add(tubeMesh);
  }

  // --------------------------------------------------------------------------
  // LAYER 5: HELIOSPHERE & SOLAR WIND OUTWARD PLASMA STREAM (INSTANCED)
  // --------------------------------------------------------------------------
  const windCount = isMobile ? 75 : 180;
  const windGeo = new THREE.PlaneGeometry(0.45, 3.8);
  const windMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xffd28a,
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
      speed: 0.20 + spaceHash2D(i, 4.4) * 0.24,
      lenScale: 0.75 + spaceHash2D(i, 7.2) * 1.45
    });
  }

  // --------------------------------------------------------------------------
  // LAYER 6: LASER-GRADE OCULAR GLARE STREAK ("แสบตาเมื่อมอง")
  // --------------------------------------------------------------------------
  const laserGlareMat = new THREE.SpriteMaterial({
    map: laserGlareTex,
    color: 0xfff8e6,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const laserGlareSprite = new THREE.Sprite(laserGlareMat);
  laserGlareSprite.scale.set(radius * 18.0, radius * 2.6, 1.0);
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

      photosphereMesh.rotation.y = t * 0.042;
      chromosphereMesh.rotation.y = t * 0.055;
      cmeGroup.rotation.y = t * 0.042;

      if (!photoIsTsl) photoMat.opacity = v;
      if (!chromoIsTsl) chromoMat.opacity = v * 0.65;
      if (!coronaIsTsl) coronaMat.opacity = v * (0.45 + g * 0.40);
      if (!cmeMatBundle.isTsl) cmeMatBundle.mat.opacity = v * 0.78;

      if (cameraPos) {
        coronaPlane.lookAt(cameraPos);
      }

      const flarePulse = 0.94 + 0.06 * Math.sin(t * 7.5);
      const glarePow = g * g;
      laserGlareMat.opacity = clamp01(v * (0.28 + glarePow * 0.72) * flarePulse);
      laserGlareSprite.scale.set(
        radius * (11.5 + glarePow * 16.5) * flarePulse,
        radius * (1.55 + glarePow * 1.45) * flarePulse,
        1.0
      );

      windMat.opacity = v * (0.34 + g * 0.36);
      for (let i = 0; i < windCount; i++) {
        const ws = windSeeds[i];
        const frac = (ws.phase + t * ws.speed) % 1.0;
        const dist = radius * (1.12 + frac * 4.4);
        windDir.set(ws.dx, ws.dy, ws.dz);
        windDummy.position.copy(windDir).multiplyScalar(dist);
        windQuat.setFromUnitVectors(windUp, windDir);
        windDummy.quaternion.copy(windQuat);
        const env = Math.sin(frac * Math.PI);
        windDummy.scale.set(0.65 + env * 0.55, ws.lenScale * (0.55 + env * 1.25), 1.0);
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
  const rayleighMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.045, isMobile ? 40 : 64, isMobile ? 28 : 44),
    rayleighBundle.mat
  );
  earthGroup.add(rayleighMesh);

  // Host for ./assets/earth_8k.glb
  const realEarthGlbHost = new THREE.Group();
  earthGroup.add(realEarthGlbHost);

  // 6-Layer Scientifically Structured WebGPU TSL Sun positioned past Earth's curved Rayleigh limb
  const astroSun = buildAstrophysicalTslSun({
    radius: 17.5,
    glowTex,
    laserGlareTex,
    isMobile
  });
  astroSun.sunGroup.position.set(164.0, 128.0, -86.0);
  spaceGroup.add(astroSun.sunGroup);

  // Scorching Golden-White Solar Key/Rim Backlight bathing Space Data Center & TDRS solar arrays
  const sunriseRimLight = new THREE.PointLight(0xffb454, 0.0, 420.0, 1.0);
  sunriseRimLight.position.set(138.0, 136.0, -34.0);
  spaceGroup.add(sunriseRimLight);

  // Distant Lunar Companion (hydrates from ./assets/moon.glb)
  const moonGroup = new THREE.Group();
  moonGroup.position.set(-182.0, 198.0, -148.0);
  moonGroup.scale.setScalar(0.0001);
  spaceGroup.add(moonGroup);

  const realMoonGlbHost = new THREE.Group();
  moonGroup.add(realMoonGlbHost);

  // Grand IMAX Milky Way x Andromeda Galaxy Collision Backdrop
  const galaxyGroup = new THREE.Group();
  galaxyGroup.position.set(-195.0, 235.0, -390.0);
  galaxyGroup.rotation.set(0.32, 0.45, -0.28);
  galaxyGroup.scale.setScalar(0.0001);
  spaceGroup.add(galaxyGroup);

  const realGalaxyGlbHost = new THREE.Group();
  galaxyGroup.add(realGalaxyGlbHost);

  const galaxyNebulaOuterMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.0,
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
    { radius: 266.0, tiltX: 0.42, tiltZ: 0.22, speed: 0.024, phase: 0.4 },
    { radius: 274.0, tiltX: -0.36, tiltZ: 0.48, speed: -0.020, phase: 2.3 },
    { radius: 262.0, tiltX: 0.65, tiltZ: -0.35, speed: 0.028, phase: 4.1 }
  ];
  for (let oi = 0; oi < orbitRingSpecs.length; oi++) {
    const sp = orbitRingSpecs[oi];
    const pivot = new THREE.Group();
    pivot.rotation.set(sp.tiltX, 0.0, sp.tiltZ);
    earthGroup.add(pivot);

    const satNode = new THREE.Group();
    pivot.add(satNode);
    orbitingSats.push({ pivot, satNode, radius: sp.radius, speed: sp.speed, phase: sp.phase });
  }

  // 1. PAT Optical Alignment Green Beacon (532 nm — OGS -> TDRS Gateway)
  const patBeaconStart = ANCHORS.OPT_EMITTER_POS.clone().add(new THREE.Vector3(1.15, 0.0, 0.4));
  const patBeaconEnd = ANCHORS.GATEWAY_SAT_POS.clone().add(new THREE.Vector3(1.4, -1.8, 0.4));
  const patBeaconBeam = createLaserLinkBeam({
    startPos: patBeaconStart,
    endPos: patBeaconEnd,
    coreRadius: 0.08,
    glowRadius: 0.34,
    uTime,
    uPower: uBeaconPow,
    uFireMix: uniform(0.0),
    coreHex: 0xd1fae5,
    glowHex: 0x10b981,
    speedSign: 1.0,
    packetCount: isMobile ? 3 : 6,
    glowTex,
    flareTex
  });
  groundGroup.add(patBeaconBeam.group);

  // 2. Primary 1,550 nm FSO Uplink Laser (OGS Observatory -> NASA TDRS Gateway)
  const uplinkBeam = createLaserLinkBeam({
    startPos: ANCHORS.OPT_EMITTER_POS,
    endPos: ANCHORS.GATEWAY_SAT_POS.clone().add(new THREE.Vector3(0.0, -2.0, 0.0)),
    coreRadius: 0.24,
    glowRadius: 0.96,
    uTime,
    uPower: uUplinkPow,
    uFireMix: uniform(0.0),
    coreHex: 0xf0f9ff,
    glowHex: 0x38bdf8,
    speedSign: 1.0,
    packetCount: isMobile ? 4 : 9,
    glowTex,
    flareTex
  });
  groundGroup.add(uplinkBeam.group);

  // 3. OISL Inter-Satellite Optical Mesh Links (strictly routed to External Optical Ports!)
  const oislPacketCnt = isMobile ? 3 : 6;
  const oislBeams = [
    // TDRS Gateway -> Space Data Center Main Port Turret
    createLaserLinkBeam({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.DATA_CENTER_TURRET,
      coreRadius: 0.16,
      glowRadius: 0.68,
      uTime,
      uPower: uOislPow,
      uFireMix: uniform(0.0),
      coreHex: 0xf0f9ff,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: oislPacketCnt,
      glowTex,
      flareTex
    }),
    // Space Data Center Dorsal Optical Port -> Relay 1 (clear of modules & solar arrays)
    createLaserLinkBeam({
      startPos: ANCHORS.DATA_CENTER_DORSAL_PORT,
      endPos: ANCHORS.RELAY_1_POS,
      coreRadius: 0.12,
      glowRadius: 0.48,
      uTime,
      uPower: uOislPow,
      uFireMix: uniform(0.0),
      coreHex: 0xd1fae5,
      glowHex: 0x2dd4bf,
      speedSign: 1.0,
      packetCount: Math.max(2, oislPacketCnt - 1),
      glowTex,
      flareTex
    }),
    // Space Data Center Aft Optical Port -> Relay 2 (clear of modules & solar arrays)
    createLaserLinkBeam({
      startPos: ANCHORS.DATA_CENTER_AFT_PORT,
      endPos: ANCHORS.RELAY_2_POS,
      coreRadius: 0.12,
      glowRadius: 0.48,
      uTime,
      uPower: uOislPow,
      uFireMix: uniform(0.0),
      coreHex: 0xe0f2fe,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: Math.max(2, oislPacketCnt - 1),
      glowTex,
      flareTex
    }),
    // TDRS Gateway -> Relay 1 Backup Mesh Link
    createLaserLinkBeam({
      startPos: ANCHORS.GATEWAY_SAT_POS,
      endPos: ANCHORS.RELAY_1_POS,
      coreRadius: 0.10,
      glowRadius: 0.40,
      uTime,
      uPower: uOislPow,
      uFireMix: uniform(0.0),
      coreHex: 0xe0f2fe,
      glowHex: 0x38bdf8,
      speedSign: 1.0,
      packetCount: 2,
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
    coreRadius: 0.20,
    glowRadius: 0.78,
    uTime,
    uPower: uReturnPow,
    uFireMix,
    coreHex: 0xf0f9ff,
    glowHex: 0x38bdf8,
    speedSign: 1.0,
    packetCount: isMobile ? 4 : 8,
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

    uTime.value = t || 0.0;
    uFiberPow.value = clamp01(chargeProgress || 0.0) * 0.5;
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
        glareAlign: sunLookAlign,
        cameraPos
      });

      // Blistering warm solar backlight kissing NASA spacecraft solar arrays & metallic hull rims
      sunriseRimLight.intensity = earthVis * (1.2 + sunLookAlign * sunLookAlign * 5.2);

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
      astroSun.update({ t, vis: 0.0, glareAlign: 0.0, cameraPos });
    }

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
