/**
 * ============================================================================
 * © 2026–2027 ศูนย์ความเป็นเลิศทางการแพทย์ด้านปลูกถ่ายอวัยวะ โรงพยาบาลราชวิถี กรมการแพทย์
 * Copyright © 2026–2027 Center of Excellence in Organ Transplantation, Rajavithi Hospital.
 * All Rights Reserved.
 *
 * Project : organ cloud 2.0 — WebGPU Ultra Modular Portal Engine (v2.0)
 * File    : src/world/droneAero.js (Module 6 of 10 — Pure 1,550 nm Photonic
 *           Return Beam Comet & WebGPU TSL 3D Volumetric Real-Fire Wake)
 * Build   : BUILD 15:35 (100% Complete — ZERO Aircraft / Pure FSO Laser Core)
 * Purpose : Completely replaces the physical aircraft with the returning
 *           high-energy 1,550 nm Free-Space Optics (FSO) Photonic Return Pulse
 *           transmitted from the LEO Space Data Center back to Earth:
 *             • Equirectangular Himalayan/Orbital Environment Map locked to
 *               MASTER_SUN_VEC (+0.76, +0.27, -0.34)
 *             • Hidden cleanly (scale 0.0001) during Ground Fiber, Adaptive
 *               Optics, PAT Tracking, Optical Uplink & OISL stages
 *             • Ignites during Atmospheric Return Plunge with WebGPU TSL 3D
 *               Raymarched Volumetric Real-Fire Plasma & Optical Photon Core
 *             • Transitions seamlessly over Mount Everest into a razor-sharp
 *               1,550 nm Cyan-Emerald-White Photonic Beam Comet with helical
 *               optical data rings & alpine snow-mist wake, piercing through
 *               the 5 Giant 3D Snow Titles -> colliding into the Diamond Heart!
 *           100% API-compatible with main.js, cameraDirector.js, everestWorld.js
 *           & spaceDataCenter.js, and 100% WebGPU/Mobile safe.
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  positionLocal,
  vec2,
  vec3,
  float,
  mix,
  dot,
  abs,
  sin,
  cos,
  fract,
  smoothstep,
  clamp,
  pow,
  exp,
  max,
  min,
  length,
  step
} from 'three/tsl';

// Unified Master Sun Vector (+0.76, +0.27, -0.34) locked across all modules
const MASTER_SUN_VEC = new THREE.Vector3(0.76, 0.27, -0.34).normalize();

// WGSL-Safe Descending Smoothstep (strictly enforces edge0 < edge1)
const revSmoothstep = (low, high, x) => float(1.0).sub(smoothstep(low, high, x));

// ============================================================================
// 1. DETERMINISTIC NOISE & PROCEDURAL ENVIRONMENT / GLOW / VAPOR TEXTURES
// ============================================================================
function photonHash2D(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function photonNoise2D(x, y) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3.0 - 2.0 * fx);
  const uy = fy * fy * (3.0 - 2.0 * fy);
  const a = photonHash2D(ix, iy);
  const b = photonHash2D(ix + 1, iy);
  const c = photonHash2D(ix, iy + 1);
  const d = photonHash2D(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy * (1.0 - ux) + (d - b) * ux * uy;
}

function photonFbm2D(xIn, yIn, octaves = 4) {
  let x = xIn;
  let y = yIn;
  let val = 0.0;
  let amp = 0.52;
  for (let i = 0; i < octaves; i++) {
    val += photonNoise2D(x, y) * amp;
    const nx = x * 1.92 - y * 0.72 + 4.3;
    const ny = x * 0.72 + y * 1.92 + 7.1;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return val;
}

/**
 * Generates an HDR-style equirectangular Himalayan + Orbital reflection map
 * aligned mathematically to MASTER_SUN_VEC (+0.76, +0.27, -0.34) so OGS
 * telescope mirrors, MLI gold foil, and Diamond Heart reflections stay unified.
 */
export function createHimalayanEnvMap() {
  const w = 1024;
  const h = 512;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0.00, '#061128');
  bg.addColorStop(0.26, '#183768');
  bg.addColorStop(0.45, '#5b7ea8');
  bg.addColorStop(0.51, '#98b4d0');
  bg.addColorStop(0.60, '#4a688f');
  bg.addColorStop(0.80, '#223856');
  bg.addColorStop(1.00, '#0f1c30');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const sunLon = Math.atan2(MASTER_SUN_VEC.z, MASTER_SUN_VEC.x);
  const sunLat = Math.asin(Math.max(-1, Math.min(1, MASTER_SUN_VEC.y)));
  const sunU = (((0.5 + sunLon / (Math.PI * 2.0)) % 1.0) + 1.0) % 1.0;
  const sunV = 0.5 - sunLat / Math.PI;
  const sunPx = sunU * w;
  const sunPy = sunV * h;

  const drawSunAt = (cx, cy) => {
    const outerGlow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 240);
    outerGlow.addColorStop(0.00, 'rgba(255, 246, 232, 0.98)');
    outerGlow.addColorStop(0.14, 'rgba(255, 212, 168, 0.85)');
    outerGlow.addColorStop(0.42, 'rgba(242, 168, 122, 0.42)');
    outerGlow.addColorStop(1.00, 'rgba(30, 62, 114, 0.0)');
    ctx.fillStyle = outerGlow;
    ctx.fillRect(0, 0, w, h);
  };
  drawSunAt(sunPx, sunPy);
  if (sunPx < 250) drawSunAt(sunPx + w, sunPy);
  if (sunPx > w - 250) drawSunAt(sunPx - w, sunPy);

  const oppPx = ((sunU + 0.5) % 1.0) * w;
  const oppGlow = ctx.createRadialGradient(oppPx, h * 0.44, 16, oppPx, h * 0.44, 280);
  oppGlow.addColorStop(0.0, 'rgba(130, 184, 242, 0.36)');
  oppGlow.addColorStop(1.0, 'rgba(24, 55, 104, 0.0)');
  ctx.fillStyle = oppGlow;
  ctx.fillRect(0, 0, w, h);

  const snowBounce = ctx.createLinearGradient(0, h * 0.56, 0, h);
  snowBounce.addColorStop(0.0, 'rgba(156, 198, 238, 0.44)');
  snowBounce.addColorStop(0.5, 'rgba(84, 128, 178, 0.24)');
  snowBounce.addColorStop(1.0, 'rgba(18, 34, 58, 0.0)');
  ctx.fillStyle = snowBounce;
  ctx.fillRect(0, h * 0.56, w, h * 0.44);

  const tex = new THREE.CanvasTexture(cv);
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createSoftGlowTex() {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.24, 'rgba(255, 255, 255, 0.65)');
  g.addColorStop(0.58, 'rgba(255, 255, 255, 0.16)');
  g.addColorStop(1.00, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAnamorphicLensFlareTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 256, 128);

  // Horizontal IMAX anamorphic streak
  const hGrad = ctx.createLinearGradient(0, 64, 256, 64);
  hGrad.addColorStop(0.00, 'rgba(56, 189, 248, 0.0)');
  hGrad.addColorStop(0.22, 'rgba(125, 211, 252, 0.28)');
  hGrad.addColorStop(0.45, 'rgba(224, 248, 255, 0.90)');
  hGrad.addColorStop(0.50, 'rgba(255, 255, 255, 1.0)');
  hGrad.addColorStop(0.55, 'rgba(224, 248, 255, 0.90)');
  hGrad.addColorStop(0.78, 'rgba(125, 211, 252, 0.28)');
  hGrad.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = hGrad;
  ctx.beginPath();
  ctx.ellipse(128, 64, 124, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Central hot bloom
  const cGrad = ctx.createRadialGradient(128, 64, 2, 128, 64, 52);
  cGrad.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  cGrad.addColorStop(0.28, 'rgba(186, 230, 253, 0.72)');
  cGrad.addColorStop(0.66, 'rgba(56, 189, 248, 0.16)');
  cGrad.addColorStop(1.00, 'rgba(56, 189, 248, 0.0)');
  ctx.fillStyle = cGrad;
  ctx.fillRect(0, 0, 256, 128);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createTurbulentVaporWispTex(seedVal = 1.7) {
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
      const wx = photonFbm2D(nx * 2.6 + seedVal * 3.1, ny * 2.5 - seedVal * 2.3, 3) - 0.5;
      const wy = photonFbm2D(nx * 2.6 - seedVal * 1.7 + 4.8, ny * 2.5 + seedVal * 3.9, 3) - 0.5;
      const qx = nx + wx * 0.65;
      const qy = ny + wy * 0.62;
      const rad = Math.hypot(qx / 0.78, qy);
      const baseMask = Math.max(0.0, 1.0 - Math.pow(rad, 1.5));
      const fbm1 = photonFbm2D(qx * 3.4 + seedVal * 5.7, qy * 3.2 - seedVal * 2.9, 4);

      const rawR = Math.hypot(nx, ny);
      const edgeT = Math.max(0.0, Math.min(1.0, (0.94 - rawR) / 0.46));
      const edgeSafe = edgeT * edgeT * (3.0 - 2.0 * edgeT);
      const dens = Math.max(0.0, Math.min(1.0, (baseMask * (0.45 + fbm1 * 0.72) - 0.20) / 0.72)) * edgeSafe;

      const idx = (py * size + px) * 4;
      d[idx] = 234;
      d[idx + 1] = 245;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(Math.pow(dens, 1.1) * 212);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createFallbackBeamTailTex() {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.00, 'rgba(255, 255, 255, 1.0)');
  g.addColorStop(0.18, 'rgba(186, 230, 253, 0.90)');
  g.addColorStop(0.52, 'rgba(56, 189, 248, 0.46)');
  g.addColorStop(0.84, 'rgba(16, 185, 129, 0.16)');
  g.addColorStop(1.00, 'rgba(16, 185, 129, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 256);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 2. WEBGPU TSL 3D RAYMARCHED VOLUMETRIC PHOTONIC COMET & REAL-FIRE WAKE
//    Seamlessly morphs from blazing 1,800°C Stratospheric Real-Fire (uFireMix=1)
//    into a razor-bright 1,550 nm Optical Laser Comet over Everest (uFireMix=0)
//    and surges into Aurora-Emerald ignition before colliding with the Heart!
// ============================================================================
function tslVolumetricGyroid3D(p) {
  const g1 = dot(sin(p), cos(vec3(p.y, p.z, p.x)));
  const p2 = p
    .mul(2.06)
    .add(vec3(g1.mul(0.84), g1.mul(-0.66), g1.mul(0.76)));
  const g2 = dot(sin(p2), cos(vec3(p2.y, p2.z, p2.x)));
  return clamp(g1.mul(0.56).add(g2.mul(0.44)).mul(0.35).add(0.5), 0.0, 1.0);
}

function createTslPhotonicCometWakeMaterial({
  uTime,
  uPower,
  uFireMix,
  uAuroraMix,
  uCamLocal,
  isMobile = false
}) {
  if (isMobile) return { mat: null, isTsl: false };
  try {
    // Bounding box in local space: Head at z = +1.35, sweeping aft to z = -11.65
    const boxMin = vec3(-1.85, -1.85, -11.65);
    const boxMax = vec3( 1.85,  1.85,   1.35);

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

    // 7 smooth dithered volumetric steps -> 60 FPS on MacBook / Desktop!
    const STEPS = 7;
    const ds = marchLen.div(float(STEPS));

    const dither = fract(
      sin(dot(positionLocal.xy.add(vec2(positionLocal.z, uTime.mul(0.15))), vec2(12.9898, 78.233))).mul(
        43758.5453
      )
    );

    const cOptWhite = vec3(1.65, 1.78, 1.92);
    const cOptCyan = vec3(0.22, 0.86, 1.52);
    const cOptDeep = vec3(0.06, 0.36, 1.10);
    const cEmerald = vec3(0.18, 1.24, 0.92);

    const cFireGold = vec3(1.78, 1.44, 0.88);
    const cFireAmber = vec3(1.42, 0.56, 0.06);
    const cFireCrimson = vec3(1.04, 0.14, 0.02);

    let accCol = vec3(0.0, 0.0, 0.0);
    let trans = float(1.0);

    for (let i = 0; i < STEPS; i++) {
      const frac = float(i).add(float(0.24).add(dither.mul(0.52))).div(float(STEPS));
      const p = ro.add(rd.mul(tStart.add(marchLen.mul(frac))));

      const zBehind = float(1.10).sub(p.z);
      const s = clamp(zBehind.div(12.2), 0.0, 1.25);
      const sSafe = max(float(0.0001), min(s, float(1.0)));

      const headMask = smoothstep(-0.32, 0.38, zBehind);
      const tailFade = revSmoothstep(0.32, 1.0, s);
      const boxSafe = revSmoothstep(1.38, 1.82, abs(p.x))
        .mul(revSmoothstep(1.38, 1.82, abs(p.y)))
        .mul(smoothstep(-11.4, -9.2, p.z));

      // Sleek tight laser-comet profile that widens softly when atmospheric fire billows
      const radMax = float(0.24)
        .add(pow(sSafe, float(0.72)).mul(mix(float(0.72), float(1.32), uFireMix)));

      const flowP = vec3(
        p.x.mul(2.8),
        p.y.mul(2.8),
        p.z.mul(1.15).add(uTime.mul(28.0))
      );
      const turb = tslVolumetricGyroid3D(flowP);
      const filaments = pow(max(float(0.0001), turb), float(1.34));

      // High-frequency 1,550 nm optical data pulse harmonics racing along the wake
      const dataPulse = pow(
        max(float(0.0001), cos(sSafe.mul(24.0).sub(uTime.mul(16.0))).mul(0.5).add(0.5)),
        float(4.0)
      );

      const warpAmp = mix(float(0.14), float(0.46), uFireMix).mul(float(0.22).add(sSafe));
      const rNorm = length(vec2(p.x, p.y)).div(radMax).add(turb.sub(0.5).mul(warpAmp));

      const corePin = exp(rNorm.mul(rNorm).mul(-3.6)).mul(exp(sSafe.mul(-2.1)));
      const plasmaCurls = revSmoothstep(0.16, 1.18, rNorm).mul(smoothstep(0.18, 0.84, filaments));

      const stepDens = max(
        float(0.0),
        corePin
          .mul(1.55)
          .add(plasmaCurls.mul(0.82))
          .add(corePin.mul(dataPulse).mul(0.65))
          .mul(headMask)
          .mul(tailFade)
          .mul(boxSafe)
          .mul(uPower)
          .mul(1.48)
      );

      // Pure 1,550 nm Optical Laser + Aurora Emerald Palette
      const optTemp = clamp(
        corePin.mul(1.05).add(dataPulse.mul(0.32)).add(float(1.0).sub(sSafe).mul(0.28)),
        0.0,
        1.0
      );
      const optEdge = mix(cOptDeep, cEmerald, uAuroraMix);
      const optMid = mix(cOptCyan, cEmerald, uAuroraMix.mul(0.55));
      let optCol = mix(optEdge, optMid, smoothstep(0.10, 0.50, optTemp));
      optCol = mix(optCol, cOptWhite, smoothstep(0.52, 0.92, optTemp));

      // 1,800°C Atmospheric Entry Real-Fire Plasma Palette
      const fireTemp = clamp(
        corePin.mul(1.12).add(filaments.mul(0.62)).add(float(1.0).sub(sSafe).mul(0.22)),
        0.0,
        1.0
      );
      let fireCol = mix(cFireCrimson, cFireAmber, smoothstep(0.14, 0.50, fireTemp));
      fireCol = mix(fireCol, cFireGold, smoothstep(0.52, 0.90, fireTemp));

      const emitCol = mix(optCol, fireCol, uFireMix);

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
    console.warn('[droneAero] Photonic TSL Volumetric Wake fallback active:', err);
    return { mat: null, isTsl: false };
  }
}

function createLaunchCloudRushPlane(w, h, tintHex, fallbackGlowTex) {
  const mat = new THREE.MeshBasicMaterial({
    map: fallbackGlowTex,
    color: tintHex,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.visible = true;
  mesh.scale.setScalar(0.0001);
  mesh.frustumCulled = false;
  mesh.renderOrder = 2;
  mesh.userData = { isTsl: false, mat };
  return mesh;
}

// ============================================================================
// 3. PURE 1,550 nm PHOTONIC RETURN BEAM COMET FACTORY (ZERO AIRCRAFT!)
//    Preserves 100% export name `createAeroDrone` & method API for zero breakage
// ============================================================================
export function createAeroDrone({ scene }) {
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  const envTex = createHimalayanEnvMap();
  scene.environment = envTex;

  const studioGroup = new THREE.Group();
  studioGroup.visible = true;
  scene.add(studioGroup);

  const glowTex = createSoftGlowTex();
  const flareTex = createAnamorphicLensFlareTex();
  const vaporWispTex = createTurbulentVaporWispTex(2.3);
  const fallbackTailTex = createFallbackBeamTailTex();

  // Stratospheric Cloud-Breach Rush Mist Planes (triggered as Return Beam pierces clouds)
  const cloudRushPlanes = [];
  for (let cr = 0; cr < 5; cr++) {
    const cp = createLaunchCloudRushPlane(14 + cr * 2.5, 8 + cr * 1.6, 0xeef5fc, vaporWispTex);
    studioGroup.add(cp);
    cloudRushPlanes.push(cp);
  }

  // Primary Return Photonic Comet Rig (Nose / Leading Photon Tip faces +Z)
  const droneRig = new THREE.Group();
  droneRig.scale.setScalar(0.0001);
  scene.add(droneRig);

  // --------------------------------------------------------------------------
  // 3A. Pure 1,550 nm Photonic Core & Optical Phase-Lock Crystal Nucleus
  // --------------------------------------------------------------------------
  const coreMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.96,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const photonHeadCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 2), coreMat);
  photonHeadCore.scale.set(0.85, 0.85, 2.25);
  photonHeadCore.position.set(0, 0, 0.35);
  droneRig.add(photonHeadCore);

  // Sleek Razor-Sharp Leading Optical Laser Lance (stretches along Z axis)
  const lanceMat = new THREE.MeshBasicMaterial({
    color: 0xd8f6ff,
    transparent: true,
    opacity: 0.88,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const laserLance = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.14, 4.6, 10, 1, true), lanceMat);
  laserLance.rotation.x = Math.PI / 2;
  laserLance.position.set(0, 0, -1.65);
  droneRig.add(laserLance);

  // Anamorphic IMAX Horizontal Lens Flare + Spherical Radiant Halo at Photon Nose
  const anamorphicMat = new THREE.SpriteMaterial({
    map: flareTex,
    color: 0xbae6fd,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const anamorphicFlare = new THREE.Sprite(anamorphicMat);
  anamorphicFlare.position.set(0, 0, 0.45);
  anamorphicFlare.scale.set(4.8, 1.45, 1.0);
  anamorphicFlare.renderOrder = 5;
  droneRig.add(anamorphicFlare);

  const noseHaloMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    fog: false
  });
  const noseHalo = new THREE.Sprite(noseHaloMat);
  noseHalo.position.set(0, 0, 0.40);
  noseHalo.scale.set(2.4, 2.4, 1.0);
  noseHalo.renderOrder = 5;
  droneRig.add(noseHalo);

  // --------------------------------------------------------------------------
  // 3B. WebGPU TSL 3D Raymarched Volumetric Photonic & Real-Fire Comet Wake
  // --------------------------------------------------------------------------
  const uCometTime = uniform(0.0);
  const uCometPower = uniform(0.0);
  const uCometFireMix = uniform(0.0);
  const uCometAuroraMix = uniform(0.0);
  const uCometCamLocal = uniform(new THREE.Vector3(0, 0, 5));

  const volWakeBundle = createTslPhotonicCometWakeMaterial({
    uTime: uCometTime,
    uPower: uCometPower,
    uFireMix: uCometFireMix,
    uAuroraMix: uCometAuroraMix,
    uCamLocal: uCometCamLocal,
    isMobile
  });

  let volWakeMesh = null;
  if (volWakeBundle.isTsl && volWakeBundle.mat) {
    const wakeBox = new THREE.BoxGeometry(3.70, 3.70, 13.0);
    wakeBox.translate(0.0, 0.0, -5.15);
    volWakeMesh = new THREE.Mesh(wakeBox, volWakeBundle.mat);
    volWakeMesh.frustumCulled = false;
    volWakeMesh.renderOrder = 4;
    droneRig.add(volWakeMesh);
  }

  // Mobile / Fallback Layered Photonic Tail Cones
  let fallbackOuterMat = null;
  let fallbackInnerMat = null;
  if (!volWakeMesh) {
    fallbackOuterMat = new THREE.MeshBasicMaterial({
      map: fallbackTailTex,
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.56,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const outerCone = new THREE.Mesh(new THREE.ConeGeometry(0.75, 8.8, 12, 1, true), fallbackOuterMat);
    outerCone.rotation.x = Math.PI / 2;
    outerCone.position.set(0, 0, -4.1);
    outerCone.renderOrder = 4;
    droneRig.add(outerCone);

    fallbackInnerMat = new THREE.MeshBasicMaterial({
      map: fallbackTailTex,
      color: 0xf0f9ff,
      transparent: true,
      opacity: 0.80,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const innerCone = new THREE.Mesh(new THREE.ConeGeometry(0.32, 6.2, 10, 1, true), fallbackInnerMat);
    innerCone.rotation.x = Math.PI / 2;
    innerCone.position.set(0, 0, -2.7);
    innerCone.renderOrder = 4;
    droneRig.add(innerCone);
  }

  // --------------------------------------------------------------------------
  // 3C. Helical 1,550 nm Optical Data Phase Rings & Swirling Photon Shards
  // --------------------------------------------------------------------------
  const phaseRings = [];
  const ringGeo = new THREE.TorusGeometry(0.55, 0.018, 8, 32);
  for (let r = 0; r < 6; r++) {
    const rMat = new THREE.MeshBasicMaterial({
      color: r % 2 === 0 ? 0x38bdf8 : 0x34d399,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const rMesh = new THREE.Mesh(ringGeo, rMat);
    rMesh.renderOrder = 4;
    droneRig.add(rMesh);
    phaseRings.push({ mesh: rMesh, mat: rMat, phase: r / 6 });
  }

  // Helical Swirling Optical Energy Sparks orbiting the returning laser wake
  const helixCount = isMobile ? 16 : 32;
  const helixSparks = [];
  for (let h = 0; h < helixCount; h++) {
    const hMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: h % 3 === 0 ? 0x34d399 : 0x7dd3fc,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(hMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    droneRig.add(sp);
    helixSparks.push({
      sp,
      mat: hMat,
      phase: h / helixCount,
      strand: h % 2 === 0 ? 1 : -1,
      speed: 1.65 + (h % 4) * 0.25,
      baseSz: 0.26 + photonHash2D(h, 4.1) * 0.34
    });
  }

  // Alpine Snow-Mist Wake Billows (visible when the photon beam slices through Everest snow air!)
  const snowMistCount = isMobile ? 10 : 18;
  const snowMistPuffs = [];
  for (let sm = 0; sm < snowMistCount; sm++) {
    const smMat = new THREE.SpriteMaterial({
      map: vaporWispTex,
      color: 0xeaf5ff,
      transparent: true,
      opacity: 0.0,
      blending: THREE.NormalBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(smMat);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    droneRig.add(sp);
    snowMistPuffs.push({
      sp,
      mat: smMat,
      phase: sm / snowMistCount,
      ang: sm * 2.39996,
      speed: 2.1 + photonHash2D(sm, 7.3) * 1.1,
      baseSz: 0.45 + photonHash2D(sm, 2.9) * 0.48
    });
  }

  // Dynamic Light carried by the Photonic Return Beam illuminating Everest & Snow Titles
  const beamPointLight = new THREE.PointLight(0x38bdf8, 0.0, 26.0, 1.8);
  beamPointLight.position.set(0, 0, 0.6);
  droneRig.add(beamPointLight);

  // --------------------------------------------------------------------------
  // 3D. Persistent World-Space Photonic Contrail Ribbon Pool (WebGPU-Safe)
  // --------------------------------------------------------------------------
  const trailGroup = new THREE.Group();
  trailGroup.visible = true;
  scene.add(trailGroup);

  const TRAIL_POOL_SIZE = isMobile ? 36 : 64;
  const trailSprites = [];
  let trailCursor = 0;
  for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
    const spMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: i % 3 === 0 ? 0x34d399 : 0x38bdf8,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(spMat);
    sp.position.set(0, -9999, 0);
    sp.scale.setScalar(0.0001);
    sp.renderOrder = 4;
    trailGroup.add(sp);
    trailSprites.push({
      sprite: sp,
      mat: spMat,
      life: 0.0,
      maxLife: 0.85
    });
  }

  // Pre-allocated state & scratch vectors
  const smoothPos = new THREE.Vector3(17.6, 161.4, 114.0);
  const smoothLook = new THREE.Vector3(1.02, 19.3, 81.2);
  const lastTrailPos = smoothPos.clone();
  const alignDummy = new THREE.Object3D();
  const tmpCamLocal = new THREE.Vector3();

  let smoothBank = 0.0;
  let smoothPitch = 0.0;
  let lastTrailDist = 0.0;
  let currentPower = 0.0;
  let currentPropBlend = 0.0;

  // --------------------------------------------------------------------------
  // 3E. INTERNAL ANIMATION & VISUAL UPDATE HELPERS
  // --------------------------------------------------------------------------
  function syncVolumetricCamera(camPos) {
    if (!volWakeMesh || !camPos || uCometPower.value <= 0.01) return;
    droneRig.updateMatrixWorld(true);
    volWakeMesh.worldToLocal(tmpCamLocal.copy(camPos));
    uCometCamLocal.value.copy(tmpCamLocal);
  }

  function updatePhotonicVisuals({
    t,
    power,
    fireMix = 0.0,
    auroraMix = 0.0,
    snowWind = 0.0
  }) {
    const p = Math.max(0.0, Math.min(1.0, power));
    const fm = Math.max(0.0, Math.min(1.0, fireMix));
    const am = Math.max(0.0, Math.min(1.0, auroraMix));
    const sw = Math.max(0.0, Math.min(1.0, snowWind));

    currentPower = p;
    uCometTime.value = t;
    uCometPower.value = p;
    uCometFireMix.value = fm;
    uCometAuroraMix.value = am;

    const pulse = 0.88 + 0.12 * Math.sin(t * 24.0);
    photonHeadCore.rotation.z = t * 5.2;
    photonHeadCore.rotation.y = Math.sin(t * 3.4) * 0.35;

    // Color adaptation: Real-Fire Gold/Orange during re-entry -> Cyan/Emerald over Everest & Aurora
    const primaryHex = fm > 0.35 ? 0xff9f40 : am > 0.35 ? 0x34d399 : 0x38bdf8;
    const flareHex = fm > 0.35 ? 0xffe4b8 : am > 0.35 ? 0xa7f3d0 : 0xbae6fd;

    coreMat.opacity = p * 0.96;
    lanceMat.opacity = p * (0.72 + am * 0.24) * pulse;
    lanceMat.color.setHex(flareHex);

    anamorphicMat.color.setHex(flareHex);
    anamorphicMat.opacity = p * (0.72 + fm * 0.18 + am * 0.14) * pulse;
    const flareW = (4.2 + p * 2.4 + am * 1.8) * pulse;
    anamorphicFlare.scale.set(flareW, 1.15 + fm * 0.65, 1.0);

    noseHaloMat.color.setHex(primaryHex);
    noseHaloMat.opacity = p * 0.82 * pulse;
    noseHalo.scale.setScalar((2.1 + fm * 1.6 + am * 0.8) * pulse);

    beamPointLight.color.setHex(primaryHex);
    beamPointLight.intensity = p * (2.6 + fm * 2.4 + am * 1.2);

    if (fallbackOuterMat && fallbackInnerMat) {
      fallbackOuterMat.color.setHex(primaryHex);
      fallbackOuterMat.opacity = p * 0.58 * pulse;
      fallbackInnerMat.color.setHex(flareHex);
      fallbackInnerMat.opacity = p * 0.84 * pulse;
    }

    // Expanding Optical Phase Rings streaming behind the Photonic Head
    for (let r = 0; r < phaseRings.length; r++) {
      const pr = phaseRings[r];
      const u = (pr.phase + t * 1.75) % 1.0;
      pr.mesh.position.set(0, 0, 0.35 - u * 7.6);
      pr.mesh.rotation.z = t * (r % 2 === 0 ? 3.5 : -3.5) + r;
      const sc = 0.35 + u * (1.25 + fm * 0.45);
      pr.mesh.scale.setScalar(sc);
      pr.mat.color.setHex(fm > 0.45 ? 0xffb347 : r % 2 === 0 ? 0x38bdf8 : 0x34d399);
      pr.mat.opacity = p * Math.sin(u * Math.PI) * 0.52;
    }

    // Helical Photon Data Sparks orbiting along the tail
    for (let h = 0; h < helixCount; h++) {
      const hs = helixSparks[h];
      const u = (hs.phase + t * hs.speed) % 1.0;
      const ang = u * Math.PI * 5.2 * hs.strand + t * 6.5;
      const rad = 0.18 + u * (0.85 + fm * 0.55);
      hs.sp.position.set(
        Math.cos(ang) * rad,
        Math.sin(ang) * rad,
        0.45 - u * 9.8
      );
      const env = Math.sin(u * Math.PI);
      const sz = p > 0.01 ? hs.baseSz * (0.65 + env * 0.75) : 0.0001;
      hs.sp.scale.setScalar(sz);
      hs.mat.color.setHex(fm > 0.4 ? 0xffc66e : h % 3 === 0 ? 0x34d399 : 0xbae6fd);
      hs.mat.opacity = p * env * 0.82;
    }

    // Alpine Snow-Mist Wake when streaking through Everest valley air
    const mistVis = sw * p * (1.0 - fm * 0.85);
    for (let sm = 0; sm < snowMistCount; sm++) {
      const pf = snowMistPuffs[sm];
      if (mistVis <= 0.01) {
        pf.sp.scale.setScalar(0.0001);
        pf.mat.opacity = 0.0;
        continue;
      }
      const u = (pf.phase + t * pf.speed) % 1.0;
      const rad = 0.25 + u * 1.45;
      pf.sp.position.set(
        Math.cos(pf.ang + u * 3.0) * rad,
        Math.sin(pf.ang + u * 3.0) * rad,
        -0.4 - u * 7.8
      );
      const sz = pf.baseSz * (0.55 + u * 1.9);
      pf.sp.scale.setScalar(sz);
      pf.mat.opacity = mistVis * Math.sin(u * Math.PI) * 0.24;
    }
  }

  function resetTrail() {
    lastTrailDist = 0.0;
    for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
      trailSprites[i].life = 0.0;
      trailSprites[i].sprite.position.set(0, -9999, 0);
      trailSprites[i].sprite.scale.setScalar(0.0001);
      trailSprites[i].mat.opacity = 0.0;
    }
  }

  function updateTrailPool({ dt, spawnActive, spawnInterval, camPos, fireMix = 0.0, auroraMix = 0.0 }) {
    if (spawnActive) {
      lastTrailDist += droneRig.position.distanceTo(lastTrailPos);
      lastTrailPos.copy(droneRig.position);

      if (lastTrailDist >= spawnInterval) {
        lastTrailDist = 0.0;
        const slot = trailSprites[trailCursor];
        trailCursor = (trailCursor + 1) % TRAIL_POOL_SIZE;
        slot.life = 0.85;
        slot.maxLife = 0.85;
        slot.sprite.position.copy(droneRig.position);
        slot.mat.color.setHex(
          fireMix > 0.35 ? 0xff9f40 : auroraMix > 0.35 ? 0x34d399 : 0x7dd3fc
        );
        slot.sprite.scale.setScalar(0.68);
      }
    } else {
      lastTrailPos.copy(droneRig.position);
      lastTrailDist = 0.0;
    }

    for (let i = 0; i < TRAIL_POOL_SIZE; i++) {
      const slot = trailSprites[i];
      if (slot.life <= 0) continue;
      slot.life -= dt;
      if (slot.life <= 0) {
        slot.sprite.position.set(0, -9999, 0);
        slot.sprite.scale.setScalar(0.0001);
        slot.mat.opacity = 0.0;
        continue;
      }
      const age01 = 1.0 - slot.life / slot.maxLife;
      const distCam = camPos ? slot.sprite.position.distanceTo(camPos) : 12.0;
      const nearFade = Math.max(0, Math.min(1, (distCam - 2.6) / 3.8));
      slot.mat.opacity = Math.sin(age01 * Math.PI) * 0.42 * (1.0 - age01 * 0.45) * nearFade;
      slot.sprite.scale.setScalar(0.55 + age01 * 1.15);
    }
  }

  // --------------------------------------------------------------------------
  // 3F. PUBLIC LIFECYCLE CONTROLLERS (100% API-COMPATIBLE WITH main.js)
  // --------------------------------------------------------------------------
  function setSkidsRetract(retract01) {
    void retract01;
  }

  function setPropulsionState(
    jetPower,
    propBlend,
    t,
    visFactor = 1.0,
    reentryHeat = 0.0
  ) {
    currentPropBlend = propBlend;
    updatePhotonicVisuals({
      t,
      power: Math.max(jetPower, propBlend * 0.85) * visFactor,
      fireMix: reentryHeat,
      auroraMix: 0.0,
      snowWind: 0.0
    });
  }

  function updateIdlePose({ dt, t, idlePose, chargeProgress, camPos }) {
    void dt;
    void t;
    void idlePose;
    void chargeProgress;
    void camPos;
    droneRig.scale.setScalar(0.0001);
    beamPointLight.intensity = 0.0;
    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      cloudRushPlanes[rc].scale.setScalar(0.0001);
    }
  }

  function updateTakeoffPose({ dt, t, takeoffData, camPos }) {
    const retPow =
      typeof takeoffData.returnBeamPower === 'number'
        ? takeoffData.returnBeamPower
        : Math.max(takeoffData.reentryHeat || 0.0, takeoffData.meteorTail || 0.0);
    const heat = typeof takeoffData.reentryHeat === 'number' ? takeoffData.reentryHeat : 0.0;
    const rushEnv = takeoffData.cloudRushEnv || 0.0;

    // Stay completely invisible during Fiber -> AO/PAT -> Uplink -> OISL stages!
    if (retPow <= 0.02) {
      droneRig.scale.setScalar(0.0001);
      beamPointLight.intensity = 0.0;
      uCometPower.value = 0.0;
      updateTrailPool({ dt, spawnActive: false, spawnInterval: 0.35, camPos });
      for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
        cloudRushPlanes[rc].scale.setScalar(0.0001);
      }
      return;
    }

    droneRig.scale.setScalar(0.85 + retPow * 0.35);
    droneRig.position.copy(takeoffData.dronePos);

    if (takeoffData.droneLookTarget) {
      alignDummy.position.copy(takeoffData.dronePos);
      alignDummy.lookAt(takeoffData.droneLookTarget);
      droneRig.quaternion.slerp(alignDummy.quaternion, 1.0 - Math.exp(-dt * 14.0));
    }

    updatePhotonicVisuals({
      t,
      power: retPow,
      fireMix: Math.min(1.0, heat * 1.15),
      auroraMix: 0.0,
      snowWind: takeoffData.snowWindIntensity || 0.0
    });
    syncVolumetricCamera(camPos);

    updateTrailPool({
      dt,
      spawnActive: retPow > 0.25,
      spawnInterval: 0.35,
      camPos,
      fireMix: heat,
      auroraMix: 0.0
    });

    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      const rp = cloudRushPlanes[rc];
      if (rushEnv > 0.01) {
        rp.scale.setScalar(1.0);
        rp.position.set(
          takeoffData.dronePos.x + (rc - 2) * 2.4,
          takeoffData.dronePos.y - 4.0 + (rc - 2) * 1.2,
          takeoffData.dronePos.z - 6.0 - rc * 3.5
        );
        rp.userData.mat.opacity = rushEnv * Math.max(0.03, 0.16 - rc * 0.025);
      } else {
        rp.scale.setScalar(0.0001);
      }
    }
  }

  function handoffToCinema(initialLook) {
    for (let rc = 0; rc < cloudRushPlanes.length; rc++) {
      cloudRushPlanes[rc].scale.setScalar(0.0001);
    }
    droneRig.scale.setScalar(1.0);
    smoothPos.copy(droneRig.position);
    lastTrailPos.copy(droneRig.position);
    if (initialLook) smoothLook.copy(initialLook);
    smoothBank = 0.0;
    smoothPitch = 0.0;
    resetTrail();
  }

  function updateCinemaPose({
    dt,
    t,
    activeShot,
    showFlyingDrone,
    droneVisibleFactor = 1.0,
    droneWorldPos,
    droneLookTarget,
    droneScaleTarget,
    camPos,
    scrollVel,
    auroraEnv,
    snowWindIntensity = 0.55
  }) {
    const visFactor = showFlyingDrone ? Math.max(0, Math.min(1, droneVisibleFactor)) : 0.0;
    if (visFactor <= 0.005 || droneScaleTarget <= 0.005) {
      droneRig.scale.setScalar(0.0001);
      beamPointLight.intensity = 0.0;
      uCometPower.value = 0.0;
      updateTrailPool({ dt, spawnActive: false, spawnInterval: 0.25, camPos });
      return;
    }

    const jumpReset = smoothPos.distanceTo(droneWorldPos) > 18.0;
    const posLerp = jumpReset ? 1.0 : 1.0 - Math.exp(-dt * 10.5);
    smoothPos.lerp(droneWorldPos, posLerp);
    smoothLook.lerp(droneLookTarget, jumpReset ? 1.0 : 1.0 - Math.exp(-dt * 9.5));

    const rawTurn = droneLookTarget.x - droneWorldPos.x;
    const targetBank = Math.max(-0.32, Math.min(0.32, -rawTurn * 0.14));
    const targetPitch = activeShot === 'impact' ? 0.14 : 0.04 + Math.min(0.06, scrollVel * 1.1);
    smoothBank += (targetBank - smoothBank) * (1.0 - Math.exp(-dt * 5.8));
    smoothPitch += (targetPitch - smoothPitch) * (1.0 - Math.exp(-dt * 5.8));

    droneRig.position.copy(smoothPos);
    alignDummy.position.copy(smoothPos);
    alignDummy.lookAt(smoothLook);
    if (jumpReset) {
      droneRig.quaternion.copy(alignDummy.quaternion);
    } else {
      droneRig.quaternion.slerp(alignDummy.quaternion, 1.0 - Math.exp(-dt * 10.0));
    }

    // Surge energy scale slightly as the 1,550 nm Photonic Lance dives into the Diamond Heart!
    const impactBoost = activeShot === 'impact' ? 1.18 : 1.0;
    droneRig.scale.setScalar(Math.max(0.0001, droneScaleTarget * impactBoost));

    // Residual warm atmospheric glow fades quickly as beam enters crisp Everest air
    const residualFire = Math.max(0.0, 0.22 - auroraEnv * 0.22) * (activeShot === 'chase' ? 1.0 : 0.25);

    updatePhotonicVisuals({
      t,
      power: visFactor,
      fireMix: residualFire,
      auroraMix: Math.max(auroraEnv || 0.0, activeShot === 'impact' ? 0.85 : 0.0),
      snowWind: activeShot === 'impact' ? 0.0 : snowWindIntensity
    });
    syncVolumetricCamera(camPos);

    updateTrailPool({
      dt,
      spawnActive: visFactor > 0.25 && activeShot !== 'fpv',
      spawnInterval: 0.22,
      camPos,
      fireMix: residualFire,
      auroraMix: auroraEnv || 0.0
    });
  }

  function getTelemetryState() {
    return {
      bank: smoothBank,
      pitch: smoothPitch,
      jetPower: currentPower,
      propBlend: currentPropBlend,
      airbrakeDeploy: 0.0,
      position: droneRig.position,
      quaternion: droneRig.quaternion
    };
  }

  function dispose() {
    try {
      envTex.dispose();
      glowTex.dispose();
      flareTex.dispose();
      vaporWispTex.dispose();
      fallbackTailTex.dispose();
      [droneRig, studioGroup, trailGroup].forEach((grp) => {
        grp.traverse((obj) => {
          if (obj.geometry) obj.geometry.dispose();
          if (obj.material) obj.material.dispose();
        });
      });
    } catch (_) {}
  }

  return {
    droneRig,
    studioGroup,
    envTex,
    glowTex,
    setSkidsRetract,
    setPropulsionState,
    resetTrail,
    handoffToCinema,
    updateIdlePose,
    updateTakeoffPose,
    updateCinemaPose,
    getTelemetryState,
    dispose
  };
}
