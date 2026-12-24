/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6B — Orbital Space Data Center,
 *           4K Real ESRI Satellite Earth & Photorealistic IMAX Real-Fire Rig)
 * Purpose : Renders the complete orbital-to-stratosphere launch theater:
 *             • Space Data Center "LAUNCH BAY 01" with glowing server-rack walls,
 *               animated runway strips, retracting magnetic clamps & solar arrays
 *             • 4K Real ESRI World Imagery Satellite Earth (4096×2048 Desktop /
 *               2048×1024 Mobile) streamed progressively from Zoom 2 -> Zoom 5
 *               with seamless polar closure (ZERO white polar disc!), real ocean
 *               specular roughness, 3D clouds & soft Rayleigh limb locked to
 *               MASTER_SUN_VEC (+0.76, +0.27, -0.34)
 *             • Photorealistic IMAX Volumetric Windward Real-Fire Re-Entry Rig:
 *                 - Airframe-locked +36° NASA High-AoA windward bow-flame &
 *                   36 turbulent real-fire tongues hugging nose, RCC belly &
 *                   wing leading edges (keeping dorsal Pearl Ceramic clean!)
 *                 - 64 supersonic fire-plume & dark ember-smoke wake billows
 *                 - 110 razor-fine photographic incandescent micro-embers
 *                 - Organic volumetric Prandtl-Glauert vapor cloud collar
 *                 - High-altitude alpine wind-shear & cloud-breach deck
 *           100% WebGPU & Mobile safe (scale(0.0001) pools, zero .visible churn).
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
  positionWorld,
  normalWorld,
  cameraPosition,
  vec2,
  vec3,
  float,
  mix,
  dot,
  normalize,
  smoothstep,
  clamp,
  abs,
  pow,
  fract,
  floor,
  max,
  sin
} from 'three/tsl';

// ============================================================================
// 1. SHARED ORBITAL GEOMETRY CONSTANTS & UNIFIED MASTER SUN VECTOR
// ============================================================================
const MASTER_SUN_VEC = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

export const SPACE_CONSTANTS = Object.freeze({
  DOCK_BASE: new THREE.Vector3(0.0, 125.0, 250.0),
  BAY_EXIT_Z: 235.0,
  EARTH_CENTER: new THREE.Vector3(0.0, -210.0, -180.0),
  EARTH_RADIUS: 320.0
});

// ============================================================================
// 2. FAST DETERMINISTIC NOISE & CONCURRENCY-CONTROLLED TILE LOADER
// ============================================================================
function hash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function cpuNoise2D(x, y) {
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

function cpuFbm2D(xIn, yIn, octaves = 4) {
  let x = xIn;
  let y = yIn;
  let val = 0.0;
  let amp = 0.52;
  for (let i = 0; i < octaves; i++) {
    val += cpuNoise2D(x, y) * amp;
    const nx = x * 1.92 - y * 0.72 + 4.3;
    const ny = x * 0.72 + y * 1.92 + 7.1;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return val;
}

function loadCorsImage(url, timeoutMs = 15000) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';

    let settled = false;
    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        reject(new Error(`Earth tile timeout: ${url}`));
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
        reject(new Error(`Earth tile failed: ${url}`));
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
        const val = await taskFactories[idx]();
        results[idx] = { status: 'fulfilled', value: val };
      } catch (err) {
        results[idx] = { status: 'rejected', reason: err };
      }
    }
  }

  const count = Math.min(concurrency, taskFactories.length);
  const workers = [];
  for (let w = 0; w < count; w++) workers.push(worker());
  await Promise.all(workers);
  return results;
}

function mercYToLatDeg(my) {
  const rad = Math.atan(Math.sinh(Math.PI * (1.0 - 2.0 * my)));
  return (rad * 180.0) / Math.PI;
}

// ============================================================================
// 3. 4K REAL ESRI SATELLITE EARTH HYDRATION & PLANETARY LAYER TEXTURES
// ============================================================================
function createPreallocatedRealEarthTextures(isMobile = false) {
  const w = isMobile ? 2048 : 4096;
  const h = isMobile ? 1024 : 2048;

  const cvDay = document.createElement('canvas');
  cvDay.width = w;
  cvDay.height = h;
  const ctxDay = cvDay.getContext('2d');

  const roughW = isMobile ? 512 : 1024;
  const roughH = isMobile ? 256 : 512;
  const cvRough = document.createElement('canvas');
  cvRough.width = roughW;
  cvRough.height = roughH;
  const ctxRough = cvRough.getContext('2d');

  const cvNight = document.createElement('canvas');
  cvNight.width = roughW;
  cvNight.height = roughH;
  const ctxNight = cvNight.getContext('2d');

  const tmpW = 512;
  const tmpH = 256;
  const tmpCv = document.createElement('canvas');
  tmpCv.width = tmpW;
  tmpCv.height = tmpH;
  const tctx = tmpCv.getContext('2d');
  const imgDay = tctx.createImageData(tmpW, tmpH);
  const dd = imgDay.data;

  const imgRough = ctxRough.createImageData(roughW, roughH);
  const dr = imgRough.data;
  const imgNight = ctxNight.createImageData(roughW, roughH);
  const dn = imgNight.data;

  for (let py = 0; py < tmpH; py++) {
    const v = py / (tmpH - 1);
    const lat = (0.5 - v) * Math.PI;
    const cosLat = Math.max(0.06, Math.cos(lat));
    const southPolarIce = Math.max(0.0, (v - 0.89) / 0.11);

    for (let px = 0; px < tmpW; px++) {
      const u = px / (tmpW - 1);
      const lon = u * Math.PI * 2.0;
      const sx = Math.cos(lon) * cosLat;
      const sz = Math.sin(lon) * cosLat;
      const sy = Math.sin(lat);

      const cont = cpuFbm2D(sx * 2.5 + 3.1, sz * 2.5 + sy * 2.3 - 1.4, 4);
      const ridge = cpuFbm2D(sx * 7.4 - 2.0, sz * 7.4 + sy * 6.2 + 4.1, 3);
      const isLand = cont > 0.52;

      let r, g, b;
      if (!isLand) {
        const depth = Math.max(0.0, Math.min(1.0, (0.52 - cont) / 0.25));
        r = 10 + (1.0 - depth) * 20;
        g = 40 + (1.0 - depth) * 48;
        b = 98 + (1.0 - depth) * 52;
      } else {
        const elev = Math.max(0.0, Math.min(1.0, (cont - 0.52) / 0.26 + (ridge - 0.46) * 0.52));
        const arid = Math.max(0.0, Math.min(1.0, 1.0 - Math.abs(v - 0.34) * 5.0)) * 0.55;
        r = 56 + arid * 92 + elev * 84;
        g = 82 + arid * 58 + elev * 78;
        b = 58 + arid * 28 + elev * 88;
        if (elev > 0.62) {
          const snow = Math.min(1.0, (elev - 0.62) / 0.24);
          r = r * (1 - snow) + 236 * snow;
          g = g * (1 - snow) + 242 * snow;
          b = b * (1 - snow) + 250 * snow;
        }
      }

      if (southPolarIce > 0.01) {
        const pc = Math.min(1.0, southPolarIce * 1.2);
        r = r * (1 - pc) + 226 * pc;
        g = g * (1 - pc) + 236 * pc;
        b = b * (1 - pc) + 248 * pc;
      }

      const idx = (py * tmpW + px) * 4;
      dd[idx] = Math.round(r);
      dd[idx + 1] = Math.round(g);
      dd[idx + 2] = Math.round(b);
      dd[idx + 3] = 255;
    }
  }

  tctx.putImageData(imgDay, 0, 0);
  ctxDay.imageSmoothingEnabled = true;
  ctxDay.drawImage(tmpCv, 0, 0, w, h);

  for (let py = 0; py < roughH; py++) {
    const v = py / (roughH - 1);
    const lat = (0.5 - v) * Math.PI;
    const cosLat = Math.max(0.06, Math.cos(lat));
    const polarCap = Math.max(0.0, (Math.abs(v - 0.5) - 0.40) / 0.10);

    for (let px = 0; px < roughW; px++) {
      const u = px / (roughW - 1);
      const lon = u * Math.PI * 2.0;
      const sx = Math.cos(lon) * cosLat;
      const sz = Math.sin(lon) * cosLat;
      const sy = Math.sin(lat);

      const cont = cpuFbm2D(sx * 2.5 + 3.1, sz * 2.5 + sy * 2.3 - 1.4, 3);
      const isLand = cont > 0.52 || polarCap > 0.2;
      const roughVal = isLand ? 228 : 92;

      const idx = (py * roughW + px) * 4;
      dr[idx] = roughVal;
      dr[idx + 1] = roughVal;
      dr[idx + 2] = roughVal;
      dr[idx + 3] = 255;

      let nr = 0;
      let ng = 0;
      let nb = 0;
      if (isLand && polarCap < 0.15) {
        const cluster = cpuFbm2D(sx * 16.0 + 1.3, sz * 16.0 + sy * 14.0, 3);
        const spark = hash2D(px * 0.73, py * 0.73);
        const city = Math.max(0.0, (cluster - 0.57) * 3.8) * (spark > 0.58 ? 1.0 : 0.2);
        if (city > 0.05) {
          const ci = Math.min(1.0, city);
          nr = Math.round(255 * ci);
          ng = Math.round(192 * ci);
          nb = Math.round(104 * ci);
        }
      }
      dn[idx] = nr;
      dn[idx + 1] = ng;
      dn[idx + 2] = nb;
      dn[idx + 3] = 255;
    }
  }
  ctxRough.putImageData(imgRough, 0, 0);
  ctxNight.putImageData(imgNight, 0, 0);

  const dayTex = new THREE.CanvasTexture(cvDay);
  dayTex.colorSpace = THREE.SRGBColorSpace;
  dayTex.wrapS = THREE.RepeatWrapping;
  dayTex.wrapT = THREE.ClampToEdgeWrapping;
  dayTex.anisotropy = 16;
  dayTex.needsUpdate = true;

  const roughTex = new THREE.CanvasTexture(cvRough);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.ClampToEdgeWrapping;
  roughTex.needsUpdate = true;

  const nightTex = new THREE.CanvasTexture(cvNight);
  nightTex.colorSpace = THREE.SRGBColorSpace;
  nightTex.wrapS = THREE.RepeatWrapping;
  nightTex.wrapT = THREE.ClampToEdgeWrapping;
  nightTex.needsUpdate = true;

  return {
    dayCanvas: cvDay,
    dayTex,
    roughCanvas: cvRough,
    roughTex,
    nightTex
  };
}

async function streamEsriEarthTilesIntoEquirectangular(
  dayCanvas,
  dayTex,
  roughCanvas,
  roughTex,
  zoom,
  tileBounds,
  isDisposedFn,
  updateRoughness = false
) {
  const n = Math.pow(2, zoom);
  const cw = dayCanvas.width;
  const ch = dayCanvas.height;

  const txMin = Math.max(0, tileBounds ? tileBounds.txMin : 0);
  const txMax = Math.min(n - 1, tileBounds ? tileBounds.txMax : n - 1);
  const tyMin = Math.max(0, tileBounds ? tileBounds.tyMin : 0);
  const tyMax = Math.min(n - 1, tileBounds ? tileBounds.tyMax : n - 1);

  const taskFactories = [];
  for (let ty = tyMin; ty <= tyMax; ty++) {
    for (let tx = txMin; tx <= txMax; tx++) {
      const tX = tx;
      const tY = ty;
      const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${tY}/${tX}`;
      taskFactories.push(() =>
        loadCorsImage(url, 15000).then((img) => ({ tx: tX, ty: tY, img }))
      );
    }
  }

  const results = await runBatchedSettled(taskFactories, 10, isDisposedFn);
  if (isDisposedFn && isDisposedFn()) return 0;

  const ctx = dayCanvas.getContext('2d');
  let loaded = 0;

  ctx.save();
  ctx.filter = 'contrast(1.12) saturate(1.14) brightness(1.03)';

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (!r || r.status !== 'fulfilled' || !r.value) continue;

    const { tx, ty, img } = r.value;
    const latNorth = mercYToLatDeg(ty / n);
    const latSouth = mercYToLatDeg((ty + 1) / n);

    const px0 = (tx / n) * cw;
    const px1 = ((tx + 1) / n) * cw;
    // Extend polar-most Web Mercator rows seamlessly to ±90° so ZERO white polar circle appears!
    const py0 = ty === 0 ? 0.0 : ((90.0 - latNorth) / 180.0) * ch;
    const py1 = ty === n - 1 ? ch : ((90.0 - latSouth) / 180.0) * ch;

    const pw = px1 - px0;
    const ph = py1 - py0;
    ctx.drawImage(img, px0 - 0.5, py0 - 0.5, pw + 1.0, ph + 1.0);
    loaded++;
  }
  ctx.restore();

  if (loaded > 0) {
    dayTex.needsUpdate = true;

    if (updateRoughness && roughCanvas && roughTex) {
      const rw = roughCanvas.width;
      const rh = roughCanvas.height;
      const rCtx = roughCanvas.getContext('2d', { willReadFrequently: true });
      rCtx.drawImage(dayCanvas, 0, 0, rw, rh);
      const rImg = rCtx.getImageData(0, 0, rw, rh);
      const d = rImg.data;
      for (let p = 0; p < d.length; p += 4) {
        const rr = d[p];
        const gg = d[p + 1];
        const bb = d[p + 2];
        const isOcean = bb > rr + 14 && rr < 72 && gg < 108;
        const val = isOcean ? 78 : 232;
        d[p] = val;
        d[p + 1] = val;
        d[p + 2] = val;
        d[p + 3] = 255;
      }
      rCtx.putImageData(rImg, 0, 0);
      roughTex.needsUpdate = true;
    }
  }

  return loaded;
}

function createOrbitalCloudLayerTexture(isMobile = false) {
  const w = isMobile ? 1024 : 2048;
  const h = isMobile ? 512 : 1024;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');

  const sw = 512;
  const sh = 256;
  const tmp = document.createElement('canvas');
  tmp.width = sw;
  tmp.height = sh;
  const tctx = tmp.getContext('2d');
  const img = tctx.createImageData(sw, sh);
  const d = img.data;

  for (let py = 0; py < sh; py++) {
    const v = py / (sh - 1);
    const lat = (0.5 - v) * Math.PI;
    const cosLat = Math.max(0.08, Math.cos(lat));

    for (let px = 0; px < sw; px++) {
      const u = px / (sw - 1);
      const lon = u * Math.PI * 2.0;
      const sx = Math.cos(lon) * cosLat;
      const sz = Math.sin(lon) * cosLat;
      const sy = Math.sin(lat);

      const lonDeg = u * 360.0 - 180.0;
      const latDeg = 90.0 - v * 180.0;
      const dHim = Math.hypot((lonDeg - 87.0) * 0.72, latDeg - 28.0);
      const himalayaWindow = Math.max(0.26, Math.min(1.0, (dHim - 5.0) / 16.0));

      const curl = cpuFbm2D(sx * 3.2 + 8.4, sy * 4.4 + sz * 3.2, 3) * 0.95;
      const macro = cpuFbm2D(sx * 4.2 + curl + sy * 1.5, sz * 4.2 - curl * 0.8 + sy * 3.4, 4);
      const fine = cpuFbm2D(sx * 11.0 - curl, sz * 11.0 + sy * 8.0, 3);

      const raw = macro * 0.72 + fine * 0.28;
      const alpha = Math.max(0.0, Math.min(1.0, (raw - 0.50) / 0.28)) * himalayaWindow;

      const idx = (py * sw + px) * 4;
      d[idx] = 248;
      d[idx + 1] = 251;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(alpha * 204);
    }
  }

  tctx.putImageData(img, 0, 0);
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(tmp, 0, 0, w, h);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function createEarthAtmosphereMaterial(uOpacity, colorHex, powerExp, isMobile = false) {
  if (!isMobile) {
    try {
      const N = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));
      const sunNode = vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z);

      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      const limbFade = pow(max(float(0.0001), ndv), float(powerExp));
      const sunSide = smoothstep(-0.35, 0.55, dot(N, sunNode));

      const baseCol = new THREE.Color(colorHex);
      const dayTint = vec3(baseCol.r, baseCol.g, baseCol.b);
      const sunsetTint = vec3(0.96, 0.62, 0.36);
      const termZone = smoothstep(-0.22, 0.14, dot(N, sunNode)).mul(
        float(1.0).sub(smoothstep(0.14, 0.48, dot(N, sunNode)))
      );

      const finalCol = mix(dayTint, sunsetTint, termZone.mul(0.32));
      const alpha = clamp(limbFade.mul(float(0.22).add(sunSide.mul(0.78))).mul(uOpacity), 0.0, 0.92);

      const mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      mat.colorNode = finalCol;
      mat.opacityNode = alpha;
      return { mat, isTsl: true };
    } catch (err) {
      console.warn('[spaceDataCenter] Earth Atmo TSL fallback active:', err);
    }
  }

  return {
    mat: new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.22,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    }),
    isTsl: false
  };
}

// ============================================================================
// 4. SCI-FI LAUNCH BAY & PHOTOREALISTIC IMAX REAL-FIRE TEXTURES
// ============================================================================
function createServerRackWallTextures() {
  const w = 1024;
  const h = 512;
  const cvA = document.createElement('canvas');
  cvA.width = w;
  cvA.height = h;
  const ctxA = cvA.getContext('2d');

  const cvE = document.createElement('canvas');
  cvE.width = w;
  cvE.height = h;
  const ctxE = cvE.getContext('2d');

  ctxA.fillStyle = '#070e1c';
  ctxA.fillRect(0, 0, w, h);
  ctxE.fillStyle = '#000000';
  ctxE.fillRect(0, 0, w, h);

  const cols = 16;
  const colW = w / cols;

  for (let c = 0; c < cols; c++) {
    const x0 = c * colW;
    ctxA.fillStyle = '#0e182b';
    ctxA.fillRect(x0 + 4, 8, colW - 8, h - 16);
    ctxA.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctxA.lineWidth = 1.5;
    ctxA.strokeRect(x0 + 4, 8, colW - 8, h - 16);

    const rows = 26;
    const rowH = (h - 28) / rows;
    for (let r = 0; r < rows; r++) {
      const y0 = 14 + r * rowH;
      ctxA.fillStyle = r % 2 === 0 ? '#111e35' : '#0b1526';
      ctxA.fillRect(x0 + 9, y0 + 1, colW - 18, rowH - 3);

      const seed = hash2D(c * 3.1, r * 7.3);
      if (seed > 0.28) {
        const isTeal = seed > 0.72;
        const color = isTeal ? '#2dd4bf' : '#38bdf8';
        ctxE.fillStyle = color;
        const barLen = (colW - 26) * (0.20 + hash2D(c + 11, r + 5) * 0.65);
        ctxE.fillRect(x0 + 12, y0 + rowH * 0.36, barLen, Math.max(2, rowH * 0.26));

        for (let b = 0; b < 3; b++) {
          if (hash2D(c * 5 + b, r * 9) > 0.45) {
            ctxE.fillStyle = b === 2 && seed > 0.86 ? '#bae6fd' : color;
            ctxE.fillRect(x0 + colW - 16 - b * 5, y0 + rowH * 0.35, 3, 3);
          }
        }
      }
    }
  }

  const albedoTex = new THREE.CanvasTexture(cvA);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.ClampToEdgeWrapping;
  albedoTex.repeat.set(2, 1);
  albedoTex.needsUpdate = true;

  const emissiveTex = new THREE.CanvasTexture(cvE);
  emissiveTex.colorSpace = THREE.SRGBColorSpace;
  emissiveTex.wrapS = THREE.RepeatWrapping;
  emissiveTex.wrapT = THREE.ClampToEdgeWrapping;
  emissiveTex.repeat.set(2, 1);
  emissiveTex.needsUpdate = true;

  return { albedoTex, emissiveTex };
}

function createLaunchBaySignTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 192;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 1024, 192);

  ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 18, 976, 156);

  ctx.fillStyle = 'rgba(6, 16, 34, 0.56)';
  ctx.fillRect(26, 20, 972, 152);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(56, 189, 248, 0.65)';
  ctx.shadowBlur = 14;

  ctx.fillStyle = '#e0f2fe';
  ctx.font = '700 42px Montserrat, Inter, sans-serif';
  ctx.fillText('ORGAN CLOUD 2.0  •  ORBITAL DATA CENTER', 512, 74);

  ctx.shadowBlur = 6;
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '600 22px monospace';
  ctx.fillText('LAUNCH BAY 01   //   VALKYRIE X1 STEALTH   //   LOW EARTH ORBIT 408 KM', 512, 128);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createSolarArrayTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const ctx = cv.getContext('2d');

  ctx.fillStyle = '#091a38';
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.28)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 512; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.26)';
  ctx.lineWidth = 1;
  for (let y = 16; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.needsUpdate = true;
  return tex;
}

function createOrganicStratosphereCloudTex(seedVal) {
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
      const r = Math.hypot(nx * 0.98, ny * 1.12);
      const env = Math.max(0.0, Math.min(1.0, 1.0 - (r - 0.12) / 0.78));
      const softEnv = env * env * env;

      const n = cpuFbm2D(nx * 2.6 + seedVal * 3.1, ny * 2.6 - seedVal * 2.4, 4);
      const dens = Math.max(0.0, Math.min(1.0, (n - 0.25) / 0.56));
      const idx = (py * size + px) * 4;
      d[idx] = 248;
      d[idx + 1] = 251;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(softEnv * dens * 210);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createVaporDiscTexture() {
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
      const r = Math.hypot(nx, ny);
      const ring = Math.exp(-Math.pow((r - 0.54) / 0.24, 2.0));
      const innerHole = Math.max(0.0, Math.min(1.0, (r - 0.20) / 0.18));
      const outerFade = Math.max(0.0, Math.min(1.0, (0.95 - r) / 0.22));
      const turb = cpuFbm2D(nx * 4.5 + 2.1, ny * 4.5 - 3.7, 3);
      const alpha = ring * innerHole * outerFade * (0.55 + turb * 0.45);

      const idx = (py * size + px) * 4;
      d[idx] = 236;
      d[idx + 1] = 246;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(Math.min(1.0, alpha) * 208);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createOrbitalSunStreakTex() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 512, 64);

  const g = ctx.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0.00, 'rgba(186, 230, 253, 0.0)');
  g.addColorStop(0.28, 'rgba(218, 240, 255, 0.26)');
  g.addColorStop(0.50, 'rgba(255, 252, 244, 0.94)');
  g.addColorStop(0.72, 'rgba(218, 240, 255, 0.26)');
  g.addColorStop(1.00, 'rgba(186, 230, 253, 0.0)');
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
  tex.needsUpdate = true;
  return tex;
}

function createRealFireFlameTexture(seedVal = 1.0, elongated = false) {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let py = 0; py < size; py++) {
    const v = py / (size - 1);
    const ny = v * 2.0 - 1.0;
    for (let px = 0; px < size; px++) {
      const u = px / (size - 1);
      const nx = u * 2.0 - 1.0;

      const scaleX = elongated ? 3.2 : 2.6;
      const scaleY = elongated ? 1.8 : 2.4;
      const wx = cpuFbm2D(nx * scaleX + seedVal * 3.7, ny * scaleY - seedVal * 2.1, 3) - 0.5;
      const wy = cpuFbm2D(nx * scaleX - seedVal * 1.9 + 5.2, ny * scaleY + seedVal * 4.3, 3) - 0.5;

      const qx = nx + wx * 0.72;
      const qy = ny + wy * 0.65;

      const widthEnv = elongated ? 0.52 + v * 0.42 : 0.76 + (v - 0.5) * 0.25;
      const rad = Math.hypot(qx / Math.max(0.22, widthEnv), (qy - 0.10) * (elongated ? 0.96 : 1.04));
      const baseMask = Math.max(0.0, 1.0 - Math.pow(rad, 1.55));

      const fbm1 = cpuFbm2D(qx * 3.8 + seedVal * 7.1, qy * 3.6 - seedVal * 3.3, 4);
      const fbm2 = cpuFbm2D(qx * 8.4 - seedVal * 2.7, qy * 8.0 + seedVal * 5.1, 3);
      const ridge = 1.0 - Math.abs(fbm2 * 2.0 - 1.0);
      const flameField = baseMask * (0.48 + fbm1 * 0.62 + ridge * 0.28);

      // Generous 28-pixel pure-zero circular border (rawR >= 0.78 -> 0.000) so
      // NO sprite quad edge or rectangular cutoff can EVER appear!
      const rawR = Math.hypot(nx, ny);
      const edgeT = Math.max(0.0, Math.min(1.0, (0.78 - rawR) / 0.42));
      const edgeSafe = edgeT * edgeT * (3.0 - 2.0 * edgeT);

      const temp = Math.max(0.0, Math.min(1.0, ((flameField - 0.24) / 0.66) * edgeSafe));

      let r = 0;
      let g = 0;
      let b = 0;
      if (temp > 0.001) {
        if (temp < 0.34) {
          const k = temp / 0.34;
          r = 92 + k * 146;
          g = 10 + k * 42;
          b = 2 + k * 6;
        } else if (temp < 0.68) {
          const k = (temp - 0.34) / 0.34;
          r = 238 + k * 17;
          g = 52 + k * 124;
          b = 8 + k * 32;
        } else {
          const k = (temp - 0.68) / 0.32;
          r = 255;
          g = 176 + k * 74;
          b = 40 + k * 188;
        }
      }

      const alpha = Math.max(0.0, Math.min(1.0, Math.pow(temp, 0.96) * edgeSafe * 1.04));

      const idx = (py * size + px) * 4;
      d[idx] = Math.round(r);
      d[idx + 1] = Math.round(g);
      d[idx + 2] = Math.round(b);
      d[idx + 3] = Math.round(alpha * 232);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createMicroEmberStreakTexture() {
  const w = 32;
  const h = 128;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  const gVert = ctx.createLinearGradient(0, 0, 0, h);
  gVert.addColorStop(0.00, 'rgba(180, 42, 8, 0.0)');
  gVert.addColorStop(0.45, 'rgba(255, 118, 24, 0.36)');
  gVert.addColorStop(0.84, 'rgba(255, 220, 128, 0.92)');
  gVert.addColorStop(0.94, 'rgba(255, 250, 232, 1.0)');
  gVert.addColorStop(1.00, 'rgba(255, 250, 232, 0.0)');
  ctx.fillStyle = gVert;
  ctx.fillRect(0, 0, w, h);

  ctx.globalCompositeOperation = 'destination-in';
  const gHoriz = ctx.createLinearGradient(0, 0, w, 0);
  gHoriz.addColorStop(0.0, 'rgba(255,255,255,0.0)');
  gHoriz.addColorStop(0.35, 'rgba(255,255,255,0.45)');
  gHoriz.addColorStop(0.50, 'rgba(255,255,255,1.0)');
  gHoriz.addColorStop(0.65, 'rgba(255,255,255,0.45)');
  gHoriz.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = gHoriz;
  ctx.fillRect(0, 0, w, h);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 5. TSL VOLUMETRIC EDGE-DISSOLVED REAL-FIRE BOW-SHOCK SHADER (ZERO HARD RIM!)
// ============================================================================
function tslFireHash(p) {
  const q = fract(p.mul(vec2(127.1, 311.7)));
  const d = dot(q, q.add(34.23));
  const r = q.add(d);
  return fract(r.x.mul(r.y));
}

function tslFireNoise(p) {
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));
  const a = tslFireHash(i);
  const b = tslFireHash(i.add(vec2(1.0, 0.0)));
  const c = tslFireHash(i.add(vec2(0.0, 1.0)));
  const d = tslFireHash(i.add(vec2(1.0, 1.0)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

function tslFireFbm(pIn) {
  let p = pIn;
  let v = tslFireNoise(p).mul(0.55);
  p = p.mul(2.07).add(vec2(7.3, 13.1));
  v = v.add(tslFireNoise(p).mul(0.28));
  p = p.mul(2.09).add(vec2(19.7, 5.9));
  v = v.add(tslFireNoise(p).mul(0.14));
  return v;
}

function createTslVolumetricFireSheathMaterial(uTime, uHeat, isMobile = false) {
  if (!isMobile) {
    try {
      const pUv = uv(); // pUv.y = 1 at nose apex, 0 at trailing aft edge
      const N = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));

      // CRITICAL IMAX FIX: pow(|N·V|, 2.55) dissolves the curved dome silhouette to 0.000!
      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      const softCoreMask = pow(max(float(0.0001), ndv), float(2.55));

      const flowUv1 = vec2(pUv.x.mul(10.0), pUv.y.mul(5.2).add(uTime.mul(4.8)));
      const warpX = tslFireFbm(flowUv1.mul(0.85)).sub(0.5).mul(1.35);
      const warpY = tslFireFbm(flowUv1.add(vec2(4.2, -2.7))).sub(0.5).mul(0.95);
      const flowUv2 = vec2(
        pUv.x.mul(14.0).add(warpX),
        pUv.y.mul(7.5).add(uTime.mul(6.8)).add(warpY)
      );

      const nMain = tslFireFbm(flowUv1.add(vec2(warpX.mul(0.6), 0.0)));
      const nDetail = tslFireFbm(flowUv2);
      const turb = nMain.mul(0.64).add(nDetail.mul(0.36));

      // Ragged flame-lick trailing cutoff + smooth nose-tip fade (ZERO lathe apex pinch dot!)
      const raggedAft = smoothstep(0.06, 0.54, pUv.y.add(turb.sub(0.45).mul(0.40)));
      const poleClear = float(1.0).sub(smoothstep(0.92, 0.995, pUv.y));
      const noseStag = smoothstep(0.18, 0.90, pUv.y);
      const heatField = clamp(
        noseStag.mul(0.72).add(turb.mul(0.56)).sub(0.18),
        0.0,
        1.0
      );

      const cCrimson = vec3(0.74, 0.07, 0.02);
      const cOrange = vec3(1.00, 0.32, 0.03);
      const cGold = vec3(1.00, 0.74, 0.22);
      const cWhite = vec3(1.00, 0.96, 0.86);

      let fireCol = mix(cCrimson, cOrange, smoothstep(0.12, 0.45, heatField));
      fireCol = mix(fireCol, cGold, smoothstep(0.42, 0.74, heatField));
      fireCol = mix(fireCol, cWhite, smoothstep(0.72, 0.96, heatField));

      const flicker = float(0.90).add(sin(uTime.mul(27.0).add(pUv.x.mul(12.0))).mul(0.10));
      const alpha = clamp(
        softCoreMask
          .mul(raggedAft)
          .mul(poleClear)
          .mul(smoothstep(0.20, 0.84, turb.add(noseStag.mul(0.30))))
          .mul(uHeat)
          .mul(flicker)
          .mul(0.48),
        0.0,
        0.48
      );

      const mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      mat.colorNode = fireCol.mul(1.08);
      mat.opacityNode = alpha;
      return { mat, isTsl: true };
    } catch (err) {
      console.warn('[spaceDataCenter] TSL Volumetric Fire fallback active:', err);
    }
  }

  return { mat: null, isTsl: false };
}

function createParabolicBowShockGeo(lenBack = 2.45, lenFront = 2.18, maxRad = 1.62, expCurve = 0.58) {
  const pts = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const z = -lenBack + t * (lenBack + lenFront);
    const rad = Math.max(0.14, Math.pow(Math.max(0.001, 1.0 - t), expCurve) * maxRad);
    pts.push(new THREE.Vector2(rad, z));
  }
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Open-ended tapered supersonic fire-wake stream tube extending seamlessly
 * from behind the trailing edge (z = -0.45) to z = -lengthZ.
 * Paired with TSL edge-dissolved volumetric FBM turbulence so there are ZERO
 * gaps, ZERO cotton-ball clumping, and ZERO hard geometric edges!
 */
function createContinuousWakeTubeGeo(lengthZ = 30.0, startRad = 0.72, endRad = 2.35) {
  const pts = [];
  const steps = 32;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = far aft tail, 1 = spacecraft trailing edge
    const z = -0.45 - (1.0 - t) * lengthZ;
    const expand = Math.pow(1.0 - t, 1.18);
    const rad = startRad + expand * (endRad - startRad);
    pts.push(new THREE.Vector2(rad, z));
  }
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * TSL Continuous Volumetric Supersonic Re-Entry Fire-Wake Shader:
 *   • pow(|N·V|, exp) dissolves silhouette edges cleanly to 0.000 from ALL angles
 *   • Multi-octave domain-warped FBM races continuously aft along -Z (zero beads!)
 *   • 3-tier thermal spectrum:
 *       tier 0 (Inner Core)  : White-Gold -> Bright Orange laminar core
 *       tier 1 (Mid Flame)   : Roaring turbulent Amber-Orange -> Crimson licking flames
 *       tier 2 (Outer Plume) : Wide wispy Crimson -> Ionized Violet slipstream haze
 */
function createTslContinuousWakeMaterial(uTime, uWakeStr, tier = 0, isMobile = false) {
  if (!isMobile) {
    try {
      const pUv = uv(); // pUv.y = 1 near trailing edge, 0 at far aft tail
      const N = normalize(normalWorld);
      const V = normalize(cameraPosition.sub(positionWorld));

      const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      const edgePow = tier === 0 ? 1.85 : tier === 1 ? 2.15 : 2.65;
      const softTubeMask = pow(max(float(0.0001), ndv), float(edgePow));

      const flowSpeed = float(tier === 0 ? 8.8 : tier === 1 ? 6.8 : 5.2);
      const freqX = float(tier === 0 ? 6.0 : tier === 1 ? 9.5 : 12.0);
      const freqY = float(tier === 0 ? 6.5 : tier === 1 ? 9.5 : 7.5);
      const seedOff = vec2(float(tier * 3.7), float(-tier * 2.3));

      const uvBase = vec2(
        pUv.x.mul(freqX).add(seedOff.x),
        pUv.y.mul(freqY).add(uTime.mul(flowSpeed)).add(seedOff.y)
      );
      const wX = tslFireFbm(uvBase.mul(0.82)).sub(0.5).mul(tier === 1 ? 1.65 : 1.25);
      const wY = tslFireFbm(uvBase.add(vec2(5.1, -3.4))).sub(0.5).mul(tier === 1 ? 1.45 : 1.05);

      const n1 = tslFireFbm(uvBase.add(vec2(wX.mul(0.70), wY.mul(0.50))));
      const n2 = tslFireFbm(
        vec2(
          pUv.x.mul(freqX.mul(1.85)).add(wX),
          pUv.y.mul(freqY.mul(1.75)).add(uTime.mul(flowSpeed.mul(1.36))).add(wY)
        )
      );
      const turb = n1.mul(0.58).add(n2.mul(0.42));

      // Seamless head attachment & ragged turbulent flame-lick dissipation at far tail
      const headFade = smoothstep(1.0, 0.86, pUv.y);
      const tailCutoff = smoothstep(
        tier === 0 ? 0.14 : 0.02,
        tier === 0 ? 0.54 : 0.42,
        pUv.y.add(turb.sub(0.45).mul(0.38))
      );
      const longitudinal = headFade.mul(tailCutoff);

      // Authentic blackbody cooling + ionized plasma ionization along wake length
      const heatAlong = clamp(
        pUv.y.mul(tier === 0 ? 1.05 : 0.88).add(turb.mul(0.46)).sub(tier === 2 ? 0.28 : 0.14),
        0.0,
        1.0
      );

      const cIonViolet = vec3(0.44, 0.14, 0.34);
      const cCrimson = vec3(0.84, 0.10, 0.02);
      const cOrange = vec3(1.00, 0.38, 0.05);
      const cGoldWhite = vec3(1.00, 0.88, 0.58);

      let col = mix(cIonViolet, cCrimson, smoothstep(0.05, 0.30, heatAlong));
      col = mix(col, cOrange, smoothstep(0.26, 0.62, heatAlong));
      col = mix(col, cGoldWhite, smoothstep(0.60, 0.92, heatAlong));

      const pulse = float(0.92).add(sin(uTime.mul(21.0 + tier * 5.0).add(pUv.y.mul(15.0))).mul(0.08));
      const baseOp = float(tier === 0 ? 0.44 : tier === 1 ? 0.36 : 0.22);
      const density = smoothstep(0.16, 0.78, turb.add(pUv.y.mul(0.24)));

      const alpha = clamp(
        softTubeMask.mul(longitudinal).mul(density).mul(uWakeStr).mul(pulse).mul(baseOp),
        0.0,
        tier === 0 ? 0.44 : tier === 1 ? 0.36 : 0.22
      );

      const mat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      mat.colorNode = col.mul(tier === 0 ? 1.20 : tier === 1 ? 1.06 : 0.92);
      mat.opacityNode = alpha;
      return { mat, isTsl: true };
    } catch (err) {
      console.warn('[spaceDataCenter] TSL Continuous Wake fallback active:', err);
    }
  }

  return { mat: null, isTsl: false };
}

// ============================================================================
// 6. SPACE DATA CENTER, 4K REAL SATELLITE EARTH & IMAX REAL-FIRE FACTORY
// ============================================================================
export function createSpaceDataCenter({ scene, glowTex, state }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let isDisposed = false;

  const spaceGroup = new THREE.Group();
  spaceGroup.visible = true;
  scene.add(spaceGroup);

  const rackTextures = createServerRackWallTextures();
  const signTex = createLaunchBaySignTexture();
  const solarTex = createSolarArrayTexture();
  const earthBundle = createPreallocatedRealEarthTextures(isMobile);
  const orbitalCloudTex = createOrbitalCloudLayerTexture(isMobile);
  const cloudTexA = createOrganicStratosphereCloudTex(1.9);
  const cloudTexB = createOrganicStratosphereCloudTex(6.4);
  const vaporDiscTex = createVaporDiscTexture();
  const sunStreakTex = createOrbitalSunStreakTex();

  const fireFlameTexA = createRealFireFlameTexture(1.3, false);
  const fireFlameTexB = createRealFireFlameTexture(4.7, true);
  const fireFlameTexC = createRealFireFlameTexture(8.9, true);
  const fireFlameTexD = createRealFireFlameTexture(13.2, false);
  const fireTextures = [fireFlameTexA, fireFlameTexB, fireFlameTexC, fireFlameTexD];
  const microEmberTex = createMicroEmberStreakTexture();

  // --------------------------------------------------------------------------
  // 6A. ORBITAL SPACE DATA CENTER — LAUNCH BAY 01 (Anchored at DOCK_BASE)
  // --------------------------------------------------------------------------
  const stationGroup = new THREE.Group();
  stationGroup.position.copy(SPACE_CONSTANTS.DOCK_BASE);
  spaceGroup.add(stationGroup);

  const matHullDark = new THREE.MeshStandardMaterial({
    color: 0x0a1324,
    roughness: 0.42,
    metalness: 0.78
  });

  const matFrameSteel = new THREE.MeshStandardMaterial({
    color: 0x16243d,
    roughness: 0.34,
    metalness: 0.84
  });

  const matServerWall = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: rackTextures.albedoTex,
    emissive: new THREE.Color(0x5eead4),
    emissiveMap: rackTextures.emissiveTex,
    emissiveIntensity: 1.15,
    roughness: 0.38,
    metalness: 0.62
  });

  const matCyanStrip = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85
  });

  const bayLength = 28.0;
  const bayHalfW = 4.6;
  const bayHalfH = 2.65;
  const bayCenterZ = -2.0;

  const floorMesh = new THREE.Mesh(
    new THREE.BoxGeometry(bayHalfW * 2.0 + 0.6, 0.35, bayLength),
    matHullDark
  );
  floorMesh.position.set(0, -bayHalfH - 0.18, bayCenterZ);
  stationGroup.add(floorMesh);

  const ceilMesh = new THREE.Mesh(
    new THREE.BoxGeometry(bayHalfW * 2.0 + 0.6, 0.35, bayLength),
    matHullDark
  );
  ceilMesh.position.set(0, bayHalfH + 0.18, bayCenterZ);
  stationGroup.add(ceilMesh);

  [-1, 1].forEach((sx) => {
    const rackWall = new THREE.Mesh(
      new THREE.PlaneGeometry(bayLength, bayHalfH * 2.0),
      matServerWall
    );
    rackWall.position.set(sx * bayHalfW, 0, bayCenterZ);
    rackWall.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
    stationGroup.add(rackWall);

    const outerBulk = new THREE.Mesh(
      new THREE.BoxGeometry(0.45, bayHalfH * 2.0 + 0.7, bayLength),
      matHullDark
    );
    outerBulk.position.set(sx * (bayHalfW + 0.25), 0, bayCenterZ);
    stationGroup.add(outerBulk);

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.08, bayLength - 1.5),
      matCyanStrip
    );
    rail.position.set(sx * 1.45, -bayHalfH + 0.05, bayCenterZ);
    stationGroup.add(rail);
  });

  for (let i = 0; i < 6; i++) {
    const zRib = 8.5 - i * 4.4;
    const topBar = new THREE.Mesh(
      new THREE.BoxGeometry(bayHalfW * 2.0, 0.22, 0.28),
      matFrameSteel
    );
    topBar.position.set(0, bayHalfH - 0.10, zRib);
    stationGroup.add(topBar);

    const ceilGlow = new THREE.Mesh(
      new THREE.BoxGeometry(3.8, 0.05, 0.10),
      matCyanStrip
    );
    ceilGlow.position.set(0, bayHalfH - 0.22, zRib);
    stationGroup.add(ceilGlow);
  }

  const runwayStrips = [];
  for (let i = 0; i < 9; i++) {
    const sMat = new THREE.MeshBasicMaterial({
      color: i % 2 === 0 ? 0x38bdf8 : 0x2dd4bf,
      transparent: true,
      opacity: 0.45,
      depthWrite: false
    });
    const strip = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.03, 0.14), sMat);
    strip.position.set(0, -bayHalfH + 0.03, 6.0 - i * 2.4);
    stationGroup.add(strip);
    runwayStrips.push({ mat: sMat, idx: i });
  }

  const baySign = new THREE.Mesh(
    new THREE.PlaneGeometry(6.8, 1.28),
    new THREE.MeshBasicMaterial({
      map: signTex,
      transparent: true,
      opacity: 0.94,
      depthWrite: false
    })
  );
  baySign.position.set(0, 1.56, -13.2);
  stationGroup.add(baySign);

  const dockClamps = [];
  const clampSpecs = [
    { sx: -1, z:  1.2 },
    { sx:  1, z:  1.2 },
    { sx: -1, z: -1.8 },
    { sx:  1, z: -1.8 }
  ];
  for (let c = 0; c < clampSpecs.length; c++) {
    const cs = clampSpecs[c];
    const pivot = new THREE.Group();
    pivot.position.set(cs.sx * 3.85, -1.65, cs.z);
    stationGroup.add(pivot);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.65, 0.24), matFrameSteel);
    arm.position.set(-cs.sx * 0.52, 0.72, 0);
    arm.rotation.z = cs.sx * 0.56;
    pivot.add(arm);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.34), matCyanStrip);
    head.position.set(-cs.sx * 1.05, 1.40, 0);
    pivot.add(head);

    dockClamps.push({ pivot, sx: cs.sx });
  }

  const outerRingGroup = new THREE.Group();
  outerRingGroup.position.set(0, 0, -14.8);
  stationGroup.add(outerRingGroup);

  const extRing = new THREE.Mesh(
    new THREE.TorusGeometry(8.8, 0.36, 10, 48),
    matFrameSteel
  );
  outerRingGroup.add(extRing);

  const matSolar = new THREE.MeshStandardMaterial({
    map: solarTex,
    roughness: 0.26,
    metalness: 0.65,
    side: THREE.DoubleSide
  });

  [-1, 1].forEach((sx) => {
    const truss = new THREE.Mesh(new THREE.BoxGeometry(10.0, 0.28, 0.28), matFrameSteel);
    truss.position.set(sx * 11.2, 0, -12.0);
    stationGroup.add(truss);

    const panel = new THREE.Mesh(new THREE.PlaneGeometry(14.0, 4.2), matSolar);
    panel.position.set(sx * 16.5, 0, -12.0);
    panel.rotation.x = -0.32;
    stationGroup.add(panel);
  });

  const bayLight = new THREE.PointLight(0x38bdf8, 1.2, 24, 1.8);
  bayLight.position.set(0, 1.6, 2.0);
  stationGroup.add(bayLight);

  // --------------------------------------------------------------------------
  // 6B. MONUMENTAL 4K REAL ESRI SATELLITE EARTH + 3D CLOUDS + SOFT LIMB
  // --------------------------------------------------------------------------
  const earthGroup = new THREE.Group();
  earthGroup.position.copy(SPACE_CONSTANTS.EARTH_CENTER);
  earthGroup.rotation.x = 0.54;
  spaceGroup.add(earthGroup);

  const earthSegW = isMobile ? 48 : 80;
  const earthSegH = isMobile ? 32 : 52;

  const earthMat = new THREE.MeshStandardMaterial({
    map: earthBundle.dayTex,
    roughnessMap: earthBundle.roughTex,
    roughness: 0.92,
    metalness: 0.06,
    emissive: new THREE.Color(0x362412),
    emissiveMap: earthBundle.nightTex,
    emissiveIntensity: 0.35,
    fog: false
  });
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SPACE_CONSTANTS.EARTH_RADIUS, earthSegW, earthSegH),
    earthMat
  );
  earthMesh.rotation.y = 3.08;
  earthGroup.add(earthMesh);

  const cloudSphereMat = new THREE.MeshStandardMaterial({
    map: orbitalCloudTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.84,
    roughness: 0.96,
    metalness: 0.0,
    depthWrite: false,
    fog: false
  });
  const cloudSphereMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SPACE_CONSTANTS.EARTH_RADIUS + 2.2, earthSegW, earthSegH),
    cloudSphereMat
  );
  cloudSphereMesh.rotation.y = 3.08;
  earthGroup.add(cloudSphereMesh);

  const uAtmoInnerOp = uniform(0.42);
  const uAtmoOuterOp = uniform(0.24);
  const atmoInnerBundle = createEarthAtmosphereMaterial(uAtmoInnerOp, 0x5cc4ff, 2.4, isMobile);
  const atmoOuterBundle = createEarthAtmosphereMaterial(uAtmoOuterOp, 0x2284e8, 3.8, isMobile);
  const atmoInnerMat = atmoInnerBundle.mat;
  const atmoOuterMat = atmoOuterBundle.mat;

  const atmoInnerMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SPACE_CONSTANTS.EARTH_RADIUS + 8.5, 48, 32),
    atmoInnerMat
  );
  atmoInnerMesh.renderOrder = 1;
  earthGroup.add(atmoInnerMesh);

  const atmoOuterMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SPACE_CONSTANTS.EARTH_RADIUS + 19.5, 48, 32),
    atmoOuterMat
  );
  atmoOuterMesh.renderOrder = 1;
  earthGroup.add(atmoOuterMesh);

  async function hydrateRealSatelliteEarth() {
    try {
      await new Promise((resolve) => setTimeout(resolve, 120));
      if (isDisposed) return;

      await streamEsriEarthTilesIntoEquirectangular(
        earthBundle.dayCanvas,
        earthBundle.dayTex,
        earthBundle.roughCanvas,
        earthBundle.roughTex,
        2,
        null,
        () => isDisposed,
        false
      );
      if (isDisposed) return;

      await streamEsriEarthTilesIntoEquirectangular(
        earthBundle.dayCanvas,
        earthBundle.dayTex,
        earthBundle.roughCanvas,
        earthBundle.roughTex,
        3,
        null,
        () => isDisposed,
        true
      );
      if (isDisposed) return;

      await streamEsriEarthTilesIntoEquirectangular(
        earthBundle.dayCanvas,
        earthBundle.dayTex,
        earthBundle.roughCanvas,
        earthBundle.roughTex,
        4,
        { txMin: 10, txMax: 13, tyMin: 5, tyMax: 7 },
        () => isDisposed,
        false
      );
      if (isDisposed) return;

      if (!isMobile && state.ultra) {
        await streamEsriEarthTilesIntoEquirectangular(
          earthBundle.dayCanvas,
          earthBundle.dayTex,
          earthBundle.roughCanvas,
          earthBundle.roughTex,
          5,
          { txMin: 22, txMax: 25, tyMin: 12, tyMax: 14 },
          () => isDisposed,
          false
        );
      }
    } catch (err) {
      console.warn('[spaceDataCenter] 4K Earth satellite notice (fallback intact):', err);
    }
  }
  hydrateRealSatelliteEarth();

  // --------------------------------------------------------------------------
  // 6C. DEEP-SPACE ORBITAL STARFIELD & UNIFIED-SUN FLARE (MASTER_SUN_VEC)
  // --------------------------------------------------------------------------
  const starCount = isMobile ? 380 : 900;
  const starGeo = new THREE.OctahedronGeometry(0.42, 0);
  const starMat = new THREE.MeshBasicMaterial({
    color: 0xeaf4ff,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const starField = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starField.frustumCulled = false;
  const starDummy = new THREE.Object3D();
  for (let i = 0; i < starCount; i++) {
    const th = hash2D(i, 1.9) * Math.PI * 2.0;
    const ph = Math.acos(1.0 - 2.0 * hash2D(i, 5.3));
    const r = 430.0 + hash2D(i, 8.7) * 140.0;
    starDummy.position.set(
      Math.sin(ph) * Math.cos(th) * r,
      120.0 + Math.cos(ph) * r,
      100.0 + Math.sin(ph) * Math.sin(th) * r
    );
    starDummy.scale.setScalar(0.55 + hash2D(i, 3.1) * 1.15);
    starDummy.updateMatrix();
    starField.setMatrixAt(i, starDummy.matrix);
  }
  starField.instanceMatrix.needsUpdate = true;
  spaceGroup.add(starField);

  const orbitalSunGroup = new THREE.Group();
  spaceGroup.add(orbitalSunGroup);

  const orbSunCoreMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xfff8eb,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const orbSunCore = new THREE.Sprite(orbSunCoreMat);
  orbSunCore.scale.set(52, 52, 1);
  orbitalSunGroup.add(orbSunCore);

  const orbSunStreakMat = new THREE.SpriteMaterial({
    map: sunStreakTex,
    color: 0xdcf0ff,
    transparent: true,
    opacity: 0.30,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const orbSunStreak = new THREE.Sprite(orbSunStreakMat);
  orbSunStreak.scale.set(165, 14, 1);
  orbitalSunGroup.add(orbSunStreak);

  // --------------------------------------------------------------------------
  // 6D. PHOTOREALISTIC IMAX VOLUMETRIC REAL-FIRE RE-ENTRY RIG
  // --------------------------------------------------------------------------
  const reentryRig = new THREE.Group();
  reentryRig.visible = true;
  reentryRig.scale.setScalar(0.0001);
  spaceGroup.add(reentryRig);

  const hullFireGroup = new THREE.Group();
  hullFireGroup.visible = true;
  hullFireGroup.scale.setScalar(0.0001);
  spaceGroup.add(hullFireGroup);

  const uFireTime = uniform(0.0);
  const uFireHeat = uniform(0.0);
  const uWakeStr = uniform(0.0);
  const tslFireBundle = createTslVolumetricFireSheathMaterial(uFireTime, uFireHeat, isMobile);
  const tslWakeInner = createTslContinuousWakeMaterial(uFireTime, uWakeStr, 0, isMobile);
  const tslWakeMid = createTslContinuousWakeMaterial(uFireTime, uWakeStr, 1, isMobile);
  const tslWakeOuter = createTslContinuousWakeMaterial(uFireTime, uWakeStr, 2, isMobile);

  // Sleek, flush windward compression blanket hugging RCC nose & flat belly (NO hanging cone!)
  let fireBowSheathMesh = null;
  if (tslFireBundle.isTsl && tslFireBundle.mat) {
    fireBowSheathMesh = new THREE.Mesh(
      createParabolicBowShockGeo(1.78, 1.98, 1.18, 0.56),
      tslFireBundle.mat
    );
    fireBowSheathMesh.position.set(0, -0.10, 0.08);
    fireBowSheathMesh.rotation.x = 0.04;
    fireBowSheathMesh.renderOrder = 4;
    hullFireGroup.add(fireBowSheathMesh);
  }

  // Continuous 3-Layer Volumetric Supersonic Fire-Wake Stream (ZERO beaded spheres, ZERO gaps!)
  let wakeCoreInnerMesh = null;
  let wakeCoreMidMesh = null;
  let wakeCoreOuterMesh = null;
  if (tslWakeInner.isTsl && tslWakeInner.mat) {
    wakeCoreInnerMesh = new THREE.Mesh(
      createContinuousWakeTubeGeo(22.0, 0.48, 1.25),
      tslWakeInner.mat
    );
    wakeCoreInnerMesh.position.set(0, -0.06, -0.22);
    wakeCoreInnerMesh.scale.set(1.22, 0.72, 1.0);
    wakeCoreInnerMesh.renderOrder = 4;
    reentryRig.add(wakeCoreInnerMesh);
  }
  if (tslWakeMid.isTsl && tslWakeMid.mat) {
    wakeCoreMidMesh = new THREE.Mesh(
      createContinuousWakeTubeGeo(30.0, 0.76, 2.05),
      tslWakeMid.mat
    );
    wakeCoreMidMesh.position.set(0, -0.06, -0.35);
    wakeCoreMidMesh.scale.set(1.26, 0.78, 1.0);
    wakeCoreMidMesh.renderOrder = 4;
    reentryRig.add(wakeCoreMidMesh);
  }
  if (tslWakeOuter.isTsl && tslWakeOuter.mat) {
    wakeCoreOuterMesh = new THREE.Mesh(
      createContinuousWakeTubeGeo(36.0, 1.08, 3.05),
      tslWakeOuter.mat
    );
    wakeCoreOuterMesh.position.set(0, -0.05, -0.52);
    wakeCoreOuterMesh.scale.set(1.24, 0.84, 1.0);
    wakeCoreOuterMesh.renderOrder = 3;
    reentryRig.add(wakeCoreOuterMesh);
  }

  // Tight incandescent nose-cap stagnation pinch tucked flush onto RCC nose tip (NO floating oval!)
  const noseHeatMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffd79a,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const noseHeatSprite = new THREE.Sprite(noseHeatMat);
  noseHeatSprite.position.set(0, -0.05, 1.72);
  noseHeatSprite.scale.set(0.72, 0.40, 1);
  noseHeatSprite.renderOrder = 4;
  hullFireGroup.add(noseHeatSprite);

  const atmoHeatBloomMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xff6218,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const atmoHeatBloom = new THREE.Sprite(atmoHeatBloomMat);
  atmoHeatBloom.position.set(0, -0.18, 0.42);
  atmoHeatBloom.scale.set(3.2, 1.55, 1);
  atmoHeatBloom.renderOrder = 3;
  hullFireGroup.add(atmoHeatBloom);

  // 1. 28 Close-In Windward Real-Fire Tongues strictly hugging RCC Belly & Wing Leading Edges
  //    (NEVER poke vertically upward above the dorsal Pearl Ceramic hull, ZERO rotation clipping!)
  const hullFlameCount = isMobile ? 16 : state.ultra ? 28 : 20;
  const hullFlames = [];
  for (let hf = 0; hf < hullFlameCount; hf++) {
    const fMat = new THREE.SpriteMaterial({
      map: fireTextures[hf % fireTextures.length],
      color: hf % 3 === 0 ? 0xffebc2 : hf % 3 === 1 ? 0xff942e : 0xe04210,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthWrite: false
    });
    const sp = new THREE.Sprite(fMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    hullFireGroup.add(sp);

    const side = hf % 2 === 0 ? 1 : -1;
    const isBellyCore = hf % 3 === 0;
    const spanT = hash2D(hf, 1.7);
    const startZ = isBellyCore ? (1.84 - spanT * 1.45) : (1.38 - spanT * 1.95);
    const startX = isBellyCore
      ? side * (spanT * 0.44 + (hash2D(hf, 3.9) - 0.5) * 0.14)
      : side * (0.36 + spanT * 1.46);
    const startY = isBellyCore
      ? (-0.12 - (1.0 - spanT) * 0.05)
      : (-0.07 - (1.0 - spanT) * 0.04);

    hullFlames.push({
      sprite: sp,
      mat: fMat,
      isBellyCore,
      startX,
      startY,
      startZ,
      phase: hf / hullFlameCount,
      speed: 2.85, // Uniform speed prevents clumping!
      travelDist: 1.85 + hash2D(hf, 2.9) * 1.55,
      driftX: side * (isBellyCore ? 0.14 : 0.28 + hash2D(hf, 6.7) * 0.24),
      baseSize: isBellyCore ? (0.46 + hash2D(hf, 9.2) * 0.26) : (0.36 + hash2D(hf, 9.2) * 0.28)
    });
  }

  // 2. 48 Uniform-Cadence Volumetric Supersonic Fire-Wake Billows (ZERO Gaps / ZERO Cotton-Balls!)
  //    Every puff moves at IDENTICAL flow velocity so the wake stays 100% cohesive & continuous!
  const wakePuffCount = isMobile ? 24 : state.ultra ? 48 : 34;
  const wakePuffs = [];
  for (let w = 0; w < wakePuffCount; w++) {
    const isSmokeTier = w % 6 === 5;
    const wMat = new THREE.SpriteMaterial({
      map: isSmokeTier ? (w % 2 === 0 ? cloudTexA : cloudTexB) : fireTextures[w % fireTextures.length],
      color: isSmokeTier
        ? 0x5c1814
        : w % 4 === 0
          ? 0xffdea6
          : w % 4 === 1
            ? 0xff7e22
            : 0xd6300c,
      transparent: true,
      opacity: 0.0,
      blending: isSmokeTier ? THREE.NormalBlending : THREE.AdditiveBlending,
      fog: false,
      depthWrite: false
    });
    const sp = new THREE.Sprite(wMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = isSmokeTier ? 3 : 4;
    reentryRig.add(sp);
    wakePuffs.push({
      sprite: sp,
      mat: wMat,
      isSmoke: isSmokeTier,
      phase: w / wakePuffCount,
      seedX: (hash2D(w, 2.7) - 0.5) * 1.35,
      seedY: (hash2D(w, 6.1) - 0.5) * 1.15,
      baseSize: isSmokeTier ? (1.65 + hash2D(w, 3.8) * 1.15) : (1.15 + hash2D(w, 3.8) * 0.92)
    });
  }

  // 3. 110 Razor-Fine Photographic Incandescent Ablation Micro-Embers
  const emberCount = isMobile ? 48 : state.ultra ? 110 : 68;
  const emberGeo = new THREE.PlaneGeometry(0.038, 0.52);
  emberGeo.rotateX(Math.PI / 2);
  const emberMat = new THREE.MeshBasicMaterial({
    map: microEmberTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const emberMesh = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
  emberMesh.frustumCulled = false;
  emberMesh.renderOrder = 4;
  reentryRig.add(emberMesh);

  const emberSeeds = [];
  for (let i = 0; i < emberCount; i++) {
    const ang = hash2D(i, 3.3) * Math.PI * 2.0;
    const rad = 0.25 + Math.pow(hash2D(i, 7.1), 1.35) * 1.55;
    emberSeeds.push({
      x: Math.cos(ang) * rad,
      y: Math.sin(ang) * rad * 0.62 - 0.16,
      phase: hash2D(i, 9.7),
      speed: 2.25 + hash2D(i, 5.5) * 1.85,
      size: 0.35 + hash2D(i, 2.3) * 0.65,
      turbFreq: 3.0 + hash2D(i, 4.1) * 4.5
    });
  }
  const emberDummy = new THREE.Object3D();

  // 4. Organic Volumetric Prandtl-Glauert Condensation Cloud Collar
  const sonicGroup = new THREE.Group();
  sonicGroup.visible = true;
  sonicGroup.scale.setScalar(0.0001);
  reentryRig.add(sonicGroup);

  const vaporCollarCount = isMobile ? 16 : 28;
  const vaporCollarPuffs = [];
  for (let vc = 0; vc < vaporCollarCount; vc++) {
    const vcMat = new THREE.SpriteMaterial({
      map: vc % 2 === 0 ? cloudTexA : cloudTexB,
      color: 0xf0f8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.NormalBlending,
      fog: false,
      depthWrite: false
    });
    const sp = new THREE.Sprite(vcMat);
    const ringLayer = vc % 2;
    const ang = (vc / vaporCollarCount) * Math.PI * 2.0;
    const rad = ringLayer === 0 ? (1.25 + hash2D(vc, 2.3) * 0.55) : (1.95 + hash2D(vc, 4.7) * 0.75);
    const zPos = ringLayer === 0 ? (-0.35 - hash2D(vc, 6.1) * 0.45) : (-1.15 - hash2D(vc, 8.3) * 0.85);
    sp.position.set(Math.cos(ang) * rad, Math.sin(ang) * rad * 0.72 + 0.04, zPos);
    const baseSz = ringLayer === 0 ? (1.55 + hash2D(vc, 1.9) * 0.85) : (2.15 + hash2D(vc, 3.3) * 1.15);
    sp.scale.setScalar(baseSz);
    sp.renderOrder = 4;
    sonicGroup.add(sp);
    vaporCollarPuffs.push({
      sprite: sp,
      mat: vcMat,
      ang,
      rad,
      zPos,
      baseSz,
      ringLayer,
      phase: hash2D(vc, 9.1) * Math.PI * 2.0
    });
  }

  const vaporDiscMat = new THREE.MeshBasicMaterial({
    map: vaporDiscTex,
    color: 0xf2f9ff,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const vaporDiscMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 5.2), vaporDiscMat);
  vaporDiscMesh.position.set(0, 0.04, -0.78);
  vaporDiscMesh.renderOrder = 4;
  sonicGroup.add(vaporDiscMesh);

  // 5. High-Altitude Blowing Alpine Snow-Mist Wind Shear Rushing Past Braking Airframe
  const alpineMistCount = isMobile ? 16 : state.ultra ? 36 : 22;
  const alpineMistPuffs = [];
  for (let am = 0; am < alpineMistCount; am++) {
    const amMat = new THREE.SpriteMaterial({
      map: am % 2 === 0 ? cloudTexA : cloudTexB,
      color: 0xeaf4ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.NormalBlending,
      fog: false,
      depthWrite: false
    });
    const sp = new THREE.Sprite(amMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    reentryRig.add(sp);
    alpineMistPuffs.push({
      sprite: sp,
      mat: amMat,
      phase: am / alpineMistCount,
      seedX: (hash2D(am, 4.1) - 0.5) * 2.0,
      seedY: (hash2D(am, 8.7) - 0.5) * 2.0,
      speed: 1.30 + hash2D(am, 1.9) * 0.78,
      baseScale: 2.3 + hash2D(am, 6.3) * 2.9
    });
  }

  // --------------------------------------------------------------------------
  // 6E. UPPER-STRATOSPHERE CLOUD BREACH DECK
  // --------------------------------------------------------------------------
  const breachDeckGroup = new THREE.Group();
  breachDeckGroup.visible = true;
  breachDeckGroup.scale.setScalar(0.0001);
  spaceGroup.add(breachDeckGroup);

  const breachClouds = [];
  for (let bc = 0; bc < 16; bc++) {
    const bMat = new THREE.SpriteMaterial({
      map: bc % 2 === 0 ? cloudTexA : cloudTexB,
      color: 0xeef5fc,
      transparent: true,
      opacity: 0.0,
      fog: false,
      depthWrite: false
    });
    const sp = new THREE.Sprite(bMat);
    const angle = (bc / 16) * Math.PI * 2.0;
    const rad = 4.2 + (bc % 4) * 6.2;
    sp.position.set(
      Math.cos(angle) * rad,
      (hash2D(bc, 5.1) - 0.5) * 7.8,
      (hash2D(bc, 8.3) - 0.5) * 28.0
    );
    const baseSz = 16.5 + (bc % 3) * 7.5;
    sp.scale.set(baseSz * 1.45, baseSz * 0.85, 1);
    sp.renderOrder = 5;
    breachDeckGroup.add(sp);
    breachClouds.push({ sprite: sp, mat: bMat, baseOp: 0.34 + (bc % 3) * 0.07 });
  }

  // Reusable scratch objects (ZERO per-frame GC allocations)
  const tmpAlignTarget = new THREE.Vector3();
  const tmpVelDir = new THREE.Vector3();
  const tmpSunPos = new THREE.Vector3();
  const tmpDummyObj = new THREE.Object3D();
  const tmpInvDroneQuat = new THREE.Quaternion();
  const tmpLocalFlowDir = new THREE.Vector3(0, 0.35, -0.94);

  // --------------------------------------------------------------------------
  // 6F. PUBLIC LIFECYCLE CONTROLLERS (100% COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function updateIdle({ dt, t, cameraPos, chargeProgress = 1.0 }) {
    spaceGroup.scale.setScalar(1.0);
    stationGroup.scale.setScalar(1.0);
    earthGroup.scale.setScalar(1.0);
    earthGroup.position.copy(SPACE_CONSTANTS.EARTH_CENTER);

    earthMesh.rotation.y += dt * 0.0032;
    cloudSphereMesh.rotation.y += dt * 0.0048;
    outerRingGroup.rotation.z = t * 0.14;

    if (cameraPos) {
      tmpSunPos.copy(cameraPos).addScaledVector(MASTER_SUN_VEC, 430.0);
      orbitalSunGroup.position.copy(tmpSunPos);
      orbitalSunGroup.scale.setScalar(1.0);
      orbSunCoreMat.opacity = 0.52;
      orbSunStreakMat.opacity = 0.30;
    }

    cloudSphereMat.opacity = 0.84;
    if (atmoInnerBundle.isTsl) {
      uAtmoInnerOp.value = 0.42;
      uAtmoOuterOp.value = 0.24;
    } else {
      atmoInnerMat.opacity = 0.24;
      atmoOuterMat.opacity = 0.14;
    }
    starMat.opacity = 0.88;

    for (let c = 0; c < dockClamps.length; c++) {
      dockClamps[c].pivot.rotation.z = 0.0;
    }

    for (let i = 0; i < runwayStrips.length; i++) {
      const rs = runwayStrips[i];
      const wave = 0.5 + 0.5 * Math.sin(t * 4.5 - rs.idx * 0.85);
      rs.mat.opacity = (0.18 + chargeProgress * 0.48) * (0.55 + wave * 0.45);
    }

    matServerWall.emissiveIntensity = 1.05 + 0.25 * Math.sin(t * 2.2) + chargeProgress * 0.25;
    bayLight.intensity = 1.0 + chargeProgress * 0.35;

    reentryRig.scale.setScalar(0.0001);
    hullFireGroup.scale.setScalar(0.0001);
    sonicGroup.scale.setScalar(0.0001);
    breachDeckGroup.scale.setScalar(0.0001);
  }

  function updateLaunch({
    dt,
    t,
    cameraPos,
    dronePos,
    droneQuat,
    velDir = null,
    clampRetract = 0.0,
    plungeProgress = 0.0,
    reentryHeat = 0.0,
    meteorTail = 0.0,
    sonicShock = 0.0,
    reentryBackdrop = 0.0,
    snowWindIntensity = 0.0,
    cloudBreach = 0.0,
    spaceFade = 1.0
  }) {
    const sf = Math.max(0.0, Math.min(1.0, spaceFade));
    const heat = Math.max(0.0, Math.min(1.0, reentryHeat));
    const mTail = Math.max(0.0, Math.min(1.0, meteorTail));
    const sShock = Math.max(0.0, Math.min(1.0, sonicShock));
    const sw = Math.max(0.0, Math.min(1.0, snowWindIntensity));
    const breach = Math.max(0.0, Math.min(1.0, cloudBreach));
    const plunge = Math.max(0.0, Math.min(1.0, plungeProgress));
    void reentryBackdrop;

    spaceGroup.scale.setScalar(1.0);

    // 1. Space Data Center Launch Bay Clamps & Runway Chase
    const stationActive = sf > 0.02;
    stationGroup.scale.setScalar(stationActive ? 1.0 : 0.0001);
    if (stationActive) {
      outerRingGroup.rotation.z = t * 0.22;
      const retractRad = Math.max(0.0, Math.min(1.0, clampRetract)) * 1.28;
      for (let c = 0; c < dockClamps.length; c++) {
        dockClamps[c].pivot.rotation.z = -dockClamps[c].sx * retractRad;
      }
      for (let i = 0; i < runwayStrips.length; i++) {
        const rs = runwayStrips[i];
        const wave = Math.pow(Math.max(0.0, Math.sin(t * 9.5 - rs.idx * 0.72)), 2.0);
        rs.mat.opacity = (0.35 + wave * 0.65) * sf;
      }
      bayLight.intensity = 1.25 * sf;
    } else {
      bayLight.intensity = 0.0;
    }

    // 2. Monumental 4K Satellite Earth Approach & Soft Rayleigh Limb
    if (sf > 0.01) {
      earthGroup.scale.setScalar(1.0);
      earthGroup.position.set(
        SPACE_CONSTANTS.EARTH_CENTER.x,
        SPACE_CONSTANTS.EARTH_CENTER.y - plunge * 26.0,
        SPACE_CONSTANTS.EARTH_CENTER.z - plunge * 18.0
      );
      earthMesh.rotation.y += dt * 0.0042;
      cloudSphereMesh.rotation.y += dt * 0.0060;
      cloudSphereMat.opacity = 0.84 * sf;

      if (atmoInnerBundle.isTsl) {
        uAtmoInnerOp.value = 0.42 * sf;
        uAtmoOuterOp.value = 0.24 * sf;
      } else {
        atmoInnerMat.opacity = 0.24 * sf;
        atmoOuterMat.opacity = 0.14 * sf;
      }
      starMat.opacity = 0.88 * sf;

      if (cameraPos) {
        tmpSunPos.copy(cameraPos).addScaledVector(MASTER_SUN_VEC, 430.0);
        orbitalSunGroup.position.copy(tmpSunPos);
        orbitalSunGroup.scale.setScalar(1.0);
        orbSunCoreMat.opacity = 0.52 * sf;
        orbSunStreakMat.opacity = 0.30 * sf;
      }
    } else {
      earthGroup.scale.setScalar(0.0001);
      orbitalSunGroup.scale.setScalar(0.0001);
      starMat.opacity = 0.0;
    }

    // 3. Re-Entry Real-Fire Rig + Continuous Wake + Micro-Embers + Prandtl-Glauert Vapor + Snow Shear
    const activeReentry = (heat > 0.01 || mTail > 0.01 || sShock > 0.01 || sw > 0.01) && dronePos;
    if (activeReentry) {
      reentryRig.scale.setScalar(1.0);
      reentryRig.position.copy(dronePos);

      if (velDir && velDir.lengthSq() > 0.0001) {
        tmpVelDir.copy(velDir).normalize();
        tmpAlignTarget.copy(dronePos).add(tmpVelDir);
        tmpDummyObj.position.copy(dronePos);
        tmpDummyObj.lookAt(tmpAlignTarget);
        reentryRig.quaternion.copy(tmpDummyObj.quaternion);
      } else if (droneQuat) {
        reentryRig.quaternion.copy(droneQuat);
      }

      // 3A. Airframe-Locked Windward Stagnation Core + 28 Belly & Leading-Edge Fire Tongues
      if (heat > 0.01 && droneQuat) {
        const flicker = 0.92 + 0.08 * Math.sin(t * 27.0);
        const hSq = Math.pow(heat, 1.15);

        hullFireGroup.scale.setScalar(1.0);
        hullFireGroup.position.copy(dronePos);
        hullFireGroup.quaternion.copy(droneQuat);

        if (velDir && velDir.lengthSq() > 0.0001) {
          tmpInvDroneQuat.copy(droneQuat).invert();
          tmpLocalFlowDir.copy(tmpVelDir).negate().applyQuaternion(tmpInvDroneQuat).normalize();
        } else {
          tmpLocalFlowDir.set(0, 0.32, -0.95).normalize();
        }

        uFireTime.value = t;
        uFireHeat.value = heat;
        if (fireBowSheathMesh) {
          fireBowSheathMesh.scale.set(0.96 + heat * 0.10, 0.34 + heat * 0.06, 0.98 + heat * 0.06);
        }

        noseHeatSprite.scale.set((0.92 + heat * 0.44) * flicker, (0.48 + heat * 0.24) * flicker, 1);
        noseHeatMat.opacity = Math.min(0.42, 0.40 * hSq * flicker);

        atmoHeatBloom.scale.set((2.6 + heat * 1.15) * flicker, (1.28 + heat * 0.52) * flicker, 1);
        atmoHeatBloomMat.opacity = Math.min(0.20, 0.19 * hSq);

        // Keep hull flames strictly windward & streaming AFT along RCC belly & wing leading edges
        // (Clamped so flames NEVER pierce vertically upward above the dorsal Pearl Ceramic hull!)
        for (let hf = 0; hf < hullFlameCount; hf++) {
          const fl = hullFlames[hf];
          const life = (fl.phase + t * fl.speed) % 1.0;
          const easeOut = 1.0 - Math.pow(1.0 - life, 1.5);
          const dist = life * fl.travelDist;

          const curZ = fl.startZ - dist;
          // Only allow flames to curl slightly upward AFTER clearing behind the wing trailing edge (z < -1.1)
          const aftRelease = Math.max(0.0, (-1.05 - curZ) * 0.24);
          const bellyY = fl.startY - (fl.isBellyCore ? 0.05 : 0.02) * (1.0 - life) + aftRelease;

          fl.sprite.position.set(
            fl.startX + fl.driftX * easeOut + Math.sin(t * 14.0 + hf) * 0.04 * life,
            bellyY,
            curZ
          );
          const sz = fl.baseSize * (0.52 + Math.sin(life * Math.PI) * 0.68) * (0.76 + heat * 0.34);
          fl.sprite.scale.set(sz * 1.12, sz * 1.12, 1);
          fl.mat.rotation = 0.0;

          const env = Math.sin(life * Math.PI) * (1.0 - life * 0.26);
          fl.mat.opacity = Math.min(0.36, env * 0.34 * heat * flicker);
        }
      } else {
        hullFireGroup.scale.setScalar(0.0001);
        uFireHeat.value = 0.0;
        if (fireBowSheathMesh) fireBowSheathMesh.scale.setScalar(0.0001);
        noseHeatMat.opacity = 0.0;
        atmoHeatBloomMat.opacity = 0.0;
        for (let hf = 0; hf < hullFlameCount; hf++) {
          hullFlames[hf].sprite.scale.setScalar(0.0001);
          hullFlames[hf].mat.opacity = 0.0;
        }
      }

      // 3B. Continuous 2-Layer TSL Volumetric Fire-Wake Core + Uniform-Cadence Billows + 110 Embers
      const wakeStrength = Math.max(heat * 0.92, mTail);
      uWakeStr.value = wakeStrength;
      if (wakeStrength > 0.01) {
        const tailScaleZ = 0.62 + mTail * 0.56;
        if (wakeCoreInnerMesh) {
          wakeCoreInnerMesh.scale.set(1.18 + heat * 0.18, 0.68 + heat * 0.14, tailScaleZ);
        }
        if (wakeCoreOuterMesh) {
          wakeCoreOuterMesh.scale.set(1.16 + mTail * 0.22, 0.76 + mTail * 0.16, tailScaleZ);
        }

        const tailLen = 17.5 + mTail * 15.5;
        const uniformFlowRate = 2.05;
        for (let w = 0; w < wakePuffCount; w++) {
          const pf = wakePuffs[w];
          // Uniform cadence -> evenly distributed continuous fire billows (ZERO dark empty gaps!)
          const life = (pf.phase + t * uniformFlowRate) % 1.0;
          const zBack = -0.95 - Math.pow(life, 1.12) * tailLen;
          const spread = 0.26 + life * life * (pf.isSmoke ? 1.85 : 1.15);
          const turbSwirl = Math.sin(t * 7.5 + w * 1.4 + life * 5.0) * (0.08 + life * 0.26);

          pf.sprite.position.set(
            pf.seedX * spread + turbSwirl,
            pf.seedY * spread * 0.54 - 0.12 + life * 0.18,
            zBack
          );
          const sz = pf.baseSize * (0.58 + life * (pf.isSmoke ? 1.85 : 1.38));
          pf.sprite.scale.set(sz * 1.18, sz * 1.08, 1);
          pf.mat.rotation = 0.0;

          const env = Math.sin(life * Math.PI) * Math.pow(1.0 - life, pf.isSmoke ? 0.42 : 0.72);
          pf.mat.opacity = env * (pf.isSmoke ? 0.18 : 0.24) * wakeStrength;
        }

        emberMat.opacity = Math.min(0.84, 0.78 * wakeStrength);
        for (let i = 0; i < emberCount; i++) {
          const es = emberSeeds[i];
          const life = (es.phase + t * es.speed) % 1.0;
          const zPos = 1.65 - life * (11.5 + mTail * 13.5);
          const jitter = Math.sin(t * es.turbFreq + i) * 0.14 * life;
          emberDummy.position.set(
            es.x * (0.65 + life * 0.95) + jitter,
            es.y * (0.65 + life * 0.85) + life * 0.28,
            zPos
          );
          emberDummy.rotation.set(0, 0, 0);
          const fade = Math.sin(life * Math.PI);
          emberDummy.scale.set(
            es.size * 0.75,
            1.0,
            Math.max(0.0001, es.size * (0.75 + mTail * 1.35) * fade)
          );
          emberDummy.updateMatrix();
          emberMesh.setMatrixAt(i, emberDummy.matrix);
        }
        emberMesh.instanceMatrix.needsUpdate = true;
      } else {
        if (wakeCoreInnerMesh) wakeCoreInnerMesh.scale.setScalar(0.0001);
        if (wakeCoreOuterMesh) wakeCoreOuterMesh.scale.setScalar(0.0001);
        emberMat.opacity = 0.0;
        for (let w = 0; w < wakePuffCount; w++) {
          wakePuffs[w].sprite.scale.setScalar(0.0001);
          wakePuffs[w].mat.opacity = 0.0;
        }
      }

      // 3C. Organic Volumetric Prandtl-Glauert Vapor Cloud Collar
      if (sShock > 0.01) {
        sonicGroup.scale.setScalar(1.0);
        const collarBreath = 0.94 + 0.06 * Math.sin(t * 10.0);

        for (let vc = 0; vc < vaporCollarCount; vc++) {
          const vp = vaporCollarPuffs[vc];
          const rotA = vp.ang + t * (vp.ringLayer === 0 ? 0.55 : -0.38);
          const expand = (0.78 + sShock * 0.34) * collarBreath;
          vp.sprite.position.set(
            Math.cos(rotA) * vp.rad * expand,
            Math.sin(rotA) * vp.rad * 0.72 * expand + 0.04,
            vp.zPos - sShock * (vp.ringLayer === 0 ? 0.18 : 0.52)
          );
          const puffScale = vp.baseSz * (0.72 + sShock * 0.48);
          vp.sprite.scale.set(puffScale * 1.18, puffScale * 0.92, 1);
          vp.mat.rotation = vp.phase + t * 0.45;
          vp.mat.opacity = (vp.ringLayer === 0 ? 0.30 : 0.20) * sShock;
        }

        vaporDiscMesh.scale.setScalar((0.74 + sShock * 0.38) * collarBreath);
        vaporDiscMesh.rotation.z = t * 0.24;
        vaporDiscMat.opacity = 0.26 * sShock;
      } else {
        sonicGroup.scale.setScalar(0.0001);
        vaporDiscMat.opacity = 0.0;
        for (let vc = 0; vc < vaporCollarCount; vc++) {
          vaporCollarPuffs[vc].mat.opacity = 0.0;
        }
      }

      // 3D. High-Altitude Blowing Alpine Snow-Mist Wind Shear Rushing Past Braking Airframe
      if (sw > 0.01) {
        for (let am = 0; am < alpineMistCount; am++) {
          const mp = alpineMistPuffs[am];
          const life = (mp.phase + t * mp.speed) % 1.0;
          const zStream = 7.4 - life * 24.0;
          const lateral = (1.6 + life * 4.4) * mp.seedX;
          const vert = (0.7 + life * 2.5) * mp.seedY + 0.4 * life;
          mp.sprite.position.set(lateral, vert, zStream);

          const sc = mp.baseScale * (0.55 + life * 1.48);
          mp.sprite.scale.set(sc * 1.48, sc * 0.80, 1.0);

          const fade = Math.sin(life * Math.PI) * (1.0 - life * 0.3);
          mp.mat.opacity = fade * 0.28 * sw;
        }
      } else {
        for (let am = 0; am < alpineMistCount; am++) {
          alpineMistPuffs[am].sprite.scale.setScalar(0.0001);
          alpineMistPuffs[am].mat.opacity = 0.0;
        }
      }
    } else {
      reentryRig.scale.setScalar(0.0001);
      hullFireGroup.scale.setScalar(0.0001);
      sonicGroup.scale.setScalar(0.0001);
      uFireHeat.value = 0.0;
      uWakeStr.value = 0.0;
      if (fireBowSheathMesh) fireBowSheathMesh.scale.setScalar(0.0001);
      if (wakeCoreInnerMesh) wakeCoreInnerMesh.scale.setScalar(0.0001);
      if (wakeCoreOuterMesh) wakeCoreOuterMesh.scale.setScalar(0.0001);
      noseHeatMat.opacity = 0.0;
      atmoHeatBloomMat.opacity = 0.0;
      emberMat.opacity = 0.0;
      vaporDiscMat.opacity = 0.0;
      for (let hf = 0; hf < hullFlameCount; hf++) {
        hullFlames[hf].sprite.scale.setScalar(0.0001);
        hullFlames[hf].mat.opacity = 0.0;
      }
      for (let w = 0; w < wakePuffCount; w++) {
        wakePuffs[w].sprite.scale.setScalar(0.0001);
        wakePuffs[w].mat.opacity = 0.0;
      }
      for (let vc = 0; vc < vaporCollarCount; vc++) {
        vaporCollarPuffs[vc].mat.opacity = 0.0;
      }
      for (let am = 0; am < alpineMistCount; am++) {
        alpineMistPuffs[am].sprite.scale.setScalar(0.0001);
        alpineMistPuffs[am].mat.opacity = 0.0;
      }
    }

    // 4. Stratosphere Cloud Breach Deck
    if (breach > 0.01 && dronePos) {
      breachDeckGroup.scale.setScalar(1.0);
      breachDeckGroup.position.set(dronePos.x, dronePos.y - 1.5, dronePos.z - 6.0);
      for (let bc = 0; bc < breachClouds.length; bc++) {
        breachClouds[bc].mat.opacity = breachClouds[bc].baseOp * breach;
      }
    } else {
      breachDeckGroup.scale.setScalar(0.0001);
      for (let bc = 0; bc < breachClouds.length; bc++) {
        breachClouds[bc].mat.opacity = 0.0;
      }
    }
  }

  function updateCinema() {
    spaceGroup.scale.setScalar(0.0001);
    bayLight.intensity = 0.0;
  }

  function dispose() {
    isDisposed = true;
    try {
      rackTextures.albedoTex.dispose();
      rackTextures.emissiveTex.dispose();
      signTex.dispose();
      solarTex.dispose();
      earthBundle.dayTex.dispose();
      earthBundle.roughTex.dispose();
      earthBundle.nightTex.dispose();
      orbitalCloudTex.dispose();
      cloudTexA.dispose();
      cloudTexB.dispose();
      vaporDiscTex.dispose();
      sunStreakTex.dispose();
      fireFlameTexA.dispose();
      fireFlameTexB.dispose();
      fireFlameTexC.dispose();
      fireFlameTexD.dispose();
      microEmberTex.dispose();
      spaceGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) obj.material.dispose();
      });
    } catch (_) {}
  }

  return {
    spaceGroup,
    updateIdle,
    updateLaunch,
    updateCinema,
    hide: updateCinema,
    dispose
  };
}
