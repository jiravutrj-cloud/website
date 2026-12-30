/**
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/everestWorld.js (Module 7 of 10 — 100% Complete Full)
 * Build   : BUILD 20:16 (224x224 High-Res Himalayan Massif + AWS Terrarium
 *           Everest Real DEM + Exposed Dark Granite Cliffs + Clear OGS Approach)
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

const GRAZING_START = new THREE.Vector3(16.9, 161.2, 114.0);
const GRAZING_END = new THREE.Vector3(0.0, 14.2, -148.0);
const GRAZING_DIR = new THREE.Vector3().subVectors(GRAZING_END, GRAZING_START).normalize();
const GRAZING_BACK = GRAZING_DIR.clone().negate();

const LAYER_TITLE_SPECS = Object.freeze([
  {
    sCenter: 0.315,
    pCenter: 0.070,
    title: 'ORGAN CLOUD 2.0',
    sub: 'LAYER 01 • EXOSPHERE (500 KM) • RAJAVITHI COE 1989 → 2027',
    accentCss: '#7dd3fc'
  },
  {
    sCenter: 0.460,
    pCenter: 0.205,
    title: 'WEBSITE',
    sub: 'LAYER 02 • THERMOSPHERE (240 KM) • AURORA & OBSERVATORY',
    accentCss: '#34d399'
  },
  {
    sCenter: 0.605,
    pCenter: 0.340,
    title: 'ANATOMY',
    sub: 'LAYER 03 • MESOSPHERE (72 KM) • 3D EIGHT-ORGAN EXPLORER',
    accentCss: '#fbbf24'
  },
  {
    sCenter: 0.750,
    pCenter: 0.475,
    title: 'AI SKILL LAB',
    sub: 'LAYER 04 • STRATOSPHERE (28 KM) • OZONE & SMART ACADEMY',
    accentCss: '#38bdf8'
  },
  {
    sCenter: 0.885,
    pCenter: 0.600,
    title: 'PROGRAM',
    sub: 'LAYER 05 • TROPOSPHERE (8.8 KM) • CLOUD DECK → GIFT OF LIFE',
    accentCss: '#e0f2fe'
  }
]);

const tslRevSmoothEverest = (lo, hi, x) => float(1.0).sub(smoothstep(lo, hi, x));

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

function evalGrazingPoint(sIn, outVec = new THREE.Vector3()) {
  const s = clamp01(sIn);
  return outVec.lerpVectors(GRAZING_START, GRAZING_END, s);
}

function createAnamorphicFlareTexEverest() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 64);

  // Smooth elliptical feathered anamorphic streak (zero hard rectangular top/bottom edges!)
  ctx.save();
  ctx.translate(128, 32);
  ctx.scale(1.0, 0.14);
  const streakGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 120);
  streakGrad.addColorStop(0.00, 'rgba(255, 255, 255, 0.96)');
  streakGrad.addColorStop(0.24, 'rgba(219, 244, 255, 0.56)');
  streakGrad.addColorStop(0.58, 'rgba(125, 211, 252, 0.14)');
  streakGrad.addColorStop(0.88, 'rgba(56, 189, 248, 0.00)');
  streakGrad.addColorStop(1.00, 'rgba(56, 189, 248, 0.00)');
  ctx.fillStyle = streakGrad;
  ctx.beginPath();
  ctx.arc(0, 0, 120, 0, Math.PI * 2.0);
  ctx.fill();
  ctx.restore();

  // Soft pinpoint central optical core
  const coreGrad = ctx.createRadialGradient(128, 32, 0, 128, 32, 24);
  coreGrad.addColorStop(0.00, 'rgba(255, 255, 255, 1.00)');
  coreGrad.addColorStop(0.35, 'rgba(224, 242, 254, 0.48)');
  coreGrad.addColorStop(0.85, 'rgba(125, 211, 252, 0.00)');
  coreGrad.addColorStop(1.00, 'rgba(125, 211, 252, 0.00)');
  ctx.fillStyle = coreGrad;
  ctx.fillRect(0, 0, 256, 64);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createVolumetricCloudDeckTex(size = 256) {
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
      const n1 = fbm2D(u * 8.0, v * 8.0, 4);
      const n2 = fbm2D(u * 18.0 + 4.2, v * 18.0 - 2.7, 3);
      const idx = (y * size + x) * 4;
      d[idx] = Math.round(clamp01(n1) * 255);
      d[idx + 1] = Math.round(clamp01(n2) * 255);
      d[idx + 2] = Math.round(clamp01(n1 * 0.6 + n2 * 0.4) * 255);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function createCloudBillowTex() {
  const s = 128;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0.0, 'rgba(255,255,255,0.92)');
  g.addColorStop(0.55, 'rgba(220,238,255,0.45)');
  g.addColorStop(1.0, 'rgba(220,238,255,0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Tileable periodic 2D value noise so repeated Himalayan rock & snow micro-detail
 * maps wrap cleanly across the 224x224 massif without visible UV tile seams.
 */
function tileableAlpineNoise2D(u, v, period, seed = 0.0) {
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

/**
 * Seamless 3-channel Alpine Micro-Detail Map for Everest granite cliffs & snow:
 *   • R = Wind-carved snow sastrugi / sharp micro-ridges (ridgeTex)
 *   • G = Fractured Himalayan granite mineral grain (rockGrain)
 *   • B = Crevice micro ambient occlusion (microAo)
 */
function createAlpineMicroDetailTex(size = 256) {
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

      // R: Anisotropic wind-swept snow sastrugi ridges
      const r1 = 1.0 - Math.abs(tileableAlpineNoise2D(u, v, 6, 1.1) * 2.0 - 1.0);
      const r2 = 1.0 - Math.abs(tileableAlpineNoise2D(u, v, 14, 2.7) * 2.0 - 1.0);
      const r3 = tileableAlpineNoise2D(u, v, 28, 4.3);
      const ridgeVal = clamp01(Math.pow(r1, 1.45) * 0.52 + Math.pow(r2, 1.35) * 0.34 + r3 * 0.14);

      // G: Multi-frequency fractured granite grain
      const g1 = tileableAlpineNoise2D(u, v, 8, 5.9);
      const g2 = tileableAlpineNoise2D(u, v, 18, 7.4);
      const g3 = tileableAlpineNoise2D(u, v, 38, 9.2);
      const rockVal = clamp01(g1 * 0.45 + g2 * 0.35 + g3 * 0.20);

      // B: Micro ambient occlusion accentuating crevices & rocky ledges
      const microAo = clamp01(0.32 + ridgeVal * 0.40 + rockVal * 0.28);

      const idx = (py * s + px) * 4;
      d[idx] = Math.round(ridgeVal * 255);
      d[idx + 1] = Math.round(rockVal * 255);
      d[idx + 2] = Math.round(microAo * 255);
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

/**
 * Loads BOTH real Mount Everest satellite imagery (Esri World Imagery) AND
 * real elevation data (AWS Terrarium DEM, 27.9881°N 86.9250°E, zoom 12 2x2)
 * in parallel before the AAA Pre-Load Lock unlocks the GO button.
 */
function loadEverestSatelliteAndDemAsync(targetSatTex, uSatBlend, onDemReady) {
  const z = 12;
  const x0 = 3036;
  const y0 = 1711;

  const satPromise = new Promise((resolve) => {
    try {
      const cv = document.createElement('canvas');
      cv.width = 512;
      cv.height = 512;
      const ctx = cv.getContext('2d');
      let loaded = 0;
      let settled = 0;
      let done = false;

      const finish = () => {
        if (done) return;
        done = true;
        if (loaded >= 2) {
          targetSatTex.image = cv;
          targetSatTex.needsUpdate = true;
          uSatBlend.value = 0.56;
        }
        resolve(loaded >= 2);
      };

      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            try {
              ctx.drawImage(img, dx * 256, dy * 256, 256, 256);
              loaded += 1;
            } catch (_) {}
            settled += 1;
            if (settled === 4) finish();
          };
          img.onerror = () => {
            settled += 1;
            if (settled === 4) finish();
          };
          img.src = `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y0 + dy}/${x0 + dx}`;
        }
      }
      setTimeout(finish, 4800);
    } catch (_) {
      resolve(false);
    }
  });

  const demPromise = new Promise((resolve) => {
    try {
      const DEM_SIZE = 256;
      const cv = document.createElement('canvas');
      cv.width = DEM_SIZE;
      cv.height = DEM_SIZE;
      const ctx = cv.getContext('2d', { willReadFrequently: true });
      let loaded = 0;
      let settled = 0;
      let done = false;

      const finish = () => {
        if (done) return;
        done = true;
        if (loaded >= 2) {
          try {
            const raw = ctx.getImageData(0, 0, DEM_SIZE, DEM_SIZE).data;
            const elev = new Float32Array(DEM_SIZE * DEM_SIZE);
            let minH = Infinity;
            let maxH = -Infinity;
            for (let i = 0; i < elev.length; i++) {
              const idx = i * 4;
              // AWS Terrarium formula: meters = (R * 256 + G + B / 256) - 32768
              const h = raw[idx] * 256.0 + raw[idx + 1] + raw[idx + 2] / 256.0 - 32768.0;
              const safeH = Number.isFinite(h) && h > 1000 && h < 9200 ? h : 5800.0;
              elev[i] = safeH;
              if (safeH < minH) minH = safeH;
              if (safeH > maxH) maxH = safeH;
            }
            const span = Math.max(400.0, maxH - minH);
            const norm = new Float32Array(DEM_SIZE * DEM_SIZE);
            for (let i = 0; i < elev.length; i++) {
              norm[i] = clamp01((elev[i] - minH) / span);
            }
            if (typeof onDemReady === 'function') {
              onDemReady(norm, DEM_SIZE);
            }
            resolve(true);
            return;
          } catch (_) {}
        }
        resolve(false);
      };

      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            try {
              ctx.drawImage(img, dx * 128, dy * 128, 128, 128);
              loaded += 1;
            } catch (_) {}
            settled += 1;
            if (settled === 4) finish();
          };
          img.onerror = () => {
            settled += 1;
            if (settled === 4) finish();
          };
          img.src = `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x0 + dx}/${y0 + dy}.png`;
        }
      }
      setTimeout(finish, 4800);
    } catch (_) {
      resolve(false);
    }
  });

  return Promise.allSettled([satPromise, demPromise]);
}

/**
 * Bilinear interpolation over the decoded Everest Terrarium DEM heightfield
 * so real Himalayan ridges & couloirs integrate smoothly with zero stair-stepping.
 */
function sampleDemBilinear(demGrid, demSize, uIn, vIn) {
  const u = clamp01(uIn) * (demSize - 1);
  const v = clamp01(vIn) * (demSize - 1);
  const x0 = Math.floor(u);
  const y0 = Math.floor(v);
  const x1 = Math.min(demSize - 1, x0 + 1);
  const y1 = Math.min(demSize - 1, y0 + 1);
  const fx = u - x0;
  const fy = v - y0;

  const h00 = demGrid[y0 * demSize + x0];
  const h10 = demGrid[y0 * demSize + x1];
  const h01 = demGrid[y1 * demSize + x0];
  const h11 = demGrid[y1 * demSize + x1];

  const top = h00 + (h10 - h00) * fx;
  const bot = h01 + (h11 - h01) * fx;
  return top + (bot - top) * fy;
}

/**
 * IMAX 70mm Sculpted Mount Everest Range:
 *   • High-Resolution Circular Massif (224x224 desktop / 128x128 mobile, 3.0m pitch)
 *     eliminating low-poly pyramid facets and straight horizon slab edges
 *   • Real AWS Terrarium Everest DEM fused with multi-octave sharp glacial arêtes
 *   • Exposed Dark Himalayan Granite Cliffs streaked with wind-carved snow gullies
 *   • Precision-Graded OGS Observatory & AO/PAT Lab Terrace (y = 14.42m) PLUS a
 *     completely cleared Southern Viewing Apron (wz > 128.5) so the Stage 1/2
 *     camera NEVER collides with snow at 00:16!
 */
function createEverestMassif(isMobile = false, skyUniforms = null) {
  const seg = isMobile ? 128 : 224;
  const SIZE = 680.0;
  const CENTER_Z = 62.0; // Spans worldZ = -278 .. +402

  const geo = new THREE.PlaneGeometry(SIZE, SIZE, seg, seg);
  geo.rotateX(-Math.PI * 0.5);

  const pos = geo.attributes.position;
  const uvAttr = geo.attributes.uv;

  function applyMassifElevations(demGrid = null, demSize = 0) {
    for (let i = 0; i < pos.count; i++) {
      const wx = pos.getX(i);
      const localZ = pos.getZ(i);
      const wz = localZ + CENTER_Z;
      const u = uvAttr.getX(i);
      const v = 1.0 - uvAttr.getY(i);

      // Circular radial envelope from massif center (0, 62) -> seamless alpine horizon
      const radialDist = Math.hypot(wx, localZ);
      const radialMask = 1.0 - smoother01((radialDist - 190.0) / 142.0);

      // Multi-octave Himalayan ridged multifractal (razor arêtes + steep rock couloirs)
      const warpX = (fbm2D(wx * 0.011 + 2.1, wz * 0.011 - 1.7, 3) - 0.5) * 18.0;
      const warpZ = (fbm2D(wx * 0.011 - 3.4, wz * 0.011 + 4.2, 3) - 0.5) * 18.0;
      const sx = wx + warpX;
      const sz = wz + warpZ;

      const fLow = fbm2D(sx * 0.009 + 3.1, sz * 0.009 - 2.4, 4);
      const r1 = 1.0 - Math.abs(fbm2D(sx * 0.0185 - 1.4, sz * 0.0185 + 2.8, 4) * 2.0 - 1.0);
      const r2 = 1.0 - Math.abs(fbm2D(sx * 0.042 + 5.2, sz * 0.042 - 4.1, 3) * 2.0 - 1.0);
      const r3 = 1.0 - Math.abs(noise2D(wx * 0.095 - 2.7, wz * 0.095 + 6.3) * 2.0 - 1.0);

      const proceduralRidge =
        Math.pow(clamp01(r1), 2.15) * 27.5 +
        Math.pow(clamp01(r2), 2.05) * 11.2 +
        Math.pow(clamp01(r3), 1.80) * 3.4;

      // Blend real Mount Everest AWS Terrarium DEM elevation when loaded
      let baseRelief = -10.5 + fLow * 16.5 + proceduralRidge;
      if (demGrid && demSize > 0) {
        const demNorm = sampleDemBilinear(demGrid, demSize, u, v);
        // Enhance Himalayan vertical relief while keeping sharp micro-ridges on top
        const demElev = -14.0 + Math.pow(demNorm, 1.18) * 52.0;
        baseRelief = demElev * 0.62 + baseRelief * 0.38 + Math.pow(clamp01(r2), 2.0) * 5.2;
      }

      // Dramatic flanking Himalayan massif walls along the 1989 flight valley (wz = -55 .. +96)
      const inFlightBand =
        smoother01((wz + 95.0) / 55.0) * (1.0 - smoother01((wz - 98.0) / 34.0));
      const valleyCarve = Math.exp(-(wx * wx) / (32.0 * 32.0)) * inFlightBand;
      const flankLift =
        smoother01((Math.abs(wx) - 26.0) / 44.0) *
        (1.0 - smoother01((Math.abs(wx) - 165.0) / 95.0)) *
        inFlightBand *
        24.0;

      // Heroic Everest / Lhotse pyramidal rock faces looming behind OGS & beside 1989 flight
      const everestPeaks =
        Math.exp(-((wx + 58.0) * (wx + 58.0) / 2500.0 + (wz - 14.0) * (wz - 14.0) / 2400.0)) * 34.0 +
        Math.exp(-((wx - 66.0) * (wx - 66.0) / 2800.0 + (wz + 10.0) * (wz + 10.0) / 2600.0)) * 32.0 +
        Math.exp(-((wx - 4.0) * (wx - 4.0) / 2400.0 + (wz - 62.0) * (wz - 62.0) / 1800.0)) * 18.0;

      // Supporting alpine summit ridge directly beneath the OGS & AO/PAT complex
      const obsSpur =
        Math.exp(-((wx - 2.5) * (wx - 2.5) / 1800.0 + (wz - 122.0) * (wz - 122.0) / 1400.0)) * 10.5;

      let y =
        (baseRelief + flankLift + everestPeaks + obsSpur) * radialMask -
        24.0 * (1.0 - radialMask);

      // Keep central 1989 flight valley cleanly below paper airplane trajectory
      y -= valleyCarve * 12.5;

      // PRECISION GRADING #1: OGS Dome (-2.5, 14.5, 121.0) & AO/PAT Lab (9.4, 14.5, 126.2)
      // Flat, rock-solid summit terrace at y = 14.42m with ZERO snow clipping inside glass lab!
      const dOgs = Math.hypot(wx - -2.5, wz - 121.0);
      const dLab = Math.hypot(wx - 9.4, wz - 126.2);
      const dComplex = Math.min(dOgs, dLab);
      const padBlend = 1.0 - smoother01((dComplex - 13.0) / 12.0);
      y = y * (1.0 - padBlend) + 14.42 * padBlend;

      // PRECISION GRADING #2: Cleared Southern Foreground Apron & Stage 1/2 Camera Corridor
      // Guarantees the entire approach view from (-28, 27.8, 166) -> (17.2, 19.9, 136.8) -> OGS
      // slopes gracefully downward from the terrace edge (14.32m -> 3.8m) so the camera
      // NEVER hits a snow ridge wall at 00:16!
      const southMask = smoother01((wz - 127.5) / 11.5);
      if (southMask > 0.0005) {
        const corridorX = 1.0 - smoother01((Math.abs(wx - -4.0) - 38.0) / 36.0);
        const apronFactor = Math.max(southMask * corridorX, smoother01((wz - 135.0) / 18.0) * 0.85);
        const slopeDrop = smoother01((wz - 128.0) / 36.0);
        const subtleApronNoise = (fLow - 0.5) * 1.4;
        const apronCeiling = 14.15 - slopeDrop * 10.2 + subtleApronNoise;
        if (y > apronCeiling) {
          y = y * (1.0 - apronFactor) + apronCeiling * apronFactor;
        }
      }

      // PRECISION GRADING #3: User Hub Spur (-42, 5.5, 166)
      const dHub = Math.hypot(wx - -42.0, wz - 166.0);
      const hubBlend = 1.0 - smoother01((dHub - 9.0) / 15.0);
      y = y * (1.0 - hubBlend) + 5.42 * hubBlend;

      pos.setY(i, y);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }

  // Immediate sculpted Frame-0 terrain (replaced seamlessly by Real DEM before GO unlocks!)
  applyMassifElevations(null, 0);

  // Procedural High-Frequency Detail + Async Esri Satellite Placeholder
  const detailTex = createAlpineMicroDetailTex(isMobile ? 192 : 256);
  const satPlaceholderCv = document.createElement('canvas');
  satPlaceholderCv.width = 4;
  satPlaceholderCv.height = 4;
  const spCtx = satPlaceholderCv.getContext('2d');
  spCtx.fillStyle = '#dce6f2';
  spCtx.fillRect(0, 0, 4, 4);
  const satTex = new THREE.CanvasTexture(satPlaceholderCv);
  satTex.colorSpace = THREE.SRGBColorSpace;
  satTex.wrapS = THREE.ClampToEdgeWrapping;
  satTex.wrapT = THREE.ClampToEdgeWrapping;
  satTex.needsUpdate = true;

  const uHazeCol = uniform(new THREE.Color(0xdce8f4));
  const uHazeStrength = uniform(0.66);
  const uSatBlend = uniform(0.0);
  const uTerrainFade = uniform(1.0);
  const uSkyZenith = (skyUniforms && skyUniforms.uZenithCol) || uHazeCol;
  const uSkyHorizon = (skyUniforms && skyUniforms.uHorizonCol) || uHazeCol;
  const uSkyNadir = (skyUniforms && skyUniforms.uNadirCol) || uHazeCol;

  let mat;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const L = normalize(vec3(UNIFIED_SUN_DIR.x, UNIFIED_SUN_DIR.y, UNIFIED_SUN_DIR.z));

    // Dual-Frequency Micro-Detail (wind-carved snow sastrugi + fractured granite rock grain)
    const dMed = texture(detailTex, pUv.mul(32.0));
    const dFine = texture(detailTex, pUv.mul(88.0));
    const ridgeTex = dMed.r.mul(0.58).add(dFine.r.mul(0.42));
    const rockGrain = dMed.g.mul(0.55).add(dFine.g.mul(0.45));
    const microAo = dMed.b.mul(0.62).add(dFine.b.mul(0.38));

    // Himalayan Stratified Granite Rock Bands vs. Wind-Loaded Snow & Glacial Couloirs
    const slopeUp = clamp(N.y, 0.0, 1.0);
    const strata = sin(positionWorld.y.mul(0.62).add(rockGrain.mul(3.8))).mul(0.5).add(0.5);
    const altSnowLift = smoothstep(-2.0, 30.0, positionWorld.y).mul(0.07);

    // Steep rock faces (slopeUp < 0.78) expose dramatic dark charcoal-slate Himalayan granite;
    // flatter crests, terraces & snow gullies accumulate bright sunlit alpine snow!
    const snowMetric = slopeUp.add(ridgeTex.sub(0.5).mul(0.16)).sub(rockGrain.mul(0.06)).add(altSnowLift);
    const snowMask = clamp(smoothstep(0.73, 0.87, snowMetric), 0.0, 1.0);
    const iceMask = clamp(smoothstep(0.64, 0.78, snowMetric).mul(float(1.0).sub(snowMask)), 0.0, 1.0);

    const graniteCharcoal = vec3(0.085, 0.115, 0.165);
    const graniteSlate = vec3(0.22, 0.26, 0.32);
    const graniteCol = mix(graniteCharcoal, graniteSlate, clamp(strata.mul(0.55).add(rockGrain.mul(0.45)), 0.0, 1.0))
      .mul(float(0.72).add(microAo.mul(0.46)));
    const glacialIce = vec3(0.44, 0.62, 0.80);
    const sunlitSnow = vec3(0.96, 0.98, 1.00).mul(float(0.91).add(ridgeTex.mul(0.12)));

    let baseAlbedo = mix(graniteCol, glacialIce, iceMask.mul(0.62));
    baseAlbedo = mix(baseAlbedo, sunlitSnow, snowMask);

    // Blend real Esri Everest satellite texture while preserving sharp granite-vs-snow contrast
    const satRgb = texture(satTex, pUv).rgb;
    const satContrasted = mix(baseAlbedo, satRgb.mul(float(0.84).add(ridgeTex.mul(0.26))), uSatBlend.mul(0.42));
    const albedo = mix(satContrasted, sunlitSnow, snowMask.mul(0.36));

    // Analytic IMAX Himalayan Direct Sunlight + Deep Glacial Cobalt Shadow Fill + Snow Sparkle
    const ndl = max(float(0.0), dot(N, L));
    const wrapDiff = clamp(dot(N, L).mul(0.65).add(0.35), 0.0, 1.0);
    const sunCol = vec3(1.10, 1.03, 0.95).mul(ndl.mul(0.92));
    const skyAmb = mix(vec3(0.26, 0.40, 0.62), vec3(0.56, 0.71, 0.88), wrapDiff)
      .mul(float(0.38).add(microAo.mul(0.28)));

    const V = normalize(cameraPosition.sub(positionWorld));
    const H = normalize(L.add(V));
    const snowSpec = pow(max(float(0.0001), dot(N, H)), float(42.0)).mul(snowMask).mul(0.28);
    const rockRim = pow(max(float(0.0001), dot(N, H)), float(14.0))
      .mul(float(1.0).sub(snowMask))
      .mul(0.10);

    let litCol = albedo
      .mul(sunCol.add(skyAmb))
      .add(vec3(1.0, 0.98, 0.95).mul(snowSpec))
      .add(vec3(0.75, 0.84, 0.95).mul(rockRim));

    // Exact analytical Sky Dome color along view ray so outer terrain perimeter
    // dissolves bit-for-bit invisibly into the sky dome (ZERO horizontal sky seam!)
    const rayDir = normalize(positionWorld.sub(cameraPosition));
    const skyUpperT = pow(smoothstep(-0.08, 0.92, rayDir.y), float(0.78));
    const skyLowerT = pow(smoothstep(-0.04, 0.88, rayDir.y.negate()), float(0.85));
    const exactSkyCol = mix(mix(uSkyHorizon, uSkyZenith, skyUpperT), uSkyNadir, skyLowerT);
    // Distance atmospheric perspective + smooth circular edge & altitude dissolve into exact sky color
    const camDist = length(cameraPosition.sub(positionWorld));
    const distFog = smoothstep(68.0, 310.0, camDist).mul(uHazeStrength);
    const localRad = length(vec2(positionLocal.x, positionLocal.z));
    const edgeDissolve = smoothstep(165.0, 315.0, localRad);
    const totalDissolve = clamp(max(edgeDissolve, float(1.0).sub(uTerrainFade)), 0.0, 1.0);

    litCol = mix(litCol, uHazeCol, distFog);
    litCol = mix(litCol, exactSkyCol, totalDissolve);

    mat = new THREE.MeshBasicNodeMaterial({ fog: false });
    mat.colorNode = clamp(litCol, vec3(0.0), vec3(1.06));
  } catch (_) {
    mat = new THREE.MeshStandardMaterial({
      color: 0xe6eff8,
      roughness: 0.84,
      metalness: 0.04
    });
  }

  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(0, 0, CENTER_Z);
  mesh.frustumCulled = false;

  const readyPromise = loadEverestSatelliteAndDemAsync(satTex, uSatBlend, (demGrid, demSize) => {
    applyMassifElevations(demGrid, demSize);
  });

  return {
    mesh,
    uHazeCol,
    uHazeStrength,
    uTerrainFade,
    readyPromise,
    dispose() {
      geo.dispose();
      mat.dispose();
      detailTex.dispose();
      satTex.dispose();
    }
  };
}

// ============================================================================
// 5. 1989 ORIGAMI PAPER AIRPLANE BUILDER (MUSEUM-GRADE SUNLIT CLASSIC DART)
// ============================================================================
function createOrigamiPaperAirplane() {
  const group = new THREE.Group();
  group.visible = false;
  group.scale.setScalar(0.0001);

  // Authentic folded classic dart origami airplane (3.0m long, 1.84m wingspan)
  // Nose points unmistakably forward along +Z (matches Object3D.lookAt -> paperLook).
  // ALL upper wing triangles use verified CCW upward (+Y) normals so they catch
  // warm Himalayan sunlight brightly instead of falling into inverted shadow!
  const verts = new Float32Array([
    // --- UPPER MAIN WINGS (CCW -> +Y Sunlit Normals) ---
    // Left main wing panel (Nose -> Inner crease tail -> Outer wing tip)
     0.00,  0.03,  1.86,  -0.11,  0.01, -1.06,  -0.88,  0.17, -1.16,
    // Right main wing panel (Nose -> Outer wing tip -> Inner crease tail)
     0.00,  0.03,  1.86,   0.88,  0.17, -1.16,   0.11,  0.01, -1.06,

    // --- UPPER FOLDED WINGLET RIBS (adds layered real-paper silhouette!) ---
    // Left upturned wingtip fold
    -0.52,  0.10,  0.08,  -0.88,  0.17, -1.16,  -0.96,  0.27, -1.18,
    // Right upturned wingtip fold
     0.52,  0.10,  0.08,   0.96,  0.27, -1.18,   0.88,  0.17, -1.16,

    // --- INNER V-VALLEY CENTER FOLD (Crisp origami paper seam along spine) ---
    // Left inner valley wall
     0.00,  0.03,  1.86,   0.00, -0.05, -0.96,  -0.11,  0.01, -1.06,
    // Right inner valley wall
     0.00,  0.03,  1.86,   0.11,  0.01, -1.06,   0.00, -0.05, -0.96,

    // --- STREAMLINED VENTRAL FUSELAGE KEEL (Outward -X / +X sunlit-vs-shadowed contrast) ---
    // Left keel face (normal points -X)
     0.00,  0.03,  1.86,  -0.01, -0.26, -0.84,  -0.11,  0.01, -1.06,
    // Right keel face (normal points +X)
     0.00,  0.03,  1.86,   0.11,  0.01, -1.06,   0.01, -0.26, -0.84,

    // --- CRISP UNDER-WING FOLDED LAYERS (Classic double-folded nose paper thickness) ---
    // Left inner nose fold layer
     0.00,  0.025, 1.85,  -0.46,  0.085, -0.42,  -0.12,  0.005, -0.68,
    // Right inner nose fold layer
     0.00,  0.025, 1.85,   0.12,  0.005, -0.68,   0.46,  0.085, -0.42
  ]);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
  geo.computeVertexNormals();

  // Warm sunlit ivory cotton-paper material with subtle translucent sky-scatter lift
  // so shadowed creases stay crisp alpine pastel instead of dark charcoal grey
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xfffdf8,
    emissive: 0xcbe4f8,
    emissiveIntensity: 0.16,
    roughness: 0.56,
    metalness: 0.02,
    side: THREE.DoubleSide,
    flatShading: true
  });
  const mesh = new THREE.Mesh(geo, paperMat);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  group.add(mesh);

  const edgeMat = new THREE.LineBasicMaterial({
    color: 0x64748b,
    transparent: true,
    opacity: 0.36
  });
  const creaseEdges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 6), edgeMat);
  group.add(creaseEdges);

  return { group, geo, paperMat, edgeMat };
}

// ============================================================================
// 6. ZERO-STUTTER HIMALAYAN SNOWFLAKES & BLIZZARD STREAK SYSTEM
//    Computes billboard orientation ONCE per frame (not 400x/frame!)
// ============================================================================
function buildSnowAndBlizzardSystem(glowTex, isMobile = false) {
  const group = new THREE.Group();
  group.visible = false;

  const flakeCount = isMobile ? 110 : 220;
  const flakeGeo = new THREE.PlaneGeometry(0.32, 0.32);
  const flakeMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.76,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const flakeInst = new THREE.InstancedMesh(flakeGeo, flakeMat, flakeCount);
  flakeInst.frustumCulled = false;
  group.add(flakeInst);
  const streakCount = isMobile ? 42 : 84;
  const streakGeo = new THREE.PlaneGeometry(1.45, 0.055);
  streakGeo.rotateZ(0.20); // Natural 11.5° diagonal alpine wind gust angle (never flat horizontal bars!)
  const streakMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe6f4ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const streakInst = new THREE.InstancedMesh(streakGeo, streakMat, streakCount);
  streakInst.frustumCulled = false;
  group.add(streakInst);

  const flakeSeeds = [];
  for (let i = 0; i < flakeCount; i++) {
    flakeSeeds.push({
      ox: (hash2D(i, 1.3) - 0.5) * 34.0,
      oy: (hash2D(i, 2.7) - 0.5) * 18.0,
      oz: (hash2D(i, 4.1) - 0.5) * 30.0,
      spdY: 0.9 + hash2D(i, 5.9) * 1.6,
      driftX: 0.6 + hash2D(i, 7.3) * 1.4,
      sc: 0.45 + hash2D(i, 8.9) * 1.15,
      phase: hash2D(i, 9.7) * Math.PI * 2.0
    });
  }

  const streakSeeds = [];
  for (let i = 0; i < streakCount; i++) {
    streakSeeds.push({
      ox: (hash2D(i + 500, 1.9) - 0.5) * 30.0,
      oy: (hash2D(i + 500, 3.3) - 0.5) * 14.0,
      oz: (hash2D(i + 500, 5.7) - 0.5) * 24.0,
      spd: 14.0 + hash2D(i + 500, 7.1) * 16.0,
      sc: 0.65 + hash2D(i + 500, 9.3) * 1.1
    });
  }

  const dummy = new THREE.Object3D();
  const billMat4 = new THREE.Matrix4();
  const billQuat = new THREE.Quaternion();
  const upVec = new THREE.Vector3(0, 1, 0);

  return {
    group,
    update(t, cameraPos, anchorPos, blizzardIntensity = 0.0, active = false) {
      if (!active || !cameraPos || !anchorPos) {
        group.visible = false;
        return;
      }
      group.visible = true;

      const blz = clamp01(blizzardIntensity);
      billMat4.lookAt(cameraPos, anchorPos, upVec);
      billQuat.setFromRotationMatrix(billMat4);

      flakeMat.opacity = 0.52 + blz * 0.34;
      for (let i = 0; i < flakeCount; i++) {
        const f = flakeSeeds[i];
        const wrapX = ((((f.ox + t * (f.driftX + blz * 6.5)) % 34.0) + 51.0) % 34.0) - 17.0;
        const wrapY = ((((f.oy - t * (f.spdY + blz * 2.2)) % 18.0) + 27.0) % 18.0) - 9.0;
        const wrapZ = ((((f.oz + Math.sin(t + f.phase) * 0.8) % 30.0) + 45.0) % 30.0) - 15.0;
        dummy.position.set(anchorPos.x + wrapX, anchorPos.y + wrapY, anchorPos.z + wrapZ);
        dummy.quaternion.copy(billQuat);
        dummy.scale.setScalar(f.sc * (0.85 + blz * 0.35));
        dummy.updateMatrix();
        flakeInst.setMatrixAt(i, dummy.matrix);
      }
      flakeInst.instanceMatrix.needsUpdate = true;

      streakInst.visible = blz > 0.04;
      if (streakInst.visible) {
        streakMat.opacity = blz * 0.28;
        for (let i = 0; i < streakCount; i++) {
          const s = streakSeeds[i];
          const wx = ((((s.ox + t * s.spd) % 30.0) + 45.0) % 30.0) - 15.0;
          const wy = ((((s.oy - t * (3.2 + blz * 5.2)) % 14.0) + 21.0) % 14.0) - 7.0;
          dummy.position.set(anchorPos.x + wx, anchorPos.y + wy, anchorPos.z + s.oz);
          dummy.quaternion.copy(billQuat);
          dummy.scale.set(s.sc * (0.70 + blz * 0.65), s.sc, 1.0);
          dummy.updateMatrix();
          streakInst.setMatrixAt(i, dummy.matrix);
      // Stratosphere Ozone Ring — disabled flat 2D torus ring around AI SKILL LAB
      ozoneRing.visible = false;
      ozoneMat.opacity = 0.0;
    },
    dispose() {
      flakeGeo.dispose();
      flakeMat.dispose();
      streakGeo.dispose();
      streakMat.dispose();
    }
  };
}

// ============================================================================
// 7. CONTINUOUS SEAMLESS TSL ATMOSPHERIC SKY DOME (ZERO HORIZON SEAM!)
// ============================================================================
function buildContinuousSkyDome() {
  const uZenithCol = uniform(new THREE.Color(0x6fa8dc));
  const uHorizonCol = uniform(new THREE.Color(0xdce8f4));
  const uNadirCol = uniform(new THREE.Color(0x88a8c8));
  const uSunGlowStr = uniform(0.65);

  const geo = new THREE.SphereGeometry(960.0, 48, 32);
  let mat;
  let isTsl = false;
  try {
    const dir = normalize(positionLocal);
    const y = dir.y;
    const upperT = pow(smoothstep(-0.08, 0.92, y), float(0.78));
    const lowerT = pow(smoothstep(-0.04, 0.88, y.negate()), float(0.85));

    const skyUpper = mix(uHorizonCol, uZenithCol, upperT);
    const skyFull = mix(skyUpper, uNadirCol, lowerT);

    const sunVec = vec3(UNIFIED_SUN_DIR.x, UNIFIED_SUN_DIR.y, UNIFIED_SUN_DIR.z);
    const sunDot = max(float(0.0), dot(dir, sunVec));
    const sunHalo = pow(sunDot, float(18.0)).mul(0.28).add(pow(sunDot, float(180.0)).mul(0.55));
    const finalCol = skyFull.add(vec3(1.0, 0.94, 0.84).mul(sunHalo).mul(uSunGlowStr));

    mat = new THREE.MeshBasicNodeMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    mat.colorNode = finalCol;
    isTsl = true;
  } catch (_) {
    mat = new THREE.MeshBasicMaterial({
      color: 0x0b1a36,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
  }

  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;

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
// 8. 5 CLEAR-GLASS 3D SPATIAL LAYER TYPOGRAPHY PANELS (29.25°-ALIGNED)
// ============================================================================
function createGlassLayerTitleTex(titleStr, subStr, accentCss = '#7dd3fc') {
  const w = 1024;
  const h = 320;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  // Pure floating clear-glass typography (ZERO backdrop box -> ZERO rectangular sky seam!)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '300 92px Montserrat, Anuphan, Inter, sans-serif';
  ctx.shadowColor = 'rgba(2, 10, 26, 0.65)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.98)';
  ctx.fillText(titleStr, w * 0.5, h * 0.42);

  // Delicate feathered hairline accent bar
  ctx.shadowColor = accentCss;
  ctx.shadowBlur = 8;
  const lg = ctx.createLinearGradient(w * 0.28, 0, w * 0.72, 0);
  lg.addColorStop(0.0, 'rgba(125,211,252,0.0)');
  lg.addColorStop(0.5, accentCss);
  lg.addColorStop(1.0, 'rgba(125,211,252,0.0)');
  ctx.fillStyle = lg;
  ctx.fillRect(w * 0.28, h * 0.62, w * 0.44, 2.0);

  // Crisp mono metadata subtitle
  ctx.shadowBlur = 12;
  ctx.shadowColor = 'rgba(2, 8, 24, 0.88)';
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillStyle = 'rgba(224, 242, 254, 0.95)';
  ctx.fillText(subStr, w * 0.5, h * 0.76);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function buildLayerGlassTitles() {
  const group = new THREE.Group();
  group.visible = false;

  const dummyOrient = new THREE.Object3D();
  const panels = [];

  for (let i = 0; i < LAYER_TITLE_SPECS.length; i++) {
    const spec = LAYER_TITLE_SPECS[i];
    const tex = createGlassLayerTitleTex(spec.title, spec.sub, spec.accentCss);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false
    });
    // Balanced 18.0 x 5.6m clear-glass scale fits cleanly inside 16:9 & mobile screens
    const geo = new THREE.PlaneGeometry(18.0, 5.6);
    const mesh = new THREE.Mesh(geo, mat);

    const anchorPos = evalGrazingPoint(spec.sCenter);
    // Offset slightly upward from laser centerline so the laser passes gracefully beneath the title!
    mesh.position.copy(anchorPos).add(new THREE.Vector3(0.0, 2.25, 0.0));
    dummyOrient.position.copy(mesh.position);
    dummyOrient.lookAt(mesh.position.clone().addScaledVector(GRAZING_BACK, 24.0));
    mesh.quaternion.copy(dummyOrient.quaternion);
    mesh.renderOrder = 8;
    mesh.frustumCulled = false;

    group.add(mesh);
    panels.push({ spec, mesh, mat, geo, tex, baseY: mesh.position.y });
  }

  return {
    group,
    panels,
    update(t, p, responsiveScale = 1.0) {
      const showAny = p < 0.70;
      group.visible = showAny;
      if (!showAny) return;

      for (let i = 0; i < panels.length; i++) {
        const pnl = panels[i];
        const deltaP = p - pnl.spec.pCenter;
        // Asymmetric approach/exit fade: stays clear ahead of camera and fades out
        // cleanly BEFORE the lens passes through the plane (no giant bar/letter flash!)
        const fadeIn = smoother01((deltaP + 0.092) / 0.058);
        const fadeOut = 1.0 - smoother01((deltaP - 0.008) / 0.028);
        const vis = clamp01(fadeIn * fadeOut);
        const active = vis > 0.01;
        pnl.mesh.visible = active;
        if (active) {
          pnl.mat.opacity = vis * 0.96;
          const sc = (0.94 + vis * 0.08) * responsiveScale;
          pnl.mesh.scale.setScalar(sc);
          pnl.mesh.position.y = pnl.baseY + Math.sin(t * 0.8 + i) * 0.14;
        }
      }
    },
    dispose() {
      for (let i = 0; i < panels.length; i++) {
        panels[i].geo.dispose();
        panels[i].mat.dispose();
        panels[i].tex.dispose();
      }
    }
  };
}

// ============================================================================
// 9. LAYER-SPECIFIC 3D PHENOMENA (EXOSPHERE STARS, THERMO AURORA, MESO EMBERS,
//    STRATOSPHERE OZONE BAND)
// ============================================================================
function buildAtmosphericLayerPhenomena(glowTex, isMobile = false) {
  const group = new THREE.Group();
  group.visible = false;

  const uTime = uniform(0.0);
  const uThermoOp = uniform(0.0);

  // A. Exosphere & Upper Atmosphere Deep Starfield (StaticDrawUsage InstancedMesh)
  const starCount = isMobile ? 160 : 320;
  const starGeo = new THREE.PlaneGeometry(0.65, 0.65);
  const starMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xdbeafe,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
    fog: false
  });
  const starInst = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starInst.instanceMatrix.setUsage(THREE.StaticDrawUsage);
  starInst.frustumCulled = false;

  const dummy = new THREE.Object3D();
  const tmpPt = new THREE.Vector3();
  for (let i = 0; i < starCount; i++) {
    const s = 0.16 + hash2D(i, 1.7) * 0.56;
    evalGrazingPoint(s, tmpPt);
    const ang = hash2D(i, 3.1) * Math.PI * 2.0;
    const rad = 14.0 + hash2D(i, 5.3) * 58.0;
    dummy.position.set(
      tmpPt.x + Math.cos(ang) * rad,
      tmpPt.y + Math.sin(ang) * rad * 0.8,
      tmpPt.z + (hash2D(i, 7.9) - 0.5) * 28.0
    );
    dummy.lookAt(dummy.position.clone().addScaledVector(GRAZING_BACK, 30.0));
    dummy.scale.setScalar(0.45 + hash2D(i, 9.7) * 1.45);
    dummy.updateMatrix();
    starInst.setMatrixAt(i, dummy.matrix);
  }
  starInst.instanceMatrix.needsUpdate = true;
  group.add(starInst);

  // B. Layer 2 Thermosphere Volumetric Emerald-Cyan Aurora Ribbons
  const thermoCenter = evalGrazingPoint(0.465);
  const auroraGroup = new THREE.Group();
  auroraGroup.position.copy(thermoCenter);
  group.add(auroraGroup);

  const auroraMats = [];
  const ribbonSpecs = [
    { x: -24, y: 8, z: -6, ry:  0.42, w: 68, h: 26, cA: 0x10b981, cB: 0x38bdf8, seed: 1.4 },
    { x:  24, y: 10, z: -8, ry: -0.44, w: 68, h: 26, cA: 0x2dd4bf, cB: 0x2563eb, seed: 4.2 }
  ];
  for (let i = 0; i < ribbonSpecs.length; i++) {
    const rs = ribbonSpecs[i];
    let rMat;
    let isTsl = false;
    try {
      const pUv = uv();
      const uSeed = uniform(rs.seed);
      const uColA = uniform(new THREE.Color(rs.cA));
      const uColB = uniform(new THREE.Color(rs.cB));

      const waveX = sin(pUv.x.mul(6.283).add(uTime.mul(0.55)).add(uSeed)).mul(3.4);
      const waveZ = cos(pUv.x.mul(4.5).sub(uTime.mul(0.42)).add(uSeed)).mul(2.4);
      const streak = pow(
        max(float(0.0001), sin(pUv.x.mul(22.0).add(uTime.mul(0.85)).add(uSeed)).mul(0.5).add(0.5)),
        float(2.4)
      );
      const vFade = smoothstep(0.0, 0.25, pUv.y).mul(tslRevSmoothEverest(0.55, 1.0, pUv.y));
      const hFade = smoothstep(0.0, 0.14, pUv.x).mul(tslRevSmoothEverest(0.86, 1.0, pUv.x));

      rMat = new THREE.MeshBasicNodeMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        fog: false
      });
      rMat.positionNode = positionLocal.add(vec3(waveX, float(0.0), waveZ));
      rMat.colorNode = mix(uColA, uColB, pUv.y).mul(1.32);
      rMat.opacityNode = clamp(
        float(0.24).add(streak.mul(0.52)).mul(vFade).mul(hFade).mul(uThermoOp),
        0.0,
        0.74
      );
      isTsl = true;
    } catch (_) {
      rMat = new THREE.MeshBasicMaterial({
        color: rs.cA,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    }
    const rMesh = new THREE.Mesh(new THREE.PlaneGeometry(rs.w, rs.h, 24, 6), rMat);
    rMesh.position.set(rs.x, rs.y, rs.z);
    rMesh.rotation.y = rs.ry;
    rMesh.frustumCulled = false;
    auroraGroup.add(rMesh);
    auroraMats.push({ mat: rMat, isTsl });
  }

  // C. Layer 3 Mesosphere Ionized Plasma Embers
  const mesoCenter = evalGrazingPoint(0.605);
  const emberCount = isMobile ? 48 : 96;
  const emberGeo = new THREE.PlaneGeometry(0.46, 0.46);
  const emberMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xffb357,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false
  });
  const emberInst = new THREE.InstancedMesh(emberGeo, emberMat, emberCount);
  emberInst.frustumCulled = false;
  const emberSeeds = [];
  for (let i = 0; i < emberCount; i++) {
    emberSeeds.push({
      ang: hash2D(i + 200, 1.5) * Math.PI * 2.0,
      rad: 3.5 + hash2D(i + 200, 3.7) * 18.0,
      along: (hash2D(i + 200, 6.1) - 0.5) * 44.0,
      spd: 6.0 + hash2D(i + 200, 8.3) * 12.0,
      sc: 0.45 + hash2D(i + 200, 9.9) * 1.15
    });
  }
  group.add(emberInst);

  // D. Layer 4 Stratosphere Luminous Sapphire Ozone Band
  const stratoCenter = evalGrazingPoint(0.750);
  const ozoneQuatHelper = new THREE.Object3D();
  ozoneQuatHelper.position.copy(stratoCenter);
  ozoneQuatHelper.lookAt(stratoCenter.clone().addScaledVector(GRAZING_BACK, 20.0));

  const ozoneMat = new THREE.MeshBasicMaterial({
    color: 0x3b82f6,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const ozoneRing = new THREE.Mesh(new THREE.TorusGeometry(19.5, 0.24, 12, 72), ozoneMat);
  ozoneRing.position.copy(stratoCenter);
  ozoneRing.quaternion.copy(ozoneQuatHelper.quaternion);
  group.add(ozoneRing);

  const billMat4 = new THREE.Matrix4();
  const billQuat = new THREE.Quaternion();
  const upVec = new THREE.Vector3(0, 1, 0);
  const emberPosScratch = new THREE.Vector3();

  return {
    group,
    update(t, p, cameraPos, thermoEnv = 0.0, mesoEnv = 0.0, stratoEnv = 0.0) {
      const showAny = p < 0.72;
      group.visible = showAny;
      if (!showAny) return;

      uTime.value = t;

      // Exosphere & high-altitude stars fade smoothly as we dive into dense Stratosphere/Troposphere
      const starVis = 1.0 - smoother01((p - 0.34) / 0.22);
      starInst.visible = starVis > 0.01;
      starMat.opacity = starVis * 0.74;

      // Thermosphere Aurora
      auroraGroup.visible = thermoEnv > 0.01;
      uThermoOp.value = thermoEnv * 0.76;
      for (let i = 0; i < auroraMats.length; i++) {
        if (!auroraMats[i].isTsl) auroraMats[i].mat.opacity = thermoEnv * 0.28;
      }

      // Mesosphere Ionized Plasma Embers
      emberInst.visible = mesoEnv > 0.015;
      if (emberInst.visible && cameraPos) {
        emberMat.opacity = mesoEnv * 0.78;
        billMat4.lookAt(cameraPos, mesoCenter, upVec);
        billQuat.setFromRotationMatrix(billMat4);

        for (let i = 0; i < emberCount; i++) {
          const e = emberSeeds[i];
          const flow = ((((e.along - t * e.spd) % 44.0) + 66.0) % 44.0) - 22.0;
          emberPosScratch.copy(mesoCenter).addScaledVector(GRAZING_DIR, flow);
          dummy.position.set(
            emberPosScratch.x + Math.cos(e.ang + t * 0.4) * e.rad,
            emberPosScratch.y + Math.sin(e.ang + t * 0.4) * e.rad,
            emberPosScratch.z
          );
          dummy.quaternion.copy(billQuat);
          dummy.scale.setScalar(e.sc * (0.75 + mesoEnv * 0.45));
          dummy.updateMatrix();
          emberInst.setMatrixAt(i, dummy.matrix);
        }
        emberInst.instanceMatrix.needsUpdate = true;
      }

      // Stratosphere Ozone Ring
      ozoneRing.visible = stratoEnv > 0.01;
      if (ozoneRing.visible) {
        ozoneMat.opacity = stratoEnv * 0.34;
        ozoneRing.rotation.z = t * 0.14;
      }
    },
    dispose() {
      starGeo.dispose();
      starMat.dispose();
      emberGeo.dispose();
      emberMat.dispose();
      ozoneRing.geometry.dispose();
      ozoneMat.dispose();
      auroraGroup.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    }
  };
}

// ============================================================================
// 10. HARD SCI-FI ALTITUDE-MASKED HDR DOWNLINK LASER & DYNAMIC IMPACT LIGHT
//     (BUILD 20:05 — Dual Fresnel pow(4.5)/pow(1.8), Altitude Masking,
//      3D Ionization Noise, Upper-Atmosphere Entry Glow & 50Hz PointLight!)
// ============================================================================
function buildDownlinkHighEnergyBeam({ glowTex, flareTex, isMobile = false }) {
  const startPos = evalGrazingPoint(0.20);
  const endPos = evalGrazingPoint(0.994);
  const entryAtmoPos = evalGrazingPoint(0.55);
  const cloudImpactPos = evalGrazingPoint(0.865);
  const dirVec = new THREE.Vector3().subVectors(endPos, startPos);
  const totalLen = Math.max(0.1, dirVec.length());
  const midPt = new THREE.Vector3().addVectors(startPos, endPos).multiplyScalar(0.5);
  const normDir = dirVec.clone().normalize();
  const beamQuat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    normDir
  );

  const group = new THREE.Group();
  group.visible = false;
  group.scale.setScalar(0.0001);

  const uTime = uniform(0.0);
  const uPower = uniform(0.0);
  const uSurge = uniform(0.0);

  // True HDR RGB multipliers (> 1.20) to trigger Selective HDR Bloom strictly on the beam
  const coreHdrCol = vec3(6.2, 8.4, 11.8);
  const outerHdrCol = vec3(0.45, 1.85, 4.45);

  // 1. Hard Sci-Fi Dual-Fresnel Altitude-Masked HDR Plasma Core
  let coreMat;
  let coreIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const coreFalloff = pow(max(float(0.0001), ndv), float(4.5));
    const haloFalloff = pow(max(float(0.0001), ndv), float(1.8));
    const endFade = smoothstep(0.0, 0.025, pUv.y).mul(tslRevSmoothEverest(0.965, 1.0, pUv.y));

    // Altitude Masking along Earth's vertical atmosphere (Exosphere y~132 -> Troposphere y~15)
    const altitude = max(float(0.0), positionWorld.y.sub(15.0));
    const atmoFactor = float(1.0).sub(smoothstep(float(12.0), float(108.0), altitude));
    const atmoVis = mix(float(0.24), float(1.0), pow(max(float(0.0001), atmoFactor), float(1.45)));

    // 3D Ionization Plasma Turbulence racing downward along the shaft
    const turbA = sin(
      pUv.y.mul(52.0).sub(uTime.mul(38.0)).add(pUv.x.mul(12.5663)).add(positionWorld.z.mul(0.14))
    );
    const turbB = cos(
      pUv.y.mul(86.0).sub(uTime.mul(56.0)).sub(positionWorld.x.mul(0.26)).add(uTime.mul(4.8))
    );
    const plasmaNoise = turbA.mul(0.55).add(turbB.mul(0.45)).mul(0.5).add(0.5);
    const highFreqPulse = sin(uTime.mul(56.0).add(pUv.y.mul(22.0))).mul(0.14).add(0.86);

    const hdrCol = mix(outerHdrCol, coreHdrCol, coreFalloff)
      .mul(float(1.0).add(plasmaNoise.mul(0.44).mul(atmoFactor)).add(uSurge.mul(0.70)))
      .mul(highFreqPulse);

    const coreAlpha = clamp(
      haloFalloff.mul(0.46).add(coreFalloff.mul(0.90)).mul(atmoVis).mul(endFade).mul(uPower),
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
      color: 0xeef8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.20, 0.16, totalLen, 16, 1, true),
    coreMat
  );
  coreMesh.position.copy(midPt);
  coreMesh.quaternion.copy(beamQuat);
  coreMesh.renderOrder = 6;
  coreMesh.frustumCulled = false;
  group.add(coreMesh);

  // 2. Altitude-Masked Ionization Plasma Sheath (quiet in Exosphere -> roaring in lower layers!)
  let sheathMat;
  let sheathIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const softEdge = pow(max(float(0.0001), ndv), float(2.75));
    const endFade = smoothstep(0.0, 0.035, pUv.y).mul(tslRevSmoothEverest(0.955, 1.0, pUv.y));

    const altitude = max(float(0.0), positionWorld.y.sub(15.0));
    const atmoFactor = float(1.0).sub(smoothstep(float(12.0), float(105.0), altitude));
    const sheathMask = mix(
      float(0.08),
      float(0.94),
      pow(max(float(0.0001), atmoFactor), float(1.5))
    );

    const helixA = sin(pUv.x.mul(18.8495).add(pUv.y.mul(48.0)).sub(uTime.mul(28.0)))
      .mul(0.5)
      .add(0.5);
    const helixB = sin(pUv.x.mul(-12.5663).add(pUv.y.mul(30.0)).sub(uTime.mul(20.0)))
      .mul(0.5)
      .add(0.5);
    const energyStrands = pow(max(float(0.0001), helixA.mul(0.6).add(helixB.mul(0.4))), float(2.2));

    const sheathCol = mix(
      vec3(0.10, 0.56, 1.25),
      vec3(0.76, 0.95, 1.42),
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
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const sheathMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.84, 0.54, totalLen, 16, 1, true),
    sheathMat
  );
  sheathMesh.position.copy(midPt);
  sheathMesh.quaternion.copy(beamQuat);
  sheathMesh.renderOrder = 6;
  sheathMesh.frustumCulled = false;
  group.add(sheathMesh);

  // 3. Lower-Atmosphere Rayleigh Air-Scattering Cone (ignites strictly in Stratosphere -> Troposphere!)
  const airStartPt = evalGrazingPoint(0.72);
  const airEndPt = evalGrazingPoint(0.992);
  const airMidPt = new THREE.Vector3().addVectors(airStartPt, airEndPt).multiplyScalar(0.5);
  const airLen = airStartPt.distanceTo(airEndPt);
  let airConeMat;
  let airConeIsTsl = false;
  try {
    const pUv = uv();
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const softRayleigh = pow(max(float(0.0001), ndv), float(2.5));
    const altDensity = smoothstep(0.0, 0.35, pUv.y).mul(tslRevSmoothEverest(0.90, 1.0, pUv.y));
    const turbPulse = sin(pUv.y.mul(20.0).sub(uTime.mul(14.0))).mul(0.14).add(0.86);

    airConeMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    airConeMat.colorNode = vec3(0.24, 0.78, 1.38)
      .mul(turbPulse)
      .mul(float(1.0).add(uSurge.mul(0.65)));
    airConeMat.opacityNode = clamp(softRayleigh.mul(altDensity).mul(uPower).mul(0.32), 0.0, 0.42);
    airConeIsTsl = true;
  } catch (_) {
    airConeMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
  }
  const airConeMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(2.35, 1.05, airLen, 16, 1, true),
    airConeMat
  );
  airConeMesh.position.copy(airMidPt);
  airConeMesh.quaternion.copy(beamQuat);
  airConeMesh.renderOrder = 5;
  airConeMesh.frustumCulled = false;
  group.add(airConeMesh);

  // 4. Forward-Racing Photonic Compression Shock Collars plunging down the laser shaft
  const collarCount = isMobile ? 3 : 4;
  const collarGeo = new THREE.TorusGeometry(0.76, 0.022, 8, 28);
  collarGeo.rotateX(Math.PI * 0.5);
  const collars = [];
  for (let c = 0; c < collarCount; c++) {
    const cMat = new THREE.MeshBasicMaterial({
      color: c % 2 === 0 ? 0xeef8ff : 0x38bdf8,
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

  // 5. High-Speed Ionization Packets
  const pktCount = isMobile ? 4 : 6;
  const packets = [];
  for (let i = 0; i < pktCount; i++) {
    const pMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: 0xeef8ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(pMat);
    sp.scale.setScalar(0.92 + (i % 3) * 0.30);
    sp.renderOrder = 7;
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / pktCount });
  }

  // 6. Upper-Atmosphere Ionization Entry Glow Billboard (Mesosphere Contact Flash)
  const entryGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xbfe8ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const entryGlowSprite = new THREE.Sprite(entryGlowMat);
  entryGlowSprite.position.copy(entryAtmoPos);
  entryGlowSprite.scale.set(14.0, 14.0, 1.0);
  entryGlowSprite.renderOrder = 7;
  group.add(entryGlowSprite);

  const entryFlareMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xf0f9ff,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const entryFlareSprite = new THREE.Sprite(entryFlareMat);
  entryFlareSprite.position.copy(entryAtmoPos);
  entryFlareSprite.scale.set(14.0, 1.4, 1.0);
  entryFlareSprite.renderOrder = 7;
  group.add(entryFlareSprite);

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
  endFlare.scale.set(6.4, 1.15, 1.0);
  endFlare.renderOrder = 7;
  group.add(endFlare);

  // 7. Dynamic Cloud-Impact PointLight (KEPT visible=true PERMANENTLY -> ZERO shader recompile stutter!)
  const impactLight = new THREE.PointLight(0xaaddff, 0.0, 76.0, 1.65);
  impactLight.position.copy(cloudImpactPos).add(new THREE.Vector3(0.0, 2.5, 0.0));
  impactLight.visible = true;
  group.add(impactLight);

  return {
    group,
    impactLight,
    update(t, powVal, surgeVal = 0.0, cloudFlashVal = 0.0, cameraPos = null) {
      const p = clamp01(powVal);
      const s = clamp01(surgeVal);
      const cf = clamp01(cloudFlashVal);
      const active = p > 0.008;
      group.visible = active;
      group.scale.setScalar(active ? 1.0 : 0.0001);
      if (!active) {
        impactLight.intensity = 0.0;
        return;
      }

      uTime.value = t;
      uPower.value = p;
      uSurge.value = s;

      const shimmer = 0.90 + 0.10 * Math.sin(t * 24.0);
      const plasmaFlicker = 0.84 + 0.16 * Math.sin(t * 50.0);
      coreMesh.scale.set(1.0 + s * 0.28, 1.0, 1.0 + s * 0.28);
      sheathMesh.scale.set(1.0 + s * 0.38, 1.0, 1.0 + s * 0.38);

      if (!coreIsTsl) coreMat.opacity = p * 0.92 * shimmer;
      if (!sheathIsTsl) sheathMat.opacity = p * 0.32 * shimmer;
      if (!airConeIsTsl) airConeMat.opacity = p * 0.20 * shimmer;

      for (let c = 0; c < collars.length; c++) {
        const col = collars[c];
        const f = (col.phase + t * 0.90) % 1.0;
        col.mesh.position.lerpVectors(startPos, endPos, f);
        // Fade collars smoothly if they pass close to camera lens (ZERO flat white ring over screen!)
        const nearCamFade = cameraPos
          ? smoother01((col.mesh.position.distanceTo(cameraPos) - 8.5) / 14.0)
          : 1.0;
        const depthBoost = 0.28 + f * 0.72;
        const env = Math.sin(f * Math.PI) * depthBoost * nearCamFade;
        const radSc = 0.52 + f * 0.46 + s * 0.28;
        col.mesh.scale.set(radSc, 1.0, radSc);
        col.mat.opacity = p * env * (0.28 + s * 0.26);
      }

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        const f = (pk.phase + t * 1.16) % 1.0;
        pk.sp.position.lerpVectors(startPos, endPos, f);
        pk.mat.opacity = p * Math.sin(f * Math.PI) * (0.58 + f * 0.25 + s * 0.22);
      }

      // Upper-Atmosphere Entry Glow intensifies during Mesosphere plasma entry
      const entryBoost = clamp01(0.32 + s * 0.68);
      entryGlowMat.opacity = p * entryBoost * 0.42 * plasmaFlicker;
      const egSc = (9.5 + s * 4.5) * plasmaFlicker;
      entryGlowSprite.scale.set(egSc, egSc, 1.0);
      entryFlareMat.opacity = p * entryBoost * 0.48 * plasmaFlicker;
      entryFlareSprite.scale.set((11.5 + s * 5.5) * plasmaFlicker, 1.2 + s * 0.6, 1.0);

      endFlareMat.opacity = p * (0.48 + s * 0.22) * shimmer;

      // Dynamic 50Hz Cloud-Impact Key Light illuminates Mount Everest & Troposphere deck!
      const lightActive = cf > 0.02 || s > 0.15;
      impactLight.intensity = lightActive
        ? p * (6.0 + cf * 24.0 + s * 8.0) * plasmaFlicker
        : 0.0;
    },
    dispose() {
      group.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    }
  };
}

// ============================================================================
// 11. LAYER 5 TROPOSPHERE DOWNLINK VOLUMETRIC CLOUD-BREACH TUNNEL (360°)
//     Deep Storm-Blue Cold Realism shading + Wide Circular Tunnel so the white
//     3D glass title "PROGRAM" remains 100% crisp & legible (ZERO whiteout!)
// ============================================================================
function buildDownlinkCloudBreachSystem({ cumulusTex, billowTex, glowTex, isMobile = false }) {
  const group = new THREE.Group();
  group.visible = false;

  const uTime = uniform(0.0);
  const uBreach = uniform(0.0);
  const uBeamEnergy = uniform(0.0);
  const uDeckVis = uniform(0.0);

  const deckSpecs = [
    { s: 0.838, size: 175, scaleUv: 2.0, seed: 1.3, opWeight: 0.58 },
    { s: 0.852, size: 185, scaleUv: 2.3, seed: 2.8, opWeight: 0.72 },
    { s: 0.866, size: 192, scaleUv: 2.6, seed: 4.5, opWeight: 0.76 },
    { s: 0.880, size: 180, scaleUv: 2.9, seed: 6.1, opWeight: 0.62 }
  ];

  const dummyOrient = new THREE.Object3D();
  const deckMeshes = [];

  for (let i = 0; i < deckSpecs.length; i++) {
    const ds = deckSpecs[i];
    const centerPt = evalGrazingPoint(ds.s);
    let mat;
    let isTsl = false;
    try {
      const pUv = uv();
      const centered = pUv.sub(vec2(0.5, 0.5));
      const rDist = length(centered);

      const swirlUv = pUv.mul(float(ds.scaleUv)).add(vec2(uTime.mul(0.014), float(ds.seed)));
      const wispUv = pUv.mul(float(ds.scaleUv * 2.15)).sub(vec2(uTime.mul(0.022), float(ds.seed * 0.7)));
      const cA = texture(cumulusTex, swirlUv);
      const cB = texture(cumulusTex, wispUv);

      const dens = clamp(cA.r.mul(0.64).add(cB.g.mul(0.42)), 0.0, 1.0);
      const thick = clamp(cA.b.mul(0.70).add(cB.r.mul(0.30)), 0.0, 1.0);

      // Wide circular cloud-parting tunnel (up to 0.138 radius) with organic billowing edge!
      const rOrganic = rDist.add(cB.g.sub(0.5).mul(0.032));
      const holeRad = float(0.022).add(uBreach.mul(0.116));
      const holeMask = smoothstep(holeRad, holeRad.add(0.088), rOrganic);
      const outerMask = tslRevSmoothEverest(0.34, 0.50, rDist);

      // Compressed cumulus pileup hugging the circular tunnel wall
      const rimDist = abs(rOrganic.sub(holeRad.add(0.035)));
      const rimPileup = exp(rimDist.mul(rimDist).mul(-620.0)).mul(uBreach);

      // Deep storm-blue / cool slate Troposphere palette (ZERO blinding whiteout!)
      const shadowSlate = vec3(0.08, 0.16, 0.30);
      const stormMid = vec3(0.24, 0.38, 0.56);
      const sunlitRim = vec3(0.56, 0.70, 0.84);
      const sunFacing = clamp(centered.x.mul(1.2).add(centered.y.mul(0.8)).add(0.5), 0.0, 1.0);

      let cloudCol = mix(shadowSlate, stormMid, dens);
      cloudCol = mix(cloudCol, sunlitRim, sunFacing.mul(float(1.0).sub(thick.mul(0.55))).mul(0.55));

      // Hard Sci-Fi Cold Realism internal cloud illumination strictly hugging the parted circular rim
      const distFromEdge = max(float(0.0), rOrganic.sub(holeRad));
      const innerLaserGlow = exp(distFromEdge.mul(-19.5))
        .add(rimPileup.mul(0.56))
        .mul(uBeamEnergy);
      const laserScatterCol = mix(vec3(0.14, 0.62, 1.32), vec3(0.86, 0.96, 1.36), rimPileup)
        .mul(innerLaserGlow)
        .mul(float(0.54).add(float(1.0).sub(thick).mul(0.38)));

      const finalCol = clamp(cloudCol.add(laserScatterCol), vec3(0.0), vec3(0.92));
      const finalAlpha = clamp(
        smoothstep(0.16, 0.78, dens.add(rimPileup.mul(0.38)))
          .mul(holeMask)
          .mul(outerMask)
          .mul(float(ds.opWeight))
          .mul(uDeckVis),
        0.0,
        0.74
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
        color: 0x264468,
        transparent: true,
        opacity: 0.0,
        side: THREE.DoubleSide,
        depthWrite: false
      });
    }

    const geo = new THREE.PlaneGeometry(ds.size, ds.size);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.copy(centerPt);
    dummyOrient.position.copy(centerPt);
    dummyOrient.lookAt(centerPt.clone().addScaledVector(GRAZING_BACK, 24.0));
    mesh.quaternion.copy(dummyOrient.quaternion);
    mesh.renderOrder = 4;
    mesh.frustumCulled = false;
    group.add(mesh);
    deckMeshes.push({ mesh, geo, mat, isTsl, weight: ds.opWeight });
  }

  // 2 Expanding Supersonic Condensation Shock Rings right around the Troposphere cloud tunnel
  const ringAnchor = evalGrazingPoint(0.862);
  dummyOrient.position.copy(ringAnchor);
  dummyOrient.lookAt(ringAnchor.clone().addScaledVector(GRAZING_BACK, 20.0));
  const ringQuat = dummyOrient.quaternion.clone();

  const shockRings = [];
  for (let r = 0; r < 2; r++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: r === 0 ? 0xbae6fd : 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    const rGeo = new THREE.TorusGeometry(6.8 + r * 3.4, 0.22 - r * 0.06, 10, 56);
    const rMesh = new THREE.Mesh(rGeo, rMat);
    rMesh.position.copy(ringAnchor);
    rMesh.quaternion.copy(ringQuat);
    rMesh.renderOrder = 5;
    group.add(rMesh);
    shockRings.push({ mesh: rMesh, geo: rGeo, mat: rMat, idx: r });
  }

  // Outer Ring of 3D Cumulus Billow Sprites pushed radially outward around the parted tunnel
  const billowCount = isMobile ? 10 : 16;
  const billows = [];
  const rightVec = new THREE.Vector3().crossVectors(GRAZING_DIR, new THREE.Vector3(0, 1, 0)).normalize();
  const upPerp = new THREE.Vector3().crossVectors(rightVec, GRAZING_DIR).normalize();

  for (let b = 0; b < billowCount; b++) {
    const ang = (b / billowCount) * Math.PI * 2.0 + hash2D(b, 3.1) * 0.35;
    const baseRad = 12.5 + hash2D(b, 6.7) * 14.0;
    const sPos = 0.842 + hash2D(b, 8.9) * 0.042;
    const bMat = new THREE.SpriteMaterial({
      map: billowTex,
      color: 0x8fb8de,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      fog: false
    });
    const sp = new THREE.Sprite(bMat);
    const baseScale = 16.0 + hash2D(b, 4.3) * 14.0;
    sp.scale.set(baseScale, baseScale, 1.0);
    sp.renderOrder = 4;
    group.add(sp);
    billows.push({ sp, mat: bMat, ang, baseRad, sPos, baseScale });
  }

  // Restrained central internal rim scattering glow (low opacity so "PROGRAM" never washes out!)
  const centerGlowMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const centerGlow = new THREE.Sprite(centerGlowMat);
  centerGlow.position.copy(ringAnchor);
  centerGlow.scale.set(18.0, 18.0, 1.0);
  centerGlow.renderOrder = 5;
  group.add(centerGlow);

  const tmpPos = new THREE.Vector3();

  return {
    group,
    update(t, tropoEnv = 0.0, breach = 0.0, shock = 0.0) {
      const vis = clamp01(tropoEnv);
      const active = vis > 0.01;
      group.visible = active;
      if (!active) return;

      uTime.value = t;
      uBreach.value = clamp01(breach);
      uBeamEnergy.value = clamp01(0.45 + shock * 0.55);
      uDeckVis.value = vis;

      for (let i = 0; i < deckMeshes.length; i++) {
        if (!deckMeshes[i].isTsl) {
          deckMeshes[i].mat.opacity = vis * deckMeshes[i].weight * 0.35;
        }
      }

      for (let r = 0; r < shockRings.length; r++) {
        const sr = shockRings[r];
        // Disabled flat 2D shock rings around PROGRAM so only volumetric 3D clouds frame the title
        sr.mesh.visible = false;
        sr.mat.opacity = 0.0;
      }

      for (let b = 0; b < billows.length; b++) {
        const bl = billows[b];
        const rad = bl.baseRad + breach * 9.5 + shock * 4.5;
        evalGrazingPoint(bl.sPos, tmpPos);
        bl.sp.position
          .copy(tmpPos)
          .addScaledVector(rightVec, Math.cos(bl.ang + t * 0.06) * rad)
          .addScaledVector(upPerp, Math.sin(bl.ang + t * 0.06) * rad);
        bl.mat.opacity = vis * 0.36;
      }

      centerGlowMat.opacity = clamp01(vis * (0.14 + shock * 0.24));
    },
    dispose() {
      for (let i = 0; i < deckMeshes.length; i++) {
        deckMeshes[i].geo.dispose();
        deckMeshes[i].mat.dispose();
      }
      for (let r = 0; r < shockRings.length; r++) {
        shockRings[r].geo.dispose();
        shockRings[r].mat.dispose();
      }
      for (let b = 0; b < billows.length; b++) {
        billows[b].mat.dispose();
      }
      centerGlowMat.dispose();
    }
  };
}

// ============================================================================
// 12. MAIN EVEREST & 5-LAYER ATMOSPHERIC WORLD FACTORY
// ============================================================================
export function createEverestWorld({ scene, glowTex, state }) {
  void state;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  let responsiveTitleScale = 1.0;

  // Shared Procedural Textures
  const flareTex = createAnamorphicFlareTexEverest();
  const cumulusTex = createVolumetricCloudDeckTex(isMobile ? 256 : 384);
  const billowTex = createCloudBillowTex();

  // 1. Continuous Atmospheric Sky Dome
  const skyDome = buildContinuousSkyDome();
  scene.add(skyDome.mesh);

  // 2. Sculpted Mount Everest & Embedded OGS Alpine Peak Massif
  const terrainGroup = new THREE.Group();
  terrainGroup.visible = true;
  scene.add(terrainGroup);

  const everestMassif = createEverestMassif(isMobile, {
    uZenithCol: skyDome.uZenithCol,
    uHorizonCol: skyDome.uHorizonCol,
    uNadirCol: skyDome.uNadirCol
  });
  terrainGroup.add(everestMassif.mesh);

  // Soft Himalayan Valley Cloud Sea nestled beneath the summit ridges for IMAX scale
  const uValleyTime = uniform(0.0);
  const uValleyOp = uniform(0.42);
  let valleyCloudMat;
  try {
    const pUv = uv();
    const centered = pUv.sub(vec2(0.5, 0.5));
    const rDist = length(centered);
    const cA = texture(cumulusTex, pUv.mul(4.5).add(vec2(uValleyTime.mul(0.006), float(0.4))));
    const cB = texture(cumulusTex, pUv.mul(9.2).sub(vec2(uValleyTime.mul(0.009), float(1.7))));
    const dens = smoothstep(0.24, 0.80, cA.r.mul(0.62).add(cB.g.mul(0.38)));
    const edgeFade = tslRevSmoothEverest(0.26, 0.49, rDist);
    valleyCloudMat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      fog: false
    });
    valleyCloudMat.colorNode = mix(vec3(0.72, 0.82, 0.92), vec3(0.95, 0.98, 1.0), dens);
    valleyCloudMat.opacityNode = clamp(dens.mul(edgeFade).mul(uValleyOp), 0.0, 0.62);
  } catch (_) {
    valleyCloudMat = new THREE.MeshBasicMaterial({
      color: 0xdce8f4,
      transparent: true,
      opacity: 0.25,
      depthWrite: false
    });
  }
  const valleyCloudGeo = new THREE.PlaneGeometry(460.0, 400.0);
  valleyCloudGeo.rotateX(-Math.PI * 0.5);
  const valleyCloudSea = new THREE.Mesh(valleyCloudGeo, valleyCloudMat);
  valleyCloudSea.position.set(0.0, -1.8, 42.0);
  valleyCloudSea.renderOrder = 2;
  terrainGroup.add(valleyCloudSea);

  // 3. 1989 Origami Paper Airplane & Zero-Stutter Himalayan Blizzard System
  const paperAirplane = createOrigamiPaperAirplane();
  scene.add(paperAirplane.group);

  const snowSystem = buildSnowAndBlizzardSystem(glowTex, isMobile);
  scene.add(snowSystem.group);

  // 4. 5 Clear-Glass 3D Spatial Layer Titles, Phenomena & Troposphere Volumetric Cloud Deck
  const layerTitles = buildLayerGlassTitles();
  scene.add(layerTitles.group);

  const atmoPhenomena = buildAtmosphericLayerPhenomena(glowTex, isMobile);
  scene.add(atmoPhenomena.group);

  const tropoCloudDeck = buildDownlinkCloudBreachSystem({
    cumulusTex,
    billowTex,
    glowTex,
    isMobile
  });
  scene.add(tropoCloudDeck.group);

  // 5. Hard Sci-Fi Altitude-Masked HDR Downlink Laser Shaft
  const downlinkLaserBeam = buildDownlinkHighEnergyBeam({
    glowTex,
    flareTex,
    isMobile
  });
  scene.add(downlinkLaserBeam.group);
  // Keep impactLight directly on scene so toggling downlinkLaserBeam.group.visible NEVER recompiles lights!
  if (downlinkLaserBeam.impactLight) {
    downlinkLaserBeam.group.remove(downlinkLaserBeam.impactLight);
    scene.add(downlinkLaserBeam.impactLight);
  }

  // Pre-allocated Atmospheric Sky Palettes & Scratch Objects (Zero Per-Frame GC)
  const cZenDay = new THREE.Color(0x6fa8dc);
  const cHorDay = new THREE.Color(0xdce8f4);
  const cNadDay = new THREE.Color(0x7c9cbe);

  // Intermediate Stratosphere & Mesosphere Ascent Palettes (Slow Multi-Stage Space Dissolve)
  const cZenStratoAsc = new THREE.Color(0x164482);
  const cHorStratoAsc = new THREE.Color(0x699fd2);
  const cNadStratoAsc = new THREE.Color(0x285488);

  const cZenMesoAsc = new THREE.Color(0x061534);
  const cHorMesoAsc = new THREE.Color(0x193f72);
  const cNadMesoAsc = new THREE.Color(0x081a38);

  const cZenSpace = new THREE.Color(0x020612);
  const cHorSpace = new THREE.Color(0x051026);
  const cNadSpace = new THREE.Color(0x020714);

  const cZenThermo = new THREE.Color(0x041a2b);
  const cHorThermo = new THREE.Color(0x0b3b4c);
  const cZenMeso = new THREE.Color(0x161c36);
  const cHorMeso = new THREE.Color(0x3a2d44);
  const cZenStrato = new THREE.Color(0x123262);
  const cHorStrato = new THREE.Color(0x4c7eb0);
  const cZenTropo = new THREE.Color(0x0d2748);
  const cHorTropo = new THREE.Color(0x285680);
  const cZenSanctuary = new THREE.Color(0x031126);
  const cHorSanctuary = new THREE.Color(0x0a2e4e);

  const tmpZen = new THREE.Color();
  const tmpHor = new THREE.Color();
  const tmpNad = new THREE.Color();
  const paperAlignDummy = new THREE.Object3D();

  function syncSkyPosition(cameraPos) {
    if (cameraPos) {
      skyDome.mesh.position.copy(cameraPos);
    }
  }

  function syncResponsiveScale(aspect) {
    const a = Number(aspect) || 1.6;
    responsiveTitleScale = a < 0.95 ? Math.max(0.56, Math.min(0.86, a * 1.15)) : 1.0;
  }

  function updateOrbitalReveal({ t = 0.0, cameraPos = null, reveal01 = 1.0 } = {}) {
    syncSkyPosition(cameraPos);
    const rev = clamp01(reveal01);
    const camY = cameraPos ? cameraPos.y : 20.0;

    // 4-Stage Physical Scale-Height Sky Dissolve (24m -> 156m all the way to TDRS satellite):
    //   • Zenith deepens earlier than Horizon, keeping a luminous atmospheric glow
    //     below as the laser pierces up into pitch-black orbital space (ZERO abrupt color cut!)
    const zenB1 = smoother01((camY - 24.0) / 42.0);
    const zenB2 = smoother01((camY - 52.0) / 48.0);
    const zenB3 = smoother01((camY - 86.0) / 62.0);

    const horB1 = smoother01((camY - 30.0) / 48.0);
    const horB2 = smoother01((camY - 64.0) / 52.0);
    const horB3 = smoother01((camY - 98.0) / 58.0);

    const nadB1 = smoother01((camY - 28.0) / 46.0);
    const nadB2 = smoother01((camY - 60.0) / 50.0);
    const nadB3 = smoother01((camY - 94.0) / 58.0);

    const altSpace = smoother01((camY - 32.0) / 118.0);
    const sunFade = smoother01((camY - 36.0) / 96.0);

    terrainGroup.visible = rev > 0.008;
    paperAirplane.group.visible = false;
    paperAirplane.group.scale.setScalar(0.0001);
    snowSystem.update(t, cameraPos, null, 0.0, false);

    layerTitles.group.visible = false;
    atmoPhenomena.group.visible = false;
    tropoCloudDeck.group.visible = false;
    downlinkLaserBeam.update(t, 0.0, 0.0, 0.0, cameraPos);

    tmpZen
      .copy(cZenDay)
      .lerp(cZenStratoAsc, zenB1)
      .lerp(cZenMesoAsc, zenB2)
      .lerp(cZenSpace, zenB3);
    tmpHor
      .copy(cHorDay)
      .lerp(cHorStratoAsc, horB1)
      .lerp(cHorMesoAsc, horB2)
      .lerp(cHorSpace, horB3);
    tmpNad
      .copy(cNadDay)
      .lerp(cNadStratoAsc, nadB1)
      .lerp(cNadMesoAsc, nadB2)
      .lerp(cNadSpace, nadB3);

    skyDome.uZenithCol.value.copy(tmpZen);
    skyDome.uHorizonCol.value.copy(tmpHor);
    skyDome.uNadirCol.value.copy(tmpNad);
    skyDome.uSunGlowStr.value = 0.65 * (1.0 - sunFade);
    if (!skyDome.isTsl) skyDome.mat.color.copy(tmpZen);

    uValleyTime.value = t;
    uValleyOp.value = 0.42 * rev * (1.0 - altSpace);
    if (everestMassif.uTerrainFade) everestMassif.uTerrainFade.value = rev;
    if (everestMassif.uHazeCol) everestMassif.uHazeCol.value.copy(tmpHor);
    if (everestMassif.uHazeStrength) {
      everestMassif.uHazeStrength.value = 0.68 * (1.0 - altSpace * 0.42);
    }
  }

  function updatePaperPrologue({ dt = 0.016, t = 0.0, prologueData = null, cameraPos = null } = {}) {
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
    uValleyOp.value = 0.48;
    if (everestMassif.uTerrainFade) everestMassif.uTerrainFade.value = 1.0;
    if (everestMassif.uHazeCol) everestMassif.uHazeCol.value.copy(cHorDay);
    if (everestMassif.uHazeStrength) everestMassif.uHazeStrength.value = 0.68;

    if (prologueData && prologueData.paperPos && prologueData.paperLook) {
      paperAirplane.group.visible = true;
      paperAirplane.group.scale.setScalar(1.0);
      paperAirplane.group.position.copy(prologueData.paperPos);

      paperAlignDummy.position.copy(prologueData.paperPos);
      paperAlignDummy.lookAt(prologueData.paperLook);
      paperAlignDummy.rotateZ(prologueData.paperRoll || 0.0);
      paperAlignDummy.rotateX(prologueData.paperPitch || 0.0);
      paperAirplane.group.quaternion.copy(paperAlignDummy.quaternion);

      snowSystem.update(
        t,
        cameraPos,
        prologueData.paperPos,
        prologueData.blizzardIntensity || 0.0,
        true
      );
    } else {
      paperAirplane.group.visible = false;
      paperAirplane.group.scale.setScalar(0.0001);
      snowSystem.update(t, cameraPos, null, 0.0, false);
    }
  }

  function updateCinema({
    t = 0.0,
    p = 0.0,
    cameraPos = null,
    dronePos = null,
    sunsetStr = 0.0,
    cobaltStr = 0.0,
    auroraEnv = 0.0,
    darkFactor = 0.0,
    thermoAurora = 0.0,
    mesospherePlasma = 0.0,
    stratoOzone = 0.0,
    tropoCloud = 0.0,
    tropoCloudBreach = 0.0,
    tropoCloudShock = 0.0
  } = {}) {
    void dronePos;
    void sunsetStr;
    void cobaltStr;
    syncSkyPosition(cameraPos);

    const pC = clamp01(p);
    const thEnv = clamp01(thermoAurora);
    const msEnv = clamp01(mesospherePlasma);
    const stEnv = clamp01(stratoOzone);
    const trEnv = clamp01(tropoCloud);
    const trBreach = clamp01(tropoCloudBreach);
    const trShock = clamp01(tropoCloudShock);
    const dk = clamp01(darkFactor);
    const aur = clamp01(auroraEnv);

    paperAirplane.group.visible = false;
    paperAirplane.group.scale.setScalar(0.0001);
    snowSystem.update(t, cameraPos, null, 0.0, false);

    // Smooth atmospheric dissolve-in (0.435->0.505) & dissolve-out (0.655->0.715)
    // so Everest mountains NEVER pop in on 1 frame at 01:20 or vanish abruptly at 01:30!
    const terrainFadeIn = smoother01((pC - 0.435) / 0.070);
    const terrainFadeOut = 1.0 - smoother01((pC - 0.655) / 0.060);
    const cinemaTerrainVis = clamp01(terrainFadeIn * terrainFadeOut);
    terrainGroup.visible = cinemaTerrainVis > 0.005;

    // Seamless 5-Layer Atmospheric Sky Gradient Progression
    tmpZen.copy(cZenSpace);
    tmpHor.copy(cHorSpace);
    tmpNad.copy(cNadSpace);

    tmpZen.lerp(cZenThermo, thEnv * 0.85);
    tmpHor.lerp(cHorThermo, thEnv * 0.88);
    tmpZen.lerp(cZenMeso, msEnv * 0.82);
    tmpHor.lerp(cHorMeso, msEnv * 0.82);
    tmpZen.lerp(cZenStrato, stEnv * 0.90);
    tmpHor.lerp(cHorStrato, stEnv * 0.90);
    tmpZen.lerp(cZenTropo, trEnv * 0.92);
    tmpHor.lerp(cHorTropo, trEnv * 0.92);
    tmpZen.lerp(cZenSanctuary, Math.max(dk, aur * 0.55));
    tmpHor.lerp(cHorSanctuary, Math.max(dk, aur * 0.55));
    tmpNad.copy(tmpZen).lerp(tmpHor, 0.35);

    skyDome.uZenithCol.value.copy(tmpZen);
    skyDome.uHorizonCol.value.copy(tmpHor);
    skyDome.uNadirCol.value.copy(tmpNad);
    skyDome.uSunGlowStr.value = clamp01(stEnv * 0.45 + trEnv * 0.25) * (1.0 - dk);
    if (!skyDome.isTsl) skyDome.mat.color.copy(tmpZen);
    uValleyTime.value = t;
    uValleyOp.value = trEnv * 0.20 * cinemaTerrainVis;
    if (everestMassif.uTerrainFade) everestMassif.uTerrainFade.value = cinemaTerrainVis;
    if (everestMassif.uHazeCol) everestMassif.uHazeCol.value.copy(tmpHor);
    if (everestMassif.uHazeStrength) everestMassif.uHazeStrength.value = 0.72;

    // Update 5 Clear-Glass Layer Titles & Phenomena
    layerTitles.update(t, pC, responsiveTitleScale);
    atmoPhenomena.update(t, pC, cameraPos, thEnv, msEnv, stEnv);

    // Layer 5 Troposphere 360° Volumetric Storm-Blue Cloud-Breach Tunnel
    tropoCloudDeck.update(t, trEnv, trBreach, trShock);

    // High-Energy Hard Sci-Fi Downlink Laser Shaft (Altitude-Masked Vacuum -> Ionized Plasma!)
    const downlinkBeamPow =
      smoother01((pC + 0.02) / 0.05) * (1.0 - smoother01((pC - 0.688) / 0.032));
    downlinkLaserBeam.update(
      t,
      downlinkBeamPow,
      Math.max(msEnv * 0.62, trShock * 0.96),
      Math.max(trEnv * 0.52, trShock),
      cameraPos
    );
  }

  function dispose() {
    try {
      flareTex.dispose();
      cumulusTex.dispose();
      billowTex.dispose();
      skyDome.dispose();
      everestMassif.dispose();
      valleyCloudGeo.dispose();
      valleyCloudMat.dispose();
      if (downlinkLaserBeam.impactLight) scene.remove(downlinkLaserBeam.impactLight);
      snowSystem.dispose();
      layerTitles.dispose();
      atmoPhenomena.dispose();
      downlinkLaserBeam.dispose();
      tropoCloudDeck.dispose();
    } catch (_) {}
  }

  return {
    terrainGroup,
    waitForReady: () => everestMassif.readyPromise,
    syncResponsiveScale,
    updateOrbitalReveal,
    updatePaperPrologue,
    updateCinema,
    dispose
  };
}
