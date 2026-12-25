/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6.5 of 10 — Pure 1,550 nm FSO
 *           Optical Ground Station (OGS), Adaptive Optics, PAT Tracking,
 *           Modular Space Data Center & WebGPU TSL Volumetric Fire/Laser Engine)
 * Build   : BUILD 15:35 (100% Complete — Zero RF / Zero Parabolic Dish)
 * Purpose : Hyper-realistic, physically grounded end-to-end 1,550 nm Free-Space
 *           Optics (FSO) Space Telecom architecture (100 Gbps – multi-Tbps):
 *             1. Subterranean 1,550 nm Optical Fiber Backbone from Medical User
 *                Hub -> High-Altitude Clear-Sky Optical Ground Station (OGS)
 *             2. Glass-Walled Adaptive Optics & PAT Coudé Optical Bench:
 *                  • Real-time Wavefront Sensor measuring atmospheric distortion
 *                  • Live-actuating 19-Segment Hexagonal Deformable Mirror (DM)
 *                    deforming in real time to cancel thermal turbulence
 *                  • High-Speed Voice-Coil Fast Steering Mirrors (FSM) for
 *                    microradian (µrad) PAT beam stabilization
 *             3. Hero Observatory Optical Ground Station (OGS):
 *                  • Ribbed Geodesic Dome with open shutters exposing a Large-
 *                    Aperture Concave Primary Mirror Telescope tracking LEO
 *                    satellites moving at 27,000 km/h
 *                  • Narrow PAT Acquisition Beacon Laser locking onto Gateway Sat
 *                  • WebGPU TSL 3D Volumetric 1,550 nm Infrared Uplink Laser
 *             4. 2K Real-Satellite ESRI Earth + Rayleigh Atmosphere Halo
 *             5. Realistic Modular LEO Space Data Center (ZERO heart hologram!):
 *                  • All-Optical Gateway Satellite + OISL Inter-Satellite Mesh
 *                  • Pressurized Compute Vaults, Gold Kapton MLI, Solar Arrays,
 *                    Ammonia Radiators & Precision OISL Gimbal Turrets
 *             6. Supercharged Return Downlink Laser + WebGPU TSL 3D Raymarched
 *                Volumetric Real-Fire Sheath plunging back to Mount Everest
 *                and colliding into the Diamond Crystal Heart!
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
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
  min,
  length,
  step
} from 'three/tsl';

// Unified Master Sun Vector (+0.76, +0.27, -0.34) locked to renderer.js & everestWorld.js
const MASTER_SUN_VEC = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

// Shared 3D Spatial Anchor Coordinates across OGS Observatory -> LEO Orbit -> Everest Entry
export const SPACE_CONSTANTS = Object.freeze({
  DOCK_BASE: new THREE.Vector3(0.0, 125.0, 250.0),
  TELEPORT_BASE: new THREE.Vector3(0.0, -4.5, 122.0),
  OGS_DOME_POS: new THREE.Vector3(-2.5, -4.5, 121.0),
  AO_PAT_LAB_POS: new THREE.Vector3(9.4, -4.5, 126.2),
  USER_HUB_POS: new THREE.Vector3(-42.0, -13.5, 166.0),
  GATEWAY_SAT_POS: new THREE.Vector3(-12.0, 152.0, 120.0),
  DATA_CENTER_POS: new THREE.Vector3(24.0, 162.0, 114.0),
  OPT_EMITTER_POS: new THREE.Vector3(-2.5, 2.3, 121.0),
  BEACON_EMITTER_POS: new THREE.Vector3(-1.1, 2.0, 121.4),
  EVEREST_RETURN_ENTRY: new THREE.Vector3(1.02, 19.3, 81.2)
});

// WGSL-Safe Descending Smoothstep (strictly enforces edge0 < edge1)
const revSmoothstep = (low, high, x) => float(1.0).sub(smoothstep(low, high, x));

// ============================================================================
// 1. DETERMINISTIC NOISE, CORS LOADER & 2K REAL-SATELLITE EARTH TEXTURES
// ============================================================================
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
    const nx = x * 1.92 - y * 0.72 + 4.3;
    const ny = x * 0.72 + y * 1.92 + 7.1;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return val;
}

function loadSpaceCorsImage(url, timeoutMs = 14000) {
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
        reject(new Error(`Earth tile error: ${url}`));
      }
    };
    img.src = url;
  });
}

function createSatelliteEarthTextures(isMobile = false) {
  const dayW = 2048;
  const dayH = 1024;

  const dayCv = document.createElement('canvas');
  dayCv.width = dayW;
  dayCv.height = dayH;
  const ctxD = dayCv.getContext('2d');

  // Crisp instant Frame-0 fallback painted at 512x256 and upscaled cleanly
  const lowW = 512;
  const lowH = 256;
  const tmp = document.createElement('canvas');
  tmp.width = lowW;
  tmp.height = lowH;
  const tctx = tmp.getContext('2d');
  const imgD = tctx.createImageData(lowW, lowH);
  const dd = imgD.data;

  for (let py = 0; py < lowH; py++) {
    const v = py / (lowH - 1);
    const lat = (0.5 - v) * 180.0;
    const absLat = Math.abs(lat);
    for (let px = 0; px < lowW; px++) {
      const u = px / (lowW - 1);
      const cont = spaceFbm2D(u * 6.4 + 1.3, v * 3.8 + 0.7, 4);
      const detail = spaceFbm2D(u * 18.0 - 2.1, v * 9.5 + 3.4, 3);
      const polarIce = Math.max(0.0, Math.min(1.0, (absLat - 72.0) / 10.0));
      const isLand = cont > 0.52 && absLat < 78.0;

      let r, g, b;
      if (polarIce > 0.45) {
        r = 224 + detail * 24;
        g = 234 + detail * 18;
        b = 246 + detail * 9;
      } else if (isLand) {
        const arid = Math.max(0.0, 1.0 - Math.abs(absLat - 26.0) / 18.0) * detail;
        r = 56 + arid * 92 + detail * 32;
        g = 86 + arid * 68 + detail * 28;
        b = 54 + arid * 38 + detail * 22;
      } else {
        const shelf = Math.max(0.0, Math.min(1.0, (cont - 0.40) / 0.12));
        r = 10 + shelf * 16 + detail * 8;
        g = 34 + shelf * 44 + detail * 14;
        b = 76 + shelf * 52 + detail * 22;
      }

      const idx = (py * lowW + px) * 4;
      dd[idx] = Math.round(Math.min(255, r));
      dd[idx + 1] = Math.round(Math.min(255, g));
      dd[idx + 2] = Math.round(Math.min(255, b));
      dd[idx + 3] = 255;
    }
  }
  tctx.putImageData(imgD, 0, 0);
  ctxD.imageSmoothingEnabled = true;
  ctxD.drawImage(tmp, 0, 0, dayW, dayH);

  const dayTex = new THREE.CanvasTexture(dayCv);
  dayTex.colorSpace = THREE.SRGBColorSpace;
  dayTex.wrapS = THREE.RepeatWrapping;
  dayTex.wrapT = THREE.ClampToEdgeWrapping;
  dayTex.anisotropy = isMobile ? 4 : 12;
  dayTex.needsUpdate = true;

  const roughCv = document.createElement('canvas');
  roughCv.width = 512;
  roughCv.height = 256;
  const ctxR = roughCv.getContext('2d');
  ctxR.fillStyle = '#888888';
  ctxR.fillRect(0, 0, 512, 256);

  const roughTex = new THREE.CanvasTexture(roughCv);
  roughTex.wrapS = THREE.RepeatWrapping;
  roughTex.wrapT = THREE.ClampToEdgeWrapping;
  roughTex.needsUpdate = true;

  const clW = isMobile ? 384 : 512;
  const clH = isMobile ? 192 : 256;
  const cloudCv = document.createElement('canvas');
  cloudCv.width = clW;
  cloudCv.height = clH;
  const ctxC = cloudCv.getContext('2d');
  const imgC = ctxC.createImageData(clW, clH);
  const cd = imgC.data;

  for (let py = 0; py < clH; py++) {
    const v = py / (clH - 1);
    const poleFade = Math.sin(v * Math.PI);
    for (let px = 0; px < clW; px++) {
      const u = px / (clW - 1);
      const wx = spaceFbm2D(u * 7.5 + 1.4, v * 4.2 - 0.8, 3) - 0.5;
      const wy = spaceFbm2D(u * 7.5 - 2.3, v * 4.2 + 3.1, 3) - 0.5;
      const band = spaceFbm2D((u + wx * 0.14) * 11.0, (v + wy * 0.14) * 6.5, 4);
      const wisp = spaceFbm2D(u * 24.0 + wx * 2.2, v * 12.0 + wy * 2.2, 3);
      const raw = (band * 0.72 + wisp * 0.28 - 0.45) / 0.42;
      const alpha = Math.max(0.0, Math.min(1.0, raw)) * (0.35 + 0.65 * poleFade);

      const idx = (py * clW + px) * 4;
      cd[idx] = 244;
      cd[idx + 1] = 249;
      cd[idx + 2] = 255;
      cd[idx + 3] = Math.round(Math.pow(alpha, 1.15) * 235);
    }
  }
  ctxC.putImageData(imgC, 0, 0);

  const cloudTex = new THREE.CanvasTexture(cloudCv);
  cloudTex.colorSpace = THREE.SRGBColorSpace;
  cloudTex.wrapS = THREE.RepeatWrapping;
  cloudTex.wrapT = THREE.ClampToEdgeWrapping;
  cloudTex.needsUpdate = true;

  return { dayCv, dayTex, roughCv, roughTex, cloudTex };
}

async function streamEsriEarthZoom(
  dayCv,
  dayTex,
  zoom,
  isDisposedFn,
  lonRange = [-180, 180],
  latRange = [-85.0511, 85.0511]
) {
  const nTiles = Math.pow(2, zoom);
  const lonToTx = (lon) => ((lon + 180.0) / 360.0) * nTiles;
  const latToTy = (lat) => {
    const clamped = Math.max(-85.0511, Math.min(85.0511, lat));
    const rad = (clamped * Math.PI) / 180.0;
    return ((1.0 - Math.log(Math.tan(rad) + 1.0 / Math.cos(rad)) / Math.PI) / 2.0) * nTiles;
  };
  const tyToLat = (ty) => {
    const n = Math.PI - (2.0 * Math.PI * ty) / nTiles;
    return (180.0 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  };

  const txMin = Math.max(0, Math.min(nTiles - 1, Math.floor(lonToTx(lonRange[0]))));
  const txMax = Math.max(0, Math.min(nTiles - 1, Math.floor(lonToTx(lonRange[1] - 0.0001))));
  const tyMin = Math.max(0, Math.min(nTiles - 1, Math.floor(latToTy(latRange[1]))));
  const tyMax = Math.max(0, Math.min(nTiles - 1, Math.floor(latToTy(latRange[0]))));

  const tasks = [];
  for (let ty = tyMin; ty <= tyMax; ty++) {
    for (let tx = txMin; tx <= txMax; tx++) {
      const tX = tx;
      const tY = ty;
      const url = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${zoom}/${tY}/${tX}`;
      tasks.push(() =>
        loadSpaceCorsImage(url, 14000).then((img) => ({ tx: tX, ty: tY, img }))
      );
    }
  }

  let cursor = 0;
  const results = new Array(tasks.length);
  const workerCount = Math.min(8, tasks.length);
  const workers = [];
  for (let w = 0; w < workerCount; w++) {
    workers.push(
      (async () => {
        while (cursor < tasks.length) {
          if (isDisposedFn && isDisposedFn()) return;
          const idx = cursor++;
          try {
            results[idx] = { status: 'fulfilled', value: await tasks[idx]() };
          } catch (err) {
            results[idx] = { status: 'rejected', reason: err };
          }
        }
      })()
    );
  }
  await Promise.all(workers);
  if (isDisposedFn && isDisposedFn()) return 0;

  const cw = dayCv.width;
  const ch = dayCv.height;
  const ctx = dayCv.getContext('2d');
  let loaded = 0;

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (!r || r.status !== 'fulfilled' || !r.value) continue;
    const { tx, ty, img } = r.value;

    const lonW = (tx / nTiles) * 360.0 - 180.0;
    const lonE = ((tx + 1) / nTiles) * 360.0 - 180.0;
    const latN = tyToLat(ty);
    const latS = tyToLat(ty + 1);

    const x0 = ((lonW + 180.0) / 360.0) * cw;
    const x1 = ((lonE + 180.0) / 360.0) * cw;
    const y0 = ((90.0 - latN) / 180.0) * ch;
    const y1 = ((90.0 - latS) / 180.0) * ch;

    ctx.drawImage(img, x0 - 0.5, y0 - 0.5, x1 - x0 + 1.0, y1 - y0 + 1.0);
    loaded++;
  }

  // Seamless Web Mercator polar-cap closure
  if (loaded > 0 && lonRange[0] <= -179 && lonRange[1] >= 179) {
    const northCapH = Math.ceil(((90.0 - 85.0) / 180.0) * ch);
    const northFeatherH = Math.ceil(((90.0 - 81.5) / 180.0) * ch);
    const southCapY = Math.floor(((90.0 + 85.0) / 180.0) * ch);
    const gNorth = ctx.createLinearGradient(0, 0, 0, northFeatherH);
    gNorth.addColorStop(0.0, 'rgba(14, 38, 68, 1.0)');
    gNorth.addColorStop(Math.min(0.95, northCapH / Math.max(1, northFeatherH)), 'rgba(18, 50, 84, 0.96)');
    gNorth.addColorStop(1.0, 'rgba(18, 50, 84, 0.0)');
    ctx.fillStyle = gNorth;
    ctx.fillRect(0, 0, cw, northFeatherH);

    const gSouth = ctx.createLinearGradient(0, southCapY, 0, ch);
    gSouth.addColorStop(0.0, 'rgba(220, 232, 245, 0.0)');
    gSouth.addColorStop(0.35, 'rgba(224, 236, 248, 0.95)');
    gSouth.addColorStop(1.0, '#edf4fc');
    ctx.fillStyle = gSouth;
    ctx.fillRect(0, southCapY, cw, ch - southCapY);
  }

  if (loaded > 0) dayTex.needsUpdate = true;
  return loaded;
}

function updateEarthRoughnessFromSatellite(dayCv, roughCv, roughTex) {
  try {
    const w = 256;
    const h = 128;
    const probe = document.createElement('canvas');
    probe.width = w;
    probe.height = h;
    const pctx = probe.getContext('2d', { willReadFrequently: true });
    pctx.drawImage(dayCv, 0, 0, w, h);
    const src = pctx.getImageData(0, 0, w, h).data;

    const out = pctx.createImageData(w, h);
    const dst = out.data;
    for (let i = 0; i < w * h; i++) {
      const o = i * 4;
      const r = src[o];
      const g = src[o + 1];
      const b = src[o + 2];
      const isOcean = b > r * 1.14 && b > g * 1.02 && r < 92;
      const roughVal = isOcean ? 92 : 226;
      dst[o] = roughVal;
      dst[o + 1] = roughVal;
      dst[o + 2] = roughVal;
      dst[o + 3] = 255;
    }
    pctx.putImageData(out, 0, 0);

    const rctx = roughCv.getContext('2d');
    rctx.imageSmoothingEnabled = true;
    rctx.drawImage(probe, 0, 0, roughCv.width, roughCv.height);
    roughTex.needsUpdate = true;
  } catch (_) {}
}

// ============================================================================
// 2. REALISTIC AEROSPACE & OBSERVATORY PBR TEXTURES (ZERO CARTOON SURFACES!)
// ============================================================================
function createWeatheredConcretePadTextures() {
  const s = 1024;
  const cvA = document.createElement('canvas');
  cvA.width = s;
  cvA.height = s;
  const ctxA = cvA.getContext('2d');

  const cvB = document.createElement('canvas');
  cvB.width = s;
  cvB.height = s;
  const ctxB = cvB.getContext('2d');

  ctxA.fillStyle = '#384250';
  ctxA.fillRect(0, 0, s, s);
  ctxB.fillStyle = '#808080';
  ctxB.fillRect(0, 0, s, s);

  // Alpine weathered reinforced concrete expansion slabs + snow-frost crevices
  const grid = 8;
  const step = s / grid;
  for (let gy = 0; gy < grid; gy++) {
    for (let gx = 0; gx < grid; gx++) {
      const n = spaceHash2D(gx * 3.7, gy * 5.3);
      const v = Math.round(52 + n * 24);
      ctxA.fillStyle = `rgb(${v}, ${v + 5}, ${v + 12})`;
      ctxA.fillRect(gx * step + 3, gy * step + 3, step - 6, step - 6);

      ctxA.strokeStyle = 'rgba(18, 24, 34, 0.72)';
      ctxA.lineWidth = 4;
      ctxA.strokeRect(gx * step + 2, gy * step + 2, step - 4, step - 4);

      ctxB.fillStyle = '#9a9a9a';
      ctxB.fillRect(gx * step + 3, gy * step + 3, step - 6, step - 6);
      ctxB.strokeStyle = '#282828';
      ctxB.lineWidth = 5;
      ctxB.strokeRect(gx * step + 2, gy * step + 2, step - 4, step - 4);
    }
  }

  // Subtle frost dust & aggregate grit
  for (let i = 0; i < 1400; i++) {
    const px = spaceHash2D(i, 1.3) * s;
    const py = spaceHash2D(i, 4.9) * s;
    const rad = 1 + spaceHash2D(i, 7.1) * 5;
    const frost = spaceHash2D(i, 9.3) > 0.72;
    ctxA.fillStyle = frost ? 'rgba(215, 232, 248, 0.14)' : 'rgba(20, 28, 38, 0.16)';
    ctxA.fillRect(px, py, rad, rad);
  }

  // OGS Optical Safety Perimeter Rings (Emerald PAT & Cyan 1,550 nm FSO Zone)
  ctxA.strokeStyle = 'rgba(52, 211, 153, 0.45)';
  ctxA.lineWidth = 5;
  ctxA.beginPath();
  ctxA.arc(s * 0.5, s * 0.5, s * 0.44, 0, Math.PI * 2);
  ctxA.stroke();

  ctxA.strokeStyle = 'rgba(125, 211, 252, 0.46)';
  ctxA.lineWidth = 4;
  ctxA.beginPath();
  ctxA.arc(s * 0.5, s * 0.5, s * 0.21, 0, Math.PI * 2);
  ctxA.stroke();

  const albedoTex = new THREE.CanvasTexture(cvA);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.anisotropy = 12;
  albedoTex.needsUpdate = true;

  const bumpTex = new THREE.CanvasTexture(cvB);
  bumpTex.anisotropy = 8;
  bumpTex.needsUpdate = true;

  return { albedoTex, bumpTex };
}

function createPrimaryMirrorTexture() {
  const s = 512;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');

  // High-reflectivity aluminized low-expansion quartz observatory mirror
  const g = ctx.createRadialGradient(s * 0.5, s * 0.5, 18, s * 0.5, s * 0.5, s * 0.5);
  g.addColorStop(0.00, '#101826');
  g.addColorStop(0.14, '#1b273a');
  g.addColorStop(0.16, '#dbeafe');
  g.addColorStop(0.55, '#f4f9ff');
  g.addColorStop(0.86, '#bae6fd');
  g.addColorStop(1.00, '#64748b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);

  // Precision hexagonal mirror substrate micro-seams
  ctx.strokeStyle = 'rgba(30, 58, 95, 0.28)';
  ctx.lineWidth = 2;
  for (let r = 80; r <= 240; r += 80) {
    ctx.beginPath();
    ctx.arc(s * 0.5, s * 0.5, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(s * 0.5 + Math.cos(a) * 42, s * 0.5 + Math.sin(a) * 42);
    ctx.lineTo(s * 0.5 + Math.cos(a) * 252, s * 0.5 + Math.sin(a) * 252);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createWavefrontSensorTexture() {
  const s = 512;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');

  ctx.fillStyle = '#06101e';
  ctx.fillRect(0, 0, s, s);

  // Shack-Hartmann Adaptive Optics lenslet grid & real-time wavefront phase dots
  const step = 32;
  for (let y = 16; y < s; y += step) {
    for (let x = 16; x < s; x += step) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.28)';
      ctx.lineWidth = 1;
      ctx.strokeRect(x - 14, y - 14, 28, 28);

      const dx = (spaceHash2D(x * 0.13, y * 0.19) - 0.5) * 6.0;
      const dy = (spaceHash2D(y * 0.21, x * 0.11) - 0.5) * 6.0;
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(x + dx, y + dy, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createGoldMliFoilTextures() {
  const s = 512;
  const cvA = document.createElement('canvas');
  cvA.width = s;
  cvA.height = s;
  const ctxA = cvA.getContext('2d');

  const cvB = document.createElement('canvas');
  cvB.width = s;
  cvB.height = s;
  const ctxB = cvB.getContext('2d');

  const imgA = ctxA.createImageData(s, s);
  const imgB = ctxB.createImageData(s, s);
  const dA = imgA.data;
  const dB = imgB.data;

  // Crinkled real NASA/ESA Gold Kapton Multi-Layer Insulation (MLI) thermal foil
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const crinkle = spaceFbm2D(x * 0.055, y * 0.055, 4);
      const sharp = Math.abs(spaceNoise2D(x * 0.14, y * 0.14) * 2.0 - 1.0);
      const v = clamp01(crinkle * 0.65 + sharp * 0.35);
      const idx = (y * s + x) * 4;
      dA[idx] = Math.round(168 + v * 78);
      dA[idx + 1] = Math.round(118 + v * 68);
      dA[idx + 2] = Math.round(28 + v * 36);
      dA[idx + 3] = 255;

      const bVal = Math.round(v * 255);
      dB[idx] = bVal;
      dB[idx + 1] = bVal;
      dB[idx + 2] = bVal;
      dB[idx + 3] = 255;
    }
  }
  ctxA.putImageData(imgA, 0, 0);
  ctxB.putImageData(imgB, 0, 0);

  const albedoTex = new THREE.CanvasTexture(cvA);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.RepeatWrapping;
  albedoTex.anisotropy = 8;

  const bumpTex = new THREE.CanvasTexture(cvB);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;

  return { albedoTex, bumpTex };
}

function createSolarArrayTexture() {
  const w = 1024;
  const h = 512;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0.0, '#071836');
  g.addColorStop(0.5, '#0c2c5e');
  g.addColorStop(1.0, '#051228');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  // Silicon photovoltaic wafer sub-cells & silver busbars
  ctx.strokeStyle = 'rgba(135, 206, 250, 0.32)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= w; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 0; y <= h; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(218, 165, 32, 0.72)';
  ctx.lineWidth = 5;
  ctx.strokeRect(3, 3, w - 6, h - 6);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 12;
  return tex;
}

function createOrbitalRadiatorTexture() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d');

  ctx.fillStyle = '#e5edf7';
  ctx.fillRect(0, 0, 512, 512);

  // ISS-style louvered ammonia heat-rejection radiator channels
  for (let y = 0; y < 512; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? '#cdd8e6' : '#f4f8fd';
    ctx.fillRect(0, y, 512, 12);
    ctx.fillStyle = '#8b9cb2';
    ctx.fillRect(0, y + 12, 512, 4);
  }
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 506, 506);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createOrbitalServerVaultTextures() {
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

  ctxA.fillStyle = '#121a27';
  ctxA.fillRect(0, 0, w, h);
  ctxE.fillStyle = '#000000';
  ctxE.fillRect(0, 0, w, h);

  const bays = 8;
  const bw = w / bays;
  for (let b = 0; b < bays; b++) {
    const x0 = b * bw;
    ctxA.fillStyle = '#2a374b';
    ctxA.fillRect(x0 + 2, 6, 8, h - 12);
    ctxA.fillRect(x0 + bw - 10, 6, 8, h - 12);
    ctxA.fillStyle = '#0b111c';
    ctxA.fillRect(x0 + 12, 14, bw - 24, h - 28);

    const rows = 24;
    const rh = (h - 36) / rows;
    for (let r = 0; r < rows; r++) {
      const y = 18 + r * rh;
      ctxA.fillStyle = r % 2 === 0 ? '#182436' : '#131d2c';
      ctxA.fillRect(x0 + 14, y + 1, bw - 28, rh - 2.5);

      const hRnd = spaceHash2D(b * 4.7, r * 6.3);
      if (hRnd > 0.25) {
        const col = hRnd > 0.90 ? '#f59e0b' : hRnd > 0.52 ? '#38bdf8' : '#34d399';
        ctxE.fillStyle = col;
        ctxE.fillRect(x0 + 18, y + rh * 0.40, 5, 2.5);
        if (r % 4 === 1 && hRnd > 0.45) {
          ctxE.fillStyle = 'rgba(56, 189, 248, 0.55)';
          ctxE.fillRect(x0 + 28, y + rh * 0.44, bw - 54, 1.8);
        }
      }
    }
  }

  const albedoTex = new THREE.CanvasTexture(cvA);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.anisotropy = 8;

  const emissiveTex = new THREE.CanvasTexture(cvE);
  emissiveTex.colorSpace = THREE.SRGBColorSpace;
  emissiveTex.wrapS = THREE.RepeatWrapping;
  emissiveTex.anisotropy = 8;

  return { albedoTex, emissiveTex };
}

function createMicroEmberStreakTexture() {
  const cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 64, 256);

  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.00, 'rgba(255, 92, 14, 0.0)');
  g.addColorStop(0.28, 'rgba(255, 138, 28, 0.56)');
  g.addColorStop(0.80, 'rgba(255, 212, 114, 0.96)');
  g.addColorStop(0.94, 'rgba(255, 248, 224, 1.0)');
  g.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');

  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(32, 128, 7.0, 118, 0, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

function createEarthRayleighHaloTexture() {
  const size = 512;
  const cv = document.createElement('canvas');
  cv.width = size;
  cv.height = size;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(size, size);
  const d = img.data;

  const rEdge = 0.76;
  const rOuter = 0.985;
  const smoothstep01 = (e0, e1, x) => {
    const t = Math.max(0.0, Math.min(1.0, (x - e0) / (e1 - e0)));
    return t * t * (3.0 - 2.0 * t);
  };

  for (let py = 0; py < size; py++) {
    const ny = (py / (size - 1)) * 2.0 - 1.0;
    for (let px = 0; px < size; px++) {
      const nx = (px / (size - 1)) * 2.0 - 1.0;
      const r = Math.hypot(nx, ny);
      const idx = (py * size + px) * 4;

      if (r >= rOuter || r < 0.68) {
        d[idx] = 0; d[idx + 1] = 0; d[idx + 2] = 0; d[idx + 3] = 0;
        continue;
      }

      const cosSun = nx / Math.max(0.0001, r);
      const sunDay = smoothstep01(-0.34, 0.56, cosSun);
      const terminator = Math.exp(-Math.pow((cosSun + 0.04) / 0.25, 2.0));
      const sunWeight = 0.14 + 0.86 * sunDay;

      const h = Math.max(0.0, (r - rEdge) / (rOuter - rEdge));
      const innerGuard = smoothstep01(0.68, 0.745, r);
      const outerZero = 1.0 - smoothstep01(0.89, rOuter, r);

      const innerRim = Math.exp(-h * 11.8);
      const midGlow = Math.exp(-h * 4.5);
      const outerHalo = Math.exp(-h * 2.15) * (1.0 - h) * (1.0 - h);

      const density =
        (innerRim * 0.54 + midGlow * 0.44 + outerHalo * 0.16) *
        innerGuard *
        outerZero *
        sunWeight;

      const wInner = innerRim * 0.62;
      const wMid = midGlow * 0.52;
      const wOuter = outerHalo * 0.28;
      const wSum = Math.max(0.0001, wInner + wMid + wOuter);

      let cr = (210 * wInner + 66 * wMid + 18 * wOuter) / wSum;
      let cg = (239 * wInner + 162 * wMid + 74 * wOuter) / wSum;
      let cb = (255 * wInner + 255 * wMid + 196 * wOuter) / wSum;

      const termMix = terminator * innerRim * 0.34;
      cr = cr * (1.0 - termMix) + 255 * termMix;
      cg = cg * (1.0 - termMix) + 196 * termMix;
      cb = cb * (1.0 - termMix) + 138 * termMix;

      d[idx] = Math.round(Math.min(255, cr));
      d[idx + 1] = Math.round(Math.min(255, cg));
      d[idx + 2] = Math.round(Math.min(255, cb));
      d[idx + 3] = Math.round(Math.max(0.0, Math.min(1.0, density)) * 242);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.generateMipmaps = false;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
}

// ============================================================================
// 3. WEBGPU TSL 3D RAYMARCHED VOLUMETRIC LASER & REAL-FIRE PLASMA SHADERS
//    100% WGSL-safe (edge0 < edge1) & MacBook/Desktop 60 FPS Optimized!
// ============================================================================
function tslVolumetricGyroid3D(p) {
  const g1 = dot(sin(p), cos(vec3(p.y, p.z, p.x)));
  const p2 = p
    .mul(2.05)
    .add(vec3(g1.mul(0.86), g1.mul(-0.70), g1.mul(0.78)));
  const g2 = dot(sin(p2), cos(vec3(p2.y, p2.z, p2.x)));
  return clamp(g1.mul(0.56).add(g2.mul(0.44)).mul(0.35).add(0.5), 0.0, 1.0);
}

/**
 * IMAX 3D Raymarched Volumetric Optical Laser + Plasma Fire Beam (WebGPU TSL):
 *   • Renders inside a unit-normalized local bounding box X:[-1,1], Y:[-0.5,0.5], Z:[-1,1]
 *   • Supports smooth transition between:
 *       uFireMix = 0.0 -> Pure 1550nm Cyan-White Optical Laser with high-speed photonic packets
 *       uFireMix = 1.0 -> Supercharged Atmospheric Re-Entry Real-Fire Plasma Beam
 *                         (White-Gold Core -> Blazing Solar Amber -> Crimson Volumetric Curls!)
 */
function createTslVolumetricBeamMaterial({
  uTime,
  uPower,
  uFireMix,
  uFlowDir,
  uCamLocal,
  coreColorHex = 0x38bdf8,
  isMobile = false
}) {
  if (isMobile) return { mat: null, isTsl: false };
  try {
    const boxMin = vec3(-1.0, -0.5, -1.0);
    const boxMax = vec3(1.0, 0.5, 1.0);

    const ro = uCamLocal;
    const rayVec = positionLocal.sub(ro);
    const tEnd = max(float(0.001), length(rayVec));
    const rd = rayVec.div(tEnd);

    const safeInv = (c) => {
      const sgn = step(float(0.0), c).mul(2.0).sub(1.0);
      return float(1.0).div(sgn.mul(max(abs(c), float(0.0001))));
    };
    const invRd = vec3(safeInv(rd.x), safeInv(rd.y), safeInv(rd.z));

    const t0 = boxMin.sub(ro).mul(invRd);
    const t1 = boxMax.sub(ro).mul(invRd);
    const tSmall = min(t0, t1);
    const tNear = max(max(tSmall.x, tSmall.y), tSmall.z);
    const tStart = max(float(0.0), tNear);
    const marchLen = max(float(0.0001), tEnd.sub(tStart));

    // 8 smooth dithered volumetric raymarch steps -> zero slicing artifacts at silky 60 FPS!
    const STEPS = 8;
    const ds = marchLen.div(float(STEPS));

    const dither = fract(
      sin(dot(positionLocal.xz.add(vec2(positionLocal.y, uTime.mul(0.13))), vec2(12.9898, 78.233))).mul(
        43758.5453
      )
    );

    const cOptBase = new THREE.Color(coreColorHex);
    const cLaserOuter = vec3(cOptBase.r, cOptBase.g, cOptBase.b);
    const cLaserCore = vec3(1.55, 1.72, 1.85);
    const cFireSmoke = vec3(0.42, 0.05, 0.015);
    const cFireCrimson = vec3(1.12, 0.16, 0.02);
    const cFireAmber = vec3(1.42, 0.58, 0.08);
    const cFireGold = vec3(1.75, 1.38, 0.84);

    let accCol = vec3(0.0, 0.0, 0.0);
    let trans = float(1.0);

    for (let i = 0; i < STEPS; i++) {
      const frac = float(i).add(float(0.25).add(dither.mul(0.50))).div(float(STEPS));
      const p = ro.add(rd.mul(tStart.add(marchLen.mul(frac))));

      const yNorm = p.y.add(0.5);
      const endFade = smoothstep(0.0, 0.05, yNorm).mul(revSmoothstep(0.95, 1.0, yNorm));
      const rRaw = length(vec2(p.x, p.z));
      const boxSafe = revSmoothstep(0.76, 0.99, rRaw);

      // 3D Swirling Gyroid Turbulence racing along beam axis (+1 upward or -1 downward)
      const flowSpeed = uTime.mul(14.0).mul(uFlowDir);
      const flowP = vec3(
        p.x.mul(4.2),
        p.y.mul(18.0).sub(flowSpeed),
        p.z.mul(4.2)
      );
      const turb = tslVolumetricGyroid3D(flowP);
      const filaments = pow(max(float(0.0001), turb), float(1.38));

      // High-speed photonic data pulse packets streaking through the volumetric sheath
      const pulseWave = pow(
        max(float(0.0001), sin(yNorm.mul(36.0).sub(uTime.mul(18.0).mul(uFlowDir))).mul(0.5).add(0.5)),
        float(5.0)
      );

      // Laser stays razor-tight; Fire-Sheath swells into turbulent billowing plasma curls
      const radialWarp = turb.sub(0.5).mul(mix(float(0.16), float(0.52), uFireMix));
      const rEff = max(float(0.0), rRaw.add(radialWarp));

      const laserCore = exp(rRaw.mul(rRaw).mul(-42.0)).mul(float(1.15).add(pulseWave.mul(0.85)));
      const plasmaSheath = exp(rEff.mul(rEff).mul(mix(float(-9.5), float(-4.2), uFireMix))).mul(
        mix(float(0.45).add(turb.mul(0.55)), float(0.25).add(filaments.mul(1.15)), uFireMix)
      );

      const stepDens = max(
        float(0.0),
        laserCore.mul(1.55).add(plasmaSheath.mul(1.10)).mul(endFade).mul(boxSafe).mul(uPower).mul(2.15)
      );

      // Blend pure 1550nm Optical Laser palette with 1,800°C Blackbody Real-Fire Plasma
      const laserCol = mix(cLaserOuter, cLaserCore, clamp(laserCore.mul(0.95).add(pulseWave.mul(0.35)), 0.0, 1.0));

      const fireTemp = clamp(
        laserCore.mul(0.82).add(filaments.mul(0.75)).add(pulseWave.mul(0.26)),
        0.0,
        1.0
      );
      let fireCol = mix(cFireSmoke, cFireCrimson, smoothstep(0.06, 0.34, fireTemp));
      fireCol = mix(fireCol, cFireAmber, smoothstep(0.30, 0.68, fireTemp));
      fireCol = mix(fireCol, cFireGold, smoothstep(0.68, 0.96, fireTemp));

      const emitCol = mix(laserCol, fireCol, uFireMix);

      const stepAlpha = float(1.0).sub(exp(stepDens.mul(ds).negate()));
      accCol = accCol.add(emitCol.mul(stepAlpha).mul(trans));
      trans = trans.mul(float(1.0).sub(stepAlpha));
    }

    const finalAlpha = clamp(float(1.0).sub(trans), 0.0, 0.94);
    const finalCol = accCol.div(max(finalAlpha, float(0.001)));

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.NormalBlending,
      fog: false
    });
    mat.colorNode = finalCol;
    mat.opacityNode = finalAlpha;
    return { mat, isTsl: true };
  } catch (err) {
    console.warn('[spaceDataCenter] TSL Volumetric Beam fallback active:', err);
    return { mat: null, isTsl: false };
  }
}

/**
 * IMAX 3D Raymarched Volumetric Real-Fire Atmospheric Entry Head & Wake (WebGPU TSL):
 *   • Wraps the high-energy Return Downlink Energy Comet as it punches through
 *     Earth's stratosphere toward Mount Everest and the Diamond Crystal Heart!
 */
function createTslVolumetricReturnFireHeadMaterial(uTime, uHeat, uCamLocal, isMobile = false) {
  if (isMobile) return { mat: null, isTsl: false };
  try {
    const boxMin = vec3(-3.80, -3.20, -22.00);
    const boxMax = vec3(3.80, 3.20, 2.80);

    const ro = uCamLocal;
    const rayVec = positionLocal.sub(ro);
    const tEnd = max(float(0.001), length(rayVec));
    const rd = rayVec.div(tEnd);

    const safeInv = (c) => {
      const sgn = step(float(0.0), c).mul(2.0).sub(1.0);
      return float(1.0).div(sgn.mul(max(abs(c), float(0.0001))));
    };
    const invRd = vec3(safeInv(rd.x), safeInv(rd.y), safeInv(rd.z));

    const t0 = boxMin.sub(ro).mul(invRd);
    const t1 = boxMax.sub(ro).mul(invRd);
    const tSmall = min(t0, t1);
    const tNear = max(max(tSmall.x, tSmall.y), tSmall.z);
    const tStart = max(float(0.0), tNear);
    const marchLen = max(float(0.0001), tEnd.sub(tStart));

    const STEPS = 8;
    const ds = marchLen.div(float(STEPS));

    const dither = fract(
      sin(dot(positionLocal.xy.add(vec2(positionLocal.z, uTime.mul(0.09))), vec2(12.9898, 78.233))).mul(
        43758.5453
      )
    );

    const cIonBlue = vec3(0.24, 0.78, 1.45);
    const cCrimson = vec3(1.02, 0.14, 0.02);
    const cAmber = vec3(1.36, 0.54, 0.06);
    const cWhiteGold = vec3(1.72, 1.42, 0.92);

    let accCol = vec3(0.0, 0.0, 0.0);
    let trans = float(1.0);

    for (let i = 0; i < STEPS; i++) {
      const frac = float(i).add(float(0.30).add(dither.mul(0.40))).div(float(STEPS));
      const p = ro.add(rd.mul(tStart.add(marchLen.mul(frac))));

      const zBehind = float(2.20).sub(p.z);
      const s = clamp(zBehind.div(22.5), 0.0, 1.25);
      const sSafe = max(float(0.0001), min(s, float(1.0)));

      const headMask = smoothstep(-0.35, 0.55, zBehind);
      const tailFade = revSmoothstep(0.28, 1.0, s);
      const boxSafe = revSmoothstep(2.90, 3.74, abs(p.x))
        .mul(revSmoothstep(2.40, 3.14, abs(p.y)))
        .mul(smoothstep(-21.6, -18.0, p.z));

      const radMax = float(0.68).add(pow(sSafe, float(0.68)).mul(2.15));
      const flowP = vec3(
        p.x.mul(1.55),
        p.y.mul(1.55),
        p.z.mul(0.62).add(uTime.mul(21.0))
      );
      const turb = tslVolumetricGyroid3D(flowP);
      const filaments = pow(max(float(0.0001), turb), float(1.30));

      const rWarp = turb.sub(0.5).mul(float(0.22).add(sSafe.mul(0.62)));
      const rNorm = length(vec2(p.x, p.y)).div(radMax).add(rWarp);

      const coreShock = exp(rNorm.mul(rNorm).mul(-3.4)).mul(exp(sSafe.mul(-2.2)));
      const fireCurls = revSmoothstep(0.18, 1.18, rNorm).mul(smoothstep(0.20, 0.80, filaments));

      const stepDens = max(
        float(0.0),
        coreShock.mul(1.35).add(fireCurls.mul(0.95)).mul(headMask).mul(tailFade).mul(boxSafe).mul(uHeat).mul(0.68)
      );

      const temp = clamp(
        coreShock.mul(1.15).add(filaments.mul(0.68)).add(float(1.0).sub(sSafe).mul(0.24)),
        0.0,
        1.0
      );

      let emitCol = mix(cCrimson, cAmber, smoothstep(0.14, 0.52, temp));
      emitCol = mix(emitCol, cWhiteGold, smoothstep(0.50, 0.88, temp));
      emitCol = mix(emitCol, cIonBlue, exp(sSafe.mul(-9.0)).mul(0.45));

      const stepAlpha = float(1.0).sub(exp(stepDens.mul(ds).negate()));
      accCol = accCol.add(emitCol.mul(stepAlpha).mul(trans));
      trans = trans.mul(float(1.0).sub(stepAlpha));
    }

    const finalAlpha = clamp(float(1.0).sub(trans), 0.0, 0.92);
    const finalCol = accCol.div(max(finalAlpha, float(0.001)));

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.BackSide,
      blending: THREE.NormalBlending,
      fog: false
    });
    mat.colorNode = finalCol;
    mat.opacityNode = finalAlpha;
    return { mat, isTsl: true };
  } catch (err) {
    console.warn('[spaceDataCenter] TSL Volumetric Return Fire fallback active:', err);
    return { mat: null, isTsl: false };
  }
}

function createInnerSurfaceLimbMaterial(uSpaceFade, isMobile = false) {
  if (isMobile) return null;
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const sunDir = vec3(MASTER_SUN_VEC.x, MASTER_SUN_VEC.y, MASTER_SUN_VEC.z);

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const limbRim = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.8));
    const sunLit = smoothstep(-0.30, 0.58, dot(N, sunDir));
    const terminator = smoothstep(-0.22, 0.08, dot(N, sunDir)).mul(
      revSmoothstep(0.08, 0.42, dot(N, sunDir))
    );

    const cBlue = vec3(0.32, 0.68, 1.0);
    const cGold = vec3(1.0, 0.68, 0.40);
    const col = mix(cBlue, cGold, terminator.mul(0.42));
    const alpha = clamp(
      limbRim.mul(float(0.10).add(sunLit.mul(0.62))).mul(uSpaceFade),
      0.0,
      0.66
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.FrontSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = col.mul(1.18);
    mat.opacityNode = alpha;
    return mat;
  } catch (err) {
    console.warn('[spaceDataCenter] Inner Rayleigh veil skipped cleanly:', err);
    return null;
  }
}

function createCrossedEmberGeo(halfWidth = 0.055) {
  const w = halfWidth;
  const halfL = 0.5;
  const positions = new Float32Array([
    -w, 0, -halfL,   w, 0, -halfL,   w, 0,  halfL,  -w, 0,  halfL,
     0, -w, -halfL,  0, w, -halfL,   0, w,  halfL,   0, -w, halfL
  ]);
  const uvs = new Float32Array([
    0, 0,  1, 0,  1, 1,  0, 1,
    0, 0,  1, 0,  1, 1,  0, 1
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  geo.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 4. REAL-WORLD ENGINEERING MODEL BUILDERS:
//    • Hero Optical Ground Station (OGS) Geodesic Observatory & Concave Primary
//      Mirror Telescope (tracks LEO Gateway Satellite at 27,000 km/h)
//    • Glass-Walled Adaptive Optics (19-Segment Live Deformable Mirror +
//      Wavefront Sensor) & PAT (Fast Steering Mirrors) Coudé Optical Bench
//    • Realistic Modular LEO Space Data Center (ZERO Crystal Heart on top!)
//    • All-Optical LEO Gateway Satellite (ZERO RF Parabolic Dish!)
// ============================================================================
function buildHeroOpticalGroundStationTelescope({
  matDomeWhite,
  matSteel,
  matDarkIron,
  matPrimaryMirror,
  matGoldMli,
  glowTex
}) {
  const ogsGroup = new THREE.Group();

  // Heavy Reinforced Insulated Cylindrical Observatory Drum + Steel Buttresses
  const tower = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.1, 3.6, 24), matDomeWhite);
  tower.position.y = 1.8;
  ogsGroup.add(tower);

  for (let b = 0; b < 12; b++) {
    const a = (b / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.28, 3.6, 0.56), matSteel);
    rib.position.set(Math.cos(a) * 5.85, 1.8, Math.sin(a) * 5.85);
    rib.rotation.y = -a;
    ogsGroup.add(rib);
  }

  // Exterior Observatory Maintenance Catwalk & Azimuth Track Ring
  const catwalk = new THREE.Mesh(new THREE.TorusGeometry(6.15, 0.18, 10, 48), matSteel);
  catwalk.rotation.x = Math.PI / 2;
  catwalk.position.y = 3.55;
  ogsGroup.add(catwalk);

  const azimuthRing = new THREE.Mesh(new THREE.CylinderGeometry(5.75, 5.75, 0.45, 24), matDarkIron);
  azimuthRing.position.y = 3.78;
  ogsGroup.add(azimuthRing);

  // Rotatable Geodesic Observatory Dome with Wide Open Slit Aperture
  const domePivot = new THREE.Group();
  domePivot.position.y = 4.0;
  ogsGroup.add(domePivot);

  const domeShellLeft = new THREE.Mesh(
    new THREE.SphereGeometry(5.55, 24, 18, Math.PI * 0.14, Math.PI * 0.86, 0.12, Math.PI * 0.48),
    matDomeWhite
  );
  domePivot.add(domeShellLeft);

  const domeShellRight = new THREE.Mesh(
    new THREE.SphereGeometry(5.55, 24, 18, Math.PI, Math.PI * 0.86, 0.12, Math.PI * 0.48),
    matDomeWhite
  );
  domePivot.add(domeShellRight);

  [-1.75, 1.75].forEach((xOff) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.4, 5.6), matSteel);
    rail.position.set(xOff, 2.7, 1.4);
    domePivot.add(rail);
  });

  // Precision Alt-Azimuth Fork Mount + Large-Aperture Ritchey-Chrétien Telescope
  const telescopePivot = new THREE.Group();
  telescopePivot.position.set(0, 4.4, 0);
  ogsGroup.add(telescopePivot);

  const mirrorCell = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.48, 0.85, 24), matDarkIron);
  mirrorCell.rotation.x = Math.PI / 2;
  mirrorCell.position.z = -0.35;
  telescopePivot.add(mirrorCell);

  // Large Concave Primary Reflecting Mirror
  const mirrorPts = [];
  for (let i = 0; i <= 14; i++) {
    const r = 0.42 + (i / 14) * 1.82;
    const z = (r * r) * 0.095;
    mirrorPts.push(new THREE.Vector2(r, z));
  }
  const primaryMirrorGeo = new THREE.LatheGeometry(mirrorPts, 36);
  primaryMirrorGeo.rotateX(Math.PI / 2);
  const primaryMirrorMesh = new THREE.Mesh(primaryMirrorGeo, matPrimaryMirror);
  primaryMirrorMesh.position.z = 0.08;
  telescopePivot.add(primaryMirrorMesh);

  // Central Cassegrain Optical Baffle Cone (emits the 1,550 nm FSO beam from Coudé relay)
  const baffleCone = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.44, 1.15, 16), matDarkIron);
  baffleCone.rotation.x = Math.PI / 2;
  baffleCone.position.z = 0.62;
  telescopePivot.add(baffleCone);

  const fsoCoreLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.25, 14, 12),
    new THREE.MeshBasicMaterial({ color: 0xe0f7ff })
  );
  fsoCoreLens.position.z = 1.18;
  telescopePivot.add(fsoCoreLens);

  // Carbon-Fiber Serrurier Truss Tube + Secondary Mirror Ring + Quad Spider Vanes
  const secRing = new THREE.Mesh(new THREE.TorusGeometry(2.26, 0.11, 10, 36), matSteel);
  secRing.position.z = 3.85;
  telescopePivot.add(secRing);

  for (let s = 0; s < 8; s++) {
    const a = (s / 8) * Math.PI * 2;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.9, 6), matSteel);
    strut.rotation.x = Math.PI / 2;
    strut.position.set(Math.cos(a) * 2.22, Math.sin(a) * 2.22, 1.92);
    telescopePivot.add(strut);
  }

  for (let v = 0; v < 4; v++) {
    const a = (v / 4) * Math.PI * 2 + Math.PI / 4;
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.04, 4.4, 0.16), matDarkIron);
    vane.position.z = 3.85;
    vane.rotation.z = a;
    telescopePivot.add(vane);
  }
  const secMirrorHub = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.62, 0.42, 16), matGoldMli);
  secMirrorHub.rotation.x = Math.PI / 2;
  secMirrorHub.position.z = 3.85;
  telescopePivot.add(secMirrorHub);

  // Side-Mounted Dedicated PAT Beacon Guide Laser Scope (Locks onto Satellite at µrad precision!)
  const beaconScope = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 2.2, 12), matDarkIron);
  beaconScope.rotation.x = Math.PI / 2;
  beaconScope.position.set(2.45, 0.55, 1.85);
  telescopePivot.add(beaconScope);

  const beaconLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.18, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  beaconLens.position.set(2.45, 0.55, 2.98);
  telescopePivot.add(beaconLens);

  // Aperture FSO & PAT Bloom Flares
  const optFlareMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const optFlare = new THREE.Sprite(optFlareMat);
  optFlare.position.y = 7.4;
  optFlare.scale.set(13.0, 13.0, 1.0);
  ogsGroup.add(optFlare);

  const beaconFlareMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x34d399,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const beaconFlare = new THREE.Sprite(beaconFlareMat);
  beaconFlare.position.set(1.5, 6.8, 0.4);
  beaconFlare.scale.set(6.5, 6.5, 1.0);
  ogsGroup.add(beaconFlare);

  return { ogsGroup, domePivot, telescopePivot, optFlareMat, beaconFlareMat };
}

function buildAdaptiveOpticsAndPatLab({
  matSteel,
  matDarkIron,
  matGoldMli,
  matPrimaryMirror,
  wfsTex,
  glowTex
}) {
  const labGroup = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.2, 0.7, 12), matDarkIron);
  plinth.position.y = 0.35;
  labGroup.add(plinth);

  const matLabGlass = new THREE.MeshPhysicalMaterial({
    color: 0xbce6ff,
    emissive: 0x071e38,
    emissiveIntensity: 0.26,
    roughness: 0.08,
    metalness: 0.14,
    clearcoat: 1.0,
    transparent: true,
    opacity: 0.24,
    depthWrite: false
  });
  const glassWall = new THREE.Mesh(new THREE.CylinderGeometry(4.55, 4.75, 4.1, 12), matLabGlass);
  glassWall.position.y = 2.75;
  labGroup.add(glassWall);

  for (let m = 0; m < 6; m++) {
    const a = (m / 6) * Math.PI * 2;
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.2, 0.24), matSteel);
    mullion.position.set(Math.cos(a) * 4.62, 2.75, Math.sin(a) * 4.62);
    mullion.rotation.y = -a;
    labGroup.add(mullion);
  }
  const roofRing = new THREE.Mesh(new THREE.TorusGeometry(4.58, 0.20, 10, 36), matSteel);
  roofRing.rotation.x = Math.PI / 2;
  roofRing.position.y = 4.82;
  labGroup.add(roofRing);

  const benchTable = new THREE.Mesh(new THREE.CylinderGeometry(3.55, 3.65, 0.36, 16), matDarkIron);
  benchTable.position.y = 1.45;
  labGroup.add(benchTable);

  // A. 19-Segment Hexagonal Deformable Mirror (Adaptive Optics Hero Mechanism!)
  const dmAssembly = new THREE.Group();
  dmAssembly.position.set(0.0, 2.55, 0.0);
  dmAssembly.rotation.x = 0.42;
  labGroup.add(dmAssembly);

  const dmChassis = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.88, 0.34, 6), matDarkIron);
  dmChassis.position.y = -0.32;
  dmAssembly.add(dmChassis);

  const hexGeo = new THREE.CylinderGeometry(0.31, 0.31, 0.075, 6);
  const actuatorGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.36, 6);
  const matDmFacet = new THREE.MeshStandardMaterial({
    color: 0xe6f6ff,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.45,
    roughness: 0.08,
    metalness: 0.92
  });

  const hexCoords = [[0, 0]];
  const axialDirs = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  for (let ring = 1; ring <= 2; ring++) {
    let q = -ring;
    let r = ring;
    for (let d = 0; d < 6; d++) {
      for (let stepIdx = 0; stepIdx < ring; stepIdx++) {
        hexCoords.push([q, r]);
        q += axialDirs[d][0];
        r += axialDirs[d][1];
      }
    }
  }

  const dmSegments = [];
  const hexPitch = 0.58;
  hexCoords.forEach(([q, r], idx) => {
    const x = hexPitch * (Math.sqrt(3) * q + (Math.sqrt(3) / 2) * r) * 0.58;
    const z = hexPitch * (1.5 * r) * 0.58;

    const piston = new THREE.Mesh(actuatorGeo, matGoldMli);
    piston.position.set(x, -0.14, z);
    dmAssembly.add(piston);

    const tile = new THREE.Mesh(hexGeo, matDmFacet);
    tile.position.set(x, 0.05, z);
    dmAssembly.add(tile);

    dmSegments.push({ tile, piston, x, z, phase: idx * 0.68 });
  });

  // B. Shack-Hartmann Wavefront Sensor
  const wfsGroup = new THREE.Group();
  wfsGroup.position.set(2.25, 2.35, 1.15);
  wfsGroup.lookAt(0.0, 2.55, 0.0);
  labGroup.add(wfsGroup);

  wfsGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 0.45), matDarkIron));
  const wfsScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.96, 0.96),
    new THREE.MeshBasicMaterial({
      map: wfsTex,
      transparent: true,
      opacity: 0.95
    })
  );
  wfsScreen.position.z = 0.24;
  wfsGroup.add(wfsScreen);

  // C. Dual Fast Steering Mirrors (FSM — Microradian PAT Lock)
  const fsmMirrors = [];
  [
    { pos: [-2.15, 2.35, 1.10], aim: [0.0, 2.55, 0.0] },
    { pos: [-1.85, 2.85, -1.65], aim: [-4.2, 2.6, -2.0] }
  ].forEach((spec, idx) => {
    const fsmRoot = new THREE.Group();
    fsmRoot.position.set(spec.pos[0], spec.pos[1], spec.pos[2]);
    labGroup.add(fsmRoot);

    const yoke = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.075, 8, 24), matSteel);
    fsmRoot.add(yoke);

    const mirrorGimbal = new THREE.Group();
    const mirrorDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.09, 20), matPrimaryMirror);
    mirrorDisc.rotation.x = Math.PI / 2;
    mirrorGimbal.add(mirrorDisc);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.57, 0.035, 8, 24),
      new THREE.MeshBasicMaterial({ color: idx === 0 ? 0x34d399 : 0x38bdf8 })
    );
    mirrorGimbal.add(rim);

    mirrorGimbal.lookAt(spec.aim[0] - spec.pos[0], spec.aim[1] - spec.pos[1], spec.aim[2] - spec.pos[2]);
    fsmRoot.add(mirrorGimbal);
    fsmMirrors.push({
      gimbal: mirrorGimbal,
      baseRx: mirrorGimbal.rotation.x,
      baseRy: mirrorGimbal.rotation.y,
      idx
    });
  });

  // Internal 1,550 nm Optical Laser Path bouncing: FSM1 -> Deformable Mirror -> FSM2 -> Exit
  const benchBeamPts = [
    new THREE.Vector3(-2.15, 2.35, 1.10),
    new THREE.Vector3( 0.00, 2.60, 0.00),
    new THREE.Vector3(-1.85, 2.85, -1.65),
    new THREE.Vector3(-4.20, 2.55, -2.20)
  ];
  const benchBeamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending
  });
  labGroup.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(benchBeamPts), 24, 0.065, 8, false),
      benchBeamMat
    )
  );

  // Wavefront Feedback Telemetry Beam (WFS -> Deformable Mirror in emerald green)
  const wfsBeamMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending
  });
  labGroup.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.LineCurve3(new THREE.Vector3(2.25, 2.35, 1.15), new THREE.Vector3(0.0, 2.60, 0.0)),
        8,
        0.045,
        6,
        false
      ),
      wfsBeamMat
    )
  );

  const labLight = new THREE.PointLight(0x38bdf8, 2.2, 24, 1.8);
  labLight.position.set(0, 3.2, 0);
  labGroup.add(labLight);

  const labFlareMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const labFlare = new THREE.Sprite(labFlareMat);
  labFlare.position.set(0, 2.75, 0);
  labFlare.scale.set(7.5, 7.5, 1.0);
  labGroup.add(labFlare);

  return {
    labGroup,
    dmSegments,
    matDmFacet,
    fsmMirrors,
    benchBeamMat,
    wfsBeamMat,
    labLight,
    labFlareMat
  };
}

function buildRealisticOrbitalSpaceDataCenter({
  matTitanium,
  matWhiteAero,
  matGoldMli,
  matServerVault,
  matSolar,
  matRadiator,
  glowTex
}) {
  const group = new THREE.Group();

  // 1. Central Pressurized Core Spine & Docking Node
  const coreSpine = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.15, 11.2, 16), matWhiteAero);
  coreSpine.rotation.z = Math.PI / 2;
  group.add(coreSpine);

  const centralHub = new THREE.Mesh(new THREE.OctahedronGeometry(2.9, 1), matGoldMli);
  group.add(centralHub);

  // 2. 4 Radial Pressurized Quantum Compute Vault Pods
  const podGroup = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pod = new THREE.Group();
    pod.position.set(0, Math.sin(ang) * 4.4, Math.cos(ang) * 4.4);

    const tunnel = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 2.2, 12), matTitanium);
    tunnel.position.set(0, -Math.sin(ang) * 1.4, -Math.cos(ang) * 1.4);
    tunnel.rotation.x = Math.PI / 2 - ang;
    pod.add(tunnel);

    const vaultBody = new THREE.Mesh(new THREE.CylinderGeometry(1.72, 1.72, 5.4, 12), matServerVault);
    vaultBody.rotation.z = Math.PI / 2;
    pod.add(vaultBody);

    [-2.85, 2.85].forEach((xCap) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.72, 0.55, 12), matGoldMli);
      cap.rotation.z = Math.PI / 2;
      cap.position.x = xCap;
      pod.add(cap);
    });

    podGroup.add(pod);
  }
  group.add(podGroup);

  // 3. Integrated Aerospace Main Truss Backbone (36m span)
  const mainTruss = new THREE.Mesh(new THREE.BoxGeometry(34.0, 0.92, 0.92), matTitanium);
  group.add(mainTruss);

  for (let tx = -14; tx <= 14; tx += 4) {
    const collar = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.28, 1.28), matGoldMli);
    collar.position.set(tx, 0, 0);
    group.add(collar);
  }

  // 4. 4 Massive Twin-Wing Photovoltaic Solar Arrays
  [-1, 1].forEach((side) => {
    const rotaryJoint = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 1.5, 12), matGoldMli);
    rotaryJoint.rotation.z = Math.PI / 2;
    rotaryJoint.position.set(side * 12.2, 0, 0);
    group.add(rotaryJoint);

    [-4.6, 4.6].forEach((zOff) => {
      const mast = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 8.8), matTitanium);
      mast.position.set(side * 15.2, 0, zOff * 0.52);
      group.add(mast);

      const panel = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.09, 4.2), matSolar);
      panel.position.set(side * 15.6, 0.12, zOff);
      panel.rotation.x = 0.24;
      group.add(panel);
    });
  });

  // 5. 4 Angled White Ammonia Thermal Rejection Radiator Panels
  [-1, 1].forEach((side) => {
    [-1, 1].forEach((zSign) => {
      const radPanel = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.12, 6.2), matRadiator);
      radPanel.position.set(side * 6.8, -1.8, zSign * 5.2);
      radPanel.rotation.x = zSign * 0.42;
      group.add(radPanel);
    });
  });

  // 6. Port-Side OISL Optical Gimbal Transceiver Turret (NO floating heart on top!)
  const oislTurret = new THREE.Group();
  oislTurret.position.set(-5.8, -0.4, 0.0);
  group.add(oislTurret);

  const turretHousing = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.35, 1.6, 12), matWhiteAero);
  turretHousing.rotation.z = Math.PI / 2;
  oislTurret.add(turretHousing);

  const turretLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.86, 18, 14),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd })
  );
  turretLens.position.x = -0.85;
  oislTurret.add(turretLens);

  const navBeaconMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const navBeacon = new THREE.Sprite(navBeaconMat);
  navBeacon.position.set(-6.8, -0.4, 0.0);
  navBeacon.scale.set(9.5, 9.5, 1.0);
  group.add(navBeacon);

  const dcLight = new THREE.PointLight(0x7dd3fc, 1.4, 34, 1.8);
  dcLight.position.set(-6.0, 2.0, 4.0);
  group.add(dcLight);

  return { group, podGroup, oislTurret, navBeaconMat, dcLight };
}

function buildRealisticGatewaySatellite({ matTitanium, matGoldMli, matSolar, matPrimaryMirror, glowTex }) {
  const sat = new THREE.Group();

  const bus = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 2.05, 3.6, 6), matGoldMli);
  sat.add(bus);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(2.18, 0.11, 10, 32), matTitanium);
  collar.rotation.x = Math.PI / 2;
  sat.add(collar);

  [-1, 1].forEach((side) => {
    const boom = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, 0.14), matTitanium);
    boom.position.x = side * 2.8;
    sat.add(boom);
    const wing = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.08, 2.5), matSolar);
    wing.position.x = side * 7.2;
    wing.rotation.x = 0.24;
    sat.add(wing);
  });

  // Earth-Facing 1,550 nm Optical FSO Receiver Telescope (ZERO RF Parabolic Dish!)
  const fsoRxBarrel = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.76, 1.75, 16), matTitanium);
  fsoRxBarrel.position.set(0.0, -2.55, 0.0);
  sat.add(fsoRxBarrel);

  const fsoRxMirror = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.12, 16), matPrimaryMirror);
  fsoRxMirror.position.set(0.0, -3.38, 0.0);
  sat.add(fsoRxMirror);

  // PAT Optical Beacon Transceiver Pod
  const patPod = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.85, 12), matTitanium);
  patPod.position.set(1.25, -2.25, 0.35);
  sat.add(patPod);

  const patPodLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  patPodLens.position.set(1.25, -2.72, 0.35);
  sat.add(patPodLens);

  // Port-Side OISL Inter-Satellite Laser Transceiver Head
  const oislHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xdcf4ff })
  );
  oislHead.position.set(2.25, 0.35, 0);
  sat.add(oislHead);

  const beaconMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const beacon = new THREE.Sprite(beaconMat);
  beacon.scale.set(9.0, 9.0, 1.0);
  sat.add(beacon);

  return { sat, beaconMat };
}

function buildOislRelaySatellite({ matTitanium, matGoldMli, matSolar, glowTex }) {
  const sat = new THREE.Group();
  sat.add(new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.05, 1.9, 6), matGoldMli));
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.07, 1.25), matSolar);
    wing.position.x = side * 3.0;
    sat.add(wing);
  });
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.65, 10), matTitanium);
  lens.position.y = -1.1;
  sat.add(lens);

  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.72,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  sp.scale.set(4.8, 4.8, 1.0);
  sat.add(sp);
  return sat;
}

// ============================================================================
// 5. VOLUMETRIC TSL OPTICAL BEAM & PAT BEACON LASER LINK HELPERS
// ============================================================================
function createVolumetricOpticalBeamLink({
  startVec,
  endVec,
  radius = 1.65,
  coreColorHex = 0x38bdf8,
  flowDir = 1.0,
  isMobile = false,
  glowTex
}) {
  const group = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(endVec, startVec);
  const len = Math.max(0.1, dir.length());
  const mid = new THREE.Vector3().addVectors(startVec, endVec).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );

  const beamPivot = new THREE.Group();
  beamPivot.position.copy(mid);
  beamPivot.quaternion.copy(quat);
  group.add(beamPivot);

  const uTime = uniform(0.0);
  const uPower = uniform(0.0);
  const uFireMix = uniform(0.0);
  const uFlowDir = uniform(flowDir);
  const uCamLocal = uniform(new THREE.Vector3(0, 0, 5));

  const tslBundle = createTslVolumetricBeamMaterial({
    uTime,
    uPower,
    uFireMix,
    uFlowDir,
    uCamLocal,
    coreColorHex,
    isMobile
  });

  let volMesh = null;
  if (tslBundle.isTsl && tslBundle.mat) {
    const boxGeo = new THREE.BoxGeometry(2.0, 1.0, 2.0);
    volMesh = new THREE.Mesh(boxGeo, tslBundle.mat);
    volMesh.scale.set(radius, len, radius);
    volMesh.frustumCulled = false;
    volMesh.renderOrder = 4;
    beamPivot.add(volMesh);
  }

  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xf4fbff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.09, radius * 0.09, len, 8, 1, true),
    coreMat
  );
  coreMesh.renderOrder = 4;
  beamPivot.add(coreMesh);

  let fallbackGlowMat = null;
  if (!volMesh) {
    fallbackGlowMat = new THREE.MeshBasicMaterial({
      color: coreColorHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false
    });
    const fbMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(radius * 0.42, radius * 0.42, len, 10, 1, true),
      fallbackGlowMat
    );
    fbMesh.renderOrder = 4;
    beamPivot.add(fbMesh);
  }

  const packetCount = isMobile ? 6 : 12;
  const packets = [];
  for (let i = 0; i < packetCount; i++) {
    const spMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: coreColorHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(spMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 5;
    group.add(sp);
    packets.push({ sp, mat: spMat, phase: i / packetCount, speed: 0.34 + (i % 3) * 0.06 });
  }

  const tmpPos = new THREE.Vector3();
  const tmpCam = new THREE.Vector3();

  return {
    group,
    update({ t, power, fireMix = 0.0, flowSign = flowDir, cameraPos }) {
      const p = clamp01(power);
      const fm = clamp01(fireMix);
      group.scale.setScalar(p > 0.005 ? 1.0 : 0.0001);
      if (p <= 0.005) return;

      uTime.value = t;
      uPower.value = p;
      uFireMix.value = fm;
      uFlowDir.value = flowSign;

      if (volMesh && cameraPos) {
        group.updateMatrixWorld(true);
        volMesh.worldToLocal(tmpCam.copy(cameraPos));
        uCamLocal.value.copy(tmpCam);
      }

      const flicker = 0.90 + 0.10 * Math.sin(t * 16.0);
      coreMat.opacity = p * (volMesh ? 0.42 : 0.85) * flicker;
      coreMat.color.setHex(fm > 0.45 ? 0xfff0cc : 0xf4fbff);
      if (fallbackGlowMat) {
        fallbackGlowMat.opacity = p * 0.32 * flicker;
        fallbackGlowMat.color.setHex(fm > 0.45 ? 0xff7b24 : coreColorHex);
      }

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        const rawU = (pk.phase + t * pk.speed) % 1.0;
        const frac = flowSign >= 0 ? rawU : 1.0 - rawU;
        tmpPos.lerpVectors(startVec, endVec, frac);
        pk.sp.position.copy(tmpPos);
        const env = Math.sin(frac * Math.PI);
        const sz = radius * (1.55 + fm * 1.15) * (0.65 + env * 0.55);
        pk.sp.scale.set(sz, sz, 1.0);
        pk.mat.color.setHex(fm > 0.45 ? 0xffa94d : coreColorHex);
        pk.mat.opacity = p * env * (volMesh ? 0.58 : 0.84);
      }
    }
  };
}

function createPatBeaconLaserLink({ startVec, endVec, glowTex }) {
  const group = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(endVec, startVec);
  const len = Math.max(0.1, dir.length());
  const mid = new THREE.Vector3().addVectors(startVec, endVec).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );

  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xa7f3d0,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const sheathMat = new THREE.MeshBasicMaterial({
    color: 0x10b981,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });

  const rig = new THREE.Group();
  rig.position.copy(mid);
  rig.quaternion.copy(quat);
  rig.add(new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, len, 8, 1, true), coreMat));
  rig.add(new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, len, 10, 1, true), sheathMat));
  rig.renderOrder = 4;
  group.add(rig);

  const lockPulses = [];
  const ringGeo = new THREE.TorusGeometry(0.65, 0.032, 8, 28);
  ringGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 10; i++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: 0x34d399,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const rMesh = new THREE.Mesh(ringGeo, rMat);
    rMesh.quaternion.copy(quat);
    group.add(rMesh);
    lockPulses.push({ mesh: rMesh, mat: rMat, phase: i / 10 });
  }

  const targetLockSpriteMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x34d399,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const targetLockSprite = new THREE.Sprite(targetLockSpriteMat);
  targetLockSprite.position.copy(endVec);
  targetLockSprite.scale.set(5.5, 5.5, 1.0);
  group.add(targetLockSprite);

  const tmpPos = new THREE.Vector3();

  return {
    group,
    update(t, power) {
      const k = clamp01(power);
      group.scale.setScalar(k > 0.005 ? 1.0 : 0.0001);
      if (k <= 0.005) return;

      const pulse = 0.85 + 0.15 * Math.sin(t * 22.0);
      coreMat.opacity = k * 0.92 * pulse;
      sheathMat.opacity = k * 0.26 * pulse;
      targetLockSpriteMat.opacity = k * (0.65 + 0.25 * Math.sin(t * 14.0));

      for (let i = 0; i < lockPulses.length; i++) {
        const lp = lockPulses[i];
        const frac = 1.0 - ((lp.phase + t * 0.42) % 1.0);
        tmpPos.lerpVectors(startVec, endVec, frac);
        lp.mesh.position.copy(tmpPos);
        const env = Math.sin(frac * Math.PI);
        lp.mesh.scale.setScalar(0.55 + (1.0 - frac) * 0.95);
        lp.mat.opacity = k * env * 0.62;
      }
    }
  };
}

// ============================================================================
// 6. MAIN PURE-OPTICAL FSO SPACE TELECOM & ORBITAL DATA CENTER WORLD FACTORY
// ============================================================================
export function createSpaceDataCenter({ scene, glowTex, state }) {
  void state;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let isDisposed = false;

  const teleportBase = SPACE_CONSTANTS.TELEPORT_BASE;
  const userHubPos = SPACE_CONSTANTS.USER_HUB_POS;
  const gatewayPos = SPACE_CONSTANTS.GATEWAY_SAT_POS;
  const dataCenterPos = SPACE_CONSTANTS.DATA_CENTER_POS;
  const optEmitterWorld = SPACE_CONSTANTS.OPT_EMITTER_POS;
  const beaconEmitterWorld = SPACE_CONSTANTS.BEACON_EMITTER_POS;

  const spaceGroup = new THREE.Group();
  spaceGroup.visible = true;
  scene.add(spaceGroup);

  // --------------------------------------------------------------------------
  // 6A. DEEP-SPACE SOFT BOKEH STARFIELD & UNIFIED ORBITAL SUN GLOW
  //     (WebGPU-safe InstancedMesh — zero 1px point artifact!)
  // --------------------------------------------------------------------------
  const starCount = isMobile ? 360 : 720;
  const starGeo = new THREE.PlaneGeometry(1.45, 1.45);
  const starMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe2f2ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const starMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starMesh.frustumCulled = false;
  const starDummy = new THREE.Object3D();
  for (let i = 0; i < starCount; i++) {
    const th = spaceHash2D(i, 1.3) * Math.PI * 2.0;
    const ph = Math.acos(2.0 * spaceHash2D(i, 3.7) - 1.0);
    const rad = 260.0 + spaceHash2D(i, 7.1) * 280.0;
    const sx = Math.sin(ph) * Math.cos(th) * rad;
    const sy = 160.0 + Math.cos(ph) * rad;
    const sz = 115.0 + Math.sin(ph) * Math.sin(th) * rad;
    starDummy.position.set(sx, sy, sz);
    starDummy.lookAt(0, 155, 115);
    starDummy.scale.setScalar(0.35 + spaceHash2D(i, 9.1) * 1.15);
    starDummy.updateMatrix();
    starMesh.setMatrixAt(i, starDummy.matrix);
  }
  starMesh.instanceMatrix.needsUpdate = true;
  spaceGroup.add(starMesh);

  const orbitalSunMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffe4bc,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const orbitalSunSprite = new THREE.Sprite(orbitalSunMat);
  orbitalSunSprite.position.copy(dataCenterPos).addScaledVector(MASTER_SUN_VEC, 340.0);
  orbitalSunSprite.scale.set(110.0, 110.0, 1.0);
  spaceGroup.add(orbitalSunSprite);

  // --------------------------------------------------------------------------
  // 6B. 2K REAL-SATELLITE ESRI EARTH, CLOUD DECK & RAYLEIGH ATMOSPHERE HALO
  //     Positioned cleanly below LEO Orbit (y=152..162) & fades in smoothly
  //     as camera climbs up the 1,550 nm FSO beam above Everest (y > 72)!
  // --------------------------------------------------------------------------
  const uSpaceFade = uniform(0.0);
  const earthRadius = 188.0;
  const earthBasePos = new THREE.Vector3(6.0, -90.0, 102.0);

  const earthGroup = new THREE.Group();
  earthGroup.position.copy(earthBasePos);
  earthGroup.scale.setScalar(0.0001);
  spaceGroup.add(earthGroup);

  const earthTexBundle = createSatelliteEarthTextures(isMobile);

  const earthMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: earthTexBundle.dayTex,
    roughnessMap: earthTexBundle.roughTex,
    roughness: 0.86,
    metalness: 0.06,
    emissive: new THREE.Color(0x061326),
    emissiveIntensity: 0.24,
    transparent: true,
    opacity: 0.0
  });
  const earthMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius, isMobile ? 48 : 72, isMobile ? 32 : 48),
    earthMat
  );
  // Orient Himalayas / South Asia directly beneath the LEO constellation
  earthMesh.rotation.set(0.42, -3.10, 0.08);
  earthGroup.add(earthMesh);

  const cloudMat = new THREE.MeshStandardMaterial({
    map: earthTexBundle.cloudTex,
    transparent: true,
    opacity: 0.0,
    roughness: 0.92,
    depthWrite: false
  });
  const cloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.008, isMobile ? 40 : 56, isMobile ? 28 : 38),
    cloudMat
  );
  earthGroup.add(cloudMesh);

  const innerLimbMat = createInnerSurfaceLimbMaterial(uSpaceFade, isMobile);
  if (innerLimbMat) {
    const innerLimbMesh = new THREE.Mesh(
      new THREE.SphereGeometry(earthRadius * 1.014, 48, 32),
      innerLimbMat
    );
    earthGroup.add(innerLimbMesh);
  }

  const atmoHaloTex = createEarthRayleighHaloTexture();
  const atmoHaloMat = new THREE.MeshBasicMaterial({
    map: atmoHaloTex,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const atmoHaloMesh = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), atmoHaloMat);
  atmoHaloMesh.frustumCulled = false;
  atmoHaloMesh.renderOrder = 2;
  atmoHaloMesh.scale.setScalar(0.0001);
  spaceGroup.add(atmoHaloMesh);

  // Non-blocking background hydration of Real ESRI World Imagery onto 2K Earth
  (async () => {
    try {
      const z2 = await streamEsriEarthZoom(
        earthTexBundle.dayCv,
        earthTexBundle.dayTex,
        2,
        () => isDisposed
      );
      if (z2 > 0 && !isDisposed) {
        updateEarthRoughnessFromSatellite(
          earthTexBundle.dayCv,
          earthTexBundle.roughCv,
          earthTexBundle.roughTex
        );
      }
      if (!isMobile && !isDisposed) {
        await streamEsriEarthZoom(
          earthTexBundle.dayCv,
          earthTexBundle.dayTex,
          3,
          () => isDisposed,
          [40, 140],
          [-10, 58]
        );
      }
    } catch (_) {}
  })();

  // Shared Aerospace & Observatory Optical PBR Textures & Materials
  const padTex = createWeatheredConcretePadTextures();
  const primaryMirrorTex = createPrimaryMirrorTexture();
  const wfsTex = createWavefrontSensorTexture();
  const mliTex = createGoldMliFoilTextures();
  const solarTex = createSolarArrayTexture();
  const radiatorTex = createOrbitalRadiatorTexture();
  const serverTex = createOrbitalServerVaultTextures();

  const matConcretePad = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: padTex.albedoTex,
    bumpMap: padTex.bumpTex,
    bumpScale: 0.08,
    roughness: 0.86,
    metalness: 0.14
  });
  const matSteel = new THREE.MeshStandardMaterial({
    color: 0x5c6d82,
    roughness: 0.36,
    metalness: 0.82
  });
  const matDarkIron = new THREE.MeshStandardMaterial({
    color: 0x1a2433,
    roughness: 0.44,
    metalness: 0.78
  });
  const matPrimaryMirror = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: primaryMirrorTex,
    roughness: 0.06,
    metalness: 0.94,
    clearcoat: 1.0,
    side: THREE.DoubleSide
  });
  const matDomeWhite = new THREE.MeshStandardMaterial({
    color: 0xeaf1f8,
    roughness: 0.30,
    metalness: 0.26,
    side: THREE.DoubleSide
  });
  const matGoldMli = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: mliTex.albedoTex,
    bumpMap: mliTex.bumpTex,
    bumpScale: 0.06,
    roughness: 0.28,
    metalness: 0.90
  });
  const matSolar = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: solarTex,
    roughness: 0.20,
    metalness: 0.78,
    side: THREE.DoubleSide
  });
  const matRadiator = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: radiatorTex,
    roughness: 0.38,
    metalness: 0.34,
    side: THREE.DoubleSide
  });
  const matServerVault = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: serverTex.albedoTex,
    emissive: new THREE.Color(0xffffff),
    emissiveMap: serverTex.emissiveTex,
    emissiveIntensity: 1.45,
    roughness: 0.36,
    metalness: 0.70
  });

  // --------------------------------------------------------------------------
  // 6C. REAL-WORLD HIGH-ALTITUDE CLEAR-SKY OPTICAL GROUND STATION (OGS)
  //     + SUBTERRANEAN 1,550 nm FIBER BACKBONE + ADAPTIVE OPTICS & PAT LAB
  //     (Deeply Planted into Alpine Terrain — ZERO Floating Pedestal!)
  // --------------------------------------------------------------------------
  const groundGroup = new THREE.Group();
  groundGroup.visible = true;
  spaceGroup.add(groundGroup);

  const teleportGroup = new THREE.Group();
  teleportGroup.position.copy(teleportBase);
  groundGroup.add(teleportGroup);

  // Sculpted 34m-Deep Snowy Granite Mountain Peak Foundation fused into valley floor
  const peakGeo = new THREE.CylinderGeometry(19.2, 48.0, 34.0, 48, 12, false);
  const peakPos = peakGeo.attributes.position;
  const peakColors = new Float32Array(peakPos.count * 3);
  for (let i = 0; i < peakPos.count; i++) {
    const vx = peakPos.getX(i);
    const vy = peakPos.getY(i);
    const vz = peakPos.getZ(i);
    const yNorm = clamp01((vy + 17.0) / 34.0); // 1.0 at top terrace, 0.0 at deep base
    const r = Math.hypot(vx, vz);
    const ang = Math.atan2(vz, vx);

    // Preserve circular concrete rim at top, carve rugged Himalayan rock crags down the slope
    const cragMask = Math.pow(1.0 - yNorm, 0.72) * (r > 1.0 ? 1.0 : 0.0);
    const ridgeNoise =
      (spaceFbm2D(Math.cos(ang) * 2.4 + 3.1, yNorm * 3.8 + Math.sin(ang) * 2.4, 4) - 0.45) * 11.5;
    const scaleR = r > 0.01 ? Math.max(0.68, (r + ridgeNoise * cragMask) / r) : 1.0;
    const nx = vx * scaleR;
    const nz = vz * scaleR;
    peakPos.setXYZ(i, nx, vy, nz);

    // Blend weathered granite cliff walls with wind-swept Himalayan snow ledges
    const snowNoise = spaceFbm2D(nx * 0.09 + 1.4, nz * 0.09 - 2.2, 3);
    const snowAmt = clamp01((snowNoise - 0.36 + (1.0 - yNorm) * 0.18) * 2.1) * (1.0 - Math.pow(yNorm, 6.0));
    peakColors[i * 3]     = 0.24 * (1.0 - snowAmt) + 0.86 * snowAmt;
    peakColors[i * 3 + 1] = 0.29 * (1.0 - snowAmt) + 0.91 * snowAmt;
    peakColors[i * 3 + 2] = 0.36 * (1.0 - snowAmt) + 0.96 * snowAmt;
  }
  peakGeo.setAttribute('color', new THREE.BufferAttribute(peakColors, 3));
  peakGeo.computeVertexNormals();

  const rockApron = new THREE.Mesh(
    peakGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.92,
      metalness: 0.06
    })
  );
  rockApron.position.y = -17.35;
  teleportGroup.add(rockApron);

  // Heavy Reinforced Concrete Retaining Terrace Collar anchored into the granite crest
  const retainingWall = new THREE.Mesh(
    new THREE.CylinderGeometry(19.3, 20.6, 3.4, 24),
    matConcretePad
  );
  retainingWall.position.y = -1.95;
  teleportGroup.add(retainingWall);

  const mainDeck = new THREE.Mesh(new THREE.CylinderGeometry(18.8, 19.3, 0.7, 24), matConcretePad);
  mainDeck.position.y = -0.25;
  teleportGroup.add(mainDeck);

  for (let p = 0; p < 12; p++) {
    const a = (p / 12) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.54, 3.8, 1.15), matDarkIron);
    post.position.set(Math.cos(a) * 19.3, -1.8, Math.sin(a) * 19.3);
    post.rotation.y = -a;
    teleportGroup.add(post);
  }

  const opsBuilding = new THREE.Mesh(new THREE.BoxGeometry(9.2, 2.9, 4.4), matDarkIron);
  opsBuilding.position.set(-2.0, 1.45, -12.8);
  teleportGroup.add(opsBuilding);

  const opsRoofTrim = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.28, 4.8), matSteel);
  opsRoofTrim.position.set(-2.0, 2.95, -12.8);
  teleportGroup.add(opsRoofTrim);

  // Atmospheric Turbulence Monitoring Lidar Mast (measures Cn² seeing conditions)
  const lidarMast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 7.6, 8), matSteel);
  lidarMast.position.set(-13.2, 3.8, -3.5);
  teleportGroup.add(lidarMast);
  const lidarHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  lidarHead.position.set(-13.2, 7.8, -3.5);
  teleportGroup.add(lidarHead);

  // HERO OPTICAL GROUND STATION (OGS) OBSERVATORY DOME & PRIMARY MIRROR TELESCOPE
  const heroOgs = buildHeroOpticalGroundStationTelescope({
    matDomeWhite,
    matSteel,
    matDarkIron,
    matPrimaryMirror,
    matGoldMli,
    glowTex
  });
  heroOgs.ogsGroup.position.set(-2.5, 0.2, -1.0);
  teleportGroup.add(heroOgs.ogsGroup);

  // GLASS-WALLED ADAPTIVE OPTICS (DEFORMABLE MIRROR) & PAT (FAST STEERING MIRRORS) LAB
  const aoPatLab = buildAdaptiveOpticsAndPatLab({
    matSteel,
    matDarkIron,
    matGoldMli,
    matPrimaryMirror,
    wfsTex,
    glowTex
  });
  aoPatLab.labGroup.position.set(9.4, 0.2, 4.2);
  teleportGroup.add(aoPatLab.labGroup);

  // Pressurized Coudé Optical Relay Conduit carrying pre-corrected 1,550 nm beam -> OGS Dome
  const coudeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(5.2, 2.6, 2.2),
    new THREE.Vector3(2.4, 2.4, 0.8),
    new THREE.Vector3(-0.2, 2.4, -0.4)
  ]);
  const coudeOuter = new THREE.Mesh(
    new THREE.TubeGeometry(coudeCurve, 18, 0.42, 10, false),
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.12,
      metalness: 0.20,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    })
  );
  teleportGroup.add(coudeOuter);

  const coudeBeamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending
  });
  teleportGroup.add(new THREE.Mesh(new THREE.TubeGeometry(coudeCurve, 18, 0.14, 8, false), coudeBeamMat));

  // MEDICAL USER HUB + SUBTERRANEAN 1,550 nm FIBER-OPTIC BACKBONE TRUNKS -> AO/PAT LAB
  const userHubGroup = new THREE.Group();
  userHubGroup.position.copy(userHubPos);

  // Deep 24m Mountain Foundation Pier so Medical Hub NEVER floats above valley slope
  const hubFooting = new THREE.Mesh(
    new THREE.CylinderGeometry(6.8, 14.5, 24.0, 12),
    new THREE.MeshStandardMaterial({ color: 0x3b4859, roughness: 0.92, metalness: 0.08 })
  );
  hubFooting.position.y = -12.4;
  userHubGroup.add(hubFooting);

  const hubDeck = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 7.2, 1.0, 12), matConcretePad);
  hubDeck.position.y = -0.2;
  userHubGroup.add(hubDeck);

  // Realistic Architectural Medical Data Center Pavilion (replaces plain blue cube)
  const hubMainWing = new THREE.Mesh(new THREE.BoxGeometry(7.2, 3.4, 5.2), matDomeWhite);
  hubMainWing.position.set(0, 1.9, 0);
  userHubGroup.add(hubMainWing);

  const hubGlassStrip = new THREE.Mesh(
    new THREE.BoxGeometry(7.36, 1.15, 5.36),
    new THREE.MeshStandardMaterial({
      color: 0x0f2a46,
      emissive: 0x0284c7,
      emissiveIntensity: 0.72,
      roughness: 0.14,
      metalness: 0.85
    })
  );
  hubGlassStrip.position.set(0, 2.25, 0);
  userHubGroup.add(hubGlassStrip);

  const hubRoofUnit = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.75, 2.8), matDarkIron);
  hubRoofUnit.position.set(0, 3.95, 0);
  userHubGroup.add(hubRoofUnit);

  const userHalo = new THREE.Mesh(
    new THREE.TorusGeometry(6.4, 0.10, 8, 36),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
  );
  userHalo.rotation.x = Math.PI / 2;
  userHalo.position.y = 0.42;
  userHubGroup.add(userHalo);
  groundGroup.add(userHubGroup);

  const aoLabWorldEntry = SPACE_CONSTANTS.AO_PAT_LAB_POS.clone().add(new THREE.Vector3(0, 0.6, 0));
  const fiberCurves = [
    new THREE.CatmullRomCurve3([
      userHubPos.clone().add(new THREE.Vector3(2.2, 0.4, -2.0)),
      new THREE.Vector3(-28.0, -13.2, 152.0),
      new THREE.Vector3(-12.0, -11.4, 139.0),
      new THREE.Vector3(1.5, -8.2, 131.5),
      aoLabWorldEntry
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-72.0, -15.5, 118.0),
      new THREE.Vector3(-34.0, -11.2, 123.0),
      new THREE.Vector3(-14.0, -7.8, 122.0),
      SPACE_CONSTANTS.OGS_DOME_POS.clone().add(new THREE.Vector3(0, 0.4, 0))
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(62.0, -14.0, 156.0),
      new THREE.Vector3(34.0, -10.8, 140.0),
      new THREE.Vector3(18.0, -7.4, 131.0),
      aoLabWorldEntry
    ])
  ];

  const fiberTubeMats = [];
  const fiberPackets = [];
  fiberCurves.forEach((curve, cIdx) => {
    const fMat = new THREE.MeshBasicMaterial({
      color: cIdx === 0 ? 0x38bdf8 : 0x0ea5e9,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    groundGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 44, cIdx === 0 ? 0.24 : 0.15, 8, false), fMat));
    fiberTubeMats.push(fMat);

    const pCount = cIdx === 0 ? 14 : 6;
    for (let k = 0; k < pCount; k++) {
      const spMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: 0x7dd3fc,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const sp = new THREE.Sprite(spMat);
      sp.scale.setScalar(0.0001);
      groundGroup.add(sp);
      fiberPackets.push({ curve, sp, mat: spMat, phase: k / pCount, speed: 0.34 + (k % 3) * 0.05 });
    }
  });

  // --------------------------------------------------------------------------
  // 6D. ORBITAL CONSTELLATION: ALL-OPTICAL GATEWAY SATELLITE, OISL RELAYS &
  //     MODULAR SPACE DATA CENTER (ZERO RF DISH & ZERO CRYSTAL HEART ON TOP!)
  // --------------------------------------------------------------------------
  const gateway = buildRealisticGatewaySatellite({
    matTitanium: matSteel,
    matGoldMli,
    matSolar,
    matPrimaryMirror,
    glowTex
  });
  gateway.sat.position.copy(gatewayPos);
  spaceGroup.add(gateway.sat);

  const orbitalDataCenter = buildRealisticOrbitalSpaceDataCenter({
    matTitanium: matSteel,
    matWhiteAero: matDomeWhite,
    matGoldMli,
    matServerVault,
    matSolar,
    matRadiator,
    glowTex
  });
  orbitalDataCenter.group.position.copy(dataCenterPos);
  spaceGroup.add(orbitalDataCenter.group);

  const relayCoords = [
    new THREE.Vector3(-48.0, 166.0, 92.0),
    new THREE.Vector3(  6.0, 178.0, 82.0),
    new THREE.Vector3( 56.0, 158.0, 134.0)
  ];
  const relaySats = relayCoords.map((pos, idx) => {
    const s = buildOislRelaySatellite({ matTitanium: matSteel, matGoldMli, matSolar, glowTex });
    s.position.copy(pos);
    s.lookAt(dataCenterPos);
    spaceGroup.add(s);
    return { mesh: s, basePos: pos.clone(), phase: idx * 1.8 };
  });

  // --------------------------------------------------------------------------
  // 6E. PURE OPTICAL FSO LINKS: PAT BEACON LASER + 1,550 nm VOLUMETRIC UPLINK
  //     + OISL INTER-SATELLITE MESH + VOLUMETRIC REAL-FIRE RETURN DOWNLINK!
  // --------------------------------------------------------------------------
  const patBeaconLink = createPatBeaconLaserLink({
    startVec: beaconEmitterWorld,
    endVec: gatewayPos.clone().add(new THREE.Vector3(1.25, -2.72, 0.35)),
    glowTex
  });
  spaceGroup.add(patBeaconLink.group);

  const opticalUplink = createVolumetricOpticalBeamLink({
    startVec: optEmitterWorld,
    endVec: gatewayPos.clone().add(new THREE.Vector3(0.0, -3.38, 0.0)),
    radius: 1.85,
    coreColorHex: 0x38bdf8,
    flowDir: 1.0,
    isMobile,
    glowTex
  });
  spaceGroup.add(opticalUplink.group);

  const primaryOislLink = createVolumetricOpticalBeamLink({
    startVec: gatewayPos.clone().add(new THREE.Vector3(2.25, 0.35, 0)),
    endVec: dataCenterPos.clone().add(new THREE.Vector3(-6.6, -0.4, 0)),
    radius: 1.55,
    coreColorHex: 0x2dd4bf,
    flowDir: 1.0,
    isMobile,
    glowTex
  });
  spaceGroup.add(primaryOislLink.group);

  const oislMeshLinks = [
    [gatewayPos, relayCoords[0]],
    [relayCoords[0], relayCoords[1]],
    [relayCoords[1], dataCenterPos],
    [dataCenterPos, relayCoords[2]],
    [relayCoords[2], gatewayPos]
  ].map(([a, b], idx) => {
    const lk = createVolumetricOpticalBeamLink({
      startVec: a,
      endVec: b,
      radius: 0.72,
      coreColorHex: idx % 2 === 0 ? 0x38bdf8 : 0x2dd4bf,
      flowDir: 1.0,
      isMobile,
      glowTex
    });
    spaceGroup.add(lk.group);
    return lk;
  });

  const returnDownlinkShaft = createVolumetricOpticalBeamLink({
    startVec: dataCenterPos.clone().add(new THREE.Vector3(-6.4, -0.6, 0)),
    endVec: SPACE_CONSTANTS.EVEREST_RETURN_ENTRY,
    radius: 2.35,
    coreColorHex: 0x38bdf8,
    flowDir: 1.0,
    isMobile,
    glowTex
  });
  spaceGroup.add(returnDownlinkShaft.group);

  // --------------------------------------------------------------------------
  // 6F. IMAX 3D RAYMARCHED VOLUMETRIC REAL-FIRE ATMOSPHERIC RETURN HEAD
  //     (Wraps the Return Photonic Pulse plunging from Orbit -> Mount Everest!)
  // --------------------------------------------------------------------------
  const reentryRig = new THREE.Group();
  reentryRig.visible = true;
  reentryRig.scale.setScalar(0.0001);
  scene.add(reentryRig);

  const uReturnFireTime = uniform(0.0);
  const uReturnFireHeat = uniform(0.0);
  const uReturnFireCam = uniform(new THREE.Vector3(0, 0, 5));

  const volReturnFireBundle = createTslVolumetricReturnFireHeadMaterial(
    uReturnFireTime,
    uReturnFireHeat,
    uReturnFireCam,
    isMobile
  );

  let volReturnFireMesh = null;
  if (volReturnFireBundle.isTsl && volReturnFireBundle.mat) {
    const headBox = new THREE.BoxGeometry(7.6, 6.4, 24.8);
    headBox.translate(0, 0, -9.6);
    volReturnFireMesh = new THREE.Mesh(headBox, volReturnFireBundle.mat);
    volReturnFireMesh.frustumCulled = false;
    volReturnFireMesh.renderOrder = 5;
    volReturnFireMesh.scale.setScalar(0.0001);
    reentryRig.add(volReturnFireMesh);
  }

  const leadFlareMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xfff5db,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const leadFlare = new THREE.Sprite(leadFlareMat);
  leadFlare.position.set(0, 0, 1.4);
  leadFlare.renderOrder = 5;
  reentryRig.add(leadFlare);

  const emberTex = createMicroEmberStreakTexture();
  const emberCount = isMobile ? 48 : 96;
  const emberGeo = createCrossedEmberGeo(0.052);
  const emberMat = new THREE.MeshBasicMaterial({
    map: emberTex,
    color: 0xffc66e,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const emberMesh = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
  emberMesh.frustumCulled = false;
  emberMesh.renderOrder = 5;
  emberMesh.scale.setScalar(0.0001);
  reentryRig.add(emberMesh);

  const emberSeeds = [];
  for (let e = 0; e < emberCount; e++) {
    const a = spaceHash2D(e, 2.3) * Math.PI * 2;
    const r = 0.25 + spaceHash2D(e, 6.7) * 1.35;
    emberSeeds.push({
      phase: e / emberCount,
      speed: 1.65 + spaceHash2D(e, 4.1) * 1.75,
      sx: Math.cos(a) * r,
      sy: Math.sin(a) * r,
      spreadX: Math.cos(a) * (0.8 + spaceHash2D(e, 8.3) * 2.1),
      spreadY: Math.sin(a) * (0.8 + spaceHash2D(e, 5.9) * 1.9),
      len: 1.6 + spaceHash2D(e, 9.1) * 2.8,
      w: 0.55 + spaceHash2D(e, 1.7) * 0.60,
      ang: a
    });
  }

  const instDummy = new THREE.Object3D();
  const alignDummy = new THREE.Object3D();
  const tmpVelNorm = new THREE.Vector3();
  const tmpVolCam = new THREE.Vector3();
  const tmpFiberPos = new THREE.Vector3();
  const tmpCamToEarth = new THREE.Vector3();
  const tmpSunProj = new THREE.Vector3();
  const tmpHaloUp = new THREE.Vector3();
  const tmpHaloBasis = new THREE.Matrix4();

  // Accumulated phase clocks (prevents sudden spin-up / reverse when power ramps!)
  let podSpinAngle = 0.0;
  let dmPhaseClock = 0.0;

  function updateEarthAtmosphere(cameraPos, earthVis) {
    if (!cameraPos || earthVis <= 0.01) {
      atmoHaloMesh.scale.setScalar(0.0001);
      atmoHaloMat.opacity = 0.0;
      return;
    }

    tmpCamToEarth.subVectors(cameraPos, earthGroup.position);
    const dist = tmpCamToEarth.length();
    if (dist <= earthRadius + 2.5) {
      atmoHaloMesh.scale.setScalar(0.0001);
      atmoHaloMat.opacity = 0.0;
      return;
    }

    tmpCamToEarth.divideScalar(dist);
    const rRatio = earthRadius / dist;
    const planeDistFromCenter = earthRadius * rRatio;
    const horizonRadius = earthRadius * Math.sqrt(Math.max(0.0001, 1.0 - rRatio * rRatio));

    atmoHaloMesh.position
      .copy(earthGroup.position)
      .addScaledVector(tmpCamToEarth, planeDistFromCenter);

    const sunDotU = MASTER_SUN_VEC.dot(tmpCamToEarth);
    tmpSunProj.copy(MASTER_SUN_VEC).addScaledVector(tmpCamToEarth, -sunDotU);
    if (tmpSunProj.lengthSq() < 0.0001) {
      tmpSunProj.set(1, 0, 0);
    } else {
      tmpSunProj.normalize();
    }
    tmpHaloUp.crossVectors(tmpCamToEarth, tmpSunProj).normalize();
    tmpHaloBasis.makeBasis(tmpSunProj, tmpHaloUp, tmpCamToEarth);
    atmoHaloMesh.quaternion.setFromRotationMatrix(tmpHaloBasis);

    const planeHalfSize = horizonRadius / 0.76;
    atmoHaloMesh.scale.set(planeHalfSize, planeHalfSize, 1.0);
    atmoHaloMat.opacity = 0.92 * earthVis;
  }

  // --------------------------------------------------------------------------
  // 6G. LIFECYCLE CONTROLLERS (100% API-COMPATIBLE + PURE 1,550 nm FSO PIPELINE)
  // --------------------------------------------------------------------------
  function updateIdle({ dt, t, cameraPos, chargeProgress = 0.5 }) {
    spaceGroup.scale.setScalar(1.0);
    groundGroup.scale.setScalar(1.0);
    reentryRig.scale.setScalar(0.0001);

    const camY = cameraPos ? cameraPos.y : 140.0;
    const earthVis = clamp01((camY - 72.0) / 36.0);
    earthGroup.scale.setScalar(earthVis > 0.01 ? 1.0 : 0.0001);
    earthGroup.position.copy(earthBasePos);
    earthMat.opacity = earthVis;
    cloudMat.opacity = earthVis * 0.68;

    heroOgs.telescopePivot.lookAt(gatewayPos);
    heroOgs.domePivot.rotation.y = Math.atan2(
      gatewayPos.x - SPACE_CONSTANTS.OGS_DOME_POS.x,
      gatewayPos.z - SPACE_CONSTANTS.OGS_DOME_POS.z
    );

    dmPhaseClock += dt * 2.4;
    for (let i = 0; i < aoPatLab.dmSegments.length; i++) {
      const seg = aoPatLab.dmSegments[i];
      const disp = Math.sin(dmPhaseClock + seg.phase) * 0.045;
      seg.tile.position.y = 0.05 + disp;
      seg.tile.rotation.x = Math.cos(dmPhaseClock * 0.88 + seg.phase) * 0.06;
      seg.tile.rotation.z = Math.sin(dmPhaseClock * 0.78 + seg.phase) * 0.06;
      seg.piston.scale.y = 1.0 + disp * 2.2;
    }

    podSpinAngle += dt * 0.055;
    orbitalDataCenter.podGroup.rotation.x = podSpinAngle;
    earthMesh.rotation.y += dt * 0.008;
    cloudMesh.rotation.y += dt * 0.013;

    uSpaceFade.value = earthVis;
    updateEarthAtmosphere(cameraPos, earthVis);
    orbitalSunMat.opacity = (0.52 + chargeProgress * 0.10) * earthVis;
    starMat.opacity = 0.80 * earthVis;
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
    // Explicit 1,550 nm FSO Space Telecom power envelopes (from cameraDirector)
    fiberPower,
    aoPatPower,
    modPower,
    beaconPower,
    uplinkPower,
    oislPower,
    returnBeamPower
  }) {
    void clampRetract;
    void sonicShock;
    void reentryBackdrop;
    void snowWindIntensity;
    void cloudBreach;

    const sf = clamp01(spaceFade);
    const pProg = clamp01(plungeProgress);
    const heat = clamp01(reentryHeat);
    const mTail = clamp01(meteorTail);

    const fPow = typeof fiberPower === 'number' ? clamp01(fiberPower) : clamp01(1.0 - pProg * 1.4);
    const aoPow =
      typeof aoPatPower === 'number'
        ? clamp01(aoPatPower)
        : typeof modPower === 'number'
          ? clamp01(modPower)
          : clamp01(0.45 + (1.0 - pProg) * 0.55);
    const bPow = typeof beaconPower === 'number' ? clamp01(beaconPower) : clamp01(aoPow * 0.85 + pProg * 0.35);
    const uPow = typeof uplinkPower === 'number' ? clamp01(uplinkPower) : clamp01(0.5 + pProg * 0.5);
    const oPow = typeof oislPower === 'number' ? clamp01(oislPower) : clamp01((pProg - 0.12) * 1.8);
    const retPow =
      typeof returnBeamPower === 'number'
        ? clamp01(returnBeamPower)
        : clamp01(Math.max(heat, mTail));

    spaceGroup.scale.setScalar(sf > 0.01 ? 1.0 : 0.0001);
    groundGroup.scale.setScalar(sf > 0.01 ? 1.0 : 0.0001);

    // 1. Altitude-Gated 2K Earth Curvature & Rayleigh Halo (zero clipping with OGS terrain!)
    const camY = cameraPos ? cameraPos.y : 140.0;
    const earthVis = clamp01((camY - 72.0) / 36.0) * sf;
    earthGroup.scale.setScalar(earthVis > 0.01 ? 1.0 : 0.0001);
    earthGroup.position.set(
      earthBasePos.x,
      earthBasePos.y - pProg * 42.0,
      earthBasePos.z - pProg * 24.0
    );
    earthMat.opacity = earthVis;
    cloudMat.opacity = earthVis * 0.68;
    earthMesh.rotation.y += dt * 0.009;
    cloudMesh.rotation.y += dt * 0.014;
    uSpaceFade.value = earthVis;
    updateEarthAtmosphere(cameraPos, earthVis);
    orbitalSunMat.opacity = 0.56 * earthVis;
    starMat.opacity = 0.84 * earthVis;

    // 2. Subterranean 1,550 nm Optical Fiber Backbone & Medical User Hub
    userHalo.rotation.z = t * 1.1;
    const fiberVis = Math.max(fPow, retPow * 0.55) * sf;
    for (let i = 0; i < fiberTubeMats.length; i++) {
      fiberTubeMats[i].opacity = fiberVis * (i === 0 ? 0.85 : 0.55);
    }
    for (let i = 0; i < fiberPackets.length; i++) {
      const pk = fiberPackets[i];
      const u = (pk.phase + t * pk.speed) % 1.0;
      pk.curve.getPointAt(u, tmpFiberPos);
      pk.sp.position.copy(tmpFiberPos);
      const env = Math.sin(u * Math.PI);
      const sz = fiberVis > 0.02 ? 2.4 + env * 1.6 : 0.0001;
      pk.sp.scale.set(sz, sz, 1.0);
      pk.mat.opacity = fiberVis * env * 0.88;
    }

    // 3. Hero OGS Observatory Telescope + Adaptive Optics Deformable Mirror + PAT FSMs
    heroOgs.telescopePivot.lookAt(gatewayPos);
    heroOgs.domePivot.rotation.y = Math.atan2(
      gatewayPos.x - SPACE_CONSTANTS.OGS_DOME_POS.x,
      gatewayPos.z - SPACE_CONSTANTS.OGS_DOME_POS.z
    );

    const optEnergy = Math.max(aoPow, uPow);
    const dmAmp = 0.045 + optEnergy * 0.145;
    dmPhaseClock += dt * (2.6 + optEnergy * 4.2);
    for (let i = 0; i < aoPatLab.dmSegments.length; i++) {
      const seg = aoPatLab.dmSegments[i];
      const wave =
        Math.sin(dmPhaseClock + seg.x * 2.4 + seg.phase) * 0.65 +
        Math.cos(dmPhaseClock * 1.35 + seg.z * 2.8 - seg.phase * 0.7) * 0.35;
      const disp = wave * dmAmp;
      seg.tile.position.y = 0.05 + disp;
      seg.tile.rotation.x = Math.cos(dmPhaseClock * 0.9 + seg.phase) * (0.08 + optEnergy * 0.18);
      seg.tile.rotation.z = Math.sin(dmPhaseClock * 1.1 - seg.phase) * (0.08 + optEnergy * 0.18);
      seg.piston.scale.y = Math.max(0.45, 1.0 + disp * 2.6);
    }
    aoPatLab.matDmFacet.emissiveIntensity = (0.35 + optEnergy * 1.15) * sf;

    for (let f = 0; f < aoPatLab.fsmMirrors.length; f++) {
      const fsm = aoPatLab.fsmMirrors[f];
      const jitter = 0.045 + optEnergy * 0.085;
      fsm.gimbal.rotation.x = fsm.baseRx + Math.sin(t * 19.0 + fsm.idx * 2.1) * jitter;
      fsm.gimbal.rotation.y = fsm.baseRy + Math.cos(t * 23.0 - fsm.idx * 1.7) * jitter;
    }

    aoPatLab.benchBeamMat.opacity = (0.22 + optEnergy * 0.76) * sf;
    aoPatLab.wfsBeamMat.opacity = (0.20 + Math.max(aoPow, bPow) * 0.76) * sf;
    aoPatLab.labLight.intensity = (1.1 + optEnergy * 2.8) * sf;
    aoPatLab.labFlareMat.opacity = (0.16 + optEnergy * 0.45) * sf;
    coudeBeamMat.opacity = (0.20 + optEnergy * 0.78) * sf;

    heroOgs.optFlareMat.opacity = uPow * sf * (0.72 + 0.22 * Math.sin(t * 11.0));
    heroOgs.beaconFlareMat.opacity = bPow * sf * (0.65 + 0.25 * Math.sin(t * 15.0));

    // 4. All-Optical Gateway Satellite, OISL Relays & Modular Space Data Center
    gateway.sat.rotation.y = Math.sin(t * 0.32) * 0.14;
    gateway.beaconMat.opacity = (0.35 + Math.max(bPow, uPow, oPow) * 0.55) * sf;
    podSpinAngle += dt * (0.055 + oPow * 0.085);
    orbitalDataCenter.podGroup.rotation.x = podSpinAngle;
    orbitalDataCenter.navBeaconMat.opacity = (0.30 + Math.max(oPow, retPow) * 0.65) * sf;
    orbitalDataCenter.navBeaconMat.color.setHex(retPow > 0.35 ? 0xff9e3d : 0x38bdf8);
    orbitalDataCenter.dcLight.intensity = (1.2 + Math.max(oPow, retPow) * 1.8) * sf;

    for (let i = 0; i < relaySats.length; i++) {
      const rs = relaySats[i];
      rs.mesh.position.y = rs.basePos.y + Math.sin(t * 0.75 + rs.phase) * 1.1;
    }

    // 5. PAT Beacon Laser, 1,550 nm Volumetric FSO Uplink, OISL & Volumetric Fire Return
    patBeaconLink.update(t, bPow * sf);
    opticalUplink.update({
      t,
      power: uPow * sf,
      fireMix: 0.0,
      flowSign: 1.0,
      cameraPos
    });
    primaryOislLink.update({
      t,
      power: oPow * sf,
      fireMix: retPow * 0.35,
      flowSign: retPow > 0.5 ? -1.0 : 1.0,
      cameraPos
    });
    for (let i = 0; i < oislMeshLinks.length; i++) {
      oislMeshLinks[i].update({
        t,
        power: oPow * 0.82 * sf,
        fireMix: 0.0,
        flowSign: 1.0,
        cameraPos
      });
    }
    returnDownlinkShaft.update({
      t,
      power: retPow * sf,
      fireMix: Math.min(1.0, heat * 1.15 + retPow * 0.35),
      flowSign: 1.0,
      cameraPos
    });

    // 6. IMAX 3D Volumetric Real-Fire Return Energy Head Plunging Toward Mount Everest!
    const activeReturnFire = Math.max(heat, retPow * 0.85, mTail);
    uReturnFireTime.value = t;
    uReturnFireHeat.value = activeReturnFire;

    if (dronePos && activeReturnFire > 0.015) {
      reentryRig.scale.setScalar(1.0);
      reentryRig.position.copy(dronePos);

      if (velDir && velDir.lengthSq() > 0.0001) {
        tmpVelNorm.copy(velDir).normalize();
        alignDummy.position.set(0, 0, 0);
        alignDummy.up.set(0, 1, 0);
        alignDummy.lookAt(tmpVelNorm);
        reentryRig.quaternion.copy(alignDummy.quaternion);
      } else if (droneQuat) {
        reentryRig.quaternion.copy(droneQuat);
      }

      if (volReturnFireMesh) {
        volReturnFireMesh.scale.setScalar(1.0);
        if (cameraPos) {
          reentryRig.updateMatrixWorld(true);
          volReturnFireMesh.worldToLocal(tmpVolCam.copy(cameraPos));
          uReturnFireCam.value.copy(tmpVolCam);
        }
      }

      const flk = 0.88 + 0.12 * Math.sin(t * 28.0);
      leadFlare.scale.setScalar((3.4 + activeReturnFire * 3.8) * flk);
      leadFlareMat.opacity = Math.min(0.88, activeReturnFire * 0.85 * flk);

      emberMesh.scale.setScalar(1.0);
      emberMat.opacity = Math.min(0.78, activeReturnFire * 0.74);
      const wakeSpan = 18.0 + activeReturnFire * 12.0;

      for (let e = 0; e < emberCount; e++) {
        const em = emberSeeds[e];
        const lp = (em.phase + t * em.speed) % 1.0;
        const lifeSc = Math.sin(lp * Math.PI);
        instDummy.position.set(
          em.sx + em.spreadX * lp,
          em.sy + em.spreadY * lp,
          1.2 - lp * wakeSpan
        );
        instDummy.rotation.set(0, 0, em.ang);
        instDummy.scale.set(
          em.w * (0.55 + lifeSc * 0.65),
          em.w * (0.55 + lifeSc * 0.65),
          em.len * (0.65 + lp * 0.95) * Math.max(0.05, lifeSc)
        );
        instDummy.updateMatrix();
        emberMesh.setMatrixAt(e, instDummy.matrix);
      }
      emberMesh.instanceMatrix.needsUpdate = true;
    } else {
      reentryRig.scale.setScalar(0.0001);
      if (volReturnFireMesh) volReturnFireMesh.scale.setScalar(0.0001);
      leadFlareMat.opacity = 0.0;
      emberMesh.scale.setScalar(0.0001);
      emberMat.opacity = 0.0;
    }
  }

  function updateCinema() {
    spaceGroup.scale.setScalar(0.0001);
    groundGroup.scale.setScalar(0.0001);
    reentryRig.scale.setScalar(0.0001);
    aoPatLab.labLight.intensity = 0.0;
    orbitalDataCenter.dcLight.intensity = 0.0;
  }

  function dispose() {
    isDisposed = true;
    try {
      starGeo.dispose();
      starMat.dispose();
      earthTexBundle.dayTex.dispose();
      earthTexBundle.roughTex.dispose();
      earthTexBundle.cloudTex.dispose();
      atmoHaloTex.dispose();
      padTex.albedoTex.dispose();
      padTex.bumpTex.dispose();
      primaryMirrorTex.dispose();
      wfsTex.dispose();
      mliTex.albedoTex.dispose();
      mliTex.bumpTex.dispose();
      solarTex.dispose();
      radiatorTex.dispose();
      serverTex.albedoTex.dispose();
      serverTex.emissiveTex.dispose();
      emberTex.dispose();
      [spaceGroup, reentryRig].forEach((grp) => {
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
    reentryRig,
    updateIdle,
    updateLaunch,
    updateCinema,
    dispose
  };
}
