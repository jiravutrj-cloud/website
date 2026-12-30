/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/everestWorld.js (Module 7 of 10 — 100% Complete Full)
 * Build   : BUILD 20:52 (?v=20261230-2235 — Crisp Alpine Daylight Everest
 *           Massif, 1989 Paper Airplane Prologue, 5-Layer Atmosphere & ECO Fast Path)
 * Features: 1. Real Mount Everest Massif (27.9881°N, 86.9250°E) with AWS
 *              Terrarium DEM Elevation + Esri World Satellite Imagery +
 *              High-Precision Procedural Himalayan Fallback & Snow Terraces
 *           2. 1989 Paper Airplane Prologue Origami Glider with Alpine Blizzard
 *           3. Continuous WebGPU TSL Sky Dome (Day -> Stratosphere -> Deep Space
 *              -> 5-Layer Atmospheric Descent -> Sanctuary Night)
 *           4. 5-Layer Atmospheric Phenomena (Thermosphere Aurora Curtains,
 *              Mesosphere Plasma Embers, Stratosphere Ozone Glow, Troposphere
 *              Volumetric Cloud Deck Breach) + 3D Optical Layer Title Plates
 *           5. ECO-Only Fast Path (96x96 Grid, Single-Tap Detail, Trimmed
 *              Particles & ecoOptional Lights; HIGH/ULTRA 100% Full Detail)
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
import { UNIFIED_SUN_DIR } from '../engine/renderer.js';
import {
  ATMOSPHERE_LAYERS,
  GRAZING_BEAM_START,
  GRAZING_BEAM_END,
  evalGrazingDescentPoint
} from '../engine/cameraDirector.js';

// ============================================================================
// 1. AUTHORITATIVE SPATIAL ANCHORS & CONSTANTS
// ============================================================================
const OGS_DOME_POS = new THREE.Vector3(-2.5, 14.42, 121.0);
const STATION_BUILDING_POS = new THREE.Vector3(-14.6, 14.28, 113.8);
const AO_PAT_LAB_POS = new THREE.Vector3(9.4, 13.78, 126.2);
const USER_HUB_POS = new THREE.Vector3(-42.0, 5.42, 166.0);

const GRAZING_START = GRAZING_BEAM_START.clone();
const GRAZING_END = GRAZING_BEAM_END.clone();
const GRAZING_DIR = new THREE.Vector3().subVectors(GRAZING_END, GRAZING_START).normalize();
const GRAZING_BACK = GRAZING_DIR.clone().negate();

const LAYER_TITLE_SPECS = Object.freeze(
  ATMOSPHERE_LAYERS.map((l) => ({
    ...l,
    worldPos: evalGrazingDescentPoint(l.sCenter, new THREE.Vector3())
  }))
);

// WGSL-Safe Descending Smoothstep (strictly enforces edge0 < edge1)
const tslRevSmoothEverest = (lo, hi, x) => float(1.0).sub(smoothstep(lo, hi, x));

// ============================================================================
// 2. DETERMINISTIC MATH & PROCEDURAL NOISE HELPERS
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

function ridgedFbm2D(xIn, yIn, octaves = 4) {
  let x = xIn;
  let y = yIn;
  let val = 0.0;
  let amp = 0.54;
  let weight = 1.0;
  for (let i = 0; i < octaves; i++) {
    let n = 1.0 - Math.abs(noise2D(x, y) * 2.0 - 1.0);
    n = n * n * weight;
    weight = clamp01(n * 1.85);
    val += n * amp;
    const nx = x * 2.02 - y * 0.62 + 5.1;
    const ny = x * 0.62 + y * 2.02 - 3.3;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return val;
}

// ============================================================================
// 3. PROCEDURAL ALPINE DETAIL, CUMULUS & SATELLITE FALLBACK TEXTURES
// ============================================================================
function createAlpineDetailTex(size = 256) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const ridge = ridgedFbm2D(u * 8.0, v * 8.0, 4);
      const grain = fbm2D(u * 18.0 + 2.7, v * 18.0 - 4.1, 3);
      const ao = clamp01(0.35 + ridge * 0.48 + grain * 0.17);
      const idx = (y * size + x) * 4;
      d[idx] = Math.round(clamp01(ridge) * 255);
      d[idx + 1] = Math.round(clamp01(grain) * 255);
      d[idx + 2] = Math.round(ao * 255);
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

function createCumulusNoiseTex(size = 256) {
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    const v = y / size;
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const n1 = fbm2D(u * 7.0, v * 7.0, 4);
      const n2 = fbm2D(u * 15.0 + 3.4, v * 15.0 - 2.1, 3);
      const idx = (y * size + x) * 4;
      d[idx] = Math.round(clamp01(n1) * 255);
      d[idx + 1] = Math.round(clamp01(n2) * 255);
      d[idx + 2] = Math.round(clamp01(n1 * 0.65 + n2 * 0.35) * 255);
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

function createNeutralSatFallbackTex() {
  const cv = document.createElement('canvas');
  cv.width = 16;
  cv.height = 16;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#c8d6e6';
  ctx.fillRect(0, 0, 16, 16);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function loadCorsImage(url, timeoutMs = 4500) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      resolve(val);
    };
    const timer = setTimeout(() => finish(null), timeoutMs);
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        clearTimeout(timer);
        finish(img);
      };
      img.onerror = () => {
        clearTimeout(timer);
        finish(null);
      };
      img.src = url;
    } catch (_) {
      clearTimeout(timer);
      finish(null);
    }
  });
}

// ============================================================================
// 4. REAL MOUNT EVEREST MASSIF (AWS TERRARIUM DEM + ESRI SATELLITE + TSL SNOW)
// ============================================================================
function createEverestMassif({ detailTex, skyUniforms, isMobile = false, isEco = false }) {
  const TERRAIN_SIZE = 640.0;
  const TERRAIN_CENTER_Z = 48.0;
  const gridSeg = isEco ? 96 : isMobile ? 128 : 224;

  const geo = new THREE.PlaneGeometry(TERRAIN_SIZE, TERRAIN_SIZE, gridSeg, gridSeg);
  geo.rotateX(-Math.PI * 0.5);

  const satTex = createNeutralSatFallbackTex();
  const uHazeCol = uniform(new THREE.Color(0xdce8f4));
  const uHazeStrength = uniform(0.66);
  const uSatBlend = uniform(0.0);
  const uTerrainFade = uniform(1.0);
  const uSkyZenith = (skyUniforms && skyUniforms.uZenithCol) || uHazeCol;
  const uSkyHorizon = (skyUniforms && skyUniforms.uHorizonCol) || uHazeCol;
  const uSkyNadir = (skyUniforms && skyUniforms.uNadirCol) || uHazeCol;

  // Deterministic procedural Himalayan relief + sculpted station terraces
  function evalProceduralHeight(wx, wz) {
    const rMain = ridgedFbm2D(wx * 0.0086 + 2.4, wz * 0.0086 - 1.7, 4);
    const rSub = ridgedFbm2D(wx * 0.023 - 4.1, wz * 0.023 + 3.2, 3);
    const rKnife = Math.pow(clamp01(rMain), 1.32);
    const valley = fbm2D(wx * 0.0052 + 1.1, wz * 0.0052 + 2.3, 3);

    // Towering Razor-Sharp Himalayan Amphitheater Peaks framing the Ground Station & 1989 Pass
    const dLeftWall = Math.hypot((wx + 48.0) * 0.88, (wz - 86.0) * 0.92);
    const peakLeftWall = Math.exp(-Math.pow(dLeftWall / 38.0, 2.0)) * (44.0 + rSub * 14.0);

    const dRightWall = Math.hypot((wx - 50.0) * 0.86, (wz - 88.0) * 0.90);
    const peakRightWall = Math.exp(-Math.pow(dRightWall / 40.0, 2.0)) * (46.0 + rSub * 15.0);

    const dEverestWest = Math.hypot((wx + 74.0) * 0.80, (wz - 32.0) * 0.88);
    const peakWest = Math.exp(-Math.pow(dEverestWest / 64.0, 2.0)) * (56.0 + rKnife * 18.0);

    const dEverestEast = Math.hypot((wx - 78.0) * 0.78, (wz - 22.0) * 0.86);
    const peakEast = Math.exp(-Math.pow(dEverestEast / 68.0, 2.0)) * (60.0 + rKnife * 20.0);

    const dNorthMassif = Math.hypot((wx - 6.0) * 0.58, (wz + 74.0) * 0.82);
    const peakNorth = Math.exp(-Math.pow(dNorthMassif / 82.0, 2.0)) * (62.0 + rKnife * 22.0);

    const dPrologueLeft = Math.hypot((wx + 42.0) * 0.90, (wz - 48.0) * 0.90);
    const shoulderLeft = Math.exp(-Math.pow(dPrologueLeft / 34.0, 2.0)) * (38.0 + rSub * 12.0);

    const dPrologueRight = Math.hypot((wx - 44.0) * 0.90, (wz - 52.0) * 0.90);
    const shoulderRight = Math.exp(-Math.pow(dPrologueRight / 36.0, 2.0)) * (40.0 + rSub * 12.0);

    let h =
      -12.0 +
      rKnife * 38.0 +
      rSub * 12.5 +
      (valley - 0.5) * 9.0 +
      peakLeftWall +
      peakRightWall +
      peakWest +
      peakEast +
      peakNorth +
      shoulderLeft +
      shoulderRight;

    // Carve dramatic central Himalayan glacial valley pass along 1989 Paper Airplane flight path
    // so the origami glider soars cleanly between towering rocky peaks on both left & right!
    const passCorridor =
      Math.exp(-Math.pow(wx / 22.0, 2.0)) *
      smoother01((wz + 42.0) / 28.0) *
      (1.0 - smoother01((wz - 96.0) / 22.0));
    h = h * (1.0 - passCorridor * 0.62) + Math.min(h, 24.5) * (passCorridor * 0.62);

    return h;
  }

  function applyMassifElevations(demSampler = null) {
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i);
      const lz = pos.getZ(i);
      const wx = lx;
      const wz = lz + TERRAIN_CENTER_Z;

      let h = evalProceduralHeight(wx, wz);

      if (typeof demSampler === 'function') {
        const u = clamp01(lx / TERRAIN_SIZE + 0.5);
        const v = clamp01(lz / TERRAIN_SIZE + 0.5);
        const demH = demSampler(u, v);
        if (Number.isFinite(demH)) {
          // Preserve sharp Himalayan peak silhouettes while blending authentic Mount Everest DEM relief
          h = h * 0.58 + demH * 0.42;
        }
      }

      // 1. Sculpted Summit Snow Terrace for Ground Station Complex (OGS + Building + Satellite Dish)
      const dxOgs = wx - OGS_DOME_POS.x;
      const dzOgs = wz - OGS_DOME_POS.z;
      const dOgs = Math.hypot(dxOgs, dzOgs);
      const dBld = Math.hypot(wx - STATION_BUILDING_POS.x, wz - STATION_BUILDING_POS.z);
      const dSat = Math.hypot(wx - AO_PAT_LAB_POS.x, wz - AO_PAT_LAB_POS.z);
      const dComplex = Math.min(dOgs, dBld + 1.5, dSat + 2.5);
      const terraceBlend = 1.0 - smoother01((dComplex - 13.5) / 18.0);
      h = h * (1.0 - terraceBlend) + 14.42 * terraceBlend;

      // 2. Lower Alpine Pad for User Hub Dome
      const dHub = Math.hypot(wx - USER_HUB_POS.x, wz - USER_HUB_POS.z);
      const hubBlend = 1.0 - smoother01((dHub - 6.5) / 14.0);
      h = h * (1.0 - hubBlend) + 5.42 * hubBlend;

      // 3. Soft radial dropoff at outer massif perimeter for seamless horizon dissolve
      const rad = Math.hypot(lx, lz);
      const rimDrop = smoother01((rad - 235.0) / 85.0);
      h -= rimDrop * 28.0;

      pos.setY(i, h);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  // Initial procedural geometry ready synchronously at 0ms
  applyMassifElevations(null);

  // TSL Alpine Snow + Exposed Dark Himalayan Granite Cliffs + Satellite Shader
  let mat;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const L = normalize(vec3(UNIFIED_SUN_DIR.x, UNIFIED_SUN_DIR.y, UNIFIED_SUN_DIR.z));

    const dMed = texture(detailTex, pUv.mul(28.0));
    let ridgeTex = dMed.r;
    let grainTex = dMed.g;
    let microAo = dMed.b;
    if (!isEco) {
      const dFine = texture(detailTex, pUv.mul(86.0));
      ridgeTex = ridgeTex.mul(0.58).add(dFine.r.mul(0.42));
      grainTex = grainTex.mul(0.56).add(dFine.g.mul(0.44));
      microAo = microAo.mul(0.60).add(dFine.b.mul(0.40));
    }

    // Crisp Steep-Slope Granite Rock Exposure vs. Alpine Snow Fields (Matches 212616.jpg dramatic peaks!)
    const slopeFlat = clamp(N.y, 0.0, 1.0);
    const ridgeCrest = smoothstep(0.55, 0.92, ridgeTex).mul(0.10);
    const snowMetric = slopeFlat.add(ridgeTex.sub(0.52).mul(0.22)).add(ridgeCrest);
    const snowMask = smoothstep(0.74, 0.90, snowMetric);

    // Rich Dark Himalayan Charcoal-Slate Granite vs. Crisp Bright Glacial Snow
    const darkGranite = mix(vec3(0.06, 0.08, 0.12), vec3(0.22, 0.27, 0.34), ridgeTex);
    const sunlitSnow = mix(vec3(0.84, 0.90, 0.97), vec3(0.98, 0.99, 1.00), grainTex);
    const baseAlbedo = mix(darkGranite, sunlitSnow, snowMask);

    const satRgb = texture(satTex, pUv).rgb;
    const satContrasted = mix(
      baseAlbedo,
      satRgb.mul(float(0.78).add(ridgeTex.mul(0.32))),
      uSatBlend.mul(0.34)
    );
    const albedo = mix(satContrasted, sunlitSnow, snowMask.mul(0.42));

    const ndl = max(float(0.0), dot(N, L));
    const wrapDiff = clamp(dot(N, L).mul(0.60).add(0.40), 0.0, 1.0);

    // High-Altitude Crisp Sunlight + Deep Glacial-Cobalt Shadow Contrast
    const sunCol = vec3(1.16, 1.08, 0.98).mul(ndl.mul(1.04));
    const skyAmb = mix(vec3(0.16, 0.29, 0.50), vec3(0.48, 0.65, 0.86), wrapDiff).mul(
      float(0.32).add(microAo.mul(0.32))
    );

    const V = normalize(cameraPosition.sub(positionWorld));
    let litCol = albedo.mul(sunCol.add(skyAmb));
    if (!isEco) {
      const H = normalize(L.add(V));
      const snowSpec = pow(max(float(0.0001), dot(N, H)), float(42.0)).mul(snowMask).mul(0.32);
      const rockRim = pow(max(float(0.0001), dot(N, H)), float(16.0))
        .mul(float(1.0).sub(snowMask))
        .mul(0.14);
      litCol = litCol
        .add(vec3(1.0, 0.98, 0.95).mul(snowSpec))
        .add(vec3(0.72, 0.82, 0.95).mul(rockRim));
    }

    const rayDir = normalize(positionWorld.sub(cameraPosition));
    const skyUpperT = pow(smoothstep(-0.08, 0.92, rayDir.y), float(0.78));
    const skyLowerT = pow(smoothstep(-0.04, 0.88, rayDir.y.negate()), float(0.85));
    const exactSkyCol = mix(mix(uSkyHorizon, uSkyZenith, skyUpperT), uSkyNadir, skyLowerT);

    // Clear 8,848m Thin-Air Visibility (keeps towering background Everest peaks sharp & dramatic!)
    const camDist = length(cameraPosition.sub(positionWorld));
    const distFog = clamp(smoothstep(115.0, 385.0, camDist).mul(uHazeStrength), 0.0, 0.78);
    const localRad = length(vec2(positionLocal.x, positionLocal.z));
    const edgeDissolve = smoothstep(185.0, 318.0, localRad);
    const totalDissolve = clamp(max(edgeDissolve, float(1.0).sub(uTerrainFade)), 0.0, 1.0);

    litCol = mix(litCol, uHazeCol, distFog);
    litCol = mix(litCol, exactSkyCol, totalDissolve);

    mat = new THREE.MeshBasicNodeMaterial({ fog: false });
    mat.colorNode = clamp(litCol, vec3(0.0), vec3(1.18));
  } catch (_) {
    mat = new THREE.MeshStandardMaterial({
      color: 0xdce8f4,
      roughness: 0.88,
      metalness: 0.04
    });
  }

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0.0, 0.0, TERRAIN_CENTER_Z);
  mesh.frustumCulled = false;
  mesh.receiveShadow = false;
  mesh.castShadow = false;

  // Async hydration: Real Mount Everest (27.9881°N, 86.9250°E -> Z12 X3037 Y1716)
  // AWS Terrarium DEM + Esri World Imagery (fails silently to crisp procedural if offline)
  const readyPromise = (async () => {
    try {
      const z = 12;
      const tx = 3037;
      const ty = 1716;
      const demUrl = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${tx}/${ty}.png`;
      const satUrl = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${ty}/${tx}`;

      const [demImg, satImg] = await Promise.all([
        loadCorsImage(demUrl, 3800),
        loadCorsImage(satUrl, 3800)
      ]);

      if (demImg) {
        const cv = document.createElement('canvas');
        cv.width = 128;
        cv.height = 128;
        const ctx = cv.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(demImg, 0, 0, 128, 128);
        const imgData = ctx.getImageData(0, 0, 128, 128).data;

        let minE = Infinity;
        let maxE = -Infinity;
        const elevGrid = new Float32Array(128 * 128);
        for (let k = 0; k < 128 * 128; k++) {
          const r = imgData[k * 4];
          const g = imgData[k * 4 + 1];
          const b = imgData[k * 4 + 2];
          const meters = r * 256.0 + g + b / 256.0 - 32768.0;
          elevGrid[k] = meters;
          if (meters < minE) minE = meters;
          if (meters > maxE) maxE = meters;
        }
        const span = Math.max(100.0, maxE - minE);
        applyMassifElevations((u, v) => {
          const px = Math.min(127, Math.max(0, Math.round(u * 127)));
          const py = Math.min(127, Math.max(0, Math.round(v * 127)));
          const norm = (elevGrid[py * 128 + px] - minE) / span;
          return -12.0 + norm * 78.0;
        });
      }

      if (satImg) {
        const sCv = document.createElement('canvas');
        const dim = isEco ? 256 : 512;
        sCv.width = dim;
        sCv.height = dim;
        const sCtx = sCv.getContext('2d');
        sCtx.drawImage(satImg, 0, 0, dim, dim);
        satTex.image = sCv;
        satTex.needsUpdate = true;
        uSatBlend.value = 1.0;
      }
    } catch (_) {}
  })();

  return {
    mesh,
    uHazeCol,
    uHazeStrength,
    uTerrainFade,
    readyPromise,
    dispose() {
      geo.dispose();
      mat.dispose();
      satTex.dispose();
    }
  };
}

// ============================================================================
// 5. CONTINUOUS WEBGPU TSL SKY DOME (DAY, GOLDEN 1989, STRATOSPHERE, SPACE)
// ============================================================================
function buildContinuousSkyDome(isEco = false) {
  const uZenithCol = uniform(new THREE.Color(0x6fa8dc));
  const uHorizonCol = uniform(new THREE.Color(0xdce8f4));
  const uNadirCol = uniform(new THREE.Color(0x88a8c8));
  const uSunGlowStr = uniform(0.65);

  const geo = new THREE.SphereGeometry(960.0, isEco ? 24 : 48, isEco ? 16 : 32);
  let mat;
  let isTsl = false;
  try {
    const dir = normalize(positionLocal);
    const y = dir.y;
    const upperT = pow(smoothstep(-0.08, 0.92, y), float(0.78));
    const lowerT = pow(smoothstep(-0.04, 0.88, y.negate()), float(0.85));

    const skyUpper = mix(uHorizonCol, uZenithCol, upperT);
    const skyFull = mix(skyUpper, uNadirCol, lowerT);

    const sunVec = normalize(vec3(UNIFIED_SUN_DIR.x, UNIFIED_SUN_DIR.y, UNIFIED_SUN_DIR.z));
    const sunDot = max(float(0.0), dot(dir, sunVec));
    const sunHalo = pow(sunDot, float(18.0))
      .mul(0.28)
      .add(pow(sunDot, float(180.0)).mul(0.55));
    const finalCol = skyFull.add(vec3(1.0, 0.94, 0.84).mul(sunHalo).mul(uSunGlowStr));

    mat = new THREE.MeshBasicNodeMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    mat.colorNode = clamp(finalCol, vec3(0.0), vec3(1.2));
    isTsl = true;
  } catch (_) {
    mat = new THREE.MeshBasicMaterial({
      color: 0x6fa8dc,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
  }

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -2;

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
// 6. 1989 ORIGAMI PAPER AIRPLANE PROLOGUE RIG
// ============================================================================
function buildOrigamiPaperAirplane(glowTex) {
  const group = new THREE.Group();
  group.visible = false;

  // Classic crisp 4-panel hand-folded origami dart glider (+Z points forward)
  const positions = new Float32Array([
    // Left outer wing
    0.0, 0.02,  1.25,   -0.92, 0.14, -0.78,   -0.14, 0.02, -0.68,
    // Right outer wing
    0.0, 0.02,  1.25,    0.14, 0.02, -0.68,    0.92, 0.14, -0.78,
    // Left inner keel fold
    0.0, 0.02,  1.25,   -0.14, 0.02, -0.68,    0.0, -0.26, -0.58,
    // Right inner keel fold
    0.0, 0.02,  1.25,    0.0, -0.26, -0.58,    0.14, 0.02, -0.68
  ]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.computeVertexNormals();

  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: 0x1e3a5f,
    emissiveIntensity: 0.08,
    roughness: 0.52,
    metalness: 0.04,
    side: THREE.DoubleSide
  });
  const gliderMesh = new THREE.Mesh(geo, paperMat);
  group.add(gliderMesh);

  // Crisp architectural crease lines so the origami silhouette pops cleanly over snow & sky
  const edgeGeo = new THREE.EdgesGeometry(geo, 8);
  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x475569,
    transparent: true,
    opacity: 0.62
  });
  const edges = new THREE.LineSegments(edgeGeo, edgeMat);
  group.add(edges);

  // Delicate backlit wingtip air-stream shimmer
  const trailSprites = [-1, 1].map((side) => {
    const sMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xfff3d6,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(sMat);
    sp.position.set(side * 0.88, 0.12, -0.82);
    sp.scale.set(0.45, 0.45, 1.0);
    group.add(sp);
    return { sp, mat: sMat };
  });

  const lookDummy = new THREE.Object3D();

  return {
    group,
    paperMat,
    lookDummy,
    trailSprites,
    dispose() {
      geo.dispose();
      paperMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      for (let i = 0; i < trailSprites.length; i++) {
        trailSprites[i].mat.dispose();
      }
    }
  };
}

// ============================================================================
// 7. ALPINE SNOW & BLIZZARD PARTICLE SYSTEM (1989 PROLOGUE & TROPOSPHERE)
// ============================================================================
function buildSnowAndBlizzardSystem({ glowTex, isMobile = false, isEco = false }) {
  const group = new THREE.Group();
  group.visible = false;

  const count = isEco ? 48 : isMobile ? 96 : 180;
  const geo = new THREE.PlaneGeometry(0.18, 0.18);
  const mat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xf4f9ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const inst = new THREE.InstancedMesh(geo, mat, count);
  inst.frustumCulled = false;
  group.add(inst);

  const seeds = [];
  for (let i = 0; i < count; i++) {
    seeds.push({
      ox: (hash2D(i, 1.3) - 0.5) * 34.0,
      oy: (hash2D(i, 2.9) - 0.5) * 20.0,
      oz: (hash2D(i, 4.7) - 0.5) * 34.0,
      spd: 2.2 + hash2D(i, 6.1) * 4.2,
      sc: 0.45 + hash2D(i, 8.3) * 1.15
    });
  }

  const dummy = new THREE.Object3D();

  return {
    group,
    update({ t = 0.0, intensity = 0.0, centerPos = null }) {
      const inten = clamp01(intensity);
      group.visible = inten > 0.015;
      if (!group.visible || !centerPos) return;

      mat.opacity = inten * 0.52;
      mat.color.setHex(0xf0f8ff);

      for (let i = 0; i < count; i++) {
        const s = seeds[i];
        const x = centerPos.x + ((((s.ox + t * s.spd * 1.6) % 34.0) + 51.0) % 34.0) - 17.0;
        const y = centerPos.y + ((((s.oy - t * s.spd * 0.9) % 20.0) + 30.0) % 20.0) - 10.0;
        const z = centerPos.z + ((((s.oz + t * s.spd * 1.1) % 34.0) + 51.0) % 34.0) - 17.0;
        dummy.position.set(x, y, z);
        dummy.lookAt(centerPos);
        dummy.scale.setScalar(s.sc * (0.65 + inten * 0.55));
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      }
      inst.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      geo.dispose();
      mat.dispose();
    }
  };
}

// ============================================================================
// 8. 5-LAYER ATMOSPHERIC PHENOMENA (AURORA, MESOSPHERE EMBERS, OZONE, CLOUDS)
// ============================================================================
function buildAtmosphericPhenomena({ glowTex, cumulusTex, isMobile = false, isEco = false }) {
  const group = new THREE.Group();
  group.visible = false;

  // 8A. Layer 2: Thermosphere Shimmering Emerald-Cyan Aurora Borealis Curtains
  const uAuroraTime = uniform(0.0);
  const uAuroraVis = uniform(0.0);
  const auroraCurtains = [];
  const curtainCount = isEco ? 1 : 2;
  const thermoCenter = evalGrazingDescentPoint(ATMOSPHERE_LAYERS[1].sCenter);

  for (let i = 0; i < curtainCount; i++) {
    let aMat;
    let isTsl = false;
    try {
      const pUv = uv();
      const waveA = sin(pUv.x.mul(14.0).add(uAuroraTime.mul(1.25)).add(float(i * 2.1)))
        .mul(0.5)
        .add(0.5);
      const waveB = cos(pUv.x.mul(26.0).sub(uAuroraTime.mul(1.85)))
        .mul(0.5)
        .add(0.5);
      const vertFade = smoothstep(0.0, 0.34, pUv.y).mul(tslRevSmoothEverest(0.58, 1.0, pUv.y));
      const sideFade = smoothstep(0.0, 0.16, pUv.x).mul(tslRevSmoothEverest(0.84, 1.0, pUv.x));
      const ribbon = pow(max(float(0.0001), waveA.mul(0.65).add(waveB.mul(0.35))), float(1.8));
      const aCol = mix(vec3(0.08, 0.95, 0.68), vec3(0.24, 0.72, 1.24), pUv.y);

      aMat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        fog: false
      });
      aMat.colorNode = aCol.mul(float(0.85).add(ribbon.mul(0.75)));
      aMat.opacityNode = clamp(ribbon.mul(vertFade).mul(sideFade).mul(uAuroraVis).mul(0.62), 0.0, 0.68);
      isTsl = true;
    } catch (_) {
      aMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    }

    const aGeo = new THREE.PlaneGeometry(88.0, 26.0, 16, 4);
    const aMesh = new THREE.Mesh(aGeo, aMat);
    aMesh.position.set(
      thermoCenter.x + (i === 0 ? -18.0 : 20.0),
      thermoCenter.y + 6.0,
      thermoCenter.z - 6.0 + i * 10.0
    );
    aMesh.rotation.y = i === 0 ? 0.36 : -0.34;
    aMesh.renderOrder = 3;
    group.add(aMesh);
    auroraCurtains.push({ mesh: aMesh, geo: aGeo, mat: aMat, isTsl });
  }

  // 8B. Layer 3: Mesosphere Incandescent Meteoric Plasma Embers
  const emberCount = isEco ? 16 : isMobile ? 28 : 48;
  const emberGeo = new THREE.PlaneGeometry(0.28, 1.85);
  const emberMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xffa64d,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const emberInst = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
  emberInst.frustumCulled = false;
  group.add(emberInst);

  const emberSeeds = [];
  for (let i = 0; i < emberCount; i++) {
    emberSeeds.push({
      ang: hash2D(i, 1.7) * Math.PI * 2.0,
      rad: 3.0 + hash2D(i, 3.3) * 14.0,
      zOff: (hash2D(i, 5.1) - 0.5) * 44.0,
      spd: 12.0 + hash2D(i, 7.9) * 18.0
    });
  }
  const emberDummy = new THREE.Object3D();
  const emberQuat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    GRAZING_BACK
  );

  // 8C. Layer 4: Stratosphere Soft Atmospheric Ozone Haze (NO hard 2D torus ring!)
  const stratoCenter = evalGrazingDescentPoint(ATMOSPHERE_LAYERS[3].sCenter);
  const ozoneGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const ozoneGlow = new THREE.Sprite(ozoneGlowMat);
  ozoneGlow.position.copy(stratoCenter);
  ozoneGlow.scale.set(42.0, 22.0, 1.0);
  ozoneGlow.renderOrder = 2;
  group.add(ozoneGlow);

  void cumulusTex;

  return {
    group,
    update({ t = 0.0, thermoAurora = 0.0, mesospherePlasma = 0.0, stratoOzone = 0.0, dronePos = null }) {
      const th = clamp01(thermoAurora);
      const mp = clamp01(mesospherePlasma);
      const oz = clamp01(stratoOzone);
      const anyVis = th > 0.01 || mp > 0.01 || oz > 0.01;
      group.visible = anyVis;
      if (!anyVis) return;

      uAuroraTime.value = t;
      uAuroraVis.value = th;
      for (let i = 0; i < auroraCurtains.length; i++) {
        auroraCurtains[i].mesh.visible = th > 0.01;
        if (!auroraCurtains[i].isTsl) auroraCurtains[i].mat.opacity = th * 0.28;
      }

      emberInst.visible = mp > 0.01 && Boolean(dronePos);
      if (emberInst.visible) {
        emberMat.opacity = mp * 0.85;
        for (let i = 0; i < emberCount; i++) {
          const s = emberSeeds[i];
          const slip = ((((s.zOff + t * s.spd) % 44.0) + 66.0) % 44.0) - 22.0;
          emberDummy.position
            .copy(dronePos)
            .addScaledVector(GRAZING_BACK, slip)
            .add(
              new THREE.Vector3(
                Math.cos(s.ang + t * 0.4) * s.rad,
                Math.sin(s.ang + t * 0.4) * s.rad * 0.72,
                0.0
              )
            );
          emberDummy.quaternion.copy(emberQuat);
          emberDummy.scale.set(1.0, 0.75 + mp * 0.95, 1.0);
          emberDummy.updateMatrix();
          emberInst.setMatrixAt(i, emberDummy.matrix);
        }
        emberInst.instanceMatrix.needsUpdate = true;
      }

      ozoneGlow.visible = oz > 0.01;
      ozoneGlowMat.opacity = oz * 0.20;
    },
    dispose() {
      for (let i = 0; i < auroraCurtains.length; i++) {
        auroraCurtains[i].geo.dispose();
        auroraCurtains[i].mat.dispose();
      }
      emberGeo.dispose();
      emberMat.dispose();
      ozoneGlowMat.dispose();
    }
  };
}

// ============================================================================
// 9. LAYER 5 TROPOSPHERE VOLUMETRIC CLOUD-BREACH DECK
// ============================================================================
function buildTroposphereCloudDeck({ cumulusTex, isEco = false }) {
  const group = new THREE.Group();
  group.visible = false;

  const uTime = uniform(0.0);
  const uBreach = uniform(0.0);
  const uVis = uniform(0.0);

  const tropoCenter = evalGrazingDescentPoint(ATMOSPHERE_LAYERS[4].sCenter);
  const deckCount = isEco ? 1 : 2;
  const decks = [];

  for (let i = 0; i < deckCount; i++) {
    let mat;
    let isTsl = false;
    try {
      const pUv = uv();
      const centered = pUv.sub(vec2(0.5, 0.5));
      const rDist = length(centered);
      const n1 = texture(cumulusTex, pUv.mul(3.2).add(vec2(uTime.mul(0.012), float(i * 1.9)))).r;
      const n2 = texture(cumulusTex, pUv.mul(6.4).sub(vec2(uTime.mul(0.016), float(i * 1.1)))).g;
      const dens = clamp(n1.mul(0.62).add(n2.mul(0.38)), 0.0, 1.0);

      const holeRad = float(0.035).add(uBreach.mul(0.16));
      const holeMask = smoothstep(holeRad, holeRad.add(0.10), rDist);
      const outerMask = tslRevSmoothEverest(0.30, 0.49, rDist);

      const cloudCol = mix(vec3(0.14, 0.28, 0.52), vec3(0.84, 0.93, 1.0), dens);
      const rimGlow = vec3(0.35, 0.85, 1.38)
        .mul(exp(max(float(0.0), rDist.sub(holeRad)).mul(-14.0)))
        .mul(uBreach);

      mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        fog: false
      });
      mat.colorNode = clamp(cloudCol.add(rimGlow), vec3(0.0), vec3(1.25));
      mat.opacityNode = clamp(
        smoothstep(0.18, 0.78, dens).mul(holeMask).mul(outerMask).mul(uVis).mul(0.76),
        0.0,
        0.82
      );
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

    const geo = new THREE.PlaneGeometry(110.0, 110.0);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(tropoCenter).addScaledVector(GRAZING_DIR, (i - 0.5) * 9.0);
    mesh.lookAt(GRAZING_START);
    mesh.renderOrder = 3;
    group.add(mesh);
    decks.push({ mesh, geo, mat, isTsl });
  }

  return {
    group,
    update({ t = 0.0, tropoCloud = 0.0, tropoCloudBreach = 0.0 }) {
      const vis = clamp01(tropoCloud);
      group.visible = vis > 0.01;
      if (!group.visible) return;
      uTime.value = t;
      uVis.value = vis;
      uBreach.value = clamp01(tropoCloudBreach);
      for (let i = 0; i < decks.length; i++) {
        if (!decks[i].isTsl) decks[i].mat.opacity = vis * 0.34;
      }
    },
    dispose() {
      for (let i = 0; i < decks.length; i++) {
        decks[i].geo.dispose();
        decks[i].mat.dispose();
      }
    }
  };
}

// ============================================================================
// 10. 3D OPTICAL GLASS LAYER TITLE PLATES ALONG THE 5 ATMOSPHERIC LAYERS
// ============================================================================
function createLayerTitleTexture(titleStr, subStr) {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 1024, 256);

  // Subtle dark optical backing vignette so white typography stays 100% legible over snow or clouds
  const backGrad = ctx.createRadialGradient(512, 128, 24, 512, 128, 460);
  backGrad.addColorStop(0.0, 'rgba(4, 12, 28, 0.42)');
  backGrad.addColorStop(0.65, 'rgba(4, 12, 28, 0.16)');
  backGrad.addColorStop(1.0, 'rgba(4, 12, 28, 0.00)');
  ctx.fillStyle = backGrad;
  ctx.fillRect(0, 0, 1024, 256);

  // Hairline cyan optical accent divider
  const lineGrad = ctx.createLinearGradient(190, 0, 834, 0);
  lineGrad.addColorStop(0.0, 'rgba(125, 211, 252, 0.0)');
  lineGrad.addColorStop(0.5, 'rgba(186, 230, 253, 0.85)');
  lineGrad.addColorStop(1.0, 'rgba(125, 211, 252, 0.0)');
  ctx.fillStyle = lineGrad;
  ctx.fillRect(190, 166, 644, 2);

  // Main Display Title
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.65)';
  ctx.shadowBlur = 22;
  ctx.fillStyle = '#ffffff';
  ctx.font = '700 74px Montserrat, Inter, sans-serif';
  ctx.fillText(String(titleStr || ''), 512, 108);

  // Subtitle Telemetry Line
  ctx.shadowBlur = 10;
  ctx.fillStyle = 'rgba(224, 242, 254, 0.92)';
  ctx.font = '600 22px "JetBrains Mono", monospace';
  ctx.fillText(String(subStr || ''), 512, 200);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function buildAtmosphericLayerTitles() {
  const group = new THREE.Group();
  group.visible = false;

  const plates = LAYER_TITLE_SPECS.map((spec) => {
    const tex = createLayerTitleTexture(spec.title, spec.sub);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false
    });
    const geo = new THREE.PlaneGeometry(18.0, 4.5);
    const mesh = new THREE.Mesh(geo, mat);
    // Offset slightly above the grazing laser line so the comet slices cleanly beneath the title!
    mesh.position.copy(spec.worldPos).add(new THREE.Vector3(0.0, 3.35, 0.0));
    mesh.lookAt(GRAZING_START);
    mesh.renderOrder = 6;
    group.add(mesh);
    return { spec, mesh, geo, mat, tex };
  });

  return {
    group,
    update(p, responsiveScale = 1.0) {
      const pC = clamp01(p);
      group.visible = pC < 0.72;
      if (!group.visible) return;

      for (let i = 0; i < plates.length; i++) {
        const pl = plates[i];
        const s = pl.spec;
        const fadeIn = smoother01((pC - (s.pStart - 0.04)) / 0.055);
        const fadeOut = 1.0 - smoother01((pC - (s.pEnd - 0.02)) / 0.055);
        const op = clamp01(fadeIn * fadeOut);
        pl.mesh.visible = op > 0.01;
        if (pl.mesh.visible) {
          pl.mat.opacity = op * 0.96;
          pl.mesh.scale.setScalar(responsiveScale * (0.94 + op * 0.06));
        }
      }
    },
    dispose() {
      for (let i = 0; i < plates.length; i++) {
        plates[i].geo.dispose();
        plates[i].mat.dispose();
        plates[i].tex.dispose();
      }
    }
  };
}

// ============================================================================
// 11. CONTINUOUS 29.25° GRAZING DOWNLINK LASER BEAM (DATA CENTER -> DIAMOND)
// ============================================================================
function buildGrazingDownlinkLaser({ scene, isEco = false }) {
  const dirVec = new THREE.Vector3().subVectors(GRAZING_END, GRAZING_START);
  const totalLen = Math.max(1.0, dirVec.length());
  const midPt = new THREE.Vector3().addVectors(GRAZING_START, GRAZING_END).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dirVec.clone().normalize()
  );

  const group = new THREE.Group();
  group.visible = false;

  const uTime = uniform(0.0);
  const uPower = uniform(0.0);
  const uPlasmaMix = uniform(0.0);
  const uAuroraMix = uniform(0.0);

  let coreMat;
  let isTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fres = pow(max(float(0.0001), ndv), float(3.2));
    const pulse = sin(pUv.y.mul(84.0).add(uTime.mul(36.0))).mul(0.14).add(0.86);

    const colBase = mix(vec3(0.45, 0.88, 1.55), vec3(0.28, 1.32, 0.96), uAuroraMix);
    const colHot = mix(colBase, vec3(1.52, 0.82, 0.36), uPlasmaMix);
    const col = mix(colHot, vec3(1.85, 1.95, 2.10), fres);

    coreMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    coreMat.colorNode = col.mul(pulse);
    coreMat.opacityNode = clamp(fres.mul(0.78).mul(uPower), 0.0, 0.88);
    isTsl = true;
  } catch (_) {
    coreMat = new THREE.MeshBasicMaterial({
      color: 0xbae6fd,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
  }

  const coreGeo = new THREE.CylinderGeometry(0.14, 0.14, totalLen, isEco ? 8 : 12, 1, true);
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  coreMesh.position.copy(midPt);
  coreMesh.quaternion.copy(quat);
  coreMesh.renderOrder = 4;
  coreMesh.frustumCulled = false;
  group.add(coreMesh);

  // Permanent scene-mounted beam light gated OFF in ECO mode
  const beamLight = new THREE.PointLight(0x7dd3fc, 0.0, 32.0, 1.6);
  beamLight.position.copy(GRAZING_END);
  beamLight.userData.ecoOptional = true;
  beamLight.visible = !isEco;
  scene.add(beamLight);

  return {
    group,
    update(t, power = 0.0, auroraMix = 0.0, plasmaMix = 0.0, lightAnchorPos = null) {
      const p = clamp01(power);
      group.visible = p > 0.01;
      if (!group.visible) {
        beamLight.intensity = 0.0;
        return;
      }
      uTime.value = t;
      uPower.value = p;
      uAuroraMix.value = clamp01(auroraMix);
      uPlasmaMix.value = clamp01(plasmaMix);
      if (!isTsl) coreMat.opacity = p * 0.55;

      if (beamLight.visible) {
        if (lightAnchorPos) beamLight.position.copy(lightAnchorPos);
        beamLight.intensity = p * 2.2;
      }
    },
    dispose() {
      coreGeo.dispose();
      coreMat.dispose();
      scene.remove(beamLight);
    }
  };
}

// ============================================================================
// 12. MAIN EVEREST & 5-LAYER ATMOSPHERE WORLD FACTORY
// ============================================================================
export function createEverestWorld({ scene, glowTex, state }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;
  const isEco = Boolean(state && state.qualityTier === 'eco');

  let responsiveScale = 1.0;

  const detailTex = createAlpineDetailTex(isEco ? 128 : 256);
  const cumulusTex = createCumulusNoiseTex(isEco ? 192 : isMobile ? 256 : 384);

  // 1. Continuous WebGPU TSL Sky Dome (always tracks camera position)
  const skyDome = buildContinuousSkyDome(isEco);
  scene.add(skyDome.mesh);

  // 2. Mount Everest Terrain Group + Soft Alpine Valley Cloud Blanket
  const terrainGroup = new THREE.Group();
  terrainGroup.visible = true;
  scene.add(terrainGroup);

  const everestMassif = createEverestMassif({
    detailTex,
    skyUniforms: skyDome,
    isMobile,
    isEco
  });
  terrainGroup.add(everestMassif.mesh);

  const uValleyTime = uniform(0.0);
  const uValleyOp = uniform(0.42);
  let valleyCloudMat;
  let valleyIsTsl = false;
  try {
    const pUv = uv();
    const centered = pUv.sub(vec2(0.5, 0.5));
    const rDist = length(centered);
    const cA = texture(cumulusTex, pUv.mul(4.5).add(vec2(uValleyTime.mul(0.006), float(0.4))));
    const densRaw = isEco
      ? cA.r
      : cA.r.mul(0.62).add(
          texture(cumulusTex, pUv.mul(9.2).sub(vec2(uValleyTime.mul(0.009), float(1.7)))).g.mul(
            0.38
          )
        );
    const dens = smoothstep(0.24, 0.80, densRaw);
    const edgeFade = tslRevSmoothEverest(0.26, 0.49, rDist);
    valleyCloudMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      fog: false
    });
    valleyCloudMat.colorNode = mix(vec3(0.72, 0.82, 0.92), vec3(0.95, 0.98, 1.0), dens);
    valleyCloudMat.opacityNode = clamp(dens.mul(edgeFade).mul(uValleyOp), 0.0, 0.62);
    valleyIsTsl = true;
  } catch (_) {
    valleyCloudMat = new THREE.MeshBasicMaterial({
      color: 0xe6f0fa,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    });
  }
  const valleyCloudGeo = new THREE.PlaneGeometry(580.0, 580.0);
  valleyCloudGeo.rotateX(-Math.PI * 0.5);
  const valleyCloudMesh = new THREE.Mesh(valleyCloudGeo, valleyCloudMat);
  valleyCloudMesh.position.set(0.0, 1.2, 48.0);
  valleyCloudMesh.renderOrder = 2;
  terrainGroup.add(valleyCloudMesh);

  // 3. 1989 Origami Paper Airplane + Snow Blizzard Particles
  const paperAirplane = buildOrigamiPaperAirplane(glowTex);
  scene.add(paperAirplane.group);

  const snowBlizzard = buildSnowAndBlizzardSystem({ glowTex, isMobile, isEco });
  scene.add(snowBlizzard.group);

  // 4. 5-Layer Atmospheric Descent Systems (Phenomena, Clouds, Layer Titles, Downlink Laser)
  const atmoPhenomena = buildAtmosphericPhenomena({ glowTex, cumulusTex, isMobile, isEco });
  scene.add(atmoPhenomena.group);

  const tropoCloudDeck = buildTroposphereCloudDeck({ cumulusTex, isEco });
  scene.add(tropoCloudDeck.group);

  const layerTitles = buildAtmosphericLayerTitles();
  scene.add(layerTitles.group);

  const downlinkLaserBeam = buildGrazingDownlinkLaser({ scene, isEco });
  scene.add(downlinkLaserBeam.group);

  // Pre-allocated Sky & Atmosphere Color Palettes (Zero Per-Frame GC)
  const tmpZen = new THREE.Color();
  const tmpHor = new THREE.Color();
  const tmpNad = new THREE.Color();

  // Authentic High-Altitude 8,848m Himalayan Thin-Air Cobalt Sky (zero milky whiteout!)
  const cZenDay = new THREE.Color(0x2864ad);
  const cHorDay = new THREE.Color(0xc4dcf4);
  const cNadDay = new THREE.Color(0x5d82ab);

  const cZenStratoAsc = new THREE.Color(0x164482);
  const cHorStratoAsc = new THREE.Color(0x4c82b8);
  const cNadStratoAsc = new THREE.Color(0x10284c);

  const cZenSpace = new THREE.Color(0x020612);
  const cHorSpace = new THREE.Color(0x061329);
  const cNadSpace = new THREE.Color(0x020612);

  const cZenAurora = new THREE.Color(0x052836);
  const cHorAurora = new THREE.Color(0x0e4d5e);

  const cZenPlasma = new THREE.Color(0x261214);
  const cHorPlasma = new THREE.Color(0x6e321a);

  const cZenOzone = new THREE.Color(0x0c2c5c);
  const cHorOzone = new THREE.Color(0x2b6cb0);

  const cZenSanctuary = new THREE.Color(0x030816);
  const cHorSanctuary = new THREE.Color(0x081730);

  function syncSkyPosition(cameraPos) {
    if (cameraPos) {
      skyDome.mesh.position.copy(cameraPos);
    }
  }

  function syncResponsiveScale(aspect) {
    const a = Number(aspect) || 1.6;
    responsiveScale = a < 0.95 ? Math.max(0.68, Math.min(1.0, a * 1.15)) : 1.0;
  }

  // --------------------------------------------------------------------------
  // LIFECYCLE 1: PEARL GATE IDLE & 2027 ORBITAL TAKEOFF ASCENT
  // --------------------------------------------------------------------------
  function updateOrbitalReveal({ t = 0.0, cameraPos = null, reveal01 = 1.0 } = {}) {
    syncSkyPosition(cameraPos);

    const rev = clamp01(reveal01);
    const camY = cameraPos ? cameraPos.y : 22.0;

    paperAirplane.group.visible = false;
    layerTitles.group.visible = false;
    atmoPhenomena.group.visible = false;
    tropoCloudDeck.group.visible = false;
    downlinkLaserBeam.update(t, 0.0, 0.0, 0.0, cameraPos);
    snowBlizzard.update({ t, intensity: 0.0, centerPos: cameraPos });

    terrainGroup.visible = rev > 0.01 && camY < 132.0;

    const stratoT = smoother01((camY - 26.0) / 44.0);
    const altSpace = smoother01((camY - 46.0) / 76.0);
    const sunFade = smoother01((camY - 42.0) / 68.0);

    tmpZen.copy(cZenDay).lerp(cZenStratoAsc, stratoT).lerp(cZenSpace, altSpace);
    tmpHor.copy(cHorDay).lerp(cHorStratoAsc, stratoT).lerp(cHorSpace, altSpace);
    tmpNad.copy(cNadDay).lerp(cNadStratoAsc, stratoT).lerp(cNadSpace, altSpace);

    skyDome.uZenithCol.value.copy(tmpZen);
    skyDome.uHorizonCol.value.copy(tmpHor);
    skyDome.uNadirCol.value.copy(tmpNad);
    skyDome.uSunGlowStr.value = 0.65 * (1.0 - sunFade);
    if (!skyDome.isTsl) skyDome.mat.color.copy(tmpZen);

    uValleyTime.value = t;
    uValleyOp.value = 0.34 * rev * (1.0 - altSpace);
    if (!valleyIsTsl) valleyCloudMat.opacity = uValleyOp.value * 0.45;
    if (everestMassif.uTerrainFade) everestMassif.uTerrainFade.value = rev;
    if (everestMassif.uHazeCol) everestMassif.uHazeCol.value.copy(tmpHor);
    if (everestMassif.uHazeStrength) everestMassif.uHazeStrength.value = 0.42;
  }

  // --------------------------------------------------------------------------
  // LIFECYCLE 2: 1989 ORIGAMI PAPER AIRPLANE PROLOGUE (CRISP ALPINE DAYLIGHT)
  // --------------------------------------------------------------------------
  function updatePaperPrologue({
    dt = 0.016,
    t = 0.0,
    prologueData = null,
    cameraPos = null
  } = {}) {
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
    uValleyOp.value = 0.36;
    if (!valleyIsTsl) valleyCloudMat.opacity = uValleyOp.value * 0.45;
    if (everestMassif.uTerrainFade) everestMassif.uTerrainFade.value = 1.0;
    if (everestMassif.uHazeCol) everestMassif.uHazeCol.value.copy(cHorDay);
    if (everestMassif.uHazeStrength) everestMassif.uHazeStrength.value = 0.44;

    if (prologueData && prologueData.paperPos && prologueData.paperLook) {
      paperAirplane.group.visible = true;
      paperAirplane.group.scale.setScalar(1.0);
      paperAirplane.group.position.copy(prologueData.paperPos);
      paperAirplane.paperMat.emissive.setHex(0xcbe4f8);
      paperAirplane.paperMat.emissiveIntensity = 0.16;

      paperAirplane.lookDummy.position.copy(prologueData.paperPos);
      paperAirplane.lookDummy.lookAt(prologueData.paperLook);
      paperAirplane.lookDummy.rotateZ(prologueData.paperRoll || 0.0);
      paperAirplane.lookDummy.rotateX(prologueData.paperPitch || 0.0);
      paperAirplane.group.quaternion.copy(paperAirplane.lookDummy.quaternion);

      const trailOp = 0.18 + (prologueData.blizzardIntensity || 0.0) * 0.14;
      for (let i = 0; i < paperAirplane.trailSprites.length; i++) {
        paperAirplane.trailSprites[i].mat.opacity = trailOp;
      }
    } else {
      paperAirplane.group.visible = false;
    }

    snowBlizzard.update({
      t,
      intensity: (prologueData && prologueData.blizzardIntensity) || 0.18,
      centerPos: cameraPos
    });
  }

  // --------------------------------------------------------------------------
  // LIFECYCLE 3: 5-LAYER ATMOSPHERIC DESCENT -> DIAMOND HEART SANCTUARY
  // --------------------------------------------------------------------------
  function updateCinema({
    t = 0.0,
    p = 0.0,
    cameraPos = null,
    dronePos = null,
    auroraEnv = 0.0,
    darkFactor = 0.0,
    thermoAurora = 0.0,
    mesospherePlasma = 0.0,
    stratoOzone = 0.0,
    tropoCloud = 0.0,
    tropoCloudBreach = 0.0,
    tropoCloudShock = 0.0
  } = {}) {
    void tropoCloudShock;
    syncSkyPosition(cameraPos);

    const pC = clamp01(p);
    const dk = clamp01(darkFactor);
    const thEnv = clamp01(thermoAurora);
    const mpEnv = clamp01(mesospherePlasma);
    const stEnv = clamp01(stratoOzone);
    const trEnv = clamp01(tropoCloud);

    paperAirplane.group.visible = false;

    // Smooth Soft Fade for Everest terrain during lower Stratosphere / Troposphere
    // (eliminates 1-frame terrain pop-in at p=0.44 and pop-out at p=0.72!)
    const cinemaTerrainVis =
      smoother01((pC - 0.44) / 0.06) * (1.0 - smoother01((pC - 0.67) / 0.05));
    terrainGroup.visible = cinemaTerrainVis > 0.01;

    tmpZen
      .copy(cZenSpace)
      .lerp(cZenAurora, thEnv * 0.72)
      .lerp(cZenPlasma, mpEnv * 0.75)
      .lerp(cZenOzone, stEnv * 0.85)
      .lerp(cZenSanctuary, dk);
    tmpHor
      .copy(cHorSpace)
      .lerp(cHorAurora, thEnv * 0.76)
      .lerp(cHorPlasma, mpEnv * 0.72)
      .lerp(cHorOzone, stEnv * 0.88)
      .lerp(cHorSanctuary, dk);
    tmpNad.copy(cNadSpace).lerp(cZenSanctuary, dk);

    skyDome.uZenithCol.value.copy(tmpZen);
    skyDome.uHorizonCol.value.copy(tmpHor);
    skyDome.uNadirCol.value.copy(tmpNad);
    skyDome.uSunGlowStr.value = clamp01(stEnv * 0.45 + trEnv * 0.25) * (1.0 - dk);
    if (!skyDome.isTsl) skyDome.mat.color.copy(tmpZen);

    uValleyTime.value = t;
    uValleyOp.value = trEnv * 0.20 * cinemaTerrainVis;
    if (!valleyIsTsl) valleyCloudMat.opacity = uValleyOp.value * 0.45;
    if (everestMassif.uTerrainFade) everestMassif.uTerrainFade.value = cinemaTerrainVis;
    if (everestMassif.uHazeCol) everestMassif.uHazeCol.value.copy(tmpHor);
    if (everestMassif.uHazeStrength) everestMassif.uHazeStrength.value = 0.74;

    atmoPhenomena.update({
      t,
      thermoAurora: thEnv,
      mesospherePlasma: mpEnv,
      stratoOzone: stEnv,
      dronePos
    });

    tropoCloudDeck.update({
      t,
      tropoCloud: trEnv,
      tropoCloudBreach
    });

    layerTitles.update(pC, responsiveScale);

    const beamPower = 1.0 - smoother01((pC - 0.69) / 0.05);
    downlinkLaserBeam.update(t, beamPower, Math.max(thEnv, auroraEnv), mpEnv, dronePos);

    snowBlizzard.update({
      t,
      intensity: trEnv * 0.52 * (1.0 - dk),
      centerPos: cameraPos
    });
  }

  function dispose() {
    try {
      scene.remove(skyDome.mesh);
      scene.remove(terrainGroup);
      scene.remove(paperAirplane.group);
      scene.remove(snowBlizzard.group);
      scene.remove(atmoPhenomena.group);
      scene.remove(tropoCloudDeck.group);
      scene.remove(layerTitles.group);
      scene.remove(downlinkLaserBeam.group);

      skyDome.dispose();
      everestMassif.dispose();
      valleyCloudGeo.dispose();
      valleyCloudMat.dispose();
      paperAirplane.dispose();
      snowBlizzard.dispose();
      atmoPhenomena.dispose();
      tropoCloudDeck.dispose();
      layerTitles.dispose();
      downlinkLaserBeam.dispose();
      detailTex.dispose();
      cumulusTex.dispose();
    } catch (_) {}
  }

  return {
    terrainGroup,
    skyDome: skyDome.mesh,
    waitForReady: () => everestMassif.readyPromise,
    syncResponsiveScale,
    updateOrbitalReveal,
    updatePaperPrologue,
    updateCinema,
    dispose
  };
}
