```javascript
/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/spaceDataCenter.js (Module 6B — Orbital Space Data Center,
 *           Unified-Sun Earth Limb & Photorealistic NASA Atmospheric Re-Entry)
 * Purpose : Builds the Sci-Fi Low Earth Orbit (408 km) Launch Bay 01 inside the
 *           Orbital Space Data Center, curved Earth with TSL Day/Night Terminator
 *           + Rayleigh Atmospheric Limb mathematically locked to UNIFIED_SUN_DIR
 *           (+0.76, +0.27, -0.34), photorealistic NASA/Starship ionized plasma
 *           bow-shock sheath, volumetric re-entry wake, Prandtl-Glauert vapor
 *           shock cone, cold high-altitude blowing snow-mist shear, and the
 *           upper-stratosphere cloud breach deck leading into Mount Everest.
 *           100% WebGPU-safe: all rigs & particle pools stay permanently mounted
 *           via scale(0.0001) with zero mid-flight .visible churn or per-frame GC.
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
  positionLocal,
  positionWorld,
  normalWorld,
  cameraPosition,
  vec2,
  vec3,
  float,
  mix,
  dot,
  length,
  normalize,
  smoothstep,
  clamp,
  sin,
  abs,
  pow,
  exp,
  fract,
  floor,
  max,
  min
} from 'three/tsl';
import { UNIFIED_SUN_DIR } from '../engine/renderer.js';

// ============================================================================
// 1. SHARED ORBITAL COORDINATES & MASTER SUN VECTOR
// ============================================================================
const MASTER_SUN_VEC = (
  UNIFIED_SUN_DIR || new THREE.Vector3(0.76, 0.27, -0.34)
)
  .clone()
  .normalize();

export const SPACE_CONSTANTS = Object.freeze({
  DOCK_BASE: new THREE.Vector3(0.0, 125.0, 250.0),
  BAY_EXIT_Z: 235.0,
  EARTH_CENTER: new THREE.Vector3(0.0, -48.0, 122.0),
  EARTH_RADIUS: 158.0
});

// ============================================================================
// 2. FAST DETERMINISTIC NOISE & TSL NOISE HELPERS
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

function tslHash21(p) {
  const q = fract(p.mul(vec2(123.34, 456.21)));
  const d = dot(q, q.add(45.32));
  const r = q.add(d);
  return fract(r.x.mul(r.y));
}

function tslValueNoise(p) {
  const i = floor(p);
  const f = fract(p);
  const u = f.mul(f).mul(float(3.0).sub(f.mul(2.0)));
  const a = tslHash21(i);
  const b = tslHash21(i.add(vec2(1.0, 0.0)));
  const c = tslHash21(i.add(vec2(0.0, 1.0)));
  const d = tslHash21(i.add(vec2(1.0, 1.0)));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

function tslFbm3(pIn) {
  let p = pIn;
  let v = tslValueNoise(p).mul(0.55);
  p = p.mul(2.12).add(vec2(7.3, 11.1));
  v = v.add(tslValueNoise(p).mul(0.28));
  p = p.mul(2.08).add(vec2(13.7, 5.9));
  v = v.add(tslValueNoise(p).mul(0.17));
  return v;
}

// ============================================================================
// 3. PROCEDURAL SCI-FI & ORBITAL PLANETARY TEXTURE GENERATORS
// ============================================================================

/**
 * Generates high-density Orbital Data Center server rack wall albedo & emissive
 * telemetry textures (matte titanium racks + crisp cyan/sky compute blades).
 */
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
    // Rack cabinet frame
    ctxA.fillStyle = '#0e182b';
    ctxA.fillRect(x0 + 4, 8, colW - 8, h - 16);
    ctxA.strokeStyle = 'rgba(56, 189, 248, 0.22)';
    ctxA.lineWidth = 1.5;
    ctxA.strokeRect(x0 + 4, 8, colW - 8, h - 16);

    // Server blade slots
    const rows = 26;
    const rowH = (h - 28) / rows;
    for (let r = 0; r < rows; r++) {
      const y0 = 14 + r * rowH;
      ctxA.fillStyle = r % 2 === 0 ? '#111e35' : '#0b1526';
      ctxA.fillRect(x0 + 9, y0 + 1, colW - 18, rowH - 3);

      // Subtle glowing telemetry LEDs & optical fiber strips
      const seed = hash2D(c * 3.1, r * 7.3);
      if (seed > 0.28) {
        const isTeal = seed > 0.72;
        const color = isTeal ? '#2dd4bf' : '#38bdf8';
        ctxE.fillStyle = color;
        const barLen = (colW - 26) * (0.20 + hash2D(c + 11, r + 5) * 0.65);
        ctxE.fillRect(x0 + 12, y0 + rowH * 0.36, barLen, Math.max(2, rowH * 0.26));

        // Status indicator pips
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

/**
 * Generates holographic overhead header sign mounted high above Launch Bay 01 mouth.
 */
function createLaunchBaySignTexture() {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 192;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 1024, 192);

  // Subtle architectural glass bracket lines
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

/**
 * Generates photovoltaic solar panel grid texture for exterior orbital arrays.
 */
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

  // Fine gold copper busbars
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

/**
 * Generates high-detail Earth orbital Day (oceans, continents, Himalayan snow
 * spine & swirling cyclonic cloud decks) + Night (golden urban light networks)
 * equirectangular CanvasTextures.
 */
function createEarthPlanetaryTextures() {
  const w = 1024;
  const h = 512;

  const cvDay = document.createElement('canvas');
  cvDay.width = w;
  cvDay.height = h;
  const ctxDay = cvDay.getContext('2d');
  const imgDay = ctxDay.createImageData(w, h);
  const dd = imgDay.data;

  const cvNight = document.createElement('canvas');
  cvNight.width = w;
  cvNight.height = h;
  const ctxNight = cvNight.getContext('2d');
  const imgNight = ctxNight.createImageData(w, h);
  const dn = imgNight.data;

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const lat = (v - 0.5) * Math.PI;
    const cosLat = Math.max(0.08, Math.cos(lat));
    const polarCap = Math.max(0.0, (Math.abs(v - 0.5) - 0.37) / 0.13);

    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const lon = u * Math.PI * 2.0;

      // Seamless 3D spherical sampling coordinates
      const sx = Math.cos(lon) * cosLat;
      const sz = Math.sin(lon) * cosLat;
      const sy = Math.sin(lat);

      // Continents + Mountain Ridges
      const cont = cpuFbm2D(sx * 2.6 + 3.2, sz * 2.6 + sy * 2.4 - 1.5, 4);
      const ridge = cpuFbm2D(sx * 7.2 - 2.1, sz * 7.2 + sy * 6.5 + 4.2, 3);
      const isLand = cont > 0.52;

      // Swirling tropospheric cloud bands with realistic Coriolis curl
      const curl = cpuFbm2D(sx * 3.1 + 9.4, sy * 4.2 + sz * 3.1, 3) * 0.9;
      const cloudRaw = cpuFbm2D(
        sx * 4.4 + curl + sy * 1.4,
        sz * 4.4 - curl * 0.8 + sy * 3.2,
        4
      );
      const cloud = Math.max(0.0, Math.min(1.0, (cloudRaw - 0.49) / 0.30));

      // Surface albedo: deep sapphire oceans vs. olive/ochre/snow Himalayan landmasses
      let r, g, b;
      if (!isLand) {
        const depth = Math.max(0.0, Math.min(1.0, (0.52 - cont) / 0.26));
        r = 14 + (1.0 - depth) * 24;
        g = 56 + (1.0 - depth) * 58;
        b = 128 + (1.0 - depth) * 56;
      } else {
        const elev = Math.max(0.0, Math.min(1.0, (cont - 0.52) / 0.28 + (ridge - 0.45) * 0.55));
        const arid = Math.max(0.0, Math.min(1.0, 1.0 - Math.abs(v - 0.36) * 5.2)) * 0.55;
        // Forest/plain -> warm Tibetan plateau -> snowy Himalayan peaks
        r = 52 + arid * 96 + elev * 85;
        g = 86 + arid * 62 + elev * 78;
        b = 60 + arid * 30 + elev * 92;

        if (elev > 0.62) {
          const snow = Math.min(1.0, (elev - 0.62) / 0.24);
          r = r * (1 - snow) + 236 * snow;
          g = g * (1 - snow) + 242 * snow;
          b = b * (1 - snow) + 250 * snow;
        }
      }

      // Polar ice caps
      if (polarCap > 0.01) {
        const pc = Math.min(1.0, polarCap * 1.25);
        r = r * (1 - pc) + 234 * pc;
        g = g * (1 - pc) + 242 * pc;
        b = b * (1 - pc) + 252 * pc;
      }

      // Blend bright sunlit tropospheric clouds over oceans & continents
      const cAlpha = cloud * 0.86;
      const idx = (py * w + px) * 4;
      dd[idx] = Math.round(r * (1 - cAlpha) + 245 * cAlpha);
      dd[idx + 1] = Math.round(g * (1 - cAlpha) + 249 * cAlpha);
      dd[idx + 2] = Math.round(b * (1 - cAlpha) + 255 * cAlpha);
      dd[idx + 3] = 255;

      // Night hemisphere golden coastal city-light clusters (dimmed beneath thick clouds)
      let nr = 0;
      let ng = 0;
      let nb = 0;
      if (isLand && polarCap < 0.2) {
        const coastal = Math.max(0.0, 1.0 - Math.abs(cont - 0.55) * 14.0);
        const cluster = cpuFbm2D(sx * 16.0 + 1.3, sz * 16.0 + sy * 14.0, 3);
        const spark = hash2D(px * 0.73, py * 0.73);
        const city =
          Math.max(0.0, (cluster - 0.56) * 3.8) *
          (0.45 + coastal * 0.85) *
          (spark > 0.55 ? 1.0 : 0.25) *
          (1.0 - cAlpha * 0.75);
        if (city > 0.04) {
          const ci = Math.min(1.0, city);
          nr = Math.round(255 * ci);
          ng = Math.round(196 * ci);
          nb = Math.round(108 * ci);
        }
      }
      dn[idx] = nr;
      dn[idx + 1] = ng;
      dn[idx + 2] = nb;
      dn[idx + 3] = 255;
    }
  }

  ctxDay.putImageData(imgDay, 0, 0);
  ctxNight.putImageData(imgNight, 0, 0);

  const dayTex = new THREE.CanvasTexture(cvDay);
  dayTex.colorSpace = THREE.SRGBColorSpace;
  dayTex.wrapS = THREE.RepeatWrapping;
  dayTex.wrapT = THREE.ClampToEdgeWrapping;
  dayTex.anisotropy = 8;
  dayTex.needsUpdate = true;

  const nightTex = new THREE.CanvasTexture(cvNight);
  nightTex.colorSpace = THREE.SRGBColorSpace;
  nightTex.wrapS = THREE.RepeatWrapping;
  nightTex.wrapT = THREE.ClampToEdgeWrapping;
  nightTex.needsUpdate = true;

  return { dayTex, nightTex };
}

/**
 * Generates zero-edge organic stratospheric cloud puffs & re-entry smoke sprites.
 */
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

/**
 * Generates a delicate Prandtl-Glauert transonic condensation disc texture.
 */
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
      const innerHole = Math.max(0.0, Math.min(1.0, (r - 0.22) / 0.18));
      const outerFade = Math.max(0.0, Math.min(1.0, (0.94 - r) / 0.22));
      const turb = cpuFbm2D(nx * 4.5 + 2.1, ny * 4.5 - 3.7, 3);
      const alpha = ring * innerHole * outerFade * (0.55 + turb * 0.45);

      const idx = (py * size + px) * 4;
      d[idx] = 236;
      d[idx + 1] = 246;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(Math.min(1.0, alpha) * 195);
    }
  }

  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates an anamorphic orbital solar lens streak texture aligned to MASTER_SUN_VEC.
 */
function createOrbitalSunStreakTex() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 64;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 512, 64);

  const g = ctx.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0.00, 'rgba(186, 230, 253, 0.0)');
  g.addColorStop(0.28, 'rgba(218, 240, 255, 0.24)');
  g.addColorStop(0.50, 'rgba(255, 252, 244, 0.92)');
  g.addColorStop(0.72, 'rgba(218, 240, 255, 0.24)');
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

// ============================================================================
// 4. TSL SHADERS: UNIFIED-SUN EARTH TERMINATOR, RAYLEIGH LIMB & NASA PLASMA
//    (All wrapped in try/catch with clean WebGPU/WebGL2 fallbacks!)
// ============================================================================

/**
 * Builds the Rayleigh Atmospheric Limb shell locked mathematically to uSunDir.
 * Produces authentic ISS sapphire-cyan sunlit limb + warm golden twilight band
 * right along the terminator, fading cleanly on the night hemisphere.
 */
function createUnifiedSunAtmosphereMaterial(uSunDir, uOpacity) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fres = pow(max(float(0.0001), float(1.0).sub(ndv)), float(3.2));

    const sunDot = dot(N, uSunDir);
    const daySide = smoothstep(-0.22, 0.42, sunDot);
    const termArg = sunDot.sub(0.02).div(0.20);
    const terminatorBand = exp(termArg.mul(termArg).negate());

    // Crisp Rayleigh cobalt-cyan limb on sunlit hemisphere + golden sunset scatter on terminator
    const rayleighDay = mix(vec3(0.14, 0.56, 0.98), vec3(0.62, 0.88, 1.0), fres);
    const terminatorWarm = vec3(1.0, 0.62, 0.36);
    let col = mix(rayleighDay, terminatorWarm, terminatorBand.mul(0.55));
    // Faint orbital airglow on night limb
    col = mix(vec3(0.04, 0.16, 0.34), col, clamp(daySide.add(terminatorBand.mul(0.5)), 0.0, 1.0));

    const alpha = clamp(
      fres.mul(float(0.16).add(daySide.mul(0.78)).add(terminatorBand.mul(0.32))).mul(uOpacity),
      0.0,
      0.86
    );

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
  } catch (err) {
    console.warn('[spaceDataCenter] Atmosphere TSL fallback activated:', err);
    const mat = new THREE.MeshBasicMaterial({
      color: 0x56b4ff,
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false
    });
    return { mat, isTsl: false };
  }
}

/**
 * Builds the photorealistic NASA / Starship detached ionized bow-shock sheath
 * (soft turbulent FBM + Fresnel edge dissolve — ZERO hard cartoon edges!).
 */
function createNasaPlasmaSheathMaterial(uTime, uHeat) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const pUv = uv();

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const rimSoft = pow(max(float(0.0001), float(1.0).sub(ndv)), float(1.65));

    // Turbulent hypersonic plasma flow streaming strictly aft along V (nose -> tail)
    const flowUv1 = vec2(pUv.x.mul(5.0), pUv.y.mul(3.4).sub(uTime.mul(3.2)));
    const flowUv2 = vec2(pUv.x.mul(9.5).add(uTime.mul(0.6)), pUv.y.mul(6.8).sub(uTime.mul(5.4)));
    const turb = tslFbm3(flowUv1).mul(0.62).add(tslFbm3(flowUv2).mul(0.38));

    // Stagnation point hottest at nose (pUv.y near 1), tapering cleanly toward aft (pUv.y -> 0)
    const noseStag = smoothstep(0.06, 0.92, pUv.y);
    const aftFade = smoothstep(0.02, 0.36, pUv.y);

    // Authentic NASA / Starship plasma spectrum:
    //   Stagnation core: pale incandescent peach-gold -> fiery orange -> ionized magenta-violet outer wake
    const cIonViolet = vec3(0.72, 0.34, 0.78);
    const cFireOrange = vec3(1.00, 0.44, 0.12);
    const cStagGold = vec3(1.00, 0.84, 0.56);

    let col = mix(cIonViolet, cFireOrange, smoothstep(0.18, 0.62, noseStag.add(turb.mul(0.25))));
    col = mix(col, cStagGold, smoothstep(0.58, 0.98, noseStag.mul(0.85).add(turb.mul(0.30))));

    // Restrained soft alpha so Valkyrie's glowing RCC tiles remain crisply legible beneath!
    const plasmaMask = aftFade
      .mul(float(0.32).add(rimSoft.mul(0.68)))
      .mul(smoothstep(0.20, 0.82, turb.add(noseStag.mul(0.34))));
    const alpha = min(float(0.58), plasmaMask.mul(uHeat).mul(0.76));

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = col;
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (err) {
    console.warn('[spaceDataCenter] Plasma sheath TSL fallback activated:', err);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xff8a3d,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false
    });
    return { mat, isTsl: false };
  }
}

/**
 * Builds the subtle translucent Prandtl-Glauert Supersonic Vapor Shock Cone.
 */
function createPrandtlVaporConeMaterial(uTime, uShock) {
  try {
    const N = normalize(normalWorld);
    const V = normalize(cameraPosition.sub(positionWorld));
    const pUv = uv();

    const ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
    const fres = pow(max(float(0.0001), float(1.0).sub(ndv)), float(1.4));
    const turb = tslFbm3(vec2(pUv.x.mul(6.0), pUv.y.mul(4.0).sub(uTime.mul(2.8))));

    // Taper smoothly at nose apex (y=1) and trailing rim (y=0)
    const tipFade = smoothstep(0.0, 0.25, float(1.0).sub(pUv.y));
    const tailFade = smoothstep(0.0, 0.42, pUv.y);
    const alpha = min(
      float(0.42),
      tipFade.mul(tailFade).mul(float(0.30).add(fres.mul(0.70))).mul(float(0.55).add(turb.mul(0.45))).mul(uShock).mul(0.58)
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
      fog: false
    });
    mat.colorNode = vec3(0.90, 0.95, 1.0);
    mat.opacityNode = alpha;
    return { mat, isTsl: true };
  } catch (err) {
    console.warn('[spaceDataCenter] Vapor cone TSL fallback activated:', err);
    const mat = new THREE.MeshBasicMaterial({
      color: 0xe6f3ff,
      transparent: true,
      opacity: 0.0,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false
    });
    return { mat, isTsl: false };
  }
}

/**
 * Builds a sleek parabolic bow-shock geometry oriented forward along +Z
 * (open toward -Z tail) matching Valkyrie's hypersonic stagnation contour.
 */
function createParabolicBowShockGeo() {
  const pts = [];
  const steps = 18;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps; // 0 = trailing wake edge (-Z), 1 = nose stagnation apex (+Z)
    const z = -2.2 + t * 4.55;
    const rad = Math.pow(Math.max(0.001, 1.0 - t), 0.56) * 2.15;
    pts.push(new THREE.Vector2(rad, z));
  }
  const geo = new THREE.LatheGeometry(pts, 36);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// ============================================================================
// 5. SPACE DATA CENTER & UNIFIED-SUN ORBITAL RE-ENTRY FACTORY
// ============================================================================

/**
 * Creates the Orbital Space Data Center, Unified-Sun Curved Earth, NASA
 * Atmospheric Re-Entry VFX, and Stratosphere Cloud Breach Deck.
 * @param {{ scene: THREE.Scene, glowTex: THREE.Texture, state: ReturnType<import('../config.js').createInitialState> }} params
 */
export function createSpaceDataCenter({ scene, glowTex, state }) {
  const spaceGroup = new THREE.Group();
  spaceGroup.visible = true; // Permanently mounted in WebGPU (scale to 0.0001 in cinema)
  scene.add(spaceGroup);

  const rackTextures = createServerRackWallTextures();
  const signTex = createLaunchBaySignTexture();
  const solarTex = createSolarArrayTexture();
  const earthTextures = createEarthPlanetaryTextures();
  const cloudTexA = createOrganicStratosphereCloudTex(1.9);
  const cloudTexB = createOrganicStratosphereCloudTex(6.4);
  const vaporDiscTex = createVaporDiscTexture();
  const sunStreakTex = createOrbitalSunStreakTex();

  // Shared Uniforms locked to UNIFIED_SUN_DIR (+0.76, +0.27, -0.34)
  const uSunDir = uniform(MASTER_SUN_VEC.clone());
  const uAtmoOpacity = uniform(1.0);
  const uPlasmaTime = uniform(0.0);
  const uPlasmaHeat = uniform(0.0);
  const uSonicShock = uniform(0.0);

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

  // Floor Catapult Deck (extends z: +7 -> -14.5 relative to DOCK_BASE -> exits at z = 235.5)
  const bayFloor = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.32, 22.0), matBayFloor);
  bayFloor.position.set(0, -1.68, -3.5);
  bayFloor.receiveShadow = true;
  stationGroup.add(bayFloor);

  // Raised Ceiling Structural Canopy (high clearance at y = +3.35 so exit camera NEVER clips!)
  const bayCeiling = new THREE.Mesh(new THREE.BoxGeometry(12.0, 0.38, 21.5), matBayTitanium);
  bayCeiling.position.set(0, 3.35, -3.5);
  stationGroup.add(bayCeiling);

  // Twin High-Density Server Rack Walls flanking Launch Bay 01
  [-1, 1].forEach((side) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.1, 21.6), matServerWall);
    wall.position.set(side * 5.75, 0.85, -3.5);
    stationGroup.add(wall);

    // Longitudinal magnetic guide rail along catapult deck
    const guideRail = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.06, 20.4), matCyanStrip);
    guideRail.position.set(side * 2.15, -1.49, -3.6);
    stationGroup.add(guideRail);
  });

  // Overhead Structural Gantry Ribs + Pulsing Catapult Runway Chevron Strips
  const runwayStrips = [];
  for (let i = 0; i < 6; i++) {
    const zOff = 3.5 - i * 3.1;

    // Ceiling structural gantry rib (kept well above y = +3.05)
    const rib = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.22, 0.36), matBayTitanium);
    rib.position.set(0, 3.06, zOff);
    stationGroup.add(rib);

    const ceilLed = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.05, 0.08), matCyanStrip);
    ceilLed.position.set(0, 2.93, zOff);
    stationGroup.add(ceilLed);

    // Sequential floor launch strip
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

  // Holographic Overhead Header Sign mounted cleanly at top of launch bay mouth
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

  // 4 Articulated Magnetic Docking Clamps (fold outward cleanly on release!)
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

  // Exterior Rotating Quantum Compute Ring & Twin Photovoltaic Solar Wing Arrays
  // Receives crisp raking sunlight from UNIFIED_SUN_DIR (+0.76, +0.27, -0.34)!
  const outerRingGroup = new THREE.Group();
  outerRingGroup.position.set(0, 0.85, -15.2);
  stationGroup.add(outerRingGroup);

  const outerRingFrame = new THREE.Mesh(
    new THREE.TorusGeometry(9.6, 0.36, 12, 64),
    matBayTitanium
  );
  outerRingGroup.add(outerRingFrame);

  const outerRingGlow = new THREE.Mesh(
    new THREE.TorusGeometry(9.18, 0.065, 8, 64),
    matCyanStrip
  );
  outerRingGroup.add(outerRingGlow);

  [-1, 1].forEach((side) => {
    const boom = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.24, 0.28), matBayTitanium);
    boom.position.set(side * 10.6, 0.85, -14.8);
    stationGroup.add(boom);

    const wing = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.08, 4.4), matSolarPanel);
    wing.position.set(side * 15.8, 0.85, -14.8);
    // Angle solar panels gently toward MASTER_SUN_VEC to catch realistic vacuum sunlight speculars!
    wing.rotation.x = 0.24;
    stationGroup.add(wing);
  });

  // Subtle internal bay telemetry light (restrained so vacuum sunlight remains dominant)
  const bayLight = new THREE.PointLight(0x38bdf8, 1.15, 22.0, 1.8);
  bayLight.position.set(0, 2.2, 0.5);
  stationGroup.add(bayLight);

  // --------------------------------------------------------------------------
  // 5B. Unified-Sun Curved Earth + Terminator + Rayleigh Atmospheric Limb
  // --------------------------------------------------------------------------
  const earthGroup = new THREE.Group();
  earthGroup.position.copy(SPACE_CONSTANTS.EARTH_CENTER);
  spaceGroup.add(earthGroup);

  const earthGeo = new THREE.SphereGeometry(SPACE_CONSTANTS.EARTH_RADIUS, 72, 48);

  // Real-Time Earth Day/Night Terminator PBR Material:
  // Uses scene's sunLight (locked to UNIFIED_SUN_DIR!) + night-side city lights!
  const earthMat = new THREE.MeshStandardMaterial({
    map: earthTextures.dayTex,
    emissive: new THREE.Color(0xffcc88),
    emissiveMap: earthTextures.nightTex,
    emissiveIntensity: 0.72,
    roughness: 0.72,
    metalness: 0.06,
    envMapIntensity: 0.36,
    fog: false
  });
  const earthMesh = new THREE.Mesh(earthGeo, earthMat);
  // Orient Himalayan/Eurasian sunlit landmass cleanly under Valkyrie's orbital flight track
  earthMesh.rotation.set(0.32, -0.88, 0.14);
  earthGroup.add(earthMesh);

  // Rayleigh Atmospheric Limb Shell (locked strictly to uSunDir = MASTER_SUN_VEC!)
  const atmoRig = createUnifiedSunAtmosphereMaterial(uSunDir, uAtmoOpacity);
  const atmoMesh = new THREE.Mesh(
    new THREE.SphereGeometry(SPACE_CONSTANTS.EARTH_RADIUS * 1.032, 64, 42),
    atmoRig.mat
  );
  atmoMesh.renderOrder = 1;
  earthGroup.add(atmoMesh);

  // --------------------------------------------------------------------------
  // 5C. Deep-Space Instanced Starfield & Unified-Sun Orbital Solar Corona
  // --------------------------------------------------------------------------
  const starCount = state.ultra ? 950 : 480;
  const starGeo = new THREE.OctahedronGeometry(0.18, 0);
  const starMat = new THREE.MeshBasicMaterial({
    color: 0xe6f2ff,
    transparent: true,
    opacity: 0.85,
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
    const rad = 260.0 + hash2D(i, 8.9) * 180.0;
    starDummy.position.set(
      SPACE_CONSTANTS.DOCK_BASE.x + Math.sin(phi) * Math.cos(theta) * rad,
      SPACE_CONSTANTS.DOCK_BASE.y + Math.cos(phi) * rad,
      SPACE_CONSTANTS.DOCK_BASE.z + Math.sin(phi) * Math.sin(theta) * rad
    );
    starDummy.scale.setScalar(0.45 + hash2D(i, 6.1) * 1.15);
    starDummy.updateMatrix();
    starFieldMesh.setMatrixAt(i, starDummy.matrix);
  }
  starFieldMesh.instanceMatrix.needsUpdate = true;
  spaceGroup.add(starFieldMesh);

  // Orbital Unfiltered Sun Corona & Subtle Anamorphic Streak aligned strictly to MASTER_SUN_VEC
  // (Smoothly hands off to everestWorld's sunLensRig along the exact same sun vector!)
  const orbitalSunGroup = new THREE.Group();
  spaceGroup.add(orbitalSunGroup);

  const orbSunCoreMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xfff8ec,
    transparent: true,
    opacity: 0.52,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const orbSunCore = new THREE.Sprite(orbSunCoreMat);
  orbSunCore.scale.set(92, 92, 1);
  orbitalSunGroup.add(orbSunCore);

  const orbSunStreakMat = new THREE.SpriteMaterial({
    map: sunStreakTex,
    color: 0xdff2ff,
    transparent: true,
    opacity: 0.30,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const orbSunStreak = new THREE.Sprite(orbSunStreakMat);
  orbSunStreak.scale.set(240, 18, 1);
  orbitalSunGroup.add(orbSunStreak);

  // --------------------------------------------------------------------------
  // 5D. Velocity-Aligned Photorealistic NASA Plasma Re-Entry Rig
  //     (Detached Bow-Shock Sheath + Volumetric Fire Wake + Ablation Embers +
  //      Prandtl-Glauert Vapor Shock Cone + Blowing Alpine Snow-Mist Shear)
  // --------------------------------------------------------------------------
  const reentryRig = new THREE.Group();
  reentryRig.visible = true;
  reentryRig.scale.setScalar(0.0001);
  spaceGroup.add(reentryRig);

  // 1. Detached Parabolic NASA Plasma Bow-Shock Sheath
  const plasmaSheathRig = createNasaPlasmaSheathMaterial(uPlasmaTime, uPlasmaHeat);
  const plasmaSheathMesh = new THREE.Mesh(createParabolicBowShockGeo(), plasmaSheathRig.mat);
  plasmaSheathMesh.position.set(0, -0.14, 0.22);
  plasmaSheathMesh.renderOrder = 4;
  reentryRig.add(plasmaSheathMesh);

  // Soft Stagnation Glow Sprite directly beneath Valkyrie's glowing RCC nose cone
  const noseHeatMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xff9a44,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    fog: false,
    depthWrite: false
  });
  const noseHeatSprite = new THREE.Sprite(noseHeatMat);
  noseHeatSprite.position.set(0, -0.35, 1.85);
  noseHeatSprite.scale.set(3.2, 2.2, 1);
  noseHeatSprite.renderOrder = 4;
  reentryRig.add(noseHeatSprite);

  // 2. Volumetric Ionized Plasma / Fire Wake Puffs trailing aft along -Z
  const wakePuffCount = state.ultra ? 36 : 20;
  const wakePuffs = [];
  for (let w = 0; w < wakePuffCount; w++) {
    const isHotCore = w % 3 === 0;
    const wMat = new THREE.SpriteMaterial({
      map: w % 2 === 0 ? cloudTexA : cloudTexB,
      color: isHotCore ? 0xffa64d : 0xd95626,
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
      speed: 1.55 + hash2D(w, 9.3) * 0.85,
      baseSize: 1.15 + hash2D(w, 3.8) * 1.45
    });
  }

  // 3. Fine Ablation Sparks / Incandescent Embers streaming past airframe
  const emberCount = state.ultra ? 54 : 28;
  const emberGeo = new THREE.PlaneGeometry(0.055, 0.42);
  emberGeo.rotateX(Math.PI / 2);
  const emberMat = new THREE.MeshBasicMaterial({
    color: 0xffc87a,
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
    const rad = 0.75 + hash2D(i, 7.1) * 2.35;
    emberSeeds.push({
      x: Math.cos(ang) * rad,
      y: Math.sin(ang) * rad * 0.72 - 0.15,
      phase: hash2D(i, 9.7),
      speed: 1.35 + hash2D(i, 5.5) * 1.15,
      size: 0.35 + hash2D(i, 2.3) * 0.75
    });
  }
  const emberDummy = new THREE.Object3D();

  // 4. Photorealistic Prandtl-Glauert Supersonic Vapor Shock Cone & Disc
  const sonicGroup = new THREE.Group();
  sonicGroup.visible = true;
  sonicGroup.scale.setScalar(0.0001);
  reentryRig.add(sonicGroup);

  const vaporConeRig = createPrandtlVaporConeMaterial(uPlasmaTime, uSonicShock);
  const coneGeo = new THREE.ConeGeometry(3.45, 5.4, 40, 1, true);
  coneGeo.rotateX(Math.PI / 2);
  const machConeMesh = new THREE.Mesh(coneGeo, vaporConeRig.mat);
  machConeMesh.position.set(0, 0.05, -0.65);
  machConeMesh.renderOrder = 4;
  sonicGroup.add(machConeMesh);

  const vaporDiscMat = new THREE.MeshBasicMaterial({
    map: vaporDiscTex,
    color: 0xeef7ff,
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    fog: false,
    depthWrite: false
  });
  const vaporDiscMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 5.6), vaporDiscMat);
  vaporDiscMesh.position.set(0, 0.05, -0.85);
  vaporDiscMesh.renderOrder = 4;
  sonicGroup.add(vaporDiscMesh);

  // 5. Cold High-Altitude Aerobraking Wind & Blowing Snow-Mist Shear Field
  const alpineMistCount = state.ultra ? 32 : 18;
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
      speed: 1.25 + hash2D(am, 1.9) * 0.75,
      baseScale: 2.2 + hash2D(am, 6.3) * 2.8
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
  for (let bc = 0; bc < 14; bc++) {
    const bMat = new THREE.SpriteMaterial({
      map: bc % 2 === 0 ? cloudTexA : cloudTexB,
      color: 0xeef5fc,
      transparent: true,
      opacity: 0.0,
      fog: false,
      depthWrite: false
    });
    const sp = new THREE.Sprite(bMat);
    const angle = (bc / 14) * Math.PI * 2.0;
    const rad = 4.5 + (bc % 4) * 5.8;
    sp.position.set(
      Math.cos(angle) * rad,
      (hash2D(bc, 5.1) - 0.5) * 7.5,
      (hash2D(bc, 8.3) - 0.5) * 26.0
    );
    const baseSz = 16.0 + (bc % 3) * 7.0;
    sp.scale.set(baseSz * 1.45, baseSz * 0.85, 1);
    sp.renderOrder = 5;
    breachDeckGroup.add(sp);
    breachClouds.push({ sprite: sp, mat: bMat, baseOp: 0.34 + (bc % 3) * 0.07 });
  }

  // Reusable scratch objects (ZERO per-frame allocations)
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

    // Subtle Earth rotation & Quantum Compute Ring spin
    earthMesh.rotation.y += dt * 0.0045;
    outerRingGroup.rotation.z = t * 0.14;

    // Synchronize Unified Sun Corona in Orbit
    if (cameraPos) {
      tmpSunPos.copy(cameraPos).addScaledVector(MASTER_SUN_VEC, 390.0);
      orbitalSunGroup.position.copy(tmpSunPos);
      orbitalSunGroup.scale.setScalar(1.0);
      orbSunCoreMat.opacity = 0.48;
      orbSunStreakMat.opacity = 0.26;
    }

    uAtmoOpacity.value = 1.0;
    if (!atmoRig.isTsl) atmoRig.mat.opacity = 0.32;
    starMat.opacity = 0.86;

    // Clamps locked firmly in Launch Bay 01
    for (let c = 0; c < dockClamps.length; c++) {
      dockClamps[c].pivot.rotation.z = 0.0;
    }

    // Sequential Catapult Strip Energy Wave scaled by charging progress
    for (let i = 0; i < runwayStrips.length; i++) {
      const rs = runwayStrips[i];
      const wave = 0.5 + 0.5 * Math.sin(t * 4.5 - rs.idx * 0.85);
      rs.mat.opacity = (0.18 + chargeProgress * 0.48) * (0.55 + wave * 0.45);
    }

    matServerWall.emissiveIntensity = 1.05 + 0.25 * Math.sin(t * 2.2) + chargeProgress * 0.25;
    bayLight.intensity = 1.0 + chargeProgress * 0.35;

    // Keep Re-Entry & Cloud Breach rigs cleanly tucked via scale(0.0001)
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

    // 2. Curved Earth Approach & Unified-Sun Atmospheric Limb
    if (sf > 0.01) {
      earthGroup.scale.setScalar(1.0 + plunge * 0.16);
      earthGroup.position.set(
        SPACE_CONSTANTS.EARTH_CENTER.x,
        SPACE_CONSTANTS.EARTH_CENTER.y + plunge * 14.0,
        SPACE_CONSTANTS.EARTH_CENTER.z - plunge * 26.0
      );
      earthMesh.rotation.y += dt * 0.006;

      uAtmoOpacity.value = sf;
      if (!atmoRig.isTsl) atmoRig.mat.opacity = 0.32 * sf;
      starMat.opacity = 0.86 * sf;
    } else {
      earthGroup.scale.setScalar(0.0001);
      uAtmoOpacity.value = 0.0;
      starMat.opacity = 0.0;
    }

    // 3. Unified-Sun Orbital Corona (fades seamlessly as Everest sunLensRig takes over!)
    if (cameraPos && sf > 0.02) {
      tmpSunPos.copy(cameraPos).addScaledVector(MASTER_SUN_VEC, 390.0);
      orbitalSunGroup.position.copy(tmpSunPos);
      orbitalSunGroup.scale.setScalar(1.0);
      orbSunCoreMat.opacity = 0.48 * sf;
      orbSunStreakMat.opacity = 0.26 * sf;
    } else {
      orbitalSunGroup.scale.setScalar(0.0001);
      orbSunCoreMat.opacity = 0.0;
      orbSunStreakMat.opacity = 0.0;
    }

    // 4. Velocity-Aligned Photorealistic NASA Plasma Sheath, Volumetric Fire Wake,
    //    Prandtl-Glauert Vapor Cone & Blowing Alpine Snow-Mist Aerobraking Shear
    const fxActive = heat > 0.01 || mTail > 0.01 || sShock > 0.01 || sw > 0.01;
    uPlasmaTime.value = t;
    uPlasmaHeat.value = heat;
    uSonicShock.value = sShock;

    if (fxActive && dronePos) {
      reentryRig.scale.setScalar(1.0);
      reentryRig.position.copy(dronePos);

      // Align entire aerodynamic rig strictly along real velocity vector (velDir)
      if (velDir && velDir.lengthSq() > 0.0001) {
        tmpVelDir.copy(velDir).normalize();
        tmpAlignTarget.copy(dronePos).add(tmpVelDir);
        tmpDummyObj.position.copy(dronePos);
        tmpDummyObj.lookAt(tmpAlignTarget);
        reentryRig.quaternion.copy(tmpDummyObj.quaternion);
      } else if (droneQuat) {
        reentryRig.quaternion.copy(droneQuat);
      }

      // 4A. Detached Bow-Shock Plasma Sheath & Stagnation Nose Glow
      if (heat > 0.01) {
        plasmaSheathMesh.scale.set(
          0.95 + heat * 0.14,
          0.92 + heat * 0.14,
          0.96 + heat * 0.12
        );
        if (!plasmaSheathRig.isTsl) plasmaSheathRig.mat.opacity = 0.36 * heat;

        const flicker = 0.90 + 0.10 * Math.sin(t * 21.0);
        noseHeatSprite.scale.set((2.4 + heat * 1.6) * flicker, (1.7 + heat * 1.1) * flicker, 1);
        noseHeatMat.opacity = 0.38 * heat * flicker;
      } else {
        plasmaSheathMesh.scale.setScalar(0.0001);
        if (!plasmaSheathRig.isTsl) plasmaSheathRig.mat.opacity = 0.0;
        noseHeatMat.opacity = 0.0;
      }

      // 4B. Volumetric Ionized Wake Puffs & Fine Ablation Embers
      const wakeStrength = Math.max(heat * 0.85, mTail);
      if (wakeStrength > 0.01) {
        for (let w = 0; w < wakePuffCount; w++) {
          const pf = wakePuffs[w];
          const life = (pf.phase + t * pf.speed) % 1.0;
          const tailLen = 14.0 + mTail * 10.0;
          const zBack = 0.6 - life * tailLen;
          const spread = 0.45 + life * life * 2.6;

          pf.sprite.position.set(
            pf.seedX * spread,
            pf.seedY * spread * 0.72 + life * 0.45,
            zBack
          );
          const sz = pf.baseSize * (0.55 + life * 1.95);
          pf.sprite.scale.set(sz * 1.15, sz * 1.35, 1);

          const env = Math.sin(life * Math.PI) * (1.0 - life * 0.48);
          pf.mat.opacity = env * 0.22 * wakeStrength;
        }

        emberMat.opacity = Math.min(0.62, 0.55 * wakeStrength);
        for (let i = 0; i < emberCount; i++) {
          const es = emberSeeds[i];
          const life = (es.phase + t * es.speed) % 1.0;
          const zPos = 1.6 - life * (11.5 + mTail * 7.5);
          emberDummy.position.set(
            es.x * (0.75 + life * 0.9),
            es.y * (0.75 + life * 0.8),
            zPos
          );
          emberDummy.rotation.set(0, 0, 0);
          const fade = Math.sin(life * Math.PI);
          emberDummy.scale.set(es.size, 1.0, Math.max(0.0001, es.size * (0.8 + mTail * 1.4) * fade));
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

      // 4C. Photorealistic Prandtl-Glauert Supersonic Vapor Shock Cone
      if (sShock > 0.01) {
        sonicGroup.scale.setScalar(1.0);
        const coneBreath = 0.96 + 0.04 * Math.sin(t * 9.0);
        machConeMesh.scale.set(0.92 + sShock * 0.18, 0.92 + sShock * 0.18, 1.0);
        if (!vaporConeRig.isTsl) vaporConeRig.mat.opacity = 0.34 * sShock * coneBreath;

        vaporDiscMesh.scale.setScalar((0.76 + sShock * 0.36) * coneBreath);
        vaporDiscMesh.rotation.z = t * 0.22;
        vaporDiscMat.opacity = 0.38 * sShock;
      } else {
        sonicGroup.scale.setScalar(0.0001);
        if (!vaporConeRig.isTsl) vaporConeRig.mat.opacity = 0.0;
        vaporDiscMat.opacity = 0.0;
      }

      // 4D. High-Altitude Blowing Snow-Mist & Wind Shear Rushing Past Braking Airframe
      if (sw > 0.01) {
        for (let am = 0; am < alpineMistCount; am++) {
          const mp = alpineMistPuffs[am];
          const life = (mp.phase + t * mp.speed) % 1.0;
          const zStream = 7.0 - life * 23.0;
          const lateral = (1.6 + life * 4.2) * mp.seedX;
          const vert = (0.7 + life * 2.4) * mp.seedY + 0.4 * life;
          mp.sprite.position.set(lateral, vert, zStream);

          const sc = mp.baseScale * (0.55 + life * 1.45);
          mp.sprite.scale.set(sc * 1.45, sc * 0.78, 1.0);

          const fade = Math.sin(life * Math.PI) * (1.0 - life * 0.3);
          mp.mat.opacity = fade * 0.26 * sw;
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

    // 5. Stratosphere Cloud Breach Deck (Valkyrie glides smoothly through into Everest!)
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

  /**
   * WebGPU-safe tuck once Valkyrie enters Mount Everest Phase B cinema flight.
   */
  function updateCinema() {
    spaceGroup.scale.setScalar(0.0001);
    bayLight.intensity = 0.0;
  }

  function dispose() {
    try {
      rackTextures.albedoTex.dispose();
      rackTextures.emissiveTex.dispose();
      signTex.dispose();
      solarTex.dispose();
      earthTextures.dayTex.dispose();
      earthTextures.nightTex.dispose();
      cloudTexA.dispose();
      cloudTexB.dispose();
      vaporDiscTex.dispose();
      sunStreakTex.dispose();
      spaceGroup.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          obj.material.dispose();
        }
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
```
