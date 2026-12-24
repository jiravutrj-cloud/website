/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6B — Orbital Space Data Center,
 *           4K Real ESRI Satellite Earth & IMAX Hypersonic Re-Entry Spectacle)
 * Purpose : Upgrades Earth to true Google Earth / ISS 4K realism by streaming
 *           live ESRI World Imagery satellite tiles (Zoom 2 -> Zoom 3 Global ->
 *           Zoom 4–5 Eurasia / Tibetan Plateau / Himalayas focus) reprojected
 *           from Web Mercator onto a 4096×2048 Equirectangular CanvasTexture
 *           with ocean specular roughness masking, night city lights, a separate
 *           rotating 3D volumetric cloud deck, and dual-layer Rayleigh/Exosphere
 *           atmospheric limb scattering mathematically aligned to MASTER_SUN_VEC.
 *           Also delivers a thrilling, non-cartoon 3-layer NASA/Starship ionized
 *           plasma bow-shock, 36-unit cinematic meteor fire wake, 96 incandescent
 *           ablation streaks, double Mach shock cones & Prandtl-Glauert burst.
 *           100% WebGPU & Mobile safe (zero TSL crashes, scale(0.0001) pools).
 * ============================================================================
 */

import * as THREE from 'three/webgpu';

// ============================================================================
// 1. SHARED ORBITAL GEOMETRY CONSTANTS & UNIFIED MASTER SUN VECTOR
//    Earth placed at (0, -210, -180) with Radius 320:
//      • From Launch Bay (0, 125, 250): glowing Earth limb rises to -2° right
//        inside the bay mouth — towering, monumental IMAX scale!
//      • Throughout the entire atmospheric descent down to Everest (y=42, z=130):
//        Valkyrie stays >85u above the sphere surface (ZERO clipping inside Earth!).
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

/**
 * Exact Web Mercator normalized Y [0..1] -> Geographic Latitude in degrees.
 */
function mercYToLatDeg(my) {
  const rad = Math.atan(Math.sinh(Math.PI * (1.0 - 2.0 * my)));
  return (rad * 180.0) / Math.PI;
}

// ============================================================================
// 3. 4K REAL ESRI SATELLITE EARTH HYDRATION & PLANETARY LAYER TEXTURES
// ============================================================================

/**
 * Pre-allocates the 4K (4096×2048 Desktop / 2048×1024 Mobile) Earth Day canvas,
 * Ocean Specular Roughness canvas, Night City Lights canvas, and Separate 3D
 * Volumetric Cloud Layer canvas before Frame 1 (zero WebGPU stalls!).
 */
function createPreallocatedRealEarthTextures(isMobile = false) {
  const w = isMobile ? 2048 : 4096;
  const h = isMobile ? 1024 : 2048;

  const cvDay = document.createElement('canvas');
  cvDay.width = w;
  cvDay.height = h;
  const ctxDay = cvDay.getContext('2d');

  // Specular roughness map (ocean = smooth reflective ~0.34, land = matte ~0.88)
  const roughW = isMobile ? 512 : 1024;
  const roughH = isMobile ? 256 : 512;
  const cvRough = document.createElement('canvas');
  cvRough.width = roughW;
  cvRough.height = roughH;
  const ctxRough = cvRough.getContext('2d');

  // Night city lights map
  const cvNight = document.createElement('canvas');
  cvNight.width = roughW;
  cvNight.height = roughH;
  const ctxNight = cvNight.getContext('2d');

  // Paint instant Frame-0 high-altitude Earth fallback (offline-safe & polar caps!)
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
    const polarCap = Math.max(0.0, (Math.abs(v - 0.5) - 0.41) / 0.09);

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

      if (polarCap > 0.01) {
        const pc = Math.min(1.0, polarCap * 1.35);
        r = r * (1 - pc) + 235 * pc;
        g = g * (1 - pc) + 242 * pc;
        b = b * (1 - pc) + 252 * pc;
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

  // Fill initial Roughness (smooth oceans vs matte continents) & Night City Lights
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

/**
 * Streams live ESRI World Imagery real satellite tiles onto the 4K Equirectangular
 * Earth canvas (with exact Web Mercator -> Equirectangular latitude reprojection!)
 * and automatically extracts real ocean-vs-land specular roughness from the imagery!
 */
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
  // Crisp ISS / IMAX natural orbital contrast & vibrant ocean-to-Himalaya color separation
  ctx.filter = 'contrast(1.12) saturate(1.14) brightness(1.03)';

  for (let i = 0; i < results.length; i++) {
    const r = results[i];
    if (!r || r.status !== 'fulfilled' || !r.value) continue;

    const { tx, ty, img } = r.value;
    const latNorth = mercYToLatDeg(ty / n);
    const latSouth = mercYToLatDeg((ty + 1) / n);

    const px0 = (tx / n) * cw;
    const px1 = ((tx + 1) / n) * cw;
    const py0 = ((90.0 - latNorth) / 180.0) * ch;
    const py1 = ((90.0 - latSouth) / 180.0) * ch;

    const pw = px1 - px0;
    const ph = py1 - py0;
    ctx.drawImage(img, px0 - 0.5, py0 - 0.5, pw + 1.0, ph + 1.0);
    loaded++;
  }
  ctx.restore();

  if (loaded > 0) {
    dayTex.needsUpdate = true;

    // Derive physically accurate Ocean Specular vs Matte Continent Roughness Map
    // directly from the real ESRI satellite pixels!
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
        // Deep blue satellite ocean signature: blue strongly exceeds red & low brightness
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

/**
 * Generates a separate high-detail 3D Volumetric Orbital Cloud Deck texture
 * (swirling cyclonic systems, ITCZ bands & wispy jet-stream cirrus) so clouds
 * float physically ABOVE the real 4K satellite Earth with real parallax!
 */
function createOrbitalCloudLayerTexture(isMobile = false) {
  const w = isMobile ? 1024 : 2048;
  const h = isMobile ? 512 : 1024;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');

  // Build at 512×256 then upscale smoothly for fast, soft volumetric wispy edges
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

      // Keep a clearer atmospheric window right over Everest / Tibetan Plateau (28°N, 87°E)
      // so the real satellite Himalayas shine cleanly beneath the orbital descent!
      const lonDeg = u * 360.0 - 180.0;
      const latDeg = 90.0 - v * 180.0;
      const dHim = Math.hypot((lonDeg - 87.0) * 0.72, latDeg - 28.0);
      const himalayaWindow = Math.max(0.28, Math.min(1.0, (dHim - 5.0) / 16.0));

      const curl = cpuFbm2D(sx * 3.2 + 8.4, sy * 4.4 + sz * 3.2, 3) * 0.95;
      const macro = cpuFbm2D(sx * 4.2 + curl + sy * 1.5, sz * 4.2 - curl * 0.8 + sy * 3.4, 4);
      const fine = cpuFbm2D(sx * 11.0 - curl, sz * 11.0 + sy * 8.0, 3);

      const raw = macro * 0.72 + fine * 0.28;
      const alpha = Math.max(0.0, Math.min(1.0, (raw - 0.50) / 0.28)) * himalayaWindow;

      const idx = (py * sw + px) * 4;
      d[idx] = 248;
      d[idx + 1] = 251;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(alpha * 208);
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

// ============================================================================
// 4. SCI-FI LAUNCH BAY & PHOTOREALISTIC IMAX RE-ENTRY VFX TEXTURES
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

/**
 * Generates realistic multi-spectrum Hypersonic Plasma Sheath textures:
 *   • mode 'ion'  : Outer Nitrogen/Oxygen dissociation veil (Starship violet-magenta-cyan)
 *   • mode 'fire' : Main fiery incandescent orange-amber turbulent bow shock
 *   • mode 'core' : Searing white-gold stagnation pocket right at the nose/chin
 */
function createHypersonicPlasmaLayerTexture(mode = 'fire') {
  const w = 256;
  const h = 256;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let py = 0; py < h; py++) {
    const v = 1.0 - py / (h - 1); // 1 = nose stagnation apex, 0 = trailing wake edge
    const noseStag = Math.max(0, Math.min(1, (v - 0.06) / 0.88));
    const aftFade = Math.max(0, Math.min(1, v / 0.42));

    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const ang = u * Math.PI * 2.0;

      // High-velocity longitudinal plasma streaks + turbulent shock eddies
      const streak = cpuNoise2D(Math.cos(ang) * 7.5 + 2.1, Math.sin(ang) * 7.5 + v * 2.4);
      const turb =
        cpuFbm2D(Math.cos(ang) * 2.6 + 3.1, Math.sin(ang) * 2.6 + v * 6.5, 3) * 0.62 +
        streak * 0.38;

      let r, g, b, maxAlpha;
      if (mode === 'ion') {
        // Authentic SpaceX Starship outer ionized plasma (magenta-violet -> electric peach)
        const k = Math.max(0, Math.min(1, noseStag * 0.72 + (turb - 0.38) * 0.45));
        r = 148 + (255 - 148) * k;
        g = 62 + (112 - 62) * k;
        b = 235 + (148 - 235) * k;
        maxAlpha = 142;
      } else if (mode === 'core') {
        // Searing white-gold stagnation zone hugging nose & chin
        const coreMask = Math.pow(noseStag, 1.55);
        r = 255;
        g = 205 + 48 * coreMask;
        b = 115 + 125 * coreMask;
        maxAlpha = 195 * coreMask;
      } else {
        // Main fiery orange-gold re-entry bow shock
        const hotK = Math.max(0, Math.min(1, noseStag * 0.86 + (turb - 0.32) * 0.48));
        r = 255;
        g = 86 + 138 * hotK;
        b = 18 + 128 * Math.pow(hotK, 1.45);
        maxAlpha = 178;
      }

      const alpha = Math.max(
        0,
        Math.min(1, aftFade * (0.24 + noseStag * 0.76) * (0.40 + turb * 0.70))
      );

      const idx = (py * w + px) * 4;
      d[idx] = Math.round(r);
      d[idx + 1] = Math.round(g);
      d[idx + 2] = Math.round(b);
      d[idx + 3] = Math.round(alpha * maxAlpha);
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

function createPrandtlConeTexture() {
  const w = 256;
  const h = 256;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(sizeOr256(w), sizeOr256(h));
  const d = img.data;

  for (let py = 0; py < h; py++) {
    const v = 1.0 - py / (h - 1);
    const tipFade = Math.max(0, Math.min(1, (1.0 - v) / 0.24));
    const tailFade = Math.max(0, Math.min(1, v / 0.44));
    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const ang = u * Math.PI * 2.0;
      const turb = cpuFbm2D(Math.cos(ang) * 3.2 + 1.4, Math.sin(ang) * 3.2 + v * 4.8, 3);
      const alpha = tipFade * tailFade * (0.44 + turb * 0.56);
      const idx = (py * w + px) * 4;
      d[idx] = 236;
      d[idx + 1] = 246;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(alpha * 150);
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

function sizeOr256(v) {
  return v || 256;
}

/**
 * Generates a sleek parabolic bow-shock geometry oriented forward along +Z
 * matching Valkyrie's hypersonic shockwave contour.
 */
function createParabolicBowShockGeo(lenBack = 2.6, lenFront = 2.35, maxRad = 2.25, expCurve = 0.56) {
  const pts = [];
  const steps = 20;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const z = -lenBack + t * (lenBack + lenFront);
    const rad = Math.pow(Math.max(0.001, 1.0 - t), expCurve) * maxRad;
    pts.push(new THREE.Vector2(rad, z));
  }
  const geo = new THREE.LatheGeometry(pts, 40);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 5. SPACE DATA CENTER, 4K REAL SATELLITE EARTH & IMAX RE-ENTRY FACTORY
// ============================================================================

/**
 * Creates the Orbital Space Data Center, 4K Real ESRI Satellite Earth with 3D
 * Cloud Deck & Dual-Layer Atmosphere, and Grand IMAX Hypersonic Re-Entry Rig.
 * @param {{ scene: THREE.Scene, glowTex: THREE.Texture, state: ReturnType<import('../config.js').createInitialState> }} params
 */
export function createSpaceDataCenter({ scene, glowTex, state }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let isDisposed = false;

  const spaceGroup = new THREE.Group();
  spaceGroup.visible = true; // Permanently mounted in WebGPU (scale to 0.0001 in cinema)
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

  const plasmaIonTex = createHypersonicPlasmaLayerTexture('ion');
  const plasmaFireTex = createHypersonicPlasmaLayerTexture('fire');
  const plasmaCoreTex = createHypersonicPlasmaLayerTexture('core');
  const prandtlConeTex = createPrandtlConeTexture();

  // --------------------------------------------------------------------------
  // 5A. Orbital Space Data Center — LAUNCH BAY 01 (Anchored at DOCK_BASE)
  // --------------------------------------------------------------------------
  const stationGroup = new THREE.Group();
  stationGroup.position.copy(SPACE_CONSTANTS.DOCK_BASE);
  spaceGroup.add(stationGroup);

  const matBayTitanium = new THREE.MeshStandardMaterial({
    color: 0x162236,
    roughness: 0.36,
    metalness: 0.78,
    envMapIntensity: 0.95,
    fog: false
  });
  const matBayFloor = new THREE.MeshStandardMaterial({
    color: 0x0c1626,
    roughness: 0.28,
    metalness: 0.65,
    envMapIntensity: 1.05,
    fog: false
  });
  const matServerWall = new THREE.MeshStandardMaterial({
    map: rackTextures.albedoTex,
    emissive: new THREE.Color(0x5eead4),
    emissiveMap: rackTextures.emissiveTex,
    emissiveIntensity: 1.25,
    roughness: 0.42,
    metalness: 0.55,
    fog: false
  });
  const matCyanStrip = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const matSolarPanel = new THREE.MeshStandardMaterial({
    map: solarTex,
    color: 0xc2d8f2,
    roughness: 0.24,
    metalness: 0.72,
    envMapIntensity: 1.15,
    fog: false
  });

  const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.32, 22.0), matBayFloor);
  bayFloor.position.set(0, -1.68, -3.5);
  bayFloor.receiveShadow = true;
  stationGroup.add(bayFloor);

  const bayCeiling = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.38, 21.5), matBayTitanium);
  bayCeiling.position.set(0, 3.35, -3.5);
  stationGroup.add(bayCeiling);

  [-1, 1].forEach((side) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.1, 21.6), matServerWall);
    wall.position.set(side * 5.75, 0.85, -3.5);
    stationGroup.add(wall);

    const guideRail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 20.4), matCyanStrip);
    guideRail.position.set(side * 2.15, -1.49, -3.6);
    stationGroup.add(guideRail);
  });

  const runwayStrips = [];
  for (let i = 0; i < 6; i++) {
    const zOff = 3.5 - i * 3.1;

    const rib = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.22, 0.36), matBayTitanium);
    rib.position.set(0, 3.06, zOff);
    stationGroup.add(rib);

    const ceilLed = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.05, 0.08), matCyanStrip);
    ceilLed.position.set(0, 2.93, zOff);
    stationGroup.add(ceilLed);

    const rMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const rBar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.04, 0.14), rMat);
    rBar.position.set(0, -1.50, zOff - 1.2);
    stationGroup.add(rBar);
    runwayStrips.push({ mat: rMat, idx: i });
  }

  const signMat = new THREE.MeshBasicMaterial({
    map: signTex,
    transparent: true,
    opacity: 0.92,
    depthWrite: false,
    fog: false
  });
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 1.28), signMat);
  signMesh.position.set(0, 2.26, -13.6);
  stationGroup.add(signMesh);

  const dockClamps = [];
  const clampSpecs = [
    { sx: -1, sz:  1, x: -2.45, z:  1.15 },
    { sx:  1, sz:  1, x:  2.45, z:  1.15 },
    { sx: -1, sz: -1, x: -2.45, z: -1.65 },
    { sx:  1, sz: -1, x:  2.45, z: -1.65 }
  ];
  for (let c = 0; c < clampSpecs.length; c++) {
    const cs = clampSpecs[c];
    const pivot = new THREE.Group();
    pivot.position.set(cs.x, -1.52, cs.z);
    stationGroup.add(pivot);

    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.38, 0.28), matBayTitanium);
    strut.position.set(cs.sx * -0.18, 0.65, 0);
    strut.rotation.z = cs.sx * 0.28;
    pivot.add(strut);

    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.42), matCyanStrip);
    pad.position.set(cs.sx * -0.46, 1.24, 0);
    pivot.add(pad);

    dockClamps.push({ pivot, sx: cs.sx });
  }

  const outerRingGroup = new THREE.Group();
  outerRingGroup.position.set(0, 0.85, -15.2);
  stationGroup.add(outerRingGroup);

  outerRingGroup.add(new THREE.Mesh(new THREE.TorusGeometry(9.6, 0.36, 12, 64), matBayTitanium));
  outerRingGroup.add(new THREE.Mesh(new THREE.TorusGeometry(9.18, 0.065, 8, 64), matCyanStrip));

  [-1, 1].forEach((side) => {
    const boom = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.24, 0.28), matBayTitanium);
    boom.position.set(side * 10.6, 0.85, -14.8);
    stationGroup.add(boom);

    const wing = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.08, 4.4), matSolarPanel);
    wing.position.set(side * 15.8, 0.85, -14.8);
    wing.rotation.x = 0.24;
    stationGroup.add(wing);
  });

  const bayLight = new THREE.PointLight(0x38bdf8, 1.15, 22.0, 1.8);
  bayLight.position.set(0, 2.2, 0.5);
  stationGroup.add(bayLight);

  // --------------------------------------------------------------------------
  // 5B. MONUMENTAL 4K REAL ESRI SATELLITE EARTH + 3D CLOUD DECK + DUAL HALO
  //     Oriented so the real Himalayan Arc, Tibetan Plateau & Indian Ocean
  //     sit dead-center beneath Valkyrie's orbital descent!
  // --------------------------------------------------------------------------
  const earthGroup = new THREE.Group();
  earthGroup.position.copy(SPACE_CONSTANTS.EARTH_CENTER);
  spaceGroup.add(earthGroup);

  const earthSegW = isMobile ? 64 : 112;
  const earthSegH = isMobile ? 48 : 80;
  const earthGeo = new THREE.SphereGeometry(SPACE_CONSTANTS.EARTH_RADIUS, earthSegW, earthSegH);

  // Real-Time 4K Satellite Earth PBR Surface (Ocean Specular + Night City Lights)
  const earthMat = new THREE.MeshStandardMaterial({
    map: earthBundle.dayTex,
    roughnessMap: earthBundle.roughTex,
    roughness: 1.0,
    metalness: 0.14,
    emissive: new THREE.Color(0xffc980),
    emissiveMap: earthBundle.nightTex,
    emissiveIntensity: 0.55,
    envMapIntensity: 0.42,
    fog: false
  });
  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  // Align Himalayas (28°N, 87°E) directly facing Launch Bay & Valkyrie's descent track!
  earthMesh.rotation.set(-0.18, Math.PI - 0.04, 0.06);
  earthGroup.add(earthMesh);

  // Layer 2: Separate 3D Volumetric Orbital Cloud Deck Sphere (Real Parallax Depth!)
  const cloudSphereMat = new THREE.MeshStandardMaterial({
    map: orbitalCloudTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.86,
    roughness: 0.92,
    metalness: 0.0,
    depthWrite: false,
    fog: false
  });
  const cloudSphereMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SPACE_CONSTANTS.EARTH_RADIUS * 1.008, isMobile ? 48 : 80, isMobile ? 36 : 56),
    cloudSphereMat
  );
  cloudSphereMesh.rotation.copy(earthMesh.rotation);
  cloudSphereMesh.renderOrder = 1;
  earthGroup.add(cloudSphereMesh);

  // Layer 3A: Inner Sunlit Rayleigh Atmospheric Limb Shell (crisp cyan-azure horizon)
  const atmoInnerMat = new THREE.MeshLambertMaterial({
    color: 0x72c8ff,
    emissive: new THREE.Color(0x1b66b8),
    emissiveIntensity: 0.54,
    transparent: true,
    opacity: 0.30,
    side: THREE.FrontSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const atmoInnerMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SPACE_CONSTANTS.EARTH_RADIUS * 1.022, 64, 42),
    atmoInnerMat
  );
  atmoInnerMesh.renderOrder = 2;
  earthGroup.add(atmoInnerMesh);

  // Layer 3B: Outer Exosphere Atmospheric Glow Halo (ethereal sapphire edge bloom)
  const atmoOuterMat = new THREE.MeshLambertMaterial({
    color: 0x3b82f6,
    emissive: new THREE.Color(0x0c3470),
    emissiveIntensity: 0.42,
    transparent: true,
    opacity: 0.16,
    side: THREE.BackSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const atmoOuterMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SPACE_CONSTANTS.EARTH_RADIUS * 1.054, 56, 36),
    atmoOuterMat
  );
  atmoOuterMesh.renderOrder = 2;
  earthGroup.add(atmoOuterMesh);

  // Start Non-Blocking Progressive Real Satellite Earth Hydration:
  //   Pass 1: Global ESRI Zoom 2 (16 tiles — instant whole-planet photo!)
  //   Pass 2: Global ESRI Zoom 3 (64 tiles — sharp continents, oceans & roughness mask!)
  //   Pass 3: High-Res Eurasia / India / Tibet / Himalayas Zoom 4 (16 tiles)
  //   Pass 4 (Desktop Ultra): Ultra-HD Himalayas / Tibetan Plateau Zoom 5 (12 tiles!)
  async function hydrateRealSatelliteEarth() {
    try {
      await streamEsriEarthTilesIntoEquirectangular(
        earthBundle.dayCanvas,
        earthBundle.dayTex,
        earthBundle.roughCanvas,
        earthBundle.roughTex,
        2,
        null,
        () => isDisposed,
        true
      );
      if (isDisposed) return;

      // Pass 2: Zoom 3 Global (focus upper/mid latitudes first + full sunlit Asia/Europe/Africa)
      await streamEsriEarthTilesIntoEquirectangular(
        earthBundle.dayCanvas,
        earthBundle.dayTex,
        earthBundle.roughCanvas,
        earthBundle.roughTex,
        3,
        { txMin: 0, txMax: 7, tyMin: 1, tyMax: 6 },
        () => isDisposed,
        true
      );
      if (isDisposed) return;

      // Pass 3: Zoom 4 High-Detail Asia / India / Himalayas / China
      // (lon ~45°E..135°E -> tx: 10..13 | lat ~0°..66°N -> ty: 4..7)
      await streamEsriEarthTilesIntoEquirectangular(
        earthBundle.dayCanvas,
        earthBundle.dayTex,
        null,
        null,
        4,
        { txMin: 10, txMax: 13, tyMin: 4, tyMax: 7 },
        () => isDisposed,
        false
      );
      if (isDisposed) return;

      // Pass 4 (Desktop Ultra): Zoom 5 Razor-Sharp Himalayan Arc & Tibetan Plateau
      // (lon ~67.5°E..112.5°E -> tx: 22..25 | lat ~11°N..41°N -> ty: 12..14)
      if (!isMobile && state.ultra) {
        await streamEsriEarthTilesIntoEquirectangular(
          earthBundle.dayCanvas,
          earthBundle.dayTex,
          null,
          null,
          5,
          { txMin: 22, txMax: 25, tyMin: 12, tyMax: 14 },
          () => isDisposed,
          false
        );
      }
    } catch (err) {
      console.warn('[spaceDataCenter] Real Satellite Earth hydration fallback active:', err);
    }
  }
  hydrateRealSatelliteEarth();

  // --------------------------------------------------------------------------
  // 5C. Deep-Space Instanced Starfield & Unified-Sun Orbital Solar Corona
  // --------------------------------------------------------------------------
  const starCount = isMobile ? 420 : state.ultra ? 1100 : 560;
  const starGeo = new THREE.OctahedronGeometry(0.20, 0);
  const starMat = new THREE.MeshBasicMaterial({
    color: 0xe6f2ff,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const starFieldMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starFieldMesh.frustumCulled = false;

  const starDummy = new THREE.Object3D();
  for (let i = 0; i < starCount; i++) {
    const theta = hash2D(i, 1.3) * Math.PI * 2.0;
    const phi = Math.acos(1.0 - 2.0 * hash2D(i, 4.7));
    const rad = 280.0 + hash2D(i, 8.9) * 200.0;
    starDummy.position.set(
      SPACE_CONSTANTS.DOCK_BASE.x + Math.sin(phi) * Math.cos(theta) * rad,
      SPACE_CONSTANTS.DOCK_BASE.y + Math.cos(phi) * rad,
      SPACE_CONSTANTS.DOCK_BASE.z + Math.sin(phi) * Math.sin(theta) * rad
    );
    starDummy.scale.setScalar(0.45 + hash2D(i, 6.1) * 1.25);
    starDummy.updateMatrix();
    starFieldMesh.setMatrixAt(i, starDummy.matrix);
  }
  starFieldMesh.instanceMatrix.needsUpdate = true;
  spaceGroup.add(starFieldMesh);

  // Orbital Unfiltered Sun Corona & Anamorphic Streak aligned strictly to MASTER_SUN_VEC
  const orbitalSunGroup = new THREE.Group();
  spaceGroup.add(orbitalSunGroup);

  const orbSunCoreMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xfff8ec,
    transparent: true,
    opacity: 0.56,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const orbSunCore = new THREE.Sprite(orbSunCoreMat);
  orbSunCore.scale.set(105, 105, 1);
  orbitalSunGroup.add(orbSunCore);

  const orbSunStreakMat = new THREE.SpriteMaterial({
    map: sunStreakTex,
    color: 0xdff2ff,
    transparent: true,
    opacity: 0.34,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const orbSunStreak = new THREE.Sprite(orbSunStreakMat);
  orbSunStreak.scale.set(270, 20, 1);
  orbitalSunGroup.add(orbSunStreak);

  // --------------------------------------------------------------------------
  // 5D. GRAND IMAX HYPERSONIC RE-ENTRY SPECTACLE (VELOCITY-ALIGNED RIG)
  //     • 3-Layer Detached Bow Shock (Ionized Violet Veil + Fire Shell + Gold Core)
  //     • 48-Puff Volumetric Meteor Fire/Smoke Wake (36 units long!)
  //     • 96 High-Speed Incandescent Ablation Streaks
  //     • Double Supersonic Mach Shock Cones + Prandtl-Glauert Vapor Burst
  //     • High-Altitude Blowing Alpine Snow-Mist Aerobraking Shear
  // --------------------------------------------------------------------------
  const reentryRig = new THREE.Group();
  reentryRig.visible = true;
  reentryRig.scale.setScalar(0.0001);
  spaceGroup.add(reentryRig);

  // Layer 1: Outer Ionized Nitrogen/Oxygen Dissociation Veil (SpaceX Starship violet-peach!)
  const plasmaIonMat = new THREE.MeshBasicMaterial({
    map: plasmaIonTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const plasmaIonMesh = new THREE.Mesh(
    createParabolicBowShockGeo(4.8, 2.55, 2.85, 0.54),
    plasmaIonMat
  );
  plasmaIonMesh.position.set(0, -0.18, 0.25);
  plasmaIonMesh.renderOrder = 4;
  reentryRig.add(plasmaIonMesh);

  // Layer 2: Main Turbulent Fiery Re-Entry Plasma Bow-Shock Sheath
  const plasmaFireMat = new THREE.MeshBasicMaterial({
    map: plasmaFireTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const plasmaFireMesh = new THREE.Mesh(
    createParabolicBowShockGeo(3.4, 2.38, 2.28, 0.58),
    plasmaFireMat
  );
  plasmaFireMesh.position.set(0, -0.16, 0.22);
  plasmaFireMesh.renderOrder = 4;
  reentryRig.add(plasmaFireMesh);

  // Layer 3: Inner Searing White-Gold Stagnation Pocket hugging RCC nose & chin
  const plasmaCoreMat = new THREE.MeshBasicMaterial({
    map: plasmaCoreTex,
    color: 0xffffff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const plasmaCoreMesh = new THREE.Mesh(
    createParabolicBowShockGeo(1.6, 2.22, 1.55, 0.64),
    plasmaCoreMat
  );
  plasmaCoreMesh.position.set(0, -0.14, 0.16);
  plasmaCoreMesh.renderOrder = 4;
  reentryRig.add(plasmaCoreMesh);

  // Incandescent Stagnation Point Flare right beneath Valkyrie's 1,800°C nose cone
  const noseHeatMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffb866,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const noseHeatSprite = new THREE.Sprite(noseHeatMat);
  noseHeatSprite.position.set(0, -0.34, 1.98);
  noseHeatSprite.scale.set(3.8, 2.4, 1);
  noseHeatSprite.renderOrder = 4;
  reentryRig.add(noseHeatSprite);

  // 48-Puff Grand Volumetric Meteor Fire & Ionized Plasma Wake (36 units trailing aft!)
  const wakePuffCount = isMobile ? 24 : state.ultra ? 48 : 32;
  const wakePuffs = [];
  for (let w = 0; w < wakePuffCount; w++) {
    const tier = w % 4;
    const puffHex =
      tier === 0 ? 0xffd280 : tier === 1 ? 0xff7b29 : tier === 2 ? 0xd93d1a : 0x9b4de0;
    const wMat = new THREE.SpriteMaterial({
      map: w % 2 === 0 ? cloudTexA : cloudTexB,
      color: puffHex,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      fog: false,
      depthWrite: false
    });
    const sp = new THREE.Sprite(wMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    reentryRig.add(sp);
    wakePuffs.push({
      sprite: sp,
      mat: wMat,
      phase: w / wakePuffCount,
      seedX: (hash2D(w, 2.7) - 0.5) * 2.0,
      seedY: (hash2D(w, 6.1) - 0.5) * 2.0,
      speed: 1.65 + hash2D(w, 9.3) * 0.95,
      baseSize: 1.25 + hash2D(w, 3.8) * 1.75
    });
  }

  // 96 High-Velocity Incandescent Ablation Streaks & Plasma Filaments
  const emberCount = isMobile ? 42 : state.ultra ? 96 : 60;
  const emberGeo = new THREE.PlaneGeometry(0.052, 0.78);
  emberGeo.rotateX(Math.PI / 2);
  const emberMat = new THREE.MeshBasicMaterial({
    color: 0xffd488,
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
    const rad = 0.65 + hash2D(i, 7.1) * 2.85;
    emberSeeds.push({
      x: Math.cos(ang) * rad,
      y: Math.sin(ang) * rad * 0.70 - 0.14,
      phase: hash2D(i, 9.7),
      speed: 1.60 + hash2D(i, 5.5) * 1.45,
      size: 0.35 + hash2D(i, 2.3) * 0.85
    });
  }
  const emberDummy = new THREE.Object3D();

  // Double Supersonic Mach Shock Cones + Prandtl-Glauert Vapor Burst
  const sonicGroup = new THREE.Group();
  sonicGroup.visible = true;
  sonicGroup.scale.setScalar(0.0001);
  reentryRig.add(sonicGroup);

  const vaporConeMat1 = new THREE.MeshBasicMaterial({
    map: prandtlConeTex,
    color: 0xeef7ff,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const coneGeo1 = new THREE.ConeGeometry(3.65, 5.8, 40, 1, true);
  coneGeo1.rotateX(Math.PI / 2);
  const machConeMesh1 = new THREE.Mesh(coneGeo1, vaporConeMat1);
  machConeMesh1.position.set(0, 0.05, -0.55);
  machConeMesh1.renderOrder = 4;
  sonicGroup.add(machConeMesh1);

  // Secondary aft wing-root Mach shock cone
  const vaporConeMat2 = new THREE.MeshBasicMaterial({
    map: prandtlConeTex,
    color: 0xd8ecff,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const coneGeo2 = new THREE.ConeGeometry(4.45, 4.6, 36, 1, true);
  coneGeo2.rotateX(Math.PI / 2);
  const machConeMesh2 = new THREE.Mesh(coneGeo2, vaporConeMat2);
  machConeMesh2.position.set(0, 0.04, -2.15);
  machConeMesh2.renderOrder = 4;
  sonicGroup.add(machConeMesh2);

  const vaporDiscMat = new THREE.MeshBasicMaterial({
    map: vaporDiscTex,
    color: 0xf2f9ff,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const vaporDiscMesh = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 6.4), vaporDiscMat);
  vaporDiscMesh.position.set(0, 0.05, -0.82);
  vaporDiscMesh.renderOrder = 4;
  sonicGroup.add(vaporDiscMesh);

  // High-Altitude Blowing Snow-Mist & Wind Shear Rushing Past Braking Airframe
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
  // 5E. Upper-Stratosphere Cloud Breach Deck (Seamless Space -> Everest Gate)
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

  // --------------------------------------------------------------------------
  // 5F. PUBLIC LIFECYCLE CONTROLLERS (100% COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function updateIdle({ dt, t, cameraPos, chargeProgress = 1.0 }) {
    spaceGroup.scale.setScalar(1.0);
    stationGroup.scale.setScalar(1.0);
    earthGroup.scale.setScalar(1.0);
    earthGroup.position.copy(SPACE_CONSTANTS.EARTH_CENTER);

    // Subtle planetary & differential cloud-deck rotation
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

    cloudSphereMat.opacity = 0.86;
    atmoInnerMat.opacity = 0.30;
    atmoOuterMat.opacity = 0.16;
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

    // 2. Monumental 4K Satellite Earth Approach & Dual-Layer Atmospheric Limb
    if (sf > 0.01) {
      earthGroup.scale.setScalar(1.0 + plunge * 0.08);
      earthGroup.position.set(
        SPACE_CONSTANTS.EARTH_CENTER.x,
        SPACE_CONSTANTS.EARTH_CENTER.y + plunge * 12.0,
        SPACE_CONSTANTS.EARTH_CENTER.z + plunge * 18.0
      );
      earthMesh.rotation.y += dt * 0.004;
      cloudSphereMesh.rotation.y += dt * 0.0062;

      cloudSphereMat.opacity = 0.86 * sf;
      atmoInnerMat.opacity = (0.30 + heat * 0.08) * sf;
      atmoOuterMat.opacity = 0.16 * sf;
      starMat.opacity = 0.88 * sf;
    } else {
      earthGroup.scale.setScalar(0.0001);
      cloudSphereMat.opacity = 0.0;
      atmoInnerMat.opacity = 0.0;
      atmoOuterMat.opacity = 0.0;
      starMat.opacity = 0.0;
    }

    // 3. Unified-Sun Orbital Corona
    if (cameraPos && sf > 0.02) {
      tmpSunPos.copy(cameraPos).addScaledVector(MASTER_SUN_VEC, 430.0);
      orbitalSunGroup.position.copy(tmpSunPos);
      orbitalSunGroup.scale.setScalar(1.0);
      orbSunCoreMat.opacity = 0.52 * sf;
      orbSunStreakMat.opacity = 0.30 * sf;
    } else {
      orbitalSunGroup.scale.setScalar(0.0001);
      orbSunCoreMat.opacity = 0.0;
      orbSunStreakMat.opacity = 0.0;
    }

    // 4. Grand Velocity-Aligned 3-Layer Plasma Bow-Shock, 36u Fire Wake,
    //    96 Ablation Sparks, Double Mach Cone & Blowing Alpine Snow Shear
    const fxActive = heat > 0.01 || mTail > 0.01 || sShock > 0.01 || sw > 0.01;
    if (fxActive && dronePos) {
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

      // 4A. 3-Layer Hypersonic Plasma Bow-Shock (Ion Violet -> Fiery Amber -> White-Gold Core)
      if (heat > 0.01) {
        const flicker = 0.92 + 0.08 * Math.sin(t * 23.0);
        const hSq = Math.pow(heat, 1.15);

        plasmaIonTex.offset.y = -(t * 1.95) % 1.0;
        plasmaFireTex.offset.y = -(t * 1.55) % 1.0;
        plasmaCoreTex.offset.y = -(t * 2.25) % 1.0;

        plasmaIonMesh.scale.set(0.92 + heat * 0.18, 0.90 + heat * 0.16, 0.96 + heat * 0.22);
        plasmaIonMat.opacity = Math.min(0.46, 0.44 * heat * flicker);

        plasmaFireMesh.scale.set(0.94 + heat * 0.16, 0.92 + heat * 0.15, 0.96 + heat * 0.18);
        plasmaFireMat.opacity = Math.min(0.62, 0.60 * hSq * flicker);

        plasmaCoreMesh.scale.set(0.92 + heat * 0.14, 0.90 + heat * 0.14, 0.96 + heat * 0.10);
        plasmaCoreMat.opacity = Math.min(0.68, 0.66 * Math.pow(heat, 1.45) * flicker);

        noseHeatSprite.scale.set((2.8 + heat * 2.1) * flicker, (1.8 + heat * 1.4) * flicker, 1);
        noseHeatMat.opacity = Math.min(0.46, 0.44 * hSq * flicker);
      } else {
        plasmaIonMesh.scale.setScalar(0.0001);
        plasmaFireMesh.scale.setScalar(0.0001);
        plasmaCoreMesh.scale.setScalar(0.0001);
        plasmaIonMat.opacity = 0.0;
        plasmaFireMat.opacity = 0.0;
        plasmaCoreMat.opacity = 0.0;
        noseHeatMat.opacity = 0.0;
      }

      // 4B. Grand 36-Unit Volumetric Meteor Fire Wake & 96 High-Velocity Ablation Streaks
      const wakeStrength = Math.max(heat * 0.90, mTail);
      if (wakeStrength > 0.01) {
        const tailLen = 18.0 + mTail * 18.0;
        for (let w = 0; w < wakePuffCount; w++) {
          const pf = wakePuffs[w];
          const life = (pf.phase + t * pf.speed) % 1.0;
          const zBack = 0.8 - life * tailLen;
          const spread = 0.42 + life * life * 3.2;

          pf.sprite.position.set(
            pf.seedX * spread,
            pf.seedY * spread * 0.72 + life * 0.65,
            zBack
          );
          const sz = pf.baseSize * (0.58 + life * 2.35);
          pf.sprite.scale.set(sz * 1.15, sz * 1.45, 1);

          const env = Math.sin(life * Math.PI) * (1.0 - life * 0.42);
          pf.mat.opacity = env * 0.26 * wakeStrength;
        }

        emberMat.opacity = Math.min(0.72, 0.66 * wakeStrength);
        for (let i = 0; i < emberCount; i++) {
          const es = emberSeeds[i];
          const life = (es.phase + t * es.speed) % 1.0;
          const zPos = 1.9 - life * (14.5 + mTail * 14.0);
          emberDummy.position.set(
            es.x * (0.72 + life * 1.05),
            es.y * (0.72 + life * 0.95),
            zPos
          );
          emberDummy.rotation.set(0, 0, 0);
          const fade = Math.sin(life * Math.PI);
          emberDummy.scale.set(
            es.size,
            1.0,
            Math.max(0.0001, es.size * (0.9 + mTail * 1.9) * fade)
          );
          emberDummy.updateMatrix();
          emberMesh.setMatrixAt(i, emberDummy.matrix);
        }
        emberMesh.instanceMatrix.needsUpdate = true;
      } else {
        emberMat.opacity = 0.0;
        for (let w = 0; w < wakePuffCount; w++) {
          wakePuffs[w].sprite.scale.setScalar(0.0001);
          wakePuffs[w].mat.opacity = 0.0;
        }
      }

      // 4C. Double Supersonic Mach Shock Cones + Prandtl-Glauert Condensation Disc
      if (sShock > 0.01) {
        sonicGroup.scale.setScalar(1.0);
        const coneBreath = 0.95 + 0.05 * Math.sin(t * 11.0);
        prandtlConeTex.offset.y = -(t * 1.35) % 1.0;

        machConeMesh1.scale.set(0.92 + sShock * 0.22, 0.92 + sShock * 0.22, 1.0);
        vaporConeMat1.opacity = 0.46 * sShock * coneBreath;

        machConeMesh2.scale.set(0.88 + sShock * 0.26, 0.88 + sShock * 0.26, 1.0);
        vaporConeMat2.opacity = 0.30 * sShock * coneBreath;

        vaporDiscMesh.scale.setScalar((0.78 + sShock * 0.42) * coneBreath);
        vaporDiscMesh.rotation.z = t * 0.26;
        vaporDiscMat.opacity = 0.44 * sShock;
      } else {
        sonicGroup.scale.setScalar(0.0001);
        vaporConeMat1.opacity = 0.0;
        vaporConeMat2.opacity = 0.0;
        vaporDiscMat.opacity = 0.0;
      }

      // 4D. High-Altitude Blowing Snow-Mist & Wind Shear Rushing Past Braking Airframe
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
      sonicGroup.scale.setScalar(0.0001);
      noseHeatMat.opacity = 0.0;
      emberMat.opacity = 0.0;
      vaporDiscMat.opacity = 0.0;
      for (let w = 0; w < wakePuffCount; w++) {
        wakePuffs[w].sprite.scale.setScalar(0.0001);
        wakePuffs[w].mat.opacity = 0.0;
      }
      for (let am = 0; am < alpineMistCount; am++) {
        alpineMistPuffs[am].sprite.scale.setScalar(0.0001);
        alpineMistPuffs[am].mat.opacity = 0.0;
      }
    }

    // 5. Stratosphere Cloud Breach Deck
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
      plasmaIonTex.dispose();
      plasmaFireTex.dispose();
      plasmaCoreTex.dispose();
      prandtlConeTex.dispose();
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
