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
 * Build   : BUILD 17:00 (100% Full Code — Elevated OGS Peak + Open Clamshell
 *           Primary-Mirror Dome + Clean Return-Plunge Ground Hide)
 * Purpose : Hyper-realistic, physically grounded end-to-end 1,550 nm Free-Space
 *           Optics (FSO) Space Telecom architecture (ZERO RF Parabolic Dishes,
 *           ZERO Phased Arrays, ZERO floating heart on top of Space Data Center):
 *             1. Medical User Data Hub + Subterranean 1,550 nm Optical Fiber
 *                Backbone climbing cleanly onto the Alpine OGS Peak
 *             2. Glass-Walled Adaptive Optics & PAT Coudé Optical Laboratory:
 *                  • Live 19-Segment Hexagonal Deformable Mirror compensating
 *                    atmospheric turbulence in real time
 *                  • Shack-Hartmann Wavefront Sensor (WFS)
 *                  • Dual Fast Steering Mirrors (PAT) & Coudé Relay Tunnel
 *             3. Wide-Open Clamshell Optical Ground Station (OGS) Observatory:
 *                  • Retracted Clamshell Dome revealing Large Concave Primary
 *                    Mirror, Serrurier Truss & Secondary Mirror aiming straight
 *                    through the open Zenith Slit at LEO Gateway Satellite
 *                  • Emerald PAT Acquisition Beacon Laser + WebGPU TSL 3D
 *                    Volumetric 1,550 nm Optical Uplink (100 Gbps – multi-Tbps)
 *             4. Curved 2K Satellite Earth + Rayleigh Halo + Deep Starfield
 *             5. All-Optical LEO Gateway Satellite -> OISL Inter-Satellite Mesh
 *                -> Realistic Modular LEO Space Data Center (Kapton MLI gold
 *                server modules, thermal radiators, solar wings, truss spine)
 *             6. Supercharged Return Downlink Laser wrapped in WebGPU TSL 3D
 *                Raymarched Volumetric Real Fire plunging back to Mount Everest
 *                (with Ground OGS cleanly hidden during Stage 5 return plunge!).
 *           100% WebGPU & Mobile safe (scale(0.0001) tuck, zero .visible churn).
 * ============================================================================
 */

import * as THREE from 'three/webgpu';
import {
  uniform,
  uv,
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

// Shared 3D Spatial Anchor Coordinates across OGS Observatory -> LEO Orbit -> Everest Entry
export const SPACE_CONSTANTS = Object.freeze({
  DOCK_BASE: new THREE.Vector3(0.0, 125.0, 250.0),
  TELEPORT_BASE: new THREE.Vector3(0.0, 14.5, 122.0),
  OGS_DOME_POS: new THREE.Vector3(-2.5, 14.5, 121.0),
  AO_PAT_LAB_POS: new THREE.Vector3(9.4, 14.5, 126.2),
  USER_HUB_POS: new THREE.Vector3(-42.0, 5.5, 166.0),
  GATEWAY_SAT_POS: new THREE.Vector3(-12.0, 152.0, 120.0),
  DATA_CENTER_POS: new THREE.Vector3(24.0, 162.0, 114.0),
  OPT_EMITTER_POS: new THREE.Vector3(-2.5, 22.8, 121.0),
  BEACON_EMITTER_POS: new THREE.Vector3(-0.3, 22.4, 121.6),
  EVEREST_RETURN_ENTRY: new THREE.Vector3(1.02, 19.3, 81.2)
});

// ============================================================================
// 1. DETERMINISTIC NOISE & PROCEDURAL PBR TEXTURES (ZERO EXTERNAL DEPENDENCY)
// ============================================================================
function clamp01(v) {
  return Math.max(0.0, Math.min(1.0, Number.isFinite(v) ? v : 0.0));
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
  let val = 0.0;
  let amp = 0.52;
  for (let i = 0; i < octaves; i++) {
    val += spaceNoise2D(x, y) * amp;
    const nx = x * 1.92 - y * 0.68 + 4.3;
    const ny = x * 0.68 + y * 1.92 + 7.1;
    x = nx;
    y = ny;
    amp *= 0.48;
  }
  return val;
}

function createEarthTexture2K() {
  const w = 1024;
  const h = 512;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    const lat = (0.5 - v) * 180.0;
    const absLat = Math.abs(lat);
    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const macro = spaceFbm2D(u * 6.5 + 1.3, v * 3.8 + 0.9, 5);
      const detail = spaceFbm2D(u * 20.0 - 2.2, v * 11.0 + 3.4, 3);
      const polar = clamp01((absLat - 71.0) / 11.0);
      const land = macro > 0.495 && absLat < 77.0;

      let r, g, b;
      if (polar > 0.44) {
        r = 216 + detail * 32;
        g = 230 + detail * 22;
        b = 246 + detail * 9;
      } else if (land) {
        const himalaya = Math.exp(
          -Math.pow((u - 0.53) / 0.10, 2.0) - Math.pow((v - 0.35) / 0.08, 2.0)
        );
        const snow = clamp01(himalaya * 1.25 + (detail - 0.54) * 1.15 * himalaya);
        const arid = clamp01(1.0 - Math.abs(absLat - 25.0) / 14.0) * detail * (1.0 - himalaya);
        const baseR = 36 + detail * 58 + arid * 94;
        const baseG = 68 + detail * 48 + arid * 56;
        const baseB = 46 + detail * 26 + arid * 22;
        r = baseR * (1.0 - snow) + 238 * snow;
        g = baseG * (1.0 - snow) + 245 * snow;
        b = baseB * (1.0 - snow) + 255 * snow;
      } else {
        const shelf = clamp01((macro - 0.39) / 0.11);
        r = 7 + shelf * 14 + detail * 6;
        g = 26 + shelf * 44 + detail * 12;
        b = 66 + shelf * 62 + detail * 20;
      }

      const idx = (py * w + px) * 4;
      d[idx] = Math.min(255, Math.round(r));
      d[idx + 1] = Math.min(255, Math.round(g));
      d[idx + 2] = Math.min(255, Math.round(b));
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Subtle glowing continental optical ground network nodes
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 64; i++) {
    const cx = (0.14 + spaceHash2D(i, 1.9) * 0.72) * w;
    const cy = (0.20 + spaceHash2D(i, 4.7) * 0.56) * h;
    const rad = 3 + spaceHash2D(i, 8.3) * 7;
    const g = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, rad);
    g.addColorStop(0, i % 3 === 0 ? 'rgba(56,189,248,0.78)' : 'rgba(253,224,71,0.58)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 8;
  tex.needsUpdate = true;

  // Non-blocking upgrade to real ESRI World Imagery satellite mosaic (Level 2 global)
  const imgRemote = new Image();
  imgRemote.crossOrigin = 'anonymous';
  imgRemote.onload = () => {
    try {
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(imgRemote, 0, 0, w, h);
      tex.needsUpdate = true;
    } catch (_) {}
  };
  imgRemote.src =
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=-180,-90,180,90&bboxSR=4326&size=1024,512&imageSR=4326&format=jpg&f=image';

  return tex;
}

function createEarthCloudsTex() {
  const w = 1024;
  const h = 512;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(w, h);
  const d = img.data;

  for (let py = 0; py < h; py++) {
    const v = py / (h - 1);
    for (let px = 0; px < w; px++) {
      const u = px / (w - 1);
      const w1 = spaceFbm2D(u * 8.4 + 2.1, v * 4.8 - 1.2, 4);
      const w2 = spaceFbm2D(u * 19.0 - 3.4, v * 10.0 + 2.7, 3);
      const alpha = clamp01(((w1 * 0.70 + w2 * 0.30) - 0.48) / 0.34);
      const idx = (py * w + px) * 4;
      d[idx] = 244;
      d[idx + 1] = 250;
      d[idx + 2] = 255;
      d[idx + 3] = Math.round(Math.pow(alpha, 1.25) * 212);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.anisotropy = 6;
  tex.needsUpdate = true;
  return tex;
}

function createKaptonMliGoldTex() {
  const s = 256;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  const img = ctx.createImageData(s, s);
  const d = img.data;
  for (let y = 0; y < s; y++) {
    for (let x = 0; x < s; x++) {
      const crinkle = spaceFbm2D(x * 0.085, y * 0.085, 4);
      const sharp = Math.abs(spaceNoise2D(x * 0.22 + 3.1, y * 0.22 - 1.7) * 2.0 - 1.0);
      const v = clamp01(0.45 + crinkle * 0.45 + sharp * 0.24);
      const idx = (y * s + x) * 4;
      d[idx] = Math.round(165 + v * 85);
      d[idx + 1] = Math.round(118 + v * 72);
      d[idx + 2] = Math.round(24 + v * 36);
      d[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.needsUpdate = true;
  return tex;
}

function createServerModuleTex() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 512;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#09111f';
  ctx.fillRect(0, 0, 512, 512);

  const cols = 8;
  const rows = 32;
  const cw = 512 / cols;
  const rh = 512 / rows;
  for (let c = 0; c < cols; c++) {
    const x0 = c * cw;
    ctx.fillStyle = '#1b2940';
    ctx.fillRect(x0 + 2, 4, 3, 504);
    ctx.fillRect(x0 + cw - 5, 4, 3, 504);
    for (let r = 0; r < rows; r++) {
      const y0 = r * rh;
      ctx.fillStyle = r % 2 === 0 ? '#111d33' : '#0c1526';
      ctx.fillRect(x0 + 6, y0 + 1, cw - 12, rh - 2);
      const rnd = spaceHash2D(c * 4.3, r * 6.7);
      if (rnd > 0.34) {
        ctx.fillStyle = rnd > 0.88 ? '#34d399' : '#38bdf8';
        ctx.fillRect(x0 + 10, y0 + rh * 0.35, 5, 3);
        if (rnd > 0.56) {
          ctx.fillStyle = 'rgba(125,211,252,0.82)';
          ctx.fillRect(x0 + 18, y0 + rh * 0.38, (cw - 28) * (0.25 + rnd * 0.65), 2);
        }
      }
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 6;
  tex.needsUpdate = true;
  return tex;
}

function createSolarArrayTex() {
  const cv = document.createElement('canvas');
  cv.width = 512;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 512, 256);
  grad.addColorStop(0, '#071b3e');
  grad.addColorStop(0.5, '#0e326e');
  grad.addColorStop(1, '#061430');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = 'rgba(125, 211, 252, 0.36)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= 512; x += 24) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(234, 179, 8, 0.72)';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 508, 252);

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 6;
  tex.needsUpdate = true;
  return tex;
}

function createConcretePadTex() {
  const s = 512;
  const cv = document.createElement('canvas');
  cv.width = s;
  cv.height = s;
  const ctx = cv.getContext('2d');
  ctx.fillStyle = '#253142';
  ctx.fillRect(0, 0, s, s);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
  ctx.lineWidth = 2;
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
  // Precision Optical Station Perimeter Markings
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.5, s * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(s * 0.5, s * 0.5, s * 0.34, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 6;
  tex.needsUpdate = true;
  return tex;
}

function createRayleighHaloTex() {
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 256;
  const ctx = cv.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 76, 128, 128, 126);
  g.addColorStop(0.00, 'rgba(56, 189, 248, 0.0)');
  g.addColorStop(0.55, 'rgba(56, 189, 248, 0.38)');
  g.addColorStop(0.74, 'rgba(186, 230, 253, 0.72)');
  g.addColorStop(0.90, 'rgba(14, 165, 233, 0.22)');
  g.addColorStop(1.00, 'rgba(2, 132, 199, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 2. WEBGPU TSL 3D VOLUMETRIC OPTICAL LASER & REAL-FIRE PLASMA SHADERS
// ============================================================================
function tslSpaceGyroid3D(p) {
  const g1 = dot(sin(p), cos(vec3(p.y, p.z, p.x)));
  const p2 = p.mul(2.05).add(vec3(g1.mul(0.82), g1.mul(-0.68), g1.mul(0.74)));
  const g2 = dot(sin(p2), cos(vec3(p2.y, p2.z, p2.x)));
  return clamp(g1.mul(0.56).add(g2.mul(0.44)).mul(0.35).add(0.5), 0.0, 1.0);
}

/**
 * WebGPU TSL Volumetric 1,550 nm Optical Beam (Uplink / OISL / Return Downlink)
 * Supports dynamic blending into blazing 3D Volumetric Real-Fire Plasma on the
 * atmospheric return plunge!
 */
function createTslVolumetricBeamMaterial({
  uTime,
  uPower,
  uFireMix,
  coreColorHex = 0xf4fcff,
  glowColorHex = 0x38bdf8,
  speedSign = 1.0,
  isMobile = false
}) {
  if (isMobile) {
    return {
      mat: new THREE.MeshBasicMaterial({
        color: glowColorHex,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      isTsl: false
    };
  }
  try {
    const pUv = uv();
    const axial = pUv.y;
    const radEdge = sin(pUv.x.mul(3.14159));
    const beamMask = pow(max(float(0.0001), abs(radEdge)), float(1.4));
    const endFade = smoothstep(0.0, 0.05, axial).mul(revSmoothstep(0.95, 1.0, axial));

    // Swirling 3D Volumetric Gyroid turbulence racing along the laser/plasma shaft
    const flow = vec3(
      cos(pUv.x.mul(6.28318)).mul(2.2),
      sin(pUv.x.mul(6.28318)).mul(2.2),
      axial.mul(18.0).sub(uTime.mul(14.0 * speedSign))
    );
    const turb = tslSpaceGyroid3D(flow);
    const filaments = pow(max(float(0.0001), turb), float(1.42));

    // High-speed 1,550 nm optical data burst wave packets
    const pulseWave = pow(
      max(float(0.0001), sin(axial.mul(34.0).sub(uTime.mul(22.0 * speedSign))).mul(0.5).add(0.5)),
      float(5.0)
    );

    const cCore = new THREE.Color(coreColorHex);
    const cGlow = new THREE.Color(glowColorHex);
    const vCore = vec3(cCore.r, cCore.g, cCore.b);
    const vGlow = vec3(cGlow.r, cGlow.g, cGlow.b);

    // Pure 1,550 nm Optical Laser color gradient
    const optCol = mix(vGlow, vCore, clamp(beamMask.mul(0.72).add(pulseWave.mul(0.48)), 0.0, 1.0))
      .mul(float(1.15).add(pulseWave.mul(0.85)));

    // 1,800°C Volumetric Real-Fire Plasma color gradient (Crimson -> Amber -> White-Gold)
    const fireHeat = clamp(filaments.mul(0.95).add(beamMask.mul(0.55)).add(pulseWave.mul(0.32)), 0.0, 1.0);
    let fireCol = mix(vec3(1.05, 0.14, 0.02), vec3(1.55, 0.62, 0.08), smoothstep(0.15, 0.55, fireHeat));
    fireCol = mix(fireCol, vec3(1.85, 1.58, 1.05), smoothstep(0.58, 0.94, fireHeat));

    const finalCol = mix(optCol, fireCol, uFireMix);
    const dens = clamp(
      beamMask
        .mul(float(0.45).add(filaments.mul(0.65)).add(pulseWave.mul(0.42)))
        .mul(endFade)
        .mul(uPower),
      0.0,
      0.95
    );

    const mat = new THREE.MeshBasicNodeMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      fog: false
    });
    mat.colorNode = finalCol;
    mat.opacityNode = dens;
    return { mat, isTsl: true };
  } catch (err) {
    console.warn('[spaceDataCenter] TSL Volumetric Beam fallback active:', err);
    return {
      mat: new THREE.MeshBasicMaterial({
        color: glowColorHex,
        transparent: true,
        opacity: 0.0,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        depthWrite: false
      }),
      isTsl: false
    };
  }
}

/**
 * Helper to create a complete 3D Volumetric Optical Laser Link between two
 * world-space anchors (core lance + TSL volumetric sheath + travelling pulses).
 */
function createVolumetricOpticalLink({
  startVec,
  endVec,
  coreRadius = 0.16,
  sheathRadius = 0.78,
  coreColor = 0xf4fcff,
  glowColor = 0x38bdf8,
  speedSign = 1.0,
  packetCount = 12,
  glowTex,
  isMobile = false
}) {
  const group = new THREE.Group();
  const dir = new THREE.Vector3().subVectors(endVec, startVec);
  const len = Math.max(0.1, dir.length());
  const mid = new THREE.Vector3().addVectors(startVec, endVec).multiplyScalar(0.5);
  const quat = new THREE.Quaternion().setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  );

  const uTime = uniform(0.0);
  const uPower = uniform(0.0);
  const uFireMix = uniform(0.0);

  const beamRig = new THREE.Group();
  beamRig.position.copy(mid);
  beamRig.quaternion.copy(quat);

  const coreMat = new THREE.MeshBasicMaterial({
    color: coreColor,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const coreMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(coreRadius, coreRadius, len, 10, 1, true),
    coreMat
  );
  beamRig.add(coreMesh);

  const sheathBundle = createTslVolumetricBeamMaterial({
    uTime,
    uPower,
    uFireMix,
    coreColorHex: coreColor,
    glowColorHex: glowColor,
    speedSign,
    isMobile
  });
  const sheathMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(sheathRadius, sheathRadius, len, 14, 1, true),
    sheathBundle.mat
  );
  beamRig.add(sheathMesh);
  group.add(beamRig);

  // Travelling Photonic Data Bursts along the link
  const packets = [];
  for (let i = 0; i < packetCount; i++) {
    const pMat = new THREE.SpriteMaterial({
      map: glowTex,
      color: glowColor,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const sp = new THREE.Sprite(pMat);
    sp.scale.setScalar(0.0001);
    group.add(sp);
    packets.push({ sp, mat: pMat, phase: i / packetCount, speed: 0.34 + (i % 3) * 0.06 });
  }

  const tmpPos = new THREE.Vector3();

  return {
    group,
    update(t, power, fireMix = 0.0) {
      const p = clamp01(power);
      const fm = clamp01(fireMix);
      group.scale.setScalar(p > 0.008 ? 1.0 : 0.0001);
      if (p <= 0.008) return;

      uTime.value = t;
      uPower.value = p;
      uFireMix.value = fm;

      const pulse = 0.88 + 0.12 * Math.sin(t * 16.0);
      coreMat.opacity = p * 0.90 * pulse;
      coreMat.color.setHex(fm > 0.35 ? 0xfff3d6 : coreColor);
      if (!sheathBundle.isTsl) {
        sheathBundle.mat.opacity = p * 0.38 * pulse;
        sheathBundle.mat.color.setHex(fm > 0.35 ? 0xff8c2b : glowColor);
      }

      for (let i = 0; i < packets.length; i++) {
        const pk = packets[i];
        let frac = (pk.phase + t * pk.speed) % 1.0;
        if (speedSign < 0) frac = 1.0 - frac;
        tmpPos.lerpVectors(startVec, endVec, frac);
        pk.sp.position.copy(tmpPos);
        const env = Math.sin(frac * Math.PI);
        const sz = sheathRadius * (3.6 + fm * 2.8) * (0.65 + env * 0.55);
        pk.sp.scale.set(sz, sz, 1.0);
        pk.mat.color.setHex(fm > 0.35 ? 0xffaa44 : glowColor);
        pk.mat.opacity = p * env * 0.85;
      }
    }
  };
}

// ============================================================================
// 3. REALISTIC ALPINE OPTICAL GROUND STATION (OGS) — OPEN CLAMSHELL DOME,
//    LARGE CONCAVE PRIMARY MIRROR & ADAPTIVE OPTICS / PAT COUDÉ LABORATORY
// ============================================================================
function buildOpticalGroundStationObservatory({
  matSteel,
  matDarkIron,
  matDomeWhite,
  matPrimaryMirror,
  glowTex
}) {
  const ogsGroup = new THREE.Group();

  // Reinforced Concrete + Titanium Observatory Drum
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.9, 4.0, 28), matDomeWhite);
  drum.position.y = 2.0;
  ogsGroup.add(drum);

  // Structural Vertical Ribs around Observatory Drum
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.8, 0.55), matSteel);
    rib.position.set(Math.cos(a) * 5.65, 2.0, Math.sin(a) * 5.65);
    rib.rotation.y = -a;
    ogsGroup.add(rib);
  }

  const azimuthRing = new THREE.Mesh(new THREE.TorusGeometry(5.55, 0.22, 10, 48), matDarkIron);
  azimuthRing.rotation.x = Math.PI / 2;
  azimuthRing.position.y = 4.05;
  ogsGroup.add(azimuthRing);

  // Rotatable Geodesic Observatory Dome with Wide-Open Bi-Parting Zenith Slit
  // Exposes the Large-Aperture Concave Primary Mirror & Serrurier Truss Telescope!
  const domePivot = new THREE.Group();
  domePivot.position.y = 4.0;
  ogsGroup.add(domePivot);

  // Dark Interior Observatory Pit Ring for high-contrast Primary Mirror visibility
  const innerPit = new THREE.Mesh(new THREE.CylinderGeometry(5.25, 5.25, 0.35, 24), matDarkIron);
  innerPit.position.y = -0.15;
  domePivot.add(innerPit);

  // Left & Right Retracted Clamshell Dome Leaves (wide-open 4.2m channel straight over Zenith!)
  const domeShellLeft = new THREE.Mesh(
    new THREE.SphereGeometry(5.55, 24, 18, Math.PI * 0.56, Math.PI * 0.88, 0.0, Math.PI * 0.52),
    matDomeWhite
  );
  domeShellLeft.position.x = -1.75;
  domeShellLeft.rotation.z = 0.24;
  domePivot.add(domeShellLeft);

  const domeShellRight = new THREE.Mesh(
    new THREE.SphereGeometry(5.55, 24, 18, -Math.PI * 0.44, Math.PI * 0.88, 0.0, Math.PI * 0.52),
    matDomeWhite
  );
  domeShellRight.position.x = 1.75;
  domeShellRight.rotation.z = -0.24;
  domePivot.add(domeShellRight);

  // Twin Open Shutter Arch Arches framing the wide Zenith Aperture
  [-2.35, 2.35].forEach((xOff) => {
    const arch = new THREE.Mesh(new THREE.TorusGeometry(5.25, 0.16, 10, 32, Math.PI), matSteel);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(xOff, 0.1, 0.0);
    domePivot.add(arch);
  });

  // Precision Alt-Azimuth Fork Mount + Large-Aperture Ritchey-Chrétien Telescope
  const telescopePivot = new THREE.Group();
  telescopePivot.position.set(0, 4.4, 0);
  ogsGroup.add(telescopePivot);

  const mirrorCell = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.48, 0.85, 24), matDarkIron);
  mirrorCell.rotation.x = Math.PI / 2;
  mirrorCell.position.z = -0.35;
  telescopePivot.add(mirrorCell);

  // Large Concave Primary Reflecting Mirror + Subtle Cyan Optical Illumination Ring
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

  const mirrorRimGlow = new THREE.Mesh(
    new THREE.TorusGeometry(2.26, 0.065, 10, 40),
    new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.78 })
  );
  mirrorRimGlow.position.z = 0.42;
  telescopePivot.add(mirrorRimGlow);

  // Central Cassegrain Baffle Core + Emissive 1,550 nm Optical Emitter Lens
  const baffle = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 1.35, 16), matDarkIron);
  baffle.rotation.x = Math.PI / 2;
  baffle.position.z = 0.72;
  telescopePivot.add(baffle);

  const coreLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xe0f8ff })
  );
  coreLens.position.z = 1.32;
  telescopePivot.add(coreLens);

  // 4 Serrurier Truss Struts + Top Ring + Secondary Convex Mirror Assembly
  const secRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.11, 10, 32), matSteel);
  secRing.position.z = 3.85;
  telescopePivot.add(secRing);

  for (let s = 0; s < 4; s++) {
    const a = (s / 4) * Math.PI * 2 + Math.PI * 0.25;
    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 3.9, 6), matSteel);
    strut.rotation.x = Math.PI / 2;
    strut.position.set(Math.cos(a) * 2.15, Math.sin(a) * 2.15, 1.9);
    telescopePivot.add(strut);

    // Spider vanes holding the secondary mirror housing
    const vane = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.05, 0.14), matDarkIron);
    vane.position.set(Math.cos(a) * 1.12, Math.sin(a) * 1.12, 3.85);
    vane.rotation.z = a - Math.PI * 0.5;
    telescopePivot.add(vane);
  }

  const secHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.55, 18), matDarkIron);
  secHousing.rotation.x = Math.PI / 2;
  secHousing.position.z = 3.85;
  telescopePivot.add(secHousing);

  // Co-Aligned Side PAT Acquisition Beacon Laser Projector Tube
  const beaconTube = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.30, 2.8, 12), matSteel);
  beaconTube.rotation.x = Math.PI / 2;
  beaconTube.position.set(2.25, -0.35, 1.75);
  telescopePivot.add(beaconTube);

  const beaconAperture = new THREE.Mesh(
    new THREE.SphereGeometry(0.20, 12, 10),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  beaconAperture.position.set(2.25, -0.35, 3.22);
  telescopePivot.add(beaconAperture);

  // Aperture FSO & PAT Bloom Flares (aligned right above open telescope slit)
  const optFlareMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const optFlare = new THREE.Sprite(optFlareMat);
  optFlare.position.y = 8.4;
  optFlare.scale.set(11.5, 11.5, 1.0);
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
  beaconFlare.position.set(2.1, 7.9, 0.5);
  beaconFlare.scale.set(5.8, 5.8, 1.0);
  ogsGroup.add(beaconFlare);

  return { ogsGroup, domePivot, telescopePivot, optFlareMat, beaconFlareMat };
}

/**
 * Glass-Walled Adaptive Optics (19-Segment Hexagonal Deformable Mirror +
 * Wavefront Sensor) & PAT (Dual Fast Steering Mirrors) Coudé Optical Bench.
 */
function buildAdaptiveOpticsPatLab({ matSteel, matDarkIron, matPrimaryMirror, glowTex }) {
  const labGroup = new THREE.Group();

  // Base Concrete Pedestal + Vibration-Isolated Optical Bench Table
  const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.0, 0.65, 24), matDarkIron);
  baseRing.position.y = 0.32;
  labGroup.add(baseRing);

  const benchTable = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.45, 4.2), matSteel);
  benchTable.position.y = 1.2;
  labGroup.add(benchTable);

  // Architectural Cylindrical Glass Pavilion Shell exposing internal optics
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    emissive: 0x072442,
    emissiveIntensity: 0.25,
    roughness: 0.08,
    metalness: 0.12,
    transparent: true,
    opacity: 0.28,
    depthWrite: false
  });
  const glassWall = new THREE.Mesh(new THREE.CylinderGeometry(4.35, 4.45, 3.9, 24, 1, true), glassMat);
  glassWall.position.y = 2.6;
  labGroup.add(glassWall);

  const roofRim = new THREE.Mesh(new THREE.TorusGeometry(4.38, 0.16, 10, 40), matSteel);
  roofRim.rotation.x = Math.PI / 2;
  roofRim.position.y = 4.55;
  labGroup.add(roofRim);

  for (let p = 0; p < 6; p++) {
    const a = (p / 6) * Math.PI * 2;
    const mullion = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.0, 6), matDarkIron);
    mullion.position.set(Math.cos(a) * 4.38, 2.55, Math.sin(a) * 4.38);
    labGroup.add(mullion);
  }

  // 1. LIVE 19-SEGMENT HEXAGONAL DEFORMABLE MIRROR (Adaptive Optics Hero!)
  const dmGroup = new THREE.Group();
  dmGroup.position.set(0.0, 2.38, 0.0);
  dmGroup.rotation.x = -0.45;
  labGroup.add(dmGroup);

  const dmBackplate = new THREE.Mesh(new THREE.CylinderGeometry(1.78, 1.85, 0.24, 6), matDarkIron);
  dmBackplate.rotation.x = Math.PI / 2;
  dmBackplate.position.z = -0.22;
  dmGroup.add(dmBackplate);

  const dmHexGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.10, 6);
  dmHexGeo.rotateX(Math.PI / 2);
  const dmSegments = [];
  const hexR = 0.62;
  const axialCoords = [[0, 0]];
  for (let ring = 1; ring <= 2; ring++) {
    for (let side = 0; side < 6; side++) {
      for (let stepIdx = 0; stepIdx < ring; stepIdx++) {
        const a1 = (side / 6) * Math.PI * 2;
        const a2 = ((side + 2) / 6) * Math.PI * 2;
        const cx = Math.cos(a1) * ring * hexR + Math.cos(a2) * stepIdx * hexR;
        const cy = Math.sin(a1) * ring * hexR + Math.sin(a2) * stepIdx * hexR;
        axialCoords.push([cx, cy]);
      }
    }
  }

  const dmSegMat = new THREE.MeshStandardMaterial({
    color: 0xd8f4ff,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.55,
    roughness: 0.08,
    metalness: 0.88
  });

  for (let i = 0; i < axialCoords.length; i++) {
    const [hx, hy] = axialCoords[i];
    const seg = new THREE.Mesh(dmHexGeo, dmSegMat);
    seg.position.set(hx, hy, 0.0);
    dmGroup.add(seg);
    dmSegments.push({ mesh: seg, hx, hy, phase: i * 0.52 });
  }

  // 2. DUAL FAST STEERING MIRRORS (PAT — Pointing, Acquisition & Tracking)
  const fsmMirrors = [];
  [
    { x: -1.95, y: 2.35, z: 0.72 },
    { x: 1.95, y: 2.35, z: -0.72 }
  ].forEach((pos, idx) => {
    const mount = new THREE.Group();
    mount.position.set(pos.x, pos.y, pos.z);
    const gimbal = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.06, 8, 24), matSteel);
    mount.add(gimbal);

    const fsmDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.09, 20), matPrimaryMirror);
    fsmDisc.rotation.x = Math.PI / 2;
    mount.add(fsmDisc);

    const ringGlow = new THREE.Mesh(
      new THREE.TorusGeometry(0.50, 0.03, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.85 })
    );
    mount.add(ringGlow);
    labGroup.add(mount);
    fsmMirrors.push({ mount, idx });
  });

  // 3. SHACK-HARTMANN WAVEFRONT SENSOR (WFS) BENCH MODULE
  const wfsBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.95), matDarkIron);
  wfsBox.position.set(0.0, 1.85, 1.55);
  labGroup.add(wfsBox);

  const wfsLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 14, 10),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  wfsLens.position.set(0.0, 2.02, 1.05);
  labGroup.add(wfsLens);

  // Internal 1,550 nm Optical Laser Path bouncing: FSM1 -> Deformable Mirror -> FSM2
  const benchCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.95, 2.35, 0.72),
    new THREE.Vector3(0.0, 2.38, 0.05),
    new THREE.Vector3(1.95, 2.35, -0.72)
  ]);
  const benchBeamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.82,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  labGroup.add(new THREE.Mesh(new THREE.TubeGeometry(benchCurve, 24, 0.075, 8, false), benchBeamMat));

  // Green Wavefront Sensor Diagnostic Beam (WFS <-> Deformable Mirror)
  const wfsCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 2.02, 1.05),
    new THREE.Vector3(0.0, 2.38, 0.05)
  ]);
  const wfsBeamMat = new THREE.MeshBasicMaterial({
    color: 0x34d399,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  labGroup.add(new THREE.Mesh(new THREE.TubeGeometry(wfsCurve, 10, 0.055, 6, false), wfsBeamMat));

  const labLight = new THREE.PointLight(0x38bdf8, 2.0, 22.0);
  labLight.position.set(0, 3.1, 0);
  labGroup.add(labLight);

  const labFlareMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x7dd3fc,
    transparent: true,
    opacity: 0.32,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const labFlare = new THREE.Sprite(labFlareMat);
  labFlare.position.set(0, 2.45, 0);
  labFlare.scale.set(7.5, 7.5, 1.0);
  labGroup.add(labFlare);

  return {
    labGroup,
    dmSegments,
    dmSegMat,
    fsmMirrors,
    benchBeamMat,
    wfsBeamMat,
    labLight,
    labFlareMat
  };
}

// ============================================================================
// 4. ALL-OPTICAL LEO GATEWAY SATELLITE & MODULAR SPACE DATA CENTER (NO HEART!)
// ============================================================================
function buildAllOpticalGatewaySatellite({ matGoldFoil, matSteel, matSolar, glowTex }) {
  const sat = new THREE.Group();

  // Hexagonal Satellite Bus wrapped in Kapton MLI Gold Thermal Foil
  const bus = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.2, 3.6, 6), matGoldFoil);
  sat.add(bus);

  const opticalRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.38, 0.10, 10, 36),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
  );
  opticalRing.rotation.x = Math.PI / 2;
  sat.add(opticalRing);

  // Dual Photovoltaic Solar Array Wings
  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.09, 2.6), matSolar);
    wing.position.x = side * 7.0;
    wing.rotation.x = 0.24;
    sat.add(wing);
  });

  // Bottom 1,550 nm FSO Optical Receiver Telescope (NO RF Parabolic Dish!)
  const rxTelescope = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 1.05, 1.75, 16), matSteel);
  rxTelescope.position.set(0.0, -2.55, 0.0);
  sat.add(rxTelescope);

  const rxLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.64, 16, 10),
    new THREE.MeshBasicMaterial({ color: 0xe0f8ff })
  );
  rxLens.position.set(0.0, -3.35, 0.0);
  sat.add(rxLens);

  // Co-aligned PAT Beacon Receiver / Optical Tracker Pod
  const patPod = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 1.2, 12), matSteel);
  patPod.position.set(1.25, -2.35, 0.35);
  sat.add(patPod);

  const patLens = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 12, 8),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  patLens.position.set(1.25, -2.98, 0.35);
  sat.add(patLens);

  // Side OISL Inter-Satellite Laser Transceiver Head aimed toward Space Data Center
  const oislHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.72, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0xbae6fd })
  );
  oislHead.position.set(2.35, 0.35, -0.2);
  sat.add(oislHead);

  const beaconMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const beacon = new THREE.Sprite(beaconMat);
  beacon.scale.set(11.0, 11.0, 1.0);
  sat.add(beacon);

  return { sat, beaconMat };
}

/**
 * Realistic Modular ISS/NASA-Class LEO Space Data Center:
 *   • Horizontal Integrated Truss Spine + White Pressurized Compute Backbone
 *   • 4 Rotating Cylindrical Server Vault Modules (Kapton MLI endcaps + LED server skin)
 *   • 4 High-Efficiency Solar Array Wings + 2 White Cryo-Thermal Radiator Panels
 *   • Dedicated OISL Receiver & Return Downlink Firing Turret
 *   • ZERO floating crystal heart on top!
 */
function buildRealisticSpaceDataCenter({
  matGoldFoil,
  matSteel,
  matWhiteAero,
  matServer,
  matSolar,
  glowTex
}) {
  const dcGroup = new THREE.Group();

  // Central Pressurized Compute Core Spine
  const mainCylinder = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.65, 13.5, 20), matWhiteAero);
  mainCylinder.rotation.z = Math.PI / 2;
  dcGroup.add(mainCylinder);

  const centralHub = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.45, 3.6, 8), matGoldFoil);
  centralHub.rotation.z = Math.PI / 2;
  dcGroup.add(centralHub);

  // Long Integrated Structural Truss Spine
  const trussSpine = new THREE.Mesh(new THREE.BoxGeometry(36.0, 0.72, 0.78), matSteel);
  trussSpine.position.y = 0.0;
  dcGroup.add(trussSpine);

  // 4 Modular Pressurized Compute Server Pods (slowly rotating smoothly around spine)
  const podGroup = new THREE.Group();
  dcGroup.add(podGroup);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const rad = 5.4;
    const pod = new THREE.Group();
    pod.position.set(0.0, Math.cos(a) * rad, Math.sin(a) * rad);

    const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 3.2, 8), matSteel);
    strut.position.set(0.0, -Math.cos(a) * 1.8, -Math.sin(a) * 1.8);
    strut.rotation.x = a;
    pod.add(strut);

    const vault = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 7.6, 16), matServer);
    vault.rotation.z = Math.PI / 2;
    pod.add(vault);

    [-3.9, 3.9].forEach((xCap) => {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.75, 0.65, 16), matGoldFoil);
      cap.rotation.z = Math.PI / 2;
      cap.position.x = xCap;
      pod.add(cap);
    });
    podGroup.add(pod);
  }

  // 4 Large Twin Photovoltaic Solar Array Wings
  [-13.5, 13.5].forEach((xSide) => {
    [-4.8, 4.8].forEach((zOff) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.08, 6.2), matSolar);
      wing.position.set(xSide, 0.0, zOff);
      wing.rotation.x = 0.22;
      dcGroup.add(wing);
    });
  });

  // 2 Crisp White Thermal Cryo-Radiator Panels (dissipating Space Data Center heat)
  [-7.2, 7.2].forEach((xSide) => {
    const radWing = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.07, 7.8), matWhiteAero);
    radWing.position.set(xSide, -2.4, 5.2);
    radWing.rotation.x = -0.35;
    dcGroup.add(radWing);
  });

  // Left-Side OISL Acquisition Receiver + Earthward Return Downlink Firing Turret
  const turret = new THREE.Mesh(new THREE.SphereGeometry(1.35, 18, 14), matSteel);
  turret.position.set(-6.4, -0.6, 0.0);
  dcGroup.add(turret);

  const turretEmitterMat = new THREE.MeshBasicMaterial({ color: 0xe0f8ff });
  const turretEmitter = new THREE.Mesh(new THREE.SphereGeometry(0.75, 14, 12), turretEmitterMat);
  turretEmitter.position.set(-7.1, -0.8, 0.0);
  dcGroup.add(turretEmitter);

  const turretFlareMat = new THREE.SpriteMaterial({
    map: glowTex,
    color: 0xffb347,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const turretFlare = new THREE.Sprite(turretFlareMat);
  turretFlare.position.set(-7.1, -0.8, 0.0);
  turretFlare.scale.set(14.0, 14.0, 1.0);
  dcGroup.add(turretFlare);

  return { dcGroup, podGroup, turretEmitterMat, turretFlareMat };
}

function buildRelayNode({ matSteel, matSolar, glowTex }) {
  const node = new THREE.Group();
  node.add(new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), matSteel));
  [-1, 1].forEach((s) => {
    const w = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.08, 1.2), matSolar);
    w.position.x = s * 3.0;
    node.add(w);
  });
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: 0x2dd4bf,
      transparent: true,
      opacity: 0.80,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    })
  );
  sp.scale.set(5.2, 5.2, 1.0);
  node.add(sp);
  return node;
}

// ============================================================================
// 5. MAIN PURE 1,550 nm FSO SPACE TELECOM & VOLUMETRIC FIRE WORLD FACTORY
// ============================================================================
export function createSpaceDataCenter({ scene, glowTex, state }) {
  void state;
  const isMobile =
    /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ||
    Math.min(window.innerWidth || 1024, window.innerHeight || 768) < 768;

  // Shared PBR Materials
  const goldFoilTex = createKaptonMliGoldTex();
  const serverTex = createServerModuleTex();
  const solarTex = createSolarArrayTex();
  const padTex = createConcretePadTex();

  const matSteel = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.34,
    metalness: 0.84
  });
  const matDarkIron = new THREE.MeshStandardMaterial({
    color: 0x162030,
    roughness: 0.42,
    metalness: 0.78
  });
  const matDomeWhite = new THREE.MeshStandardMaterial({
    color: 0xeef4fa,
    roughness: 0.28,
    metalness: 0.22
  });
  const matPrimaryMirror = new THREE.MeshStandardMaterial({
    color: 0xe6f7ff,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.32,
    roughness: 0.05,
    metalness: 0.96,
    side: THREE.DoubleSide
  });
  const matGoldFoil = new THREE.MeshStandardMaterial({
    map: goldFoilTex,
    color: 0xf4c44e,
    roughness: 0.32,
    metalness: 0.88
  });
  const matServer = new THREE.MeshStandardMaterial({
    map: serverTex,
    emissive: 0x38bdf8,
    emissiveMap: serverTex,
    emissiveIntensity: 1.35,
    roughness: 0.34,
    metalness: 0.65
  });
  const matSolar = new THREE.MeshStandardMaterial({
    map: solarTex,
    roughness: 0.22,
    metalness: 0.76,
    side: THREE.DoubleSide
  });

  // Root Container Groups (WebGPU-safe scale(0.0001) visibility control)
  const spaceGroup = new THREE.Group();
  spaceGroup.visible = true;
  spaceGroup.scale.setScalar(0.0001);
  scene.add(spaceGroup);

  const groundGroup = new THREE.Group();
  groundGroup.visible = true;
  groundGroup.scale.setScalar(0.0001);
  scene.add(groundGroup);

  // ==========================================================================
  // 5A. ELEVATED ALPINE OPTICAL GROUND STATION (OGS) PEAK & FOUNDATION (y=14.5)
  // ==========================================================================
  const teleportGroup = new THREE.Group();
  teleportGroup.position.copy(SPACE_CONSTANTS.TELEPORT_BASE);
  groundGroup.add(teleportGroup);

  // Concrete & Steel Octagonal Observatory Terrace Deck
  const padDeck = new THREE.Mesh(
    new THREE.CylinderGeometry(18.2, 19.4, 0.95, 24),
    new THREE.MeshStandardMaterial({ map: padTex, roughness: 0.78, metalness: 0.16 })
  );
  padDeck.position.y = -0.35;
  teleportGroup.add(padDeck);

  // Sculpted 44m-Deep Snowy Granite Mountain Peak Foundation fused into valley floor
  const peakGeo = new THREE.CylinderGeometry(19.2, 54.0, 44.0, 48, 14, false);
  const peakPos = peakGeo.attributes.position;
  const peakColors = new Float32Array(peakPos.count * 3);
  for (let i = 0; i < peakPos.count; i++) {
    const vx = peakPos.getX(i);
    const vy = peakPos.getY(i);
    const vz = peakPos.getZ(i);
    const yNorm = clamp01((vy + 22.0) / 44.0);
    const r = Math.hypot(vx, vz);
    const ang = Math.atan2(vz, vx);

    const cragMask = Math.pow(1.0 - yNorm, 0.72) * (r > 1.0 ? 1.0 : 0.0);
    const ridgeNoise =
      (spaceFbm2D(Math.cos(ang) * 2.4 + 3.1, yNorm * 3.8 + Math.sin(ang) * 2.4, 4) - 0.45) * 12.5;
    const scaleR = r > 0.01 ? Math.max(0.68, (r + ridgeNoise * cragMask) / r) : 1.0;
    const nx = vx * scaleR;
    const nz = vz * scaleR;
    peakPos.setXYZ(i, nx, vy, nz);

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
  rockApron.position.y = -22.35;
  teleportGroup.add(rockApron);

  // Hero Optical Ground Station Observatory (Wide-Open Clamshell Dome + Primary Mirror)
  const heroOgs = buildOpticalGroundStationObservatory({
    matSteel,
    matDarkIron,
    matDomeWhite,
    matPrimaryMirror,
    glowTex
  });
  heroOgs.ogsGroup.position.set(
    SPACE_CONSTANTS.OGS_DOME_POS.x - SPACE_CONSTANTS.TELEPORT_BASE.x,
    0.1,
    SPACE_CONSTANTS.OGS_DOME_POS.z - SPACE_CONSTANTS.TELEPORT_BASE.z
  );
  teleportGroup.add(heroOgs.ogsGroup);

  // Glass-Walled Adaptive Optics (19-Segment Deformable Mirror) & PAT Coudé Lab
  const aoPatLab = buildAdaptiveOpticsPatLab({
    matSteel,
    matDarkIron,
    matPrimaryMirror,
    glowTex
  });
  aoPatLab.labGroup.position.set(
    SPACE_CONSTANTS.AO_PAT_LAB_POS.x - SPACE_CONSTANTS.TELEPORT_BASE.x,
    0.1,
    SPACE_CONSTANTS.AO_PAT_LAB_POS.z - SPACE_CONSTANTS.TELEPORT_BASE.z
  );
  teleportGroup.add(aoPatLab.labGroup);

  // Optical Coudé Relay Tunnel connecting Adaptive Optics Lab -> OGS Observatory Dome
  const coudeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(
      aoPatLab.labGroup.position.x - 3.6,
      2.3,
      aoPatLab.labGroup.position.z - 1.5
    ),
    new THREE.Vector3(
      heroOgs.ogsGroup.position.x + 4.8,
      2.3,
      heroOgs.ogsGroup.position.z + 1.4
    )
  ]);
  const coudeTubeShell = new THREE.Mesh(
    new THREE.TubeGeometry(coudeCurve, 16, 0.62, 10, false),
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      roughness: 0.12,
      transparent: true,
      opacity: 0.34,
      depthWrite: false
    })
  );
  teleportGroup.add(coudeTubeShell);

  const coudeBeamMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.85,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  teleportGroup.add(new THREE.Mesh(new THREE.TubeGeometry(coudeCurve, 16, 0.16, 8, false), coudeBeamMat));

  // Auxiliary Support Equipment Control Bunker & Weather/Seeing Mast
  const ctrlBunker = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.4, 3.8), matSteel);
  ctrlBunker.position.set(-10.2, 1.3, 4.8);
  teleportGroup.add(ctrlBunker);

  const seeingMast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 8.2, 8), matSteel);
  seeingMast.position.set(-12.5, 4.2, -5.2);
  teleportGroup.add(seeingMast);

  const mastBeacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 10, 8),
    new THREE.MeshBasicMaterial({ color: 0x34d399 })
  );
  mastBeacon.position.set(-12.5, 8.4, -5.2);
  teleportGroup.add(mastBeacon);

  // ==========================================================================
  // 5B. MEDICAL USER HUB + SUBTERRANEAN 1,550 nm FIBER-OPTIC BACKBONE TRUNKS
  // ==========================================================================
  const userHubPos = SPACE_CONSTANTS.USER_HUB_POS;
  const userHubGroup = new THREE.Group();
  userHubGroup.position.copy(userHubPos);

  // Deep 34m Mountain Foundation Pier so Medical Hub NEVER floats above valley slope
  const hubFooting = new THREE.Mesh(
    new THREE.CylinderGeometry(6.8, 16.5, 34.0, 12),
    new THREE.MeshStandardMaterial({ color: 0x3b4859, roughness: 0.92, metalness: 0.08 })
  );
  hubFooting.position.y = -17.4;
  userHubGroup.add(hubFooting);

  const hubDeck = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 7.0, 0.9, 12), matDarkIron);
  hubDeck.position.y = 0.0;
  userHubGroup.add(hubDeck);

  const hubBuilding = new THREE.Mesh(
    new THREE.BoxGeometry(5.8, 3.6, 5.8),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0x0284c7,
      emissiveIntensity: 0.42,
      roughness: 0.28,
      metalness: 0.72
    })
  );
  hubBuilding.position.y = 2.1;
  userHubGroup.add(hubBuilding);

  const hubRoofCap = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.36, 6.2), matDomeWhite);
  hubRoofCap.position.y = 4.05;
  userHubGroup.add(hubRoofCap);

  const userHalo = new THREE.Mesh(
    new THREE.TorusGeometry(6.2, 0.14, 10, 40),
    new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.82 })
  );
  userHalo.rotation.x = Math.PI / 2;
  userHalo.position.y = 0.6;
  userHubGroup.add(userHalo);
  groundGroup.add(userHubGroup);

  const aoLabWorldEntry = SPACE_CONSTANTS.AO_PAT_LAB_POS.clone().add(new THREE.Vector3(0, 0.8, 0));
  const fiberCurves = [
    new THREE.CatmullRomCurve3([
      userHubPos.clone().add(new THREE.Vector3(2.2, 0.9, -2.0)),
      new THREE.Vector3(-28.0, 6.8, 152.0),
      new THREE.Vector3(-12.0, 9.2, 139.0),
      new THREE.Vector3(1.5, 12.2, 131.5),
      aoLabWorldEntry
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-72.0, 4.5, 118.0),
      new THREE.Vector3(-34.0, 8.8, 123.0),
      new THREE.Vector3(-14.0, 12.2, 122.0),
      SPACE_CONSTANTS.OGS_DOME_POS.clone().add(new THREE.Vector3(0, 0.6, 0))
    ]),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(62.0, 5.5, 156.0),
      new THREE.Vector3(34.0, 9.4, 140.0),
      new THREE.Vector3(18.0, 12.4, 131.0),
      aoLabWorldEntry
    ])
  ];

  const fiberTubeMats = [];
  const fiberPackets = [];
  fiberCurves.forEach((curve, idx) => {
    const fMat = new THREE.MeshBasicMaterial({
      color: idx === 0 ? 0x38bdf8 : 0x0ea5e9,
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    groundGroup.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 52, idx === 0 ? 0.30 : 0.18, 8, false), fMat));
    fiberTubeMats.push(fMat);

    const pCount = idx === 0 ? 14 : 6;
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
      fiberPackets.push({ curve, sp, mat: spMat, phase: k / pCount, speed: idx === 0 ? 0.34 : 0.24 });
    }
  });

  // ==========================================================================
  // 5C. CURVED 2K SATELLITE EARTH, CLOUDS, RAYLEIGH HALO & DEEP-SPACE STARS
  // ==========================================================================
  const earthGroup = new THREE.Group();
  const earthRadius = 152.0;
  earthGroup.position.set(2.0, -34.0, 112.0);
  spaceGroup.add(earthGroup);

  const earthTex = createEarthTexture2K();
  const earthCloudsTex = createEarthCloudsTex();
  const rayleighTex = createRayleighHaloTex();

  const earthMat = new THREE.MeshStandardMaterial({
    map: earthTex,
    roughness: 0.78,
    metalness: 0.06,
    emissive: 0x07172d,
    emissiveIntensity: 0.26,
    transparent: true,
    opacity: 0.0
  });
  const earthMesh = new THREE.Mesh(new THREE.SphereGeometry(earthRadius, 64, 42), earthMat);
  earthMesh.rotation.set(0.28, -1.58, 0.05);
  earthGroup.add(earthMesh);

  const earthCloudMat = new THREE.MeshStandardMaterial({
    map: earthCloudsTex,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    roughness: 0.90
  });
  const earthCloudMesh = new THREE.Mesh(
    new THREE.SphereGeometry(earthRadius * 1.012, 48, 32),
    earthCloudMat
  );
  earthGroup.add(earthCloudMesh);

  const earthHaloMat = new THREE.SpriteMaterial({
    map: rayleighTex,
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const earthHalo = new THREE.Sprite(earthHaloMat);
  earthHalo.scale.set(earthRadius * 2.52, earthRadius * 2.52, 1.0);
  earthGroup.add(earthHalo);

  // WebGPU-Safe Instanced Deep-Space Starfield surrounding LEO Orbit
  const starCount = isMobile ? 220 : 480;
  const starGeo = new THREE.PlaneGeometry(0.95, 0.95);
  const starMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.0,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  const starInst = new THREE.InstancedMesh(starGeo, starMat, starCount);
  starInst.frustumCulled = false;
  const starDummy = new THREE.Object3D();
  for (let i = 0; i < starCount; i++) {
    const th = spaceHash2D(i, 1.4) * Math.PI * 2;
    const ph = Math.acos(2.0 * spaceHash2D(i, 4.9) - 1.0);
    const rad = 180.0 + spaceHash2D(i, 8.2) * 210.0;
    starDummy.position.set(
      Math.sin(ph) * Math.cos(th) * rad,
      165.0 + Math.cos(ph) * rad * 0.65,
      115.0 + Math.sin(ph) * Math.sin(th) * rad
    );
    starDummy.lookAt(0, 160, 115);
    starDummy.scale.setScalar(0.45 + spaceHash2D(i, 6.7) * 1.15);
    starDummy.updateMatrix();
    starInst.setMatrixAt(i, starDummy.matrix);
  }
  starInst.instanceMatrix.needsUpdate = true;
  spaceGroup.add(starInst);

  // ==========================================================================
  // 5D. ALL-OPTICAL GATEWAY SATELLITE, OISL RELAYS & MODULAR SPACE DATA CENTER
  // ==========================================================================
  const gatewayPos = SPACE_CONSTANTS.GATEWAY_SAT_POS;
  const dataCenterPos = SPACE_CONSTANTS.DATA_CENTER_POS;
  const dataCenterTurretWorld = dataCenterPos.clone().add(new THREE.Vector3(-7.1, -0.8, 0.0));

  const gatewaySat = buildAllOpticalGatewaySatellite({
    matGoldFoil,
    matSteel,
    matSolar,
    glowTex
  });
  gatewaySat.sat.position.copy(gatewayPos);
  spaceGroup.add(gatewaySat.sat);

  const orbitalDataCenter = buildRealisticSpaceDataCenter({
    matGoldFoil,
    matSteel,
    matWhiteAero: matDomeWhite,
    matServer,
    matSolar,
    glowTex
  });
  orbitalDataCenter.dcGroup.position.copy(dataCenterPos);
  spaceGroup.add(orbitalDataCenter.dcGroup);

  const relayCoords = [
    new THREE.Vector3(-42.0, 166.0, 92.0),
    new THREE.Vector3(4.0, 180.0, 86.0),
    new THREE.Vector3(54.0, 158.0, 134.0)
  ];
  const relayNodes = relayCoords.map((pos, idx) => {
    const mesh = buildRelayNode({ matSteel, matSolar, glowTex });
    mesh.position.copy(pos);
    mesh.lookAt(dataCenterPos);
    spaceGroup.add(mesh);
    return { mesh, basePos: pos.clone(), phase: idx * 1.9 };
  });

  // ==========================================================================
  // 5E. PURE 1,550 nm FSO VOLUMETRIC LINKS (BEACON + UPLINK + OISL + RETURN FIRE)
  // ==========================================================================
  // 1. Emerald PAT Acquisition Beacon Laser (OGS Side Projector -> LEO Gateway)
  const patBeaconLink = createVolumetricOpticalLink({
    startVec: SPACE_CONSTANTS.BEACON_EMITTER_POS,
    endVec: gatewayPos.clone().add(new THREE.Vector3(1.25, -2.98, 0.35)),
    coreRadius: 0.09,
    sheathRadius: 0.38,
    coreColor: 0xd1fae5,
    glowColor: 0x34d399,
    speedSign: 1.0,
    packetCount: 10,
    glowTex,
    isMobile
  });
  spaceGroup.add(patBeaconLink.group);

  // 2. Primary 1,550 nm FSO Optical Laser Uplink (OGS Primary Mirror -> LEO Gateway)
  const fsoUplinkBeam = createVolumetricOpticalLink({
    startVec: SPACE_CONSTANTS.OPT_EMITTER_POS,
    endVec: gatewayPos.clone().add(new THREE.Vector3(0.0, -3.35, 0.0)),
    coreRadius: 0.22,
    sheathRadius: 1.15,
    coreColor: 0xf8fdff,
    glowColor: 0x38bdf8,
    speedSign: 1.0,
    packetCount: 16,
    glowTex,
    isMobile
  });
  spaceGroup.add(fsoUplinkBeam.group);

  // 3. Primary OISL Inter-Satellite Laser Link (Gateway Satellite -> Space Data Center)
  const oislPrimaryLink = createVolumetricOpticalLink({
    startVec: gatewayPos.clone().add(new THREE.Vector3(2.35, 0.35, -0.2)),
    endVec: dataCenterTurretWorld,
    coreRadius: 0.18,
    sheathRadius: 0.96,
    coreColor: 0xf0f9ff,
    glowColor: 0x2dd4bf,
    speedSign: 1.0,
    packetCount: 14,
    glowTex,
    isMobile
  });
  spaceGroup.add(oislPrimaryLink.group);

  // 4. Secondary Constellation OISL Mesh Links
  const oislMeshLinks = [
    [gatewayPos, relayCoords[0]],
    [relayCoords[0], relayCoords[1]],
    [relayCoords[1], dataCenterPos],
    [dataCenterPos, relayCoords[2]],
    [relayCoords[2], gatewayPos]
  ].map(([a, b], idx) => {
    const lk = createVolumetricOpticalLink({
      startVec: a,
      endVec: b,
      coreRadius: 0.08,
      sheathRadius: 0.38,
      coreColor: 0xe0f2fe,
      glowColor: idx % 2 === 0 ? 0x38bdf8 : 0x14b8a6,
      speedSign: 1.0,
      packetCount: 7,
      glowTex,
      isMobile
    });
    spaceGroup.add(lk.group);
    return lk;
  });

  // 5. Supercharged Return Downlink Laser + WebGPU TSL 3D Volumetric Real Fire
  //    Fires directly from the Modular Space Data Center -> Mount Everest Entry!
  const returnFireDownlink = createVolumetricOpticalLink({
    startVec: dataCenterTurretWorld,
    endVec: SPACE_CONSTANTS.EVEREST_RETURN_ENTRY,
    coreRadius: 0.34,
    sheathRadius: 2.25,
    coreColor: 0xfff6dc,
    glowColor: 0xff8c2b,
    speedSign: 1.0,
    packetCount: 18,
    glowTex,
    isMobile
  });
  spaceGroup.add(returnFireDownlink.group);

  // ==========================================================================
  // 5F. RUNTIME STATE & CUMULATIVE SMOOTH ANIMATION CLOCKS (ZERO SPIN SPIKES!)
  // ==========================================================================
  const tmpFiberPos = new THREE.Vector3();
  let podSpinAngle = 0.0;
  let dmPhaseClock = 0.0;

  function updateIdle({ dt, t, cameraPos, chargeProgress }) {
    void chargeProgress;
    updateLaunch({
      dt: dt || 0.016,
      t: t || 0.0,
      cameraPos,
      spaceFade: 1.0,
      fiberPower: 0.55,
      aoPatPower: 0.72,
      beaconPower: 0.45,
      uplinkPower: 0.0,
      oislPower: 0.0,
      returnBeamPower: 0.0,
      plungeProgress: 0.0,
      reentryHeat: 0.0,
      meteorTail: 0.0
    });
  }

  function updateLaunch({
    dt = 0.016,
    t = 0.0,
    cameraPos = null,
    dronePos = null,
    droneQuat = null,
    velDir = null,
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
  } = {}) {
    void dronePos;
    void droneQuat;
    void velDir;
    void clampRetract;
    void sonicShock;
    void reentryBackdrop;
    void snowWindIntensity;
    void cloudBreach;

    const safeDt = Math.min(0.05, Math.max(0.001, Number(dt) || 0.016));
    const sf = clamp01(spaceFade);
    const fPow = clamp01(fiberPower);
    const aoPow = clamp01(Math.max(aoPatPower, modPower));
    const bPow = clamp01(beaconPower);
    const uPow = clamp01(uplinkPower);
    const oPow = clamp01(oislPower);
    const heat = clamp01(reentryHeat);
    const mTail = clamp01(meteorTail);
    const pProg = clamp01(plungeProgress);
    const retPow =
      typeof returnBeamPower === 'number'
        ? clamp01(returnBeamPower)
        : clamp01(Math.max(heat, mTail));

    const camY = cameraPos ? cameraPos.y : 140.0;

    // Hide Ground OGS Station cleanly once camera ascends into orbit AND keep it
    // hidden throughout the Stage 5 Volumetric Return Plunge (zero ghost dome at 00:50!)
    const groundAltFade = 1.0 - clamp01((camY - 68.0) / 28.0);
    const groundReturnCut = 1.0 - clamp01(Math.max(retPow * 12.0, pProg * 14.0));
    const groundVis = groundAltFade * groundReturnCut * sf;

    spaceGroup.scale.setScalar(sf > 0.01 ? 1.0 : 0.0001);
    groundGroup.scale.setScalar(groundVis > 0.01 ? 1.0 : 0.0001);

    // 1. Altitude-Gated 2K Earth Curvature, Clouds, Rayleigh Halo & Deep-Space Stars
    const earthVis = clamp01((camY - 72.0) / 36.0) * sf;
    earthGroup.scale.setScalar(earthVis > 0.01 ? 1.0 : 0.0001);
    if (earthVis > 0.01) {
      earthMat.opacity = earthVis;
      earthCloudMat.opacity = earthVis * 0.62;
      earthHaloMat.opacity = earthVis * 0.84;
      earthMesh.rotation.y += safeDt * 0.008;
      earthCloudMesh.rotation.y += safeDt * 0.013;
    }

    const starVis = clamp01((camY - 58.0) / 42.0) * sf;
    starInst.scale.setScalar(starVis > 0.01 ? 1.0 : 0.0001);
    starMat.opacity = starVis * 0.90;

    // 2. Subterranean 1,550 nm Optical Fiber Backbone & Medical User Hub
    userHalo.rotation.z = t * 1.1;
    const fiberVis = Math.max(fPow, retPow * 0.55) * groundVis;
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

    // 3. Hero OGS Observatory Telescope (tracks LEO Gateway) + Adaptive Optics DM-19 & PAT FSMs
    heroOgs.telescopePivot.lookAt(gatewayPos);
    heroOgs.domePivot.rotation.y =
      Math.atan2(
        gatewayPos.x - SPACE_CONSTANTS.OGS_DOME_POS.x,
        gatewayPos.z - SPACE_CONSTANTS.OGS_DOME_POS.z
      ) + 0.35;

    const optEnergy = Math.max(aoPow, bPow, uPow);
    dmPhaseClock += safeDt * (2.6 + optEnergy * 3.2);
    for (let i = 0; i < aoPatLab.dmSegments.length; i++) {
      const seg = aoPatLab.dmSegments[i];
      const wave =
        Math.sin(dmPhaseClock + seg.hx * 2.4 + seg.hy * 1.8 + seg.phase) *
        (0.03 + optEnergy * 0.085);
      seg.mesh.position.z = wave;
      seg.mesh.rotation.x = Math.cos(dmPhaseClock * 0.85 + seg.phase) * 0.06 * optEnergy;
      seg.mesh.rotation.y = Math.sin(dmPhaseClock * 0.72 + seg.phase) * 0.06 * optEnergy;
    }
    aoPatLab.dmSegMat.emissiveIntensity = 0.42 + optEnergy * 0.95;

    for (let m = 0; m < aoPatLab.fsmMirrors.length; m++) {
      const fsm = aoPatLab.fsmMirrors[m];
      const sgn = fsm.idx === 0 ? 1 : -1;
      fsm.mount.rotation.y = sgn * 0.62 + Math.sin(t * 7.5 + fsm.idx * 2.1) * 0.08 * optEnergy;
      fsm.mount.rotation.x = Math.cos(t * 6.2 + fsm.idx * 1.7) * 0.06 * optEnergy;
    }

    aoPatLab.benchBeamMat.opacity = (0.22 + optEnergy * 0.76) * groundVis;
    aoPatLab.wfsBeamMat.opacity = (0.20 + Math.max(aoPow, bPow) * 0.76) * groundVis;
    aoPatLab.labLight.intensity = (1.1 + optEnergy * 2.8) * groundVis;
    aoPatLab.labFlareMat.opacity = (0.16 + optEnergy * 0.45) * groundVis;
    coudeBeamMat.opacity = (0.20 + optEnergy * 0.78) * groundVis;

    heroOgs.optFlareMat.opacity = uPow * groundVis * (0.72 + 0.22 * Math.sin(t * 11.0));
    heroOgs.beaconFlareMat.opacity = bPow * groundVis * (0.65 + 0.25 * Math.sin(t * 15.0));

    // 4. LEO All-Optical Gateway Satellite, Relays & Realistic Modular Space Data Center
    gatewaySat.sat.rotation.y = Math.sin(t * 0.35) * 0.14;
    gatewaySat.beaconMat.opacity = (0.32 + Math.max(bPow, uPow, oPow) * 0.62) * sf;
    gatewaySat.beaconMat.color.setHex(bPow > 0.3 && uPow < 0.2 ? 0x34d399 : 0x38bdf8);

    // Smooth cumulative angular velocity (zero speed-jump / reverse-spin bugs!)
    podSpinAngle += safeDt * (0.12 + oPow * 0.14 + retPow * 0.10);
    orbitalDataCenter.podGroup.rotation.x = podSpinAngle;
    matServer.emissiveIntensity = 0.95 + Math.max(oPow, retPow) * 1.15;
    orbitalDataCenter.turretEmitterMat.color.setHex(retPow > 0.25 ? 0xffd28a : 0xe0f8ff);
    orbitalDataCenter.turretFlareMat.opacity =
      retPow * sf * (0.76 + 0.22 * Math.sin(t * 18.0));

    for (let r = 0; r < relayNodes.length; r++) {
      const rn = relayNodes[r];
      rn.mesh.position.y = rn.basePos.y + Math.sin(t * 0.7 + rn.phase) * 1.2;
    }

    // 5. Pure 1,550 nm Volumetric Beams: PAT Beacon -> FSO Uplink -> OISL -> Volumetric Real-Fire Return
    patBeaconLink.update(t, bPow * sf, 0.0);
    fsoUplinkBeam.update(t, uPow * sf, 0.0);
    oislPrimaryLink.update(t, oPow * sf, 0.0);
    for (let m = 0; m < oislMeshLinks.length; m++) {
      oislMeshLinks[m].update(t, oPow * 0.85 * sf, 0.0);
    }
    returnFireDownlink.update(t, retPow * sf, Math.min(1.0, 0.55 + heat * 0.45));
  }

  function updateCinema() {
    spaceGroup.scale.setScalar(0.0001);
    groundGroup.scale.setScalar(0.0001);
  }

  function dispose() {
    try {
      [earthTex, earthCloudsTex, rayleighTex, goldFoilTex, serverTex, solarTex, padTex].forEach(
        (tx) => {
          if (tx) tx.dispose();
        }
      );
      [spaceGroup, groundGroup].forEach((grp) => {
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
    updateIdle,
    updateLaunch,
    updateCinema,
    dispose
  };
}
